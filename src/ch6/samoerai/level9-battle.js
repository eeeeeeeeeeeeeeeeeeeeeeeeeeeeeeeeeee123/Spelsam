(() => {
  const { W, H } = G;
  const sx = G.sx, wx = G.wx;
  const HILL = { x: 470, y: 230 };
  const ENEMY = { shirt: "#2a2a4a", pants: "#1a1a2a" };
  const VOLLEY_WARN = 1300;

  function drawField(ctx, t) {
    ctx.fillStyle = "#5a6a3a";
    ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = "#526232";
    for (let i = 0; i < 50; i++) ctx.fillRect((i * 89) % W, 44 + ((i * 61) % 400), 26, 5);
    // the general's hill with his command tent
    ctx.fillStyle = "#6a7a44";
    ctx.beginPath();
    ctx.ellipse(HILL.x, HILL.y, 70, 110, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#e8e0c8";
    ctx.fillRect(HILL.x - 20, HILL.y - 100, 50, 30);
    ctx.fillStyle = "#2a2a4a";
    for (let i = 0; i < 4; i++) {
      ctx.fillRect(HILL.x - 40 + i * 26, HILL.y - 130, 3, 50);
      ctx.fillRect(HILL.x - 37 + i * 26, HILL.y - 130, 14, 24);
    }
    // smoke of cannons
    for (let i = 0; i < 5; i++) {
      ctx.fillStyle = "rgba(200,190,170,0.08)";
      ctx.beginPath();
      ctx.ellipse(((i * 140 + t * 10) % (W + 200)) - 100, 90 + i * 70, 80, 26, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  G.WARRIOR_LEVELS.samoerai[9] = {
    title: "Level 9 — De grote veldslag (49 jaar)",
    intro:
      "Je bent 49 en voert het leger van je heer aan. Op het slagveld staat het leger van <strong>generaal Kurogane</strong>.<br>" +
      "Samen met je <strong>speerdragers</strong> (rood) vecht je naar de <strong>heuvel</strong> rechts. Pas op voor <strong>ruiters</strong> die aanstormen (rood <strong>!</strong>) en <strong>kanonskogels</strong> (rode cirkels).<br>" +
      "Versla <strong>generaal Kurogane</strong> en de slag is gewonnen. " + wx.controls("samoerai"),

    drawBackground(ctx, t) {
      drawField(ctx, t);
    },

    start(api) {
      this.api = api;
      wx.setupTop(this, { kind: "samoerai", x: 70, y: 230, hp: 8 });
      this.failMsg = "Je bent gesneuveld op het slagveld.";
      this.decoys = true;
      this.allyT = 0;
      this.foeT = 1200;
      this.volleys = [];
      this.volleyT = 4000;
      for (let i = 0; i < 4; i++) this.spawnAlly(40, 120 + i * 70);
      for (let i = 0; i < 4; i++) this.spawnFoe(300 + (i % 2) * 60, 110 + i * 70);
      this.general = wx.spawn(this, "swordsman", HILL.x, HILL.y, "samoerai", { hp: 55, maxHp: 55, boss: true, ...ENEMY, r: 14 });
      this.general.look = { ...this.general.look, ...ENEMY, hairColor: "#ccc" };
      sx.TYPES.general = sx.TYPES.general || { ...sx.TYPES.swordsman, hp: 36, windup: 380, dmg: 2, speed: 70 };
      this.general.type = "general";
      for (const dy of [-80, -30, 30, 80]) {
        const g = wx.spawn(this, "spearman", HILL.x - 30, HILL.y + dy, "samoerai", ENEMY);
        g.look = { ...g.look, ...ENEMY };
      }
    },

    spawnAlly(x, y) {
      const a = wx.spawn(this, "ally", x, y, "samoerai", { shirt: "#7a1a1a" });
      a.look = { ...wx.foeLook("samoerai"), shirt: "#7a1a1a", pants: "#2a1a1a" };
      a.weapon = "spear";
    },
    spawnFoe(x, y) {
      const type = G.pick(["spearman", "spearman", "swordsman", "archer", "rider"]);
      const e = wx.spawn(this, type, x, y, "samoerai", ENEMY);
      e.look = { ...e.look, ...ENEMY };
    },

    onEnemyDown(e) {
      if (e === this.general) {
        this.won = 3200;
        this.volleys = [];
        sx.popup(this, "Generaal Kurogane is verslagen! De slag is gewonnen!", W / 2, 110, "#ffe066");
      }
    },

    update(dt) {
      if (this.over) return;
      if (sx.updateWin(this, dt)) return;
      sx.updatePlayer(this, dt);
      sx.updateEnemies(this, dt);
      sx.updateProjectiles(this, dt);
      if (this.over) return;
      const p = this.p;
      const allies = this.enemies.filter((e) => e.ally).length;
      const foes = this.enemies.filter((e) => !e.ally).length;
      this.allyT -= dt;
      if (this.allyT <= 0 && allies < 5) {
        this.allyT = 3800;
        this.spawnAlly(24, 80 + Math.random() * 300);
      }
      this.foeT -= dt;
      if (this.foeT <= 0 && foes < 9) {
        this.foeT = 2400;
        this.spawnFoe(W - 30, 70 + Math.random() * 320);
      }
      // cannon volleys
      this.volleyT -= dt;
      if (this.volleyT <= 0) {
        this.volleyT = 3600;
        for (let i = 0; i < 3; i++) this.volleys.push({ x: G.clamp(p.x + (i ? (Math.random() - 0.5) * 200 : 0), 30, W - 30), y: G.clamp(p.y + (i ? (Math.random() - 0.5) * 140 : 0), 60, H - 20), warn: VOLLEY_WARN + i * 120 });
      }
      for (const v of this.volleys) {
        v.warn -= dt;
        if (v.warn <= 0 && !v.done) {
          v.done = true;
          sx.explode(this, v.x, v.y, 36, 3);
          G.fx.shake(5, 200);
          if (Math.hypot(p.x - v.x, p.y - v.y) < 38) sx.hurtPlayer(this, 2, "Kanonskogel! -2 ❤");
        }
      }
      this.volleys = this.volleys.filter((v) => !v.done);
    },

    render(ctx, t) {
      drawField(ctx, t);
      for (const v of this.volleys) {
        ctx.strokeStyle = `rgba(255,40,40,${0.5 + 0.4 * Math.sin(t * 20)})`;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.ellipse(v.x, v.y, 36, 20, 0, 0, Math.PI * 2);
        ctx.stroke();
      }
      sx.renderCombat(ctx, this, t);
      if (this.general && !this.general.dead) sx.drawBossBar(ctx, "GENERAAL KUROGANE", this.general.hp, this.general.maxHp, "#4a4a8a");
      if (this.won) G.drawBanner(ctx, "De veldslag is gewonnen!", "#ffe066", 200);
      sx.drawHud(ctx, this, "Naar de generaal op de heuvel →");
    },

    hud() {
      return "Veldslag";
    },
  };
})();
