(() => {
  const { W, H } = G;
  const sx = G.sx;
  const WALLS = [
    { x: 120, y: 44, w: 16, h: 280 },
    { x: 260, y: 150, w: 16, h: 290 },
    { x: 400, y: 44, w: 16, h: 196 }, { x: 400, y: 240, w: 70, h: 16 },
    { x: 170, y: 380, w: 50, h: 30 }, { x: 310, y: 90, w: 50, h: 30 },
  ];
  const WEAPON = { x: 470, y: 110 };
  const PAD = { x: 50, y: 400 };

  function drawBase(ctx, t, taken) {
    ctx.fillStyle = "#08090a";
    ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = "#2a2e2a";
    ctx.fillRect(16, 44, W - 32, H - 54);
    ctx.fillStyle = "#323630";
    for (let x = 16; x < W - 16; x += 36) for (let y = 44; y < H - 10; y += 36) if (((x + y) / 36) % 2 === 0) ctx.fillRect(x, y, 36, 36);
    // vault floor
    ctx.fillStyle = "#3a3020";
    ctx.fillRect(416, 44, 108, 196);
    for (const w of WALLS) {
      ctx.fillStyle = "#4e544c";
      ctx.fillRect(w.x, w.y, w.w, w.h);
      ctx.fillStyle = "rgba(200,180,40,0.35)";
      for (let k = 0; k < Math.max(w.w, w.h); k += 20) {
        if (w.w > w.h) ctx.fillRect(w.x + k, w.y + w.h - 3, 10, 3);
        else ctx.fillRect(w.x + w.w - 3, w.y + k, 3, 10);
      }
    }
    // your hovercraft
    ctx.fillStyle = "#1a0e20";
    ctx.beginPath();
    ctx.ellipse(PAD.x, PAD.y, 34, 20, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "rgba(200,80,255,0.55)";
    ctx.beginPath();
    ctx.ellipse(PAD.x, PAD.y + 12, 26, 5, 0, 0, Math.PI * 2);
    ctx.fill();
    if (!taken) {
      const k = 0.5 + 0.5 * Math.sin(t * 5);
      const g = ctx.createRadialGradient(WEAPON.x, WEAPON.y, 2, WEAPON.x, WEAPON.y, 30);
      g.addColorStop(0, "#fff");
      g.addColorStop(0.4, `rgba(120,255,140,${0.8 * k + 0.2})`);
      g.addColorStop(1, "rgba(40,120,40,0)");
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(WEAPON.x, WEAPON.y, 30, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#3a3a40";
      ctx.fillRect(WEAPON.x - 16, WEAPON.y + 14, 32, 10);
    }
  }

  G.SIDE_LEVELS.schurk[6] = {
    blockHint: true,
    title: "Level 6 — Het doomsday-wapen (36 jaar)",
    intro:
      "Je bent 36. Diep in een <strong>militaire robotbasis</strong> ligt een <strong>doomsday-kern</strong>: genoeg energie om een hele stad stil te leggen.<br>" +
      "Baan je een weg naar de kluis rechtsboven en <strong>pak de kern</strong>. Daarna gaat het alarm af en kun je alleen nog <strong>vuistslagen</strong> geven (SPATIE), want je handen zijn vol. Je bent ook trager.<br>" +
      "Breng de kern naar je <strong>zweeftoestel</strong> linksonder. Klik = energiestraal.",

    drawBackground(ctx, t) {
      drawBase(ctx, t, false);
    },

    start(api) {
      this.api = api;
      sx.setup(this, { walls: WALLS });
      Object.assign(this, sx.inputs(this));
      this.failMsg = "De robots hebben je verpletterd. De kern blijft in de basis.";
      this.p = sx.newPlayer(PAD.x + 30, PAD.y - 40, "schurk", { hp: 7 });
      this.aim = { x: 200, y: 300 };
      this.taken = false;
      for (const [type, x, y] of [["robot", 200, 120], ["robot", 190, 300], ["robot", 340, 200], ["robot", 340, 380], ["drone", 460, 330], ["robot", 470, 190]]) sx.spawn(this, type, x, y);
      this.alarmT = 0;
    },

    update(dt) {
      if (this.over) return;
      if (sx.updateWin(this, dt)) return;
      const p = this.p;
      if (this.taken) p.blastT = Math.max(p.blastT, 200);
      sx.updatePlayer(this, dt, { speedMul: this.taken ? 0.72 : 1 });
      sx.updateEnemies(this, dt);
      sx.updateProjectiles(this, dt);
      if (this.over) return;
      if (!this.taken && Math.hypot(WEAPON.x - p.x, WEAPON.y - p.y) < 26) {
        this.taken = true;
        this.alarmT = 2000;
        sx.popup(this, "Je hebt de kern! ALARM!", W / 2, 100, "#ff3030");
        G.fx.shake(4, 300);
      }
      if (this.taken) {
        this.alarmT -= dt;
        if (this.alarmT <= 0 && this.enemies.length < 6) {
          this.alarmT = 3800;
          const spots = [[200, 60], [330, 420], [460, 300], [60, 60]];
          const far = spots.filter(([x, y]) => Math.hypot(x - p.x, y - p.y) > 150);
          const [x, y] = G.pick(far.length ? far : spots);
          sx.spawn(this, Math.random() < 0.35 ? "drone" : "robot", x, y);
        }
        if (Math.hypot(PAD.x - p.x, PAD.y - p.y) < 36) {
          this.won = 2800;
          sx.popup(this, "De kern is van jou. De wereld zal sidderen.", W / 2, 120, "#c050ff");
        }
      }
    },

    render(ctx, t) {
      drawBase(ctx, t, this.taken);
      sx.renderCombat(ctx, this, t);
      if (this.taken && !this.won) {
        const p = this.p;
        const g = ctx.createRadialGradient(p.x, p.y - 30, 2, p.x, p.y - 30, 16);
        g.addColorStop(0, "#fff");
        g.addColorStop(1, "rgba(120,255,140,0)");
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(p.x + p.facing * 8, p.y - 28, 16, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = `rgba(255,0,0,${0.06 + 0.05 * Math.sin(t * 9)})`;
        ctx.fillRect(0, 0, W, H);
      }
      if (this.won) G.drawBanner(ctx, "Doomsday-kern gestolen!", "#c050ff", 120);
      sx.drawHud(ctx, this, this.taken ? "Breng de kern naar je zweeftoestel!" : "Pak de doomsday-kern");
    },

    hud() {
      return this.taken ? "Vlucht met de kern" : "Naar de kluis";
    },
  };
})();
