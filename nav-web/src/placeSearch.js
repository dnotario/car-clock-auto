import { haversineMeters } from './geo.js';

const NOMINATIM_SEARCH_URL = 'https://nominatim.openstreetmap.org/search';
const PHOTON_SEARCH_URL = 'https://photon.komoot.io/api/';
const DEFAULT_TIMEOUT_MS = 6500;
const CACHE_TTL_MS = 45_000;
const CACHE_MAX_ENTRIES = 64;

/** Canonical POI categories mapped to both Nominatim bracketed amenities and Photon OSM tags */
export const CATEGORY_SPECS = {
  coffee: {
    id: 'coffee',
    nominatimQueries: ['[cafe]'],
    photonTags: ['amenity:cafe'],
    photonText: 'coffee',
    patterns: [
      /^(?:coffee|coffee\s+shops?|coffee\s*houses?|cafes?|caf[eé]s?|espresso(?:\s+bars?)?)$/i,
    ],
  },
  gas: {
    id: 'gas',
    nominatimQueries: ['[fuel]'],
    photonTags: ['amenity:fuel'],
    photonText: 'gas',
    patterns: [
      /^(?:gas|gas\s+stations?|fuel|fuel\s+stations?|petrol(?:\s+stations?)?)$/i,
    ],
  },
  food: {
    id: 'food',
    nominatimQueries: ['[restaurant]', '[fast food]'],
    photonTags: ['amenity:restaurant', 'amenity:fast_food'],
    photonText: 'restaurant',
    patterns: [
      /^(?:food|restaurants?|dining|places?\s+to\s+eat|eat|dinner|lunch|breakfast|fast\s+food)$/i,
    ],
  },
  ev: {
    id: 'ev',
    nominatimQueries: ['[charging station]'],
    photonTags: ['amenity:charging_station'],
    photonText: 'charging',
    patterns: [
      /^(?:ev|ev\s+charg(?:ing|ers?)|charging(?:\s+stations?)?|electric\s+(?:car|vehicle)\s+charg(?:ing|ers?))$/i,
    ],
  },
  parking: {
    id: 'parking',
    nominatimQueries: ['[parking]'],
    photonTags: ['amenity:parking'],
    photonText: 'parking',
    patterns: [
      /^(?:parking|parking\s+(?:lots?|garages?|structures?))$/i,
    ],
  },
  grocery: {
    id: 'grocery',
    nominatimQueries: ['[supermarket]'],
    photonTags: ['shop:supermarket', 'shop:convenience'],
    photonText: 'grocery',
    patterns: [
      /^(?:grocery|groceries|grocery\s+stores?|supermarkets?|food\s+markets?)$/i,
    ],
  },
  pharmacy: {
    id: 'pharmacy',
    nominatimQueries: ['[pharmacy]'],
    photonTags: ['amenity:pharmacy'],
    photonText: 'pharmacy',
    patterns: [/^(?:pharmacy|pharmacies|drug\s*stores?)$/i],
  },
  hospital: {
    id: 'hospital',
    nominatimQueries: ['[hospital]', '[clinic]'],
    photonTags: ['amenity:hospital', 'amenity:clinic'],
    photonText: 'hospital',
    patterns: [/^(?:hospitals?|urgent\s+care|clinics?|emergency\s+rooms?)$/i],
  },
  hotel: {
    id: 'hotel',
    nominatimQueries: ['[hotel]', '[motel]'],
    photonTags: ['tourism:hotel', 'tourism:motel'],
    photonText: 'hotel',
    patterns: [/^(?:hotels?|motels?|lodging)$/i],
  },
  bank: {
    id: 'bank',
    nominatimQueries: ['[bank]', '[atm]'],
    photonTags: ['amenity:bank', 'amenity:atm'],
    photonText: 'bank',
    patterns: [/^(?:banks?|atms?)$/i],
  },
  bakery: {
    id: 'bakery',
    nominatimQueries: ['[bakery]'],
    photonTags: ['shop:bakery'],
    photonText: 'bakery',
    patterns: [/^(?:bakery|bakeries|donuts?|doughnuts?)$/i],
  },
  bar: {
    id: 'bar',
    nominatimQueries: ['[bar]', '[pub]'],
    photonTags: ['amenity:bar', 'amenity:pub'],
    photonText: 'bar',
    patterns: [/^(?:bars?|pubs?|brewer(?:y|ies))$/i],
  },
};

