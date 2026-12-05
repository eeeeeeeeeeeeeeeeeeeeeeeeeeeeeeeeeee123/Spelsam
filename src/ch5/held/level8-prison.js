(() => {
  const { W, H } = G;
  const sx = G.sx;
  // two rows of cells with open doors, a long corridor in between
  const WALLS = [];
  for (let i = 0; i < 6; i++) {
    const x = 16 + i * 85;
    WALLS.push({ x, y: 44, w: 10, h: 96 }, { x, y: 340, w: 10, h: 100 });
    WALLS.push({ x: x + 10, y: 130, w: 20, h: 10 }, { x: x + 60, y: 130, w: 25, h: 10 });
    WALLS.push({ x: x + 10, y: 340, w: 20, h: 10 }, { x: x + 60, y: 340, w: 25, h: 10 });
  }
  const CELLS = [];
  for (let i = 0; i < 6; i++) CELLS.push({ x: 16 + i * 85 + 47, y: 90 }, { x: 16 + i * 85 + 47, y: 395 });
  const WAVES = [
    ["brute", "pyro", "inmate", "inmate"],
    ["brute", "brute", "pyro", "pyro", "inmate", "inmate"],
    ["boss", "pyro", "inmate", "inmate"],
  ];
  const ORANGE = { shirt: "#d0601a", pants: "#b04e12" };

  function drawPrison(ctx, t) {
    ctx.fillStyle = "#0a0a0a";
    ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = "#34363a";
    ctx.fillRect(16, 44, W - 32, H - 54);
    ctx.fillStyle = "#2a2c30";
    ctx.fillRect(16, 44, W - 32, 96);
    ctx.fillRect(16, 340, W - 32, 100);
    // corridor floor line
    ctx.fillStyle = "#c8b040";
    ctx.fillRect(16, 238, W - 32, 3);
    // cell beds
    for (const c of CELLS) {
      ctx.fillStyle = "#4a4a50";
      ctx.fillRect(c.x - 14, c.y < 240 ? 54 : 420, 28, 12);
    }
    for (const w of WALLS) {
      ctx.fillStyle = "#5a5e66";
      ctx.fillRect(w.x, w.y, w.w, w.h);
    }
    // bars on the doors (bent open)
    ctx.strokeStyle = "rgba(160,160,170,0.7)";
    ctx.lineWidth = 2;
    for (let i = 0; i < 6; i++) {
      const x = 16 + i * 85;
      for (const y of [135, 345]) {
        ctx.beginPath();
        ctx.moveTo(x + 32, y - 5);
        ctx.quadraticCurveTo(x + 40, y + (y < 240 ? 20 : -20), x + 46, y - 5);
        ctx.stroke();
      }
    }
    // flashing alarm
    ctx.fillStyle = `rgba(255,140,0,${0.06 + 0.06 * Math.sin(t * 7)})`;
    ctx.fillRect(16, 44, W - 32, H - 54);
  }

  G.SIDE_LEVELS.held[8] = {
    blockHint: true,
    title: "Level 8 — Gevangenisopstand (38 jaar)",
    intro:
      "Je bent 38. In de <strong>supergevangenis</strong> zijn alle superschurken tegelijk uitgebroken!<br>" +
      "Pas op voor de <strong>beukers</strong> (rood <strong>!</strong> = ze stormen op je af: opzij!) en de <strong>vuurspuwers</strong>. Hun vuurballen ontploffen.<br>" +
      "Laserogen = <strong>muis vasthouden</strong>, <strong>SPATIE</strong> = vuistslag. Hou 3 golven tegen, met als laatste <strong>De Breker</strong>.",

    drawBackground(ctx, t) {
      drawPrison(ctx, t);
    },

    start(api) {
      this.api = api;
      sx.setup(this, { walls: WALLS });
      Object.assign(this, sx.inputs(this));
      this.failMsg = "De gevangenen hebben je overweldigd. De stad wordt overspoeld met schurken.";
      this.p = sx.newPlayer(40, 240, "held", { hp: 8, laser: true });
      this.aim = { x: 300, y: 240 };
      this.wave = 0;
      this.queue = [];
      this.waveDelay = 1200;
      this.spawnT = 0;
      this.boss = null;
      this.slams = [];
    },

    spawnInmate(kind) {
      const far = CELLS.filter((q) => Math.abs(q.x - this.p.x) > 120);
      const c = G.pick(far.length ? far : CELLS);
      if (kind === "boss") {
        const look = { ...G.randomLook(), ...ORANGE, hair: "kort", hairColor: "#111", skin: "#c8a080", shade: "#a07858" };
        this.boss = sx.spawn(this, "brute", W - 60, 240, {
          hp: 44, maxHp: 44, r: 18, speed: 60, boss: true, look, slamT: 4000,
          draw: (ctx, e, t) => {
            G.drawKid(ctx, e.x, e.y + 6, 0.72, e.look, { adult: true, t, facing: e.facing, pose: e.state === "charge" ? "stand" : "walk", flash: e.flash > 0, angry: true, armAngle: e.state === "wind" || e.slamWind > 0 ? -1.3 : 0.4 });
            if (e.state === "wind" || e.slamWind > 0) {
              ctx.fillStyle = "#ff4040";
              ctx.font = "bold 22px Segoe UI, sans-serif";
              ctx.textAlign = "center";
              ctx.fillText("!", e.x, e.y - 70);
            }
          },
          drawDead: (ctx, e, t) => G.drawKid(ctx, e.x, e.y + 6, 0.72, e.look, { adult: true, t, facing: e.facing, pose: "down", dizzy: true }),
        });
        sx.popup(this, "DE BREKER breekt door de muur!", W / 2, 100, "#ff8a3a");
        G.fx.shake(8, 400);
        return;
      }
      const type = kind === "inmate" ? "thug" : kind;
      const e = sx.spawn(this, type, c.x, c.y);
      e.look = { ...e.look, ...ORANGE };
      if (kind === "inmate") e.fireT = 2000;
    },

    onEnemyDown(e) {
      if (e === this.boss) {
        this.won = 3000;
        sx.popup(this, "De Breker is gebroken. De opstand is voorbij!", W / 2, 110, "#6ee07a");
      }
    },

    update(dt) {
      if (this.over) return;
      if (sx.updateWin(this, dt)) return;
      sx.updatePlayer(this, dt);
      sx.updateEnemies(this, dt);
      sx.updateProjectiles(this, dt);
      if (this.over) return;
      // the Breaker's ground slam: a shockwave ring
      const b = this.boss;
      if (b && !b.dead && b.state === "move") {
        b.slamT -= dt;
        if (b.slamWind > 0) {
          b.slamWind -= dt;
          if (b.slamWind <= 0) {
            this.slams.push({ x: b.x, y: b.y, r: 10, hit: false });
            G.fx.shake(7, 300);
          }
        } else if (b.slamT <= 0) {
          b.slamT = 5200;
          b.slamWind = 700;
        }
      }
      for (const sl of this.slams) {
        sl.r += 260 * (dt / 1000);
        const d = Math.hypot(this.p.x - sl.x, this.p.y - sl.y);
        if (!sl.hit && Math.abs(d - sl.r) < 14) {
          sl.hit = true;
          sx.hurtPlayer(this, 2, "-2 ❤ SCHOKGOLF!", sl);
        }
      }
      this.slams = this.slams.filter((sl) => sl.r < 200);
      if (!this.queue.length && !this.enemies.length) {
        this.waveDelay -= dt;
        if (this.waveDelay <= 0 && this.wave < WAVES.length) {
          this.queue = WAVES[this.wave].slice();
          sx.popup(this, `Golf ${this.wave + 1}/3`, W / 2, 100, "#ff8a3a");
          this.wave++;
          this.waveDelay = 2200;
        }
      }
      this.spawnT -= dt;
      if (this.queue.length && this.spawnT <= 0) {
        this.spawnT = 900;
        this.spawnInmate(this.queue.shift());
      }
    },

    render(ctx, t) {
      drawPrison(ctx, t);
      for (const sl of this.slams) {
        ctx.strokeStyle = `rgba(255,200,120,${1 - sl.r / 200})`;
        ctx.lineWidth = 6;
        ctx.beginPath();
        ctx.ellipse(sl.x, sl.y, sl.r, sl.r * 0.6, 0, 0, Math.PI * 2);
        ctx.stroke();
      }
      sx.renderCombat(ctx, this, t);
      if (this.boss && !this.boss.dead) sx.drawBossBar(ctx, "DE BREKER", this.boss.hp, this.boss.maxHp, "#e06a20");
      if (this.won) G.drawBanner(ctx, "Opstand neergeslagen!", "#6ee07a", 120);
      sx.drawHud(ctx, this, `Golf ${Math.min(this.wave, 3)}/3 · gevangenen ${this.enemies.length + this.queue.length}`);
    },

    hud() {
      return `Gevangenis · golf ${Math.min(this.wave, 3)}/3`;
    },
  };
})();
