import test from 'node:test';
import assert from 'node:assert/strict';
import {
  SearchNetworkError,
  clearSearchCache,
  dedupePlaces,
  makeGeoBounds,
  parseSearchQuery,
  rankPlaces,
  searchAlongRouteCorridor,
  searchPlacesNear,
} from '../src/placeSearch.js';

const SEATTLE = { lat: 47.6062, lon: -122.3321 };
const ATLANTA = { lat: 33.749, lon: -84.388 };

function jsonResponse(body, status = 200) {
  return {
    ok: status >= 200 && status < 300,
    status,
    async json() {
      return body;
    },
  };
}

test('parseSearchQuery resolves natural POI categories and proximity modifiers', () => {
  const coffee = parseSearchQuery('coffee shops');
  assert.equal(coffee.isCategoryQuery, true);
  assert.equal(coffee.categorySpec.id, 'coffee');
  assert.deepEqual(coffee.categorySpec.nominatimQueries, ['[cafe]']);
  assert.equal(coffee.hasExplicitLocation, false);
  assert.equal(coffee.explicitNearest, false);

  const coffeeNearMe = parseSearchQuery('coffee shops near me');
  assert.equal(coffeeNearMe.isCategoryQuery, true);
  assert.equal(coffeeNearMe.categorySpec.id, 'coffee');
  assert.equal(coffeeNearMe.hasExplicitLocation, false);
  assert.equal(coffeeNearMe.preferNearest, true);

  const nearestCoffee = parseSearchQuery('nearest coffee shop');
  assert.equal(nearestCoffee.isCategoryQuery, true);
  assert.equal(nearestCoffee.explicitNearest, true);

  const ev = parseSearchQuery('ev charging', 'ev');
  assert.equal(ev.isCategoryQuery, true);
  assert.deepEqual(ev.categorySpec.nominatimQueries, ['[charging station]']);

  const fastFood = parseSearchQuery('fast food');
  assert.equal(fastFood.isCategoryQuery, true);
  assert.equal(fastFood.categorySpec.nominatimQueries[0], '[fast food]');

  const nearestBrand = parseSearchQuery('nearest Starbucks');
  assert.equal(nearestBrand.isCategoryQuery, false);
  assert.equal(nearestBrand.cleanQuery, 'Starbucks');
  assert.equal(nearestBrand.explicitNearest, true);
  assert.equal(nearestBrand.preferNearest, true);

  const explicitCity = parseSearchQuery('coffee shops in Atlanta');
  assert.equal(explicitCity.hasExplicitLocation, true);
  assert.equal(explicitCity.isCategoryQuery, false);
});

test('makeGeoBounds applies cosine longitude correction and formats viewbox/bbox accurately', () => {
  const b = makeGeoBounds(SEATTLE.lat, SEATTLE.lon, 12);
  const latSpan = b.maxLat - b.minLat;
  const lonSpan = b.maxLon - b.minLon;
  assert.ok(lonSpan > latSpan * 1.35, 'Longitude span at 47.6N should be wider in degrees than latitude span');

  const [vMinLon, vMaxLat, vMaxLon, vMinLat] = b.nominatimViewbox.split(',').map(Number);
  assert.ok(vMinLon < vMaxLon);
  assert.ok(vMaxLat > vMinLat);

  const [pMinLon, pMinLat, pMaxLon, pMaxLat] = b.photonBbox.split(',').map(Number);
  assert.equal(pMinLon, vMinLon);
  assert.equal(pMaxLon, vMaxLon);
  assert.equal(pMinLat, vMinLat);
  assert.equal(pMaxLat, vMaxLat);
});

