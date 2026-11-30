(() => {
  const { W, H } = G;
  const sx = G.sx;
  const TIME = 75000;
  const SEQ = 5;
  const PENALTY = 3000;
  const BLOCKS = [];
  for (let gx = 0; gx < 4; gx++) for (let gy = 0; gy < 3; gy++) BLOCKS.push({ x: 40 + gx * 125, y: 70 + gy * 125, w: 85, h: 85, h3: 20 + ((gx * 7 + gy * 3) % 5) * 10 });
  const BOMBS = [{ x: 145, y: 177 }, { x: 395, y: 115 }, { x: 270, y: 302 }, { x: 520, y: 302 }, { x: 20, y: 52 }].map((b, i) => ({ x: [145, 395, 270, 455, 82][i], y: [177, 115, 302, 425, 425][i] }));
  const ARROWS = { up: "▲", down: "▼", left: "◀", right: "▶" };
  const DIRS = ["up", "down", "left", "right"];

  function drawCity(ctx, t) {
    ctx.fillStyle = "#121416";
    ctx.fillRect(0, 0, W, H);
    // streets
    ctx.fillStyle = "#24262a";
    ctx.fillRect(16, 44, W - 32, H - 54);
    ctx.fillStyle = "rgba(220,200,80,0.35)";
    for (let y = 165; y < H; y += 125) for (let x = 20; x < W - 20; x += 30) ctx.fillRect(x, y, 14, 2);
    for (let x = 145; x < W; x += 125) for (let y = 48; y < H - 10; y += 30) ctx.fillRect(x, y, 2, 14);
    // rooftops seen from above
    for (const b of BLOCKS) {
      ctx.fillStyle = "rgba(0,0,0,0.35)";
      ctx.fillRect(b.x + 8, b.y + 8, b.w, b.h);
      ctx.fillStyle = "#3a3c42";
      ctx.fillRect(b.x, b.y, b.w, b.h);
      ctx.fillStyle = "#44474e";
      ctx.fillRect(b.x + 4, b.y + 4, b.w - 8, b.h - 8);
      ctx.fillStyle = "#2a2c30";
      ctx.fillRect(b.x + 12, b.y + 14, 18, 12);
      ctx.fillRect(b.x + b.w - 30, b.y + b.h - 26, 16, 14);
    }
  }

  G.SIDE_LEVELS.held[9] = {
    title: "Level 9 — De gegijzelde stad (39 jaar)",
    intro:
      "Je bent 39. De schurk heeft <strong>5 bommen</strong> in de stad verstopt. Ze gaan over <strong>75 seconden</strong> allemaal tegelijk af!<br>" +
      "Vlieg over de daken (<strong>WASD</strong>) naar elke bom. Druk daar op <strong>SPATIE</strong> en toets de <strong>pijltjescode</strong> in die verschijnt. Een fout kost 3 seconden.<br>" +
      "Handlangers bewaken de bommen: laserogen = <strong>muis vasthouden</strong>. Als je geraakt wordt tijdens het ontmantelen, moet je opnieuw beginnen.",

    drawBackground(ctx, t) {
      drawCity(ctx, t);
    },

    start(api) {
      this.api = api;
      sx.setup(this, {});
      const inp = sx.inputs(this);
      this.onPointer = inp.onPointer;
      this.onPointerMove = inp.onPointerMove;
      this.failMsg = "De handlangers van de schurk hebben je uitgeschakeld.";
      this.p = sx.newPlayer(W / 2, 240, "held", { hp: 7, laser: true });
      this.aim = { x: W / 2, y: 120 };
      this.time = TIME;
      this.bombs = BOMBS.map((b) => ({ ...b, done: false }));
      this.defuse = null;
      for (const b of this.bombs) {
        sx.spawn(this, "thug", b.x + 30, b.y - 20);
        sx.spawn(this, "thug", b.x - 30, b.y + 24);
      }
      this.reinforceT = 15000;
      this.droneT = 6000;
    },

    onAction() {
      if (this.over || this.won) return;
      if (this.defuse) return;
      const p = this.p;
      const b = this.bombs.find((q) => !q.done && Math.hypot(q.x - p.x, q.y - p.y) < 30);
      if (b) {
        this.defuse = { bomb: b, seq: Array.from({ length: SEQ }, () => G.pick(DIRS)), at: 0 };
        return;
      }
      sx.punch(this);
    },

    onDirection(dx, dy, repeat) {
      if (!this.defuse || repeat) return;
      const dir = dx > 0 ? "right" : dx < 0 ? "left" : dy > 0 ? "down" : "up";
      const df = this.defuse;
      if (dir === df.seq[df.at]) {
        df.at++;
        if (df.at >= SEQ) {
          df.bomb.done = true;
          this.defuse = null;
          const left = this.bombs.filter((q) => !q.done).length;
          sx.popup(this, left ? `Bom onschadelijk! Nog ${left}` : "Alle bommen onschadelijk!", df.bomb.x, df.bomb.y - 40, "#6ee07a");
          if (!left) {
            this.won = 3000;
          }
        }
      } else {
        df.at = 0;
        df.seq = Array.from({ length: SEQ }, () => G.pick(DIRS));
        this.time -= PENALTY;
        sx.popup(this, "FOUT! -3 s", df.bomb.x, df.bomb.y - 40, "#ff4040");
        G.fx.shake(3, 150);
      }
    },

    update(dt) {
      if (this.over) return;
      if (sx.updateWin(this, dt)) return;
      const hpBefore = this.p.hp;
      // flying: no walls, frozen while defusing
      sx.updatePlayer(this, dt, { speedMul: this.defuse ? 0 : 1, flying: true });
      sx.updateEnemies(this, dt);
      sx.updateProjectiles(this, dt);
      if (this.over) return;
      if (this.defuse && this.p.hp < hpBefore) {
        this.defuse = null;
        sx.popup(this, "Geraakt! Opnieuw beginnen.", this.p.x, this.p.y - 60, "#ff8a3a");
      }
      this.time -= dt;
      if (this.time <= 0) {
        this.over = true;
        G.fx.shake(14, 1200);
        this.api.fail("De bommen zijn afgegaan. De stad staat in brand...");
        return;
      }
      // more henchmen keep arriving
      this.reinforceT -= dt;
      if (this.reinforceT <= 0 && this.enemies.length < 6) {
        this.reinforceT = 12000;
        const b = G.pick(this.bombs.filter((q) => !q.done).length ? this.bombs.filter((q) => !q.done) : this.bombs);
        sx.spawn(this, "thug", b.x + 40, b.y + 30);
      }
      this.droneT -= dt;
      if (this.droneT <= 0 && this.enemies.filter((e) => e.flyer).length < 3) {
        this.droneT = 9000;
        sx.spawn(this, "drone", G.pick([30, W - 30]), 60);
      }
    },

    render(ctx, t) {
      drawCity(ctx, t);
      for (const b of this.bombs) {
        ctx.fillStyle = b.done ? "#2a3a2a" : "#3a2a1a";
        ctx.fillRect(b.x - 10, b.y - 8, 20, 16);
        ctx.fillStyle = b.done ? "#6ee07a" : Math.floor(t * 4) % 2 ? "#ff2020" : "#601010";
        ctx.beginPath();
        ctx.arc(b.x, b.y - 12, 3, 0, Math.PI * 2);
        ctx.fill();
        if (!b.done) {
          ctx.strokeStyle = `rgba(255,40,40,${0.3 + 0.2 * Math.sin(t * 6)})`;
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.arc(b.x, b.y, 30, 0, Math.PI * 2);
          ctx.stroke();
        }
      }
      sx.renderCombat(ctx, this, t);
      if (this.defuse) {
        const df = this.defuse;
        ctx.fillStyle = "rgba(0,0,0,0.75)";
        ctx.fillRect(W / 2 - 110, H - 80, 220, 54);
        ctx.font = "bold 24px Segoe UI, sans-serif";
        ctx.textAlign = "center";
        df.seq.forEach((d, i) => {
          ctx.fillStyle = i < df.at ? "#6ee07a" : i === df.at ? "#ffe080" : "#8a8a8a";
          ctx.fillText(ARROWS[d], W / 2 - 75 + i * 50, H - 44);
        });
        ctx.fillStyle = "#e8e4dc";
        ctx.font = "bold 10px Segoe UI, sans-serif";
        ctx.fillText("TOETS DE CODE IN", W / 2, H - 70);
      }
      // the big countdown
      ctx.fillStyle = this.time < 20000 && Math.floor(t * 4) % 2 ? "#ff3030" : "#e8e4dc";
      ctx.font = "bold 18px Segoe UI, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(`${Math.max(0, Math.ceil(this.time / 1000))}`, W / 2, 26);
      if (this.won) G.drawBanner(ctx, "De stad is gered!", "#6ee07a", 120);
      sx.drawHud(ctx, this, `Bommen ${this.bombs.filter((q) => q.done).length}/5`);
    },

    hud() {
      return `Bommen ${this.bombs.filter((q) => q.done).length}/5 · ${Math.max(0, Math.ceil(this.time / 1000))}s`;
    },
  };
})();
