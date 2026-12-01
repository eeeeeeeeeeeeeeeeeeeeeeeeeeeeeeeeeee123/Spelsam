(() => {
  const { W, H } = G;
  const sx = G.sx, wx = G.wx;
  const WALL_Y = 120;
  const LADDER = { x: 270, y: WALL_Y + 30 };
  const CLIMB_MS = 2600;
  const VOLLEY_WARN = 1000;
  const COURT_WALLS = [{ x: 100, y: 150, w: 40, h: 40 }, { x: 400, y: 150, w: 40, h: 40 }, { x: 240, y: 230, w: 60, h: 30 }];
  const LEVER = { x: 270, y: 410 };

  function drawField(ctx, t) {
    ctx.fillStyle = "#3a4a2a";
    ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = "#34442a";
    for (let i = 0; i < 40; i++) ctx.fillRect((i * 83) % W, 150 + ((i * 59) % 300), 22, 4);
    // the castle wall seen from above with battlements
    ctx.fillStyle = "#6a6a64";
    ctx.fillRect(0, 44, W, WALL_Y - 44);
    ctx.fillStyle = "#7a7a74";
    ctx.fillRect(0, WALL_Y - 10, W, 14);
    for (let x = 0; x < W; x += 24) ctx.fillRect(x, WALL_Y - 22, 14, 12);
    // gate (closed) and towers
    ctx.fillStyle = "#3a2a1a";
    ctx.fillRect(W / 2 + 120, WALL_Y - 30, 50, 34);
    for (const x of [30, W - 70]) {
      ctx.fillStyle = "#5a5a54";
      ctx.fillRect(x, 44, 40, WALL_Y - 34);
    }
    // the ladder against the wall
    ctx.strokeStyle = "#7a5a32";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(LADDER.x - 10, WALL_Y - 20);
    ctx.lineTo(LADDER.x - 10, LADDER.y + 20);
    ctx.moveTo(LADDER.x + 10, WALL_Y - 20);
    ctx.lineTo(LADDER.x + 10, LADDER.y + 20);
    ctx.stroke();
    ctx.lineWidth = 2;
    for (let y = WALL_Y - 16; y < LADDER.y + 20; y += 9) {
      ctx.beginPath();
      ctx.moveTo(LADDER.x - 10, y);
      ctx.lineTo(LADDER.x + 10, y);
      ctx.stroke();
    }
    // your army waiting behind you
    for (let i = 0; i < 12; i++) {
      ctx.fillStyle = "rgba(20,20,30,0.5)";
      ctx.beginPath();
      ctx.arc(30 + i * 44, 432 + (i % 2) * 6, 8, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function drawCourt(ctx, t) {
    ctx.fillStyle = "#5a564e";
    ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = "#64605a";
    for (let x = 16; x < W; x += 40) for (let y = 44; y < H; y += 40) if (((x + y) / 40) % 2) ctx.fillRect(x, y, 40, 40);
    ctx.fillStyle = "#3a3630";
    ctx.fillRect(0, 0, W, 60);
    for (const w of COURT_WALLS) {
      ctx.fillStyle = "#7a766e";
      ctx.fillRect(w.x, w.y, w.w, w.h);
    }
    // the great gate and its lever
    ctx.fillStyle = "#3a2a1a";
    ctx.fillRect(W / 2 - 50, H - 22, 100, 14);
    ctx.fillStyle = "#6a6a70";
    ctx.fillRect(LEVER.x - 4, LEVER.y - 26, 8, 26);
    ctx.fillStyle = "#c0a040";
    ctx.beginPath();
    ctx.arc(LEVER.x, LEVER.y - 28, 6, 0, Math.PI * 2);
    ctx.fill();
  }

  G.WARRIOR_LEVELS.ridder[4] = {
    title: "Level 4 — Het kasteel bestormen (44 jaar)",
    intro:
      "Je bent 44. Een verraderlijke baron heeft zich verschanst in zijn kasteel. Jouw leger valt aan en <strong>jij gaat voorop</strong>!<br>" +
      "<strong>1.</strong> Ren naar de <strong>ladder</strong> en ontwijk de <strong>pijlenregen</strong> (rode cirkels). <strong>2.</strong> Klim met <strong>↑</strong> (pas op voor vallende stenen). <strong>3.</strong> Vecht je over de binnenplaats naar de <strong>hendel</strong> van de poort en houd daar <strong>SPATIE</strong> ingedrukt.<br>" +
      wx.controls("ridder"),

    drawBackground(ctx, t) {
      drawField(ctx, t);
    },

    start(api) {
      this.api = api;
      wx.setupTop(this, { kind: "ridder", arena: { x: 16, y: WALL_Y + 20, w: W - 32, h: H - WALL_Y - 30 }, x: 80, y: 400, hp: 7 });
      this.failMsg = "Je bent gesneuveld bij de bestorming.";
      this.phase = "field";
      this.volleys = [];
      this.volleyT = 1500;
      this.climb = 0;
      this.rocks = [];
      this.rockT = 900;
      this.lever = 0;
      this.sallyT = 3000;
      // archers on the battlements (they shoot over the wall)
      for (const x of [100, 200, 340, 440]) {
        wx.spawn(this, "archer", x, WALL_Y - 4, "ridder", { static: true });
      }
      for (const e of this.enemies) {
        e.speed = 0;
        e.fireT = 1500 + Math.random() * 1500;
      }
    },

    enterCourt() {
      this.phase = "court";
      this.walls = COURT_WALLS;
      this.arena = { x: 16, y: 60, w: W - 32, h: H - 70 };
      this.enemies = [];
      this.corpses = [];
      this.shots = [];
      this.blasts = [];
      this.volleys = [];
      this.p.x = W / 2;
      this.p.y = 90;
      this.p.hp = Math.min(this.p.maxHp, this.p.hp + 2);
      G.fx.reset();
      for (const [type, x, y] of [["swordsman", 120, 300], ["spearman", 420, 300], ["swordsman", 270, 330], ["archer", 60, 400], ["archer", 480, 400], ["swordsman", 200, 400], ["spearman", 340, 400]]) wx.spawn(this, type, x, y, "ridder", { shirt: "#3a4a3a" });
      sx.popup(this, "Over de muur! Naar de hendel!", W / 2, 110, "#ffe066");
    },

    update(dt) {
      if (this.over) return;
      if (sx.updateWin(this, dt)) return;
      const p = this.p;
      if (this.phase === "climb") {
        sx.updateProjectiles(this, dt);
        p.invuln = Math.max(0, p.invuln - dt);
        this.flash = Math.max(0, this.flash - dt);
        if (G.held.up) this.climb += dt;
        p.x = LADDER.x;
        p.y = LADDER.y - (this.climb / CLIMB_MS) * (LADDER.y - WALL_Y + 30);
        this.rockT -= dt;
        if (this.rockT <= 0) {
          this.rockT = 1100 + Math.random() * 600;
          this.rocks.push({ y: 40, warn: 600 });
        }
        for (const r of this.rocks) {
          if (r.warn > 0) {
            r.warn -= dt;
            continue;
          }
          r.y += 420 * (dt / 1000);
          if (!r.hit && Math.abs(r.y - (p.y - 20)) < 16) {
            r.hit = true;
            if (sx.blocking(this)) {
              sx.popup(this, "Steen afgeweerd!", p.x + 50, p.y - 30, "#9fd3ff");
              p.stamina = Math.max(0, p.stamina - 40);
            } else {
              sx.hurtPlayer(this, 1, "Steen! -1 ❤");
              this.climb = Math.max(0, this.climb - CLIMB_MS * 0.3);
            }
          }
        }
        this.rocks = this.rocks.filter((r) => r.y < H && !r.hit);
        if (this.climb >= CLIMB_MS) this.enterCourt();
        return;
      }
      sx.updatePlayer(this, dt);
      sx.updateEnemies(this, dt);
      sx.updateProjectiles(this, dt);
      if (this.over) return;
      if (this.phase === "field") {
        // arrow volleys rain down on red circles
        this.volleyT -= dt;
        if (this.volleyT <= 0) {
          this.volleyT = 1700;
          for (let i = 0; i < 3; i++) this.volleys.push({ x: G.clamp(p.x + (Math.random() - 0.5) * (i ? 200 : 40), 30, W - 30), y: G.clamp(p.y + (Math.random() - 0.5) * (i ? 140 : 30), WALL_Y + 40, H - 20), warn: VOLLEY_WARN });
        }
        for (const v of this.volleys) {
          v.warn -= dt;
          if (v.warn <= 0 && !v.done) {
            v.done = true;
            if (Math.hypot(p.x - v.x, p.y - v.y) < 34) sx.hurtPlayer(this, 1, "Pijlenregen! -1 ❤", sx.blocking(this) ? { x: p.x + p.facing * 20, y: p.y } : null);
          }
        }
        this.volleys = this.volleys.filter((v) => !v.done);
        // defenders come out of a side gate
        this.sallyT -= dt;
        if (this.sallyT <= 0 && this.enemies.filter((e) => !e.static).length < 3) {
          this.sallyT = 5000;
          wx.spawn(this, G.pick(["swordsman", "spearman"]), W / 2 + 145, WALL_Y + 40, "ridder", { shirt: "#3a4a3a" });
        }
        if (Math.hypot(p.x - LADDER.x, p.y - LADDER.y) < 24) {
          this.phase = "climb";
          this.volleys = [];
          sx.popup(this, "Klim! (↑)", W / 2, 200, "#ffe066");
        }
      } else if (this.phase === "court") {
        const near = Math.hypot(p.x - LEVER.x, p.y - LEVER.y) < 34;
        if (near && G.held.action) {
          this.lever += dt;
          if (this.lever >= 2000) {
            this.won = 3000;
            sx.popup(this, "De poort gaat open! Je leger stormt naar binnen!", W / 2, 120, "#ffe066");
            G.fx.shake(6, 600);
          }
        } else this.lever = Math.max(0, this.lever - dt);
      }
    },

    render(ctx, t) {
      if (this.phase === "court") drawCourt(ctx, t);
      else drawField(ctx, t);
      for (const v of this.volleys) {
        ctx.strokeStyle = `rgba(255,40,40,${0.5 + 0.4 * Math.sin(t * 20)})`;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.ellipse(v.x, v.y, 34, 18, 0, 0, Math.PI * 2);
        ctx.stroke();
        if (v.warn < 300) {
          ctx.strokeStyle = "#8a6a3a";
          for (let i = 0; i < 6; i++) {
            const ax = v.x + Math.cos(i) * 20, ay = v.y + Math.sin(i * 2) * 10 - v.warn / 4;
            ctx.beginPath();
            ctx.moveTo(ax, ay - 10);
            ctx.lineTo(ax, ay);
            ctx.stroke();
          }
        }
      }
      if (this.phase === "climb") {
        for (const r of this.rocks) {
          if (r.warn > 0) {
            ctx.fillStyle = `rgba(255,60,60,${0.5 + 0.4 * Math.sin(t * 20)})`;
            ctx.font = "bold 16px Segoe UI, sans-serif";
            ctx.textAlign = "center";
            ctx.fillText("▼", LADDER.x, 60);
            continue;
          }
          ctx.fillStyle = "#7a7468";
          ctx.beginPath();
          ctx.arc(LADDER.x + 2, r.y, 10, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.fillStyle = "rgba(0,0,0,0.6)";
        ctx.fillRect(LADDER.x + 30, 160, 10, 100);
        ctx.fillStyle = "#ffe066";
        ctx.fillRect(LADDER.x + 30, 260 - 100 * (this.climb / CLIMB_MS), 10, 100 * (this.climb / CLIMB_MS));
      }
      sx.renderCombat(ctx, this, t);
      if (this.phase === "court" && this.lever > 0) {
        ctx.fillStyle = "rgba(0,0,0,0.6)";
        ctx.fillRect(LEVER.x - 40, LEVER.y - 50, 80, 6);
        ctx.fillStyle = "#ffe066";
        ctx.fillRect(LEVER.x - 40, LEVER.y - 50, 80 * (this.lever / 2000), 6);
      }
      if (this.won) G.drawBanner(ctx, "Kasteel ingenomen!", "#ffe066", 200);
      sx.drawHud(ctx, this, this.phase === "field" ? "Naar de ladder!" : this.phase === "climb" ? "Klim met ↑" : "Naar de hendel (houd SPATIE)");
    },

    hud() {
      return this.phase === "field" ? "Bestorming" : this.phase === "climb" ? "Klimmen" : "Binnenplaats";
    },
  };
})();