test('searchPlacesNear bounds category queries locally with [cafe] and sorts strictly by distance', async () => {
  clearSearchCache();
  const requestedUrls = [];
  const fetchImpl = async (url) => {
    requestedUrls.push(url);
    const u = new URL(url);
    assert.equal(u.hostname, 'nominatim.openstreetmap.org');
    assert.equal(u.searchParams.get('bounded'), '1');
    assert.equal(u.searchParams.get('q'), '[cafe]');
    assert.ok(u.searchParams.get('viewbox'));
    return jsonResponse([
      {
        name: 'Victrola Coffee',
        lat: '47.6205',
        lon: '-122.3210',
        class: 'amenity',
        type: 'cafe',
        address: { house_number: '310', road: 'E Pike St', city: 'Seattle', state: 'Washington' },
      },
      {
        name: 'Anchorhead Coffee',
        lat: '47.6131',
        lon: '-122.3347',
        class: 'amenity',
        type: 'cafe',
        address: { house_number: '1600', road: '7th Ave', city: 'Seattle', state: 'Washington' },
      },
      {
        name: 'Storyville Coffee',
        lat: '47.6088',
        lon: '-122.3404',
        class: 'amenity',
        type: 'cafe',
        address: { house_number: '94', road: 'Pike St', city: 'Seattle', state: 'Washington' },
      },
      {
        name: 'Cherry Street Coffee House',
        lat: '47.6069',
        lon: '-122.3330',
        class: 'amenity',
        type: 'cafe',
        address: { house_number: '700', road: '1st Ave', city: 'Seattle', state: 'Washington' },
      },
    ]);
  };

  const { items, intent } = await searchPlacesNear('coffee shops', {
    lat: SEATTLE.lat,
    lon: SEATTLE.lon,
    fetchImpl,
  });

  assert.equal(intent.isCategoryQuery, true);
  assert.equal(requestedUrls.length, 1, 'Should not expand to tier 2 when >= 4 local results are returned');
  assert.equal(items.length, 4);
  assert.equal(items[0].name, 'Cherry Street Coffee House');
  assert.equal(items[0].subtitle, '700 1st Ave, Seattle, Washington');
  assert.equal(items[0].category, 'coffee');
  for (let i = 1; i < items.length; i++) {
    assert.ok(items[i].distMeters >= items[i - 1].distMeters, 'Results must be sorted by ascending distance');
  }
});

test('searchPlacesNear widens sparse category queries to 40 km bounded + Photon bbox, never unbounded globally', async () => {
  clearSearchCache();
  const requestedUrls = [];
  const fetchImpl = async (url) => {
    requestedUrls.push(url);
    const u = new URL(url);
    if (u.hostname === 'nominatim.openstreetmap.org') {
      assert.equal(u.searchParams.get('bounded'), '1', 'Category search must NEVER be unbounded');
      return jsonResponse([]);
    }
    if (u.hostname === 'photon.komoot.io') {
      assert.ok(u.searchParams.get('bbox'), 'Photon category search must include bbox');
      assert.equal(u.searchParams.get('osm_tag'), 'amenity:cafe');
      return jsonResponse({
        features: [
          {
            geometry: { coordinates: [-122.31, 47.63] },
            properties: { name: 'Local Roasters', street: 'Broadway', city: 'Seattle', state: 'WA', osm_key: 'amenity', osm_value: 'cafe' },
          },
        ],
      });
    }
    throw new Error(`Unexpected URL ${url}`);
  };

  const { items } = await searchPlacesNear('coffee', {
    lat: SEATTLE.lat,
    lon: SEATTLE.lon,
    category: 'coffee',
    fetchImpl,
  });

  assert.equal(items.length, 1);
  assert.equal(items[0].name, 'Local Roasters');
  assert.ok(requestedUrls.some((u) => u.includes('photon.komoot.io')));
});

test('searchPlacesNear prioritizes nearby brand matches over far-away results and deduplicates providers', async () => {
  clearSearchCache();
  const fetchImpl = async (url) => {
    const u = new URL(url);
    if (u.hostname === 'photon.komoot.io') {
      assert.equal(u.searchParams.get('location_bias_scale'), '0.1');
      assert.ok(u.searchParams.get('lat'));
      assert.ok(u.searchParams.get('lon'));
      return jsonResponse({
        features: [
          // Simulate Photon returning a famous distant result first + a local result second
          {
            geometry: { coordinates: [ATLANTA.lon, ATLANTA.lat] },
            properties: { name: 'Starbucks', street: 'Peachtree St', city: 'Atlanta', state: 'GA', osm_key: 'amenity', osm_value: 'cafe' },
          },
          {
            geometry: { coordinates: [-122.3335, 47.6075] },
            properties: { name: 'Starbucks', city: 'Seattle', state: 'WA', osm_key: 'amenity', osm_value: 'cafe' },
          },
        ],
      });
    }
    if (u.hostname === 'nominatim.openstreetmap.org') {
      assert.equal(u.searchParams.get('bounded'), '1');
      return jsonResponse([
        {
          // Same Seattle Starbucks with richer street address -> should dedupe & keep address
          name: 'Starbucks',
          lat: '47.60755',
          lon: '-122.33352',
          class: 'amenity',
          type: 'cafe',
          address: { house_number: '102', road: 'Pike St', city: 'Seattle', state: 'Washington' },
        },
      ]);
    }
    throw new Error(`Unexpected URL ${url}`);
  };

  const { items } = await searchPlacesNear('Starbucks', {
    lat: SEATTLE.lat,
    lon: SEATTLE.lon,
    fetchImpl,
  });

  assert.equal(items.length, 2, 'Duplicate Seattle Starbucks across Photon & Nominatim should be merged');
  assert.equal(items[0].name, 'Starbucks');
  assert.ok(items[0].subtitle.includes('102 Pike St'), 'Richer address should win deduplication');
  assert.ok(items[0].distMeters < 1000, 'Nearest Seattle Starbucks must rank above Atlanta');
  assert.ok(items[1].distMeters > 3_000_000);
});

