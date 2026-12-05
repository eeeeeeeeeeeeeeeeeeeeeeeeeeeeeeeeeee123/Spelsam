(() => {
  const { W, H } = G;
  const sx = G.sx;
  const WALLS = [
    { x: 150, y: 110, w: 26, h: 50 }, { x: 150, y: 320, w: 26, h: 50 },
    { x: 300, y: 210, w: 26, h: 50 },
  ];
  const SPAWNERS = [{ x: 480, y: 110 }, { x: 490, y: 240 }, { x: 480, y: 370 }];
  const CLONE_CD = 1500;
  const MAX_CLONES = 6;
  const MAX_FOES = 10;

  function drawField(ctx, t) {
    ctx.fillStyle = "#07080a";
    ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = "#222428";
    ctx.fillRect(16, 44, W - 32, H - 54);
    // scorched battlefield
    ctx.fillStyle = "#1a1b1e";
    for (let i = 0; i < 24; i++) {
      ctx.beginPath();
      ctx.ellipse(30 + ((i * 131) % 480), 60 + ((i * 83) % 370), 22, 12, i, 0, Math.PI * 2);
      ctx.fill();
    }
    // your clone pods on the left
    for (let i = 0; i < 3; i++) {
      const y = 140 + i * 100;
      ctx.fillStyle = "#2a1a30";
      ctx.fillRect(22, y - 22, 26, 44);
      ctx.fillStyle = `rgba(200,80,255,${0.3 + 0.2 * Math.sin(t * 3 + i)})`;
      ctx.fillRect(26, y - 18, 18, 36);
    }
    for (const w of WALLS) {
      ctx.fillStyle = "#4a4c50";
      ctx.fillRect(w.x, w.y, w.w, w.h);
    }
  }

  G.SIDE_LEVELS.schurk[8] = {
    blockHint: true,
    title: "Level 8 — Het kloonleger (38 jaar)",
    intro:
      "Je bent 38. Met de doomsday-kern heb je een <strong>kloonmachine</strong> gebouwd. Tijd voor een eigen leger!<br>" +
      "<strong>SPATIE</strong> = maak een <strong>kloon</strong> van jezelf (max 6). Je klonen vechten zelf tegen de robots en trekken hun vuur. Klik = energiestraal.<br>" +
      "Vernietig de <strong>3 robotfabrieken</strong> rechts, die steeds nieuwe robots uitspugen.",

    drawBackground(ctx, t) {
      drawField(ctx, t);
    },

    start(api) {
      this.api = api;
      sx.setup(this, { walls: WALLS });
      const inp = sx.inputs(this);
      this.onPointer = inp.onPointer;
      this.onPointerMove = inp.onPointerMove;
      this.decoys = true;
      this.failMsg = "De robots hebben jou en je klonen vernietigd.";
      this.p = sx.newPlayer(80, H / 2, "schurk", { hp: 7 });
      this.aim = { x: 400, y: H / 2 };
      this.cloneT = 0;
      this.spawners = SPAWNERS.map((s, i) =>
        sx.spawn(this, "custom", s.x, s.y, {
          hp: 46, maxHp: 46, r: 22, robot: true, spawner: true, spawnT: 2000 + i * 900,
          update: (L, e, dt) => {
            e.spawnT -= dt;
            const foes = L.enemies.filter((q) => !q.ally && !q.spawner).length;
            if (e.spawnT <= 0 && foes < MAX_FOES) {
              e.spawnT = 3600;
              sx.spawn(L, Math.random() < 0.3 ? "drone" : "robot", e.x - 30, e.y + (Math.random() - 0.5) * 30);
            }
          },
          draw: (ctx, e, t) => {
            ctx.fillStyle = e.flash > 0 ? "#fff" : "#3a3e46";
            ctx.fillRect(e.x - 24, e.y - 44, 48, 52);
            ctx.fillStyle = "#1a1a1c";
            ctx.fillRect(e.x - 26, e.y - 10, 14, 18);
            ctx.fillStyle = `rgba(255,${80 + 60 * Math.sin(t * 6)},30,0.8)`;
            ctx.fillRect(e.x - 10, e.y - 36, 20, 8);
            ctx.fillStyle = "#e0b020";
            ctx.fillRect(e.x - 24, e.y - 18, 48, 3);
          },
          drawDead: (ctx, e) => {
            ctx.fillStyle = "#1a1a1c";
            ctx.fillRect(e.x - 24, e.y - 16, 48, 24);
            ctx.fillStyle = `rgba(255,${120 + Math.random() * 80},30,0.6)`;
            ctx.beginPath();
            ctx.arc(e.x + (Math.random() - 0.5) * 10, e.y - 18, 9 + Math.random() * 5, 0, Math.PI * 2);
            ctx.fill();
          },
        }),
      );
      this.left = 3;
    },

    onAction() {
      if (this.over || this.won || this.cloneT > 0) return;
      const clones = this.enemies.filter((q) => q.ally).length;
      if (clones >= MAX_CLONES) {
        sx.popup(this, "Maximaal 6 klonen!", this.p.x, this.p.y - 50, "#ffd24a");
        return;
      }
      this.cloneT = CLONE_CD;
      const p = this.p;
      const c = sx.spawn(this, "clone", p.x + (Math.random() - 0.5) * 30, p.y + (Math.random() - 0.5) * 30);
      c.look = { ...sx.villainLook() };
      G.fx.sparks(c.x, c.y - 20, 10, "#c050ff");
    },

    onEnemyDown(e) {
      if (!e.spawner) return;
      this.left--;
      G.fx.shake(7, 300);
      this.booms.push({ x: e.x, y: e.y - 20, r: 46, life: 500 });
      if (this.left > 0) sx.popup(this, `Fabriek kapot! Nog ${this.left}`, e.x - 40, e.y - 50, "#c050ff");
      else {
        this.won = 3000;
        sx.popup(this, "Je kloonleger heeft gewonnen!", W / 2, 110, "#c050ff");
      }
    },

    update(dt) {
      if (this.over) return;
      if (sx.updateWin(this, dt)) return;
      this.cloneT = Math.max(0, this.cloneT - dt);
      sx.updatePlayer(this, dt);
      sx.updateEnemies(this, dt);
      sx.updateProjectiles(this, dt);
    },

    render(ctx, t) {
      drawField(ctx, t);
      sx.renderCombat(ctx, this, t);
      if (this.won) G.drawBanner(ctx, "Robotfabrieken vernietigd!", "#c050ff", 120);
      const clones = this.enemies.filter((q) => q.ally).length;
      sx.drawHud(ctx, this, `Klonen ${clones}/${MAX_CLONES} · fabrieken ${3 - this.left}/3`);
      ctx.fillStyle = "rgba(0,0,0,0.6)";
      ctx.fillRect(12, 38, 110, 5);
      ctx.fillStyle = "#e0a0ff";
      ctx.fillRect(12, 38, 110 * (1 - this.cloneT / CLONE_CD), 5);
    },

    hud() {
      return `Kloonleger · fabrieken ${3 - this.left}/3`;
    },
  };
})();
