(() => {
  const { W, H } = G;
  const wx = G.wx;
  const GROUND = 380;
  const SPEED = 170;
  const LENGTH = 5200;
  const TARGETS = 10;
  const NEED = 7;
  const GRAV = 380;

  function buildTrack() {
    const targets = [], fences = [];
    for (let i = 0; i < TARGETS; i++) targets.push({ x: 500 + i * 460 + Math.random() * 120, h: 70 + Math.random() * 110, hit: false });
    for (let x = 800; x < LENGTH - 200; x += 520 + Math.random() * 300) fences.push({ x, done: false });
    return { targets, fences };
  }

  G.WARRIOR_LEVELS.samoerai[3] = {
    title: "Level 3 — Boogschieten te paard (43 jaar)",
    intro:
      "Je bent 43. Bij het <strong>paardenfestival</strong> moet je in volle galop met pijl en boog <strong>schijven</strong> raken.<br>" +
      "Mik met de <strong>muis</strong> en <strong>klik</strong> om te schieten (pijlen vallen een beetje). Raak er minstens <strong>7 van de 10</strong>.<br>" +
      "Spring met <strong>↑</strong> over de <strong>hekken</strong> (3× tegen een hek = afgevallen).",

    drawBackground(ctx, t) {
      this.drawScene(ctx, t, 0);
    },

    drawScene(ctx, t, cam) {
      const g = ctx.createLinearGradient(0, 0, 0, GROUND);
      g.addColorStop(0, "#6a8ab0");
      g.addColorStop(1, "#d8c8a8");
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, W, H);
      // mountains with snow caps
      for (let i = -1; i < 5; i++) {
        const x = i * 200 - ((cam * 0.1) % 200);
        ctx.fillStyle = "#6a7a8a";
        ctx.beginPath();
        ctx.moveTo(x, GROUND - 60);
        ctx.lineTo(x + 100, GROUND - 230);
        ctx.lineTo(x + 200, GROUND - 60);
        ctx.fill();
        ctx.fillStyle = "#f0f4f8";
        ctx.beginPath();
        ctx.moveTo(x + 76, GROUND - 190);
        ctx.lineTo(x + 100, GROUND - 230);
        ctx.lineTo(x + 124, GROUND - 190);
        ctx.fill();
      }
      // crowd and banners behind the rope
      for (let x = -((cam * 0.6) % 40); x < W; x += 40) {
        ctx.fillStyle = ["#9a1a1a", "#e8e4dc", "#1a1a1a"][Math.floor((x + cam * 0.6) / 40) % 3 + (Math.floor((x + cam * 0.6) / 40) % 3 < 0 ? 3 : 0)] || "#9a1a1a";
        ctx.fillRect(x, GROUND - 120, 12, 50);
        ctx.fillStyle = "#3a2a1a";
        ctx.fillRect(x + 5, GROUND - 120, 2, 80);
      }
      ctx.fillStyle = "#b09868";
      ctx.fillRect(0, GROUND, W, H - GROUND);
      ctx.fillStyle = "rgba(0,0,0,0.08)";
      for (let x = -((cam * 1) % 50); x < W; x += 50) ctx.fillRect(x, GROUND + 20, 26, 3);
    },

    start(api) {
      this.api = api;
      this.track = buildTrack();
      this.cam = 0;
      this.y = 0;
      this.vy = 0;
      this.hearts = 3;
      this.hits = 0;
      this.passed = 0;
      this.arrows = [];
      this.fire = 0;
      this.aim = { x: 400, y: 200 };
      this.popups = [];
      this.flash = 0;
      this.over = false;
      this.won = 0;
      this.invuln = 0;
    },

    onPointerMove(x, y) {
      this.aim = { x, y };
    },
    onPointer(x, y) {
      this.aim = { x, y };
      this.shoot();
    },
    onAction() {
      this.shoot();
    },
    onDirection(dx, dy, repeat) {
      if (dy < 0 && !repeat && this.y >= 0) this.vy = -610;
    },

    shoot() {
      if (this.over || this.won || this.fire > 0) return;
      this.fire = 520;
      const ox = 120, oy = GROUND - 92 + this.y;
      const a = Math.atan2(this.aim.y - oy, this.aim.x - ox);
      this.arrows.push({ x: ox + this.cam, y: oy, vx: Math.cos(a) * 620 + SPEED, vy: Math.sin(a) * 620, life: 1600 });
    },

    update(dt) {
      if (this.over) return;
      const s = dt / 1000;
      this.popups = G.updatePopups(this.popups, dt);
      this.flash = Math.max(0, this.flash - dt);
      this.fire = Math.max(0, this.fire - dt);
      this.invuln = Math.max(0, this.invuln - dt);
      if (this.won) {
        this.won -= dt;
        this.cam += SPEED * 0.4 * s;
        if (this.won <= 0) {
          this.over = true;
          this.api.complete();
        }
        return;
      }
      this.cam += SPEED * s;
      // jumping horse
      this.vy += 1500 * s;
      this.y = Math.min(0, this.y + this.vy * s);
      if (this.y >= 0) this.vy = 0;
      for (const f of this.track.fences) {
        if (f.done) continue;
        const sxp = f.x - this.cam;
        if (sxp < 138 && sxp > 96) {
          if (this.y > -30) {
            f.done = true;
            this.hearts--;
            this.flash = 300;
            G.fx.shake(6, 300);
            this.popups.push({ text: "Tegen het hek!", x: 120, y: GROUND - 140, color: "#ff6b6b", life: 1000 });
            if (this.hearts <= 0) {
              this.over = true;
              this.api.fail("Je bent van je paard gevallen.");
              return;
            }
          }
        } else if (sxp <= 96) f.done = true;
      }
      for (const a of this.arrows) {
        a.x += a.vx * s;
        a.vy += GRAV * s;
        a.y += a.vy * s;
        a.life -= dt;
        if (a.y > GROUND) a.life = 0;
        for (const tg of this.track.targets) {
          if (tg.hit || a.life <= 0) continue;
          const ty = GROUND - tg.h;
          if (Math.abs(a.x - tg.x) < 16 && Math.abs(a.y - ty) < 16) {
            tg.hit = true;
            a.life = 0;
            this.hits++;
            const bull = Math.hypot(a.x - tg.x, a.y - ty) < 6;
            this.popups.push({ text: bull ? "ROOS!" : "Raak!", x: tg.x - this.cam, y: ty - 26, color: "#ffe066", life: 900 });
          }
        }
      }
      this.arrows = this.arrows.filter((a) => a.life > 0);
      // missed targets
      this.passed = this.track.targets.filter((tg) => !tg.hit && tg.x - this.cam < -20).length;
      if (TARGETS - this.passed < NEED) {
        this.over = true;
        this.api.fail("Te veel schijven gemist. De menigte is niet onder de indruk.");
        return;
      }
      if (this.cam >= LENGTH) {
        if (this.hits >= NEED) {
          this.won = 2600;
          this.popups.push({ text: `${this.hits} van de ${TARGETS} raak! Meesterlijk!`, x: W / 2, y: 120, color: "#ffe066", life: 2400 });
        } else {
          this.over = true;
          this.api.fail("Te weinig schijven geraakt.");
        }
      }
    },

    render(ctx, t) {
      this.drawScene(ctx, t, this.cam);
      for (const tg of this.track.targets) {
        const x = tg.x - this.cam;
        if (x < -30 || x > W + 30) continue;
        const y = GROUND - tg.h;
        ctx.fillStyle = "#3a2a1a";
        ctx.fillRect(x - 2, y, 4, tg.h);
        if (tg.hit) {
          ctx.fillStyle = "#8a6a4a";
          ctx.fillRect(x - 12, GROUND - 6, 24, 5);
          continue;
        }
        for (const [r, c] of [[15, "#f0e8d8"], [11, "#1a1a1a"], [7, "#f0e8d8"], [3, "#b01818"]]) {
          ctx.fillStyle = c;
          ctx.beginPath();
          ctx.arc(x, y, r, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      for (const f of this.track.fences) {
        const x = f.x - this.cam;
        if (x < -30 || x > W + 30) continue;
        ctx.fillStyle = "#6a4a2a";
        ctx.fillRect(x - 3, GROUND - 34, 6, 34);
        ctx.fillRect(x + 23, GROUND - 34, 6, 34);
        ctx.fillRect(x - 3, GROUND - 30, 32, 5);
        ctx.fillRect(x - 3, GROUND - 16, 32, 5);
      }
      // you on the galloping horse
      const yy = GROUND + this.y;
      ctx.globalAlpha = this.flash > 0 && Math.floor(t * 12) % 2 ? 0.6 : 1;
      wx.drawHorse(ctx, 110, yy, 0.8, t, { facing: 1, run: this.y < 0 ? 0 : 1.8, color: "#e8e0d0" });
      const oy = GROUND - 92 + this.y;
      const ang = Math.atan2(this.aim.y - oy, this.aim.x - 120);
      wx.drawWarrior(ctx, 104, yy - 40, 0.56, "samoerai", { facing: 1, pose: "sit", t, armAngle: G.clamp(ang, -1.4, 1), weapon: "bow", noShadow: true });
      ctx.globalAlpha = 1;
      for (const a of this.arrows) G.sx.drawProjectile(ctx, { x: a.x - this.cam, y: a.y, vx: a.vx - SPEED, vy: a.vy, kind: "arrow" }, 0);
      ctx.strokeStyle = "rgba(255,255,255,0.8)";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(this.aim.x, this.aim.y, 8, 0, Math.PI * 2);
      ctx.stroke();
      if (this.flash > 0) {
        ctx.fillStyle = `rgba(160,10,10,${0.3 * (this.flash / 300)})`;
        ctx.fillRect(0, 0, W, H);
      }
      ctx.fillStyle = "#d84848";
      ctx.font = "15px Segoe UI, sans-serif";
      ctx.textAlign = "left";
      ctx.fillText("❤".repeat(Math.max(0, this.hearts)), 12, 22);
      ctx.fillStyle = "#1a1a1a";
      ctx.font = "bold 14px Segoe UI, sans-serif";
      ctx.textAlign = "right";
      ctx.fillText(`Raak ${this.hits}/${NEED} · gemist ${this.passed}/${TARGETS - NEED}`, W - 12, 22);
      if (this.won) G.drawBanner(ctx, "Meester-boogschutter!", "#ffe066", 120);
      G.drawPopups(ctx, this.popups);
    },

    hud() {
      return `Boogschieten ${this.hits}/${NEED}`;
    },
  };
})();
