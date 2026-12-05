(() => {
  const { W, H } = G;
  const sx = G.sx;
  const DOOR = { x: W - 26, y: 205, w: 12, h: 70 };
  const ROOMS = [
    { name: "TESTKAMER", walls: [{ x: 150, y: 120, w: 90, h: 20 }, { x: 300, y: 320, w: 90, h: 20 }, { x: 330, y: 150, w: 20, h: 80 }], spawn: [["guard", 420, 100], ["guard", 440, 380], ["guard", 300, 250], ["guard", 200, 400]] },
    { name: "SERVERRUIMTE", walls: [{ x: 120, y: 80, w: 24, h: 120 }, { x: 120, y: 290, w: 24, h: 120 }, { x: 300, y: 80, w: 24, h: 120 }, { x: 300, y: 290, w: 24, h: 120 }], spawn: [["guard", 220, 100], ["guard", 230, 380], ["robot", 420, 160], ["robot", 420, 330], ["guard", 470, 240]] },
    { name: "GARAGE", walls: [{ x: 180, y: 110, w: 70, h: 34 }, { x: 180, y: 320, w: 70, h: 34 }, { x: 360, y: 210, w: 70, h: 34 }], spawn: [["robot", 330, 120], ["robot", 330, 360], ["drone", 450, 200], ["drone", 450, 300], ["guard", 470, 110], ["guard", 470, 380]] },
  ];

  function drawLab(ctx, room, open, t) {
    ctx.fillStyle = "#0e1012";
    ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = room === 2 ? "#2a2a2c" : "#2c3236";
    ctx.fillRect(16, 44, W - 32, H - 54);
    ctx.strokeStyle = "rgba(255,255,255,0.04)";
    ctx.lineWidth = 1;
    for (let x = 16; x < W; x += 32) {
      ctx.beginPath();
      ctx.moveTo(x, 44);
      ctx.lineTo(x, H - 10);
      ctx.stroke();
    }
    for (let y = 44; y < H; y += 32) {
      ctx.beginPath();
      ctx.moveTo(16, y);
      ctx.lineTo(W - 16, y);
      ctx.stroke();
    }
    for (const w of ROOMS[room].walls) {
      ctx.fillStyle = room === 1 ? "#1a1c20" : "#4a5058";
      ctx.fillRect(w.x, w.y, w.w, w.h);
      if (room === 1)
        for (let y = w.y + 6; y < w.y + w.h - 4; y += 8) {
          ctx.fillStyle = Math.sin(t * 7 + y) > 0 ? "#30d060" : "#1a5a2a";
          ctx.fillRect(w.x + 5, y, 3, 2);
          ctx.fillStyle = Math.cos(t * 5 + y) > 0 ? "#e0a020" : "#3a2a10";
          ctx.fillRect(w.x + 14, y, 3, 2);
        }
      else {
        ctx.fillStyle = "rgba(255,255,255,0.06)";
        ctx.fillRect(w.x, w.y, w.w, 3);
      }
    }
    // red alarm lights
    const a = 0.12 + 0.12 * Math.sin(t * 8);
    ctx.fillStyle = `rgba(255,30,30,${a})`;
    ctx.fillRect(16, 44, W - 32, H - 54);
    ctx.fillStyle = open ? "#2a6a3a" : "#6a1a1a";
    ctx.fillRect(DOOR.x, DOOR.y, DOOR.w, DOOR.h);
    ctx.fillStyle = "#e8e4dc";
    ctx.font = "bold 10px Segoe UI, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(ROOMS[room].name, W / 2, 40);
  }

  G.SIDE_LEVELS.schurk[2] = {
    blockHint: true,
    title: "Level 2 — Uitbreken uit het lab (32 jaar)",
    intro:
      "Je bent 32. Het lab wil je opsluiten om je krachten te onderzoeken. Daar heb je geen zin in.<br>" +
      "WASD = lopen, <strong>SPATIE</strong> = vuistslag (smijt bewakers tegen de muur: dat doet extra pijn), <strong>klik / muis vasthouden</strong> = paarse energiestraal.<br>" +
      "Vecht je door <strong>3 ruimtes</strong>. Als een ruimte leeg is, gaat de deur rechts open.",

    drawBackground(ctx, t) {
      drawLab(ctx, 0, false, t);
    },

    start(api) {
      this.api = api;
      sx.setup(this, {});
      Object.assign(this, sx.inputs(this));
      this.failMsg = "De beveiliging heeft je neergehaald. Je wordt wakker in een cel...";
      this.p = sx.newPlayer(50, H / 2, "schurk", { hp: 6 });
      this.aim = { x: 300, y: H / 2 };
      this.enter(0);
    },

    enter(i) {
      this.room = i;
      this.walls = ROOMS[i].walls;
      this.enemies = [];
      this.corpses = [];
      this.shots = [];
      this.blasts = [];
      this.open = false;
      this.p.x = 50;
      this.p.y = H / 2;
      if (i) {
        this.p.hp = Math.min(this.p.maxHp, this.p.hp + 2);
        sx.popup(this, `${ROOMS[i].name} · +2 ❤`, W / 2, 80, "#6ee07a");
      }
      for (const [type, x, y] of ROOMS[i].spawn) sx.spawn(this, type, x, y);
      G.fx.reset();
    },

    update(dt) {
      if (this.over) return;
      if (sx.updateWin(this, dt)) return;
      sx.updatePlayer(this, dt);
      sx.updateEnemies(this, dt);
      sx.updateProjectiles(this, dt);
      if (this.over) return;
      if (!this.open && !this.enemies.length) {
        this.open = true;
        sx.popup(this, this.room === 2 ? "Naar de vrijheid! ▶" : "De deur is open ▶", W / 2, 110, "#6ee07a");
      }
      const p = this.p;
      if (this.open && p.x > DOOR.x - 16 && p.y > DOOR.y && p.y < DOOR.y + DOOR.h) {
        if (this.room === 2) {
          this.won = 2600;
          sx.popup(this, "Je bent ontsnapt. De wereld gaat van je horen.", W / 2, 120, "#c050ff");
        } else this.enter(this.room + 1);
      }
    },

    render(ctx, t) {
      drawLab(ctx, this.room, this.open, t);
      sx.renderCombat(ctx, this, t);
      if (this.won) G.drawBanner(ctx, "Ontsnapt uit het lab!", "#c050ff", 120);
      sx.drawHud(ctx, this, `Ruimte ${this.room + 1}/3 · vijanden ${this.enemies.length}`);
    },

    hud() {
      return `Lab · ruimte ${this.room + 1}/3`;
    },
  };
})();
