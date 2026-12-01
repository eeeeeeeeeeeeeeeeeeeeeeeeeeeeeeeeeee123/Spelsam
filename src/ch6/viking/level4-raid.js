(() => {
  const { W, H } = G;
  const sx = G.sx, wx = G.wx;
  const PAL_Y = 190;
  const GATE = { x: 240, w: 60 };
  const BASE_WALLS = [
    { x: 16, y: PAL_Y, w: GATE.x - 16, h: 16 },
    { x: GATE.x + GATE.w, y: PAL_Y, w: W - 16 - GATE.x - GATE.w, h: 16 },
    { x: 90, y: 90, w: 70, h: 40 }, { x: 380, y: 90, w: 70, h: 40 },
  ];
  const GATE_WALL = { x: GATE.x, y: PAL_Y, w: GATE.w, h: 16 };
  const RIVAL = "#2a3a4a";

  function drawFort(ctx, t, gateOpen) {
    ctx.fillStyle = "#4a5238";
    ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = "#3e4630";
    for (let i = 0; i < 40; i++) ctx.fillRect((i * 83) % W, 50 + ((i * 59) % 390), 22, 4);
    // inside the fort: packed earth and longhouses
    ctx.fillStyle = "#5a4a34";
    ctx.fillRect(16, 44, W - 32, PAL_Y - 44);
    for (const x of [90, 380]) {
      ctx.fillStyle = "#3a2a1a";
      ctx.fillRect(x, 90, 70, 40);
      ctx.fillStyle = "#6a4a2a";
      ctx.fillRect(x + 4, 94, 62, 6);
    }
    // the palisade of sharpened logs
    for (const w of BASE_WALLS.slice(0, 2)) {
      for (let x = w.x; x < w.x + w.w; x += 10) {
        ctx.fillStyle = "#6a4a28";
        ctx.fillRect(x, PAL_Y - 6, 9, 22);
        ctx.beginPath();
        ctx.moveTo(x, PAL_Y - 6);
        ctx.lineTo(x + 4.5, PAL_Y - 14);
        ctx.lineTo(x + 9, PAL_Y - 6);
        ctx.fill();
      }
    }
    if (!gateOpen) {
      ctx.fillStyle = "#4a3018";
      ctx.fillRect(GATE.x, PAL_Y - 8, GATE.w, 24);
      ctx.fillStyle = "#2a1a0e";
      for (let x = GATE.x + 6; x < GATE.x + GATE.w; x += 12) ctx.fillRect(x, PAL_Y - 8, 3, 24);
    } else {
      ctx.fillStyle = "#3a2410";
      ctx.fillRect(GATE.x - 6, PAL_Y + 16, 20, 8);
      ctx.fillRect(GATE.x + GATE.w - 14, PAL_Y + 12, 20, 8);
    }
  }

  G.WARRIOR_LEVELS.viking[4] = {
    title: "Level 4 — Overval op de rivaliserende clan (44 jaar)",
    intro:
      "Je bent 44. De <strong>Wolvenclan</strong> heeft vee van jullie dorp gestolen. Wraak! Samen met je clan (bruin) val je hun fort aan.<br>" +
      "Sla de <strong>poort</strong> kapot met je bijl (SPATIE of werpbijlen), pas op voor de boogschutters op de palissade. Daarbinnen wacht hun kampioen, <strong>Ulfar de Beer</strong>.<br>" +
      wx.controls("viking"),

    drawBackground(ctx, t) {
      drawFort(ctx, t, false);
    },

    start(api) {
      this.api = api;
      wx.setupTop(this, { kind: "viking", walls: [...BASE_WALLS, GATE_WALL], x: W / 2, y: H - 50, hp: 8 });
      this.failMsg = "De Wolvenclan heeft jullie teruggeslagen.";
      this.decoys = true;
      this.gateOpen = false;
      this.allyT = 0;
      for (const x of [200, 340, 120]) this.spawnAlly(x, H - 60);
      for (const x of [80, 170, 380, 470]) {
        const a = wx.spawn(this, "archer", x, PAL_Y - 4, "viking", { static: true, shirt: RIVAL });
        a.speed = 0;
      }
      for (const [x, y] of [[150, 300], [390, 300], [270, 260]]) wx.spawn(this, G.pick(["swordsman", "spearman"]), x, y, "viking", { shirt: RIVAL });
      this.gate = sx.spawn(this, "custom", W / 2, PAL_Y + 42, {
        hp: 26, maxHp: 26, r: 30, vanish: true, gate: true,
        draw: () => {},
      });
      this.champion = null;
    },

    spawnAlly(x, y) {
      const a = wx.spawn(this, "ally", x, y, "viking");
      a.look = wx.foeLook("viking", { shirt: "#6a4a2a" });
      a.weapon = "axe";
      a.shield = "round";
    },

    onEnemyDown(e) {
      if (e === this.gate) {
        this.gateOpen = true;
        this.walls = [...BASE_WALLS];
        G.fx.shake(8, 400);
        sx.popup(this, "De poort is kapot! Naar binnen!", W / 2, 240, "#ffe066");
        this.champion = wx.spawn(this, "berserker", W / 2, 70, "viking", { hp: 32, maxHp: 32, boss: true, shirt: "#1a1a1a" });
        this.champion.look = { ...this.champion.look, hair: "lang", hairColor: "#2a1a10" };
        for (const x of [130, 410]) wx.spawn(this, "swordsman", x, 150, "viking", { shirt: RIVAL });
      } else if (e === this.champion) {
        this.won = 3000;
        sx.popup(this, "Ulfar de Beer is verslagen! Het fort is van jullie!", W / 2, 120, "#ffe066");
      }
    },

    update(dt) {
      if (this.over) return;
      if (sx.updateWin(this, dt)) return;
      sx.updatePlayer(this, dt);
      sx.updateEnemies(this, dt);
      sx.updateProjectiles(this, dt);
      if (this.over) return;
      const allies = this.enemies.filter((e) => e.ally).length;
      this.allyT -= dt;
      if (this.allyT <= 0 && allies < 3) {
        this.allyT = 6000;
        this.spawnAlly(40 + Math.random() * (W - 80), H - 30);
      }
      // defenders keep coming out until the gate falls
      if (!this.gateOpen && this.enemies.filter((e) => !e.ally && !e.static && !e.gate).length < 2 && Math.random() < dt / 2500) {
        wx.spawn(this, G.pick(["swordsman", "spearman"]), G.pick([60, W - 60]), PAL_Y + 30, "viking", { shirt: RIVAL });
      }
    },

    render(ctx, t) {
      drawFort(ctx, t, this.gateOpen);
      if (!this.gateOpen && this.gate.hp < this.gate.maxHp) {
        ctx.fillStyle = "rgba(0,0,0,0.6)";
        ctx.fillRect(GATE.x, PAL_Y + 22, GATE.w, 5);
        ctx.fillStyle = "#c08a40";
        ctx.fillRect(GATE.x, PAL_Y + 22, GATE.w * (this.gate.hp / this.gate.maxHp), 5);
      }
      sx.renderCombat(ctx, this, t);
      if (this.champion && !this.champion.dead) sx.drawBossBar(ctx, "ULFAR DE BEER", this.champion.hp, this.champion.maxHp, "#8a6a4a");
      if (this.won) G.drawBanner(ctx, "Het fort is ingenomen!", "#ffe066", 260);
      sx.drawHud(ctx, this, this.gateOpen ? "Versla Ulfar de Beer" : "Sla de poort kapot");
    },

    hud() {
      return this.gateOpen ? "Ulfar de Beer" : "De poort";
    },
  };
})();