test('searchPlacesNear still finds distant landmarks via unbounded fallback when no local hit exists', async () => {
  clearSearchCache();
  const fetchImpl = async (url) => {
    const u = new URL(url);
    if (u.hostname === 'photon.komoot.io') {
      return jsonResponse({}, 503); // Simulate Photon down
    }
    if (u.searchParams.get('bounded') === '1') {
      return jsonResponse([]); // Nothing in Seattle named Yosemite Valley
    }
    return jsonResponse([
      {
        name: 'Yosemite Valley',
        lat: '37.7456',
        lon: '-119.5936',
        class: 'natural',
        type: 'valley',
        display_name: 'Yosemite Valley, Mariposa County, California',
      },
    ]);
  };

  const { items } = await searchPlacesNear('Yosemite Valley', {
    lat: SEATTLE.lat,
    lon: SEATTLE.lon,
    fetchImpl,
  });

  assert.equal(items.length, 1);
  assert.equal(items[0].name, 'Yosemite Valley');
});

test('searchPlacesNear throws SearchNetworkError when all providers fail', async () => {
  clearSearchCache();
  const fetchImpl = async () => {
    throw new Error('offline');
  };

  await assert.rejects(
    () => searchPlacesNear('coffee', { lat: SEATTLE.lat, lon: SEATTLE.lon, fetchImpl }),
    SearchNetworkError
  );
});

test('searchAlongRouteCorridor queries bounded OSM amenity tags inside the route box', async () => {
  const seen = [];
  const fetchImpl = async (url) => {
    seen.push(url);
    const u = new URL(url);
    assert.equal(u.hostname, 'nominatim.openstreetmap.org');
    assert.equal(u.searchParams.get('bounded'), '1');
    assert.equal(u.searchParams.get('q'), '[charging station]');
    return jsonResponse([
      {
        name: 'Tesla Supercharger',
        lat: '47.6150',
        lon: '-122.3300',
        class: 'amenity',
        type: 'charging_station',
        address: { road: 'Pine St', city: 'Seattle' },
      },
      {
        name: 'Electrify America',
        lat: '47.6210',
        lon: '-122.3280',
        class: 'amenity',
        type: 'charging_station',
        address: { road: 'Denny Way', city: 'Seattle' },
      },
      {
        name: 'ChargePoint Station',
        lat: '47.6280',
        lon: '-122.3250',
        class: 'amenity',
        type: 'charging_station',
        address: { road: 'Mercer St', city: 'Seattle' },
      },
    ]);
  };

  const { items } = await searchAlongRouteCorridor('ev charging', {
    routePoints: [
      { lat: 47.6062, lon: -122.3321 },
      { lat: 47.6300, lon: -122.3240 },
    ],
    anchorLat: 47.6062,
    anchorLon: -122.3321,
    category: 'ev',
    fetchImpl,
  });

  assert.equal(seen.length, 1);
  assert.equal(items.length, 3);
  assert.equal(items[0].category, 'ev');
});

test('dedupePlaces and rankPlaces handle explicit city queries cleanly', () => {
  const intent = parseSearchQuery('coffee shops in Atlanta');
  const deduped = dedupePlaces([
    { name: 'Octane Coffee', subtitle: 'Atlanta, GA', lat: 33.78, lon: -84.41, distMeters: 3_500_000 },
    { name: 'Octane Coffee', subtitle: '1009 Marietta St, Atlanta, GA', lat: 33.7801, lon: -84.4101, distMeters: 3_500_010 },
  ]);
  assert.equal(deduped.length, 1);
  assert.equal(deduped[0].subtitle, '1009 Marietta St, Atlanta, GA');

  const ranked = rankPlaces(deduped, intent);
  assert.equal(ranked.length, 1);
  assert.equal(ranked[0].name, 'Octane Coffee');
});
