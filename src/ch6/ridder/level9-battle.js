(() => {
  const { W, H } = G;
  const sx = G.sx, wx = G.wx;
  const BANNER = { x: 492, y: 230 };
  const CAPTURE_MS = 4500;
  const WALLS = [{ x: 200, y: 120, w: 34, h: 26 }, { x: 300, y: 330, w: 40, h: 26 }, { x: 140, y: 340, w: 28, h: 22 }];

  function drawBattlefield(ctx, t) {
    ctx.fillStyle = "#4a4a30";
    ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = "#42422a";
    for (let i = 0; i < 50; i++) ctx.fillRect((i * 89) % W, 44 + ((i * 61) % 400), 26, 5);
    // smoke drifting over the field
    for (let i = 0; i < 6; i++) {
      ctx.fillStyle = "rgba(180,170,150,0.07)";
      ctx.beginPath();
      ctx.ellipse(((i * 130 + t * 12) % (W + 200)) - 100, 80 + i * 60, 90, 30, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    for (const w of WALLS) {
      ctx.fillStyle = "#5a5448";
      ctx.beginPath();
      ctx.ellipse(w.x + w.w / 2, w.y + w.h / 2, w.w / 2 + 3, w.h / 2 + 2, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    // the enemy banner
    ctx.fillStyle = "#3a2a1a";
    ctx.fillRect(BANNER.x - 2, BANNER.y - 70, 4, 74);
    ctx.fillStyle = "#1a1a1a";
    ctx.beginPath();
    ctx.moveTo(BANNER.x + 2, BANNER.y - 70);
    ctx.lineTo(BANNER.x + 2 - 34 + Math.sin(t * 4) * 3, BANNER.y - 62);
    ctx.lineTo(BANNER.x + 2, BANNER.y - 44);
    ctx.fill();
    ctx.fillStyle = "#d0b020";
    ctx.beginPath();
    ctx.arc(BANNER.x - 10, BANNER.y - 58, 4, 0, Math.PI * 2);
    ctx.fill();
  }

  G.WARRIOR_LEVELS.ridder[9] = {
    title: "Level 9 — De grote veldslag (49 jaar)",
    intro:
      "Je bent 49. Twee legers botsen op het slagveld. Jouw <strong>ridders</strong> (blauw) vechten naast je tegen het leger van de <strong>Zwarte Ridder</strong>.<br>" +
      "Verover de <strong>vijandelijke banier</strong> rechts: ga ernaast staan en <strong>houd SPATIE ingedrukt</strong>. Geraakt worden kost voortgang. De Zwarte Ridder bewaakt hem zelf.<br>" +
      wx.controls("ridder"),

    drawBackground(ctx, t) {
      drawBattlefield(ctx, t);
    },

    start(api) {
      this.api = api;
      wx.setupTop(this, { kind: "ridder", walls: WALLS, x: 70, y: 230, hp: 8 });
      this.failMsg = "Je bent gesneuveld op het slagveld.";
      this.decoys = true;
      this.capture = 0;
      this.allyT = 0;
      this.foeT = 1000;
      for (let i = 0; i < 4; i++) this.spawnAlly(40, 120 + i * 70);
      for (let i = 0; i < 5; i++) this.spawnFoe(360 + (i % 2) * 60, 100 + i * 60);
      this.boss = wx.spawn(this, "berserker", BANNER.x - 40, BANNER.y + 10, "ridder", { hp: 34, maxHp: 34, boss: true });
      this.boss.look = wx.foeLook("ridder", { shirt: "#2a2a2a" });
      this.boss.tabard = "#111";
      this.boss.weapon = "sword";
      this.boss.shield = "heater";
    },

    spawnAlly(x, y) {
      const a = wx.spawn(this, "ally", x, y, "ridder");
      a.look = wx.foeLook("ridder");
      a.tabard = "#1a3a8a";
      a.weapon = "sword";
      a.shield = "heater";
    },
    spawnFoe(x, y) {
      const e = wx.spawn(this, G.pick(["swordsman", "swordsman", "spearman", "archer"]), x, y, "ridder");
      e.look = wx.foeLook("ridder", { shirt: "#3a3a3a" });
      e.tabard = "#1a1a1a";
    },

    onEnemyDown(e) {
      if (e === this.boss) sx.popup(this, "De Zwarte Ridder is gevallen!", e.x, e.y - 60, "#ffe066");
    },

    update(dt) {
      if (this.over) return;
      if (sx.updateWin(this, dt)) return;
      const hpBefore = this.p.hp;
      sx.updatePlayer(this, dt);
      sx.updateEnemies(this, dt);
      sx.updateProjectiles(this, dt);
      if (this.over) return;
      const allies = this.enemies.filter((e) => e.ally).length;
      const foes = this.enemies.filter((e) => !e.ally).length;
      this.allyT -= dt;
      if (this.allyT <= 0 && allies < 5) {
        this.allyT = 3500;
        this.spawnAlly(24, 80 + Math.random() * 300);
      }
      this.foeT -= dt;
      if (this.foeT <= 0 && foes < 9) {
        this.foeT = 2000;
        this.spawnFoe(W - 24, 80 + Math.random() * 300);
      }
      const p = this.p;
      const near = Math.hypot(p.x - BANNER.x, p.y - BANNER.y) < 40;
      if (near && G.held.action) this.capture += dt;
      if (this.p.hp < hpBefore) this.capture = Math.max(0, this.capture - CAPTURE_MS * 0.3);
      if (!near) this.capture = Math.max(0, this.capture - dt * 0.5);
      if (this.capture >= CAPTURE_MS) {
        this.won = 3200;
        sx.popup(this, "De banier is van jou! Het vijandelijke leger vlucht!", W / 2, 110, "#ffe066");
      }
    },

    render(ctx, t) {
      drawBattlefield(ctx, t);
      sx.renderCombat(ctx, this, t);
      if (this.capture > 0) {
        ctx.fillStyle = "rgba(0,0,0,0.6)";
        ctx.fillRect(BANNER.x - 40, BANNER.y - 86, 60, 6);
        ctx.fillStyle = "#ffe066";
        ctx.fillRect(BANNER.x - 40, BANNER.y - 86, 60 * (this.capture / CAPTURE_MS), 6);
      }
      if (this.boss && !this.boss.dead) sx.drawBossBar(ctx, "DE ZWARTE RIDDER", this.boss.hp, this.boss.maxHp, "#8a8a8a");
      if (this.won) G.drawBanner(ctx, "De veldslag is gewonnen!", "#ffe066", 200);
      sx.drawHud(ctx, this, "Verover de banier →");
    },

    hud() {
      return `Veldslag · banier ${Math.round((this.capture / CAPTURE_MS) * 100)}%`;
    },
  };
})();
