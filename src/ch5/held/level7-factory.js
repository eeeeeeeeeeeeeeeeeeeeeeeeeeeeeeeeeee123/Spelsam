(() => {
  const { W, H } = G;
  const sx = G.sx;
  const WALLS = [
    { x: 16, y: 150, w: 150, h: 16 }, { x: 374, y: 150, w: 150, h: 16 },
    { x: 16, y: 300, w: 150, h: 16 }, { x: 374, y: 300, w: 150, h: 16 },
    { x: 250, y: 200, w: 40, h: 60 },
  ];
  const GENS = [{ x: 60, y: 95 }, { x: 480, y: 95 }, { x: 60, y: 370 }, { x: 480, y: 370 }];
  const GATES = [{ x: 270, y: 60 }, { x: 270, y: 420 }];
  const EXIT = { x: 16, y: 200, w: 14, h: 60 };
  const SELF_DESTRUCT = 16000;

  function drawFactory(ctx, t, exitOpen) {
    ctx.fillStyle = "#0a0a0c";
    ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = "#26282c";
    ctx.fillRect(16, 44, W - 32, H - 54);
    // conveyor belts
    for (const gy of [60, 420]) {
      ctx.fillStyle = "#1a1a1c";
      ctx.fillRect(190, gy - 12, 160, 24);
      ctx.strokeStyle = "#3a3a3e";
      ctx.lineWidth = 2;
      for (let x = 190 + ((t * 40) % 16); x < 350; x += 16) {
        ctx.beginPath();
        ctx.moveTo(x, gy - 12);
        ctx.lineTo(x, gy + 12);
        ctx.stroke();
      }
    }
    // hazard stripes on the floor
    ctx.fillStyle = "rgba(200,160,30,0.15)";
    for (let x = 30; x < W - 30; x += 40) ctx.fillRect(x, 225, 20, 10);
    for (const w of WALLS) {
      ctx.fillStyle = "#4a4e56";
      ctx.fillRect(w.x, w.y, w.w, w.h);
      ctx.fillStyle = "rgba(255,255,255,0.06)";
      ctx.fillRect(w.x, w.y, w.w, 3);
    }
    ctx.fillStyle = exitOpen ? "#2a6a3a" : "#3a1a1a";
    ctx.fillRect(EXIT.x, EXIT.y, EXIT.w, EXIT.h);
  }

  G.SIDE_LEVELS.held[7] = {
    blockHint: true,
    title: "Level 7 — De robotfabriek (37 jaar)",
    intro:
      "Je bent 37. De schurk bouwt een <strong>robotleger</strong> in een fabriek aan de haven. Vandaag gaan je ogen gloeien: je krijgt <strong>LASEROGEN</strong>!<br>" +
      "<strong>Houd de muis ingedrukt</strong> voor een laserstraal (kost energie), <strong>SPATIE</strong> = vuistslag.<br>" +
      "Vernietig de <strong>4 generatoren</strong>. Daarna start de zelfvernietiging: ren naar de <strong>uitgang links</strong> voor alles ontploft!",

    drawBackground(ctx, t) {
      drawFactory(ctx, t, false);
    },

    start(api) {
      this.api = api;
      sx.setup(this, { walls: WALLS });
      Object.assign(this, sx.inputs(this));
      this.failMsg = "De robots hebben je overmeesterd.";
      this.p = sx.newPlayer(W / 2, 290, "held", { hp: 8, laser: true });
      this.aim = { x: W / 2, y: 120 };
      this.gens = GENS.map((g) =>
        sx.spawn(this, "custom", g.x, g.y, {
          hp: 14, maxHp: 14, r: 20, robot: true, gen: true,
          draw: (ctx, e, t) => {
            ctx.fillStyle = e.flash > 0 ? "#fff" : "#3a4a5a";
            ctx.fillRect(e.x - 18, e.y - 30, 36, 40);
            const k = 0.5 + 0.5 * Math.sin(t * 6 + e.x);
            ctx.fillStyle = `rgba(90,200,255,${0.4 + 0.5 * k})`;
            ctx.fillRect(e.x - 10, e.y - 24, 20, 26);
            ctx.strokeStyle = `rgba(150,230,255,${0.6 * k})`;
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.moveTo(e.x - 8, e.y - 18);
            ctx.lineTo(e.x + 2, e.y - 8);
            ctx.lineTo(e.x - 4, e.y - 2);
            ctx.lineTo(e.x + 8, e.y + 4);
            ctx.stroke();
          },
          drawDead: (ctx, e, t) => {
            ctx.fillStyle = "#1a1a1c";
            ctx.fillRect(e.x - 18, e.y - 12, 36, 22);
            ctx.fillStyle = `rgba(255,${120 + Math.random() * 80},30,0.7)`;
            ctx.beginPath();
            ctx.arc(e.x + (Math.random() - 0.5) * 8, e.y - 14, 7 + Math.random() * 5, 0, Math.PI * 2);
            ctx.fill();
          },
        }),
      );
      this.spawnT = 2500;
      this.countdown = 0;
      this.gensLeft = 4;
    },

    onEnemyDown(e) {
      if (!e.gen) return;
      this.gensLeft--;
      G.fx.shake(6, 300);
      this.booms.push({ x: e.x, y: e.y - 10, r: 40, life: 500 });
      if (this.gensLeft > 0) sx.popup(this, `Generator kapot! Nog ${this.gensLeft}`, e.x, e.y - 40, "#6ee07a");
      else {
        this.countdown = SELF_DESTRUCT;
        sx.popup(this, "ZELFVERNIETIGING! Naar de uitgang!", W / 2, 110, "#ff3030");
      }
    },

    update(dt) {
      if (this.over) return;
      if (sx.updateWin(this, dt)) return;
      sx.updatePlayer(this, dt);
      sx.updateEnemies(this, dt);
      sx.updateProjectiles(this, dt);
      if (this.over) return;
      // at most 2 robots + 1 drone, or 3 robots and no drone, at the same time
      const walkers = this.enemies.filter((e) => !e.gen && !e.flyer).length;
      const drones = this.enemies.filter((e) => !e.gen && e.flyer).length;
      const options = [];
      if ((walkers + 1 <= 2 && drones <= 1) || (walkers + 1 <= 3 && drones === 0)) options.push("robot");
      if (walkers <= 2 && drones === 0) options.push("drone");
      this.spawnT -= dt;
      if (this.spawnT <= 0 && options.length) {
        this.spawnT = this.countdown ? 2600 : 3500;
        const g = G.pick(GATES);
        const type = options.includes("drone") && (options.length === 1 || Math.random() < 0.3) ? "drone" : "robot";
        sx.spawn(this, type, g.x + (Math.random() - 0.5) * 60, g.y);
      }
      if (this.countdown) {
        this.countdown -= dt;
        if (Math.random() < dt / 300) {
          this.booms.push({ x: 40 + Math.random() * (W - 80), y: 60 + Math.random() * (H - 100), r: 20 + Math.random() * 20, life: 400 });
          G.fx.shake(2, 120);
        }
        const p = this.p;
        if (p.x < EXIT.x + 30 && p.y > EXIT.y && p.y < EXIT.y + EXIT.h) {
          this.won = 2800;
          sx.popup(this, "Net op tijd! De fabriek vliegt de lucht in.", W / 2, 120, "#6ee07a");
          this.booms.push({ x: W / 2, y: H / 2, r: 200, life: 800 });
          G.fx.shake(10, 700);
        } else if (this.countdown <= 0) {
          this.over = true;
          this.api.fail("Je zat nog binnen toen de fabriek ontplofte.");
        }
      }
    },

    render(ctx, t) {
      drawFactory(ctx, t, this.countdown > 0);
      sx.renderCombat(ctx, this, t);
      if (this.countdown > 0 && Math.floor(t * 4) % 2) {
        ctx.fillStyle = "rgba(255,0,0,0.12)";
        ctx.fillRect(0, 0, W, H);
      }
      if (this.won) G.drawBanner(ctx, "Robotfabriek vernietigd!", "#6ee07a", 120);
      sx.drawHud(ctx, this, this.countdown > 0 ? `ZELFVERNIETIGING ${Math.max(0, Math.ceil(this.countdown / 1000))}s` : `Generatoren ${4 - this.gensLeft}/4`);
    },

    hud() {
      return this.countdown > 0 ? "Naar de uitgang!" : `Generatoren ${4 - this.gensLeft}/4`;
    },
  };
})();
