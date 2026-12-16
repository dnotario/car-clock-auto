#!/usr/bin/env python3
"""
Quantitative HUD Measurement & Visual Audit Harness for Hyundai Palisade (1920x720) & Standard AA displays.

Starts a local Vite preview/dev server against nav-web/, renders deterministic 3D map scenes
in headless Chromium (with SwiftShader WebGL), measures exact DOM bounding boxes for every
visible HUD element inside the Cielo safe-inset map corridor, computes Map Openness &
Ergonomics metrics, and saves annotated + raw screenshots.
"""

import argparse
import json
import math
import os
import subprocess
import sys
import time
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont
from playwright.sync_api import sync_playwright

REPO_ROOT = Path(__file__).resolve().parents[1] if (Path(__file__).resolve().parents[1] / "nav-web").exists() else Path("/home/antigravity/dnotario/my-auto")
NAV_WEB_DIR = REPO_ROOT / "nav-web"

# Compute Cielo insets mirroring CieloDashboardOverlay.kt + CieloTheme.kt
def compute_cielo_insets(width_dp: int, height_dp: int, deck_visible: bool, mode: str = "current"):
    if mode == "current":
        compact = height_dp < 460 or width_dp < 900
        rail_w = 76 if compact else 88
        max_right = max(300, width_dp - rail_w - 36 - 320)
        deck_w = min(max_right, max(310, min(436, int(width_dp * 0.35))))
        left = rail_w + 18
        right = (deck_w + 18) if deck_visible else 64
        return {"top": 0, "right": right, "bottom": 0, "left": left, "rail_w": rail_w, "deck_w": deck_w if deck_visible else 0}
    else:
        # Exact mirror of computeCieloChromeDimensions + computeCieloMapInsets in CieloTheme.kt
        is_wide = width_dp >= 640 or (width_dp >= 600 and width_dp > height_dp)
        short_wide = is_wide and height_dp <= 560 and width_dp >= 960
        compact = height_dp < 520 or width_dp < 900
        rail_w = 74 if (short_wide and height_dp <= 500) else (76 if compact else 88)
        min_corridor = 360 if short_wide else 320
        max_right = max(290, width_dp - rail_w - 36 - min_corridor)
        if short_wide:
            deck_w = min(max_right, max(300, min(380, int(width_dp * 0.295))))
        else:
            deck_w = min(max_right, max(310, min(436, int(width_dp * 0.35))))
        left = rail_w + 18
        right = (deck_w + 18) if deck_visible else 64
        return {"top": 0, "right": right, "bottom": 0, "left": left, "rail_w": rail_w, "deck_w": deck_w if deck_visible else 0}


PROFILES = [
    # Primary Hyundai Palisade 12.3" 1920x720 @ 240dpi (1.5x) = 1280x480 dp
    {"id": "palisade_240_deck_nav_day",    "w": 1280, "h": 480, "deck": True,  "snapshot": "day",        "label": "Palisade 1280x480 (240dpi) · Nav Day + Deck"},
    {"id": "palisade_240_deck_nav_night",  "w": 1280, "h": 480, "deck": True,  "snapshot": "night",      "label": "Palisade 1280x480 (240dpi) · Nav Night + Deck"},
    {"id": "palisade_240_deck_preview",    "w": 1280, "h": 480, "deck": True,  "snapshot": "ux-preview", "label": "Palisade 1280x480 (240dpi) · Preview + Deck"},
    {"id": "palisade_240_deck_explore",    "w": 1280, "h": 480, "deck": True,  "snapshot": "ux-explore", "label": "Palisade 1280x480 (240dpi) · Explore + Deck"},
    {"id": "palisade_240_full_nav_day",    "w": 1280, "h": 480, "deck": False, "snapshot": "day",        "label": "Palisade 1280x480 (240dpi) · Nav Full-Map"},
    # Stress test: Palisade 1920x720 @ 260dpi = 1180x443 dp
    {"id": "palisade_260_deck_nav_day",    "w": 1180, "h": 443, "deck": True,  "snapshot": "day",        "label": "Palisade 1180x443 (260dpi) · Nav Day + Deck"},
    # Alternate Palisade / Kia Gen5W @ 213dpi = 1440x540 dp
    {"id": "palisade_213_deck_nav_day",    "w": 1440, "h": 540, "deck": True,  "snapshot": "day",        "label": "Palisade 1440x540 (213dpi) · Nav Day + Deck"},
    # Standard 1280x720 @ 160dpi regression guard
    {"id": "std_720p_deck_nav_day",        "w": 1280, "h": 720, "deck": True,  "snapshot": "day",        "label": "Standard 1280x720 (160dpi) · Nav Day + Deck"},
]


