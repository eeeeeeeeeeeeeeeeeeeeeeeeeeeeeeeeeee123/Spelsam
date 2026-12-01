(() => {
  const { W, H } = G;
  const sx = G.sx, wx = G.wx;
  const HP = 90;
  const BREATH_MS = 1700;
  const EXPOSED_MS = 1800;
  const FIREBALL_WARN = 1100;

  function drawRuins(ctx, t) {
    ctx.fillStyle = "#2a2622";
    ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = "#322e28";
    for (let x = 16; x < W; x += 44) for (let y = 44; y < H; y += 44) if (((x + y) / 44) % 2) ctx.fillRect(x, y, 44, 44);
    // scorch marks and bones
    ctx.fillStyle = "rgba(0,0,0,0.25)";
    for (let i = 0; i < 9; i++) {
      ctx.beginPath();
      ctx.ellipse((i * 113) % W, 120 + ((i * 71) % 300), 30, 12, i, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = "#c8c0b0";
    for (let i = 0; i < 6; i++) ctx.fillRect((i * 151 + 40) % W, 160 + ((i * 89) % 260), 12, 3);
    // broken walls around the arena
    ctx.fillStyle = "#4a443c";
    ctx.fillRect(0, 36, W, 10);
    ctx.fillRect(0, H - 10, W, 10);
  }

  function drawDragon(ctx, d, t) {
    const f = d.facing;
    const fly = d.state === "fly" ? 1 : 0;
    const lift = fly * 60;
    // shadow on the ground
    ctx.fillStyle = `rgba(0,0,0,${fly ? 0.35 : 0.25})`;
    ctx.beginPath();
    ctx.ellipse(d.x, d.y + 30, 90, 22, 0, 0, Math.PI * 2);
    ctx.fill();
    if (fly && d.alt > 0.8) return; // high in the sky: only the shadow
    ctx.save();
    ctx.translate(d.x, d.y - lift);
    ctx.scale(f, 1);
    const body = d.flash > 0 ? "#fff" : "#5a1a14";
    const belly = d.exposed > 0 ? `rgba(255,${160 + 60 * Math.sin(t * 14)},60,1)` : "#8a5a3a";
    // wings
    const flap = Math.sin(t * (fly ? 9 : 2)) * (fly ? 30 : 8);
    ctx.fillStyle = "#3a1010";
    for (const side of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(-10, -30);
      ctx.lineTo(-40, -90 - flap * side * 0.3 - 10);
      ctx.lineTo(30, -70 - flap * 0.4);
      ctx.lineTo(20, -30);
      ctx.fill();
    }
    // tail
    ctx.strokeStyle = body;
    ctx.lineWidth = 14;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(-50, 0);
    ctx.quadraticCurveTo(-100, 10 + Math.sin(t * 3) * 10, -130, -10 + (d.swipe > 0 ? -30 : 0));
    ctx.stroke();
    ctx.lineCap = "butt";
    // legs
    ctx.fillStyle = body;
    for (const lx of [-30, 30]) ctx.fillRect(lx - 8, 10, 16, 26);
    // body
    ctx.fillStyle = body;
    ctx.beginPath();
    ctx.ellipse(0, -10, 62, 34, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = belly;
    ctx.beginPath();
    ctx.ellipse(6, 4, 40, 18, 0, 0, Math.PI * 2);
    ctx.fill();
    // neck and head (rears up during the breath)
    const rear = d.state === "breath" ? -26 : d.exposed > 0 ? -34 : 0;
    ctx.strokeStyle = body;
    ctx.lineWidth = 20;
    ctx.beginPath();
    ctx.moveTo(40, -20);
    ctx.quadraticCurveTo(70, -50 + rear, 90, -40 + rear);
    ctx.stroke();
    ctx.fillStyle = body;
    ctx.beginPath();
    ctx.ellipse(100, -40 + rear, 22, 13, 0.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#ffcc20";
    ctx.beginPath();
    ctx.arc(104, -46 + rear, 3.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#e8e0c8";
    for (const hx of [88, 96]) {
      ctx.beginPath();
      ctx.moveTo(hx, -50 + rear);
      ctx.lineTo(hx - 8, -66 + rear);
      ctx.lineTo(hx + 4, -52 + rear);
      ctx.fill();
    }
    ctx.restore();
  }

  G.WARRIOR_LEVELS.ridder[10] = {
    title: "Level 10 — Eindbaas: de draak (50 jaar)",
    intro:
      "Je bent 50. Een <strong>draak</strong> terroriseert het koninkrijk. Alleen de dapperste ridder kan hem verslaan: jij.<br>" +
      "Zijn schubben zijn keihard. Alleen zijn <strong>buik</strong> is kwetsbaar: die <strong>gloeit</strong> even na zijn <strong>vuuradem</strong>. Je <strong>schild (B)</strong> houdt het vuur maar kort tegen. Rood <strong>!</strong> = klauwaanval van voren.<br>" +
      "Als hij opvliegt, regent het <strong>vuurballen</strong> (rode cirkels). " + wx.controls("ridder"),

    drawBackground(ctx, t) {
      drawRuins(ctx, t);
    },

    start(api) {
      this.api = api;
      wx.setupTop(this, { kind: "ridder", x: W / 2, y: H - 60, hp: 7 });
      this.failMsg = "De draak heeft je verbrand.";
      this.d = { x: W / 2, y: 150, hp: HP, facing: 1, state: "walk", timer: 2500, flash: 0, exposed: 0, swipe: 0, alt: 0, goal: null, breathA: 0, cycles: 0 };
      this.fireballs = [];
      this.belly = null;
      this.flameTick = 0;
    },

    // the belly is only a target while it glows
    makeBelly() {
      const d = this.d;
      this.belly = sx.spawn(this, "custom", d.x, d.y + 26, { hp: d.hp, maxHp: HP, r: 34, vanish: true, bleeds: true, draw: () => {}, drawDead: () => {} });
    },

    blastHits(b) {
      const d = this.d;
      if (d.state === "fly" && d.alt > 0.4) return false;
      // armoured scales: spears bounce off
      if (Math.abs(b.x - d.x) < 70 && Math.abs(b.y - (d.y - 10)) < 40) {
        G.fx.sparks(b.x, b.y, 4, "#ffd27a");
        return true;
      }
      return false;
    },

    onEnemyDown(e) {
      if (e === this.belly && e.hp <= 0 && !this.won) {
        this.d.hp = 0;
        this.slain();
      }
    },

    slain() {
      this.won = 3800;
      this.d.state = "dead";
      this.fireballs = [];
      G.fx.shake(12, 900);
      G.fx.bleed(this.d.x, this.d.y + 10, 30, { n: 50, scale: 2.2 });
      G.fx.pool(this.d.x, this.d.y + 30, 60);
      sx.popup(this, "DE DRAAK IS VERSLAGEN!", W / 2, 110, "#ffe066");
    },

    update(dt, t) {
      if (this.over) return;
      if (sx.updateWin(this, dt)) return;
      const s = dt / 1000;
      const p = this.p, d = this.d;
      sx.updatePlayer(this, dt);
      d.flash = Math.max(0, d.flash - dt);
      d.swipe = Math.max(0, d.swipe - dt);
      d.timer -= dt;
      d.facing = p.x >= d.x ? 1 : -1;
      const head = { x: d.x + d.facing * 100, y: d.y - 40 };
      if (d.state === "walk") {
        if (!d.goal || Math.hypot(d.goal.x - d.x, d.goal.y - d.y) < 8) d.goal = { x: 120 + Math.random() * (W - 240), y: 120 + Math.random() * 120 };
        const dd = Math.hypot(d.goal.x - d.x, d.goal.y - d.y) || 1;
        d.x += ((d.goal.x - d.x) / dd) * 55 * s;
        d.y += ((d.goal.y - d.y) / dd) * 55 * s;
        // tail swipe when you sneak behind it
        const behind = (p.x - d.x) * d.facing < -30 && Math.abs(p.y - d.y) < 80 && Math.abs(p.x - d.x) < 150;
        if (behind && d.swipe <= 0) {
          d.swipe = 500;
          sx.hurtPlayer(this, 1, "Staartklap! -1 ❤", { x: d.x - d.facing * 120, y: d.y });
        }
        // claw swipe when you stand in front of it
        const front = (p.x - d.x) * d.facing > 20 && Math.hypot(p.x - d.x, p.y - d.y) < 120;
        d.clawT = (d.clawT || 0) - dt;
        if (d.claw > 0) {
          d.claw -= dt;
          if (d.claw <= 0) {
            d.clawT = 1600;
            if (front) sx.hurtPlayer(this, 2, "Klauw! -2 ❤", d);
          }
        } else if (front && d.clawT <= 0) d.claw = 550;
        if (d.timer <= 0) {
          d.cycles++;
          if (d.cycles % 3 === 0) {
            d.state = "fly";
            d.timer = 5200;
            d.alt = 0;
          } else {
            d.state = "breath";
            d.timer = BREATH_MS;
            d.breathA = Math.atan2(p.y - 22 - head.y, p.x - head.x) - 0.6 * d.facing;
          }
        }
      } else if (d.state === "breath") {
        // a sweeping cone of fire
        d.breathA += 0.7 * d.facing * (s / (BREATH_MS / 1000));
        const pa = Math.atan2(p.y - 22 - head.y, p.x - head.x);
        const pd = Math.hypot(p.x - head.x, p.y - 22 - head.y);
        const diff = Math.atan2(Math.sin(pa - d.breathA), Math.cos(pa - d.breathA));
        this.flameTick -= dt;
        if (pd < 260 && Math.abs(diff) < 0.28 && this.flameTick <= 0) {
          this.flameTick = 260;
          // the shield holds the fire back for a short while only
          if (sx.blocking(this) && (head.x - p.x) * p.facing > -12) {
            p.stamina = Math.max(0, p.stamina - 34);
            G.fx.sparks(p.x + p.facing * 14, p.y - 28, 4, "#ffb040");
            if (p.stamina <= 0) sx.popup(this, "Je schild gloeit! Wegwezen!", p.x, p.y - 50, "#ff8a3a");
          } else sx.hurtPlayer(this, 1, "VUUR! -1 ❤");
        }
        if (d.timer <= 0) {
          d.state = "exposed";
          d.timer = EXPOSED_MS;
          d.exposed = EXPOSED_MS;
          this.makeBelly();
          sx.popup(this, "Zijn buik gloeit: NU!", d.x, d.y - 90, "#ffe066");
        }
      } else if (d.state === "exposed") {
        d.exposed -= dt;
        if (this.belly && !this.belly.dead) {
          this.belly.x = d.x + d.facing * 6;
          this.belly.y = d.y + 26;
          if (this.belly.hp < d.hp) {
            d.hp = this.belly.hp;
            d.flash = 120;
          }
        }
        if (d.hp <= 0) return this.slain();
        if (d.timer <= 0) {
          d.exposed = 0;
          if (this.belly && !this.belly.dead) {
            this.belly.dead = true;
          }
          this.belly = null;
          d.state = "walk";
          d.timer = d.hp < HP / 2 ? 1500 : 2300;
        }
      } else if (d.state === "fly") {
        d.alt = Math.min(1, d.alt + s * 1.2);
        if (d.timer < 1200) d.alt = Math.max(0, d.timer / 1200);
        if (d.alt > 0.9 && Math.random() < s * (d.hp < HP / 2 ? 2.6 : 1.8))
          this.fireballs.push({ x: G.clamp(p.x + (Math.random() - 0.5) * 140, 30, W - 30), y: G.clamp(p.y + (Math.random() - 0.5) * 90, 60, H - 20), warn: FIREBALL_WARN });
        if (d.timer < 1200 && !d.landed) {
          d.landed = true;
          d.x = G.clamp(p.x + (Math.random() - 0.5) * 200, 120, W - 120);
          d.y = G.clamp(p.y - 120, 110, 260);
        }
        if (d.timer <= 0) {
          d.state = "walk";
          d.landed = false;
          d.timer = 2200;
          G.fx.shake(8, 400);
          if (Math.hypot(p.x - d.x, p.y - d.y) < 110) sx.hurtPlayer(this, 1, "Schokgolf! -1 ❤", d);
        }
      }
      for (const fb of this.fireballs) {
        fb.warn -= dt;
        if (fb.warn <= 0 && !fb.done) {
          fb.done = true;
          this.booms.push({ x: fb.x, y: fb.y, r: 34, life: 380 });
          if (Math.hypot(p.x - fb.x, p.y - fb.y) < 34) sx.hurtPlayer(this, 1, "Vuurbal! -1 ❤", sx.blocking(this) ? { x: p.x + p.facing * 10, y: p.y } : null);
        }
      }
      this.fireballs = this.fireballs.filter((fb) => !fb.done);
      // walking into the dragon pushes you away
      if (d.state !== "fly" && Math.hypot(p.x - d.x, p.y - d.y) < 60) {
        const dd = Math.hypot(p.x - d.x, p.y - d.y) || 1;
        p.x += ((p.x - d.x) / dd) * 160 * s;
        p.y += ((p.y - d.y) / dd) * 160 * s;
      }
      sx.updateEnemies(this, dt);
      sx.updateProjectiles(this, dt);
    },

    render(ctx, t) {
      drawRuins(ctx, t);
      const d = this.d;
      for (const fb of this.fireballs) {
        ctx.strokeStyle = `rgba(255,60,30,${0.5 + 0.4 * Math.sin(t * 20)})`;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.ellipse(fb.x, fb.y, 34, 18, 0, 0, Math.PI * 2);
        ctx.stroke();
        const k = Math.max(0, fb.warn / FIREBALL_WARN);
        ctx.fillStyle = "rgba(255,150,40,0.9)";
        ctx.beginPath();
        ctx.arc(fb.x, fb.y - k * 300, 7, 0, Math.PI * 2);
        ctx.fill();
      }
      if (d.state === "dead") {
        ctx.save();
        ctx.globalAlpha = 0.9;
        drawDragon(ctx, { ...d, state: "walk", exposed: 0 }, 0);
        ctx.restore();
      } else drawDragon(ctx, d, t);
      if (d.claw > 0) {
        ctx.strokeStyle = `rgba(255,40,40,${0.5 + 0.4 * Math.sin(t * 25)})`;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(d.x + d.facing * 60, d.y + 10, 60, -0.9, 0.9);
        ctx.stroke();
        ctx.fillStyle = "#ff4040";
        ctx.font = "bold 20px Segoe UI, sans-serif";
        ctx.textAlign = "center";
        ctx.fillText("!", d.x + d.facing * 70, d.y - 60);
      }
      if (d.state === "breath") {
        const head = { x: d.x + d.facing * 100, y: d.y - 66 };
        for (let i = 0; i < 18; i++) {
          const dist = 20 + i * 14;
          const a = d.breathA + (Math.random() - 0.5) * 0.22;
          ctx.fillStyle = `rgba(255,${210 - i * 9},40,${0.85 - i * 0.04})`;
          ctx.beginPath();
          ctx.arc(head.x + Math.cos(a) * dist, head.y + 26 + Math.sin(a) * dist, 6 + i * 1.7, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      sx.renderCombat(ctx, this, t);
      if (d.state !== "dead") sx.drawBossBar(ctx, "DE DRAAK", d.hp, HP, "#c03020");
      if (this.won) G.drawBanner(ctx, "De draak is verslagen!", "#ffe066", 200);
      sx.drawHud(ctx, this);
    },

    hud() {
      return `De draak ${Math.max(0, this.d.hp)}/${HP}`;
    },
  };
})();
