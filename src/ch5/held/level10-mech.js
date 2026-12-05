(() => {
  const { W, H } = G;
  const sx = G.sx;
  const ARENA = { x: 16, y: 190, w: W - 32, h: 250 };
  const ARM_HP = 40;
  const COCKPIT_HP = 46;
  const MISSILE_WARN = 1100;

  function drawRoof(ctx, t) {
    const g = ctx.createLinearGradient(0, 0, 0, 200);
    g.addColorStop(0, "#0a0c12");
    g.addColorStop(1, "#2a1a1a");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);
    // burning city below the edge
    for (let i = 0; i < 14; i++) {
      ctx.fillStyle = "#16161a";
      ctx.fillRect(i * 40, 120 + ((i * 37) % 50), 34, 80);
      ctx.fillStyle = `rgba(255,${100 + ((i * 53) % 80)},30,${0.15 + 0.1 * Math.sin(t * 3 + i)})`;
      ctx.beginPath();
      ctx.arc(i * 40 + 17, 130 + ((i * 37) % 50), 18, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = "#2c2e32";
    ctx.fillRect(ARENA.x, ARENA.y - 10, ARENA.w, ARENA.h + 10);
    ctx.fillStyle = "#34363c";
    for (let x = ARENA.x; x < ARENA.x + ARENA.w; x += 46) ctx.fillRect(x, ARENA.y - 10, 2, ARENA.h + 10);
    ctx.fillStyle = "#5a5e66";
    ctx.fillRect(ARENA.x, ARENA.y - 14, ARENA.w, 5);
    // helipad
    ctx.strokeStyle = "rgba(230,220,200,0.25)";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(W / 2, 330, 60, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = "rgba(230,220,200,0.25)";
    ctx.font = "bold 50px Segoe UI, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("H", W / 2, 348);
  }

  G.SIDE_LEVELS.held[10] = {
    blockHint: true,
    title: "Level 10 — Eindduel: de mega-mech (40 jaar)",
    intro:
      "Je bent 40. De schurk is terug, in een <strong>gigantische mega-mech</strong>, en sloopt de stad. Laatste gevecht op het dak van de hoogste toren!<br>" +
      "Sloop eerst de <strong>kanonarm</strong> en de <strong>raketarm</strong>. Daarna ligt de <strong>cockpit</strong> open, maar dan gebruikt de mech zijn <strong>vlammenwerper</strong>. Sloop de cockpit en de mech ontploft, met de schurk erin.<br>" +
      "Raketten landen op de rode cirkels. Laserogen = <strong>muis vasthouden</strong>, <strong>SPATIE</strong> = vuistslag.",

    drawBackground(ctx, t) {
      drawRoof(ctx, t);
    },

    start(api) {
      this.api = api;
      sx.setup(this, { arena: ARENA });
      Object.assign(this, sx.inputs(this));
      this.failMsg = "De mega-mech heeft je verpletterd. De stad valt.";
      this.p = sx.newPlayer(W / 2, 380, "held", { hp: 8, laser: true });
      this.aim = { x: W / 2, y: 140 };
      this.mech = { x: W / 2, y: 110, t: 0, flame: null, flameT: 4000, alive: true };
      this.missiles = [];
      const part = (kind, dx, dy, hp) =>
        sx.spawn(this, "custom", this.mech.x + dx, this.mech.y + dy, {
          kind, dx, dy, hp, maxHp: hp, r: 22, robot: true, fireT: kind === "cannon" ? 1800 : 3200, vanish: false,
          draw: () => {},
          drawDead: () => {},
        });
      this.cannon = part("cannon", -86, 70, ARM_HP);
      this.pod = part("pod", 86, 70, ARM_HP);
      this.cockpit = null;
      this.pilot = null;
      this.phase = "arms";
    },

    // the mech's body soaks up the laser
    beamTargets(x, y) {
      const m = this.mech;
      if (m.alive && this.phase === "arms" && Math.abs(x - m.x) < 60 && y > m.y - 40 && y < m.y + 70) return { hit() {} };
      return null;
    },

    onEnemyDown(e) {
      const m = this.mech;
      if (e === this.cannon || e === this.pod) {
        G.fx.shake(7, 300);
        this.booms.push({ x: e.x, y: e.y - 20, r: 40, life: 500 });
        sx.popup(this, e === this.cannon ? "Kanonarm eraf!" : "Raketarm eraf!", e.x, e.y - 40, "#6ee07a");
        if (this.cannon.dead && this.pod.dead) {
          this.phase = "cockpit";
          this.cockpit = sx.spawn(this, "custom", m.x, m.y + 40, { kind: "cockpit", dx: 0, dy: 40, hp: COCKPIT_HP, maxHp: COCKPIT_HP, r: 24, robot: true, draw: () => {}, drawDead: () => {} });
          sx.popup(this, "De cockpit ligt open!", W / 2, 180, "#ffd24a");
        }
      } else if (e === this.cockpit) {
        m.alive = false;
        m.flame = null;
        this.phase = "done";
        G.fx.shake(12, 800);
        for (let i = 0; i < 6; i++) this.booms.push({ x: m.x + (Math.random() - 0.5) * 120, y: m.y + (Math.random() - 0.5) * 80, r: 50, life: 600 + i * 80 });
        // the mech goes down with the villain in it: that is the end of the fight
        this.missiles = [];
        this.shots = [];
        this.won = 3600;
        sx.popup(this, "De mega-mech ontploft! De schurk is verslagen. De stad is gered!", W / 2, 180, "#6ee07a");
      } else if (e === this.pilot) {
        this.won = 3600;
        sx.popup(this, "De schurk is verslagen. De stad is gered!", W / 2, 180, "#6ee07a");
      }
    },

    update(dt, t) {
      if (this.over) return;
      if (sx.updateWin(this, dt)) return;
      const s = dt / 1000;
      const m = this.mech;
      const p = this.p;
      sx.updatePlayer(this, dt);
      if (m.alive) {
        m.t += s;
        m.x = W / 2 + Math.sin(m.t * 0.45) * 150;
        for (const e of [this.cannon, this.pod, this.cockpit]) {
          if (!e || e.dead) continue;
          e.x = m.x + e.dx;
          e.y = m.y + e.dy + 22;
          e.flash = Math.max(0, e.flash - dt);
          e.fireT -= dt;
        }
        // cannon: a spread of bullets
        if (!this.cannon.dead && this.cannon.fireT <= 0) {
          this.cannon.fireT = 1900;
          const a = Math.atan2(p.y - 22 - (this.cannon.y - 22), p.x - this.cannon.x);
          for (let i = -2; i <= 2; i++) this.shots.push({ x: this.cannon.x, y: this.cannon.y - 10, vx: Math.cos(a + i * 0.13) * 300, vy: Math.sin(a + i * 0.13) * 300, life: 2500 });
        }
        // missile pod: rockets drop on red circles
        if (!this.pod.dead && this.pod.fireT <= 0) {
          this.pod.fireT = 3600;
          for (let i = 0; i < 3; i++) {
            const tx = G.clamp(p.x + (i ? (Math.random() - 0.5) * 180 : 0), ARENA.x + 20, ARENA.x + ARENA.w - 20);
            const ty = G.clamp(p.y + (i ? (Math.random() - 0.5) * 120 : 0), ARENA.y + 20, ARENA.y + ARENA.h - 20);
            this.missiles.push({ x: tx, y: ty, warn: MISSILE_WARN + i * 200, sx: this.pod.x, sy: this.pod.y - 40 });
          }
        }
        // flamethrower once the arms are gone
        if (this.phase === "cockpit") {
          m.flameT -= dt;
          if (!m.flame && m.flameT <= 0) {
            m.flame = { a: Math.PI / 2 - 0.9, t: 0 };
            m.flameT = 4200;
          }
          if (m.flame) {
            m.flame.t += dt;
            m.flame.a = Math.PI / 2 - 0.9 + (m.flame.t / 1700) * 1.8;
            const ox = m.x, oy = m.y + 60;
            const pa = Math.atan2(p.y - 20 - oy, p.x - ox);
            const pd = Math.hypot(p.x - ox, p.y - 20 - oy);
            if (pd < 240 && Math.abs(pa - m.flame.a) < 0.2) sx.hurtPlayer(this, 1, "Vlammen! -1 ❤");
            if (m.flame.t > 1700) m.flame = null;
          }
        }
      }
      sx.updateEnemies(this, dt);
      sx.updateProjectiles(this, dt);
      for (const ms of this.missiles) {
        ms.warn -= dt;
        if (ms.warn <= 0 && !ms.done) {
          ms.done = true;
          this.booms.push({ x: ms.x, y: ms.y, r: 40, life: 420 });
          G.fx.shake(4, 160);
          if (Math.hypot(p.x - ms.x, p.y - ms.y) < 42) sx.hurtPlayer(this, 2, "-2 ❤ RAKET!", ms);
        }
      }
      this.missiles = this.missiles.filter((ms) => !ms.done);
    },

    drawMech(ctx, t) {
      const m = this.mech;
      if (!m.alive) {
        ctx.fillStyle = "#1a1a1c";
        ctx.beginPath();
        ctx.ellipse(m.x, m.y + 40, 90, 30, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = `rgba(255,${120 + Math.random() * 80},30,0.6)`;
        ctx.beginPath();
        ctx.arc(m.x + (Math.random() - 0.5) * 30, m.y + 20, 18 + Math.random() * 8, 0, Math.PI * 2);
        ctx.fill();
        return;
      }
      const step = Math.sin(m.t * 3) * 6;
      // legs
      ctx.strokeStyle = "#3a3e46";
      ctx.lineWidth = 18;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(m.x - 40, m.y + 40);
      ctx.lineTo(m.x - 70, m.y + 120 + step);
      ctx.moveTo(m.x + 40, m.y + 40);
      ctx.lineTo(m.x + 70, m.y + 120 - step);
      ctx.stroke();
      ctx.lineCap = "butt";
      // body
      const g = ctx.createLinearGradient(m.x - 60, 0, m.x + 60, 0);
      g.addColorStop(0, "#3a2a40");
      g.addColorStop(0.5, "#6a4a78");
      g.addColorStop(1, "#2a1a30");
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.roundRect(m.x - 60, m.y - 40, 120, 100, 14);
      ctx.fill();
      ctx.fillStyle = "#a01818";
      ctx.beginPath();
      ctx.moveTo(m.x, m.y - 30);
      ctx.lineTo(m.x + 14, m.y - 6);
      ctx.lineTo(m.x - 14, m.y - 6);
      ctx.fill();
      // cockpit glass with the villain inside
      const open = this.phase === "cockpit";
      ctx.fillStyle = open ? (this.cockpit && this.cockpit.flash > 0 ? "#fff" : "rgba(255,80,80,0.35)") : "rgba(80,30,90,0.9)";
      ctx.beginPath();
      ctx.ellipse(m.x, m.y + 30, 30, 20, 0, 0, Math.PI * 2);
      ctx.fill();
      if (open) {
        ctx.fillStyle = "#c8a080";
        ctx.beginPath();
        ctx.arc(m.x, m.y + 30, 9, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#14080c";
        ctx.fillRect(m.x - 8, m.y + 26, 16, 5);
      }
      // arms
      for (const e of [this.cannon, this.pod]) {
        const side = e === this.cannon ? -1 : 1;
        const ax = m.x + side * 86, ay = m.y + 70;
        if (e.dead) {
          ctx.fillStyle = "rgba(255,160,40,0.6)";
          ctx.beginPath();
          ctx.arc(m.x + side * 62, m.y + 10, 6 + Math.random() * 4, 0, Math.PI * 2);
          ctx.fill();
          continue;
        }
        ctx.strokeStyle = "#4a4e56";
        ctx.lineWidth = 14;
        ctx.beginPath();
        ctx.moveTo(m.x + side * 56, m.y);
        ctx.lineTo(ax, ay - 20);
        ctx.stroke();
        ctx.fillStyle = e.flash > 0 ? "#fff" : e === this.cannon ? "#5a5e66" : "#6a3a3a";
        ctx.beginPath();
        ctx.roundRect(ax - 22, ay - 30, 44, 40, 6);
        ctx.fill();
        if (e === this.cannon) {
          ctx.fillStyle = "#1a1a1c";
          for (let i = -1; i <= 1; i++) ctx.fillRect(ax + i * 10 - 3, ay + 8, 6, 14);
        } else {
          ctx.fillStyle = "#1a1a1c";
          for (let i = 0; i < 4; i++) {
            ctx.beginPath();
            ctx.arc(ax - 10 + (i % 2) * 20, ay - 18 + Math.floor(i / 2) * 16, 5, 0, Math.PI * 2);
            ctx.fill();
          }
        }
      }
      if (m.flame) {
        const ox = m.x, oy = m.y + 60;
        for (let i = 0; i < 16; i++) {
          const d = 20 + i * 14;
          const a = m.flame.a + (Math.random() - 0.5) * 0.18;
          ctx.fillStyle = `rgba(255,${200 - i * 9},40,${0.8 - i * 0.04})`;
          ctx.beginPath();
          ctx.arc(ox + Math.cos(a) * d, oy + Math.sin(a) * d, 6 + i * 1.6, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    },

    render(ctx, t) {
      drawRoof(ctx, t);
      this.drawMech(ctx, t);
      for (const ms of this.missiles) {
        ctx.strokeStyle = `rgba(255,40,40,${0.5 + 0.4 * Math.sin(t * 20)})`;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.ellipse(ms.x, ms.y, 42, 24, 0, 0, Math.PI * 2);
        ctx.stroke();
        const k = Math.max(0, ms.warn / MISSILE_WARN);
        ctx.fillStyle = "#e0e0e0";
        ctx.beginPath();
        ctx.arc(ms.x + (ms.sx - ms.x) * k, ms.y + (ms.sy - ms.y) * k - Math.sin((1 - k) * Math.PI) * 80, 4, 0, Math.PI * 2);
        ctx.fill();
      }
      sx.renderCombat(ctx, this, t);
      if (this.phase === "arms") sx.drawBossBar(ctx, "MEGA-MECH: ARMEN", this.cannon.hp + this.pod.hp, ARM_HP * 2, "#a050c0");
      else if (this.phase === "cockpit") sx.drawBossBar(ctx, "MEGA-MECH: COCKPIT", this.cockpit.hp, COCKPIT_HP, "#c03030");
      else if (this.pilot && !this.pilot.dead) sx.drawBossBar(ctx, "DE SCHURK", this.pilot.hp, this.pilot.maxHp, "#c050ff");
      if (this.won) G.drawBanner(ctx, "DE STAD IS GERED!", "#6ee07a", 160);
      sx.drawHud(ctx, this);
    },

    hud() {
      return this.phase === "arms" ? "Sloop de armen" : this.phase === "cockpit" ? "Raak de cockpit" : "De stad is gered";
    },
  };
})();