MEASURE_JS = """
(insets) => {
  const W = window.innerWidth;
  const H = window.innerHeight;
  const cLeft = insets.left;
  const cRight = W - insets.right;
  const cTop = insets.top;
  const cBottom = H - insets.bottom;
  const cW = Math.max(1, cRight - cLeft);
  const cH = Math.max(1, cBottom - cTop);

  const isVisible = (el) => {
    if (!el) return false;
    const style = window.getComputedStyle(el);
    if (style.display === 'none' || style.visibility === 'hidden' || parseFloat(style.opacity) < 0.05) return false;
    const r = el.getBoundingClientRect();
    return r.width > 1 && r.height > 1;
  };

  // Leaf HUD visual containers that actually paint pixels over the map
  const hudSelectors = [
    { key: 'search-pill', sel: '#explore-search-trigger' },
    { key: 'category-strip', sel: '.category-strip' },
    { key: 'preview-header', sel: '#preview-header' },
    { key: 'turn-card', sel: '#btn-turn-card' },
    { key: 'then-pill', sel: '#then-pill' },
    { key: 'lane-pill', sel: '#lane-pill' },
    { key: 'recenter-pill', sel: '#btn-recenter' },
    { key: 'speed-limit', sel: '#speed-limit-sign' },
    { key: 'speed-circle', sel: '#speed-circle' },
    { key: 'preview-sheet', sel: '#preview-sheet' },
    { key: 'nav-dock-pill', sel: '.nav-dock-pill' },
    { key: 'map-controls-rail', sel: '#map-controls-rail' },
    { key: 'attribution', sel: '#attribution-text' },
  ];

  const boxes = [];
  for (const item of hudSelectors) {
    const el = document.querySelector(item.sel);
    if (!isVisible(el)) continue;
    // Check ancestors for hidden/display:none
    let p = el.parentElement;
    let ancHidden = false;
    while (p && p !== document.body) {
      const ps = window.getComputedStyle(p);
      if (ps.display === 'none' || ps.visibility === 'hidden' || parseFloat(ps.opacity) < 0.05) {
        ancHidden = true;
        break;
      }
      p = p.parentElement;
    }
    if (ancHidden) continue;
    const r = el.getBoundingClientRect();
    boxes.push({
      key: item.key,
      left: r.left,
      top: r.top,
      right: r.right,
      bottom: r.bottom,
      width: r.width,
      height: r.height,
    });
  }

  // Filter out attribution from collision/occlusion grid since it's 10px subtle text
  const primaryBoxes = boxes.filter(b => b.key !== 'attribution');

  // Compute exact pixel occupancy grid inside map corridor (step = 2px)
  const step = 2;
  const cols = Math.ceil(cW / step);
  const rows = Math.ceil(cH / step);
  let occupiedCells = 0;
  const totalCells = cols * rows;

  // Center driving lane = central 40% of corridor width (30%..70% of cW)
  const centerStartCol = Math.floor(cols * 0.30);
  const centerEndCol = Math.ceil(cols * 0.70);
  let centerColMaxOpenRows = [];

  for (let gx = 0; gx < cols; gx++) {
    const x = cLeft + gx * step + step * 0.5;
    let curRun = 0;
    let bestRun = 0;
    for (let gy = 0; gy < rows; gy++) {
      const y = cTop + gy * step + step * 0.5;
      let hit = false;
      for (const b of primaryBoxes) {
        if (x >= b.left && x <= b.right && y >= b.top && y <= b.bottom) {
          hit = true;
          break;
        }
      }
      if (hit) {
        occupiedCells++;
        if (curRun > bestRun) bestRun = curRun;
        curRun = 0;
      } else {
        curRun++;
      }
    }
    if (curRun > bestRun) bestRun = curRun;
    if (gx >= centerStartCol && gx < centerEndCol) {
      centerColMaxOpenRows.push(bestRun);
    }
  }

  const mapOpenAreaPct = ((totalCells - occupiedCells) / totalCells) * 100;
  const screenMapAreaPct = (((totalCells - occupiedCells) * step * step) / (W * H)) * 100;

  const centerMinOpenPx = Math.min(...centerColMaxOpenRows) * step;
  const centerMeanOpenPx = (centerColMaxOpenRows.reduce((a, b) => a + b, 0) / Math.max(1, centerColMaxOpenRows.length)) * step;
  const centerMinOpenPct = (centerMinOpenPx / cH) * 100;
  const centerMeanOpenPct = (centerMeanOpenPx / cH) * 100;

  // Pairwise collisions (ignore nested/touching intentional pairs like then-pill + lane-pill, or turn-card + sub-pills with <=2px seam)
  const collisions = [];
  for (let i = 0; i < primaryBoxes.length; i++) {
    for (let j = i + 1; j < primaryBoxes.length; j++) {
      const a = primaryBoxes[i];
      const b = primaryBoxes[j];
      const ox = Math.min(a.right, b.right) - Math.max(a.left, b.left);
      const oy = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top);
      if (ox > 2 && oy > 2) {
        collisions.push({ a: a.key, b: b.key, ox: Math.round(ox), oy: Math.round(oy) });
      }
    }
  }

  // Out-of-corridor overflows (2px tolerance)
  const overflows = [];
  for (const b of primaryBoxes) {
    if (b.left < cLeft - 2 || b.right > cRight + 2 || b.top < cTop - 2 || b.bottom > cBottom + 2) {
      overflows.push({
        key: b.key,
        dLeft: Math.round(cLeft - b.left),
        dRight: Math.round(b.right - cRight),
        dTop: Math.round(cTop - b.top),
        dBottom: Math.round(b.bottom - cBottom),
      });
    }
  }

  // Top & bottom HUD heights
  const topKeys = new Set(['search-pill', 'category-strip', 'preview-header', 'turn-card', 'then-pill', 'lane-pill']);
  const bottomKeys = new Set(['preview-sheet', 'nav-dock-pill', 'speed-limit', 'speed-circle', 'recenter-pill']);
  const topBoxes = primaryBoxes.filter(b => topKeys.has(b.key));
  const bottomBoxes = primaryBoxes.filter(b => bottomKeys.has(b.key));

  const topMaxBottom = topBoxes.length ? Math.max(...topBoxes.map(b => b.bottom)) : cTop;
  const bottomMinTop = bottomBoxes.length ? Math.min(...bottomBoxes.map(b => b.top)) : cBottom;

  const turnCardBox = primaryBoxes.find(b => b.key === 'turn-card');
  const dockPillBox = primaryBoxes.find(b => b.key === 'nav-dock-pill');
  const previewSheetBox = primaryBoxes.find(b => b.key === 'preview-sheet');

  // Left-column vertical gap (between top-left elements and bottom-left elements that overlap horizontally with left 45% of corridor)
  const leftSplitX = cLeft + cW * 0.45;
  const leftTopBoxes = topBoxes.filter(b => b.left < leftSplitX);
  const leftBottomBoxes = bottomBoxes.filter(b => b.left < leftSplitX);
  const leftTopBottom = leftTopBoxes.length ? Math.max(...leftTopBoxes.map(b => b.bottom)) : cTop;
  const leftBottomTop = leftBottomBoxes.length ? Math.min(...leftBottomBoxes.map(b => b.top)) : cBottom;
  const leftColGapPx = Math.max(0, leftBottomTop - leftTopBottom);
  const leftColGapPct = (leftColGapPx / cH) * 100;

  // Check minimum touch target among visible interactive buttons in HUD
  const btnEls = Array.from(document.querySelectorAll('.hud-top-left button, .hud-bottom-bar button, .hud-bottom-left button, .hud-right-rail button'));
  let minTouchPx = 999;
  let smallestBtn = null;
  for (const btn of btnEls) {
    if (!isVisible(btn)) continue;
    let p = btn.parentElement;
    let ancHidden = false;
    while (p && p !== document.body) {
      if (window.getComputedStyle(p).display === 'none') { ancHidden = true; break; }
      p = p.parentElement;
    }
    if (ancHidden) continue;
    const r = btn.getBoundingClientRect();
    const dim = Math.min(r.width, r.height);
    if (dim < minTouchPx) {
      minTouchPx = dim;
      smallestBtn = { id: btn.id || btn.className, w: Math.round(r.width), h: Math.round(r.height) };
    }
  }

  return {
    viewport: { W, H, cLeft, cRight, cW, cH },
    dataset: {
      uxState: document.body.dataset.uxState,
      cieloMode: document.body.dataset.cieloMode,
      cieloCorridor: document.body.dataset.cieloCorridor,
      cieloPill: document.body.dataset.cieloPill,
      cieloTopAlign: document.body.dataset.cieloTopAlign,
      cieloHeight: document.body.dataset.cieloHeight || '',
    },
    metrics: {
      centerMinOpenPx: Math.round(centerMinOpenPx),
      centerMinOpenPct: Number(centerMinOpenPct.toFixed(1)),
      centerMeanOpenPx: Math.round(centerMeanOpenPx),
      centerMeanOpenPct: Number(centerMeanOpenPct.toFixed(1)),
      mapOpenAreaPct: Number(mapOpenAreaPct.toFixed(1)),
      screenMapAreaPct: Number(screenMapAreaPct.toFixed(1)),
      corridorWidthPct: Number(((cW / W) * 100).toFixed(1)),
      topTotalPx: Math.round(topMaxBottom - cTop),
      topTotalPct: Number((((topMaxBottom - cTop) / cH) * 100).toFixed(1)),
      turnCardH: turnCardBox ? Math.round(turnCardBox.height) : 0,
      turnCardW: turnCardBox ? Math.round(turnCardBox.width) : 0,
      turnCardHPct: turnCardBox ? Number(((turnCardBox.height / cH) * 100).toFixed(1)) : 0,
      dockPillH: dockPillBox ? Math.round(dockPillBox.height) : 0,
      dockPillW: dockPillBox ? Math.round(dockPillBox.width) : 0,
      previewSheetH: previewSheetBox ? Math.round(previewSheetBox.height) : 0,
      bottomTotalPx: Math.round(cBottom - bottomMinTop),
      bottomTotalPct: Number((((cBottom - bottomMinTop) / cH) * 100).toFixed(1)),
      leftColGapPx: Math.round(leftColGapPx),
      leftColGapPct: Number(leftColGapPct.toFixed(1)),
      minTouchPx: minTouchPx === 999 ? 0 : Math.round(minTouchPx),
      smallestBtn,
      collisionCount: collisions.length,
      overflowCount: overflows.length,
    },
    collisions,
    overflows,
    boxes: primaryBoxes.map(b => ({
      key: b.key,
      x: Math.round(b.left),
      y: Math.round(b.top),
      w: Math.round(b.width),
      h: Math.round(b.height),
    })),
  };
}
"""


