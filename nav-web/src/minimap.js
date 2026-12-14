/**
 * Wide GTA VI-style heading-up GPS Radar Minimap.
 * Clicking anywhere on the radar routes immediately to that coordinate.
 */
export class TacticalMinimap {
  constructor(canvas, onPickXZ) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.onPickXZ = onPickXZ;
    this.rangeMeters = 320;
    this.lastCenter = { x: 0, z: 0, heading: 0 };

    this._setupDpi();
    canvas.addEventListener('click', (e) => this._handleClick(e));
    window.addEventListener('resize', () => this._setupDpi());
  }

  _setupDpi() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const rect = this.canvas.getBoundingClientRect();
    this.w = Math.max(150, Math.round(rect.width || 240));
    this.h = Math.max(96, Math.round(rect.height || 142));
    this.canvas.width = this.w * dpr;
    this.canvas.height = this.h * dpr;
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  _handleClick(e) {
    if (!this.onPickXZ) return;
    const rect = this.canvas.getBoundingClientRect();
    const cx = rect.width * 0.5;
    const cy = rect.height * 0.62;
    const px = e.clientX - rect.left - cx;
    const py = e.clientY - rect.top - cy;

    const pxPerMeter = (rect.height * 0.52) / this.rangeMeters;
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
    const cy = h * 0.62;
    const pxPerMeter = (h * 0.52) / this.rangeMeters;

    const isDay = theme.id === 'day';
    ctx.clearRect(0, 0, w, h);

    // GTA-style clean dark map slate background
    ctx.fillStyle = isDay ? '#d8e4ed' : '#0b101c';
    ctx.fillRect(0, 0, w, h);

    const cosH = Math.cos(-heading);
    const sinH = Math.sin(-heading);

    const worldToRadar = (wx, wz) => {
      const dx = wx - carX;
      const dz = wz - carZ;
      const rx = dx * cosH - dz * sinH;
      const rz = dx * sinH + dz * cosH;
      return [cx + rx * pxPerMeter, cy + rz * pxPerMeter];
    };

    // Draw OSM street network with GTA high-contrast road casing
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    for (const r of roads) {
      if (r.pts.length < 2) continue;
      const dx0 = r.pts[0].x - carX;
      const dz0 = r.pts[0].z - carZ;
      if (Math.abs(dx0) > this.rangeMeters * 2.4 && Math.abs(dz0) > this.rangeMeters * 2.4) continue;

      ctx.strokeStyle =
        r.tier === 'highway'
          ? isDay ? '#64748b' : '#586985'
          : r.tier === 'major'
          ? isDay ? '#8899ad' : '#3a4861'
          : isDay ? '#b8c7d6' : '#222d42';
      ctx.lineWidth = r.tier === 'highway' ? 3.2 : r.tier === 'major' ? 2.1 : 1.1;

      ctx.beginPath();
      for (let i = 0; i < r.pts.length; i++) {
        const [sx, sy] = worldToRadar(r.pts[i].x, r.pts[i].z);
        if (i === 0) ctx.moveTo(sx, sy);
        else ctx.lineTo(sx, sy);
      }
      ctx.stroke();
    }

    // Active GPS route path (iconic bold glowing Vice cyan/pink GPS line)
    if (route && route.points.length >= 2) {
      const routeHex = '#' + theme.routePrimary.toString(16).padStart(6, '0');
      ctx.strokeStyle = isDay ? 'rgba(0,0,0,0.35)' : 'rgba(0,0,0,0.65)';
      ctx.lineWidth = 6.2;
      ctx.beginPath();
      for (let i = 0; i < route.points.length; i++) {
        const [sx, sy] = worldToRadar(route.points[i].x, route.points[i].z);
        if (i === 0) ctx.moveTo(sx, sy);
        else ctx.lineTo(sx, sy);
      }
      ctx.stroke();

      ctx.strokeStyle = routeHex;
      ctx.lineWidth = 3.8;
      ctx.stroke();

      // Waypoint blip (clamped to border if outside radar)
      const end = route.points[route.points.length - 1];
      let [ex, ey] = worldToRadar(end.x, end.z);
      ex = Math.max(10, Math.min(w - 10, ex));
      ey = Math.max(10, Math.min(h - 10, ey));
      ctx.fillStyle = '#' + theme.routeSecondary.toString(16).padStart(6, '0');
      ctx.beginPath();
      ctx.arc(ex, ey, 5.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 1.8;
      ctx.stroke();
    }

    // North blip clamped to top/edges
    const [nx, ny] = worldToRadar(carX, carZ - 200);
    const nvx = nx - cx;
    const nvy = ny - cy;
    const scaleX = nvx !== 0 ? (w * 0.45) / Math.abs(nvx) : Infinity;
    const scaleY = nvy !== 0 ? (h * 0.42) / Math.abs(nvy) : Infinity;
    const t = Math.min(scaleX, scaleY, 1);
    const nEdgeX = cx + nvx * t;
    const nEdgeY = cy + nvy * t;

    ctx.fillStyle = '#0f172a';
    ctx.beginPath();
    ctx.arc(nEdgeX, nEdgeY, 7.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ff4d6d';
    ctx.font = '800 9px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('N', nEdgeX, nEdgeY + 0.5);

    // Classic GTA white-outlined player cursor blip
    ctx.fillStyle = '#ffffff';
    ctx.strokeStyle = '#090d16';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(cx, cy - 8);
    ctx.lineTo(cx + 6.5, cy + 6.5);
    ctx.lineTo(cx, cy + 3);
    ctx.lineTo(cx - 6.5, cy + 6.5);
    ctx.closePath();
    ctx.stroke();
    ctx.fill();
  }
}
