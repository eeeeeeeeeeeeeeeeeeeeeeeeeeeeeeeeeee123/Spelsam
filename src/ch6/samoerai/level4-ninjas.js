(() => {
  const { W, H } = G;
  const sx = G.sx, wx = G.wx;
  const LORD = { x: W / 2, y: 250 };
  const WALLS = [
    { x: 16, y: 150, w: 170, h: 10 }, { x: 354, y: 150, w: 170, h: 10 },
    { x: 16, y: 340, w: 170, h: 10 }, { x: 354, y: 340, w: 170, h: 10 },
    { x: 180, y: 150, w: 10, h: 60 }, { x: 350, y: 150, w: 10, h: 60 },
    { x: 180, y: 290, w: 10, h: 60 }, { x: 350, y: 290, w: 10, h: 60 },
  ];
  const LANTERNS = [[100, 100], [440, 100], [100, 400], [440, 400], [270, 250]];
  const WAVES = [5, 7, 8];
  const SPAWNS = [[40, 70], [500, 70], [40, 420], [500, 420], [270, 60], [270, 430]];

  let dark = null;
  function drawHall(ctx, t) {
    ctx.fillStyle = "#1a140e";
    ctx.fillRect(0, 0, W, H);
    // tatami floor
    ctx.fillStyle = "#6a5a34";
    ctx.fillRect(16, 44, W - 32, H - 54);
    ctx.strokeStyle = "#4a3a20";
    ctx.lineWidth = 2;
    for (let x = 16; x < W; x += 64)
      for (let y = 44; y < H; y += 32) ctx.strokeRect(x + ((y / 32) % 2) * 32, y, 64, 32);
    for (const w of WALLS) {
      ctx.fillStyle = "#e8e0c8";
      ctx.fillRect(w.x, w.y, w.w, w.h);
      ctx.strokeStyle = "#3a2a1a";
      ctx.lineWidth = 1;
      ctx.strokeRect(w.x, w.y, w.w, w.h);
    }
    for (const [x, y] of LANTERNS) {
      ctx.fillStyle = "#c83020";
      ctx.beginPath();
      ctx.ellipse(x, y, 7, 10, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  G.WARRIOR_LEVELS.samoerai[4] = {
    title: "Level 4 — Ninja's in het kasteel (44 jaar)",
    intro:
      "Je bent 44 en lijfwacht van je <strong>heer</strong>. Midden in de nacht sluipen <strong>ninja's</strong> het kasteel binnen om hem te vermoorden!<br>" +
      "Bescherm je heer in het midden. Ninja's gooien <strong>shuriken</strong> en duiken uit de <strong>schaduw</strong> op. Als laatste komt hun <strong>meester</strong>.<br>" +
      wx.controls("samoerai"),

    drawBackground(ctx, t) {
      drawHall(ctx, t);
    },

    start(api) {
      this.api = api;
      wx.setupTop(this, { kind: "samoerai", walls: WALLS, x: W / 2, y: 300, hp: 7 });
      this.failMsg = "De ninja's hebben je uitgeschakeld.";
      this.decoys = true;
      this.lord = sx.spawn(this, "custom", LORD.x, LORD.y, {
        ally: true, hp: 24, maxHp: 24, r: 14, human: true, vanish: false, lordLook: { ...wx.foeLook("samoerai"), shirt: "#e8d8a0", pants: "#4a3a6a", hairColor: "#888" },
        draw: (ctx, e, t) => wx.drawWarrior(ctx, e.x, e.y, 0.5, "samoerai", { look: e.lordLook, facing: 1, pose: "sit", t, flash: e.flash > 0, weapon: null, noHelmet: true, armAngle: 0.5 }),
        drawDead: (ctx, e, t) => G.drawKid(ctx, e.x, e.y, 0.5, e.lordLook, { adult: true, t, pose: "down" }),
      });
      this.wave = 0;
      this.toSpawn = 0;
      this.spawnT = 1500;
      this.waveDelay = 1500;
      this.master = null;
    },

    onEnemyDown(e) {
      if (e === this.lord) {
        this.over = true;
        this.api.fail("De ninja's hebben je heer vermoord. Je hebt gefaald.");
      } else if (e === this.master) {
        this.won = 3000;
        sx.popup(this, "De ninjameester is verslagen. Je heer leeft!", W / 2, 120, "#ffe066");
      }
    },

    spawnNinja(boss) {
      const [x, y] = G.pick(SPAWNS);
      const e = wx.spawn(this, "ninja", x, y, "samoerai", boss ? { hp: 24, maxHp: 24, boss: true } : {});
      e.look = { ...wx.foeLook("samoerai"), shirt: "#141418", pants: "#141418", hair: "kort", hairColor: "#111" };
      e.helmet = false;
      e.shield = null;
      G.fx.sparks(x, y - 20, 8, "#444");
      if (boss) {
        this.master = e;
        e.r = 13;
        sx.popup(this, "De ninjameester!", W / 2, 110, "#ff8a3a");
      }
    },

    update(dt) {
      if (this.over) return;
      if (sx.updateWin(this, dt)) return;
      sx.updatePlayer(this, dt);
      sx.updateEnemies(this, dt);
      sx.updateProjectiles(this, dt);
      if (this.over) return;
      // the master vanishes in smoke now and then
      const m = this.master;
      if (m && !m.dead) {
        m.blinkT = (m.blinkT || 3000) - dt;
        if (m.blinkT <= 0) {
          m.blinkT = 3200;
          G.fx.sparks(m.x, m.y - 20, 12, "#555");
          const [x, y] = G.pick(SPAWNS);
          m.x = x;
          m.y = y;
        }
      }
      const foes = this.enemies.filter((e) => !e.ally).length;
      if (!this.toSpawn && !foes && !this.master) {
        this.waveDelay -= dt;
        if (this.waveDelay <= 0) {
          if (this.wave >= WAVES.length) {
            this.spawnNinja(true);
            this.spawnNinja(false);
            this.spawnNinja(false);
          } else {
            this.toSpawn = WAVES[this.wave];
            sx.popup(this, `Golf ${this.wave + 1}/3`, W / 2, 110, "#ff8a3a");
          }
          this.wave++;
          this.waveDelay = 2000;
        }
      }
      this.spawnT -= dt;
      if (this.toSpawn && this.spawnT <= 0) {
        this.spawnT = 1100;
        this.toSpawn--;
        this.spawnNinja(false);
      }
    },

    render(ctx, t) {
      drawHall(ctx, t);
      sx.renderCombat(ctx, this, t);
      // darkness with lantern light
      if (!dark) {
        dark = document.createElement("canvas");
        dark.width = W;
        dark.height = H;
      }
      const d = dark.getContext("2d");
      d.globalCompositeOperation = "source-over";
      d.clearRect(0, 0, W, H);
      d.fillStyle = "rgba(4,4,10,0.78)";
      d.fillRect(0, 0, W, H);
      d.globalCompositeOperation = "destination-out";
      const lights = [...LANTERNS.map(([x, y]) => [x, y, 95]), [this.p.x, this.p.y - 20, 90]];
      for (const [x, y, r] of lights) {
        const g = d.createRadialGradient(x, y, 5, x, y, r + Math.sin(t * 9 + x) * 3);
        g.addColorStop(0, "rgba(0,0,0,0.95)");
        g.addColorStop(1, "rgba(0,0,0,0)");
        d.fillStyle = g;
        d.beginPath();
        d.arc(x, y, r + 4, 0, Math.PI * 2);
        d.fill();
      }
      ctx.drawImage(dark, 0, 0);
      sx.drawBossBar(ctx, this.master && !this.master.dead ? "NINJAMEESTER" : "JE HEER", this.master && !this.master.dead ? this.master.hp : this.lord.hp, this.master && !this.master.dead ? this.master.maxHp : this.lord.maxHp, this.master && !this.master.dead ? "#6a6a7a" : "#e0c040");
      if (this.won) G.drawBanner(ctx, "Je heer is gered!", "#ffe066", 200);
      sx.drawHud(ctx, this, `Golf ${Math.min(this.wave, 3)}/3`);
    },

    hud() {
      return `Ninja's · golf ${Math.min(this.wave, 3)}/3 · heer ${Math.max(0, this.lord.hp)}`;
    },
  };
})();