def compute_score(m: dict) -> float:
    # 35 pts: center vertical open (0% -> 0, >=95% -> 35)
    s_center = min(1.0, max(0.0, m["centerMinOpenPct"] / 95.0)) * 35.0
    # 25 pts: unobstructed map area inside corridor (45% -> 0, >=80% -> 25)
    s_area = min(1.0, max(0.0, (m["mapOpenAreaPct"] - 45.0) / 35.0)) * 25.0
    # 15 pts: left column gap (15% -> 0, >=55% -> 15)
    s_gap = min(1.0, max(0.0, (m["leftColGapPct"] - 15.0) / 40.0)) * 15.0
    # 15 pts: top HUD height compactness (<=24% -> 15, >=42% -> 0)
    s_top = min(1.0, max(0.0, (42.0 - m["topTotalPct"]) / 18.0)) * 15.0
    # 10 pts: zero collisions & zero overflows
    s_clean = max(0.0, 10.0 - 5.0 * (m["collisionCount"] + m["overflowCount"]))
    # Touch target penalty if < 42px
    p_touch = 0.0 if m["minTouchPx"] >= 44 else (44 - m["minTouchPx"]) * 0.5
    return round(max(0.0, s_center + s_area + s_gap + s_top + s_clean - p_touch), 1)


