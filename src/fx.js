(() => {
  // Visual effects shared by all levels: blood, sparks, screen shake and the
  // film look (colour grade, vignette, grain) drawn over every frame.
  const { W, H } = G;
  const GORE_KEY = "spelsam-gore";
  G.gore = true;
  try {
    G.gore = localStorage.getItem(GORE_KEY) !== "0";
  } catch (e) {}
  G.setGore = (on) => {
    G.gore = on;
    try {
      localStorage.setItem(GORE_KEY, on ? "1" : "0");
    } catch (e) {}
  };

  const BLOOD = ["#8e0b0b", "#a81212", "#c01818", "#7a0808"];
  const ALIEN = ["#3f8a1a", "#58b02a", "#6ac830"];
  const MAX_DECALS = 220;
  // how long blood stays on the ground before it fades away (ms)
  const SPLAT_LIFE = 9000;
  const POOL_LIFE = 22000;

  const fx = (G.fx = {
    // blood only where adults fight (chapter 4 and later); main.js switches this
    enabled: false,
    parts: [],
    decals: [],
    recentHits: [],
    pools: [],
    clock: 0,
    shakeT: 0,
    shakeMag: 0,
    // world camera: scrolling levels call fx.setCamera(x, y) every frame so
    // blood sticks to the ground instead of to the screen
    camX: 0,
    camY: 0,
    // side-view levels (train roofs, platforms): blood lies flatter
    flat: false,
    decalsDrawn: false,
  });

  fx.reset = () => {
    fx.parts = [];
    fx.decals = [];
    fx.recentHits = [];
    fx.pools = [];
    fx.shakeT = 0;
    fx.camX = 0;
    fx.camY = 0;
    fx.flat = false;
  };

  // main.js calls this at the start of every frame
  fx.frameStart = () => {
    fx.decalsDrawn = false;
  };

  fx.setCamera = (x = 0, y = 0) => {
    fx.camX = x;
    fx.camY = y;
  };

  const blob = (n = 7) => Array.from({ length: n }, () => 0.6 + Math.random() * 0.55);

  // x, y in world coordinates
  function addDecal(x, y, r, color, grow = 0) {
    const life = grow ? POOL_LIFE : SPLAT_LIFE * (0.7 + Math.random() * 0.6);
    fx.decals.push({ x, y, r: grow ? 1 : r, target: r, grow, color, rot: Math.random() * 6, pts: blob(8), life, maxLife: life });
    if (fx.decals.length > MAX_DECALS) fx.decals.shift();
  }

  // Spray of drops from a wound at height h above the ground point (x, y).
  fx.bleed = (x, y, h = 20, o = {}) => {
    if (!fx.enabled || !G.gore) return;
    const n = o.n ?? 20;
    const pal = o.alien ? ALIEN : BLOOD;
    const scale = o.scale ?? 1;
    for (let i = 0; i < n; i++) {
      const a = o.dir !== undefined ? o.dir + (Math.random() - 0.5) * 1.4 : Math.random() * Math.PI * 2;
      const sp = (40 + Math.random() * 140) * scale;
      fx.parts.push({
        x: x + fx.camX + (Math.random() - 0.5) * 4,
        y: y + fx.camY,
        z: h,
        vx: Math.cos(a) * sp,
        vy: Math.sin(a) * sp * 0.5,
        vz: 40 + Math.random() * 120,
        r: (1.1 + Math.random() * 2.2) * scale,
        color: G.pick(pal),
        mist: Math.random() < 0.25,
      });
    }
    if (o.splat !== false) addDecal(x + fx.camX + (Math.random() - 0.5) * 6, y + fx.camY + 2, (8 + Math.random() * 8) * scale, G.pick(pal));
  };

  // A growing pool under someone who went down.
  fx.pool = (x, y, size = 16, alien = false) => {
    if (!fx.enabled || !G.gore) return;
    addDecal(x + fx.camX, y + fx.camY, fx.flat ? size * 0.75 : size, alien ? ALIEN[0] : BLOOD[0], 1);
  };

  fx.sparks = (x, y, n = 10, color = "#ffd27a") => {
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2;
      const sp = 60 + Math.random() * 200;
      fx.parts.push({ x: x + fx.camX, y: y + fx.camY, z: 0, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, vz: 0, r: 1.2, color, spark: true, life: 250 + Math.random() * 200 });
    }
  };

  fx.shake = (mag = 4, ms = 220) => {
    fx.shakeMag = Math.max(fx.shakeMag * (fx.shakeT > 0 ? 1 : 0), mag);
    fx.shakeT = Math.max(fx.shakeT, ms);
  };

  // Called by G.drawKid / G.drawAlien for every figure drawn: a figure that
  // starts flashing was hit, a figure lying down gets a pool of blood.
  fx.onFigure = (x, y, s, o, alien) => {
    if (!fx.enabled || !G.gore || !(o.adult || alien) || o.noBlood) return;
    if (o.flash) {
      let r = null;
      for (const q of fx.recentHits) if (Math.abs(q.x - x) < 40 * s + 6 && Math.abs(q.y - y) < 40 * s + 6) r = q;
      if (r && fx.clock - r.time < 170) {
        r.x = x;
        r.y = y;
        r.time = fx.clock;
      } else {
        fx.recentHits.push({ x, y, time: fx.clock });
        fx.bleed(x, y, (alien ? 30 : 46) * s, { n: 18, scale: Math.max(0.8, s * 2), alien });
        fx.shake(1.5, 90);
      }
    }
    if (o.pose === "down" || o.dead) {
      const wx = x + fx.camX, wy = y + fx.camY;
      if (!fx.pools.some((q) => Math.abs(q.x - wx) < 26 && Math.abs(q.y - wy) < 26)) {
        fx.pools.push({ x: wx, y: wy });
        fx.pool(x - (o.facing || 1) * 16 * s, y + (fx.flat ? -1 : 9 * s), 24 * Math.max(0.7, s * 1.8), alien);
      }
    }
  };

  fx.update = (dt) => {
    fx.clock += dt;
    const s = dt / 1000;
    fx.recentHits = fx.recentHits.filter((q) => fx.clock - q.time < 600);
    fx.shakeT = Math.max(0, fx.shakeT - dt);
    for (const p of fx.parts) {
      if (p.spark) {
        p.x += p.vx * s;
        p.y += p.vy * s;
        p.vx *= 1 - 3 * s;
        p.vy *= 1 - 3 * s;
        p.life -= dt;
        if (p.life <= 0) p.done = true;
        continue;
      }
      p.x += p.vx * s;
      p.y += p.vy * s;
      p.vz -= 600 * s;
      p.z += p.vz * s;
      if (p.z <= 0) {
        p.done = true;
        if (!p.mist) addDecal(p.x, p.y, p.r * (1.2 + Math.random()), p.color);
      }
    }
    fx.parts = fx.parts.filter((p) => !p.done);
    for (const d of fx.decals) {
      if (d.grow && d.r < d.target) d.r = Math.min(d.target, d.r + d.target * s * 0.5);
      d.life -= dt;
    }
    fx.decals = fx.decals.filter((d) => d.life > 0);
  };

  fx.shakeOffset = () => {
    if (fx.shakeT <= 0) return null;
    const m = fx.shakeMag * Math.min(1, fx.shakeT / 120);
    return { x: (Math.random() - 0.5) * 2 * m, y: (Math.random() - 0.5) * 2 * m };
  };

  // Blood on the ground. Levels call this after their floor and before the
  // people, so the blood lies under the bodies; otherwise drawWorld does it.
  fx.drawDecals = (ctx) => {
    fx.decalsDrawn = true;
    const cx = fx.camX, cy = fx.camY;
    const ys = fx.flat ? 0.2 : 0.55;
    for (const d of fx.decals) {
      const x = d.x - cx, y = d.y - cy;
      if (x < -d.r - 10 || x > W + d.r + 10 || y < -d.r - 10 || y > H + d.r + 10) continue;
      // fresh blood is bright, it darkens and then fades away
      const age = 1 - d.life / d.maxLife;
      ctx.globalAlpha = Math.min(d.grow ? 0.82 : 0.9, d.life / 2500);
      ctx.fillStyle = age > 0.45 ? "#5a0606" : d.color;
      ctx.beginPath();
      d.pts.forEach((k, i) => {
        const a = d.rot + (i / d.pts.length) * Math.PI * 2;
        const px = x + Math.cos(a) * d.r * k, py = y + Math.sin(a) * d.r * k * ys;
        if (i) ctx.lineTo(px, py);
        else ctx.moveTo(px, py);
      });
      ctx.closePath();
      ctx.fill();
      if (d.r > 6 && age < 0.45) {
        ctx.fillStyle = "rgba(255,255,255,0.08)";
        ctx.beginPath();
        ctx.ellipse(x - d.r * 0.25, y - d.r * 0.12, d.r * 0.3, d.r * 0.1, 0, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.globalAlpha = 1;
  };

  // Flying drops and sparks over the level picture (plus the blood on the
  // ground, when the level did not draw it under its people already).
  fx.drawWorld = (ctx) => {
    if (!fx.decalsDrawn) fx.drawDecals(ctx);
    const cx = fx.camX, cy = fx.camY;
    for (const p of fx.parts) {
      ctx.fillStyle = p.color;
      if (p.spark) {
        ctx.globalAlpha = Math.min(1, p.life / 150);
        ctx.fillRect(p.x - cx - 1, p.y - cy - 1, 2.4, 2.4);
        continue;
      }
      ctx.globalAlpha = p.mist ? 0.45 : 1;
      ctx.beginPath();
      ctx.arc(p.x - cx, p.y - cy - p.z, p.mist ? p.r * 2.2 : p.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  };

  // ---- film look ----
  // Baked once: a multiply layer (warm grade, vignette, grime texture, darker
  // floor) and a soft-light layer (cool shadows, warm light from the top).
  let multLayer = null, softLayer = null;
  const grain = [];
  function soft(c, x, y, r, color) {
    const g = c.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, color);
    g.addColorStop(1, color.replace(/[\d.]+\)$/, "0)"));
    c.fillStyle = g;
    c.fillRect(x - r, y - r, r * 2, r * 2);
  }
  function buildPost() {
    multLayer = document.createElement("canvas");
    multLayer.width = W;
    multLayer.height = H;
    const m = multLayer.getContext("2d");
    m.fillStyle = "#dcd8d0";
    m.fillRect(0, 0, W, H);
    // grime: soft dark and light blotches, then fine specks
    for (let i = 0; i < 70; i++) soft(m, Math.random() * W, Math.random() * H, 20 + Math.random() * 80, `rgba(40,30,20,${0.03 + Math.random() * 0.05})`);
    for (let i = 0; i < 40; i++) soft(m, Math.random() * W, Math.random() * H, 20 + Math.random() * 70, `rgba(255,250,240,${0.04 + Math.random() * 0.05})`);
    for (let i = 0; i < 1600; i++) {
      m.fillStyle = `rgba(30,24,18,${0.05 + Math.random() * 0.08})`;
      m.fillRect(Math.random() * W, Math.random() * H, 1, 1);
    }
    for (let i = 0; i < 30; i++) {
      // faint scratches
      m.strokeStyle = `rgba(40,30,20,${0.04 + Math.random() * 0.04})`;
      m.lineWidth = 0.6;
      m.beginPath();
      const x = Math.random() * W, y = Math.random() * H, a = Math.random() * Math.PI;
      m.moveTo(x, y);
      m.lineTo(x + Math.cos(a) * (10 + Math.random() * 40), y + Math.sin(a) * (10 + Math.random() * 40));
      m.stroke();
    }
    // the lower part of the picture is a little darker: depth
    const fl = m.createLinearGradient(0, H * 0.45, 0, H);
    fl.addColorStop(0, "rgba(0,0,0,0)");
    fl.addColorStop(1, "rgba(0,0,0,0.16)");
    m.fillStyle = fl;
    m.fillRect(0, 0, W, H);
    const g = m.createRadialGradient(W / 2, H / 2, H * 0.3, W / 2, H / 2, H * 0.86);
    g.addColorStop(0, "rgba(0,0,0,0)");
    g.addColorStop(1, "rgba(0,0,0,0.6)");
    m.fillStyle = g;
    m.fillRect(0, 0, W, H);

    softLayer = document.createElement("canvas");
    softLayer.width = W;
    softLayer.height = H;
    const sl = softLayer.getContext("2d");
    sl.fillStyle = "rgba(28,40,54,0.36)";
    sl.fillRect(0, 0, W, H);
    const lg = sl.createRadialGradient(W * 0.32, -H * 0.15, 0, W * 0.32, -H * 0.15, H * 1.05);
    lg.addColorStop(0, "rgba(255,232,196,0.5)");
    lg.addColorStop(0.55, "rgba(255,232,196,0.12)");
    lg.addColorStop(1, "rgba(255,232,196,0)");
    sl.fillStyle = lg;
    sl.fillRect(0, 0, W, H);

    for (let k = 0; k < 4; k++) {
      const c = document.createElement("canvas");
      c.width = W;
      c.height = H;
      const gx = c.getContext("2d");
      const img = gx.createImageData(c.width, c.height);
      for (let i = 0; i < img.data.length; i += 4) {
        const n = Math.random() * 255;
        img.data[i] = img.data[i + 1] = img.data[i + 2] = n;
        img.data[i + 3] = 255;
      }
      gx.putImageData(img, 0, 0);
      grain.push(c);
    }
  }

  fx.post = (ctx, t) => {
    if (!multLayer) buildPost();
    ctx.save();
    // muted colours
    ctx.globalCompositeOperation = "saturation";
    ctx.globalAlpha = 0.28;
    ctx.fillStyle = "#808080";
    ctx.fillRect(0, 0, W, H);
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = "soft-light";
    ctx.drawImage(softLayer, 0, 0, W, H);
    ctx.globalCompositeOperation = "multiply";
    ctx.drawImage(multLayer, 0, 0, W, H);
    // film grain
    ctx.globalCompositeOperation = "overlay";
    ctx.globalAlpha = 0.06;
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(grain[Math.floor(t * 24) % grain.length], 0, 0, W, H);
    ctx.restore();
  };
})();