export class SearchNetworkError extends Error {
  constructor(message = 'All place search providers failed') {
    super(message);
    this.name = 'SearchNetworkError';
  }
}

const searchCache = new Map();

export function clearSearchCache() {
  searchCache.clear();
}

function getCached(key) {
  const hit = searchCache.get(key);
  if (!hit) return null;
  if (Date.now() - hit.ts > CACHE_TTL_MS) {
    searchCache.delete(key);
    return null;
  }
  return hit.items;
}

function setCached(key, items) {
  if (searchCache.size >= CACHE_MAX_ENTRIES) {
    const oldestKey = searchCache.keys().next().value;
    if (oldestKey !== undefined) searchCache.delete(oldestKey);
  }
  searchCache.set(key, { ts: Date.now(), items });
}

/**
 * Parse natural user search input (typed, voice, or category chip) into structured search intent.
 */
export function parseSearchQuery(rawQuery, explicitCategory = null) {
  const raw = String(rawQuery || '').trim().replace(/\s+/g, ' ');
  const normCat = explicitCategory ? String(explicitCategory).trim().toLowerCase() : null;

  let clean = raw;
  let explicitNearest = false;
  let preferNearest = Boolean(normCat);

  const leadingNearest = /^(?:the\s+)?(?:nearest|closest)\s+/i;
  if (leadingNearest.test(clean)) {
    clean = clean.replace(leadingNearest, '').trim();
    explicitNearest = true;
    preferNearest = true;
  }

  const leadingNearby = /^(?:nearby|local)\s+/i;
  if (leadingNearby.test(clean)) {
    clean = clean.replace(leadingNearby, '').trim();
    preferNearest = true;
  }

  const trailingNearMe = /\s+(?:near\s+me|nearby|around\s+here|around\s+me|close\s+by|closest\s+to\s+me)$/i;
  if (trailingNearMe.test(clean)) {
    clean = clean.replace(trailingNearMe, '').trim();
    preferNearest = true;
  }

  // Detect explicit geographic qualifiers such as "coffee shops in Seattle" or "123 Main St, Austin"
  const hasCommaLocation = /,/.test(clean);
  const hasPrepositionPlace = /\b(?:in|near|at)\s+[a-z0-9]{2,}/i.test(clean);
  const hasZip = /\b\d{5}(?:-\d{4})?\b/.test(clean);
  const hasExplicitLocation = hasCommaLocation || hasPrepositionPlace || hasZip;

  let categorySpec = null;
  if (normCat && CATEGORY_SPECS[normCat]) {
    // Explicit category chip tap: treat as category search unless user typed a specific non-matching name
    const spec = CATEGORY_SPECS[normCat];
    if (!clean || (!hasExplicitLocation && spec.patterns.some((re) => re.test(clean)))) {
      categorySpec = spec;
    }
  }

  if (!categorySpec && !hasExplicitLocation && clean) {
    for (const spec of Object.values(CATEGORY_SPECS)) {
      if (spec.patterns.some((re) => re.test(clean))) {
        categorySpec = spec;
        break;
      }
    }
  }

  // "fast food" specifically prefers [fast food] first
  if (categorySpec?.id === 'food' && /^fast\s+food$/i.test(clean)) {
    categorySpec = {
      ...categorySpec,
      nominatimQueries: ['[fast food]', '[restaurant]'],
      photonTags: ['amenity:fast_food', 'amenity:restaurant'],
      photonText: 'fast food',
    };
  }

  return {
    rawQuery: raw,
    cleanQuery: clean || raw,
    categorySpec,
    isCategoryQuery: Boolean(categorySpec),
    hasExplicitLocation,
    preferNearest: preferNearest || Boolean(categorySpec),
    explicitNearest,
  };
}