def draw_cielo_chrome_preview(img_path: Path, out_path: Path, insets: dict, label: str, metrics: dict, score: float, is_night: bool):
    """Draws subtle Cielo Left Rail & Right Deck frosted simulation panels + metric badge so visual audits reflect the real car screen."""
    img = Image.open(img_path).convert("RGBA")
    W, H = img.size
    overlay = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    draw = ImageDraw.Draw(overlay)

    glass_fill = (14, 22, 38, 175) if is_night else (242, 247, 255, 185)
    glass_border = (255, 255, 255, 70) if is_night else (15, 23, 42, 55)
    text_color = (240, 246, 255, 230) if is_night else (15, 23, 42, 220)
    sub_color = (160, 180, 210, 200) if is_night else (60, 75, 100, 200)

    # Left Cielo Rail
    rail_w = insets["rail_w"]
    if rail_w > 0:
        pad_y = 14
        draw.rounded_rectangle([12, pad_y, 12 + rail_w, H - pad_y], radius=24, fill=glass_fill, outline=glass_border, width=2)
        draw.text((22, pad_y + 12), "CIELO", fill=sub_color)
        draw.text((22, pad_y + 28), "RAIL", fill=sub_color)
        draw.text((22, H - pad_y - 26), f"{rail_w}dp", fill=sub_color)

    # Right Cielo Deck or Edge Peek
    deck_w = insets["deck_w"]
    if deck_w > 0:
        pad_y = 14
        x0 = W - 12 - deck_w
        x1 = W - 12
        mid = H // 2
        # Media card top half
        draw.rounded_rectangle([x0, pad_y, x1, mid - 6], radius=24, fill=glass_fill, outline=glass_border, width=2)
        draw.text((x0 + 18, pad_y + 16), f"MEDIA CARD ({deck_w}dp)", fill=text_color)
        draw.text((x0 + 18, pad_y + 36), "Midnight City · M83 · Spotify", fill=sub_color)
        # Messages card bottom half
        draw.rounded_rectangle([x0, mid + 6, x1, H - pad_y], radius=24, fill=glass_fill, outline=glass_border, width=2)
        draw.text((x0 + 18, mid + 22), "MESSAGES CARD", fill=text_color)
        draw.text((x0 + 18, mid + 42), "Maya Lin · WhatsApp", fill=sub_color)
    else:
        # Edge peek pill
        draw.rounded_rectangle([W - 50, H // 2 - 44, W - 10, H // 2 + 44], radius=20, fill=glass_fill, outline=glass_border, width=2)

    # Subtle metric telemetry ribbon at top-right of right card (never covers map!)
    badge_text = (
        f"Score {score}/100 | CenterV {metrics['centerMinOpenPct']}% ({metrics['centerMinOpenPx']}px) | "
        f"MapOpen {metrics['mapOpenAreaPct']}% | Top {metrics['topTotalPx']}px | Bot {metrics['bottomTotalPx']}px | "
        f"Gap {metrics['leftColGapPx']}px"
    )
    if deck_w > 0:
        bx = W - 12 - deck_w + 14
        by = H - 36
        draw.text((bx, by), f"Score: {score}/100", fill=(74, 222, 128, 255) if score >= 80 else (251, 191, 36, 255))
        draw.text((bx + 110, by), f"CenterV: {metrics['centerMinOpenPct']}%  Open: {metrics['mapOpenAreaPct']}%", fill=text_color)
    else:
        # Small subtle bottom-right tag inside full-map only in annotated version
        draw.rectangle([W - 520, 4, W - 8, 22], fill=(0, 0, 0, 150))
        draw.text((W - 512, 7), badge_text, fill=(255, 255, 255, 235))

    composed = Image.alpha_composite(img, overlay).convert("RGB")
    composed.save(out_path)


def wait_for_port(port: int, timeout: float = 20.0):
    import urllib.request
    start = time.time()
    while time.time() - start < timeout:
        try:
            with urllib.request.urlopen(f"http://127.0.0.1:{port}/", timeout=1.0) as r:
                if r.status == 200:
                    return True
        except Exception:
            time.sleep(0.25)
    return False


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--out-dir", required=True)
    parser.add_argument("--cielo-mode", choices=["current", "optimized"], default="current")
    parser.add_argument("--tag", default="iter")
    parser.add_argument("--port", type=int, default=4183)
    parser.add_argument("--skip-build", action="store_true")
    args = parser.parse_args()

    out_dir = Path(args.out_dir)
    out_dir.mkdir(parents=True, exist_ok=True)

    if not args.skip_build:
        print(f"[{args.tag}] Building nav-web...")
        subprocess.run(["npm", "run", "build"], cwd=NAV_WEB_DIR, check=True, stdout=subprocess.PIPE, stderr=subprocess.STDOUT)

    server = subprocess.Popen(
        ["npx", "vite", "preview", "--host", "127.0.0.1", "--port", str(args.port), "--strictPort"],
        cwd=NAV_WEB_DIR,
        stdout=subprocess.DEVNULL,
        stderr=subprocess.DEVNULL,
    )
    try:
        if not wait_for_port(args.port):
            raise RuntimeError(f"Vite preview failed to start on port {args.port}")

        results = []
        with sync_playwright() as p:
            browser = p.chromium.launch(
                headless=True,
                executable_path="/usr/bin/google-chrome",
                args=[
                    "--use-gl=angle",
                    "--use-angle=swiftshader",
                    "--enable-webgl",
                    "--ignore-gpu-blocklist",
                    "--no-sandbox",
                    "--disable-dev-shm-usage",
                ],
            )
            for prof in PROFILES:
                insets = compute_cielo_insets(prof["w"], prof["h"], prof["deck"], mode=args.cielo_mode)
                context = browser.new_context(viewport={"width": prof["w"], "height": prof["h"]}, device_scale_factor=1)
                page = context.new_page()

                # Block external network tile/search fetches so offline SF tiles load fast & deterministically
                page.route("**/*", lambda route: route.continue_() if "127.0.0.1" in route.request.url or "localhost" in route.request.url else route.abort())

                url = f"http://127.0.0.1:{args.port}/?snapshot={prof['snapshot']}"
                page.goto(url, wait_until="domcontentloaded")
                page.wait_for_function("() => Boolean(window.NavBridge)", timeout=15000)

                # Apply Cielo safe insets
                page.evaluate(
                    "([t, r, b, l]) => window.NavBridge.setSafeInsets(t, r, b, l)",
                    [insets["top"], insets["right"], insets["bottom"], insets["left"]],
                )

                # Wait for route + initial WebGL frames to render
                try:
                    page.wait_for_function("() => Boolean(window.__snapshotReady)", timeout=12000)
                except Exception:
                    pass
                page.wait_for_timeout(900)

                # Ensure lane guidance & then-pill are visible in navigating snapshots so we measure worst-case real-world nav HUD!
                if prof["snapshot"] in ("day", "night"):
                    page.evaluate("""() => {
                      const thenPill = document.getElementById('then-pill');
                      if (thenPill) {
                        thenPill.classList.remove('hidden');
                        const ti = document.getElementById('then-icon');
                        if (ti && !ti.innerHTML.trim()) {
                          ti.innerHTML = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M9 18V7l8 0"/><path d="m14 4 3 3-3 3"/></svg>';
                        }
                      }
                      const lanePill = document.getElementById('lane-pill');
                      if (lanePill && lanePill.classList.contains('hidden')) {
                        lanePill.classList.remove('hidden');
                        lanePill.innerHTML = '<span class="lane-item"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4"><path d="M12 19V5m-4 4 4-4 4 4"/></svg></span><span class="lane-item active"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4"><path d="M9 19v-7a3 3 0 0 1 3-3h6m-3-3 3 3-3 3"/></svg></span><span class="lane-item active"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4"><path d="M9 19v-7a3 3 0 0 1 3-3h6m-3-3 3 3-3 3"/></svg></span>';
                      }
                      const sl = document.getElementById('speed-limit-sign');
                      if (sl) sl.classList.remove('hidden');
                      const sc = document.getElementById('speed-circle');
                      if (sc) sc.classList.remove('hidden');
                    }""")
                    page.wait_for_timeout(200)

                raw_png = out_dir / f"{args.tag}_{prof['id']}_raw.png"
                comp_png = out_dir / f"{args.tag}_{prof['id']}.png"
                page.screenshot(path=str(raw_png))

                data = page.evaluate(MEASURE_JS, insets)
                score = compute_score(data["metrics"])
                data["id"] = prof["id"]
                data["label"] = prof["label"]
                data["insets"] = insets
                data["score"] = score
                results.append(data)

                draw_cielo_chrome_preview(
                    raw_png, comp_png, insets, prof["label"], data["metrics"], score,
                    is_night=(prof["snapshot"] == "night"),
                )
                context.close()
            browser.close()

        # Print clean summary table
        palisade_scores = [r["score"] for r in results if r["id"].startswith("palisade_")]
        avg_palisade = round(sum(palisade_scores) / max(1, len(palisade_scores)), 1)
        avg_all = round(sum(r["score"] for r in results) / max(1, len(results)), 1)

        summary = {
            "tag": args.tag,
            "cielo_mode": args.cielo_mode,
            "avg_palisade_score": avg_palisade,
            "avg_all_score": avg_all,
            "results": results,
        }
        (out_dir / f"{args.tag}_metrics.json").write_text(json.dumps(summary, indent=2))

        print(f"\n=== {args.tag.upper()} (cielo={args.cielo_mode}) | Palisade Avg: {avg_palisade}/100 | Overall Avg: {avg_all}/100 ===")
        hdr = f"{'Scene':<30} {'Score':>5} {'CtrV%':>6} {'CtrPx':>5} {'Open%':>6} {'TopPx':>5} {'CardH':>5} {'BotPx':>5} {'GapPx':>5} {'Col':>3} {'Ovf':>3} {'MinT':>4}"
        print(hdr)
        print("-" * len(hdr))
        for r in results:
            m = r["metrics"]
            print(
                f"{r['id']:<30} {r['score']:>5.1f} {m['centerMinOpenPct']:>5.1f}% {m['centerMinOpenPx']:>5} "
                f"{m['mapOpenAreaPct']:>5.1f}% {m['topTotalPx']:>5} {m['turnCardH']:>5} {m['bottomTotalPx']:>5} "
                f"{m['leftColGapPx']:>5} {m['collisionCount']:>3} {m['overflowCount']:>3} {m['minTouchPx']:>4}"
            )
            if r["collisions"]:
                print(f"   COLLISIONS: {r['collisions']}")
            if r["overflows"]:
                print(f"   OVERFLOWS:  {r['overflows']}")
    finally:
        server.terminate()
        server.wait(timeout=5)


if __name__ == "__main__":
    main()
