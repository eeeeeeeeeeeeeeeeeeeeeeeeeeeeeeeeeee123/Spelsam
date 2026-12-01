(() => {
  const { W, H } = G;
  const sx = G.sx, wx = G.wx;
  const COLD_DRAIN = 3.2;
  const FIRE_WARM = 30;
  const ZONES = [
    { rocks: [[120, 140], [400, 120], [260, 250], [90, 330], [450, 340]], fire: [270, 380], foes: [["wolf", 100, 70], ["wolf", 450, 70], ["wolf", 300, 120]] },
    { rocks: [[200, 120], [340, 200], [140, 260], [420, 300], [260, 360]], fire: [80, 200], foes: [["wolf", 270, 70], ["wolf", 420, 90], ["bear", 300, 110], ["wolf", 120, 90]] },
    { rocks: [[110, 160], [430, 160], [270, 280]], fire: [460, 380], foes: [["bigbear", 270, 100], ["wolf", 100, 80], ["wolf", 440, 80]] },
  ];
  const rockWalls = (z) => ZONES[z].rocks.map(([x, y]) => ({ x: x - 16, y: y - 12, w: 32, h: 24 }));

  function drawSnow(ctx, t, zone) {
    ctx.fillStyle = "#d8dee6";
    ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = "#c8d0da";
    for (let i = 0; i < 50; i++) {
      ctx.beginPath();
      ctx.ellipse((i * 97 + zone * 33) % W, 44 + ((i * 61 + zone * 19) % 400), 26, 7, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    // frozen lake patches
    ctx.fillStyle = "rgba(160,200,230,0.45)";
    ctx.beginPath();
    ctx.ellipse(160 + zone * 90, 230, 90, 40, 0.3, 0, Math.PI * 2);
    ctx.fill();
    for (const [x, y] of ZONES[zone].rocks) {
      ctx.fillStyle = "#6a6e76";
      ctx.beginPath();
      ctx.ellipse(x, y, 18, 13, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#f0f4f8";
      ctx.beginPath();
      ctx.ellipse(x - 2, y - 7, 14, 6, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  G.WARRIOR_LEVELS.viking[6] = {
    title: "Level 6 — De ijsvlakte (46 jaar)",
    intro:
      "Je bent 46. Op weg naar een noordelijk dorp moet je over de <strong>ijsvlakte</strong>. Het is ijskoud en er zwerven <strong>wolven</strong> en <strong>ijsberen</strong>.<br>" +
      "Je <strong>warmte</strong>-meter loopt leeg. Warm je op bij de <strong>kampvuren</strong>. In de <strong>sneeuwstorm</strong> zie je bijna niets.<br>" +
      "Loop telkens naar het <strong>noorden</strong> (boven), door 3 delen. " + wx.controls("viking"),

    drawBackground(ctx, t) {
      drawSnow(ctx, t, 0);
    },

    start(api) {
      this.api = api;
      wx.setupTop(this, { kind: "viking", x: W / 2, y: H - 40, hp: 7 });
      this.failMsg = "Je bent bezweken op de ijsvlakte.";
      this.cold = 100;
      this.storm = 0;
      this.stormT = 9000;
      this.flakes = Array.from({ length: 90 }, () => ({ x: Math.random() * W, y: Math.random() * H, v: 60 + Math.random() * 80 }));
      this.enter(0);
    },

    enter(z) {
      this.zone = z;
      this.walls = rockWalls(z);
      this.enemies = [];
      this.corpses = [];
      this.shots = [];
      this.blasts = [];
      this.p.x = W / 2;
      this.p.y = H - 40;
      if (z) this.p.hp = Math.min(this.p.maxHp, this.p.hp + 2);
      G.fx.reset();
      this.boss = null;
      for (const [type, x, y] of ZONES[z].foes) {
        if (type === "bigbear") {
          this.boss = wx.spawn(this, "bear", x, y, "bandit", { hp: 34, maxHp: 34, boss: true });
          this.boss.color = "#e8e8e4";
        } else {
          const e = wx.spawn(this, type, x, y, "bandit");
          e.color = type === "bear" ? "#e0e0dc" : "#8a8e96";
        }
      }
      sx.popup(this, z === 2 ? "Een reusachtige ijsbeer!" : `Ijsvlakte ${z + 1}/3`, W / 2, 120, "#2a3a5a");
    },

    update(dt) {
      if (this.over) return;
      if (sx.updateWin(this, dt)) return;
      const s = dt / 1000;
      const p = this.p;
      sx.updatePlayer(this, dt, { speedMul: this.storm > 0 ? 0.8 : 1 });
      sx.updateEnemies(this, dt);
      sx.updateProjectiles(this, dt);
      if (this.over) return;
      for (const f of this.flakes) {
        f.y += f.v * s * (this.storm > 0 ? 2.2 : 1);
        f.x += (this.storm > 0 ? 160 : 20) * s;
        if (f.y > H) f.y = 0;
        if (f.x > W) f.x = 0;
      }
      // the cold, and the campfire
      const [fx, fy] = ZONES[this.zone].fire;
      const nearFire = Math.hypot(p.x - fx, p.y - fy) < 50;
      this.cold = G.clamp(this.cold + (nearFire ? FIRE_WARM : -COLD_DRAIN * (this.storm > 0 ? 1.6 : 1)) * s, 0, 100);
      if (this.cold <= 0) {
        this.coldTick = (this.coldTick || 0) - dt;
        if (this.coldTick <= 0) {
          this.coldTick = 1500;
          sx.hurtPlayer(this, 1, "Bevroren! -1 ❤");
        }
      }
      this.stormT -= dt;
      if (this.stormT <= 0) {
        this.storm = 6000;
        this.stormT = 16000;
        sx.popup(this, "Sneeuwstorm!", W / 2, 140, "#2a3a5a");
      }
      this.storm = Math.max(0, this.storm - dt);
      const clear = this.zone < 2 || (this.boss && this.boss.dead);
      if (p.y < 66 && clear) {
        if (this.zone < 2) this.enter(this.zone + 1);
        else {
          this.won = 2800;
          sx.popup(this, "Je hebt het noordelijke dorp bereikt!", W / 2, 120, "#2a3a5a");
        }
      }
    },

    render(ctx, t) {
      drawSnow(ctx, t, this.zone);
      // campfire
      const [fx, fy] = ZONES[this.zone].fire;
      ctx.fillStyle = "#4a3020";
      ctx.fillRect(fx - 12, fy - 3, 24, 6);
      for (let i = 0; i < 4; i++) {
        ctx.fillStyle = `rgba(255,${130 + i * 30},40,${0.85 - i * 0.15})`;
        ctx.beginPath();
        ctx.ellipse(fx + Math.sin(t * 9 + i) * 3, fy - 8 - i * 5, 8 - i, 12 - i * 2, 0, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = "rgba(255,170,60,0.12)";
      ctx.beginPath();
      ctx.arc(fx, fy - 10, 50, 0, Math.PI * 2);
      ctx.fill();
      sx.renderCombat(ctx, this, t);
      // snow and the storm
      ctx.fillStyle = "rgba(255,255,255,0.85)";
      for (const f of this.flakes) ctx.fillRect(f.x, f.y, this.storm > 0 ? 3 : 2, this.storm > 0 ? 2 : 2);
      if (this.storm > 0) {
        const p = this.p;
        const g = ctx.createRadialGradient(p.x, p.y - 20, 40, p.x, p.y - 20, 220);
        g.addColorStop(0, "rgba(235,240,245,0.1)");
        g.addColorStop(1, "rgba(235,240,245,0.92)");
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, W, H);
      }
      // cold meter
      ctx.fillStyle = "rgba(0,0,0,0.5)";
      ctx.fillRect(W / 2 - 80, 10, 160, 8);
      ctx.fillStyle = this.cold < 25 ? "#6ab0ff" : "#e08a3a";
      ctx.fillRect(W / 2 - 80, 10, 160 * (this.cold / 100), 8);
      ctx.fillStyle = "#1a2a3a";
      ctx.font = "bold 9px Segoe UI, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText("WARMTE", W / 2, 30);
      if (this.boss && !this.boss.dead) sx.drawBossBar(ctx, "REUZE-IJSBEER", this.boss.hp, this.boss.maxHp, "#c8d8e8");
      if (this.won) G.drawBanner(ctx, "De ijsvlakte overleefd!", "#ffe066", 200);
      sx.drawHud(ctx, this, `Ijsvlakte ${this.zone + 1}/3`);
    },

    hud() {
      return `Ijsvlakte ${this.zone + 1}/3 · warmte ${Math.round(this.cold)}%`;
    },
  };
})();
