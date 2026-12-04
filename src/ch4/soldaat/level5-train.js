(() => {
  const { W, H } = G;
  const ROOF = 300; // feet on the wagon roofs
  const WAGON_W = 220;
  const GAP = 34;
  const WAGONS = 5;
  const LOCO_X = WAGONS * (WAGON_W + GAP);
  const LOCO_W = 210;
  const WORLD_W = LOCO_X + LOCO_W;
  const RUN = 150;
  const JUMP_V = 470;
  const GRAVITY = 1400;
  const HP = 5;
  const INVULN_MS = 1000;
  const BRIDGE_MS = 75000;
  const STOP_MS = 4200; // the emergency stop at the end
  const FIRE_MS = 200;
  const BULLET_SPEED = 720;
  const TRAIN_SPEED = 420; // how fast the scenery (and tunnels) rush past
  const STOP_DIST = (TRAIN_SPEED * STOP_MS) / 2000;
  const CAM_END = WORLD_W - W + 230;
  const TUNNEL_EVERY = [6000, 9000];
  const TUNNEL_LEN = 360;
  const TUNNEL_WARN = 1500;
  const ENEMY_HP = 2;
  const ENEMY_AIM = 1100;
  const ENEMY_SHOT = 360;
  const LEADER_HP = 20;
  const CHEST = 42; // bullets fly at chest height: duck under them

  const wagonX = (i) => i * (WAGON_W + GAP);
  const overGap = (x) => {
    if (x >= LOCO_X) return false;
    const local = x % (WAGON_W + GAP);
    return local > WAGON_W;
  };

  function drawScenery(ctx, scroll) {
    const g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, "#f2b46a");
    g.addColorStop(1, "#e8c890");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = "#d89a58";
    ctx.beginPath();
    ctx.moveTo(0, 230);
    for (let x = 0; x <= W; x += 20) ctx.lineTo(x, 230 - Math.sin((x + scroll * 0.15) * 0.01) * 35);
    ctx.lineTo(W, H);
    ctx.lineTo(0, H);
    ctx.fill();
    // telegraph poles whizzing by
    ctx.fillStyle = "#6a4a2a";
    const off = (scroll * 1.0) % 180;
    for (let x = -off; x < W + 20; x += 180) {
      ctx.fillRect(x, 200, 5, 180);
      ctx.fillRect(x - 12, 206, 30, 4);
    }
    ctx.fillStyle = "#8a6a4a";
    ctx.fillRect(0, ROOF + 92, W, H - ROOF - 92);
    ctx.fillStyle = "#5a4a3a";
    ctx.fillRect(0, ROOF + 92, W, 6);
  }

  function drawTrain(ctx, cam, t) {
    for (let i = 0; i < WAGONS; i++) {
      const x = wagonX(i) - cam;
      if (x > W || x + WAGON_W < 0) continue;
      ctx.fillStyle = ["#7a3a2a", "#3a5a6a", "#6a6a3a", "#5a3a5a", "#3a6a4a"][i % 5];
      ctx.fillRect(x, ROOF, WAGON_W, 78);
      ctx.fillStyle = "rgba(0,0,0,0.25)";
      ctx.fillRect(x, ROOF, WAGON_W, 6);
      ctx.fillStyle = "rgba(255,255,255,0.08)";
      for (let k = 14; k < WAGON_W; k += 34) ctx.fillRect(x + k, ROOF + 20, 4, 50);
      // hatch
      ctx.fillStyle = "#2a2a2a";
      ctx.fillRect(x + WAGON_W / 2 - 18, ROOF - 3, 36, 5);
      ctx.fillStyle = "#222";
      for (const wx of [24, WAGON_W - 24]) {
        ctx.beginPath();
        ctx.arc(x + wx, ROOF + 84, 12, 0, Math.PI * 2);
        ctx.fill();
      }
      // coupling
      ctx.fillStyle = "#444";
      ctx.fillRect(x + WAGON_W, ROOF + 60, GAP, 6);
    }
    const lx = LOCO_X - cam;
    if (lx < W) {
      ctx.fillStyle = "#2a2a30";
      ctx.fillRect(lx, ROOF, LOCO_W, 78);
      ctx.fillStyle = "#3a3a44";
      ctx.fillRect(lx + 20, ROOF - 50, 70, 50);
      ctx.fillStyle = "rgba(160,200,230,0.6)";
      ctx.fillRect(lx + 30, ROOF - 42, 22, 18);
      ctx.fillStyle = "#222";
      ctx.fillRect(lx + LOCO_W - 50, ROOF - 40, 22, 40);
      ctx.fillStyle = "rgba(90,90,90,0.5)";
      for (let k = 0; k < 4; k++) {
        ctx.beginPath();
        ctx.arc(lx + LOCO_W - 40 - k * 26 - ((t * 60) % 26), ROOF - 52 - k * 10, 10 + k * 4, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = "#222";
      for (const wx of [30, 100, 170]) {
        ctx.beginPath();
        ctx.arc(lx + wx, ROOF + 84, 14, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  G.CAREER_LEVELS.soldaat[5] = {
    title: "Level 5 — Gekaapte trein (25 jaar)",
    intro:
      "Kapers hebben een trein met een geheim wapen gestolen. Jij springt op de achterste wagon.<br>" +
      "<strong>← →</strong> lopen, <strong>SPATIE</strong> (of ↑) springen over de gaten, <strong>↓</strong> bukken voor <strong>tunnels</strong>, <strong>lage bruggen</strong> en kogels. Mik met de <strong>muis</strong>, schiet met <strong>klik</strong> (ingedrukt = doorvuren).<br>" +
      "Kapers die niet op tijd bukken worden door een tunnel van de trein geslagen! Versla de <strong>kaper-leider</strong> op de locomotief voordat de trein de kapotte <strong>brug</strong> bereikt!",

    drawBackground(ctx, t) {
      drawScenery(ctx, 0);
      drawTrain(ctx, 0, t);
      G.drawKid(ctx, 60, ROOF, 0.75, G.soldierLook(), { adult: true, t });
      G.drawHelmet(ctx, 60, ROOF, 0.75);
    },

    start(api) {
      this.api = api;
      this.p = { x: 50, y: 0, vy: 0, hp: HP, invuln: 0, facing: 1, duck: false, safeX: 50 };
      this.aim = { x: 400, y: ROOF - 40 };
      this.cam = 0;
      this.scroll = 0;
      this.fire = 0;
      this.bullets = [];
      this.enemyShots = [];
      this.enemies = [];
      this.spawnedWagon = -1;
      this.tunnel = null;
      this.tunnelTimer = 3500;
      this.time = BRIDGE_MS;
      this.leader = null;
      this.flash = 0;
      this.popups = [];
      this.over = false;
      this.won = 0;
      this.jumpBuf = 0;
      this.speed = TRAIN_SPEED;
      G.fx.flat = true;
    },

    popup(text, x, y, color) {
      this.popups.push({ text, x, y, color, life: 800 });
    },

    gunPos() {
      return { x: this.p.x, y: ROOF + this.p.y - (this.p.duck ? 22 : 46) };
    },

    doFire() {
      if (this.over || this.won || this.fire > 0) return;
      this.fire = FIRE_MS;
      const g = this.gunPos();
      const ax = this.aim.x + this.cam, ay = this.aim.y;
      const d = Math.hypot(ax - g.x, ay - g.y) || 1;
      this.bullets.push({ x: g.x, y: g.y, vx: ((ax - g.x) / d) * BULLET_SPEED, vy: ((ay - g.y) / d) * BULLET_SPEED });
    },

    // SPACE (and ↑) jump; the mouse shoots
    onAction() { this.jumpBuf = 150; },
    onDirection(dx, dy, repeat) { if (dy < 0 && !repeat) this.jumpBuf = 150; },
    onPointer(x, y) { this.aim = { x, y }; this.doFire(); },
    onPointerMove(x, y) { this.aim = { x, y }; },

    hurt(text) {
      const p = this.p;
      if (p.invuln > 0 || this.over) return;
      p.hp--;
      p.invuln = INVULN_MS;
      this.flash = 300;
      this.popup(text, p.x - this.cam, ROOF + p.y - 90, "#ff6b6b");
      if (p.hp <= 0) {
        this.over = true;
        this.api.fail("Je bent van de trein gevallen. De kapers zijn ontsnapt.");
      }
    },

    spawnWagon(i) {
      // a couple of kidnappers climb out of the hatch of the next wagon
      const n = 1 + Math.min(2, Math.floor((i + 1) / 3));
      for (let k = 0; k < n; k++) {
        this.enemies.push({
          x: wagonX(i) + WAGON_W / 2 + (k - (n - 1) / 2) * 50,
          hp: ENEMY_HP,
          state: "emerge",
          timer: 500 + k * 500,
          up: 0,
          look: G.ENEMY_LOOK(),
          flash: 0,
        });
      }
    },

    update(dt, t) {
      if (this.over) return;
      const s = dt / 1000;
      const p = this.p;
      this.fire = Math.max(0, this.fire - dt);
      this.flash = Math.max(0, this.flash - dt);
      p.invuln = Math.max(0, p.invuln - dt);
      this.popups = G.updatePopups(this.popups, dt);
      this.scroll += this.speed * s;
      if (G.mouseDown) this.doFire();
      G.fx.setCamera(this.cam, 0);

      if (this.won) {
        // emergency brake: the train screeches to a halt just before the broken bridge
        this.won -= dt;
        const k = Math.min(1, (STOP_MS + 2200 - this.won) / STOP_MS);
        this.speed = TRAIN_SPEED * (1 - k);
        this.gapX -= this.speed * s;
        // the camera pans to the front of the locomotive (the ground moves along)
        const nc = Math.min(CAM_END, this.cam + 220 * s);
        this.gapX -= nc - this.cam;
        this.scroll += nc - this.cam;
        this.cam = nc;
        if (this.speed > 20) {
          if (Math.random() < 0.6) {
            const wx = G.pick([30, 100, 170, ...Array.from({ length: WAGONS }, (_, i) => wagonX(i) + G.pick([24, WAGON_W - 24]))]);
            const lx = (wx < 200 ? LOCO_X + wx : wx) - this.cam;
            if (lx > -10 && lx < W + 10) G.fx.sparks(lx, ROOF + 94, 6, "#ffcf5a");
          }
          G.fx.shake(1.5, 80);
        } else if (!this.stopped) {
          this.stopped = true;
          G.fx.shake(6, 400);
          this.popup("Net op tijd gestopt!", W / 2, 150, "#6ee07a");
        }
        for (const e of this.enemies) this.updateBody(e, dt);
        if (this.won <= 0) {
          this.over = true;
          this.api.complete();
        }
        return;
      }

      this.time -= dt;
      if (this.time <= 0) {
        this.over = true;
        this.api.fail("De trein reed de kapotte brug op... Te laat!");
        return;
      }

      // movement
      const grounded = p.y >= 0;
      p.duck = grounded && G.held.down;
      const mx = (G.held.right ? 1 : 0) - (G.held.left ? 1 : 0);
      if (!p.duck) p.x += mx * RUN * s;
      if (mx) p.facing = mx;
      const maxX = this.leader && this.leader.hp > 0 ? this.leader.x - 40 : WORLD_W - 20;
      p.x = G.clamp(p.x, 20, maxX);
      this.jumpBuf = Math.max(0, this.jumpBuf - dt);
      if ((this.jumpBuf > 0 || G.held.up) && grounded && !p.duck) {
        p.vy = -JUMP_V;
        this.jumpBuf = 0;
      }
      p.vy += GRAVITY * s;
      p.y = Math.min(0, p.y + p.vy * s);
      if (p.y >= 0) p.vy = 0;
      if (p.y >= 0 && overGap(p.x)) {
        this.hurt("GEVALLEN!");
        p.x = p.safeX;
        p.y = 0;
        if (this.over) return;
      } else if (p.y >= 0) p.safeX = p.x;
      this.cam = G.clamp(p.x - 180, 0, WORLD_W - W);

      // wagons ahead fill with kidnappers as you go
      const wagon = Math.min(WAGONS - 1, Math.floor(p.x / (WAGON_W + GAP)));
      if (p.x < LOCO_X && wagon + 1 > this.spawnedWagon && wagon + 1 < WAGONS) {
        this.spawnedWagon = wagon + 1;
        this.spawnWagon(wagon + 1);
      }
      if (!this.leader && p.x > LOCO_X - 140) {
        this.leader = { x: LOCO_X + LOCO_W - 40, hp: LEADER_HP, state: "aim", timer: 1400, flash: 0, look: { ...G.ENEMY_LOOK(), shirt: "#2a2a2a" } };
        this.popup("De kaper-leider!", W / 2, 120, "#ff8a3a");
      }

      // tunnels: warning, then the ceiling rushes past - duck!
      if (!this.tunnel) {
        this.tunnelTimer -= dt;
        if (this.tunnelTimer <= 0) {
          // a long tunnel or a short low bridge
          const bridge = Math.random() < 0.45;
          this.tunnel = { sx: W + TRAIN_SPEED * (TUNNEL_WARN / 1000), warn: TUNNEL_WARN, bridge, len: bridge ? 90 : TUNNEL_LEN };
          this.tunnelTimer = TUNNEL_EVERY[0] + Math.random() * (TUNNEL_EVERY[1] - TUNNEL_EVERY[0]);
          // some kidnappers duck in time, others don't
          for (const e of this.enemies) e.willDuck = Math.random() < 0.45;
        }
      } else {
        const tn = this.tunnel;
        tn.sx -= TRAIN_SPEED * s;
        tn.warn -= dt;
        const px = p.x - this.cam;
        if (px > tn.sx && px < tn.sx + tn.len && !p.duck) this.hurt(tn.bridge ? "BRUG! Bukken!" : "TUNNEL! Bukken!");
        for (const e of this.enemies) {
          if (e.dead) continue;
          const ex = e.x - this.cam;
          e.ducking = e.willDuck && ex > tn.sx - 140 && ex < tn.sx + tn.len + 20;
          if (ex > tn.sx && ex < tn.sx + tn.len && !e.ducking && e.up > 0.6) {
            // smashed off the roof
            e.dead = true;
            e.swept = { vx: -TRAIN_SPEED * 0.7, vy: -120, y: 0, rot: 0 };
            G.fx.bleed(ex, ROOF, 50, { n: 26, scale: 1.2, dir: Math.PI });
            G.fx.shake(3, 160);
            this.popup("Van de trein geslagen!", ex, ROOF - 90, "#ffd24a");
          }
        }
        if (tn.sx + tn.len < -20) {
          this.tunnel = null;
          for (const e of this.enemies) e.ducking = false;
        }
        if (this.over) return;
      }

      // kidnappers
      for (const e of this.enemies) {
        e.flash = Math.max(0, e.flash - dt);
        if (e.dead) {
          this.updateBody(e, dt);
          continue;
        }
        e.timer -= dt;
        if (e.ducking) {
          e.up = Math.max(0.25, e.up - dt / 200);
          continue;
        } else if (e.state !== "emerge" && e.up < 1) e.up = Math.min(1, e.up + dt / 300);
        if (e.state === "emerge") {
          if (e.timer <= 0) {
            e.up = Math.min(1, e.up + dt / 300);
            if (e.up >= 1) {
              e.state = "aim";
              e.timer = ENEMY_AIM;
            }
          }
        } else if (e.state === "aim" && e.timer <= 0 && e.up >= 1) {
          const dir = p.x < e.x ? -1 : 1;
          this.enemyShots.push({ x: e.x + dir * 20, y: ROOF - CHEST, vx: dir * ENEMY_SHOT });
          e.state = "aim";
          e.timer = ENEMY_AIM + Math.random() * 600;
        }
      }
      this.enemies = this.enemies.filter((e) => !e.gone);

      // leader with a minigun: aims, sweeps, reloads
      const L = this.leader;
      if (L && L.hp > 0) {
        L.flash = Math.max(0, L.flash - dt);
        // the leader ducks for tunnels and bridges
        const tn = this.tunnel, lx = L.x - this.cam;
        L.duck = !!tn && lx > tn.sx - 160 && lx < tn.sx + tn.len + 20;
        if (L.duck) L.timer = Math.max(L.timer, 600);
        L.timer -= dt;
        if (L.state === "aim" && L.timer <= 0) {
          L.state = "sweep";
          L.timer = 1300;
          L.burst = 0;
        } else if (L.state === "sweep") {
          L.burst -= dt;
          if (L.burst <= 0) {
            L.burst = 90;
            this.enemyShots.push({ x: L.x - 26, y: ROOF - CHEST + (Math.random() - 0.5) * 8, vx: -ENEMY_SHOT * 1.4 });
          }
          if (L.timer <= 0) {
            L.state = "reload";
            L.timer = 1600;
          }
        } else if (L.state === "reload" && L.timer <= 0) {
          L.state = "aim";
          L.timer = 900;
        }
      }

      // enemy bullets fly at chest height: ducking dodges them
      for (const b of this.enemyShots) {
        b.x += b.vx * s;
        if (Math.abs(b.x - p.x) < 10 && !p.duck && p.y > -30) {
          b.done = true;
          this.hurt("-1 ❤");
          if (this.over) return;
        }
        if (b.x < this.cam - 40 || b.x > this.cam + W + 40) b.done = true;
      }
      this.enemyShots = this.enemyShots.filter((b) => !b.done);

      // your bullets
      for (const b of this.bullets) {
        b.x += b.vx * s;
        b.y += b.vy * s;
        if (b.x < this.cam - 20 || b.x > this.cam + W + 20 || b.y < -20 || b.y > H) {
          b.done = true;
          continue;
        }
        for (const e of this.enemies) {
          if (e.dead || e.up < 0.6) continue;
          if (Math.abs(b.x - e.x) < 12 && b.y > ROOF - 70 * e.up && b.y < ROOF) {
            b.done = true;
            e.hp--;
            e.flash = 100;
            G.fx.bleed(e.x - this.cam, ROOF, 40, { n: 12, scale: 0.9, dir: Math.atan2(b.vy, b.vx) });
            if (e.hp <= 0) {
              e.dead = true;
              e.fall = 0;
              e.fallDir = b.vx > 0 ? 1 : -1;
              this.popup("RAAK", e.x - this.cam, ROOF - 80, "#6ee07a");
            }
            break;
          }
        }
        if (!b.done && L && L.hp > 0 && !L.duck && Math.abs(b.x - L.x) < 16 && b.y > ROOF - 90 && b.y < ROOF) {
          b.done = true;
          L.hp--;
          L.flash = 100;
          if (L.hp <= 0) {
            this.won = STOP_MS + 2200;
            this.gapX = LOCO_X + LOCO_W - CAM_END + 26 + STOP_DIST + (CAM_END - this.cam);
            this.enemyShots = [];
            this.tunnel = null;
            this.popup("NOODREM!", W / 2, 120, "#ffd24a");
          }
        }
      }
      this.bullets = this.bullets.filter((b) => !b.done);
    },

    // dead kidnappers: shot ones collapse on the roof, tunnel victims fly off the train
    updateBody(e, dt) {
      const s = dt / 1000;
      if (e.swept) {
        const w = e.swept;
        e.x += w.vx * s;
        w.vy += 900 * s;
        w.y += w.vy * s;
        w.rot -= 6 * s;
        if (w.y > 300) e.gone = true;
      } else e.fall = Math.min(1, (e.fall || 0) + dt / 350);
    },

    drawBody(ctx, e, sx, t) {
      if (e.swept) {
        ctx.save();
        ctx.translate(sx, ROOF - 30 + e.swept.y);
        ctx.rotate(e.swept.rot);
        G.drawKid(ctx, 0, 30, 0.72, e.look, { adult: true, t: 0, armAngle: -2.6, noBlood: true, noShadow: true });
        ctx.restore();
        return;
      }
      if (e.fall < 1) {
        ctx.save();
        ctx.translate(sx, ROOF);
        ctx.rotate(e.fallDir * e.fall * 1.5);
        G.drawKid(ctx, 0, 0, 0.72, e.look, { adult: true, t: 0, noBlood: true, noShadow: true, armAngle: -2 });
        ctx.restore();
        return;
      }
      G.drawKid(ctx, sx + e.fallDir * 18, ROOF, 0.72, e.look, { adult: true, t: 0, pose: "down", facing: e.fallDir });
    },

    render(ctx, t) {
      const p = this.p;
      const cam = this.cam;
      G.fx.setCamera(cam, 0);
      drawScenery(ctx, this.scroll);
      if (this.won) this.drawBrokenBridge(ctx, this.gapX, t);
      drawTrain(ctx, cam, t);
      G.fx.drawDecals(ctx);

      for (const e of this.enemies) {
        const sx = e.x - cam;
        if (sx < -60 || sx > W + 60) continue;
        if (e.dead) {
          this.drawBody(ctx, e, sx, t);
          continue;
        }
        ctx.save();
        ctx.beginPath();
        ctx.rect(sx - 40, 0, 80, ROOF);
        ctx.clip();
        const hand = G.drawKid(ctx, sx, ROOF + (1 - e.up) * 70, 0.72, e.look, {
          adult: true, t, facing: p.x < e.x ? -1 : 1, armAngle: -0.05, flash: e.flash > 0, angry: true, noBlood: true,
        });
        if (e.up >= 1) G.drawRifle(ctx, hand, p.x < e.x ? Math.PI : 0, p.x < e.x ? -1 : 1, 0.7);
        ctx.restore();
        if (e.state === "aim" && e.up >= 1) {
          const k = 1 - e.timer / ENEMY_AIM;
          ctx.fillStyle = "rgba(0,0,0,0.5)";
          ctx.fillRect(sx - 16, ROOF - 82, 32, 4);
          ctx.fillStyle = "#ff4040";
          ctx.fillRect(sx - 16, ROOF - 82, 32 * Math.max(0, k), 4);
        }
      }

      const L = this.leader;
      if (L) {
        const sx = L.x - cam;
        const hand = G.drawKid(ctx, sx, ROOF, 0.85, L.look, { adult: true, t, facing: -1, armAngle: 0, flash: L.flash > 0, pose: L.hp > 0 ? (L.duck ? "crawl" : "stand") : "down", angry: true });
        if (L.hp > 0 && !L.duck) {
          ctx.fillStyle = "#3a3a3a";
          ctx.fillRect(hand.x - 34, hand.y - 6, 36, 12);
          for (let k = 0; k < 3; k++) ctx.fillRect(hand.x - 46, hand.y - 5 + k * 4, 14, 2);
          if (L.state === "aim") {
            ctx.strokeStyle = "rgba(255,40,40,0.6)";
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(hand.x - 46, hand.y);
            ctx.lineTo(0, ROOF - CHEST);
            ctx.stroke();
          }
          ctx.fillStyle = "rgba(0,0,0,0.5)";
          ctx.fillRect(sx - 30, ROOF - 108, 60, 6);
          ctx.fillStyle = "#e05050";
          ctx.fillRect(sx - 30, ROOF - 108, 60 * (L.hp / LEADER_HP), 6);
          if (L.state === "reload") {
            ctx.fillStyle = "#6ee07a";
            ctx.font = "bold 11px Segoe UI, Roboto, sans-serif";
            ctx.textAlign = "center";
            ctx.fillText("HERLAADT — NU!", sx, ROOF - 114);
          }
        }
      }

      // player
      const px = p.x - cam;
      const fy = ROOF + p.y;
      const g = this.gunPos();
      const ang = Math.atan2(this.aim.y - g.y, this.aim.x - (g.x - cam));
      const facing = this.aim.x >= px ? 1 : -1;
      if (p.duck) {
        G.drawKid(ctx, px, fy, 0.75, G.soldierLook(), { adult: true, t: 0, pose: "crawl", flash: p.invuln > 0 });
      } else {
        const hand = G.drawKid(ctx, px, fy, 0.75, G.soldierLook(), { adult: true, t, facing, pose: G.held.left || G.held.right ? "walk" : "stand", flash: p.invuln > 0, armAngle: G.clamp(facing === 1 ? ang : Math.PI - ang, -1.4, 0.8) });
        G.drawHelmet(ctx, px, fy, 0.75, facing);
        G.drawRifle(ctx, hand, ang, facing, 0.75, this.fire > FIRE_MS / 2);
      }

      ctx.fillStyle = "#ffe066";
      for (const b of this.bullets) ctx.fillRect(b.x - cam - 2, b.y - 1, 5, 2);
      ctx.fillStyle = "#ff6040";
      for (const b of this.enemyShots) ctx.fillRect(b.x - cam - 4, b.y - 1.5, 8, 3);

      // tunnel
      const tn = this.tunnel;
      if (tn) {
        if (tn.warn > 0) G.drawBanner(ctx, tn.bridge ? "LAGE BRUG! Bukken met ↓" : "TUNNEL! Bukken met ↓", "#ffd24a", 90);
        if (tn.bridge) {
          // stone viaduct crossing low over the track
          ctx.fillStyle = "#6a6258";
          ctx.fillRect(tn.sx, ROOF - 120, tn.len, 56);
          ctx.fillStyle = "#4a443c";
          ctx.fillRect(tn.sx, ROOF - 70, tn.len, 6);
          ctx.strokeStyle = "rgba(0,0,0,0.25)";
          ctx.lineWidth = 1;
          for (let k = 0; k < 4; k++) {
            ctx.beginPath();
            ctx.moveTo(tn.sx, ROOF - 110 + k * 12);
            ctx.lineTo(tn.sx + tn.len, ROOF - 110 + k * 12);
            ctx.stroke();
          }
          ctx.fillStyle = "#5a4a3a";
          ctx.fillRect(tn.sx - 6, 0, tn.len + 12, ROOF - 120);
          ctx.fillStyle = "rgba(0,0,0,0.3)";
          ctx.fillRect(tn.sx, ROOF - 64, tn.len, H);
        } else {
          ctx.fillStyle = "#3a2a1a";
          ctx.fillRect(tn.sx, 0, tn.len, ROOF - 70);
          ctx.fillStyle = "#5a4a3a";
          ctx.fillRect(tn.sx - 14, 0, 14, ROOF - 40);
          ctx.fillStyle = "rgba(0,0,0,0.45)";
          ctx.fillRect(tn.sx, ROOF - 70, tn.len, H - ROOF + 70);
        }
      }

      if (this.flash > 0) {
        ctx.fillStyle = `rgba(200,40,40,${0.3 * (this.flash / 300)})`;
        ctx.fillRect(0, 0, W, H);
      }

      ctx.strokeStyle = "rgba(255,255,255,0.85)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(this.aim.x, this.aim.y, 9, 0, Math.PI * 2);
      ctx.stroke();

      // HUD
      ctx.fillStyle = "#ff6b6b";
      ctx.font = "18px Segoe UI, sans-serif";
      ctx.textAlign = "left";
      ctx.fillText("❤".repeat(Math.max(0, p.hp)), 12, 24);
      ctx.fillStyle = "rgba(0,0,0,0.45)";
      ctx.fillRect(W - 170, 12, 156, 10);
      ctx.fillStyle = this.time < 20000 ? "#ff5050" : "#ffd24a";
      ctx.fillRect(W - 170, 12, 156 * (1 - this.time / BRIDGE_MS), 10);
      ctx.fillStyle = "#fff";
      ctx.font = "bold 11px Segoe UI, Roboto, sans-serif";
      ctx.textAlign = "right";
      ctx.fillText(`BRUG over ${Math.ceil(this.time / 1000)}s`, W - 14, 36);
      if (this.won) G.drawBanner(ctx, this.stopped ? "Trein gestopt — net op tijd!" : "NOODREM!", this.stopped ? "#6ee07a" : "#ffd24a", 140);
      G.drawPopups(ctx, this.popups);
    },

    // the ravine with the collapsed bridge that the train stops in front of (gx = edge on screen)
    drawBrokenBridge(ctx, gx, t) {
      if (gx > W + 20) return;
      const top = ROOF + 92;
      const g = ctx.createLinearGradient(0, top, 0, H);
      g.addColorStop(0, "#5a4430");
      g.addColorStop(1, "#1a120c");
      ctx.fillStyle = g;
      ctx.fillRect(gx, top, W - gx + 10, H - top);
      ctx.fillStyle = "#3a6a8a";
      ctx.fillRect(gx + 30, H - 14, W, 14);
      ctx.fillStyle = "rgba(255,255,255,0.3)";
      for (let k = 0; k < 6; k++) ctx.fillRect(gx + 40 + ((k * 70 + t * 30) % (W - gx)), H - 9, 16, 2);
      // the bridge deck snapped off and hanging down
      ctx.save();
      ctx.translate(gx, top);
      ctx.rotate(0.9);
      ctx.fillStyle = "#4a4a50";
      ctx.fillRect(0, -6, 70, 8);
      ctx.strokeStyle = "#3a3a40";
      ctx.lineWidth = 2;
      for (let k = 0; k < 70; k += 14) {
        ctx.beginPath();
        ctx.moveTo(k, 2);
        ctx.lineTo(k + 7, 14);
        ctx.lineTo(k + 14, 2);
        ctx.stroke();
      }
      ctx.restore();
      // rails ending in the air
      ctx.fillStyle = "#777";
      ctx.fillRect(gx - 200, top - 4, 210, 3);
      ctx.fillStyle = "#c03030";
      ctx.fillRect(gx - 6, top - 30, 4, 26);
      ctx.fillStyle = "#e0e0e0";
      ctx.fillRect(gx - 16, top - 34, 24, 8);
    },

    hud() {
      return `Gekaapte trein · brug over ${Math.ceil(this.time / 1000)}s`;
    },
  };
})();
