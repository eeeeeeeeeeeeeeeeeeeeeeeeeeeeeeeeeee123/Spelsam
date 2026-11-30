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
  const MAX_DECALS = 260;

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
  });

  fx.reset = () => {
    fx.parts = [];
    fx.decals = [];
    fx.recentHits = [];
    fx.pools = [];
    fx.shakeT = 0;
  };

  const blob = (n = 7) => Array.from({ length: n }, () => 0.6 + Math.random() * 0.55);

  function addDecal(x, y, r, color, grow = 0) {
    fx.decals.push({ x, y, r: grow ? 1 : r, target: r, grow, color, rot: Math.random() * 6, pts: blob(8), life: 30000 });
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
        x: x + (Math.random() - 0.5) * 4,
        y,
        z: h,
        vx: Math.cos(a) * sp,
        vy: Math.sin(a) * sp * 0.5,
        vz: 40 + Math.random() * 120,
        r: (1.1 + Math.random() * 2.2) * scale,
        color: G.pick(pal),
        mist: Math.random() < 0.25,
      });
    }
    if (o.splat !== false) addDecal(x + (Math.random() - 0.5) * 6, y + 2, (8 + Math.random() * 8) * scale, G.pick(pal));
  };

  // A growing pool under someone who went down.
  fx.pool = (x, y, size = 16, alien = false) => {
    if (!fx.enabled || !G.gore) return;
    addDecal(x, y, size, alien ? ALIEN[0] : BLOOD[0], 1);
  };

  fx.sparks = (x, y, n = 10, color = "#ffd27a") => {
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2;
      const sp = 60 + Math.random() * 200;
      fx.parts.push({ x, y, z: 0, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, vz: 0, r: 1.2, color, spark: true, life: 250 + Math.random() * 200 });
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
      if (!fx.pools.some((q) => Math.abs(q.x - x) < 26 && Math.abs(q.y - y) < 26)) {
        fx.pools.push({ x, y });
        fx.pool(x - (o.facing || 1) * 16 * s, y + 9 * s, 24 * Math.max(0.7, s * 1.8), alien);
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

  // Blood on top of the level picture (decals first, flying drops after).
  fx.drawWorld = (ctx) => {
    for (const d of fx.decals) {
      ctx.globalAlpha = Math.min(d.grow ? 0.8 : 0.92, d.life / 3000);
      ctx.fillStyle = d.color;
      ctx.beginPath();
      d.pts.forEach((k, i) => {
        const a = d.rot + (i / d.pts.length) * Math.PI * 2;
        const px = d.x + Math.cos(a) * d.r * k, py = d.y + Math.sin(a) * d.r * k * 0.55;
        if (i) ctx.lineTo(px, py);
        else ctx.moveTo(px, py);
      });
      ctx.closePath();
      ctx.fill();
      if (d.r > 6) {
        ctx.fillStyle = "rgba(255,255,255,0.08)";
        ctx.beginPath();
        ctx.ellipse(d.x - d.r * 0.25, d.y - d.r * 0.12, d.r * 0.3, d.r * 0.1, 0, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.globalAlpha = 1;
    for (const p of fx.parts) {
      ctx.fillStyle = p.color;
      if (p.spark) {
        ctx.globalAlpha = Math.min(1, p.life / 150);
        ctx.fillRect(p.x - 1, p.y - 1, 2.4, 2.4);
        continue;
      }
      ctx.globalAlpha = p.mist ? 0.45 : 1;
      ctx.beginPath();
      ctx.arc(p.x, p.y - p.z, p.mist ? p.r * 2.2 : p.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  };

  // ---- film look ----
  let vignette = null;
  const grain = [];
  function buildPost() {
    vignette = document.createElement("canvas");
    vignette.width = W;
    vignette.height = H;
    const v = vignette.getContext("2d");
    const g = v.createRadialGradient(W / 2, H / 2, H * 0.32, W / 2, H / 2, H * 0.86);
    g.addColorStop(0, "rgba(0,0,0,0)");
    g.addColorStop(1, "rgba(0,0,0,0.62)");
    v.fillStyle = g;
    v.fillRect(0, 0, W, H);
    for (let k = 0; k < 4; k++) {
      const c = document.createElement("canvas");
      c.width = W / 2;
      c.height = H / 2;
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
    if (!vignette) buildPost();
    ctx.save();
    // muted, slightly cool colours with deeper shadows
    ctx.globalCompositeOperation = "saturation";
    ctx.globalAlpha = 0.3;
    ctx.fillStyle = "#808080";
    ctx.fillRect(0, 0, W, H);
    ctx.globalCompositeOperation = "multiply";
    ctx.globalAlpha = 1;
    ctx.fillStyle = "#dcd8d0";
    ctx.fillRect(0, 0, W, H);
    ctx.globalCompositeOperation = "soft-light";
    ctx.globalAlpha = 0.35;
    ctx.fillStyle = "#1c2836";
    ctx.fillRect(0, 0, W, H);
    ctx.globalCompositeOperation = "source-over";
    ctx.globalAlpha = 1;
    ctx.drawImage(vignette, 0, 0);
    // film grain
    ctx.globalCompositeOperation = "overlay";
    ctx.globalAlpha = 0.07;
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(grain[Math.floor(t * 24) % grain.length], 0, 0, W, H);
    ctx.restore();
  };
})();
