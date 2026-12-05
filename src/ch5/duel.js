(() => {
  const { W, H } = G;
  const sx = G.sx;
  const ARENA = { x: 16, y: 96, w: W - 32, h: 300 };
  const CARS = [
    { x: 120, y: 150, w: 56, h: 28, c: "#5a2a2a", a: 0.2 }, { x: 330, y: 320, w: 56, h: 28, c: "#2a3a5a", a: -0.15 },
    { x: 250, y: 220, w: 30, h: 50, c: "#3a3a3a", a: 0 }, { x: 420, y: 150, w: 56, h: 28, c: "#4a4a2a", a: 0.1 },
    { x: 90, y: 320, w: 56, h: 28, c: "#2a4a3a", a: -0.1 },
  ];
  const WALLS = CARS.map((c) => ({ x: c.x, y: c.y, w: c.w, h: c.h }));

  function drawBridge(ctx, t) {
    const g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, "#0a1018");
    g.addColorStop(1, "#141c26");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);
    // river far below with city light reflections
    for (let i = 0; i < 40; i++) {
      const x = (i * 71 + t * 10) % W, y = i % 2 ? 20 + (i % 5) * 12 : 410 + (i % 4) * 9;
      ctx.fillStyle = `rgba(255,200,120,${0.1 + 0.08 * Math.sin(t * 2 + i)})`;
      ctx.fillRect(x, y, 14, 2);
    }
    // deck
    ctx.fillStyle = "#2e3034";
    ctx.fillRect(0, ARENA.y - 10, W, ARENA.h + 20);
    ctx.fillStyle = "#c8b040";
    for (let x = 0; x < W; x += 50) ctx.fillRect(x, ARENA.y + ARENA.h / 2 - 2, 26, 4);
    ctx.fillStyle = "#e8e4dc";
    ctx.fillRect(0, ARENA.y + 4, W, 2);
    ctx.fillRect(0, ARENA.y + ARENA.h - 6, W, 2);
    // railings and cables
    ctx.fillStyle = "#5a5e66";
    ctx.fillRect(0, ARENA.y - 14, W, 6);
    ctx.fillRect(0, ARENA.y + ARENA.h + 8, W, 6);
    ctx.strokeStyle = "rgba(160,170,180,0.35)";
    ctx.lineWidth = 2;
    for (let x = 30; x < W; x += 60) {
      ctx.beginPath();
      ctx.moveTo(x, ARENA.y - 12);
      ctx.lineTo(x + 30, 0);
      ctx.stroke();
    }
    for (const c of CARS) {
      ctx.save();
      ctx.translate(c.x + c.w / 2, c.y + c.h / 2);
      ctx.rotate(c.a * 0.3);
      ctx.fillStyle = c.c;
      ctx.fillRect(-c.w / 2, -c.h / 2, c.w, c.h);
      ctx.fillStyle = "rgba(20,30,40,0.8)";
      if (c.w > c.h) ctx.fillRect(-c.w / 4, -c.h / 2 + 3, c.w / 2, c.h - 6);
      else ctx.fillRect(-c.w / 2 + 3, -c.h / 4, c.w - 6, c.h / 2);
      ctx.fillStyle = "rgba(255,120,40,0.35)";
      ctx.beginPath();
      ctx.arc(c.w / 3, 0, 5 + Math.sin(t * 9 + c.x) * 2, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  function makeDuel(side) {
    const foeSide = side === "held" ? "schurk" : "held";
    return {
      title: "Level 5 — Duel op de brug (35 jaar)",
      blockHint: true,
      get intro() {
        return side === "held"
          ? "Je bent 35. Een <strong>superschurk</strong> terroriseert de stad en daagt je uit op de <strong>grote brug</strong>.<br>" +
              "Hij schiet paarse energiestralen en duikt op je af met een <strong>vuistslag</strong> (let op het rode <strong>!</strong>: opzij!).<br>" +
              "WASD = lopen, <strong>SPATIE</strong> = vuistslag, <strong>klik / muis vasthouden</strong> = energiestraal. Wrakken houden stralen tegen."
          : "Je bent 35. De stad heeft een <strong>superheld</strong> die steeds je plannen dwarsboomt. Tijd om af te rekenen, op de <strong>grote brug</strong>.<br>" +
              "Hij schiet blauwe energiestralen en duikt op je af met een <strong>vuistslag</strong> (let op het rode <strong>!</strong>: opzij!).<br>" +
              "WASD = lopen, <strong>SPATIE</strong> = vuistslag, <strong>klik / muis vasthouden</strong> = energiestraal. Wrakken houden stralen tegen.";
      },

      drawBackground(ctx, t) {
        drawBridge(ctx, t);
      },

      start(api) {
        this.api = api;
        sx.setup(this, { walls: WALLS, arena: ARENA });
        Object.assign(this, sx.inputs(this));
        this.failMsg = side === "held" ? "De schurk was sterker. De stad is in gevaar." : "De held heeft je verslagen en afgevoerd.";
        // you hit hard here: stronger punches and blasts, more health
        this.p = sx.newPlayer(60, ARENA.y + ARENA.h / 2, side, { hp: 12 });
        this.p.blastDmg = 3;
        this.punchDmg = 6;
        this.meleeRange = 40;
        this.aim = { x: 400, y: 240 };
        this.foe = sx.spawnRival(this, W - 60, ARENA.y + ARENA.h / 2, foeSide, { hp: 24, name: side === "held" ? "De Schurk" : "De Held", vanish: true, rate: 0.62 });
      },

      onEnemyDown(e) {
        if (e !== this.foe) return;
        this.escape = { x: e.x, y: e.y, t: 0 };
        this.won = 3000;
        sx.popup(this, side === "held" ? "De schurk vlucht... dit is niet voorbij!" : "De held vlucht... dit is niet voorbij!", W / 2, 80, "#ffd24a");
      },

      update(dt) {
        if (this.over) return;
        if (this.escape) this.escape.t += dt;
        if (sx.updateWin(this, dt)) return;
        sx.updatePlayer(this, dt);
        sx.updateEnemies(this, dt);
        sx.updateProjectiles(this, dt);
      },

      render(ctx, t) {
        drawBridge(ctx, t);
        sx.renderCombat(ctx, this, t);
        if (this.escape) {
          const k = this.escape.t / 1000;
          ctx.save();
          ctx.globalAlpha = Math.max(0, 1 - k / 2);
          sx.drawSuper(ctx, this.escape.x + k * 60, this.escape.y - k * k * 80, 0.52, foeSide, { t, facing: 1, look: this.foe.look, flying: true, armAngle: -1.4, dizzy: false });
          ctx.restore();
          G.drawBanner(ctx, "Duel gewonnen!", "#6ee07a", 120);
        }
        if (!this.won) sx.drawBossBar(ctx, this.foe.name, this.foe.hp, this.foe.maxHp, sx.blastColor(foeSide));
        sx.drawHud(ctx, this);
      },

      hud() {
        return `Duel · ${this.foe.name} ${Math.max(0, this.foe.hp)}/${this.foe.maxHp}`;
      },
    };
  }

  G.SIDE_LEVELS.held[5] = makeDuel("held");
  G.SIDE_LEVELS.schurk[5] = makeDuel("schurk");
  G.sx.makeBridgeDuel = makeDuel;
})();
