(() => {
  const { W, H } = G;
  const sx = G.sx, wx = G.wx;
  const LIGHT_R = 120;
  const EXIT = { x: W / 2, y: 52 };
  // three parts of the forest, each a screen; trees are solid trunks
  const ZONES = [
    { trees: [[90, 120], [180, 220], [300, 140], [420, 230], [140, 340], [380, 350], [250, 300], [470, 110], [60, 260]], foes: [["wolf", 100, 80], ["wolf", 440, 80], ["wolf", 270, 200], ["swordsman", 60, 160], ["wolf", 480, 300]] },
    { trees: [[120, 110], [240, 180], [360, 110], [460, 200], [100, 300], [300, 320], [420, 380], [200, 400], [500, 330]], foes: [["swordsman", 120, 200], ["archer", 400, 80], ["wolf", 300, 70], ["wolf", 480, 120], ["swordsman", 270, 120]] },
    { trees: [[80, 150], [460, 150], [80, 330], [460, 330], [200, 240], [340, 240]], foes: [["boss", 270, 110], ["wolf", 120, 90], ["wolf", 420, 90], ["archer", 270, 70], ["swordsman", 120, 250], ["swordsman", 420, 250]] },
  ];
  const treeWalls = (z) => ZONES[z].trees.map(([x, y]) => ({ x: x - 10, y: y - 10, w: 20, h: 20 }));

  let dark = null;
  function darkLayer() {
    if (!dark) {
      dark = document.createElement("canvas");
      dark.width = W;
      dark.height = H;
    }
    return dark;
  }

  function drawForest(ctx, t, zone) {
    ctx.fillStyle = "#14180f";
    ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = "#1a2014";
    for (let i = 0; i < 60; i++) {
      ctx.beginPath();
      ctx.ellipse((i * 97 + zone * 41) % W, 44 + ((i * 53 + zone * 17) % 400), 14, 6, i, 0, Math.PI * 2);
      ctx.fill();
    }
    // path
    ctx.strokeStyle = "rgba(90,70,50,0.35)";
    ctx.lineWidth = 40;
    ctx.beginPath();
    ctx.moveTo(W / 2, H);
    ctx.bezierCurveTo(W / 2 - 120, 300, W / 2 + 120, 180, W / 2, 40);
    ctx.stroke();
    for (const [x, y] of ZONES[zone].trees) {
      ctx.fillStyle = "#2a1e14";
      ctx.beginPath();
      ctx.arc(x, y, 11, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "rgba(20,40,20,0.75)";
      ctx.beginPath();
      ctx.arc(x - 4, y - 26, 30, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  G.WARRIOR_LEVELS.ridder[6] = {
    title: "Level 6 — Het vervloekte woud (46 jaar)",
    intro:
      "Je bent 46. Om de prinses te bereiken moet je door het <strong>vervloekte woud</strong>: aardedonker, vol <strong>wolven</strong> en <strong>struikrovers</strong>.<br>" +
      "Je <strong>fakkel</strong> verlicht alleen een klein stukje. In het donker zie je alleen de <strong>gloeiende ogen</strong> van de wolven. Loop telkens naar het <strong>noorden</strong> (boven) door 3 delen van het bos.<br>" +
      wx.controls("ridder"),

    drawBackground(ctx, t) {
      drawForest(ctx, t, 0);
    },

    start(api) {
      this.api = api;
      wx.setupTop(this, { kind: "ridder", x: W / 2, y: H - 40, hp: 7 });
      this.failMsg = "Het woud heeft je verzwolgen...";
      this.enter(0);
    },

    enter(z) {
      this.zone = z;
      this.walls = treeWalls(z);
      this.enemies = [];
      this.corpses = [];
      this.shots = [];
      this.blasts = [];
      this.p.x = W / 2;
      this.p.y = H - 40;
      if (z) this.p.hp = Math.min(this.p.maxHp, this.p.hp + 2);
      G.fx.reset();
      for (const [type, x, y] of ZONES[z].foes) {
        if (type === "boss") {
          this.boss = wx.spawn(this, "berserker", x, y, "bandit", { hp: 30, maxHp: 30, boss: true });
          this.boss.look = { ...this.boss.look, shirt: "#1a1a1a", hair: "lang", hairColor: "#111" };
          this.boss.weapon = "axe";
        } else wx.spawn(this, type, x, y, "bandit");
      }
      this.howlT = 7000;
      sx.popup(this, z === 2 ? "De Roversbaas wacht op je!" : `Deel ${z + 1} van het woud`, W / 2, 120, "#ffe066");
    },

    onEnemyDown(e) {
      if (e === this.boss) sx.popup(this, "De Roversbaas is verslagen!", e.x, e.y - 50, "#ffe066");
    },

    update(dt) {
      if (this.over) return;
      if (sx.updateWin(this, dt)) return;
      sx.updatePlayer(this, dt);
      sx.updateEnemies(this, dt);
      sx.updateProjectiles(this, dt);
      if (this.over) return;
      // more wolves when you dawdle
      this.howlT -= dt;
      if (this.howlT <= 0 && this.enemies.length < 5) {
        this.howlT = 9000;
        wx.spawn(this, "wolf", G.pick([30, W - 30]), 60 + Math.random() * 200, "bandit");
        sx.popup(this, "Auuuuuu...", W / 2, 90, "#9a9aa0");
      }
      const p = this.p;
      const clear = this.zone < 2 || (this.boss && this.boss.dead);
      if (p.y < 70 && Math.abs(p.x - EXIT.x) < 60) {
        if (!clear) {
          if (!this._warned) sx.popup(this, "Versla eerst de Roversbaas!", W / 2, 120, "#ff8a3a");
          this._warned = true;
        } else if (this.zone < 2) this.enter(this.zone + 1);
        else {
          this.won = 2800;
          sx.popup(this, "Je bent door het vervloekte woud!", W / 2, 120, "#ffe066");
        }
      } else this._warned = false;
    },

    render(ctx, t) {
      drawForest(ctx, t, this.zone);
      sx.renderCombat(ctx, this, t);
      // darkness with the torch light
      const p = this.p;
      const dc = darkLayer();
      const d = dc.getContext("2d");
      d.globalCompositeOperation = "source-over";
      d.clearRect(0, 0, W, H);
      d.fillStyle = "rgba(2,3,6,0.93)";
      d.fillRect(0, 0, W, H);
      d.globalCompositeOperation = "destination-out";
      const flick = LIGHT_R + Math.sin(t * 13) * 5 + Math.sin(t * 7) * 4;
      const g = d.createRadialGradient(p.x, p.y - 20, 10, p.x, p.y - 20, flick);
      g.addColorStop(0, "rgba(0,0,0,1)");
      g.addColorStop(0.6, "rgba(0,0,0,0.85)");
      g.addColorStop(1, "rgba(0,0,0,0)");
      d.fillStyle = g;
      d.beginPath();
      d.arc(p.x, p.y - 20, flick, 0, Math.PI * 2);
      d.fill();
      // the way out glows faintly
      const g2 = d.createRadialGradient(EXIT.x, 40, 4, EXIT.x, 40, 60);
      g2.addColorStop(0, "rgba(0,0,0,0.6)");
      g2.addColorStop(1, "rgba(0,0,0,0)");
      d.fillStyle = g2;
      d.fillRect(EXIT.x - 60, 0, 120, 100);
      ctx.drawImage(dc, 0, 0);
      ctx.fillStyle = "rgba(255,160,60,0.08)";
      ctx.beginPath();
      ctx.arc(p.x, p.y - 20, flick, 0, Math.PI * 2);
      ctx.fill();
      // glowing eyes in the dark
      for (const e of this.enemies) {
        if (Math.hypot(e.x - p.x, e.y - p.y) < LIGHT_R - 10) continue;
        ctx.fillStyle = e.type === "wolf" ? "rgba(255,210,60,0.85)" : "rgba(255,120,60,0.6)";
        const ex = e.x + e.facing * (e.type === "wolf" ? 16 : 3), ey = e.y - (e.type === "wolf" ? 19 : 34);
        ctx.fillRect(ex - 3, ey, 2.5, 2);
        ctx.fillRect(ex + 1.5, ey, 2.5, 2);
      }
      if (this.won) G.drawBanner(ctx, "Het woud doorkruist!", "#ffe066", 200);
      sx.drawHud(ctx, this, `Woud ${this.zone + 1}/3`);
    },

    hud() {
      return `Vervloekte woud · deel ${this.zone + 1}/3`;
    },
  };
})();
