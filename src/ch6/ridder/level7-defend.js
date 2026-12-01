(() => {
  const { W, H } = G;
  const sx = G.sx, wx = G.wx;
  const WALL_TOP = 50, WALL_BOT = 150;
  const LADDERS = [90, 210, 330, 450];
  const CLIMB_MS = 2600;
  const BREACH_MS = 6500;
  const MAX_BREACH = 4;
  const OIL_CD = 7000;
  const WAVES = [8, 11, 14];

  function drawWalls(ctx, t, L) {
    // the field below
    ctx.fillStyle = "#3a4428";
    ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = "#34402a";
    for (let i = 0; i < 40; i++) ctx.fillRect((i * 79) % W, WALL_BOT + 20 + ((i * 53) % 260), 20, 4);
    // wall walk you stand on
    ctx.fillStyle = "#6e6a62";
    ctx.fillRect(0, WALL_TOP - 6, W, WALL_BOT - WALL_TOP + 6);
    ctx.fillStyle = "#7a766e";
    for (let x = 0; x < W; x += 30) ctx.fillRect(x, WALL_BOT - 4, 18, 12);
    ctx.fillStyle = "#5a564e";
    ctx.fillRect(0, WALL_TOP - 6, W, 8);
    LADDERS.forEach((x, i) => {
      // the ladder top and the oil cauldron next to it
      ctx.strokeStyle = "#7a5a32";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(x - 9, WALL_BOT);
      ctx.lineTo(x - 9, WALL_BOT + 70);
      ctx.moveTo(x + 9, WALL_BOT);
      ctx.lineTo(x + 9, WALL_BOT + 70);
      ctx.stroke();
      const ready = !L || L.oil[i] <= 0;
      ctx.fillStyle = "#2a2a2a";
      ctx.beginPath();
      ctx.arc(x + 26, WALL_BOT - 22, 11, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = ready ? `rgba(255,${150 + 40 * Math.sin(t * 6 + i)},40,0.9)` : "#3a2a1a";
      ctx.beginPath();
      ctx.arc(x + 26, WALL_BOT - 22, 7, 0, Math.PI * 2);
      ctx.fill();
    });
    // the castle behind you
    ctx.fillStyle = "#4a463e";
    ctx.fillRect(0, 0, W, WALL_TOP - 6);
  }

  G.WARRIOR_LEVELS.ridder[7] = {
    title: "Level 7 — Het kasteel verdedigen (47 jaar)",
    intro:
      "Je bent 47. Nu is het <strong>jouw kasteel</strong> dat wordt aangevallen! De vijand zet <strong>ladders</strong> tegen de muur.<br>" +
      "Gooi <strong>speren</strong> (klik) naar beneden, hak klimmers van de muur (SPATIE) en giet <strong>kokende olie</strong> over een ladder: sta bij de pot en druk <strong>SPATIE</strong> + <strong>↓</strong>.<br>" +
      `Als er <strong>${MAX_BREACH}</strong> vijanden het kasteel in komen, is het verloren. Hou 3 golven tegen. <strong>B</strong> = schild.`,

    drawBackground(ctx, t) {
      drawWalls(ctx, t, null);
    },

    start(api) {
      this.api = api;
      wx.setupTop(this, { kind: "ridder", arena: { x: 16, y: WALL_TOP + 10, w: W - 32, h: WALL_BOT - WALL_TOP - 10 }, x: W / 2, y: 110, hp: 7, keepAction: true });
      this.failMsg = "Je bent gevallen op de muren van je eigen kasteel.";
      this.missile = { ...wx.MISSILES.ridder, cost: 22, cd: 450 };
      this.oil = LADDERS.map(() => 0);
      this.oilFx = [];
      this.breach = 0;
      this.wave = 0;
      this.toSpawn = 0;
      this.spawnT = 1500;
      this.waveDelay = 1200;
    },

    onAction() {
      if (this.over || this.won) return;
      const p = this.p;
      // boiling oil when standing at a cauldron and pressing down
      if (G.held.down) {
        const i = LADDERS.findIndex((x) => Math.abs(x + 26 - p.x) < 30);
        if (i >= 0 && this.oil[i] <= 0) {
          this.oil[i] = OIL_CD;
          this.oilFx.push({ x: LADDERS[i], t: 900 });
          G.fx.shake(3, 200);
          for (const e of this.enemies) if (!e.dead && Math.abs(e.x - LADDERS[i]) < 34 && e.state !== "wall") sx.damageEnemy(this, e, 20);
          return;
        }
      }
      sx.punch(this);
    },

    spawnAttacker() {
      const ladder = G.randInt(LADDERS.length);
      const archer = Math.random() < 0.2;
      const e = wx.spawn(this, "custom", 40 + Math.random() * (W - 80), H - 20, "ridder", {
        hp: archer ? 3 : 5, maxHp: archer ? 3 : 5, human: true, r: 12, ladder, archer, state: archer ? "shoot" : "walk", t: 0, fireT: 2000 + Math.random() * 1500,
      });
      e.look = wx.foeLook("ridder", { shirt: "#3a4a6a" });
      e.weapon = archer ? "bow" : "sword";
      e.shield = archer ? null : "heater";
      e.tabard = "#2a3a7a";
      e.update = (L, q, dt) => this.updateAttacker(q, dt);
      const draw = e.draw;
      e.draw = (ctx, q, t, L) => {
        if (q.state === "climb") {
          wx.drawWarrior(ctx, q.x, q.y, 0.48, "ridder", { look: q.look, facing: 1, pose: "stand", t, armAngle: -1.4 + Math.sin(t * 10) * 0.3, flash: q.flash > 0, weapon: null, shield: null });
          return;
        }
        draw(ctx, q, t, L);
      };
    },

    updateAttacker(e, dt) {
      const s = dt / 1000, p = this.p;
      e.facing = p.x >= e.x ? 1 : -1;
      if (e.state === "shoot") {
        // archers stay in the field and shoot at you
        if (e.y > 330) e.y -= 30 * s;
        e.fireT -= dt;
        if (e.fireT <= 0) {
          e.fireT = 2600 + Math.random() * 1200;
          const a = Math.atan2(p.y - 22 - (e.y - 26), p.x - e.x);
          this.shots.push({ x: e.x, y: e.y - 26, vx: Math.cos(a) * 300, vy: Math.sin(a) * 300, kind: "arrow", life: 2000 });
        }
        return;
      }
      if (e.state === "walk") {
        const tx = LADDERS[e.ladder], ty = WALL_BOT + 70;
        const d = Math.hypot(tx - e.x, ty - e.y) || 1;
        e.x += ((tx - e.x) / d) * 60 * s;
        e.y += ((ty - e.y) / d) * 60 * s;
        if (d < 4) {
          e.state = "climb";
          e.t = 0;
        }
      } else if (e.state === "climb") {
        e.t += dt;
        e.y = WALL_BOT + 70 - (e.t / CLIMB_MS) * 70;
        if (e.t >= CLIMB_MS) {
          e.state = "wall";
          e.y = WALL_BOT - 14;
          e.t = 0;
          e.mw = 0;
        }
      } else if (e.state === "wall") {
        // on the wall: fight you, or run into the castle
        e.t += dt;
        const d = Math.hypot(p.x - e.x, p.y - e.y) || 1;
        if (d > 36) {
          e.x += ((p.x - e.x) / d) * 70 * s;
          e.y += ((p.y - e.y) / d) * 70 * s;
          e.y = G.clamp(e.y, WALL_TOP + 20, WALL_BOT - 10);
        }
        if (e.mw > 0) {
          e.mw -= dt;
          if (e.mw <= 0) {
            e.swingAnim = 180;
            if (d < 52) sx.hurtPlayer(this, 1, undefined, e);
          }
        } else if (d < 44) {
          e.meleeT = (e.meleeT || 0) - dt;
          if (e.meleeT <= 0) {
            e.meleeT = 1100;
            e.mw = 450;
          }
        }
        e.swingAnim = Math.max(0, (e.swingAnim || 0) - dt);
        if (e.t > BREACH_MS) {
          e.dead = true;
          e.vanish = true;
          this.breach++;
          sx.popup(this, `Een vijand is binnen! (${this.breach}/${MAX_BREACH})`, e.x, e.y - 50, "#ff4040");
          if (this.breach >= MAX_BREACH) {
            this.over = true;
            this.api.fail("Te veel vijanden zijn het kasteel binnengedrongen.");
          }
        }
      }
      e.x += e.kx * s;
      e.y += e.ky * s;
      e.kx *= 1 - Math.min(1, 6 * s);
      e.ky *= 1 - Math.min(1, 6 * s);
      // knocked off the wall top
      if (e.state === "wall" && e.y > WALL_BOT + 4) {
        sx.damageEnemy(this, e, 99);
        sx.popup(this, "Van de muur!", e.x, e.y - 40, "#ffe066");
      }
    },

    update(dt) {
      if (this.over) return;
      if (sx.updateWin(this, dt)) return;
      sx.updatePlayer(this, dt);
      sx.updateEnemies(this, dt);
      sx.updateProjectiles(this, dt);
      if (this.over) return;
      this.oil = this.oil.map((o) => Math.max(0, o - dt));
      for (const f of this.oilFx) f.t -= dt;
      this.oilFx = this.oilFx.filter((f) => f.t > 0);
      if (!this.toSpawn && !this.enemies.length) {
        this.waveDelay -= dt;
        if (this.waveDelay <= 0) {
          if (this.wave >= WAVES.length) {
            this.won = 2800;
            sx.popup(this, "De vijand trekt zich terug!", W / 2, 120, "#ffe066");
            return;
          }
          this.toSpawn = WAVES[this.wave];
          sx.popup(this, `Golf ${this.wave + 1}/3`, W / 2, 220, "#ff8a3a");
          this.wave++;
          this.waveDelay = 2500;
        }
      }
      this.spawnT -= dt;
      if (this.toSpawn && this.spawnT <= 0) {
        this.spawnT = 1500 - this.wave * 200;
        this.toSpawn--;
        this.spawnAttacker();
      }
    },

    render(ctx, t) {
      drawWalls(ctx, t, this);
      for (const f of this.oilFx) {
        const k = f.t / 900;
        ctx.fillStyle = `rgba(230,140,40,${0.7 * k})`;
        ctx.fillRect(f.x - 16, WALL_BOT, 32, 80 * (1 - k) + 20);
        ctx.fillStyle = `rgba(240,240,240,${0.3 * k})`;
        ctx.beginPath();
        ctx.arc(f.x, WALL_BOT + 80, 30 * (1.5 - k), 0, Math.PI * 2);
        ctx.fill();
      }
      sx.renderCombat(ctx, this, t);
      if (this.won) G.drawBanner(ctx, "Kasteel verdedigd!", "#ffe066", 260);
      sx.drawHud(ctx, this, `Golf ${Math.min(this.wave, 3)}/3 · binnengedrongen ${this.breach}/${MAX_BREACH}`);
    },

    hud() {
      return `Verdediging · golf ${Math.min(this.wave, 3)}/3`;
    },
  };
})();
