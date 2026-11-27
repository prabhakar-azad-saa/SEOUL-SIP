/* ==========================================================================
   SEOUL SIP — 8-State Scroll-Driven Editorial Cut-Out Story Engine
   Faithful to the Emberleaf Figma Smart-Animate architecture:
   - DESK 1440×900 / PORT 390×844 contain frame scaling
   - 8 fixed states with exact linear scroll-scrub + 140ms ease-out release settle
   - BFS flood-fill exterior white-keying (zero holes in milk foam/coconut!)
   - Exact translucent apricot-backdrop funnel keying & translucent dome lid
   - Seamless curtain lift after state 7 into the complete café website
   ========================================================================== */

(function () {
  'use strict';

  const REDUCED = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const EASE_OUT = (t) => {
    // Exact cubic-bezier(0, 0, 0.58, 1) approximation via Newton-Raphson
    const x1 = 0, y1 = 0, x2 = 0.58, y2 = 1;
    let u = t;
    for (let i = 0; i < 6; i++) {
      const cx = 3 * x1 * (1 - u) * (1 - u) * u + 3 * x2 * (1 - u) * u * u + u * u * u;
      const dx = 3 * x1 * (1 - u) * (1 - u) + 6 * (x2 - x1) * (1 - u) * u + 3 * (1 - x2) * u * u;
      if (Math.abs(dx) < 1e-5) break;
      u -= (cx - t) / dx;
      u = Math.max(0, Math.min(1, u));
    }
    return 3 * y1 * (1 - u) * (1 - u) * u + 3 * y2 * (1 - u) * u * u + u * u * u;
  };

  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const lerp = (a, b, t) => a + (b - a) * t;

  /* Higgsfield transparent sprite sheets for botanicals, drop & travertine plinths */
  const PROXY = (url, w = 2048) =>
    `https://images.higgs.ai/?default=1&output=webp&url=${encodeURIComponent(url)}&w=${w}&q=85`;

  const SHEET_INGR = PROXY(
    'https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20261124_030133_951f1e52-743a-4384-8e3b-b48d09875864.png',
    2048
  );
  const SHEET_TINS = PROXY(
    'https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20261124_030106_c6bd583e-b8e6-415e-97de-f03e46986ba5.png',
    2048
  );

  const SPRITES = {
    i_rose:   { sheet: SHEET_INGR, W: 2048, H: 1152, x: 61,   y: 655,  w: 409, h: 346 },
    i_peel:   { sheet: SHEET_INGR, W: 2048, H: 1152, x: 1561, y: 187,  w: 410, h: 295 },
    i_cassia: { sheet: SHEET_INGR, W: 2048, H: 1152, x: 1054, y: 173,  w: 435, h: 275 },
    i_amber:  { sheet: SHEET_INGR, W: 2048, H: 1152, x: 616,  y: 650,  w: 338, h: 323 },
    drop:     { sheet: SHEET_INGR, W: 2048, H: 1152, x: 1151, y: 633,  w: 219, h: 355 },
    p_m:      { sheet: SHEET_TINS, W: 2048, H: 2048, x: 87,   y: 1556, w: 537, h: 280 },
    p_l:      { sheet: SHEET_TINS, W: 2048, H: 2048, x: 1449, y: 1355, w: 502, h: 480 },
    p_r:      { sheet: SHEET_TINS, W: 2048, H: 2048, x: 1449, y: 1355, w: 502, h: 480, mirror: true }
  };

  /* Local generated custom studio assets */
  const LOCAL_ASSETS = {
    hills:        './assets/story/hills.jpg',
    corner_left:  './assets/story/corner_left.jpg',
    corner_right: './assets/story/corner_right.jpg',
    funnel:       './assets/story/funnel.jpg',
    i_tea:        './assets/story/ing_arabica.jpg',
    i_card:       './assets/story/ing_coconut.jpg',
    tin_m:        './assets/story/cup_latte.jpg',
    lid_m:        './assets/story/lid_dome.jpg',
    tin_l:        './assets/story/cup_matcha.jpg',
    tin_r:        './assets/story/cup_gulabo.jpg'
  };

  /* ========================================================================
     RUNTIME CANVAS KEYING ALGORITHMS
     ======================================================================== */

  function loadImg(src, crossOrigin = true) {
    return new Promise((resolve) => {
      const img = new Image();
      if (crossOrigin && /^https?:/.test(src)) img.crossOrigin = 'anonymous';
      img.onload = () => resolve(img);
      img.onerror = () => resolve(null);
      img.src = src;
    });
  }

  /**
   * Top-down flood-fill white-sky key for hills.jpg + automatic hill crest ratio
   */
  function processHills(img, targetCanvas) {
    if (!img) return { crestRatio: 0.32, aspect: 768 / 1376 };
    const w = img.naturalWidth;
    const h = img.naturalHeight;
    targetCanvas.width = w;
    targetCanvas.height = h;
    const ctx = targetCanvas.getContext('2d', { willReadFrequently: true });
    ctx.drawImage(img, 0, 0, w, h);

    const id = ctx.getImageData(0, 0, w, h);
    const d = id.data;
    const visited = new Uint8Array(w * h);
    const queue = new Int32Array(w * h);
    let head = 0, tail = 0;

    // Seed top row
    for (let x = 0; x < w; x++) {
      const idx = x;
      const o = idx * 4;
      const m = Math.max(255 - d[o], 255 - d[o + 1], 255 - d[o + 2]);
      if (m < 44) {
        visited[idx] = 1;
        queue[tail++] = idx;
      }
    }

    while (head < tail) {
      const cur = queue[head++];
      const cx = cur % w;
      const cy = (cur - cx) / w;
      const o = cur * 4;
      d[o + 3] = 0;

      const neighbors = [
        cx > 0 ? cur - 1 : -1,
        cx < w - 1 ? cur + 1 : -1,
        cy > 0 ? cur - w : -1,
        cy < h - 1 ? cur + w : -1
      ];
      for (let i = 0; i < 4; i++) {
        const n = neighbors[i];
        if (n < 0 || visited[n]) continue;
        const no = n * 4;
        const m = Math.max(255 - d[no], 255 - d[no + 1], 255 - d[no + 2]);
        if (m < 44) {
          visited[n] = 1;
          queue[tail++] = n;
        }
      }
    }

    // Smooth anti-aliased fringe along hill crest boundary
    for (let y = 1; y < h - 1; y++) {
      for (let x = 1; x < w - 1; x++) {
        const idx = y * w + x;
        if (visited[idx]) continue;
        if (visited[idx - w] || visited[idx + w] || visited[idx - 1] || visited[idx + 1]) {
          const o = idx * 4;
          const m = Math.max(255 - d[o], 255 - d[o + 1], 255 - d[o + 2]);
          const a = clamp((m - 14) / 48, 0, 1);
          d[o + 3] = Math.round(a * 255);
          if (a > 0.05 && a < 1) {
            d[o]     = clamp(255 - (255 - d[o]) / a, 0, 255);
            d[o + 1] = clamp(255 - (255 - d[o + 1]) / a, 0, 255);
            d[o + 2] = clamp(255 - (255 - d[o + 2]) / a, 0, 255);
          }
        }
      }
    }

    ctx.putImageData(id, 0, 0);

    // Measure average hill crest Y across the horizontal span
    let crestSum = 0, crestCount = 0;
    for (let x = Math.floor(w * 0.08); x < Math.floor(w * 0.92); x += 4) {
      for (let y = 0; y < h; y++) {
        if (d[(y * w + x) * 4 + 3] > 180) {
          crestSum += y;
          crestCount++;
          break;
        }
      }
    }
    const crestRatio = crestCount > 0 ? crestSum / crestCount / h : 0.31;
    return { crestRatio, aspect: h / w };
  }

  /**
   * BFS Exterior Flood-Fill White-Key + Tight Bounding Box Crop.
   * Preserves all white milk foam, coconut flesh, ice sparkles & blossoms!
   */
  function processFloodCutout(img, targetCanvas, opts = {}) {
    if (!img) return { aspect: 1 };
    const maxDim = opts.maxDim || 1000;
    const scale = Math.min(1, maxDim / Math.max(img.naturalWidth, img.naturalHeight));
    const w = Math.round(img.naturalWidth * scale);
    const h = Math.round(img.naturalHeight * scale);

    const tmp = document.createElement('canvas');
    tmp.width = w;
    tmp.height = h;
    const tctx = tmp.getContext('2d', { willReadFrequently: true });
    tctx.drawImage(img, 0, 0, w, h);

    const id = tctx.getImageData(0, 0, w, h);
    const d = id.data;
    const visited = new Uint8Array(w * h);
    const queue = new Int32Array(w * h);
    let head = 0, tail = 0;

    const whiteMax = opts.whiteMax || 28;
    const shadowGreyMax = opts.shadowGreyMax || 46; // gentle soft studio shadow cleanup

    const isBg = (o) => {
      const r = d[o], g = d[o + 1], b = d[o + 2];
      const m = Math.max(255 - r, 255 - g, 255 - b);
      if (m <= whiteMax) return true;
      // Near-neutral pale studio shadow connected to white exterior
      const sat = Math.max(r, g, b) - Math.min(r, g, b);
      const lum = (r + g + b) / 3;
      return sat <= 10 && lum >= 255 - shadowGreyMax;
    };

    const seed = (idx) => {
      if (!visited[idx] && isBg(idx * 4)) {
        visited[idx] = 1;
        queue[tail++] = idx;
      }
    };

    for (let x = 0; x < w; x++) {
      seed(x);
      seed((h - 1) * w + x);
    }
    for (let y = 0; y < h; y++) {
      seed(y * w);
      seed(y * w + (w - 1));
    }

    while (head < tail) {
      const cur = queue[head++];
      const cx = cur % w;
      const cy = (cur - cx) / w;
      d[cur * 4 + 3] = 0;

      if (cx > 0) seed(cur - 1);
      if (cx < w - 1) seed(cur + 1);
      if (cy > 0) seed(cur - w);
      if (cy < h - 1) seed(cur + w);
    }

    // 2-ring anti-aliased fringe un-premultiply ONLY next to exterior background
    const fringe = new Uint8Array(w * h);
    for (let y = 1; y < h - 1; y++) {
      for (let x = 1; x < w - 1; x++) {
        const idx = y * w + x;
        if (visited[idx]) continue;
        if (visited[idx - 1] || visited[idx + 1] || visited[idx - w] || visited[idx + w]) {
          fringe[idx] = 1;
        }
      }
    }
    for (let i = 0; i < w * h; i++) {
      if (!fringe[i]) continue;
      const o = i * 4;
      const m = Math.max(255 - d[o], 255 - d[o + 1], 255 - d[o + 2]);
      const a = clamp((m - 10) / 52, 0, 1);
      d[o + 3] = Math.round(a * 255);
      if (a > 0.08 && a < 1) {
        d[o]     = clamp(255 - (255 - d[o]) / a, 0, 255);
        d[o + 1] = clamp(255 - (255 - d[o + 1]) / a, 0, 255);
        d[o + 2] = clamp(255 - (255 - d[o + 2]) / a, 0, 255);
      }
    }

    // Optional clear-dome glass transparency strictly above the cup's widest rim row
    if (opts.clearDomeTop) {
      let widestRow = 0, widestSpan = 0;
      const scanEnd = Math.floor(h * 0.58);
      for (let y = Math.floor(h * 0.18); y < scanEnd; y++) {
        let rowMin = w, rowMax = 0;
        for (let x = 0; x < w; x++) {
          if (d[(y * w + x) * 4 + 3] > 28) {
            if (x < rowMin) rowMin = x;
            if (x > rowMax) rowMax = x;
          }
        }
        const span = rowMax - rowMin;
        if (span > widestSpan) {
          widestSpan = span;
          widestRow = y;
        }
      }
      const domeCutoff = Math.max(0, widestRow - 8);
      for (let y = 0; y < domeCutoff; y++) {
        for (let x = 0; x < w; x++) {
          const o = (y * w + x) * 4;
          if (d[o + 3] === 0) continue;
          const r = d[o], g = d[o + 1], b = d[o + 2];
          const m = Math.max(255 - r, 255 - g, 255 - b);
          const a = clamp((m - 6) / 58, 0, 1);
          if (a <= 0.02) {
            d[o + 3] = 0;
          } else {
            const boost = Math.min(1, a * 1.18);
            d[o + 3] = Math.round(boost * 255);
            if (boost < 1) {
              d[o]     = clamp(255 - (255 - r) / boost, 0, 255);
              d[o + 1] = clamp(255 - (255 - g) / boost, 0, 255);
              d[o + 2] = clamp(255 - (255 - b) / boost, 0, 255);
            }
          }
        }
      }
    }

    tctx.putImageData(id, 0, 0);

    // Find tight bounding box
    let minX = w, minY = h, maxX = 0, maxY = 0;
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        if (d[(y * w + x) * 4 + 3] > 28) {
          if (x < minX) minX = x;
          if (y < minY) minY = y;
          if (x > maxX) maxX = x;
          if (y > maxY) maxY = y;
        }
      }
    }
    if (maxX <= minX || maxY <= minY) {
      minX = 0; minY = 0; maxX = w - 1; maxY = h - 1;
    }

    const pad = 4;
    minX = Math.max(0, minX - pad);
    minY = Math.max(0, minY - pad);
    maxX = Math.min(w - 1, maxX + pad);
    maxY = Math.min(h - 1, maxY + pad);

    const cw = maxX - minX + 1;
    const ch = maxY - minY + 1;
    targetCanvas.width = cw;
    targetCanvas.height = ch;
    const out = targetCanvas.getContext('2d');
    out.clearRect(0, 0, cw, ch);
    out.drawImage(tmp, minX, minY, cw, ch, 0, 0, cw, ch);
    return { aspect: ch / cw, w: cw, h: ch };
  }

  /**
   * Translucent Clear Dome Lid Key:
   * Keeps plastic dome see-through, upper espresso straw opaque, and trims the
   * submerged lower straw tail below the dome rim so it seats cleanly onto the cup.
   */
  function processTranslucentLid(img, targetCanvas) {
    if (!img) return { aspect: 1 };
    const maxDim = 900;
    const scale = Math.min(1, maxDim / Math.max(img.naturalWidth, img.naturalHeight));
    const w = Math.round(img.naturalWidth * scale);
    const h = Math.round(img.naturalHeight * scale);

    const tmp = document.createElement('canvas');
    tmp.width = w;
    tmp.height = h;
    const tctx = tmp.getContext('2d', { willReadFrequently: true });
    tctx.drawImage(img, 0, 0, w, h);

    const id = tctx.getImageData(0, 0, w, h);
    const d = id.data;
    let widestRow = Math.floor(h * 0.72), widestSpan = 0;

    for (let y = 0; y < h; y++) {
      let rMin = w, rMax = 0;
      for (let x = 0; x < w; x++) {
        const o = (y * w + x) * 4;
        const r = d[o], g = d[o + 1], b = d[o + 2];
        const m = Math.max(255 - r, 255 - g, 255 - b);
        const a = clamp((m - 6) / 56, 0, 1);
        if (a <= 0.02) {
          d[o + 3] = 0;
        } else {
          const boost = Math.min(1, a * 1.18);
          d[o + 3] = Math.round(boost * 255);
          if (boost < 1) {
            d[o]     = clamp(255 - (255 - r) / boost, 0, 255);
            d[o + 1] = clamp(255 - (255 - g) / boost, 0, 255);
            d[o + 2] = clamp(255 - (255 - b) / boost, 0, 255);
          }
          if (d[o + 3] > 28) {
            if (x < rMin) rMin = x;
            if (x > rMax) rMax = x;
          }
        }
      }
      if (rMax - rMin > widestSpan) {
        widestSpan = rMax - rMin;
        widestRow = y;
      }
    }

    // Softly trim lower straw segment extending beneath the dome lip
    const rimCutoff = Math.min(h - 1, widestRow + Math.round(h * 0.038));
    for (let y = rimCutoff; y < h; y++) {
      const fade = clamp(1 - (y - rimCutoff) / 10, 0, 1);
      for (let x = 0; x < w; x++) {
        const o = (y * w + x) * 4;
        d[o + 3] = Math.round(d[o + 3] * fade);
      }
    }

    tctx.putImageData(id, 0, 0);

    let minX = w, minY = h, maxX = 0, maxY = 0;
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        if (d[(y * w + x) * 4 + 3] > 28) {
          if (x < minX) minX = x;
          if (y < minY) minY = y;
          if (x > maxX) maxX = x;
          if (y > maxY) maxY = y;
        }
      }
    }
    if (maxX <= minX || maxY <= minY) {
      minX = 0; minY = 0; maxX = w - 1; maxY = h - 1;
    }
    const pad = 4;
    minX = Math.max(0, minX - pad);
    minY = Math.max(0, minY - pad);
    maxX = Math.min(w - 1, maxX + pad);
    maxY = Math.min(h - 1, maxY + pad);

    const cw = maxX - minX + 1;
    const ch = maxY - minY + 1;
    targetCanvas.width = cw;
    targetCanvas.height = ch;
    targetCanvas.getContext('2d').drawImage(tmp, minX, minY, cw, ch, 0, 0, cw, ch);
    return { aspect: ch / cw, w: cw, h: ch };
  }

  /**
   * Exact Emberleaf Flat Apricot Backdrop Key for transparent glass funnel
   */
  function processFunnel(img, targetCanvas) {
    if (!img) return { aspect: 1.45 };
    const w = img.naturalWidth;
    const h = img.naturalHeight;
    const tmp = document.createElement('canvas');
    tmp.width = w;
    tmp.height = h;
    const tctx = tmp.getContext('2d', { willReadFrequently: true });
    tctx.drawImage(img, 0, 0, w, h);

    const patch = tctx.getImageData(4, 4, 24, 24).data;
    let br = 0, bg = 0, bb = 0, cnt = 0;
    for (let i = 0; i < patch.length; i += 4) {
      br += patch[i];
      bg += patch[i + 1];
      bb += patch[i + 2];
      cnt++;
    }
    br /= cnt; bg /= cnt; bb /= cnt;

    const id = tctx.getImageData(0, 0, w, h);
    const d = id.data;
    let minX = w, minY = h, maxX = 0, maxY = 0;

    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const o = (y * w + x) * 4;
        const dr = d[o] - br;
        const dg = d[o + 1] - bg;
        const db = d[o + 2] - bb;
        const dist = Math.sqrt(dr * dr + dg * dg + db * db);
        let a = clamp((dist - 6) / 68, 0, 1);
        if (a <= 0) {
          d[o + 3] = 0;
        } else {
          a = Math.min(1, a * 1.06 + 0.04);
          d[o]     = clamp(br + dr / a, 0, 255);
          d[o + 1] = clamp(bg + dg / a, 0, 255);
          d[o + 2] = clamp(bb + db / a, 0, 255);
          d[o + 3] = Math.round(a * 255);
          if (d[o + 3] > 35) {
            if (x < minX) minX = x;
            if (y < minY) minY = y;
            if (x > maxX) maxX = x;
            if (y > maxY) maxY = y;
          }
        }
      }
    }

    tctx.putImageData(id, 0, 0);
    if (maxX <= minX || maxY <= minY) {
      minX = 0; minY = 0; maxX = w - 1; maxY = h - 1;
    }
    const pad = 6;
    minX = Math.max(0, minX - pad);
    minY = Math.max(0, minY - pad);
    maxX = Math.min(w - 1, maxX + pad);
    maxY = Math.min(h - 1, maxY + pad);

    const cw = maxX - minX + 1;
    const ch = maxY - minY + 1;
    targetCanvas.width = cw;
    targetCanvas.height = ch;
    targetCanvas.getContext('2d').drawImage(tmp, minX, minY, cw, ch, 0, 0, cw, ch);
    return { aspect: ch / cw, w: cw, h: ch };
  }

  /* ========================================================================
     DOM REFERENCES & STATE ENGINE
     ======================================================================== */

  const $ = (id) => document.getElementById(id);

  const els = {
    nav:      $('siteNav'),
    track:    $('track'),
    stage:    $('stage'),
    bgField:  $('bgField'),
    bgProd:   $('bgProd'),
    headline: $('headline'),
    blends:   $('blends'),
    mark:     $('mark'),
    dunes:    $('dunes'),
    fl_l:     $('fl_l'),
    fl_r:     $('fl_r'),
    funnel:   $('funnel'),
    funnelCv: $('funnelCanvas'),
    drop:     $('drop'),
    i_rose:   $('i_rose'),
    i_tea:    $('i_tea'),
    i_peel:   $('i_peel'),
    i_cassia: $('i_cassia'),
    i_amber:  $('i_amber'),
    i_card:   $('i_card'),
    t_rose:   $('t_rose'),
    t_tea:    $('t_tea'),
    t_peel:   $('t_peel'),
    t_cassia: $('t_cassia'),
    t_amber:  $('t_amber'),
    t_card:   $('t_card'),
    p_l:      $('p_l'),
    p_m:      $('p_m'),
    p_r:      $('p_r'),
    tin_l:    $('tin_l'),
    tin_m:    $('tin_m'),
    tin_r:    $('tin_r'),
    lid_m:    $('lid_m'),
    hud:      $('storyHud'),
    cue:      $('scrollCue')
  };

  /* Dynamic aspect ratios measured after keying */
  const meta = {
    hillsCrest: 0.31,
    hillsAspect: 768 / 1376,
    flLeftAspect: 1200 / 896,
    flRightAspect: 1200 / 896,
    funnelAspect: 1.45,
    i_teaAspect: 1,
    i_cardAspect: 1,
    tin_lAspect: 1.65,
    tin_mAspect: 1.45,
    tin_rAspect: 1.65,
    lid_mAspect: 1.1
  };

  /* Apply CSS background sprites for Higgsfield transparent sheet layers */
  function setupSprites() {
    Object.entries(SPRITES).forEach(([id, s]) => {
      const el = els[id];
      if (!el) return;
      el.style.backgroundImage = `url("${s.sheet}")`;
      el.style.backgroundSize = `${(s.W / s.w) * 100}% ${(s.H / s.h) * 100}%`;
      el.style.backgroundPosition = `${(s.x / (s.W - s.w)) * 100}% ${(s.y / (s.H - s.h)) * 100}%`;
    });
  }

  let vw = window.innerWidth;
  let vh = window.innerHeight;
  let lastW = vw;
  let stepPx = Math.max(320, vh);
  let isPort = false;
  let W = 1440, H = 900, u = 1, ox = 0, oy = 0, spread = 1;
  let BELOW = 900, ABOVE = 0;
  let dunesTopPx = 0, dunesH = 0, dunesW = 0;
  let flLW = 0, flLH = 0, flRW = 0, flRH = 0;
  let states = [];
  let currentP = 0;
  let lenis = null;

  const sx = (x) => W / 2 + (x - W / 2) * spread;
  const fx = (x) => ox + x * u;
  const fy = (y) => oy + y * u;

  function sizeElementBase(el, aspect) {
    const bw = 400 * u;
    const bh = bw * aspect;
    el.style.width = bw + 'px';
    el.style.height = bh + 'px';
  }

  function buildGeometry() {
    vw = window.innerWidth;
    vh = window.innerHeight;
    isPort = vw / vh < 0.9;
    W = isPort ? 390 : 1440;
    H = isPort ? 844 : 900;
    u = Math.min(vw / W, vh / H);
    ox = (vw - W * u) / 2;
    oy = (vh - H * u) / 2;
    spread = isPort ? clamp((vw / u) / 390 * 0.92, 1, 1.55) : 1;
    BELOW = (vh - oy) / u;
    ABOVE = -oy / u;

    // Track height = 7 * stepPx + vh
    els.track.style.height = 7 * stepPx + vh + 'px';

    // Nav dynamic scaling
    const n = Math.min(vw / 1440, vh / 900);
    const rootStyle = document.documentElement.style;
    if (!isPort) {
      rootStyle.setProperty('--nav-px', Math.max(16, (78 * vw) / 1440) + 'px');
      rootStyle.setProperty('--nav-py', Math.max(12, 26 * n) + 'px');
      rootStyle.setProperty('--brand-fs', Math.max(18, 28 * n) + 'px');
      rootStyle.setProperty('--link-fs', Math.max(11, 13.5 * n) + 'px');
      rootStyle.setProperty('--nav-gap', Math.max(14, 38 * n) + 'px');
    } else {
      rootStyle.setProperty('--nav-px', Math.max(16, vw * 0.055) + 'px');
      rootStyle.setProperty('--nav-py', Math.max(12, 18 * u) + 'px');
      rootStyle.setProperty('--brand-fs', Math.max(18, 22 * u) + 'px');
      rootStyle.setProperty('--link-fs', Math.max(11, 11 * u) + 'px');
      rootStyle.setProperty('--nav-gap', '8px');
    }

    // Type sizes
    const hlFs = (isPort ? 72 : 146) * u;
    const blendsFs = (isPort ? 76 : 228) * u;
    const markFs = (isPort ? 50 : 78) * u;
    const lblFs = Math.max(11, (isPort ? 14 : 21) * u);

    els.headline.style.fontSize = hlFs + 'px';
    els.blends.style.fontSize = blendsFs + 'px';
    els.mark.style.fontSize = markFs + 'px';
    ['t_rose', 't_tea', 't_peel', 't_cassia', 't_amber', 't_card'].forEach((id) => {
      els[id].style.fontSize = lblFs + 'px';
    });

    // Hills canvas sizing (crest sits cleanly on hill line)
    const hillLine = isPort ? 344 : 386;
    const hillPx = oy + hillLine * u;
    const crest = meta.hillsCrest;
    const hAsp = meta.hillsAspect;
    dunesH = Math.max(vw * hAsp, W * u * hAsp, (vh - hillPx) / (1 - crest) + 4);
    if (isPort) dunesH = Math.max(dunesH, ((vh - hillPx) / (1 - crest)) * 1.05);
    dunesW = dunesH / hAsp;
    dunesTopPx = hillPx - crest * dunesH;
    els.dunes.style.width = dunesW + 'px';
    els.dunes.style.height = dunesH + 'px';
    els.dunes.style.marginLeft = -dunesW / 2 + 'px';

    // Corner botanicals sizing
    const flBaseW = (isPort ? 132 : 300) * u;
    flLW = flBaseW;
    flLH = flLW * meta.flLeftAspect;
    flRW = flBaseW;
    flRH = flRW * meta.flRightAspect;
    els.fl_l.style.width = flLW + 'px';
    els.fl_l.style.height = flLH + 'px';
    els.fl_r.style.width = flRW + 'px';
    els.fl_r.style.height = flRH + 'px';

    // Funnel dimensions
    const funW = isPort ? 320 : 476;
    const funH = funW * meta.funnelAspect;
    els.funnel.style.width = funW * u + 'px';
    els.funnel.style.height = funH * u + 'px';

    // Base 400-frame-unit boxes for sprites & canvas cutouts
    Object.entries(SPRITES).forEach(([id, s]) => {
      sizeElementBase(els[id], s.h / s.w);
    });
    sizeElementBase(els.i_tea, meta.i_teaAspect);
    sizeElementBase(els.i_card, meta.i_cardAspect);
    sizeElementBase(els.tin_l, meta.tin_lAspect);
    sizeElementBase(els.tin_m, meta.tin_mAspect);
    sizeElementBase(els.tin_r, meta.tin_rAspect);
    sizeElementBase(els.lid_m, meta.lid_mAspect);

    /* ======================================================================
       BUILD ALL 8 FIXED STATES (Exact Emberleaf Choreography)
       ====================================================================== */

    const dunesTopFrame = (dunesTopPx - oy) / u;
    const down = BELOW - dunesTopFrame + 48;

    const hl0 = isPort ? { x: 22, y: 266 } : { x: 92, y: 222 };
    const ing0 = isPort
      ? {
          i_tea:    { x: sx(76),  y: 458, w: 72, r: -8 },
          i_card:   { x: sx(298), y: 440, w: 70, r: 6  },
          i_rose:   { x: sx(184), y: 528, w: 66, r: -4 },
          i_peel:   { x: sx(326), y: 568, w: 68, r: 10 },
          i_cassia: { x: sx(120), y: 616, w: 70, r: -6 },
          i_amber:  { x: sx(250), y: 644, w: 54, r: 0  }
        }
      : {
          i_tea:    { x: 300,  y: 566, w: 118, r: -8 },
          i_card:   { x: 1040, y: 526, w: 112, r: 6  },
          i_rose:   { x: 585,  y: 632, w: 100, r: -4 },
          i_peel:   { x: 1215, y: 616, w: 108, r: 10 },
          i_cassia: { x: 860,  y: 580, w: 108, r: -6 },
          i_amber:  { x: 430,  y: 724, w: 82,  r: 0  }
        };

    // State 1: 6-Ingredient Grid
    const gridPos = isPort
      ? {
          i_rose:   { x: sx(105), y: 232, ly: 140, w: 136 },
          i_tea:    { x: sx(285), y: 232, ly: 140, w: 148 },
          i_peel:   { x: sx(105), y: 440, ly: 348, w: 136 },
          i_cassia: { x: sx(285), y: 440, ly: 348, w: 144 },
          i_amber:  { x: sx(105), y: 648, ly: 556, w: 112 },
          i_card:   { x: sx(285), y: 648, ly: 556, w: 146 }
        }
      : {
          i_rose:   { x: 292,  y: 356, ly: 192, w: 224 },
          i_tea:    { x: 720,  y: 356, ly: 192, w: 236 },
          i_peel:   { x: 1150, y: 356, ly: 192, w: 224 },
          i_cassia: { x: 292,  y: 710, ly: 548, w: 232 },
          i_amber:  { x: 720,  y: 710, ly: 548, w: 180 },
          i_card:   { x: 1150, y: 710, ly: 548, w: 230 }
        };

    // State 2: Gather cluster
    const gCx = W / 2;
    const gCy = isPort ? 190 : 178;
    const ing2 = isPort
      ? {
          i_rose:   { x: gCx - 70, y: gCy - 12, w: 90,  r: -10 },
          i_tea:    { x: gCx + 6,  y: gCy - 34, w: 102, r: 0   },
          i_peel:   { x: gCx + 74, y: gCy - 3,  w: 84,  r: 12  },
          i_cassia: { x: gCx - 34, y: gCy + 34, w: 90,  r: -14 },
          i_amber:  { x: gCx + 46, y: gCy + 36, w: 66,  r: 8   },
          i_card:   { x: gCx,      y: gCy + 15, w: 88,  r: 4   }
        }
      : {
          i_rose:   { x: gCx - 120, y: gCy - 20, w: 146, r: -10 },
          i_tea:    { x: gCx + 10,  y: gCy - 54, w: 168, r: 0   },
          i_peel:   { x: gCx + 125, y: gCy - 5,  w: 138, r: 12  },
          i_cassia: { x: gCx - 55,  y: gCy + 55, w: 146, r: -14 },
          i_amber:  { x: gCx + 75,  y: gCy + 58, w: 108, r: 8   },
          i_card:   { x: gCx,       y: gCy + 24, w: 144, r: 4   }
        };

    // State 3: Funnel / CRAFTED
    const funTopOff = BELOW + 70;
    const funTop2 = isPort ? 640 : 660;
    const funTop3 = isPort ? 148 : 94;
    const blendsYOff = Math.max(isPort ? 980 : 1120, BELOW + (blendsFs / u) * 0.75);
    const blendsY3 = isPort ? 548 : 596;

    const ing3 = isPort
      ? {
          i_rose:   { x: 150, y: 202, w: 86, r: -8  },
          i_tea:    { x: 240, y: 196, w: 96, r: 4   },
          i_cassia: { x: 160, y: 258, w: 84, r: -16 },
          i_card:   { x: 232, y: 262, w: 82, r: 10  },
          i_peel:   { x: 185, y: 316, w: 72, r: 6   },
          i_amber:  { x: 204, y: 368, w: 54, r: 0   }
        }
      : {
          i_rose:   { x: 636, y: 184, w: 154, r: -8  },
          i_tea:    { x: 806, y: 174, w: 168, r: 4   },
          i_cassia: { x: 660, y: 264, w: 148, r: -16 },
          i_card:   { x: 790, y: 270, w: 148, r: 10  },
          i_peel:   { x: 716, y: 350, w: 128, r: 6   },
          i_amber:  { x: 724, y: 422, w: 94,  r: 0   }
        };

    // State 4: Drip
    const shift4 = isPort ? -310 : -510;
    const shift5 = isPort ? -620 : -830;
    const dropW = isPort ? 24 : 36;
    const dropH = dropW * (SPRITES.drop.h / SPRITES.drop.w);
    const spoutY4 = funTop3 + funH + shift4;
    const dropYWait = funTop3 + funH - dropH * 0.2;
    const dropY4 = spoutY4 + dropH * 0.55;

    // State 5 & 6: Big Hero Cup (Iced Tiramisu Latte) & Dome Lid Drop
    const bigCupW = isPort ? 260 : 410;
    const bigCupH = bigCupW * meta.tin_mAspect;
    const bigCupTop = isPort ? 445 : 430;
    const bigCupCy = bigCupTop + bigCupH / 2;

    const bigLidW = bigCupW * 1.05;
    const bigLidH = bigLidW * meta.lid_mAspect;
    // Now that the dome rim sits cleanly at the bottom of lid_m, seat its bottom ~6% below cup top rim
    const bigLidCyOn = bigCupTop - bigLidH * 0.44;
    const bigLidCyOff = ABOVE - bigLidH * 0.95;

    const dropY5 = bigCupTop + dropH * 0.4;

    // State 7: 3-Drink Signature Line-Up on Travertine Plinths
    const navRect = els.nav.getBoundingClientRect();
    const markY7 = Math.max(
      isPort ? 204 : 156,
      (navRect.bottom + 14 - oy) / u + (markFs / u) * 0.62
    );

    const row = isPort
      ? {
          px: [sx(78), W / 2, sx(312)],
          ptop: [648, 728, 648],
          pw: [144, 178, 144],
          cw: [108, 126, 108]
        }
      : {
          px: [375, 720, 1065],
          ptop: [638, 772, 638],
          pw: [330, 410, 330],
          cw: [220, 248, 220]
        };

    const pAspectTall = SPRITES.p_l.h / SPRITES.p_l.w;
    const pAspectShort = SPRITES.p_m.h / SPRITES.p_m.w;
    const ph = [row.pw[0] * pAspectTall, row.pw[1] * pAspectShort, row.pw[2] * pAspectTall];

    const ch = [
      row.cw[0] * meta.tin_lAspect,
      row.cw[1] * meta.tin_mAspect,
      row.cw[2] * meta.tin_rAspect
    ];

    // Each cup sits 8 units nestled on top of its travertine plinth
    const cupCy7 = [
      row.ptop[0] + 8 - ch[0] / 2,
      row.ptop[1] + 8 - ch[1] / 2,
      row.ptop[2] + 8 - ch[2] / 2
    ];
    const plCy7 = [
      row.ptop[0] + ph[0] / 2,
      row.ptop[1] + ph[1] / 2,
      row.ptop[2] + ph[2] / 2
    ];

    const lidW7 = row.cw[1] * 1.05;
    const lidH7 = lidW7 * meta.lid_mAspect;
    const cupMTop7 = cupCy7[1] - ch[1] / 2;
    const lidCy7 = cupMTop7 - lidH7 * 0.44;

    const riseLow = (isPort ? 300 : 420) + Math.max(0, BELOW - H);
    const maxCupTall = Math.max(ch[0], ch[1] + lidH7, ch[2]);
    const riseGone = BELOW - Math.min(row.ptop[0], row.ptop[1]) + maxCupTall + 90;

    const ingKeys = ['i_rose', 'i_tea', 'i_peel', 'i_cassia', 'i_amber', 'i_card'];
    const lblKeys = ['t_rose', 't_tea', 't_peel', 't_cassia', 't_amber', 't_card'];

    const makeIngObj = (src, dy = 0, o = 1) => {
      const out = {};
      ingKeys.forEach((k) => {
        out[k] = { x: src[k].x, y: src[k].y + dy, w: src[k].w, r: src[k].r || 0, o };
      });
      return out;
    };

    const makeLblObj = (dy, o) => {
      const out = {};
      lblKeys.forEach((lk, i) => {
        const ik = ingKeys[i];
        out[lk] = { x: gridPos[ik].x, y: gridPos[ik].ly + dy, o };
      });
      return out;
    };

    states = [
      /* STATE 0: HERO */
      {
        bgField: 0,
        bgProd: 0,
        dunesDy: 0,
        flDy: 0,
        hl: { x: hl0.x, y: hl0.y, o: 0.94 },
        ing: makeIngObj(ing0, 0, 1),
        lbl: makeLblObj(24, 0),
        funnel: { y: funTopOff, o: 1 },
        blends: { y: blendsYOff, o: 1 },
        drop: { y: dropYWait, w: dropW * 0.35, o: 0 },
        tin_m: { x: W / 2, y: BELOW + bigCupH * 0.65 + 40, w: bigCupW, o: 1 },
        lid_m: { x: W / 2, y: bigLidCyOff, w: bigLidW, o: 1 },
        p_m:   { x: row.px[1], y: plCy7[1] + riseGone, w: row.pw[1], o: 1 },
        p_l:   { x: row.px[0], y: plCy7[0] + riseGone, w: row.pw[0], o: 1 },
        p_r:   { x: row.px[2], y: plCy7[2] + riseGone, w: row.pw[2], o: 1 },
        tin_l: { x: row.px[0], y: cupCy7[0] + riseGone, w: row.cw[0], o: 1 },
        tin_r: { x: row.px[2], y: cupCy7[2] + riseGone, w: row.cw[2], o: 1 },
        mark:  { y: markY7 - 18, o: 0 }
      },
      /* STATE 1: 6-INGREDIENT GRID */
      {
        bgField: 0,
        bgProd: 0,
        dunesDy: down,
        flDy: down,
        hl: { x: hl0.x, y: hl0.y + down, o: 0.94 },
        ing: makeIngObj(gridPos, 0, 1),
        lbl: makeLblObj(0, 1),
        funnel: { y: funTopOff, o: 1 },
        blends: { y: blendsYOff, o: 1 },
        drop: { y: dropYWait, w: dropW * 0.35, o: 0 },
        tin_m: { x: W / 2, y: BELOW + bigCupH * 0.65 + 40, w: bigCupW, o: 1 },
        lid_m: { x: W / 2, y: bigLidCyOff, w: bigLidW, o: 1 },
        p_m:   { x: row.px[1], y: plCy7[1] + riseGone, w: row.pw[1], o: 1 },
        p_l:   { x: row.px[0], y: plCy7[0] + riseGone, w: row.pw[0], o: 1 },
        p_r:   { x: row.px[2], y: plCy7[2] + riseGone, w: row.pw[2], o: 1 },
        tin_l: { x: row.px[0], y: cupCy7[0] + riseGone, w: row.cw[0], o: 1 },
        tin_r: { x: row.px[2], y: cupCy7[2] + riseGone, w: row.cw[2], o: 1 },
        mark:  { y: markY7 - 18, o: 0 }
      },
      /* STATE 2: GATHER */
      {
        bgField: 1,
        bgProd: 0,
        dunesDy: down,
        flDy: down,
        hl: { x: hl0.x, y: hl0.y + down, o: 0 },
        ing: makeIngObj(ing2, 0, 1),
        lbl: makeLblObj(-14, 0),
        funnel: { y: funTop2, o: 1 },
        blends: { y: blendsYOff, o: 1 },
        drop: { y: dropYWait, w: dropW * 0.35, o: 0 },
        tin_m: { x: W / 2, y: BELOW + bigCupH * 0.65 + 40, w: bigCupW, o: 1 },
        lid_m: { x: W / 2, y: bigLidCyOff, w: bigLidW, o: 1 },
        p_m:   { x: row.px[1], y: plCy7[1] + riseGone, w: row.pw[1], o: 1 },
        p_l:   { x: row.px[0], y: plCy7[0] + riseGone, w: row.pw[0], o: 1 },
        p_r:   { x: row.px[2], y: plCy7[2] + riseGone, w: row.pw[2], o: 1 },
        tin_l: { x: row.px[0], y: cupCy7[0] + riseGone, w: row.cw[0], o: 1 },
        tin_r: { x: row.px[2], y: cupCy7[2] + riseGone, w: row.cw[2], o: 1 },
        mark:  { y: markY7 - 18, o: 0 }
      },
      /* STATE 3: FUNNEL / CRAFTED */
      {
        bgField: 1,
        bgProd: 0,
        dunesDy: down,
        flDy: down,
        hl: { x: hl0.x, y: hl0.y + down, o: 0 },
        ing: makeIngObj(ing3, 0, 1),
        lbl: makeLblObj(-14, 0),
        funnel: { y: funTop3, o: 1 },
        blends: { y: blendsY3, o: 1 },
        drop: { y: dropYWait, w: dropW * 0.35, o: 0 },
        tin_m: { x: W / 2, y: BELOW + bigCupH * 0.65 + 40, w: bigCupW, o: 1 },
        lid_m: { x: W / 2, y: bigLidCyOff, w: bigLidW, o: 1 },
        p_m:   { x: row.px[1], y: plCy7[1] + riseGone, w: row.pw[1], o: 1 },
        p_l:   { x: row.px[0], y: plCy7[0] + riseGone, w: row.pw[0], o: 1 },
        p_r:   { x: row.px[2], y: plCy7[2] + riseGone, w: row.pw[2], o: 1 },
        tin_l: { x: row.px[0], y: cupCy7[0] + riseGone, w: row.cw[0], o: 1 },
        tin_r: { x: row.px[2], y: cupCy7[2] + riseGone, w: row.cw[2], o: 1 },
        mark:  { y: markY7 - 18, o: 0 }
      },
      /* STATE 4: THE DRIP */
      {
        bgField: 1,
        bgProd: 0,
        dunesDy: down,
        flDy: down,
        hl: { x: hl0.x, y: hl0.y + down, o: 0 },
        ing: makeIngObj(ing3, shift4, 1),
        lbl: makeLblObj(-14, 0),
        funnel: { y: funTop3 + shift4, o: 1 },
        blends: { y: blendsY3 + shift4, o: 1 },
        drop: { y: dropY4, w: dropW, o: 1 },
        tin_m: { x: W / 2, y: BELOW + bigCupH * 0.65 + 40, w: bigCupW, o: 1 },
        lid_m: { x: W / 2, y: bigLidCyOff, w: bigLidW, o: 1 },
        p_m:   { x: row.px[1], y: plCy7[1] + riseGone, w: row.pw[1], o: 1 },
        p_l:   { x: row.px[0], y: plCy7[0] + riseGone, w: row.pw[0], o: 1 },
        p_r:   { x: row.px[2], y: plCy7[2] + riseGone, w: row.pw[2], o: 1 },
        tin_l: { x: row.px[0], y: cupCy7[0] + riseGone, w: row.cw[0], o: 1 },
        tin_r: { x: row.px[2], y: cupCy7[2] + riseGone, w: row.cw[2], o: 1 },
        mark:  { y: markY7 - 18, o: 0 }
      },
      /* STATE 5: BIG HERO CUP CATCHES THE DROP */
      {
        bgField: 0,
        bgProd: 1,
        dunesDy: down,
        flDy: down,
        hl: { x: hl0.x, y: hl0.y + down, o: 0 },
        ing: makeIngObj(ing3, shift5 - 200, 0),
        lbl: makeLblObj(-14, 0),
        funnel: { y: funTop3 + shift5 - 0.4 * funH, o: 1 },
        blends: { y: blendsY3 + shift5 - 300, o: 0 },
        drop: { y: dropY5, w: dropW * 0.78, o: 0 },
        tin_m: { x: W / 2, y: bigCupCy, w: bigCupW, o: 1 },
        lid_m: { x: W / 2, y: bigLidCyOff, w: bigLidW, o: 1 },
        p_m:   { x: row.px[1], y: plCy7[1] + riseGone, w: row.pw[1], o: 1 },
        p_l:   { x: row.px[0], y: plCy7[0] + riseGone, w: row.pw[0], o: 1 },
        p_r:   { x: row.px[2], y: plCy7[2] + riseGone, w: row.pw[2], o: 1 },
        tin_l: { x: row.px[0], y: cupCy7[0] + riseGone, w: row.cw[0], o: 1 },
        tin_r: { x: row.px[2], y: cupCy7[2] + riseGone, w: row.cw[2], o: 1 },
        mark:  { y: markY7 - 18, o: 0 }
      },
      /* STATE 6: DOME LID DROPS ON + SIDE DRINKS PEEK */
      {
        bgField: 0,
        bgProd: 1,
        dunesDy: down,
        flDy: down,
        hl: { x: hl0.x, y: hl0.y + down, o: 0 },
        ing: makeIngObj(ing3, shift5 - 200, 0),
        lbl: makeLblObj(-14, 0),
        funnel: { y: funTop3 + shift5 - 0.4 * funH, o: 0 },
        blends: { y: blendsY3 + shift5 - 300, o: 0 },
        drop: { y: dropY5, w: dropW * 0.78, o: 0 },
        tin_m: { x: W / 2, y: bigCupCy, w: bigCupW, o: 1 },
        lid_m: { x: W / 2, y: bigLidCyOn, w: bigLidW, o: 1 },
        p_m:   { x: row.px[1], y: plCy7[1] + riseLow, w: row.pw[1], o: 1 },
        p_l:   { x: row.px[0], y: plCy7[0] + riseLow, w: row.pw[0], o: 1 },
        p_r:   { x: row.px[2], y: plCy7[2] + riseLow, w: row.pw[2], o: 1 },
        tin_l: { x: row.px[0], y: cupCy7[0] + riseLow, w: row.cw[0], o: 1 },
        tin_r: { x: row.px[2], y: cupCy7[2] + riseLow, w: row.cw[2], o: 1 },
        mark:  { y: markY7 - 18, o: 0 }
      },
      /* STATE 7: SIGNATURE 3-DRINK LINE-UP ON TRAVERTINE PLINTHS */
      {
        bgField: 0,
        bgProd: 1,
        dunesDy: down,
        flDy: down,
        hl: { x: hl0.x, y: hl0.y + down, o: 0 },
        ing: makeIngObj(ing3, shift5 - 200, 0),
        lbl: makeLblObj(-14, 0),
        funnel: { y: funTop3 + shift5 - 0.4 * funH, o: 0 },
        blends: { y: blendsY3 + shift5 - 300, o: 0 },
        drop: { y: dropY5, w: dropW * 0.78, o: 0 },
        tin_m: { x: row.px[1], y: cupCy7[1], w: row.cw[1], o: 1 },
        lid_m: { x: row.px[1], y: lidCy7, w: lidW7, o: 1 },
        p_m:   { x: row.px[1], y: plCy7[1], w: row.pw[1], o: 1 },
        p_l:   { x: row.px[0], y: plCy7[0], w: row.pw[0], o: 1 },
        p_r:   { x: row.px[2], y: plCy7[2], w: row.pw[2], o: 1 },
        tin_l: { x: row.px[0], y: cupCy7[0], w: row.cw[0], o: 1 },
        tin_r: { x: row.px[2], y: cupCy7[2], w: row.cw[2], o: 1 },
        mark:  { y: markY7, o: 1 }
      }
    ];
  }

  function placeCentered(el, x, y, w, r = 0, o = 1, mirror = false) {
    const px = fx(x);
    const py = fy(y);
    const sc = w / 400;
    const sxVal = mirror ? -sc : sc;
    el.style.transform = `translate3d(${px}px, ${py}px, 0) translate(-50%, -50%) rotate(${r}deg) scale(${sxVal}, ${sc})`;
    el.style.opacity = o;
  }

  function renderProgress(scrollY) {
    if (!states.length) return;
    const storyEnd = 7 * stepPx;
    const P = clamp(scrollY / stepPx, 0, 7);
    currentP = P;

    // Seamless curtain lift when scrolling past state 7 into the full website
    const pastStory = Math.max(0, scrollY - storyEnd);
    if (pastStory > vh + 80) {
      els.stage.style.visibility = 'hidden';
    } else {
      els.stage.style.visibility = 'visible';
      els.stage.style.transform = pastStory > 0 ? `translate3d(0, ${-pastStory}px, 0)` : 'translate3d(0,0,0)';
    }

    // Header glass background once below the story
    els.nav.classList.toggle('is-scrolled', scrollY > storyEnd + 60);

    // HUD & Scroll Cue visibility
    const inStory = pastStory < vh * 0.35;
    els.hud.classList.toggle('is-hidden', !inStory);

    const nearest = Math.round(P);
    const dots = els.hud.querySelectorAll('.hud-dot');
    dots.forEach((d, idx) => d.classList.toggle('active', idx === nearest));

    if (P < 0.25) {
      els.cue.classList.remove('is-hidden');
      els.cue.querySelector('.cue-text').textContent = 'Scroll to brew the story';
      els.cue.dataset.action = 'next';
    } else if (P > 6.7 && pastStory < 80) {
      els.cue.classList.remove('is-hidden');
      els.cue.querySelector('.cue-text').textContent = 'Explore full menu & café';
      els.cue.dataset.action = 'menu';
    } else {
      els.cue.classList.add('is-hidden');
    }

    const i0 = Math.min(6, Math.floor(P));
    const i1 = i0 + 1;
    const t = P - i0;
    const A = states[i0];
    const B = states[i1];

    // Backgrounds
    els.bgField.style.opacity = lerp(A.bgField, B.bgField, t);
    els.bgProd.style.opacity = lerp(A.bgProd, B.bgProd, t);

    // Headline (top-left origin)
    const hlX = fx(lerp(A.hl.x, B.hl.x, t));
    const hlY = fy(lerp(A.hl.y, B.hl.y, t));
    els.headline.style.transform = `translate3d(${hlX}px, ${hlY}px, 0)`;
    els.headline.style.opacity = lerp(A.hl.o, B.hl.o, t);

    // Hills & Botanical corners
    const dDy = lerp(A.dunesDy, B.dunesDy, t) * u;
    els.dunes.style.transform = `translate3d(0, ${dunesTopPx + dDy}px, 0)`;

    const flDy = lerp(A.flDy, B.flDy, t) * u;
    const flLX = -0.06 * flLW;
    const flLY = vh - 0.86 * flLH + flDy;
    const flRX = vw - 0.94 * flRW;
    const flRY = vh - 0.86 * flRH + flDy;
    els.fl_l.style.transform = `translate3d(${flLX}px, ${flLY}px, 0)`;
    els.fl_r.style.transform = `translate3d(${flRX}px, ${flRY}px, 0)`;

    // 6 Ingredients & Labels
    Object.keys(A.ing).forEach((k) => {
      const a = A.ing[k], b = B.ing[k];
      placeCentered(
        els[k],
        lerp(a.x, b.x, t),
        lerp(a.y, b.y, t),
        lerp(a.w, b.w, t),
        lerp(a.r, b.r, t),
        lerp(a.o, b.o, t)
      );
    });

    Object.keys(A.lbl).forEach((k) => {
      const a = A.lbl[k], b = B.lbl[k];
      const lx = fx(lerp(a.x, b.x, t));
      const ly = fy(lerp(a.y, b.y, t));
      els[k].style.transform = `translate3d(${lx}px, ${ly}px, 0) translate(-50%, -50%)`;
      els[k].style.opacity = lerp(a.o, b.o, t);
    });

    // Funnel (centered horizontally, y is top edge)
    const fTop = fy(lerp(A.funnel.y, B.funnel.y, t));
    els.funnel.style.transform = `translate3d(${fx(W / 2)}px, ${fTop}px, 0) translate(-50%, 0)`;
    els.funnel.style.opacity = lerp(A.funnel.o, B.funnel.o, t);

    // BLENDS / CRAFTED giant lettering
    const bY = fy(lerp(A.blends.y, B.blends.y, t));
    els.blends.style.transform = `translate3d(${fx(W / 2)}px, ${bY}px, 0) translate(-50%, -50%)`;
    els.blends.style.opacity = lerp(A.blends.o, B.blends.o, t);

    // Espresso Drop
    placeCentered(
      els.drop,
      W / 2,
      lerp(A.drop.y, B.drop.y, t),
      lerp(A.drop.w, B.drop.w, t),
      0,
      lerp(A.drop.o, B.drop.o, t)
    );

    // Plinths & Cups & Lid
    ['p_l', 'p_m', 'p_r', 'tin_l', 'tin_m', 'tin_r', 'lid_m'].forEach((k) => {
      const a = A[k], b = B[k];
      placeCentered(
        els[k],
        lerp(a.x, b.x, t),
        lerp(a.y, b.y, t),
        lerp(a.w, b.w, t),
        0,
        lerp(a.o, b.o, t),
        k === 'p_r'
      );
    });

    // Final Wordmark
    const mY = fy(lerp(A.mark.y, B.mark.y, t));
    els.mark.style.transform = `translate3d(${fx(W / 2)}px, ${mY}px, 0) translate(-50%, -50%)`;
    els.mark.style.opacity = lerp(A.mark.o, B.mark.o, t);

    // Notify Three.js ambient layer
    if (window.SEOUL_THREE && window.SEOUL_THREE.setProgress) {
      window.SEOUL_THREE.setProgress(P, pastStory);
    }
  }

  /* ========================================================================
     LENIS SMOOTH SCROLL + 140MS RELEASE SETTLE + KEYBOARD NAVIGATION
     ======================================================================== */

  let settleTimer = null;
  let lastScrollY = 0;
  let scrollDir = 1;
  let isTouching = false;
  let isProgrammatic = false;

  function cancelSettle() {
    if (settleTimer) {
      clearTimeout(settleTimer);
      settleTimer = null;
    }
  }

  function jumpToState(idx) {
    const clamped = clamp(idx, 0, 7);
    const target = clamped * stepPx;
    const dist = Math.abs(clamped - currentP);
    cancelSettle();
    if (REDUCED || !lenis) {
      window.scrollTo(0, target);
      return;
    }
    const dur = clamp(Math.max(0.35, dist * 1.0), 0.35, 1.6);
    isProgrammatic = true;
    lenis.scrollTo(target, {
      duration: dur,
      easing: EASE_OUT,
      onComplete: () => {
        isProgrammatic = false;
      }
    });
  }

  function scheduleSettle() {
    cancelSettle();
    if (isTouching || isProgrammatic) return;
    settleTimer = setTimeout(() => {
      const sy = window.scrollY;
      const storyEnd = 7 * stepPx;
      // Only snap/settle when strictly inside the 8-state story zone
      if (sy <= 2 || sy >= storyEnd - 2) return;
      const P = sy / stepPx;
      const base = Math.floor(P);
      const frac = P - base;
      let targetIdx;
      if (scrollDir >= 0) {
        targetIdx = frac > 0.12 ? base + 1 : base;
      } else {
        targetIdx = frac < 0.88 ? base : base + 1;
      }
      targetIdx = clamp(targetIdx, 0, 7);
      const rem = Math.abs(targetIdx - P);
      if (rem < 0.004) return;
      const targetY = targetIdx * stepPx;
      if (REDUCED || !lenis) {
        window.scrollTo(0, targetY);
        return;
      }
      isProgrammatic = true;
      lenis.scrollTo(targetY, {
        duration: Math.max(0.25, rem * 1.0),
        easing: EASE_OUT,
        onComplete: () => {
          isProgrammatic = false;
        }
      });
    }, 140);
  }

  function initScrollAndEvents() {
    if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
    window.scrollTo(0, 0);

    if (!REDUCED && typeof window.Lenis === 'function') {
      lenis = new window.Lenis({
        lerp: 0.1,
        smoothWheel: true,
        syncTouch: false
      });
    }

    window.addEventListener('wheel', (e) => {
      if (Math.abs(e.deltaY) > 0) scrollDir = e.deltaY > 0 ? 1 : -1;
      isProgrammatic = false;
      scheduleSettle();
    }, { passive: true });

    window.addEventListener('touchstart', () => {
      isTouching = true;
      isProgrammatic = false;
      cancelSettle();
    }, { passive: true });

    window.addEventListener('touchend', () => {
      isTouching = false;
      scheduleSettle();
    }, { passive: true });

    window.addEventListener('scroll', () => {
      const sy = window.scrollY;
      if (Math.abs(sy - lastScrollY) > 0.5) {
        scrollDir = sy > lastScrollY ? 1 : -1;
        lastScrollY = sy;
      }
      if (!isTouching && !isProgrammatic && sy < 7 * stepPx) {
        scheduleSettle();
      }
    }, { passive: true });

    // Keyboard navigation while inside the 8-state story
    window.addEventListener('keydown', (e) => {
      const tag = (e.target && e.target.tagName) || '';
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (window.scrollY > 7 * stepPx + 40) return;

      const cur = Math.round(currentP);
      if (e.key === 'ArrowDown' || e.key === 'PageDown' || (e.key === ' ' && !e.shiftKey)) {
        if (cur < 7) {
          e.preventDefault();
          jumpToState(cur + 1);
        }
      } else if (e.key === 'ArrowUp' || e.key === 'PageUp') {
        if (cur > 0) {
          e.preventDefault();
          jumpToState(cur - 1);
        }
      } else if (e.key === 'Home') {
        e.preventDefault();
        jumpToState(0);
      } else if (e.key === 'End') {
        e.preventDefault();
        jumpToState(7);
      }
    });

    // HUD dots click
    els.hud.querySelectorAll('.hud-dot').forEach((dot, idx) => {
      dot.addEventListener('click', () => jumpToState(idx));
    });

    // Scroll cue click
    els.cue.addEventListener('click', () => {
      if (els.cue.dataset.action === 'menu') {
        const targetEl = document.getElementById('studio');
        if (targetEl) {
          if (lenis) lenis.scrollTo(targetEl, { duration: 1.1, easing: EASE_OUT });
          else targetEl.scrollIntoView({ behavior: 'smooth' });
        }
      } else {
        jumpToState(1);
      }
    });

    // Resize: recompute frame & preserve progress P
    window.addEventListener('resize', () => {
      const newW = window.innerWidth;
      const savedP = currentP;
      const wasInStory = window.scrollY <= 7 * stepPx + 10;
      if (Math.abs(newW - lastW) > 1) {
        lastW = newW;
        stepPx = Math.max(320, window.innerHeight);
      }
      buildGeometry();
      if (wasInStory) {
        window.scrollTo(0, savedP * stepPx);
      }
      renderProgress(window.scrollY);
    });

    // Master RAF loop
    function raf(now) {
      if (lenis) lenis.raf(now);
      renderProgress(window.scrollY);
      requestAnimationFrame(raf);
    }
    requestAnimationFrame(raf);
  }

  /* ========================================================================
     ASSET BOOTSTRAP + LOAD REVEAL (2.5s failsafe)
     ======================================================================== */

  async function boot() {
    setupSprites();
    buildGeometry();

    let revealed = false;
    const revealHero = () => {
      if (revealed) return;
      revealed = true;
      els.nav.classList.remove('is-hidden-load');
      els.headline.classList.remove('is-hidden-load');
    };
    const failsafe = setTimeout(revealHero, 2500);

    const [
      imgHills,
      imgFL,
      imgFR,
      imgFunnel,
      imgTea,
      imgCard,
      imgTinM,
      imgLidM,
      imgTinL,
      imgTinR
    ] = await Promise.all([
      loadImg(LOCAL_ASSETS.hills, false),
      loadImg(LOCAL_ASSETS.corner_left, false),
      loadImg(LOCAL_ASSETS.corner_right, false),
      loadImg(LOCAL_ASSETS.funnel, false),
      loadImg(LOCAL_ASSETS.i_tea, false),
      loadImg(LOCAL_ASSETS.i_card, false),
      loadImg(LOCAL_ASSETS.tin_m, false),
      loadImg(LOCAL_ASSETS.lid_m, false),
      loadImg(LOCAL_ASSETS.tin_l, false),
      loadImg(LOCAL_ASSETS.tin_r, false),
      document.fonts ? document.fonts.ready : Promise.resolve()
    ]);

    // Process every cut-out on canvas
    const hInfo = processHills(imgHills, els.dunes);
    meta.hillsCrest = hInfo.crestRatio;
    meta.hillsAspect = hInfo.aspect;

    meta.flLeftAspect  = processFloodCutout(imgFL, els.fl_l, { maxDim: 900 }).aspect;
    meta.flRightAspect = processFloodCutout(imgFR, els.fl_r, { maxDim: 900 }).aspect;
    meta.funnelAspect  = processFunnel(imgFunnel, els.funnelCv).aspect;

    meta.i_teaAspect  = processFloodCutout(imgTea, els.i_tea, { maxDim: 700, shadowGreyMax: 52 }).aspect;
    meta.i_cardAspect = processFloodCutout(imgCard, els.i_card, { maxDim: 700, shadowGreyMax: 44 }).aspect;

    meta.tin_mAspect = processFloodCutout(imgTinM, els.tin_m, { maxDim: 950, whiteMax: 24, shadowGreyMax: 32 }).aspect;
    meta.lid_mAspect = processTranslucentLid(imgLidM, els.lid_m).aspect;
    meta.tin_lAspect = processFloodCutout(imgTinL, els.tin_l, { maxDim: 950, whiteMax: 24, shadowGreyMax: 32, clearDomeTop: true }).aspect;
    meta.tin_rAspect = processFloodCutout(imgTinR, els.tin_r, { maxDim: 950, whiteMax: 24, shadowGreyMax: 32, clearDomeTop: true }).aspect;

    // Export razor-sharp transparent cut-outs for the entire website (Menu, Café, Contact, Footer)
    try {
      // Composite iced latte + dome lid into one crisp full-cup transparent PNG for menu & spotlights
      const comp = document.createElement('canvas');
      const lw = els.tin_m.width || 400;
      const lh = els.tin_m.height || 580;
      const lidW = Math.round(lw * 1.05);
      const lidH = Math.round(lidW * meta.lid_mAspect);
      const lidOverlap = Math.round(lidH * 0.08);
      comp.width = Math.max(lw, lidW);
      comp.height = lh + lidH - lidOverlap;
      const cctx = comp.getContext('2d');
      cctx.drawImage(els.tin_m, Math.round((comp.width - lw) / 2), lidH - lidOverlap, lw, lh);
      cctx.drawImage(els.lid_m, Math.round((comp.width - lidW) / 2), 0, lidW, lidH);

      window.SEOUL_CUTOUTS = {
        latte:    comp.toDataURL('image/png'),
        latteOpen: els.tin_m.toDataURL('image/png'),
        matcha:   els.tin_l.toDataURL('image/png'),
        gulabo:   els.tin_r.toDataURL('image/png'),
        arabica:  els.i_tea.toDataURL('image/png'),
        coconut:  els.i_card.toDataURL('image/png'),
        cornerL:  els.fl_l.toDataURL('image/png'),
        cornerR:  els.fl_r.toDataURL('image/png'),
        funnel:   els.funnelCv.toDataURL('image/png')
      };
      window.dispatchEvent(new CustomEvent('seoul-cutouts-ready', { detail: window.SEOUL_CUTOUTS }));
    } catch (e) {
      // ignore if canvas export fails
    }

    buildGeometry();
    renderProgress(window.scrollY);

    clearTimeout(failsafe);
    requestAnimationFrame(revealHero);
  }

  window.SEOUL_STORY = {
    jumpToState,
    getLenis: () => lenis,
    getStepPx: () => stepPx,
    scrollToEl: (el) => {
      if (!el) return;
      if (lenis && !REDUCED) lenis.scrollTo(el, { duration: 1.15, easing: EASE_OUT });
      else el.scrollIntoView({ behavior: REDUCED ? 'auto' : 'smooth' });
    }
  };

  initScrollAndEvents();
  boot();
})();

