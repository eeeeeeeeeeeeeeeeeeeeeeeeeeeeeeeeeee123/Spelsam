(() => {
  const { W, H } = G;
  const sx = G.sx, wx = G.wx;
  const CLOSE_MS = 22000;
  const RIVAL = "#3a2a3a";
  const MY = { x: 40, y: 60, w: 200, h: 360 };

  function shipRect(gap) {
    return { x: MY.x + MY.w + gap, y: 60, w: 200, h: 360 };
  }

  function drawShip(ctx, r, mine, t) {
    ctx.fillStyle = mine ? "#5a3a1e" : "#3a2a24";
    ctx.beginPath();
    ctx.moveTo(r.x + r.w / 2, r.y - 30);
    ctx.quadraticCurveTo(r.x + r.w + 10, r.y + 40, r.x + r.w, r.y + r.h - 20);
    ctx.lineTo(r.x + r.w / 2, r.y + r.h + 20);
    ctx.lineTo(r.x, r.y + r.h - 20);
    ctx.quadraticCurveTo(r.x - 10, r.y + 40, r.x + r.w / 2, r.y - 30);
    ctx.fill();
    ctx.fillStyle = mine ? "#7a5432" : "#5a4436";
    ctx.fillRect(r.x + 10, r.y, r.w - 20, r.h);
    ctx.strokeStyle = "rgba(0,0,0,0.25)";
    ctx.lineWidth = 1;
    for (let y = r.y + 10; y < r.y + r.h; y += 16) {
      ctx.beginPath();
      ctx.moveTo(r.x + 10, y);
      ctx.lineTo(r.x + r.w - 10, y);
      ctx.stroke();
    }
    // shields along the side
    for (let y = r.y + 20; y < r.y + r.h - 10; y += 34) {
      for (const sxp of [r.x + 8, r.x + r.w - 8]) {
        ctx.fillStyle = mine ? (y % 68 ? "#9a1a1a" : "#e8e4dc") : y % 68 ? "#2a2a2a" : "#c0a040";
        ctx.beginPath();
        ctx.arc(sxp, y, 9, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.fillStyle = "#3a2410";
    ctx.beginPath();
    ctx.arc(r.x + r.w / 2, r.y + r.h / 2, 7, 0, Math.PI * 2);
    ctx.fill();
  }

  G.WARRIOR_LEVELS.viking[9] = {
    title: "Level 9 — De zeeslag (49 jaar)",
    intro:
      "Je bent 49 en jarl van je eigen clan. Een vijandelijke vloot valt aan op zee!<br>" +
      "<strong>1.</strong> De schepen drijven naar elkaar toe: schiet hun <strong>boogschutters</strong> neer met <strong>werpbijlen</strong> (klik) en blok pijlen (B). <strong>2.</strong> Als de schepen elkaar raken: <strong>enteren</strong>! Spring over en versla <strong>kapitein Hrolf</strong>.<br>" +
      wx.controls("viking"),

    drawBackground(ctx, t) {
      this.drawSea(ctx, t);
      drawShip(ctx, MY, true, t);
      drawShip(ctx, shipRect(120), false, t);
    },

    drawSea(ctx, t) {
      ctx.fillStyle = "#1e3440";
      ctx.fillRect(0, 0, W, H);
      ctx.strokeStyle = "rgba(200,220,230,0.15)";
      ctx.lineWidth = 2;
      for (let i = 0; i < 26; i++) {
        const x = (i * 83 + t * 20) % W, y = (i * 47) % H;
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.quadraticCurveTo(x + 14, y - 4, x + 28, y);
        ctx.stroke();
      }
    },

    start(api) {
      this.api = api;
      this.gap = 120;
      this.phase = "close";
      this.closeT = CLOSE_MS;
      wx.setupTop(this, { kind: "viking", arena: { ...MY, x: MY.x + 10, w: MY.w - 20 }, x: MY.x + MY.w / 2, y: H / 2, hp: 8 });
      this.missile = { ...wx.MISSILES.viking, cost: 22, cd: 420, speed: 480, life: 1100 };
      this.failMsg = "Je bent overboord gegooid. De vijandelijke vloot wint.";
      this.archers = [];
      for (let i = 0; i < 5; i++) {
        const a = wx.spawn(this, "archer", 0, 100 + i * 70, "viking", { static: true, shirt: RIVAL });
        a.speed = 0;
        a.fireT = 1500 + i * 600;
        a.dx = 40 + (i % 2) * 70;
        this.archers.push(a);
      }
      this.captain = null;
      this.placeArchers();
    },

    placeArchers() {
      const r = shipRect(this.gap);
      for (const a of this.archers) if (!a.dead) a.x = r.x + a.dx;
    },

    board() {
      this.phase = "board";
      const r = shipRect(0);
      this.arena = { x: MY.x + 10, y: MY.y, w: r.x + r.w - 10 - MY.x - 10, h: MY.h };
      sx.popup(this, "ENTEREN!", W / 2, 120, "#ffe066");
      G.fx.shake(8, 400);
      for (const a of this.archers) if (!a.dead) a.static = false;
      for (let i = 0; i < 4; i++) wx.spawn(this, G.pick(["swordsman", "spearman", "berserker"]), r.x + 60 + (i % 2) * 80, 120 + i * 70, "viking", { shirt: RIVAL });
      this.captain = wx.spawn(this, "berserker", r.x + r.w - 50, H / 2, "viking", { hp: 30, maxHp: 30, boss: true, shirt: "#1a1a1a" });
      this.captain.look = { ...this.captain.look, hair: "lang", hairColor: "#c09040" };
    },

    onEnemyDown(e) {
      if (e === this.captain) {
        this.won = 3000;
        sx.popup(this, "Kapitein Hrolf is verslagen! De vloot is van jou!", W / 2, 120, "#ffe066");
      }
    },

    update(dt) {
      if (this.over) return;
      if (sx.updateWin(this, dt)) return;
      if (this.phase === "close") {
        this.closeT -= dt;
        this.gap = Math.max(0, 120 * (this.closeT / CLOSE_MS));
        this.placeArchers();
        if (this.closeT <= 0) this.board();
      }
      sx.updatePlayer(this, dt);
      sx.updateEnemies(this, dt);
      sx.updateProjectiles(this, dt);
    },

    render(ctx, t) {
      this.drawSea(ctx, t);
      drawShip(ctx, MY, true, t);
      drawShip(ctx, shipRect(this.gap), false, t);
      if (this.phase === "board") {
        // boarding planks between the ships
        ctx.fillStyle = "#8a6a42";
        for (const y of [150, 240, 330]) ctx.fillRect(MY.x + MY.w - 20, y, 40, 14);
      }
      sx.renderCombat(ctx, this, t);
      if (this.captain && !this.captain.dead) sx.drawBossBar(ctx, "KAPITEIN HROLF", this.captain.hp, this.captain.maxHp, "#c09040");
      if (this.won) G.drawBanner(ctx, "Zeeslag gewonnen!", "#ffe066", 200);
      sx.drawHud(ctx, this, this.phase === "close" ? `Enteren over ${Math.max(0, Math.ceil(this.closeT / 1000))}s` : "Versla kapitein Hrolf");
    },

    hud() {
      return this.phase === "close" ? "Zeeslag · naderen" : "Zeeslag · enteren";
    },
  };
})();
