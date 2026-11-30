(() => {
  const { W, H } = G;
  const sx = G.sx;
  const BX = 20, BW = 440;
  const FLOORS = [150, 250, 350, 440];
  const HOLES = [[60, 112], [366, 418], [60, 112], null];
  const CELL = 30;
  const NCELL = Math.floor(BW / CELL);
  const TIME = 100000;
  const NEED = 5;
  const TRUCK = { x: 474, y: 380 };
  const R = 11;

  // slabs (with stairwell holes) and the roof
  const WALLS = [{ x: BX, y: 58, w: BW, h: 12 }];
  FLOORS.forEach((fy, i) => {
    if (i === 3) return;
    const hole = HOLES[i];
    if (hole) {
      WALLS.push({ x: BX, y: fy, w: hole[0] - BX, h: 12 });
      WALLS.push({ x: hole[1], y: fy, w: BX + BW - hole[1], h: 12 });
    } else WALLS.push({ x: BX, y: fy, w: BW, h: 12 });
  });
  const SPOTS = [[120, 0], [330, 0], [220, 1], [430, 1], [160, 2], [400, 2]];

  function drawBuilding(ctx, t, fires) {
    const g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, "#0c0a0c");
    g.addColorStop(1, "#3a1a10");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);
    // interior rooms
    for (let i = 0; i < 4; i++) {
      const top = i === 0 ? 70 : FLOORS[i - 1] + 12;
      ctx.fillStyle = i % 2 ? "#2a2420" : "#262020";
      ctx.fillRect(BX, top, BW, FLOORS[i] - top);
      // office furniture silhouettes
      ctx.fillStyle = "#1a1614";
      for (let x = BX + 40; x < BX + BW - 30; x += 110) ctx.fillRect(x, FLOORS[i] - 22, 46, 22);
    }
    ctx.fillStyle = "#4a4440";
    for (const w of WALLS) ctx.fillRect(w.x, w.y, w.w, w.h);
    ctx.fillStyle = "#3a3430";
    ctx.fillRect(0, 440, W, H - 440);
    ctx.fillRect(0, 58, BX, 382);
    // broken facade on the right
    ctx.strokeStyle = "rgba(120,140,160,0.35)";
    ctx.lineWidth = 2;
    for (const fy of FLOORS) {
      ctx.beginPath();
      ctx.moveTo(BX + BW, fy - 70);
      ctx.lineTo(BX + BW + 4, fy - 40);
      ctx.stroke();
    }
    // fire truck with a ladder
    ctx.fillStyle = "#8a1010";
    ctx.fillRect(TRUCK.x, TRUCK.y + 30, 64, 28);
    ctx.fillStyle = "#c0c0c0";
    ctx.fillRect(TRUCK.x + 6, TRUCK.y + 36, 16, 10);
    ctx.fillStyle = Math.floor(t * 6) % 2 ? "#3060ff" : "#ff3030";
    ctx.fillRect(TRUCK.x + 26, TRUCK.y + 26, 10, 5);
    ctx.fillStyle = "#111";
    for (const wx of [TRUCK.x + 12, TRUCK.x + 50]) {
      ctx.beginPath();
      ctx.arc(wx, TRUCK.y + 60, 6, 0, Math.PI * 2);
      ctx.fill();
    }
    // fires
    if (fires)
      fires.forEach((row, fi) =>
        row.forEach((v, ci) => {
          if (v <= 0.05) return;
          const x = BX + ci * CELL + CELL / 2, y = FLOORS[fi];
          for (let k = 0; k < 3; k++) {
            const hgt = (18 + 30 * v) * (0.7 + 0.3 * Math.sin(t * 13 + ci * 2 + k * 2));
            const fg = ctx.createLinearGradient(0, y, 0, y - hgt);
            fg.addColorStop(0, `rgba(255,${200 - k * 30},60,${0.9 * v})`);
            fg.addColorStop(1, "rgba(200,40,10,0)");
            ctx.fillStyle = fg;
            ctx.beginPath();
            ctx.moveTo(x - 14 + k * 8, y);
            ctx.quadraticCurveTo(x - 10 + k * 8, y - hgt * 0.6, x - 6 + k * 8 + Math.sin(t * 9 + k) * 3, y - hgt);
            ctx.quadraticCurveTo(x - 2 + k * 8, y - hgt * 0.5, x + 2 + k * 8, y);
            ctx.fill();
          }
          // glow
          ctx.fillStyle = `rgba(255,120,40,${0.08 * v})`;
          ctx.beginPath();
          ctx.arc(x, y - 20, 40, 0, Math.PI * 2);
          ctx.fill();
        }),
      );
  }

  G.SIDE_LEVELS.held[4] = {
    title: "Level 4 — De brandende wolkenkrabber (34 jaar)",
    intro:
      "Je bent 34. Een kantoortoren staat in lichterlaaie en er zitten nog <strong>6 mensen</strong> vast.<br>" +
      "Vlieg met <strong>pijltjes / WASD</strong>. Raak iemand aan om hem op te pakken en breng hem naar de <strong>brandweerwagen</strong> rechtsonder. Je kunt naar buiten via de kapotte gevel aan de rechterkant.<br>" +
      "<strong>SPATIE</strong> = <strong>superadem</strong>: blaas het vuur uit in de richting waarin je kijkt. Vuur doet pijn. Red er minstens <strong>5</strong> voor de toren instort (100 s).",

    drawBackground(ctx, t) {
      drawBuilding(ctx, t, null);
    },

    start(api) {
      this.api = api;
      this.p = { x: 500, y: 300, vx: 0, vy: 0, hp: 6, invuln: 0, facing: -1, breathT: 0, breath: 0 };
      this.fires = FLOORS.map(() => new Array(NCELL).fill(0));
      // starting fires never right next to someone
      for (let n = 0; n < 7; ) {
        const fi = G.randInt(4), ci = G.randInt(NCELL);
        const cx = BX + ci * CELL + CELL / 2;
        if (SPOTS.some(([x, f]) => f === fi && Math.abs(x - cx) < 100)) continue;
        this.fires[fi][ci] = 0.6;
        n++;
      }
      this.people = SPOTS.map(([x, fi]) => ({ x, fi, y: FLOORS[fi], state: "wait", burn: 0, look: G.randomLook({ shirt: G.pick(["#e8e4dc", "#3a4a6a", "#6a3a3a"]), pants: "#2a2a30" }) }));
      this.carry = null;
      this.saved = 0;
      this.lost = 0;
      this.time = TIME;
      this.spreadT = 0;
      this.popups = [];
      this.flash = 0;
      this.over = false;
      this.won = 0;
      this.puffs = [];
    },

    popup(text, x, y, color) {
      this.popups.push({ text, x, y, color, life: 1300 });
    },

    onAction() {
      const p = this.p;
      if (p.breathT > 0 || this.over || this.won) return;
      p.breathT = 320;
      p.breath = 260;
      // blow out fire in front of you
      this.fires.forEach((row, fi) =>
        row.forEach((v, ci) => {
          if (v <= 0) return;
          const cx = BX + ci * CELL + CELL / 2, cy = FLOORS[fi] - 18;
          const dx = (cx - p.x) * p.facing, dy = Math.abs(cy - p.y);
          if (dx > -14 && dx < 110 && dy < 46) row[ci] = Math.max(0, v - 1);
        }),
      );
      for (let i = 0; i < 8; i++) this.puffs.push({ x: p.x + p.facing * 14, y: p.y - 18, vx: p.facing * (200 + Math.random() * 120), vy: (Math.random() - 0.5) * 60, life: 400 });
    },

    hurt(text) {
      const p = this.p;
      if (p.invuln > 0 || this.over || this.won) return;
      p.hp--;
      p.invuln = 1000;
      this.flash = 300;
      G.fx.shake(4, 200);
      this.popup(text, p.x, p.y - 40, "#ff6b6b");
      if (p.hp <= 0) {
        this.over = true;
        this.api.fail("Je bent bezweken in de vlammen.");
      }
    },

    cellAt(x, fi) {
      const ci = Math.floor((x - BX) / CELL);
      return ci >= 0 && ci < NCELL ? ci : -1;
    },

    // which floor band (by the slab under it) a point is in
    floorOf(y) {
      for (let i = 0; i < 4; i++) if (y <= FLOORS[i] + 2 && y > (i === 0 ? 70 : FLOORS[i - 1] + 12)) return i;
      return -1;
    },

    update(dt) {
      if (this.over) return;
      const s = dt / 1000;
      const p = this.p;
      this.popups = G.updatePopups(this.popups, dt);
      this.flash = Math.max(0, this.flash - dt);
      p.invuln = Math.max(0, p.invuln - dt);
      p.breathT = Math.max(0, p.breathT - dt);
      p.breath = Math.max(0, p.breath - dt);
      for (const q of this.puffs) {
        q.x += q.vx * s;
        q.y += q.vy * s;
        q.life -= dt;
      }
      this.puffs = this.puffs.filter((q) => q.life > 0);
      if (this.won) {
        this.won -= dt;
        if (this.won <= 0) {
          this.over = true;
          this.api.complete();
        }
        return;
      }
      this.time -= dt;
      if (this.time <= 0) {
        this.over = true;
        this.api.fail("De toren is ingestort voor iedereen eruit was.");
        return;
      }

      const mx = (G.held.right ? 1 : 0) - (G.held.left ? 1 : 0);
      const my = (G.held.down ? 1 : 0) - (G.held.up ? 1 : 0);
      const sp = this.carry ? 140 : 175;
      p.vx += (mx * sp - p.vx) * Math.min(1, 8 * s);
      p.vy += (my * sp - p.vy) * Math.min(1, 8 * s);
      p.x += p.vx * s;
      p.y += p.vy * s;
      if (mx) p.facing = mx;
      sx.collide(p, R, WALLS, { x: BX, y: 70, w: W - BX, h: 440 - 70 });

      // fire grows and spreads
      this.spreadT -= dt;
      const spread = this.spreadT <= 0;
      if (spread) this.spreadT = 1000;
      this.fires.forEach((row, fi) => {
        row.forEach((v, ci) => {
          if (v <= 0) return;
          row[ci] = Math.min(1, v + 0.12 * s);
          if (spread && v > 0.5) {
            for (const nc of [ci - 1, ci + 1]) if (nc >= 0 && nc < NCELL && row[nc] <= 0 && Math.random() < 0.3) row[nc] = 0.25;
            if (fi > 0 && Math.random() < 0.06 && this.fires[fi - 1][ci] <= 0) this.fires[fi - 1][ci] = 0.25;
          }
        });
      });
      // fire hurts you
      const pf = this.floorOf(p.y + R);
      if (pf >= 0 && p.y + R > FLOORS[pf] - 40) {
        const ci = this.cellAt(p.x);
        if (ci >= 0 && this.fires[pf][ci] > 0.45) this.hurt("Au, vuur! -1 ❤");
      }
      if (this.over) return;

      // people
      for (const q of this.people) {
        if (q.state === "wait") {
          const ci = this.cellAt(q.x);
          if (this.fires[q.fi][ci] > 0.6) q.burn += dt;
          else q.burn = Math.max(0, q.burn - dt * 0.5);
          if (q.burn > 6500) {
            q.state = "dead";
            this.lost++;
            this.popup("Iemand is omgekomen in het vuur...", q.x, q.y - 50, "#ff6b6b");
            if (SPOTS.length - this.lost < NEED) {
              this.over = true;
              this.api.fail("Er zijn te veel mensen omgekomen in de brand.");
              return;
            }
          } else if (!this.carry && Math.hypot(q.x - p.x, q.y - 20 - p.y) < 26) {
            q.state = "carried";
            this.carry = q;
            this.popup("Hou je vast!", p.x, p.y - 44, "#ffd24a");
          }
        }
      }
      if (this.carry) {
        const q = this.carry;
        q.x = p.x - p.facing * 8;
        q.y = p.y + 14;
        if (p.x > TRUCK.x - 6 && p.y > TRUCK.y - 30) {
          q.state = "saved";
          this.carry = null;
          this.saved++;
          this.popup(`Gered! (${this.saved}/${NEED})`, p.x - 30, p.y - 40, "#6ee07a");
          if (this.saved >= NEED && !this.people.some((x) => x.state === "wait" || x.state === "carried")) this.finish();
          else if (this.saved >= NEED && this.people.every((x) => x.state !== "wait")) this.finish();
        }
      }
      if (this.saved >= NEED && !this.people.some((x) => x.state === "wait" || x.state === "carried")) this.finish();
      if (this.saved + this.lost === SPOTS.length && this.saved >= NEED) this.finish();
    },

    finish() {
      if (this.won) return;
      this.won = 2600;
      this.popup("Iedereen die nog leefde is gered!", W / 2, 110, "#6ee07a");
    },

    render(ctx, t) {
      drawBuilding(ctx, t, this.fires);
      for (const q of this.people) {
        if (q.state === "saved") continue;
        if (q.state === "dead") {
          G.drawKid(ctx, q.x, q.y, 0.42, { ...q.look, shirt: "#1a1210", skin: "#3a2a22", shade: "#2a1a14" }, { adult: true, t, facing: 1, pose: "down", noBlood: true });
          continue;
        }
        G.drawKid(ctx, q.x, q.y, 0.42, q.look, { adult: true, t, facing: q.x < this.p.x ? 1 : -1, pose: "stand", armAngle: q.state === "carried" ? -0.6 : -1.4 + Math.sin(t * 10) * 0.4, crying: true });
      }
      const p = this.p;
      ctx.globalAlpha = p.invuln > 0 && Math.floor(t * 12) % 2 ? 0.5 : 1;
      G.sx.drawSuper(ctx, p.x, p.y + 14, 0.45, "held", { t, facing: p.facing, pose: "stand", armAngle: p.breath > 0 ? 0 : -0.3, flying: true });
      ctx.globalAlpha = 1;
      for (const q of this.puffs) {
        ctx.fillStyle = `rgba(220,235,255,${0.5 * (q.life / 400)})`;
        ctx.beginPath();
        ctx.arc(q.x, q.y, 6 + (1 - q.life / 400) * 10, 0, Math.PI * 2);
        ctx.fill();
      }
      // smoke builds up over time
      const smoke = 0.15 + 0.35 * (1 - this.time / TIME);
      const sg = ctx.createLinearGradient(0, 60, 0, 300);
      sg.addColorStop(0, `rgba(30,26,24,${smoke})`);
      sg.addColorStop(1, "rgba(30,26,24,0)");
      ctx.fillStyle = sg;
      ctx.fillRect(BX, 60, BW, 240);
      if (this.flash > 0) {
        ctx.fillStyle = `rgba(160,10,10,${0.3 * (this.flash / 300)})`;
        ctx.fillRect(0, 0, W, H);
      }
      ctx.fillStyle = "#d84848";
      ctx.font = "15px Segoe UI, sans-serif";
      ctx.textAlign = "left";
      ctx.fillText("❤".repeat(Math.max(0, p.hp)), 12, 22);
      ctx.fillStyle = "#e8e4dc";
      ctx.font = "bold 13px Segoe UI, sans-serif";
      ctx.textAlign = "right";
      ctx.fillText(`Gered ${this.saved}/${NEED} · instorting ${Math.max(0, Math.ceil(this.time / 1000))}s`, W - 12, 22);
      if (this.carry) {
        ctx.fillStyle = "#6ee07a";
        ctx.textAlign = "center";
        ctx.fillText("▼ brandweer", TRUCK.x + 32, TRUCK.y + 18 + Math.sin(t * 5) * 3);
      }
      if (this.won) G.drawBanner(ctx, "Iedereen gered!", "#6ee07a", 110);
      G.drawPopups(ctx, this.popups);
    },

    hud() {
      return `Gered ${this.saved}/${NEED} · ${Math.max(0, Math.ceil(this.time / 1000))}s`;
    },
  };
})();
