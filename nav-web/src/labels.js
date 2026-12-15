import * as THREE from 'three';

/**
 * Crisp 2D Screen-Projected Street & Landmark Label Overlay (Google Maps style).
 * Projects real OSM street labels from 3D world space onto a full-screen 2D canvas
 * with strict 2D bounding-box collision culling so labels are ALWAYS razor-sharp,
 * legible in both Day and Dark modes, and never overlap each other or HUD corners.
 */
export class MapLabelOverlay {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this._vec = new THREE.Vector3();
    this._resize();
    window.addEventListener('resize', () => this._resize());
  }

  _resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.w = window.innerWidth;
    this.h = window.innerHeight;
    this.canvas.width = Math.round(this.w * dpr);
    this.canvas.height = Math.round(this.h * dpr);
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  render(camera, labels, carX, carZ, theme, route = null, camAlt = 100) {
    const ctx = this.ctx;
    ctx.clearRect(0, 0, this.w, this.h);
    camera.updateMatrixWorld();

    // Reserve compact HUD exclusion zones matching the clean Apple/Google Maps layout
    const placed = [
      { x: 0, y: 0, w: Math.min(410, this.w * 0.44), h: 155 },    // Top-left search pill or emerald turn card
      { x: this.w - 80, y: 0, w: 80, h: 320 },                    // Top-right minimalist FAB rail
      { x: 0, y: this.h - 105, w: 96, h: 105 },                   // Bottom-left compact speedometer
      { x: this.w * 0.5 - 220, y: this.h - 92, w: 440, h: 92 },   // Bottom-center arrival pill or route preview
    ];

    const maxDist = Math.max(420, Math.min(2800, camAlt * 2.2));
    const minPriority = camAlt >= 1050 ? 4 : camAlt >= 480 ? 3 : 1;

    const candidates = [];
    const consider = (item, boost = 0, ignorePriority = false) => {
      if (!ignorePriority && !item.isPoi && (item.priority || 1) < minPriority) return;
      const dist = Math.hypot(item.x - carX, item.z - carZ);
      if (dist < 22 || dist > maxDist) return;

      this._vec.set(item.x, item.y ?? 3.0, item.z);
      this._vec.project(camera);
      if (this._vec.z < -1 || this._vec.z > 1) return;
      const sx = (this._vec.x * 0.5 + 0.5) * this.w;
      const sy = (-this._vec.y * 0.5 + 0.5) * this.h;
      if (sx < 50 || sx > this.w - 50 || sy < 36 || sy > this.h - 45) return;

      const score = ((item.priority || 1) + boost) * 1000 - dist;
      candidates.push({ item, sx, sy, dist, score });
    };

    // High-priority labels for active route turns & destination
    if (route?.steps) {
      for (const s of route.steps) {
        if (s.type === 'arrive' && route.destLabel) {
          consider({ name: route.destLabel, x: s.x, z: s.z, y: 12, priority: 10, isDest: true }, 0, true);
        } else if (s.roadName) {
          const short = s.roadName
            .replace(/\bStreet\b/g, 'St')
            .replace(/\bAvenue\b/g, 'Ave')
            .replace(/\bBoulevard\b/g, 'Blvd');
          consider({ name: short, x: s.x, z: s.z, y: 4.0, priority: 8 }, 0, true);
        }
      }
    }

    if (labels) {
      for (const item of labels) consider(item);
    }

    candidates.sort((a, b) => b.score - a.score);

    const isCielo = typeof document !== 'undefined' && document.body?.dataset?.cieloMode === 'true';
    const fontSize = isCielo ? 15.5 : 12;
    const fontWeight = isCielo ? 700 : 600;
    const font = `${fontWeight} ${fontSize}px -apple-system, BlinkMacSystemFont, 'SF Pro Text', 'Google Sans', 'Segoe UI', Roboto, sans-serif`;
    ctx.font = font;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    const drawnNames = new Set();
    let drawnCount = 0;
    let poisDrawn = 0;
    const MAX_VISIBLE = isCielo ? 8 : 10;
    const MAX_POIS = isCielo ? 3 : 4;

    for (const c of candidates) {
      if (drawnCount >= MAX_VISIBLE) break;
      if (c.item.isPoi && poisDrawn >= MAX_POIS) continue;
      if (drawnNames.has(c.item.name)) continue;

      const textW = Math.ceil(ctx.measureText(c.item.name).width);
      const isPoi = Boolean(c.item.isPoi || c.item.isDest);
      const padX = isCielo ? (isPoi ? 15 : 14) : (isPoi ? 12 : 11);
      const dotExtra = isPoi ? (isCielo ? 17 : 14) : 0;
      const pillW = textW + padX * 2 + dotExtra;
      const pillH = isCielo ? 32 : 25;
      const box = {
        x: c.sx - pillW * 0.5 - 10,
        y: c.sy - pillH * 0.5 - 8,
        w: pillW + 20,
        h: pillH + 16,
      };

      let collides = false;
      for (const p of placed) {
        if (
          box.x < p.x + p.w &&
          box.x + box.w > p.x &&
          box.y < p.y + p.h &&
          box.y + box.h > p.y
        ) {
          collides = true;
          break;
        }
      }
      if (collides) continue;

      placed.push(box);
      drawnNames.add(c.item.name);
      drawnCount++;
      if (c.item.isPoi) poisDrawn++;

      const alpha = c.dist > 270 ? Math.max(0.42, 1 - (c.dist - 270) / 150) : 0.96;
      ctx.save();
      ctx.globalAlpha = alpha;

      const rx = c.sx - pillW * 0.5;
      const ry = c.sy - pillH * 0.5;
      const rad = pillH * 0.5;

      ctx.shadowColor = theme.isDark ? 'rgba(0,0,0,0.52)' : 'rgba(24,34,48,0.22)';
      ctx.shadowBlur = 9;
      ctx.shadowOffsetY = 2;

      ctx.beginPath();
      ctx.moveTo(rx + rad, ry);
      ctx.lineTo(rx + pillW - rad, ry);
      ctx.quadraticCurveTo(rx + pillW, ry, rx + pillW, ry + rad);
      ctx.quadraticCurveTo(rx + pillW, ry + pillH, rx + pillW - rad, ry + pillH);
      ctx.lineTo(rx + rad, ry + pillH);
      ctx.quadraticCurveTo(rx, ry + pillH, rx, ry + rad);
      ctx.quadraticCurveTo(rx, ry, rx + rad, ry);
      ctx.closePath();

      const isHwy = c.item.isHighway;
      ctx.fillStyle = isHwy ? theme.labelHighwayBg : theme.labelBg;
      ctx.fill();

      ctx.shadowBlur = 0;
      ctx.shadowOffsetY = 0;
      ctx.strokeStyle = isHwy ? theme.labelHighwayBorder : theme.labelBorder;
      ctx.lineWidth = isCielo ? 1.25 : 1;
      ctx.stroke();

      if (isPoi) {
        ctx.fillStyle = c.item.isDest ? '#ea4335' : (c.item.poiColor || '#1a73e8');
        ctx.beginPath();
        ctx.arc(rx + (isCielo ? 15 : 12.5), c.sy, isCielo ? 5.25 : 4.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = theme.labelText;
        ctx.textAlign = 'left';
        ctx.fillText(c.item.name, rx + (isCielo ? 26 : 21.5), c.sy + 0.5);
        ctx.textAlign = 'center';
      } else {
        ctx.fillStyle = isHwy ? theme.labelHighwayText : theme.labelText;
        ctx.fillText(c.item.name, c.sx, c.sy + 0.5);
      }
      ctx.restore();
    }
  }
}