/**
 * Compute a cosine-corrected geographic bounding box around (lat, lon) with radius in km.
 */
export function makeGeoBounds(lat, lon, radiusKm) {
  const dLat = radiusKm / 111.32;
  const cosLat = Math.max(0.2, Math.cos((lat * Math.PI) / 180));
  const dLon = radiusKm / (111.32 * cosLat);
  const minLat = Math.max(-89.9, lat - dLat);
  const maxLat = Math.min(89.9, lat + dLat);
  const minLon = Math.max(-179.99, lon - dLon);
  const maxLon = Math.min(179.99, lon + dLon);

  return {
    minLat,
    maxLat,
    minLon,
    maxLon,
    // Nominatim expects left,top,right,bottom (minLon,maxLat,maxLon,minLat)
    nominatimViewbox: [minLon, maxLat, maxLon, minLat].map((n) => n.toFixed(5)).join(','),
    // Photon expects minLon,minLat,maxLon,maxLat
    photonBbox: [minLon, minLat, maxLon, maxLat].map((n) => n.toFixed(5)).join(','),
  };
}

/**
 * Build padded geographic bounds covering a set of route points.
 */
export function boundsFromRoutePoints(points, padKm = 2.5) {
  let minLat = Infinity;
  let maxLat = -Infinity;
  let minLon = Infinity;
  let maxLon = -Infinity;
  for (const p of points) {
    if (p.lat < minLat) minLat = p.lat;
    if (p.lat > maxLat) maxLat = p.lat;
    if (p.lon < minLon) minLon = p.lon;
    if (p.lon > maxLon) maxLon = p.lon;
  }
  const midLat = (minLat + maxLat) / 2;
  const midLon = (minLon + maxLon) / 2;
  const dLat = padKm / 111.32;
  const cosLat = Math.max(0.2, Math.cos((midLat * Math.PI) / 180));
  const dLon = padKm / (111.32 * cosLat);

  const bMinLat = Math.max(-89.9, minLat - dLat);
  const bMaxLat = Math.min(89.9, maxLat + dLat);
  const bMinLon = Math.max(-179.99, minLon - dLon);
  const bMaxLon = Math.min(179.99, maxLon + dLon);

  return {
    minLat: bMinLat,
    maxLat: bMaxLat,
    minLon: bMinLon,
    maxLon: bMaxLon,
    midLat,
    midLon,
    nominatimViewbox: [bMinLon, bMaxLat, bMaxLon, bMinLat].map((n) => n.toFixed(5)).join(','),
    photonBbox: [bMinLon, bMinLat, bMaxLon, bMaxLat].map((n) => n.toFixed(5)).join(','),
  };
}

/** Map OSM key/value tags to Drive3D's badge category icon names */
export function inferCategoryFromOsm(osmKey, osmValue, fallback = 'place') {
  const k = String(osmKey || '').toLowerCase();
  const v = String(osmValue || '').toLowerCase();
  if (v === 'cafe' || v === 'coffee' || v === 'coffee_shop') return 'coffee';
  if (v === 'fuel') return 'gas';
  if (v === 'restaurant' || v === 'fast_food' || v === 'food_court' || v === 'bistro' || v === 'bakery') return 'food';
  if (v === 'charging_station') return 'ev';
  if (v === 'parking' || v === 'parking_space' || v === 'parking_entrance') return 'parking';
  if (v === 'supermarket' || v === 'convenience' || v === 'greengrocer' || v === 'grocery') return 'grocery';
  if (k === 'tourism' || v === 'attraction' || v === 'museum' || v === 'viewpoint') return 'landmark';
  return fallback || v || 'place';
}

