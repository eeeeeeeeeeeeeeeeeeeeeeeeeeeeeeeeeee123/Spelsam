(() => {
  const { W, H } = G;
  const wx = G.wx;
  const GRAV = 1500;
  const JUMP = 560;
  const RUN = 200;
  const THIEF_SPEED = 172;
  const LENGTH = 5200;
  const PX = 170;

  function buildRoofs() {
    const roofs = [];
    let x = -100;
    while (x < LENGTH + 600) {
      const w = 160 + Math.random() * 180;
      const y = 300 + Math.round((Math.random() - 0.5) * 3) * 30;
      roofs.push({ x, w, y });
      x += w + (x < 200 ? 40 : 50 + Math.random() * 70);
    }
    const beams = [], ninjas = [];
    for (let i = 3; i < roofs.length - 2; i += 3) {
      const r = roofs[i];
      if (Math.random() < 0.5) beams.push({ x: r.x + r.w / 2, y: r.y - 46, w: 50 });
      else ninjas.push({ x: r.x + r.w * 0.6, y: r.y, fireT: 1000, hp: 1, dead: false });
    }
    return { roofs, beams, ninjas };
  }

  G.WARRIOR_LEVELS.samoerai[6] = {
    title: "Level 6 — Achtervolging over de daken (46 jaar)",
    intro:
      "Je bent 46. Een <strong>dief</strong> heeft het zwaard van je heer gestolen en vlucht over de <strong>daken</strong> van de stad!<br>" +
      "Rennen met <strong>← →</strong>, springen met <strong>↑</strong>, bukken met <strong>↓</strong> (onder balken en shuriken door). Val niet tussen de daken.<br>" +
      "<strong>Haal de dief in</strong> voor hij het einde van de stad bereikt. <strong>SPATIE</strong> = zwaardslag tegen ninja's.",

    drawBackground(ctx, t) {
      this.drawCity(ctx, t, 0);
    },

    drawCity(ctx, t, cam) {
      const g = ctx.createLinearGradient(0, 0, 0, H);
      g.addColorStop(0, "#2a2840");
      g.addColorStop(0.6, "#7a4a5a");
      g.addColorStop(1, "#c08a6a");
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = "rgba(255,230,200,0.9)";
      ctx.beginPath();
      ctx.arc(420, 90, 30, 0, Math.PI * 2);
      ctx.fill();
      // far pagodas
      ctx.fillStyle = "#3a2a3a";
      for (let i = -1; i < 6; i++) {
        const x = i * 120 - ((cam * 0.2) % 120);
        ctx.fillRect(x + 40, 230, 30, 120);
        for (let k = 0; k < 3; k++) {
          ctx.beginPath();
          ctx.moveTo(x + 20 - k * -4, 240 - k * 36);
          ctx.lineTo(x + 55, 222 - k * 36);
          ctx.lineTo(x + 90 + k * -4, 240 - k * 36);
          ctx.fill();
        }
      }
      // blossom petals
      ctx.fillStyle = "rgba(240,180,200,0.85)";
      for (let i = 0; i < 20; i++) ctx.fillRect((i * 67 - cam * 0.5 + t * 30) % W + (((i * 67 - cam * 0.5 + t * 30) % W) < 0 ? W : 0), (i * 41 + t * 40) % H, 3, 2);
    },

    start(api) {
      this.api = api;
      this.city = buildRoofs();
      this.x = 60;
      this.y = this.city.roofs[0].y;
      this.vy = 0;
      this.onGround = true;
      this.duck = false;
      this.hearts = 3;
      this.invuln = 0;
      this.thief = { x: 360, y: this.city.roofs[1].y, vy: 0, caught: false };
      this.shots = [];
      this.slash = 0;
      this.popups = [];
      this.flash = 0;
      this.over = false;
      this.won = 0;
    },

    roofAt(x) {
      return this.city.roofs.find((r) => x >= r.x && x <= r.x + r.w);
    },

    onDirection(dx, dy, repeat) {
      if (dy < 0 && !repeat && this.onGround && !this.over) {
        this.vy = -JUMP;
        this.onGround = false;
      }
    },
    onAction() {
      if (this.slash > 0 || this.over) return;
      this.slash = 300;
      for (const n of this.city.ninjas) if (!n.dead && Math.abs(n.x - (this.x + 30)) < 50 && Math.abs(n.y - this.y) < 40) {
        n.dead = true;
        G.fx.bleed(n.x - this.cam(), n.y, 20, { n: 16 });
        this.popups.push({ text: "Weg ninja!", x: n.x - this.cam(), y: n.y - 50, color: "#ffe066", life: 800 });
      }
    },

    cam() {
      return this.x - PX;
    },

    hurt(text, knock) {
      if (this.invuln > 0 || this.over) return;
      this.hearts--;
      this.invuln = 1000;
      this.flash = 300;
      G.fx.shake(5, 250);
      if (knock) this.x -= 30;
      this.popups.push({ text, x: PX, y: this.y - 70, color: "#ff6b6b", life: 900 });
      if (this.hearts <= 0) {
        this.over = true;
        this.api.fail("Je bent te vaak geraakt. De dief is ontsnapt.");
      }
    },

    update(dt) {
      if (this.over) return;
      const s = dt / 1000;
      this.popups = G.updatePopups(this.popups, dt);
      this.flash = Math.max(0, this.flash - dt);
      this.invuln = Math.max(0, this.invuln - dt);
      this.slash = Math.max(0, this.slash - dt);
      if (this.won) {
        this.won -= dt;
        if (this.won <= 0) {
          this.over = true;
          this.api.complete();
        }
        return;
      }
      const mx = (G.held.right ? 1 : 0) - (G.held.left ? 1 : 0);
      this.duck = !!G.held.down && this.onGround;
      this.x += mx * RUN * (this.duck ? 0.5 : 1) * s;
      this.vy += GRAV * s;
      const prevY = this.y;
      this.y += this.vy * s;
      const roof = this.roofAt(this.x);
      this.onGround = false;
      if (roof && prevY <= roof.y + 2 && this.y >= roof.y) {
        this.y = roof.y;
        this.vy = 0;
        this.onGround = true;
      }
      // a wall: running into a higher roof
      if (roof && this.y > roof.y + 10) this.x = roof.x - 1;
      if (this.y > H + 40) {
        this.hearts--;
        this.flash = 300;
        this.popups.push({ text: "Gevallen! -1 ❤", x: PX, y: 200, color: "#ff6b6b", life: 1000 });
        if (this.hearts <= 0) {
          this.over = true;
          this.api.fail("Je bent tussen de daken naar beneden gevallen.");
          return;
        }
        // back on the last roof
        const back = [...this.city.roofs].reverse().find((r) => r.x < this.x - 30) || this.city.roofs[0];
        this.x = back.x + back.w - 30;
        this.y = back.y - 60;
        this.vy = 0;
        this.invuln = 1000;
      }
      // low beams: duck under them
      for (const b of this.city.beams) {
        if (Math.abs(b.x - this.x) < b.w / 2 + 8 && !this.duck && this.y > b.y && this.y - 50 < b.y + 6) this.hurt("Balk! -1 ❤", true);
      }
      // ninjas throw shuriken at head height
      for (const n of this.city.ninjas) {
        if (n.dead) continue;
        const d = n.x - this.x;
        if (d > 0 && d < 420) {
          n.fireT -= dt;
          if (n.fireT <= 0) {
            n.fireT = 1700;
            this.shots.push({ x: n.x - 10, y: n.y - 40, vx: -300 });
          }
        }
        if (Math.abs(d) < 18 && Math.abs(n.y - this.y) < 30) this.hurt("Ninja! -1 ❤", true);
      }
      for (const sh of this.shots) {
        sh.x += sh.vx * s;
        if (Math.abs(sh.x - this.x) < 12 && !this.duck && Math.abs(sh.y - (this.y - 40)) < 16) {
          sh.done = true;
          this.hurt("Shuriken! -1 ❤");
        }
        if (sh.x < this.x - 400) sh.done = true;
      }
      this.shots = this.shots.filter((sh) => !sh.done);
      // the thief runs and jumps gaps on his own
      const th = this.thief;
      th.x += THIEF_SPEED * s;
      th.vy += GRAV * s;
      const tprev = th.y;
      th.y += th.vy * s;
      const tr = this.roofAt(th.x);
      if (tr && tprev <= tr.y + 2 && th.y >= tr.y) {
        th.y = tr.y;
        th.vy = 0;
        if (th.x + 40 > tr.x + tr.w) th.vy = -JUMP;
        const next = this.city.roofs.find((r) => r.x > th.x && r.x < th.x + 60);
        if (next && next.y < tr.y - 10 && th.x + 30 > tr.x + tr.w) th.vy = -JUMP;
      }
      if (th.y > H) th.y = (this.roofAt(th.x) || { y: 300 }).y;
      if (Math.abs(th.x - this.x) < 26 && Math.abs(th.y - this.y) < 30) {
        this.won = 2800;
        this.popups.push({ text: "Gepakt! Het zwaard is terug!", x: W / 2, y: 120, color: "#ffe066", life: 2400 });
      } else if (th.x > LENGTH) {
        this.over = true;
        this.api.fail("De dief is ontsnapt met het zwaard van je heer.");
      }
    },

    render(ctx, t) {
      const cam = this.cam();
      this.drawCity(ctx, t, cam);
      for (const r of this.city.roofs) {
        const x = r.x - cam;
        if (x > W || x + r.w < 0) continue;
        ctx.fillStyle = "#2a2028";
        ctx.fillRect(x, r.y, r.w, H - r.y);
        ctx.fillStyle = "#3a3038";
        ctx.beginPath();
        ctx.moveTo(x - 10, r.y + 6);
        ctx.lineTo(x + r.w / 2, r.y - 8);
        ctx.lineTo(x + r.w + 10, r.y + 6);
        ctx.fill();
        ctx.fillStyle = "rgba(255,200,120,0.5)";
        for (let wx2 = x + 20; wx2 < x + r.w - 20; wx2 += 40) ctx.fillRect(wx2, r.y + 30, 14, 20);
      }
      for (const b of this.city.beams) {
        const x = b.x - cam;
        ctx.fillStyle = "#5a3a22";
        ctx.fillRect(x - b.w / 2, b.y, b.w, 8);
        ctx.fillRect(x - b.w / 2, b.y, 6, 60);
        ctx.fillRect(x + b.w / 2 - 6, b.y, 6, 60);
      }
      for (const n of this.city.ninjas) {
        if (n.dead) continue;
        wx.drawWarrior(ctx, n.x - cam, n.y, 0.55, "samoerai", { look: { ...G.SKINS.wit, hair: "kort", hairColor: "#111", eyes: "#111", gender: "jongen", shirt: "#141418", pants: "#141418" }, facing: -1, pose: "stand", t, armAngle: -0.3, noHelmet: true, weapon: "katana" });
      }
      for (const sh of this.shots) G.sx.drawProjectile(ctx, { x: sh.x - cam, y: sh.y, vx: sh.vx, vy: 0, kind: "shuriken" }, t * 1000);
      const th = this.thief;
      G.drawKid(ctx, th.x - cam, th.y, 0.55, { ...G.SKINS.wit, hair: "kort", hairColor: "#222", eyes: "#111", gender: "jongen", shirt: "#3a3a4a", pants: "#2a2a30" }, { adult: true, t, facing: 1, pose: this.won ? "down" : "walk", armAngle: -0.5 });
      if (!this.won) {
        ctx.fillStyle = "#e8ecf2";
        ctx.fillRect(th.x - cam - 14, th.y - 50, 28, 2);
      }
      ctx.globalAlpha = this.invuln > 0 && Math.floor(t * 12) % 2 ? 0.5 : 1;
      if (this.duck) wx.drawWarrior(ctx, PX, this.y, 0.55, "samoerai", { facing: 1, pose: "crawl", t });
      else wx.drawWarrior(ctx, PX, this.y, 0.55, "samoerai", { facing: 1, pose: this.onGround ? "walk" : "stand", t, armAngle: this.slash > 0 ? 0.5 : -0.9 });
      ctx.globalAlpha = 1;
      // distance to the thief and to the end
      const gap = Math.max(0, th.x - this.x);
      ctx.fillStyle = "rgba(0,0,0,0.6)";
      ctx.fillRect(W / 2 - 110, 8, 220, 8);
      ctx.fillStyle = "#e8e4dc";
      ctx.fillRect(W / 2 - 110, 8, 220 * Math.min(1, th.x / LENGTH), 8);
      ctx.fillStyle = "#e8e4dc";
      ctx.font = "bold 12px Segoe UI, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(`Dief: ${Math.round(gap)} m voor je`, W / 2, 32);
      if (this.flash > 0) {
        ctx.fillStyle = `rgba(160,10,10,${0.3 * (this.flash / 300)})`;
        ctx.fillRect(0, 0, W, H);
      }
      ctx.fillStyle = "#d84848";
      ctx.font = "15px Segoe UI, sans-serif";
      ctx.textAlign = "left";
      ctx.fillText("❤".repeat(Math.max(0, this.hearts)), 12, 22);
      if (this.won) G.drawBanner(ctx, "De dief is gepakt!", "#ffe066", 120);
      G.drawPopups(ctx, this.popups);
    },

    hud() {
      return `Achtervolging · ${Math.round(Math.max(0, this.thief.x - this.x))} m`;
    },
  };
})();
