(() => {
  const { W, H } = G;
  const sx = G.sx, wx = G.wx;
  const HP = 105;
  const KNEEL_EVERY = 24;
  const KNEEL_MS = 2200;
  const BOULDER_WARN = 1200;

  function drawLake(ctx, t) {
    const g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, "#a8c0d0");
    g.addColorStop(1, "#d8e4ec");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);
    ctx.strokeStyle = "rgba(120,150,170,0.35)";
    ctx.lineWidth = 1.5;
    for (let i = 0; i < 14; i++) {
      ctx.beginPath();
      ctx.moveTo((i * 97) % W, 60 + ((i * 53) % 380));
      ctx.lineTo((i * 97) % W + 40, 70 + ((i * 53) % 380));
      ctx.lineTo((i * 97) % W + 60, 50 + ((i * 53) % 380));
      ctx.stroke();
    }
    // mountains behind
    ctx.fillStyle = "#7a8a9a";
    for (let i = 0; i < 6; i++) {
      ctx.beginPath();
      ctx.moveTo(i * 100 - 30, 60);
      ctx.lineTo(i * 100 + 30, 0);
      ctx.lineTo(i * 100 + 90, 60);
      ctx.fill();
    }
  }

  function drawGiant(ctx, g, t) {
    const x = g.x, y = g.y;
    const kneel = g.state === "kneel" ? 40 : 0;
    const step = g.state === "walk" ? Math.sin(t * 3) * 6 : 0;
    ctx.fillStyle = "rgba(0,0,0,0.2)";
    ctx.beginPath();
    ctx.ellipse(x, y + 6, 70, 18, 0, 0, Math.PI * 2);
    ctx.fill();
    const skin = g.flash > 0 ? "#fff" : "#8aa8c0";
    const dark = "#5a7890";
    // legs
    ctx.fillStyle = g.legFlash > 0 ? "#fff" : dark;
    ctx.fillRect(x - 34, y - 70 + kneel, 26, 70 - kneel + step);
    ctx.fillRect(x + 8, y - 70 + kneel, 26, 70 - kneel - step);
    // body
    ctx.fillStyle = skin;
    ctx.beginPath();
    ctx.ellipse(x, y - 120 + kneel, 54, 60, 0, 0, Math.PI * 2);
    ctx.fill();
    // fur loincloth
    ctx.fillStyle = "#6a5a4a";
    ctx.fillRect(x - 46, y - 80 + kneel, 92, 22);
    // arms and club
    const raise = g.state === "slam" && g.timer > 300 ? -1.6 : g.state === "slam" ? 0.6 : 0.3;
    ctx.save();
    ctx.translate(x + 50, y - 150 + kneel);
    ctx.rotate(raise);
    ctx.fillStyle = skin;
    ctx.fillRect(0, -10, 60, 20);
    ctx.fillStyle = "#5a4430";
    ctx.beginPath();
    ctx.moveTo(56, -8);
    ctx.lineTo(120, -22);
    ctx.lineTo(120, 22);
    ctx.lineTo(56, 8);
    ctx.fill();
    ctx.restore();
    ctx.fillStyle = skin;
    ctx.fillRect(x - 74, y - 160 + kneel, 26, 60);
    // head
    const hy = y - 190 + kneel;
    ctx.fillStyle = g.headFlash > 0 ? "#fff" : skin;
    ctx.beginPath();
    ctx.arc(x, hy, 28, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#e8f4ff";
    ctx.beginPath();
    ctx.moveTo(x - 30, hy + 6);
    ctx.quadraticCurveTo(x, hy + 50, x + 30, hy + 6);
    ctx.fill();
    ctx.fillStyle = g.state === "kneel" ? "#ff4040" : "#40c0ff";
    ctx.beginPath();
    ctx.arc(x - 10, hy - 6, 4, 0, Math.PI * 2);
    ctx.arc(x + 10, hy - 6, 4, 0, Math.PI * 2);
    ctx.fill();
    // icicle crown
    ctx.fillStyle = "#e0f0ff";
    for (let i = -2; i <= 2; i++) {
      ctx.beginPath();
      ctx.moveTo(x + i * 10 - 4, hy - 24);
      ctx.lineTo(x + i * 10, hy - 44 - (i === 0 ? 10 : 0));
      ctx.lineTo(x + i * 10 + 4, hy - 24);
      ctx.fill();
    }
    if (g.state === "kneel") {
      ctx.strokeStyle = `rgba(255,60,60,${0.5 + 0.4 * Math.sin(t * 12)})`;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(x, hy, 38, 0, Math.PI * 2);
      ctx.stroke();
    }
  }

  G.WARRIOR_LEVELS.viking[10] = {
    title: "Level 10 — Eindbaas: de IJsreus (50 jaar)",
    intro:
      "Je bent 50. Uit de bergen daalt een <strong>IJsreus</strong> af die alles bevriest. Alleen een legendarische viking kan hem stoppen.<br>" +
      "Hak op zijn <strong>benen</strong> (onderaan). Na genoeg klappen <strong>knielt</strong> hij: dan is zijn <strong>hoofd</strong> kwetsbaar (rode cirkel) voor dubbele schade. Gooi werpbijlen naar zijn hoofd!<br>" +
      "Rood <strong>!</strong> = knotsslag (wegwezen), rode cirkels = <strong>ijsblokken</strong>. " + wx.controls("viking"),

    drawBackground(ctx, t) {
      drawLake(ctx, t);
    },

    start(api) {
      this.api = api;
      wx.setupTop(this, { kind: "viking", x: W / 2, y: H - 50, hp: 7 });
      this.failMsg = "De IJsreus heeft je verpletterd.";
      this.g = { x: W / 2, y: 270, hp: HP, state: "walk", timer: 3000, flash: 0, legFlash: 0, headFlash: 0, sinceKneel: 0, goal: null };
      this.boulders = [];
      this.waves = [];
      this.legs = null;
      this.head = null;
      this.makeLegs();
    },

    makeLegs() {
      const g = this.g;
      this.legs = sx.spawn(this, "custom", g.x, g.y + 10, { hp: 999, maxHp: 999, r: 34, vanish: true, bleeds: false, draw: () => {}, drawDead: () => {} });
    },

    blastHits(b) {
      const g = this.g;
      // the giant's icy body stops axes everywhere but the weak spots
      if (Math.abs(b.x - g.x) < 60 && b.y > g.y - 220 && b.y < g.y) {
        G.fx.sparks(b.x, b.y, 4, "#e0f4ff");
        return true;
      }
      return false;
    },

    damage(n, where) {
      const g = this.g;
      g.hp -= n;
      g.flash = 80;
      if (where === "legs") g.legFlash = 100;
      else g.headFlash = 120;
      G.fx.sparks(g.x, where === "legs" ? g.y - 20 : g.y - 150, 6, "#c8e8ff");
      if (g.hp <= 0) {
        this.won = 3800;
        g.state = "dead";
        this.boulders = [];
        G.fx.shake(12, 900);
        sx.popup(this, "DE IJSREUS VALT!", W / 2, 110, "#ffe066");
      }
    },

    update(dt, t) {
      if (this.over) return;
      if (sx.updateWin(this, dt)) return;
      const s = dt / 1000;
      const p = this.p, g = this.g;
      sx.updatePlayer(this, dt);
      g.flash = Math.max(0, g.flash - dt);
      g.legFlash = Math.max(0, g.legFlash - dt);
      g.headFlash = Math.max(0, g.headFlash - dt);
      g.timer -= dt;
      // damage taken by the leg / head targets goes to the giant
      if (this.legs && !this.legs.dead && this.legs.hp < 999) {
        const n = 999 - this.legs.hp;
        this.legs.hp = 999;
        this.damage(n, "legs");
        g.sinceKneel += n;
        if (g.sinceKneel >= KNEEL_EVERY && g.state !== "kneel") {
          g.sinceKneel = 0;
          g.state = "kneel";
          g.timer = KNEEL_MS;
          this.head = sx.spawn(this, "custom", g.x, g.y - 120, { hp: 999, maxHp: 999, r: 34, vanish: true, draw: () => {}, drawDead: () => {} });
          sx.popup(this, "Hij knielt! Raak zijn hoofd!", g.x, g.y - 240, "#ffe066");
        }
      }
      if (this.head && !this.head.dead && this.head.hp < 999) {
        const n = 999 - this.head.hp;
        this.head.hp = 999;
        this.damage(n * 2, "head");
      }
      if (g.state === "dead") return;
      // stomping when you hack at his legs for too long
      const close = Math.hypot(p.x - g.x, p.y - g.y) < 80;
      g.closeT = close ? (g.closeT || 0) + dt : 0;
      if (g.stomp > 0) {
        g.stomp -= dt;
        if (g.stomp <= 0) {
          G.fx.shake(8, 300);
          this.waves.push({ x: g.x, y: g.y, r: 30, hit: false });
          if (Math.hypot(p.x - g.x, p.y - g.y) < 80) sx.hurtPlayer(this, 2, "Gestampt! -2 ❤", g);
        }
      } else if (g.closeT > 1800 && g.state === "walk") {
        g.stomp = 550;
        g.closeT = 0;
      }
      if (g.state === "walk") {
        if (!g.goal || Math.hypot(g.goal.x - g.x, g.goal.y - g.y) < 8) g.goal = { x: 100 + Math.random() * (W - 200), y: 245 + Math.random() * 60 };
        const d = Math.hypot(g.goal.x - g.x, g.goal.y - g.y) || 1;
        g.x += ((g.goal.x - g.x) / d) * 40 * s;
        g.y += ((g.goal.y - g.y) / d) * 40 * s;
        if (g.timer <= 0) {
          if (Math.hypot(p.x - g.x, p.y - g.y) < 170 && Math.random() < 0.65) {
            g.state = "slam";
            g.timer = 900;
            g.slamAt = { x: G.clamp(p.x, g.x - 120, g.x + 120), y: G.clamp(p.y, g.y - 10, g.y + 120) };
          } else {
            g.state = "throw";
            g.timer = 700;
            const n = g.hp < HP / 2 ? 4 : 3;
            for (let i = 0; i < n; i++) this.boulders.push({ x: G.clamp(p.x + (i ? (Math.random() - 0.5) * 200 : 0), 30, W - 30), y: G.clamp(p.y + (i ? (Math.random() - 0.5) * 120 : 0), 120, H - 20), warn: BOULDER_WARN + i * 150 });
          }
        }
      } else if (g.state === "slam") {
        if (g.timer <= 0) {
          this.waves.push({ x: g.slamAt.x, y: g.slamAt.y, r: 10, hit: false });
          G.fx.shake(9, 400);
          if (Math.hypot(p.x - g.slamAt.x, p.y - g.slamAt.y) < 50) sx.hurtPlayer(this, 2, "Knotsslag! -2 ❤", g);
          g.state = "walk";
          g.timer = g.hp < HP / 2 ? 1800 : 2600;
        }
      } else if (g.state === "throw") {
        if (g.timer <= 0) {
          g.state = "walk";
          g.timer = 2400;
        }
      } else if (g.state === "kneel") {
        if (g.timer <= 0) {
          g.state = "walk";
          g.timer = 1600;
          if (this.head) this.head.dead = true;
          this.head = null;
        }
      }
      if (this.legs && !this.legs.dead) {
        this.legs.x = g.x;
        this.legs.y = g.y + 10;
      }
      if (this.head && !this.head.dead) {
        this.head.x = g.x;
        this.head.y = g.y - 128;
      }
      for (const b of this.boulders) {
        b.warn -= dt;
        if (b.warn <= 0 && !b.done) {
          b.done = true;
          this.booms.push({ x: b.x, y: b.y, r: 30, life: 380 });
          G.fx.sparks(b.x, b.y, 10, "#e0f4ff");
          if (Math.hypot(p.x - b.x, p.y - b.y) < 32) sx.hurtPlayer(this, 1, "IJsblok! -1 ❤", sx.blocking(this) ? { x: p.x + p.facing * 10, y: p.y } : null);
        }
      }
      this.boulders = this.boulders.filter((b) => !b.done);
      for (const w of this.waves) {
        w.r += 240 * s;
        const d = Math.hypot(p.x - w.x, p.y - w.y);
        if (!w.hit && Math.abs(d - w.r) < 12) {
          w.hit = true;
          sx.hurtPlayer(this, 1, "Schokgolf! -1 ❤", w);
        }
      }
      this.waves = this.waves.filter((w) => w.r < 170);
      // the giant's body is solid
      if (Math.hypot(p.x - g.x, p.y - g.y) < 44) {
        const d = Math.hypot(p.x - g.x, p.y - g.y) || 1;
        p.x += ((p.x - g.x) / d) * 180 * s;
        p.y += ((p.y - g.y) / d) * 180 * s;
      }
      sx.updateEnemies(this, dt);
      sx.updateProjectiles(this, dt);
    },

    render(ctx, t) {
      drawLake(ctx, t);
      const g = this.g;
      for (const w of this.waves) {
        ctx.strokeStyle = `rgba(200,230,255,${1 - w.r / 170})`;
        ctx.lineWidth = 5;
        ctx.beginPath();
        ctx.ellipse(w.x, w.y, w.r, w.r * 0.55, 0, 0, Math.PI * 2);
        ctx.stroke();
      }
      for (const b of this.boulders) {
        ctx.strokeStyle = `rgba(255,40,40,${0.5 + 0.4 * Math.sin(t * 20)})`;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.ellipse(b.x, b.y, 32, 18, 0, 0, Math.PI * 2);
        ctx.stroke();
        const k = Math.max(0, b.warn / BOULDER_WARN);
        ctx.fillStyle = "#c8e0f0";
        ctx.beginPath();
        ctx.arc(b.x + (g.x - b.x) * k, b.y + (g.y - 160 - b.y) * k - Math.sin((1 - k) * Math.PI) * 100, 12, 0, Math.PI * 2);
        ctx.fill();
      }
      if (g.stomp > 0) {
        ctx.strokeStyle = `rgba(255,40,40,${0.5 + 0.4 * Math.sin(t * 25)})`;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.ellipse(g.x, g.y, 80, 44, 0, 0, Math.PI * 2);
        ctx.stroke();
      }
      if (g.state === "slam") {
        ctx.strokeStyle = `rgba(255,40,40,${0.5 + 0.4 * Math.sin(t * 25)})`;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.ellipse(g.slamAt.x, g.slamAt.y, 50, 28, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.fillStyle = "#ff4040";
        ctx.font = "bold 22px Segoe UI, sans-serif";
        ctx.textAlign = "center";
        ctx.fillText("!", g.slamAt.x, g.slamAt.y - 30);
      }
      if (g.state === "dead") {
        ctx.save();
        ctx.translate(g.x, g.y);
        ctx.rotate(-1.4);
        ctx.translate(-g.x, -g.y);
        drawGiant(ctx, { ...g, state: "walk" }, 0);
        ctx.restore();
      } else drawGiant(ctx, g, t);
      sx.renderCombat(ctx, this, t);
      if (g.state !== "dead") sx.drawBossBar(ctx, "DE IJSREUS", g.hp, HP, "#6ab0e0");
      if (this.won) G.drawBanner(ctx, "De IJsreus is verslagen!", "#ffe066", 120);
      sx.drawHud(ctx, this);
    },

    hud() {
      return `IJsreus ${Math.max(0, this.g.hp)}/${HP}`;
    },
  };
})();