function formatNominatimSubtitle(item, primaryName) {
  const addr = item.address;
  if (addr && typeof addr === 'object') {
    const street = [addr.house_number, addr.road || addr.pedestrian || addr.footway]
      .filter(Boolean)
      .join(' ')
      .trim();
    const locality = addr.city || addr.town || addr.village || addr.hamlet || addr.suburb || addr.neighbourhood || '';
    const state = addr.state || '';
    const pieces = [street, locality, state].filter((p) => p && p.toLowerCase() !== String(primaryName || '').toLowerCase());
    if (pieces.length > 0) return pieces.slice(0, 3).join(', ');
  }
  const parts = String(item.display_name || '')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);
  return parts.slice(1, 3).join(', ');
}

export function normalizeNominatimItem(item, anchorLat, anchorLon, fallbackName, fallbackCategory = null) {
  const lat = Number.parseFloat(item?.lat);
  const lon = Number.parseFloat(item?.lon);
  if (!Number.isFinite(lat) || !Number.isFinite(lon)) return null;
  const parts = String(item.display_name || '')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);
  const name = (item.name && String(item.name).trim()) || parts[0] || fallbackName;
  if (!name) return null;
  const subtitle = formatNominatimSubtitle(item, name);
  return {
    name,
    subtitle,
    category: fallbackCategory || inferCategoryFromOsm(item.class, item.type, 'place'),
    lat,
    lon,
    distMeters: haversineMeters(anchorLat, anchorLon, lat, lon),
    importance: Number.isFinite(item.importance) ? item.importance : 0,
    source: 'nominatim',
  };
}

export function normalizePhotonFeature(feature, anchorLat, anchorLon, fallbackName, fallbackCategory = null) {
  const coords = feature?.geometry?.coordinates;
  if (!Array.isArray(coords) || coords.length < 2) return null;
  const lon = Number(coords[0]);
  const lat = Number(coords[1]);
  if (!Number.isFinite(lat) || !Number.isFinite(lon)) return null;

  const p = feature.properties || {};
  const street = [p.housenumber, p.street].filter(Boolean).join(' ').trim();
  const name = (p.name && String(p.name).trim()) || street || p.city || p.locality || fallbackName;
  if (!name) return null;

  const locality = p.city || p.locality || p.district || '';
  const state = p.state || '';
  const pieces = [street, locality, state].filter(
    (s, idx, arr) => s && s.toLowerCase() !== name.toLowerCase() && arr.indexOf(s) === idx
  );
  const subtitle = pieces.slice(0, 3).join(', ') || p.country || '';

  return {
    name,
    subtitle,
    category: fallbackCategory || inferCategoryFromOsm(p.osm_key, p.osm_value, 'place'),
    lat,
    lon,
    distMeters: haversineMeters(anchorLat, anchorLon, lat, lon),
    importance: 0,
    source: 'photon',
  };
}

