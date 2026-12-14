/**
 * Clean Modern Google Maps Overview Minimap (matches Daylight & Dark map palettes).
 * Clicking anywhere on the minimap routes immediately to that spot.
 */
export class TacticalMinimap {
  constructor(canvas, onPickXZ) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.onPickXZ = onPickXZ;
    this.rangeMeters = 360;
    this.lastCenter = { x: 0, z: 0, heading: 0 };

    this._setupDpi();
    canvas.addEventListener('click', (e) => this._handleClick(e));
    window.addEventListener('resize', () => this._setupDpi());
  }

  _setupDpi() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const rect = this.canvas.getBoundingClientRect();
    this.w = Math.max(120, Math.round(rect.width || 164));
    this.h = Math.max(120, Math.round(rect.height || 164));
    this.canvas.width = this.w * dpr;
    this.canvas.height = this.h * dpr;
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  _handleClick(e) {
    if (!this.onPickXZ) return;
    const rect = this.canvas.getBoundingClientRect();
    const cx = rect.width * 0.5;
    const cy = rect.height * 0.56;
    const px = e.clientX - rect.left - cx;
    const py = e.clientY - rect.top - cy;

    const pxPerMeter = (rect.height * 0.48) / this.rangeMeters;
    const rx = px / pxPerMeter;
    const rz = py / pxPerMeter;

    const h = this.lastCenter.heading;
    const cosH = Math.cos(h);
    const sinH = Math.sin(h);
    const wx = this.lastCenter.x + (rx * cosH - rz * sinH);
    const wz = this.lastCenter.z + (rx * sinH + rz * cosH);

    this.onPickXZ(wx, wz);
  }

  render(carX, carZ, heading, roads, route, theme) {
    this.lastCenter = { x: carX, z: carZ, heading };
    const ctx = this.ctx;
    const w = this.w;
    const h = this.h;
    const cx = w * 0.5;
    const cy = h * 0.56;
    const pxPerMeter = (h * 0.48) / this.rangeMeters;

    const isDark = theme.isDark;
    ctx.clearRect(0, 0, w, h);

    // Google Maps land tone
    ctx.fillStyle = isDark ? '#1e242e' : '#eef1f4';
    ctx.fillRect(0, 0, w, h);

    const cosH = Math.cos(-heading);
    const sinH = Math.sin(-heading);

    const worldToMap = (wx, wz) => {
      const dx = wx - carX;
      const dz = wz - carZ;
      const rx = dx * cosH - dz * sinH;
      const rz = dx * sinH + dz * cosH;
      return [cx + rx * pxPerMeter, cy + rz * pxPerMeter];
    };

    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    // Draw OSM road network in Google Maps hierarchy
    for (const r of roads) {
      if (r.pts.length < 2) continue;
      const dx0 = r.pts[0].x - carX;
      const dz0 = r.pts[0].z - carZ;
      if (Math.abs(dx0) > this.rangeMeters * 2.2 && Math.abs(dz0) > this.rangeMeters * 2.2) continue;

      if (r.tier === 'highway') {
        ctx.strokeStyle = isDark ? '#9e7a2e' : '#fbbc04';
        ctx.lineWidth = 3.4;
      } else if (r.tier === 'major') {
        ctx.strokeStyle = isDark ? '#3d4759' : '#ffffff';
        ctx.lineWidth = 2.4;
      } else {
        ctx.strokeStyle = isDark ? '#2c3442' : '#dfe3e8';
        ctx.lineWidth = 1.2;
      }

      ctx.beginPath();
      for (let i = 0; i < r.pts.length; i++) {
        const [sx, sy] = worldToMap(r.pts[i].x, r.pts[i].z);
        if (i === 0) ctx.moveTo(sx, sy);
        else ctx.lineTo(sx, sy);
      }
      ctx.stroke();
    }

    // Active Google Blue route with darker navy casing
    if (route && route.points.length >= 2) {
      ctx.strokeStyle = '#1557b0';
      ctx.lineWidth = 5.4;
      ctx.beginPath();
      for (let i = 0; i < route.points.length; i++) {
        const [sx, sy] = worldToMap(route.points[i].x, route.points[i].z);
        if (i === 0) ctx.moveTo(sx, sy);
        else ctx.lineTo(sx, sy);
      }
      ctx.stroke();

      ctx.strokeStyle = '#4285f4';
      ctx.lineWidth = 3.2;
      ctx.stroke();

      // Google Red destination pin dot
      const end = route.points[route.points.length - 1];
      let [ex, ey] = worldToMap(end.x, end.z);
      ex = Math.max(10, Math.min(w - 10, ex));
      ey = Math.max(10, Math.min(h - 10, ey));
      ctx.fillStyle = '#ea4335';
      ctx.beginPath();
      ctx.arc(ex, ey, 5.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 1.8;
      ctx.stroke();
    }

    // Google Maps white-circled blue chevron puck
    ctx.fillStyle = '#ffffff';
    ctx.shadowColor = 'rgba(0,0,0,0.28)';
    ctx.shadowBlur = 4;
    ctx.beginPath();
    ctx.arc(cx, cy, 8.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowBlur = 0;

    ctx.fillStyle = '#1a73e8';
    ctx.beginPath();
    ctx.moveTo(cx, cy - 5.5);
    ctx.lineTo(cx + 4.4, cy + 4.2);
    ctx.lineTo(cx, cy + 1.8);
    ctx.lineTo(cx - 4.4, cy + 4.2);
    ctx.closePath();
    ctx.fill();
  }
}
