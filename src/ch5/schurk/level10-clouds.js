(() => {
  const { W, H } = G;
  const sx = G.sx;
  const HERO_HP = 48;
  const GUST_MS = 1600;
  const CLOUDS = Array.from({ length: 14 }, (_, i) => ({ x: (i * 97) % W, y: 60 + ((i * 67) % 360), r: 30 + (i % 4) * 14, v: 8 + (i % 3) * 6 }));

  function drawSky(ctx, t) {
    const g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, "#0e1424");
    g.addColorStop(0.6, "#2a3044");
    g.addColorStop(1, "#4a4a58");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);
    // storm flashes
    if (Math.sin(t * 1.7) > 0.985) {
      ctx.fillStyle = "rgba(200,210,255,0.18)";
      ctx.fillRect(0, 0, W, H);
    }
    for (const c of CLOUDS) {
      const x = ((c.x + t * c.v) % (W + 120)) - 60;
      ctx.fillStyle = "rgba(90,96,112,0.55)";
      for (let k = 0; k < 4; k++) {
        ctx.beginPath();
        ctx.ellipse(x + k * c.r * 0.5 - c.r * 0.7, c.y + Math.sin(k) * 6, c.r * 0.7, c.r * 0.35, 0, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  G.SIDE_LEVELS.schurk[10] = {
    blockHint: true,
    title: "Level 10 — Eindduel in de wolken (40 jaar)",
    intro:
      "Je bent 40. Alleen <strong>de superheld</strong> staat nog tussen jou en de wereldheerschappij. Het laatste gevecht, <strong>hoog boven de wolken</strong>, midden in een onweer.<br>" +
      "Hij roept <strong>bliksem</strong> op (blauwe cirkel = wegwezen), duikt op je af met <strong>vuistslagen</strong> (rood <strong>!</strong>) en de <strong>storm</strong> blaast je opzij.<br>" +
      "Je hebt je gestolen <strong>vuurballen</strong>: klik / muis vasthouden. SPATIE = vuistslag.",

    drawBackground(ctx, t) {
      drawSky(ctx, t);
    },

    start(api) {
      this.api = api;
      sx.setup(this, {});
      Object.assign(this, sx.inputs(this));
      this.failMsg = "De held heeft je verslagen. Je wordt voorgoed opgesloten in de supergevangenis.";
      this.p = sx.newPlayer(90, H / 2, "schurk", { hp: 8, fire: true });
      this.aim = { x: 400, y: H / 2 };
      this.hero = sx.spawnRival(this, W - 90, H / 2, "held", { hp: HERO_HP, name: "De Held", storm: true, rate: 0.85, shotSpeed: 320, vanish: true });
      this.gustT = 6000;
      this.gust = null;
      this.strikes = [];
      this.fall = null;
    },

    onEnemyDown(e) {
      if (e !== this.hero) return;
      this.fall = { x: e.x, y: e.y, look: e.look, t: 0 };
      this.strikes = [];
      this.won = 3800;
      sx.popup(this, "De held stort neer. De wereld is van jou!", W / 2, 110, "#c050ff");
    },

    update(dt) {
      if (this.over) return;
      if (this.fall) this.fall.t += dt;
      if (sx.updateWin(this, dt)) return;
      const p = this.p;
      sx.updatePlayer(this, dt, { flying: true });
      // storm gusts push you sideways
      this.gustT -= dt;
      if (!this.gust && this.gustT <= 0) {
        this.gustT = this.hero.rage ? 5500 : 7000;
        this.gust = { dir: Math.random() < 0.5 ? -1 : 1, warn: 900, t: GUST_MS };
      }
      if (this.gust) {
        const g = this.gust;
        if (g.warn > 0) g.warn -= dt;
        else {
          g.t -= dt;
          p.x += g.dir * 150 * (dt / 1000);
          if (g.t <= 0) this.gust = null;
        }
      }
      sx.updateEnemies(this, dt);
      sx.updateStrikes(this, dt);
      sx.updateProjectiles(this, dt);
    },

    render(ctx, t) {
      drawSky(ctx, t);
      sx.drawStrikes(ctx, this, t);
      sx.renderCombat(ctx, this, t);
      if (this.gust) {
        const g = this.gust;
        ctx.strokeStyle = `rgba(220,230,255,${g.warn > 0 ? 0.35 : 0.7})`;
        ctx.lineWidth = 2;
        for (let i = 0; i < 9; i++) {
          const y = 60 + i * 42;
          const x = ((t * 500 * g.dir + i * 140) % (W + 100) + W + 100) % (W + 100) - 50;
          ctx.beginPath();
          ctx.moveTo(x, y);
          ctx.lineTo(x + g.dir * 40, y);
          ctx.stroke();
        }
        if (g.warn > 0) {
          ctx.fillStyle = "#e8e4dc";
          ctx.font = "bold 14px Segoe UI, sans-serif";
          ctx.textAlign = "center";
          ctx.fillText(g.dir > 0 ? "STORM →" : "← STORM", W / 2, 64);
        }
      }
      if (this.fall) {
        const k = this.fall.t / 1000;
        sx.drawSuper(ctx, this.fall.x, this.fall.y + k * k * 120, 0.52, "held", { t, facing: 1, look: this.fall.look, pose: "down", noCape: false });
        G.drawBanner(ctx, "DE WERELD IS VAN JOU!", "#c050ff", 140);
      } else sx.drawBossBar(ctx, "DE HELD", this.hero.hp, HERO_HP, "#4a8ae0");
      sx.drawHud(ctx, this);
    },

    hud() {
      return `De Held ${Math.max(0, this.hero.hp)}/${HERO_HP}`;
    },
  };
})();