function normNameKey(name) {
  return String(name || '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

/** Deduplicate merged Photon + Nominatim results representing the same physical place */
export function dedupePlaces(items) {
  const out = [];
  for (const cand of items) {
    if (!cand || !Number.isFinite(cand.lat) || !Number.isFinite(cand.lon)) continue;
    const candKey = normNameKey(cand.name);
    let merged = false;
    for (let i = 0; i < out.length; i++) {
      const existing = out[i];
      const d = haversineMeters(existing.lat, existing.lon, cand.lat, cand.lon);
      if (d > 160) continue;
      const existKey = normNameKey(existing.name);
      const sameName =
        candKey &&
        existKey &&
        (candKey === existKey || candKey.includes(existKey) || existKey.includes(candKey));
      if (sameName || d < 35) {
        // Keep the entry with the richer subtitle (preferring one with street/city details)
        const candScore = (cand.subtitle ? cand.subtitle.length : 0) + (/\d/.test(cand.subtitle || '') ? 20 : 0);
        const existScore = (existing.subtitle ? existing.subtitle.length : 0) + (/\d/.test(existing.subtitle || '') ? 20 : 0);
        if (candScore > existScore) {
          out[i] = { ...cand, distMeters: Math.min(existing.distMeters, cand.distMeters) };
        }
        merged = true;
        break;
      }
    }
    if (!merged) out.push(cand);
  }
  return out;
}

function nameMatchScore(placeName, query) {
  const n = normNameKey(placeName);
  const q = normNameKey(query);
  if (!n || !q) return 0;
  if (n === q) return 3;
  if (n.startsWith(q)) return 2;
  if (n.includes(q)) return 1.4;
  const tokens = q.split(' ').filter((t) => t.length >= 2);
  if (!tokens.length) return 0;
  const matched = tokens.filter((t) => n.includes(t)).length;
  return matched / tokens.length;
}

/**
 * Rank deduplicated search results with strong proximity priority around the user's current location.
 */
export function rankPlaces(items, intent) {
  if (!items.length) return [];

  // Pure category searches (coffee, gas, food, ev, parking, grocery...) ALWAYS sort strictly by distance
  if (intent.isCategoryQuery) {
    return [...items].sort((a, b) => a.distMeters - b.distMeters);
  }

  // If the user explicitly specified a distant city/location (e.g., "coffee shops in Atlanta"),
  // preserve relevance ordering without forcing current-location proximity to override it.
  if (intent.hasExplicitLocation) {
    return [...items].sort((a, b) => {
      const sa = nameMatchScore(a.name, intent.cleanQuery);
      const sb = nameMatchScore(b.name, intent.cleanQuery);
      if (Math.abs(sb - sa) > 0.6) return sb - sa;
      return a.distMeters - b.distMeters;
    });
  }

  const LOCAL_RADIUS_M = 50_000; // ~31 mi
  const REGIONAL_RADIUS_M = 160_000; // ~100 mi

  const tierOf = (d) => (d <= LOCAL_RADIUS_M ? 0 : d <= REGIONAL_RADIUS_M ? 1 : 2);
  const hasLocal = items.some((it) => it.distMeters <= LOCAL_RADIUS_M);

  return [...items].sort((a, b) => {
    if (hasLocal) {
      const ta = tierOf(a.distMeters);
      const tb = tierOf(b.distMeters);
      if (ta !== tb) return ta - tb;
      if (ta === 0) {
        // Within local area, sort primarily by distance with a gentle relevance boost for exact/prefix name hits
        const ma = nameMatchScore(a.name, intent.cleanQuery);
        const mb = nameMatchScore(b.name, intent.cleanQuery);
        const effA = a.distMeters * (ma >= 2 ? 0.55 : ma >= 1 ? 0.8 : 1.35);
        const effB = b.distMeters * (mb >= 2 ? 0.55 : mb >= 1 ? 0.8 : 1.35);
        return effA - effB;
      }
    }
    // No local matches (e.g., searching "Yosemite" or "LAX"): rank by name match then distance
    const ma = nameMatchScore(a.name, intent.cleanQuery);
    const mb = nameMatchScore(b.name, intent.cleanQuery);
    if (Math.abs(mb - ma) > 0.5) return mb - ma;
    return a.distMeters - b.distMeters;
  });
}

async function fetchJsonWithTimeout(url, fetchImpl, signal, timeoutMs = DEFAULT_TIMEOUT_MS) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  const onParentAbort = () => controller.abort();
  if (signal) {
    if (signal.aborted) {
      clearTimeout(timer);
      throw new DOMException('Aborted', 'AbortError');
    }
    signal.addEventListener('abort', onParentAbort, { once: true });
  }
  try {
    const res = await fetchImpl(url, {
      headers: { Accept: 'application/json' },
      signal: controller.signal,
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return await res.json();
  } finally {
    clearTimeout(timer);
    if (signal) signal.removeEventListener('abort', onParentAbort);
  }
}

async function queryNominatim({
  q,
  viewbox = null,
  bounded = false,
  limit = 12,
  anchorLat,
  anchorLon,
  fallbackName,
  fallbackCategory = null,
  fetchImpl,
  signal,
  timeoutMs,
}) {
  const params = new URLSearchParams({
    format: 'json',
    addressdetails: '1',
    dedupe: '1',
    limit: String(limit),
    q,
  });
  if (viewbox) params.set('viewbox', viewbox);
  if (bounded) params.set('bounded', '1');
  const url = `${NOMINATIM_SEARCH_URL}?${params.toString()}`;
  const raw = await fetchJsonWithTimeout(url, fetchImpl, signal, timeoutMs);
  if (!Array.isArray(raw)) return [];
  return raw
    .map((item) => normalizeNominatimItem(item, anchorLat, anchorLon, fallbackName, fallbackCategory))
    .filter(Boolean);
}

async function queryPhoton({
  q,
  lat,
  lon,
  locationBiasScale = 0.1,
  zoom = 14,
  bbox = null,
  osmTags = [],
  limit = 12,
  anchorLat,
  anchorLon,
  fallbackName,
  fallbackCategory = null,
  fetchImpl,
  signal,
  timeoutMs,
}) {
  const params = new URLSearchParams({
    q,
    limit: String(limit),
    lang: 'en',
  });
  if (Number.isFinite(lat) && Number.isFinite(lon)) {
    params.set('lat', lat.toFixed(5));
    params.set('lon', lon.toFixed(5));
    params.set('location_bias_scale', String(locationBiasScale));
    params.set('zoom', String(zoom));
  }
  if (bbox) params.set('bbox', bbox);
  for (const tag of osmTags) {
    params.append('osm_tag', tag);
  }
  const url = `${PHOTON_SEARCH_URL}?${params.toString()}`;
  const raw = await fetchJsonWithTimeout(url, fetchImpl, signal, timeoutMs);
  const features = Array.isArray(raw?.features) ? raw.features : [];
  return features
    .map((f) => normalizePhotonFeature(f, anchorLat, anchorLon, fallbackName, fallbackCategory))
    .filter(Boolean);
}

async function runProviderBatch(tasks) {
  const settled = await Promise.allSettled(tasks);
  let anySuccess = false;
  const items = [];
  for (const r of settled) {
    if (r.status === 'fulfilled') {
      anySuccess = true;
      if (Array.isArray(r.value)) items.push(...r.value);
    } else if (r.reason?.name === 'AbortError') {
      throw r.reason;
    }
  }
  return { anySuccess, items };
}

/**
 * Location-aware place search using free OSM services (Nominatim bounded/amenity + Photon location bias).
 * Throws SearchNetworkError only if every network call fails (so caller can fall back to offline POIs).
 */
export async function searchPlacesNear(
  query,
  {
    lat,
    lon,
    category = null,
    limit = 8,
    fetchImpl = globalThis.fetch,
    signal = null,
    timeoutMs = DEFAULT_TIMEOUT_MS,
    useCache = fetchImpl === globalThis.fetch,
  }
) {
  const intent = parseSearchQuery(query, category);
  if (!intent.cleanQuery) return { items: [], intent };

  const cacheKey = `places|${intent.cleanQuery.toLowerCase()}|${category || ''}|${lat.toFixed(2)},${lon.toFixed(2)}`;
  if (useCache) {
    const cached = getCached(cacheKey);
    if (cached) return { items: cached.slice(0, limit), intent };
  }

  let anySuccess = false;
  let collected = [];

  if (intent.isCategoryQuery) {
    const spec = intent.categorySpec;
    // Tier 1: strict local 12 km bounded amenity search so closest nearby spots are never crowded out
    const localBounds = makeGeoBounds(lat, lon, 12);
    const tier1 = await runProviderBatch(
      spec.nominatimQueries.slice(0, 1).map((nq) =>
        queryNominatim({
          q: nq,
          viewbox: localBounds.nominatimViewbox,
          bounded: true,
          limit: 15,
          anchorLat: lat,
          anchorLon: lon,
          fallbackName: intent.cleanQuery,
          fallbackCategory: spec.id,
          fetchImpl,
          signal,
          timeoutMs,
        })
      )
    );
    anySuccess = anySuccess || tier1.anySuccess;
    collected.push(...tier1.items);

    // Tier 2: if sparse (< 4 local hits), widen strictly bounded radius to 40 km and also query secondary amenities + Photon bbox
    if (dedupePlaces(collected).length < 4) {
      const wideBounds = makeGeoBounds(lat, lon, 40);
      const tier2Tasks = [
        ...spec.nominatimQueries.map((nq) =>
          queryNominatim({
            q: nq,
            viewbox: wideBounds.nominatimViewbox,
            bounded: true,
            limit: 15,
            anchorLat: lat,
            anchorLon: lon,
            fallbackName: intent.cleanQuery,
            fallbackCategory: spec.id,
            fetchImpl,
            signal,
            timeoutMs,
          })
        ),
        queryPhoton({
          q: spec.photonText,
          lat,
          lon,
          locationBiasScale: 0.1,
          zoom: 13,
          bbox: wideBounds.photonBbox,
          osmTags: spec.photonTags,
          limit: 12,
          anchorLat: lat,
          anchorLon: lon,
          fallbackName: intent.cleanQuery,
          fallbackCategory: spec.id,
          fetchImpl,
          signal,
          timeoutMs,
        }),
      ];
      const tier2 = await runProviderBatch(tier2Tasks);
      anySuccess = anySuccess || tier2.anySuccess;
      collected.push(...tier2.items);
    }
  } else if (intent.hasExplicitLocation) {
    // User explicitly specified a city/address (e.g., "coffee shops in Seattle", "123 Main St, Austin")
    const wideBounds = makeGeoBounds(lat, lon, 50);
    const res = await runProviderBatch([
      queryPhoton({
        q: intent.cleanQuery,
        lat,
        lon,
        locationBiasScale: 0.3,
        zoom: 11,
        limit: 10,
        anchorLat: lat,
        anchorLon: lon,
        fallbackName: intent.cleanQuery,
        fallbackCategory: category,
        fetchImpl,
        signal,
        timeoutMs,
      }),
      queryNominatim({
        q: intent.cleanQuery,
        viewbox: wideBounds.nominatimViewbox,
        bounded: false,
        limit: 10,
        anchorLat: lat,
        anchorLon: lon,
        fallbackName: intent.cleanQuery,
        fallbackCategory: category,
        fetchImpl,
        signal,
        timeoutMs,
      }),
    ]);
    anySuccess = anySuccess || res.anySuccess;
    collected.push(...res.items);
  } else {
    // Named brand, street, or landmark without an explicit distant city:
    // Run location-biased Photon + strictly bounded local Nominatim (30 km) in parallel
    const localBounds = makeGeoBounds(lat, lon, 30);
    const tier1 = await runProviderBatch([
      queryPhoton({
        q: intent.cleanQuery,
        lat,
        lon,
        locationBiasScale: 0.1,
        zoom: 14,
        limit: 12,
        anchorLat: lat,
        anchorLon: lon,
        fallbackName: intent.cleanQuery,
        fallbackCategory: category,
        fetchImpl,
        signal,
        timeoutMs,
      }),
      queryNominatim({
        q: intent.cleanQuery,
        viewbox: localBounds.nominatimViewbox,
        bounded: true,
        limit: 10,
        anchorLat: lat,
        anchorLon: lon,
        fallbackName: intent.cleanQuery,
        fallbackCategory: category,
        fetchImpl,
        signal,
        timeoutMs,
      }),
    ]);
    anySuccess = anySuccess || tier1.anySuccess;
    collected.push(...tier1.items);

    // If no local hit was found and total results are still sparse (e.g., Photon failed on a distant landmark like "Yosemite"),
    // fall back to unbounded Nominatim with regional viewbox hint.
    const dedupedSoFar = dedupePlaces(collected);
    const hasLocal = dedupedSoFar.some((it) => it.distMeters <= 50_000);
    if (!hasLocal && dedupedSoFar.length < 3) {
      const wideBounds = makeGeoBounds(lat, lon, 50);
      const fallback = await runProviderBatch([
        queryNominatim({
          q: intent.cleanQuery,
          viewbox: wideBounds.nominatimViewbox,
          bounded: false,
          limit: 8,
          anchorLat: lat,
          anchorLon: lon,
          fallbackName: intent.cleanQuery,
          fallbackCategory: category,
          fetchImpl,
          signal,
          timeoutMs,
        }),
      ]);
      anySuccess = anySuccess || fallback.anySuccess;
      collected.push(...fallback.items);
    }
  }

  if (!anySuccess) {
    throw new SearchNetworkError();
  }

  const ranked = rankPlaces(dedupePlaces(collected), intent);
  if (useCache) {
    setCached(cacheKey, ranked);
  }
  return { items: ranked.slice(0, limit), intent };
}

/**
 * Search POIs strictly inside the active route corridor using Nominatim amenity/bounded search + Photon bbox.
 */
export async function searchAlongRouteCorridor(
  query,
  {
    routePoints,
    anchorLat,
    anchorLon,
    category = null,
    fetchImpl = globalThis.fetch,
    signal = null,
    timeoutMs = DEFAULT_TIMEOUT_MS,
  }
) {
  const intent = parseSearchQuery(query, category);
  if (!intent.cleanQuery || !Array.isArray(routePoints) || routePoints.length < 2) {
    return { items: [], intent };
  }

  const tight = boundsFromRoutePoints(routePoints, 2.0);
  let anySuccess = false;
  let collected = [];

  if (intent.isCategoryQuery) {
    const spec = intent.categorySpec;
    const tier1 = await runProviderBatch([
      ...spec.nominatimQueries.slice(0, 1).map((nq) =>
        queryNominatim({
          q: nq,
          viewbox: tight.nominatimViewbox,
          bounded: true,
          limit: 15,
          anchorLat,
          anchorLon,
          fallbackName: intent.cleanQuery,
          fallbackCategory: spec.id,
          fetchImpl,
          signal,
          timeoutMs,
        })
      ),
    ]);
    anySuccess = anySuccess || tier1.anySuccess;
    collected.push(...tier1.items);

    if (dedupePlaces(collected).length < 3) {
      const wide = boundsFromRoutePoints(routePoints, 5.0);
      const tier2 = await runProviderBatch([
        ...spec.nominatimQueries.map((nq) =>
          queryNominatim({
            q: nq,
            viewbox: wide.nominatimViewbox,
            bounded: true,
            limit: 15,
            anchorLat,
            anchorLon,
            fallbackName: intent.cleanQuery,
            fallbackCategory: spec.id,
            fetchImpl,
            signal,
            timeoutMs,
          })
        ),
        queryPhoton({
          q: spec.photonText,
          lat: wide.midLat,
          lon: wide.midLon,
          locationBiasScale: 0.1,
          zoom: 13,
          bbox: wide.photonBbox,
          osmTags: spec.photonTags,
          limit: 12,
          anchorLat,
          anchorLon,
          fallbackName: intent.cleanQuery,
          fallbackCategory: spec.id,
          fetchImpl,
          signal,
          timeoutMs,
        }),
      ]);
      anySuccess = anySuccess || tier2.anySuccess;
      collected.push(...tier2.items);
    }
  } else {
    const res = await runProviderBatch([
      queryNominatim({
        q: intent.cleanQuery,
        viewbox: tight.nominatimViewbox,
        bounded: true,
        limit: 12,
        anchorLat,
        anchorLon,
        fallbackName: intent.cleanQuery,
        fallbackCategory: category || 'stop',
        fetchImpl,
        signal,
        timeoutMs,
      }),
      queryPhoton({
        q: intent.cleanQuery,
        lat: tight.midLat,
        lon: tight.midLon,
        locationBiasScale: 0.1,
        zoom: 13,
        bbox: tight.photonBbox,
        limit: 12,
        anchorLat,
        anchorLon,
        fallbackName: intent.cleanQuery,
        fallbackCategory: category || 'stop',
        fetchImpl,
        signal,
        timeoutMs,
      }),
    ]);
    anySuccess = anySuccess || res.anySuccess;
    collected.push(...res.items);
  }

  if (!anySuccess) {
    throw new SearchNetworkError();
  }

  return { items: dedupePlaces(collected), intent };
}
