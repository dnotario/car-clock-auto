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

  render(camera, labels, carX, carZ, theme) {
    const ctx = this.ctx;
    ctx.clearRect(0, 0, this.w, this.h);
    if (!labels || labels.length === 0) return;

    // Reserve HUD exclusion zones so street labels never collide with cards or minimap
    const placed = [
      { x: 0, y: 0, w: Math.min(400, this.w * 0.45), h: 250 }, // Top-left turn card + search
      { x: this.w - 310, y: 0, w: 310, h: 290 },               // Top-right status + FABs
      { x: 0, y: this.h - 260, w: 200, h: 260 },               // Bottom-left speed + minimap
      { x: this.w * 0.5 - 240, y: this.h - 100, w: 480, h: 100 }, // Bottom-center trip sheet
    ];

    const candidates = [];
    for (const item of labels) {
      const dist = Math.hypot(item.x - carX, item.z - carZ);
      if (dist < 18 || dist > 360) continue;

      this._vec.set(item.x, 2.2, item.z);
      this._vec.project(camera);
      // Behind camera or outside screen
      if (this._vec.z < -1 || this._vec.z > 1) continue;
      const sx = (this._vec.x * 0.5 + 0.5) * this.w;
      const sy = (-this._vec.y * 0.5 + 0.5) * this.h;
      if (sx < 40 || sx > this.w - 40 || sy < 30 || sy > this.h - 40) continue;

      // Priority: highways & major avenues first, then closer labels
      const score = (item.priority || 0) * 1000 - dist;
      candidates.push({ item, sx, sy, dist, score });
    }

    candidates.sort((a, b) => b.score - a.score);

    const font = `600 12px 'Google Sans', 'Segoe UI', Roboto, system-ui, sans-serif`;
    ctx.font = font;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    const drawnNames = new Set();
    let drawnCount = 0;
    const MAX_VISIBLE = 9;

    for (const c of candidates) {
      if (drawnCount >= MAX_VISIBLE) break;
      if (drawnNames.has(c.item.name)) continue;

      const textW = Math.ceil(ctx.measureText(c.item.name).width);
      const padX = 10;
      const pillW = textW + padX * 2;
      const pillH = 24;
      const box = {
        x: c.sx - pillW * 0.5 - 8,
        y: c.sy - pillH * 0.5 - 6,
        w: pillW + 16,
        h: pillH + 12,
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

      // Gentle distance alpha fade
      const alpha = c.dist > 250 ? Math.max(0.35, 1 - (c.dist - 250) / 140) : 0.96;
      ctx.save();
      ctx.globalAlpha = alpha;

      const rx = c.sx - pillW * 0.5;
      const ry = c.sy - pillH * 0.5;
      const rad = pillH * 0.5;

      // Soft pill shadow
      ctx.shadowColor = theme.isDark ? 'rgba(0,0,0,0.45)' : 'rgba(60,64,67,0.22)';
      ctx.shadowBlur = 6;
      ctx.shadowOffsetY = 1.5;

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
      ctx.lineWidth = 1;
      ctx.stroke();

      ctx.fillStyle = isHwy ? theme.labelHighwayText : theme.labelText;
      ctx.fillText(c.item.name, c.sx, c.sy + 0.5);
      ctx.restore();
    }
  }
}
