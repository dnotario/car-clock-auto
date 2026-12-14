/**
 * Crisp heading-up 2D Tactical Radar Minimap rendered onto a <canvas>.
 * Clicking anywhere on the radar converts the point to lat/lon and triggers navigation!
 */
export class TacticalMinimap {
  constructor(canvas, onPickXZ) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.onPickXZ = onPickXZ;
    this.rangeMeters = 360; // radius visible from center to edge
    this.lastCenter = { x: 0, z: 0, heading: 0 };

    this._setupDpi();
    canvas.addEventListener('click', (e) => this._handleClick(e));
  }

  _setupDpi() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const rect = this.canvas.getBoundingClientRect();
    const size = Math.max(120, Math.round(rect.width || 168));
    this.size = size;
    this.canvas.width = size * dpr;
    this.canvas.height = size * dpr;
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  _handleClick(e) {
    if (!this.onPickXZ) return;
    const rect = this.canvas.getBoundingClientRect();
    const cx = rect.width * 0.5;
    const cy = rect.height * 0.5;
    const px = e.clientX - rect.left - cx;
    const py = e.clientY - rect.top - cy;

    const scale = this.rangeMeters / (rect.width * 0.48);
    // Screen local (rx, rz) where screen-up (-py) = car forward (-Z)
    const rx = px * scale;
    const rz = py * scale;

    // Rotate from heading-up screen space back to world XZ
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
    const s = this.size;
    const cx = s * 0.5;
    const cy = s * 0.54;
    const pxPerMeter = (s * 0.48) / this.rangeMeters;

    const isDay = theme.id === 'day';
    ctx.clearRect(0, 0, s, s);

    // Background radar fill
    ctx.fillStyle = isDay ? 'rgba(241, 245, 249, 0.92)' : 'rgba(8, 15, 28, 0.88)';
    ctx.fillRect(0, 0, s, s);

    // Subtle radar range ring
    ctx.strokeStyle = isDay ? 'rgba(15, 23, 42, 0.1)' : 'rgba(148, 163, 184, 0.16)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(cx, cy, s * 0.3, 0, Math.PI * 2);
    ctx.stroke();

    const cosH = Math.cos(-heading);
    const sinH = Math.sin(-heading);

    const worldToRadar = (wx, wz) => {
      const dx = wx - carX;
      const dz = wz - carZ;
      // Rotate world so car's heading points straight up (-Y on canvas)
      const rx = dx * cosH - dz * sinH;
      const rz = dx * sinH + dz * cosH;
      return [cx + rx * pxPerMeter, cy + rz * pxPerMeter];
    };

    // Draw OSM roads
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    for (const r of roads) {
      if (r.pts.length < 2) continue;
      // Quick bounds cull on first point
      const dx0 = r.pts[0].x - carX;
      const dz0 = r.pts[0].z - carZ;
      if (Math.abs(dx0) > this.rangeMeters * 1.8 && Math.abs(dz0) > this.rangeMeters * 1.8) continue;

      ctx.strokeStyle =
        r.tier === 'highway'
          ? isDay ? '#64748b' : '#475f82'
          : r.tier === 'major'
          ? isDay ? '#94a3b8' : '#314461'
          : isDay ? '#cbd5e1' : '#1f2e45';
      ctx.lineWidth = r.tier === 'highway' ? 2.6 : r.tier === 'major' ? 1.8 : 1.0;

      ctx.beginPath();
      for (let i = 0; i < r.pts.length; i++) {
        const [sx, sy] = worldToRadar(r.pts[i].x, r.pts[i].z);
        if (i === 0) ctx.moveTo(sx, sy);
        else ctx.lineTo(sx, sy);
      }
      ctx.stroke();
    }

    // Draw active OSRM route
    if (route && route.points.length >= 2) {
      const routeHex = '#' + theme.routePrimary.toString(16).padStart(6, '0');
      ctx.strokeStyle = routeHex;
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      for (let i = 0; i < route.points.length; i++) {
        const [sx, sy] = worldToRadar(route.points[i].x, route.points[i].z);
        if (i === 0) ctx.moveTo(sx, sy);
        else ctx.lineTo(sx, sy);
      }
      ctx.stroke();

      // Destination dot (clamped to edge if off-radar)
      const end = route.points[route.points.length - 1];
      let [ex, ey] = worldToRadar(end.x, end.z);
      const vx = ex - cx;
      const vy = ey - cy;
      const maxR = s * 0.44;
      const dist = Math.hypot(vx, vy);
      if (dist > maxR) {
        ex = cx + (vx / dist) * maxR;
        ey = cy + (vy / dist) * maxR;
      }
      ctx.fillStyle = routeHex;
      ctx.beginPath();
      ctx.arc(ex, ey, 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 1.5;
      ctx.stroke();
    }

    // North indicator on rim
    const [nx, ny] = worldToRadar(carX, carZ - 100);
    const nvx = nx - cx;
    const nvy = ny - cy;
    const nl = Math.hypot(nvx, nvy) || 1;
    const nRimX = cx + (nvx / nl) * (s * 0.43);
    const nRimY = cy + (nvy / nl) * (s * 0.43);
    ctx.fillStyle = '#ef4444';
    ctx.font = '700 10px Inter, system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('N', nRimX, nRimY);

    // Player heading cone
    const grad = ctx.createRadialGradient(cx, cy, 2, cx, cy - 16, 26);
    grad.addColorStop(0, isDay ? 'rgba(0, 122, 255, 0.35)' : 'rgba(0, 240, 181, 0.35)');
    grad.addColorStop(1, 'rgba(0, 240, 181, 0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.arc(cx, cy, 26, -Math.PI * 0.72, -Math.PI * 0.28);
    ctx.closePath();
    ctx.fill();

    // Player chevron
    ctx.fillStyle = '#e63946';
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(cx, cy - 7);
    ctx.lineTo(cx + 5.5, cy + 6);
    ctx.lineTo(cx, cy + 3);
    ctx.lineTo(cx - 5.5, cy + 6);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }
}
