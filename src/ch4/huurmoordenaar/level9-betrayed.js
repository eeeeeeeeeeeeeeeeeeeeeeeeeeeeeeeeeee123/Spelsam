(() => {
  const { W, H } = G;
  // The Bureau's tower in cross-section: you ride the lift in the middle down
  // to the garage. At some floors the doors open and agents attack from the
  // corridors on both sides; on the way down agents rappel into the shaft.
  const FLOORS = 30;
  const FH = 150; // world height of one floor
  const CAR_Y = 270; // screen y of the car floor (and of the floor it stops at)
  const CAR_H = 92;
  const SHAFT = { x: 226, w: 88 };
  const CAR = { x: 234, w: 72 };
  const CAR_SPEED = 170;
  const DOOR_MS = 650;
  const STOPS = [26, 21, 16, 11, 6, 2];
  const WAVES = [3, 3, 4, 4, 5, 6];
  const HP = 6;
  const INVULN_MS = 800;
  const FIRE_MS = 170;
  const BULLET_SPEED = 720;
  const AGENT_HP = 3;
  const AGENT_AIM = 900;
  const SHOT_SPEED = 330;
  const CHEST = 40;
  const ROPE_SPEED = 75;
  const CUT_MS = 2700;
  const AGENT_LOOK = () => ({ ...G.randomLook({ shirt: "#1e1e24", pants: "#1e1e24", hair: "kort" }) });
  const TAUNTS = ["Je komt dit gebouw niet levend uit!", "Het Bureau vergeet nooit iets.", "Alle eenheden: hij zit in de lift!", "Geef het op, je weet te veel."];

  const floorY = (n) => (FLOORS - n) * FH;

  function drawCorridor(ctx, side, y, n, t) {
    // y = screen y of this floor's slab; the corridor spans y - FH .. y
    const x0 = side < 0 ? 0 : SHAFT.x + SHAFT.w, x1 = side < 0 ? SHAFT.x : W;
    const g = ctx.createLinearGradient(0, y - FH, 0, y);
    g.addColorStop(0, n % 2 ? "#3c4048" : "#40444c");
    g.addColorStop(1, n % 2 ? "#2c3036" : "#30343a");
    ctx.fillStyle = g;
    ctx.fillRect(x0, y - FH + 12, x1 - x0, FH - 12);
    // window to the city at the outer wall
    const wx = side < 0 ? 8 : W - 52;
    const sky = ctx.createLinearGradient(0, y - FH + 30, 0, y - 20);
    sky.addColorStop(0, "#1a2a48");
    sky.addColorStop(1, "#3a4a6a");
    ctx.fillStyle = sky;
    ctx.fillRect(wx, y - FH + 34, 44, FH - 64);
    ctx.fillStyle = "rgba(255,220,140,0.5)";
    for (let k = 0; k < 6; k++) ctx.fillRect(wx + 5 + ((k * 13 + n * 7) % 34), y - FH + 50 + ((k * 23 + n * 11) % 50), 3, 4);
    ctx.strokeStyle = "#1a1c20";
    ctx.lineWidth = 3;
    ctx.strokeRect(wx, y - FH + 34, 44, FH - 64);
    // ceiling lamps
    for (let lx = x0 + 60; lx < x1 - 20; lx += 90) {
      ctx.fillStyle = "#d8dce0";
      ctx.fillRect(lx - 14, y - FH + 12, 28, 4);
      const lg = ctx.createLinearGradient(0, y - FH + 16, 0, y);
      lg.addColorStop(0, "rgba(255,250,230,0.12)");
      lg.addColorStop(1, "rgba(255,250,230,0)");
      ctx.fillStyle = lg;
      ctx.beginPath();
      ctx.moveTo(lx - 12, y - FH + 16);
      ctx.lineTo(lx + 12, y - FH + 16);
      ctx.lineTo(lx + 40, y);
      ctx.lineTo(lx - 40, y);
      ctx.fill();
    }
    // floor number next to the lift doors
    ctx.fillStyle = "#c8a050";
    ctx.font = "bold 13px Segoe UI, Roboto, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(n === 0 ? "G" : String(n), side < 0 ? SHAFT.x - 18 : SHAFT.x + SHAFT.w + 18, y - FH + 34);
  }

  function drawSlab(ctx, y) {
    const g = ctx.createLinearGradient(0, y, 0, y + 14);
    g.addColorStop(0, "#6a6e76");
    g.addColorStop(1, "#3a3e44");
    ctx.fillStyle = g;
    ctx.fillRect(0, y, SHAFT.x, 14);
    ctx.fillRect(SHAFT.x + SHAFT.w, y, W - SHAFT.x - SHAFT.w, 14);
    ctx.fillStyle = "#2a2c30";
    ctx.fillRect(SHAFT.x - 6, y - 4, 6, 18);
    ctx.fillRect(SHAFT.x + SHAFT.w, y - 4, 6, 18);
  }

  function drawDesk(ctx, x, y) {
    ctx.fillStyle = "rgba(0,0,0,0.3)";
    ctx.fillRect(x - 26, y - 2, 56, 4);
    ctx.fillStyle = "#5a4a3a";
    ctx.fillRect(x - 28, y - 34, 56, 6);
    ctx.fillStyle = "#4a3c2e";
    ctx.fillRect(x - 26, y - 28, 52, 28);
    ctx.fillStyle = "#2a2c30";
    ctx.fillRect(x - 8, y - 46, 18, 12);
    ctx.fillStyle = "#6a9ad0";
    ctx.fillRect(x - 6, y - 44, 14, 8);
  }

  function drawGarage(ctx, y, t) {
    ctx.fillStyle = "#4a4a4e";
    ctx.fillRect(0, y - FH + 12, W, FH - 12);
    ctx.fillStyle = "#e0c040";
    for (let x = 20; x < W; x += 70) ctx.fillRect(x, y - 4, 40, 3);
    // your getaway car on the right
    ctx.fillStyle = "#1a1a1a";
    ctx.fillRect(400, y - 36, 110, 26);
    ctx.fillRect(420, y - 54, 64, 20);
    ctx.fillStyle = "rgba(160,200,230,0.5)";
    ctx.fillRect(428, y - 50, 22, 14);
    ctx.fillRect(454, y - 50, 24, 14);
    ctx.fillStyle = "#111";
    for (const wx of [420, 492]) {
      ctx.beginPath();
      ctx.arc(wx, y - 8, 10, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = "#c8a050";
    ctx.font = "bold 12px Segoe UI, Roboto, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("GARAGE", 120, y - FH + 40);
  }

  G.CAREER_LEVELS.huurmoordenaar[9] = {
    title: "Level 9 — Verraden door het Bureau (29 jaar)",
    intro:
      "Na het Goudkuif-contract besluit het Bureau dat je <strong>te veel weet</strong>. Je zit in de <strong>lift</strong> op de 30e verdieping van hun toren... en het hele gebouw jaagt op je.<br>" +
      "Bij sommige verdiepingen gaan de <strong>liftdeuren open</strong>: agenten schieten vanachter bureaus. Mik met de <strong>muis</strong>, schiet met <strong>klik</strong> (ingedrukt = doorvuren), <strong>↓</strong> = bukken voor kogels (rode balk = hij richt), <strong>← →</strong> = in de lift bewegen.<br>" +
      "Onderweg <strong>abseilen</strong> agenten de liftschacht in om je <strong>kabels door te snijden</strong>: schiet ze neer voor ze klaar zijn! Haal de <strong>garage</strong>.",

    drawBackground(ctx, t) {
      this.camY = 0;
      this.door = 0;
      this.agents = [];
      this.ropers = [];
      this.drawBuilding(ctx, t);
      this.drawCar(ctx, t);
    },

    start(api) {
      this.api = api;
      this.camY = 0;
      this.state = "move";
      this.stopI = 0;
      this.door = 0;
      this.timer = 0;
      this.p = { x: 270, duck: false, hp: HP, invuln: 0, facing: 1 };
      this.aim = { x: 400, y: CAR_Y - 40 };
      this.fire = 0;
      this.bullets = [];
      this.shots = [];
      this.agents = [];
      this.ropers = [];
      this.ropeT = 4000;
      this.dropT = 0;
      this.flash = 0;
      this.popups = [];
      this.taunt = null;
      this.over = false;
      this.won = 0;
      G.fx.flat = true;
    },

    popup(text, x, y, color) {
      this.popups.push({ text, x, y, color, life: 1000 });
    },

    doFire() {
      if (this.over || this.won || this.fire > 0 || this.p.duck) return;
      this.fire = FIRE_MS;
      const g = { x: this.p.x, y: CAR_Y - 42 };
      const d = Math.hypot(this.aim.x - g.x, this.aim.y - g.y) || 1;
      this.bullets.push({ x: g.x, y: g.y, vx: ((this.aim.x - g.x) / d) * BULLET_SPEED, vy: ((this.aim.y - g.y) / d) * BULLET_SPEED });
    },
    onAction() {
      this.doFire();
    },
    onPointer(x, y) {
      this.aim = { x, y };
      this.doFire();
    },
    onPointerMove(x, y) {
      this.aim = { x, y };
    },

    hurt(text) {
      const p = this.p;
      if (p.invuln > 0 || this.over || this.won) return;
      p.hp--;
      p.invuln = INVULN_MS;
      this.flash = 300;
      this.popup(text, p.x, CAR_Y - 90, "#ff6b6b");
      if (p.hp <= 0) {
        this.over = true;
        this.api.fail("De agenten van het Bureau hebben je in de lift te pakken gekregen.");
      }
    },

    spawnWave() {
      const n = WAVES[this.stopI];
      const fy = floorY(STOPS[this.stopI]);
      const slotsL = G.shuffle([60, 120, 180]), slotsR = G.shuffle([360, 420, 480]);
      for (let i = 0; i < n; i++) {
        const side = i % 2 ? 1 : -1;
        const x = (side < 0 ? slotsL : slotsR).pop() ?? (side < 0 ? 90 : 450);
        this.agents.push({ side, x, fy, hp: AGENT_HP, state: "hide", timer: 500 + i * 450 + Math.random() * 400, peek: 0, look: AGENT_LOOK(), flash: 0 });
      }
      this.taunt = { text: G.pick(TAUNTS), life: 2200, side: Math.random() < 0.5 ? -1 : 1 };
    },

    update(dt, t) {
      if (this.over) return;
      const s = dt / 1000;
      const p = this.p;
      this.fire = Math.max(0, this.fire - dt);
      this.flash = Math.max(0, this.flash - dt);
      p.invuln = Math.max(0, p.invuln - dt);
      this.popups = G.updatePopups(this.popups, dt);
      if (this.taunt) {
        this.taunt.life -= dt;
        if (this.taunt.life <= 0) this.taunt = null;
      }
      G.fx.setCamera(0, this.camY);
      if (this.won) {
        this.won -= dt;
        this.door = Math.min(1, this.door + dt / DOOR_MS);
        if (this.won < 1800) p.x += 120 * s;
        if (this.won <= 0) {
          this.over = true;
          this.api.complete();
        }
        return;
      }
      if (G.held.action || G.mouseDown) this.doFire();

      // in the car: step left and right, duck
      p.duck = !!G.held.down;
      const mx = (G.held.right ? 1 : 0) - (G.held.left ? 1 : 0);
      if (!p.duck) p.x = G.clamp(p.x + mx * 90 * s, CAR.x + 14, CAR.x + CAR.w - 14);
      p.facing = this.aim.x >= p.x ? 1 : -1;

      // the lift: ride, stop, doors open, fight, doors close, ride on
      if (this.state === "move" || this.state === "drop") {
        const last = this.stopI >= STOPS.length;
        const target = last ? floorY(0) : floorY(STOPS[this.stopI]);
        const speed = this.state === "drop" ? 900 : CAR_SPEED;
        this.camY = Math.min(target, this.camY + speed * s);
        if (this.state === "drop") {
          this.dropT -= dt;
          if (this.dropT <= 0) this.state = "move";
        }
        if (this.camY >= target) {
          this.state = "opening";
          this.timer = DOOR_MS;
          this.ropers = this.ropers.filter((r) => r.dead);
          if (last) {
            this.won = 3200;
            this.popup("De garage! Naar je auto!", W / 2, 120, "#6ee07a");
            return;
          }
        }
      } else if (this.state === "opening") {
        this.door = Math.min(1, this.door + dt / DOOR_MS);
        if (this.door >= 1) {
          this.state = "fight";
          this.spawnWave();
        }
      } else if (this.state === "fight") {
        if (this.agents.every((a) => a.dead)) {
          this.state = "closing";
          this.shots = [];
        }
      } else if (this.state === "closing") {
        this.door = Math.max(0, this.door - dt / DOOR_MS);
        if (this.door <= 0) {
          this.state = "move";
          this.stopI++;
          this.ropeT = 1200 + Math.random() * 1500;
          this.agents = this.agents.filter((a) => a.dead);
        }
      }

      // agents in the corridors pop up from behind their desks and fire
      for (const a of this.agents) {
        a.flash = Math.max(0, a.flash - dt);
        if (a.dead) {
          a.deadT += dt;
          continue;
        }
        a.timer -= dt;
        if (a.state === "hide") {
          a.peek = Math.max(0, a.peek - dt / 220);
          if (a.timer <= 0) {
            a.state = "aim";
            a.timer = AGENT_AIM + Math.random() * 400;
          }
        } else {
          a.peek = Math.min(1, a.peek + dt / 220);
          if (a.timer <= 0) {
            // a short burst of two shots
            this.shots.push({ x: a.x - a.side * 20, y: CAR_Y - CHEST, vx: -a.side * SHOT_SPEED });
            this.shots.push({ x: a.x - a.side * 20 + a.side * 70, y: CAR_Y - CHEST, vx: -a.side * SHOT_SPEED });
            a.state = "hide";
            a.timer = 700 + Math.random() * 800;
          }
        }
      }
      for (const b of this.shots) {
        b.x += b.vx * s;
        if (b.x > CAR.x + 6 && b.x < CAR.x + CAR.w - 6) {
          b.done = true;
          if (!p.duck && Math.abs(b.x - p.x) < 40) this.hurt("-1 ❤");
          else if (p.duck) this.popup("Gedoken!", p.x, CAR_Y - 70, "#9fd3ff");
        }
        if (b.x < -10 || b.x > W + 10) b.done = true;
      }
      this.shots = this.shots.filter((b) => !b.done);
      if (this.over) return;

      // agents rappel down the shaft on the way down and try to cut the cables
      if (this.state === "move" && this.stopI > 0) {
        this.ropeT -= dt;
        if (this.ropeT <= 0 && this.ropers.filter((r) => !r.dead).length < 2) {
          this.ropeT = 2600 + Math.random() * 2000;
          this.ropers.push({ x: CAR.x + 16 + Math.random() * (CAR.w - 32), y: -40, state: "down", timer: CUT_MS, look: AGENT_LOOK(), hp: 1, flash: 0 });
          this.popup("Agent in de liftschacht!", W / 2, 60, "#ff8a3a");
        }
      }
      for (const r of this.ropers) {
        r.flash = Math.max(0, r.flash - dt);
        if (r.dead) {
          r.vy += 900 * s;
          r.y += r.vy * s;
          r.rot += 5 * s;
          continue;
        }
        if (r.state === "down") {
          r.y += ROPE_SPEED * s;
          if (r.y >= CAR_Y - CAR_H) {
            r.y = CAR_Y - CAR_H;
            r.state = "cut";
          }
        } else {
          r.timer -= dt;
          if (Math.random() < 0.5) G.fx.sparks(r.x + 8, CAR_Y - CAR_H - 2, 2, "#ffcf5a");
          if (r.timer <= 0) {
            // a cable snaps: the car drops several floors
            r.dead = true;
            r.vy = -100;
            r.rot = 0;
            this.hurt("KABEL DOOR! De lift valt!");
            G.fx.shake(10, 700);
            this.state = "drop";
            this.dropT = 600;
          }
        }
      }
      this.ropers = this.ropers.filter((r) => !r.dead || r.y < H + 80);

      // your bullets
      for (const b of this.bullets) {
        b.x += b.vx * s;
        b.y += b.vy * s;
        if (b.x < -10 || b.x > W + 10 || b.y < -10 || b.y > H + 10) {
          b.done = true;
          continue;
        }
        // closed lift doors stop bullets
        if (this.door < 0.5 && (b.x < CAR.x || b.x > CAR.x + CAR.w) && b.y > CAR_Y - CAR_H) {
          b.done = true;
          continue;
        }
        for (const a of this.agents) {
          if (a.dead || a.peek < 0.6) continue;
          const ay = a.fy - this.camY + CAR_Y;
          if (Math.abs(b.x - a.x) < 12 && b.y > ay - 62 && b.y < ay - 30) {
            b.done = true;
            a.hp--;
            a.flash = 100;
            G.fx.bleed(a.x, ay, 44, { n: 12, dir: Math.atan2(b.vy, b.vx) });
            if (a.hp <= 0) {
              a.dead = true;
              a.deadT = 0;
              this.popup("RAAK", a.x, ay - 80, "#6ee07a");
            }
            break;
          }
        }
        if (b.done) continue;
        for (const r of this.ropers) {
          if (r.dead || Math.abs(b.x - r.x) > 12 || b.y < r.y - 60 || b.y > r.y) continue;
          b.done = true;
          r.dead = true;
          r.vy = -60;
          r.rot = 0;
          G.fx.bleed(r.x, r.y, 40, { n: 14 });
          this.popup("Neergehaald!", r.x, r.y - 70, "#6ee07a");
          break;
        }
      }
      this.bullets = this.bullets.filter((b) => !b.done);
    },

    drawBuilding(ctx, t) {
      ctx.fillStyle = "#16181c";
      ctx.fillRect(0, 0, W, H);
      // floors that are in view
      const top = Math.floor((this.camY - CAR_Y) / FH) - 1;
      for (let k = top; k < top + 6; k++) {
        const n = FLOORS - k;
        if (n < 0 || n > FLOORS) continue;
        const y = floorY(n) - this.camY + CAR_Y;
        if (y < -20 || y - FH > H) continue;
        if (n === 0) drawGarage(ctx, y, t);
        else {
          drawCorridor(ctx, -1, y, n, t);
          drawCorridor(ctx, 1, y, n, t);
        }
        drawSlab(ctx, y);
      }
      // the shaft
      const g = ctx.createLinearGradient(SHAFT.x, 0, SHAFT.x + SHAFT.w, 0);
      g.addColorStop(0, "#0c0d10");
      g.addColorStop(0.5, "#1a1c22");
      g.addColorStop(1, "#0c0d10");
      ctx.fillStyle = g;
      ctx.fillRect(SHAFT.x, 0, SHAFT.w, H);
      ctx.fillStyle = "#2a2c32";
      ctx.fillRect(SHAFT.x + 3, 0, 4, H);
      ctx.fillRect(SHAFT.x + SHAFT.w - 7, 0, 4, H);
      // the open floor at the stop shows through the shaft doorway
      for (let k = top; k < top + 6; k++) {
        const n = FLOORS - k;
        if (n < 0 || n > FLOORS) continue;
        const y = floorY(n) - this.camY + CAR_Y;
        ctx.fillStyle = "#3a3e46";
        ctx.fillRect(SHAFT.x - 4, y, 4, 14);
      }
    },

    drawCar(ctx, t) {
      const top = CAR_Y - CAR_H;
      // cables up to the top of the shaft
      ctx.strokeStyle = "#5a5e66";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(CAR.x + CAR.w / 2 - 6, 0);
      ctx.lineTo(CAR.x + CAR.w / 2 - 6, top);
      ctx.moveTo(CAR.x + CAR.w / 2 + 6, 0);
      ctx.lineTo(CAR.x + CAR.w / 2 + 6, top);
      ctx.stroke();
      // cabin
      const g = ctx.createLinearGradient(CAR.x, 0, CAR.x + CAR.w, 0);
      g.addColorStop(0, "#5a5e66");
      g.addColorStop(0.5, "#7a7e88");
      g.addColorStop(1, "#5a5e66");
      ctx.fillStyle = g;
      ctx.fillRect(CAR.x - 4, top - 6, CAR.w + 8, 8);
      ctx.fillRect(CAR.x - 4, CAR_Y, CAR.w + 8, 8);
      ctx.fillStyle = "rgba(255,240,210,0.12)";
      ctx.fillRect(CAR.x, top, CAR.w, CAR_H);
      ctx.fillStyle = "#fff2c0";
      ctx.fillRect(CAR.x + CAR.w / 2 - 10, top + 2, 20, 3);
    },

    drawDoors(ctx) {
      // sliding doors on both sides of the cabin
      const top = CAR_Y - CAR_H;
      const open = this.door;
      ctx.fillStyle = "#8a8e98";
      for (const side of [-1, 1]) {
        const x = side < 0 ? CAR.x - 4 : CAR.x + CAR.w;
        const h = CAR_H * (1 - open);
        ctx.fillRect(x, top, 4, h / 2);
        ctx.fillRect(x, CAR_Y - h / 2, 4, h / 2);
      }
    },

    render(ctx, t) {
      G.fx.setCamera(0, this.camY);
      this.drawBuilding(ctx, t);
      G.fx.drawDecals(ctx);
      const p = this.p;

      // agents and their desks
      for (const a of this.agents) {
        const ay = a.fy - this.camY + CAR_Y;
        if (ay < -40 || ay - 100 > H) continue;
        if (a.dead) {
          // slumped over / behind the desk where he was hit
          const k = Math.min(1, a.deadT / 400);
          if (k < 1) {
            ctx.save();
            ctx.translate(a.x, ay);
            ctx.rotate(a.side * k * 1.4);
            G.drawKid(ctx, 0, 0, 0.6, a.look, { adult: true, t: 0, armAngle: -2, noBlood: true, noShadow: true });
            ctx.restore();
          } else G.drawKid(ctx, a.x + a.side * 26, ay, 0.6, a.look, { adult: true, t: 0, pose: "down", facing: a.side });
          drawDesk(ctx, a.x, ay);
          continue;
        }
        // ducked behind the desk: never below the floor
        ctx.save();
        ctx.beginPath();
        ctx.rect(a.x - 45, ay - 160, 90, 160);
        ctx.clip();
        const hand = G.drawKid(ctx, a.x, ay + (1 - a.peek) * 34, 0.6, a.look, { adult: true, t, facing: -a.side, armAngle: -0.05, flash: a.flash > 0, angry: true, noBlood: true });
        if (a.peek > 0.8) G.drawPistol(ctx, hand.x, hand.y, a.side < 0 ? 0 : Math.PI, 0.6, "#333");
        ctx.restore();
        drawDesk(ctx, a.x, ay);
        if (a.state === "aim" && a.peek >= 1) {
          const k = 1 - a.timer / AGENT_AIM;
          ctx.fillStyle = "rgba(0,0,0,0.5)";
          ctx.fillRect(a.x - 16, ay - 82, 32, 4);
          ctx.fillStyle = "#ff4040";
          ctx.fillRect(a.x - 16, ay - 82, 32 * G.clamp(k, 0, 1), 4);
        }
      }

      this.drawCar(ctx, t);
      // rappelling agents
      for (const r of this.ropers) {
        if (!r.dead) {
          ctx.strokeStyle = "#c8c0a0";
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(r.x, 0);
          ctx.lineTo(r.x, r.y - 50);
          ctx.stroke();
          G.drawKid(ctx, r.x, r.y, 0.55, r.look, { adult: true, t, armAngle: r.state === "cut" ? 0.6 : -2.6, flash: r.flash > 0, angry: true, noBlood: true, noShadow: true });
          if (r.state === "cut") {
            const k = 1 - r.timer / CUT_MS;
            ctx.fillStyle = "rgba(0,0,0,0.5)";
            ctx.fillRect(r.x - 18, r.y - 72, 36, 5);
            ctx.fillStyle = "#ff8a3a";
            ctx.fillRect(r.x - 18, r.y - 72, 36 * k, 5);
            ctx.fillStyle = "#ffd24a";
            ctx.font = "bold 9px Segoe UI, Roboto, sans-serif";
            ctx.textAlign = "center";
            ctx.fillText("SNIJDT KABEL!", r.x, r.y - 78);
          }
        } else {
          ctx.save();
          ctx.translate(r.x, r.y - 30);
          ctx.rotate(r.rot);
          G.drawKid(ctx, 0, 30, 0.55, r.look, { adult: true, t: 0, armAngle: -2.4, noBlood: true, noShadow: true });
          ctx.restore();
        }
      }

      // you, in the lift
      ctx.globalAlpha = p.invuln > 0 && Math.floor(t * 12) % 2 ? 0.5 : 1;
      if (p.duck) G.drawKid(ctx, p.x, CAR_Y, 0.6, G.hitLook(), { adult: true, t: 0, pose: "crawl", noBlood: true });
      else {
        const ang = Math.atan2(this.aim.y - (CAR_Y - 42), this.aim.x - p.x);
        const hand = G.drawKid(ctx, p.x, CAR_Y, 0.6, G.hitLook(), { adult: true, t, facing: p.facing, pose: this.won && this.won < 1800 ? "walk" : "stand", armAngle: G.clamp(p.facing === 1 ? ang : Math.PI - ang, -1.4, 1), noBlood: true });
        G.drawTie(ctx, p.x, CAR_Y, 0.6);
        G.drawPistol(ctx, hand.x, hand.y, ang, 0.65);
      }
      ctx.globalAlpha = 1;
      this.drawDoors(ctx);

      ctx.fillStyle = "#ffe066";
      for (const b of this.bullets) ctx.fillRect(b.x - 2, b.y - 1, 4, 2);
      ctx.fillStyle = "#ff6040";
      for (const b of this.shots) ctx.fillRect(b.x - 4, b.y - 1.5, 8, 3);

      if (this.taunt) G.drawBubble(ctx, this.taunt.side < 0 ? 120 : 420, CAR_Y - 110, this.taunt.text);
      ctx.strokeStyle = "rgba(255,255,255,0.85)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(this.aim.x, this.aim.y, 9, 0, Math.PI * 2);
      ctx.stroke();
      if (this.flash > 0) {
        ctx.fillStyle = `rgba(200,40,40,${0.3 * (this.flash / 300)})`;
        ctx.fillRect(0, 0, W, H);
      }

      // floor display above the lift
      const floor = Math.max(0, Math.round(FLOORS - this.camY / FH));
      ctx.fillStyle = "#0a0a0a";
      ctx.fillRect(W / 2 - 34, 8, 68, 28);
      ctx.fillStyle = "#ff5030";
      ctx.font = "bold 18px Courier New, monospace";
      ctx.textAlign = "center";
      ctx.fillText(`${this.state === "move" || this.state === "drop" ? "▼" : " "}${floor === 0 ? "G" : String(floor).padStart(2, "0")}`, W / 2, 29);
      ctx.fillStyle = "#ff6b6b";
      ctx.font = "18px Segoe UI, sans-serif";
      ctx.textAlign = "left";
      ctx.fillText("❤".repeat(Math.max(0, p.hp)), 12, 28);
      if (this.state === "fight") {
        ctx.fillStyle = "#fff";
        ctx.font = "bold 12px Segoe UI, Roboto, sans-serif";
        ctx.textAlign = "right";
        ctx.fillText(`Agenten: ${this.agents.filter((a) => !a.dead).length}`, W - 12, 26);
      }
      if (this.won) G.drawBanner(ctx, "Ontsnapt uit de toren van het Bureau!", "#6ee07a", 150);
      G.drawPopups(ctx, this.popups);
    },

    hud() {
      return `Lift · verdieping ${Math.max(0, Math.round(FLOORS - this.camY / FH))}`;
    },
  };
})();
