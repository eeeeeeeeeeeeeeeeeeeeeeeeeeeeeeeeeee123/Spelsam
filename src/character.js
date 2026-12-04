(() => {
  const STORAGE_KEY = "spelsam-appearance";

  G.SKINS = {
    wit: { skin: "#f7c9b2", shade: "#e3a58c" },
    zwart: { skin: "#7a4a32", shade: "#5c3522" },
  };
  G.EYES = { blauw: "#3d8be0", bruin: "#6b3f1f", groen: "#3fa45b" };
  G.HAIR_COLOR = "#3b2418";

  G.APPEARANCE_OPTIONS = {
    gender: [["jongen", "Jongen"], ["meisje", "Meisje"]],
    skin: [["wit", "Wit"], ["zwart", "Zwart"]],
    hair: [["kort", "Kort"], ["lang", "Lang"], ["krullen", "Krullen"], ["stekels", "Stekels"]],
    eyes: [["blauw", "Blauw"], ["bruin", "Bruin"], ["groen", "Groen"]],
  };

  const DEFAULT = { gender: "jongen", skin: "wit", hair: "kort", eyes: "bruin" };

  function load() {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
      if (saved) return { ...DEFAULT, ...saved };
    } catch (e) {
      // storage can be unavailable (private mode); fall back to defaults
    }
    return null;
  }

  G.appearance = load() || { ...DEFAULT };
  G.hasSavedAppearance = () => load() !== null;

  // Look used by drawKid for the player.
  G.playerKidLook = () => {
    const a = G.appearance;
    return {
      ...G.SKINS[a.skin],
      hair: a.hair,
      hairColor: G.HAIR_COLOR,
      eyes: G.EYES[a.eyes],
      gender: a.gender,
      shirt: a.gender === "meisje" ? "#e0679c" : "#4f8fdc",
    };
  };

  function applyToFetus() {
    const s = G.SKINS[G.appearance.skin];
    G.PLAYER_LOOK = { skin: s.skin, shade: s.shade, hair: G.HAIR_COLOR };
    G.TWIN_LOOK = { skin: s.skin, shade: s.shade, hair: "#1d1418" };
  }

  G.setAppearance = (a) => {
    G.appearance = { ...a };
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(G.appearance));
    } catch (e) {
      // not persisted, but still applied for this session
    }
    applyToFetus();
  };

  applyToFetus();

  // ---- realistic-ish person renderer ----
  // Adults get a smaller head (closer to real proportions); accessories use G.ADULT_HEAD too.
  G.ADULT_HEAD = 0.74;
  const shadeOf = (hex, k) => {
    const m = /^#?([0-9a-f]{6})$/i.exec(hex || "");
    if (!m) return hex;
    const n = parseInt(m[1], 16);
    const f = (c) => Math.max(0, Math.min(255, Math.round(c * k)));
    return `rgb(${f(n >> 16)},${f((n >> 8) & 255)},${f(n & 255)})`;
  };
  G.shadeOf = shadeOf;

  function drawHair(ctx, style, color, back) {
    ctx.fillStyle = color;
    if (back) {
      if (style === "lang") {
        ctx.beginPath();
        ctx.moveTo(-15, -60);
        ctx.quadraticCurveTo(-20, -40, -14, -26);
        ctx.lineTo(4, -30);
        ctx.lineTo(6, -60);
        ctx.fill();
      }
      return;
    }
    if (style === "kort" || style === "lang") {
      ctx.beginPath();
      ctx.arc(2, -52, 16.5, Math.PI * 1.0, Math.PI * 1.97);
      ctx.lineTo(12, -61);
      ctx.quadraticCurveTo(4, -63, -8, -57);
      ctx.quadraticCurveTo(-13, -52, -14, -46);
      ctx.closePath();
      ctx.fill();
    } else if (style === "krullen") {
      for (const [cx, cy] of [[-10, -60], [-3, -66], [6, -66], [13, -61], [-13, -52], [-7, -57], [1, -62]]) {
        ctx.beginPath();
        ctx.arc(cx, cy, 5.5, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (style === "stekels") {
      ctx.beginPath();
      ctx.moveTo(-14, -54);
      for (let i = 0; i < 5; i++) {
        const x = -12 + i * 6;
        ctx.lineTo(x, -71 + (i % 2) * 3);
        ctx.lineTo(x + 4, -62);
      }
      ctx.lineTo(16, -56);
      ctx.quadraticCurveTo(2, -66, -14, -54);
      ctx.fill();
    }
    // a little sheen
    ctx.fillStyle = "rgba(255,255,255,0.12)";
    ctx.beginPath();
    ctx.ellipse(4, -64, 6, 2, -0.2, 0, Math.PI * 2);
    ctx.fill();
  }

  function drawFace(ctx, look, o) {
    const ink = "#24161a";
    // ear
    ctx.fillStyle = look.shade;
    ctx.beginPath();
    ctx.ellipse(-4, -51, 3, 4, 0, 0, Math.PI * 2);
    ctx.fill();
    // eyes
    if (o.dizzy) {
      ctx.strokeStyle = ink;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(7, -57);
      ctx.lineTo(12, -52);
      ctx.moveTo(12, -57);
      ctx.lineTo(7, -52);
      ctx.stroke();
    } else if (o.eyesClosed) {
      ctx.strokeStyle = ink;
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(7, -54);
      ctx.quadraticCurveTo(10, -52.5, 13, -54);
      ctx.stroke();
    } else {
      ctx.fillStyle = "#f2efe8";
      ctx.beginPath();
      ctx.ellipse(10, -54.5, 3.3, 2.2, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = look.eyes || "#6b3f1f";
      ctx.beginPath();
      ctx.arc(11, -54.5, 1.8, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#0c0c0c";
      ctx.beginPath();
      ctx.arc(11.3, -54.5, 0.9, 0, Math.PI * 2);
      ctx.fill();
      // upper eyelid
      ctx.strokeStyle = ink;
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.moveTo(6.8, -55.5);
      ctx.quadraticCurveTo(10, -57.6, 13.4, -55.2);
      ctx.stroke();
      if (look.gender === "meisje") {
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(13.2, -55.4);
        ctx.lineTo(15, -56.6);
        ctx.stroke();
      }
    }
    // eyebrow
    ctx.strokeStyle = shadeOf(look.hairColor || "#3b2418", 0.8);
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    if (o.angry) {
      ctx.moveTo(6, -61);
      ctx.lineTo(14, -58.5);
    } else if (o.sad || o.crying) {
      ctx.moveTo(6, -59);
      ctx.lineTo(14, -61);
    } else {
      ctx.moveTo(6, -60);
      ctx.quadraticCurveTo(10, -61.5, 14, -60);
    }
    ctx.stroke();
    // nose
    ctx.strokeStyle = look.shade;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(14, -54);
    ctx.lineTo(17, -48.5);
    ctx.lineTo(14, -47.5);
    ctx.stroke();
    // mouth
    ctx.strokeStyle = "#7a3a36";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    if (o.sad || o.crying) {
      ctx.moveTo(9, -42);
      ctx.quadraticCurveTo(12, -44.5, 15, -42.5);
    } else if (o.angry) {
      ctx.moveTo(9, -43.5);
      ctx.lineTo(15, -43);
    } else {
      ctx.moveTo(9, -44);
      ctx.quadraticCurveTo(12, -42.5, 15, -44);
    }
    ctx.stroke();
    if (o.crying) {
      ctx.fillStyle = "rgba(150,200,240,0.9)";
      const drop = (o.t * 30) % 12;
      ctx.beginPath();
      ctx.arc(10, -51 + drop, 1.4, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Head centred at (2, -52) in local coords.
  function drawHead(ctx, look, o) {
    const k = o.adult ? G.ADULT_HEAD : 1;
    ctx.save();
    if (k !== 1) {
      ctx.translate(2, -52);
      ctx.scale(k, k);
      ctx.translate(-2, 52);
    }
    drawHair(ctx, look.hair, look.hairColor, true);
    // neck shadow + skull with soft shading
    const g = ctx.createRadialGradient(6, -57, 3, 2, -52, 17);
    g.addColorStop(0, look.skin);
    g.addColorStop(1, look.shade);
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.ellipse(2, -52, 15, 16.5, 0, 0, Math.PI * 2);
    ctx.fill();
    // jaw towards the face
    ctx.beginPath();
    ctx.moveTo(4, -38);
    ctx.quadraticCurveTo(15, -38, 17, -48);
    ctx.lineTo(12, -50);
    ctx.fill();
    ctx.strokeStyle = "rgba(0,0,0,0.28)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.ellipse(2, -52, 15, 16.5, 0, 0, Math.PI * 2);
    ctx.stroke();
    if (o.adult && look.gender !== "meisje" && !o.baby) {
      // stubble
      ctx.fillStyle = "rgba(40,24,20,0.13)";
      ctx.beginPath();
      ctx.ellipse(9, -42, 8, 5, 0.2, 0, Math.PI * 2);
      ctx.fill();
    }
    drawHair(ctx, look.hair, look.hairColor, false);
    drawFace(ctx, look, o);
    ctx.restore();
  }

  // Person in local coords (feet at 0, facing right); facing -1 mirrors.
  // Returns the hand position in world coords.
  G.drawKid = (ctx, x, y, s, look, o = {}) => {
    const facing = o.facing || 1;
    const t = o.t || 0;
    const pose = o.pose || "stand";
    const legLen = o.adult ? 30 : o.baby ? 10 : 18;
    const torsoLen = o.adult ? 30 : o.baby ? 16 : 22;
    const hip = -legLen;
    const shoulderY = hip - torsoLen + 8;
    const headLift = hip - torsoLen + 38;
    const shirt = look.shirt || "#4f8fdc";
    const pants = look.pants || "#34497a";
    if (G.fx) G.fx.onFigure(x, y, s, o, false);

    // shadow: a dark contact patch under the feet and a softer cast shadow
    // falling away from the light (top left)
    if (pose !== "crawl" && pose !== "down" && !o.noShadow) {
      ctx.fillStyle = "rgba(0,0,0,0.13)";
      ctx.beginPath();
      ctx.ellipse(x + 7 * s, y + 1 * s, 19 * s, 5 * s, 0.12, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "rgba(0,0,0,0.26)";
      ctx.beginPath();
      ctx.ellipse(x + 1 * s, y, 11 * s, 3.2 * s, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.save();
    ctx.translate(x, y);
    ctx.scale(facing * s, s);
    if (o.flash) ctx.globalAlpha = 0.55 + 0.4 * Math.abs(Math.sin(t * 40));

    if (pose === "crawl" || pose === "down") {
      const down = pose === "down";
      const k = down ? 0 : Math.sin(t * 8);
      // legs and shoes
      ctx.fillStyle = shadeOf(pants, 0.9);
      ctx.beginPath();
      ctx.roundRect(-30, -9, 20, 8, 4);
      ctx.fill();
      ctx.fillStyle = "#1a1614";
      ctx.beginPath();
      ctx.ellipse(-31 - k * 3, -5, 5, 4, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = shirt;
      ctx.beginPath();
      ctx.ellipse(0, -10, 17, 8, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "rgba(0,0,0,0.2)";
      ctx.beginPath();
      ctx.ellipse(0, -6, 15, 4, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = look.skin;
      ctx.beginPath();
      ctx.arc(10 + k * 3, -3, 3, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      // head drawn upright so the face reads clearly
      const headX = x + facing * 20 * s;
      const headY = y - 20 * s;
      ctx.save();
      ctx.translate(headX, headY);
      ctx.scale(facing * s * 0.85, s * 0.85);
      ctx.translate(-2, 52);
      if (o.flash) ctx.globalAlpha = 0.55 + 0.4 * Math.abs(Math.sin(t * 40));
      drawHead(ctx, look, { ...o, t });
      ctx.restore();
      if (o.dizzy && !o.adult) G.drawStars(ctx, headX, headY - 22 * s, s, t);
      return { x: x + facing * 22 * s, y: y - 6 * s };
    }

    const swing = pose === "walk" ? Math.sin(t * 10) * 6 : 0;
    const legW = o.baby ? 7 : o.adult ? 7.5 : 7;
    const shoe = (lx, ly) => {
      ctx.fillStyle = "#17130f";
      ctx.beginPath();
      ctx.ellipse(lx + 2.5, ly + 1, 5, 2.6, 0, 0, Math.PI * 2);
      ctx.fill();
    };
    ctx.lineCap = "round";
    // back leg (darker), then front leg
    const legs = pose === "sit"
      ? [[[ -3, hip], [10, hip], [10, hip + legLen * 0.8]], [[3, hip], [14, hip], [14, hip + legLen * 0.8]]]
      : [[[ 4, hip], [4 - swing * 0.5, hip + legLen * 0.5], [4 - swing, -2]], [[-3, hip], [-3 + swing * 0.5, hip + legLen * 0.5], [-3 + swing, -2]]];
    legs.forEach((pts, i) => {
      ctx.strokeStyle = i === 0 ? shadeOf(pants, 0.72) : pants;
      ctx.lineWidth = legW;
      ctx.beginPath();
      ctx.moveTo(pts[0][0], pts[0][1]);
      ctx.lineTo(pts[1][0], pts[1][1]);
      ctx.lineTo(pts[2][0], pts[2][1]);
      ctx.stroke();
      if (!o.baby) shoe(pts[2][0], pts[2][1]);
    });

    // back arm hanging behind the body
    const backSwing = pose === "walk" ? -Math.sin(t * 10) * 0.3 : 0;
    const armLen = o.adult ? 20 : 15;
    const ba = Math.PI / 2 + 0.15 + backSwing;
    ctx.strokeStyle = shadeOf(shirt, 0.7);
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(-2, shoulderY);
    ctx.lineTo(-2 + Math.cos(ba) * armLen * 0.5, shoulderY + Math.sin(ba) * armLen * 0.5);
    ctx.stroke();
    ctx.strokeStyle = look.shade;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(-2 + Math.cos(ba) * armLen * 0.5, shoulderY + Math.sin(ba) * armLen * 0.5);
    ctx.lineTo(-2 + Math.cos(ba) * armLen, shoulderY + Math.sin(ba) * armLen);
    ctx.stroke();

    // neck
    ctx.fillStyle = look.shade;
    ctx.fillRect(-1, hip - torsoLen - 6, 7, 9);

    // torso: shoulders wider than the waist, shaded on the far side
    const top = hip - torsoLen;
    const sh = o.adult ? 12 : 10;
    const waist = o.adult ? 9 : 9.5;
    const tg = ctx.createLinearGradient(-sh, 0, sh, 0);
    tg.addColorStop(0, shadeOf(shirt, 0.68));
    tg.addColorStop(0.55, shirt);
    tg.addColorStop(1, shadeOf(shirt, 1.12));
    ctx.fillStyle = tg;
    ctx.beginPath();
    ctx.moveTo(-sh + 1, top + 3);
    ctx.quadraticCurveTo(-sh, top, -sh + 4, top);
    ctx.lineTo(sh - 4, top);
    ctx.quadraticCurveTo(sh, top, sh - 1, top + 3);
    ctx.lineTo(waist, hip + 2);
    ctx.lineTo(-waist, hip + 2);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = "rgba(0,0,0,0.25)";
    ctx.lineWidth = 1;
    ctx.stroke();
    // collar and belt
    ctx.fillStyle = shadeOf(shirt, 0.55);
    ctx.beginPath();
    ctx.moveTo(-3, top);
    ctx.lineTo(3, top + 5);
    ctx.lineTo(8, top);
    ctx.fill();
    if (o.adult) {
      ctx.fillStyle = "#1a1612";
      ctx.fillRect(-waist, hip - 1, waist * 2, 3);
    }
    if (o.baby) {
      ctx.fillStyle = "#f4f4f4";
      ctx.beginPath();
      ctx.roundRect(-10, hip - 6, 20, 10, 5);
      ctx.fill();
    } else if (look.gender === "meisje" && !o.adult) {
      ctx.fillStyle = shadeOf(shirt, 0.9);
      ctx.beginPath();
      ctx.moveTo(-10, hip - 4);
      ctx.lineTo(10, hip - 4);
      ctx.lineTo(14, hip + 6);
      ctx.lineTo(-14, hip + 6);
      ctx.closePath();
      ctx.fill();
    }

    // front arm: armAngle in local coords (0 = forward, negative = up)
    const armAngle = o.armAngle ?? Math.PI / 2 - 0.25 + (pose === "walk" ? Math.sin(t * 10) * 0.3 : 0);
    const hx = 2 + Math.cos(armAngle) * armLen;
    const hy = shoulderY + Math.sin(armAngle) * armLen;
    const ex = 2 + Math.cos(armAngle) * armLen * 0.5;
    const ey = shoulderY + Math.sin(armAngle) * armLen * 0.5;
    ctx.strokeStyle = shadeOf(shirt, 0.92);
    ctx.lineWidth = 6.5;
    ctx.beginPath();
    ctx.moveTo(2, shoulderY);
    ctx.lineTo(ex, ey);
    ctx.stroke();
    ctx.strokeStyle = look.skin;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(ex, ey);
    ctx.lineTo(hx, hy);
    ctx.stroke();
    ctx.fillStyle = look.shade;
    ctx.beginPath();
    ctx.arc(hx, hy, 3.2, 0, Math.PI * 2);
    ctx.fill();

    // head last, so arms never cover the face
    ctx.save();
    ctx.translate(0, headLift);
    drawHead(ctx, look, { ...o, t });
    ctx.restore();

    ctx.restore();

    const headTop = y + (headLift - 70) * s;
    if (o.dizzy && !o.adult) G.drawStars(ctx, x + facing * 2 * s, headTop, s, t);
    return { x: x + facing * hx * s, y: y + hy * s };
  };

  G.drawStars = (ctx, x, y, s, t) => {
    ctx.fillStyle = "#ffe066";
    for (let i = 0; i < 3; i++) {
      const a = t * 4 + (i * Math.PI * 2) / 3;
      const sx = x + Math.cos(a) * 20 * s;
      const sy = y + Math.sin(a) * 6 * s;
      ctx.beginPath();
      for (let k = 0; k < 10; k++) {
        const r = k % 2 === 0 ? 6 : 2.5;
        const aa = (k / 10) * Math.PI * 2 - Math.PI / 2;
        ctx.lineTo(sx + Math.cos(aa) * r, sy + Math.sin(aa) * r);
      }
      ctx.fill();
    }
  };

  // World angle for something held in a hand of a figure facing `facing`.
  G.heldAngle = (localAngle, facing) => (facing === 1 ? localAngle : Math.PI - localAngle);

  // Cartoon pistol pointing along `angle`.
  G.drawPistol = (ctx, x, y, angle, scale, color = "#5c6470") => {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);
    if (Math.cos(angle) < -0.01) ctx.scale(1, -1);
    ctx.scale(scale, scale);
    ctx.fillStyle = color;
    ctx.fillRect(-8, -6, 20, 7);
    ctx.fillStyle = "#3b414a";
    ctx.fillRect(-8, 0, 7, 10);
    ctx.fillStyle = "#8e98a6";
    ctx.fillRect(-6, -5, 16, 2);
    ctx.fillStyle = "#1c1f24";
    ctx.fillRect(10, -6, 3, 2);
    ctx.restore();
  };

  G.drawBubble = (ctx, x, y, text, color = "#ffffff") => {
    ctx.font = "bold 14px Segoe UI, Roboto, sans-serif";
    const w = Math.min(ctx.measureText(text).width + 20, G.W - 20);
    const bx = G.clamp(x - w / 2, 10, G.W - w - 10);
    const by = y - 34;
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.roundRect(bx, by, w, 28, 10);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(G.clamp(x - 6, bx + 8, bx + w - 20), by + 27);
    ctx.lineTo(G.clamp(x, bx + 14, bx + w - 14), by + 38);
    ctx.lineTo(G.clamp(x + 6, bx + 20, bx + w - 8), by + 27);
    ctx.fill();
    ctx.fillStyle = "#1c1a2a";
    ctx.textAlign = "center";
    ctx.fillText(text, bx + w / 2, by + 19);
  };

  // Plays a list of {who, text, ms} lines; returns the current line or null.
  G.makeScript = (lines) => ({
    lines,
    index: 0,
    left: lines.length ? lines[0].ms : 0,
    update(dt) {
      if (this.index >= this.lines.length) return;
      this.left -= dt;
      if (this.left <= 0) {
        this.index++;
        if (this.index < this.lines.length) this.left = this.lines[this.index].ms;
      }
    },
    current() {
      return this.lines[this.index] || null;
    },
    done() {
      return this.index >= this.lines.length;
    },
  });

  // On-canvas choice buttons, selectable with ←/→ + SPACE or by tapping.
  // Pass { list: true } for long sentences: one full-width row per option.
  G.makeChoice = (options, opts = {}) => ({
    options,
    selected: 0,
    rects: [],
    onDirection(dx, dy) {
      const step = dx || (this.list ? dy : 0);
      if (step) this.selected = G.clamp(this.selected + step, 0, this.options.length - 1);
    },
    list: !!opts.list,
    hit(x, y) {
      return this.rects.findIndex((r) => x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h);
    },
    drawList(ctx, t) {
      const n = this.options.length;
      const h = 30, gap = 5, w = G.W - 60;
      const top = G.H - 22 - n * (h + gap);
      this.rects = this.options.map((_, i) => ({ x: 30, y: top + i * (h + gap), w, h }));
      this.options.forEach((label, i) => {
        const r = this.rects[i];
        const sel = i === this.selected;
        ctx.fillStyle = sel ? "#ffffff" : "rgba(20, 16, 36, 0.88)";
        ctx.beginPath();
        ctx.roundRect(r.x, r.y, r.w, r.h, 15);
        ctx.fill();
        if (sel) {
          ctx.strokeStyle = `rgba(255, 210, 74, ${0.75 + Math.sin(t * 6) * 0.25})`;
          ctx.lineWidth = 3;
          ctx.stroke();
        }
        let size = 15;
        ctx.font = `bold ${size}px Segoe UI, Roboto, sans-serif`;
        while (ctx.measureText(label).width > r.w - 44 && size > 10) ctx.font = `bold ${--size}px Segoe UI, Roboto, sans-serif`;
        ctx.fillStyle = sel ? "#1c1a2a" : "#eef2ff";
        ctx.textAlign = "left";
        ctx.fillText(`${sel ? "▶" : " "}  ${label}`, r.x + 12, r.y + r.h / 2 + size * 0.36);
      });
      ctx.fillStyle = "rgba(255,255,255,0.7)";
      ctx.font = "12px Segoe UI, Roboto, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText("↑ ↓ kiezen · SPATIE bevestigen (of tik)", G.W / 2, G.H - 6);
    },
    draw(ctx, t) {
      if (this.list) return this.drawList(ctx, t);
      const n = this.options.length;
      const gap = n > 2 ? 14 : 30;
      const w = Math.min(180, (G.W - 40 - gap * (n - 1)) / n);
      const total = n * w + (n - 1) * gap;
      const y = G.H - 70;
      this.rects = this.options.map((_, i) => ({ x: G.W / 2 - total / 2 + i * (w + gap), y, w, h: 46 }));
      this.options.forEach((label, i) => {
        const r = this.rects[i];
        const sel = i === this.selected;
        ctx.fillStyle = sel ? `rgba(255, 224, 102, ${0.85 + Math.sin(t * 6) * 0.15})` : "rgba(20, 16, 36, 0.8)";
        ctx.beginPath();
        ctx.roundRect(r.x, r.y, r.w, r.h, 23);
        ctx.fill();
        ctx.fillStyle = sel ? "#1c1a2a" : "#eef2ff";
        ctx.font = "bold 16px Segoe UI, Roboto, sans-serif";
        ctx.textAlign = "center";
        ctx.fillText(label, r.x + r.w / 2, r.y + 29);
      });
      ctx.fillStyle = "rgba(255,255,255,0.7)";
      ctx.font = "12px Segoe UI, Roboto, sans-serif";
      ctx.fillText("← → kiezen · SPATIE bevestigen (of tik)", G.W / 2, G.H - 12);
    },
  });
})();
