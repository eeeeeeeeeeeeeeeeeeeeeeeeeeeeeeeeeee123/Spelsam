(() => {
  const { W, H } = G;
  const GROUND = 410;
  const SCROLL = 150;
  const LENGTH = 7600;
  const ACCEL = 900;
  const MAX_V = 230;
  const HP = 5;
  const NEED = 3;
  const PEOPLE_AT = [1400, 3000, 4600, 6200];

  function buildCity() {
    const towers = [];
    let x = 500;
    while (x < LENGTH + W) {
      const w = 60 + Math.random() * 50;
      const h = 110 + Math.random() * 190;
      towers.push({ x, w, h, lit: Array.from({ length: 40 }, () => Math.random() < 0.45) });
      x += w + 110 + Math.random() * 90;
    }
    // cranes hanging from above between some towers
    const cranes = [];
    for (let cx = 1100; cx < LENGTH; cx += 900 + Math.random() * 500) cranes.push({ x: cx, len: 90 + Math.random() * 90 });
    const helis = [];
    for (let hx = 2000; hx < LENGTH; hx += 1300 + Math.random() * 600) helis.push({ x: hx, y: 90 + Math.random() * 120, ph: Math.random() * 6 });
    return { towers, cranes, helis };
  }
  const SKY = Array.from({ length: 30 }, (_, i) => ({ x: (i * 37) % W, h: 60 + ((i * 53) % 120), w: 26 + (i % 4) * 8 }));

  function drawSky(ctx, t, cam) {
    const g = ctx.createLinearGradient(0, 0, 0, GROUND);
    g.addColorStop(0, "#1a2236");
    g.addColorStop(0.65, "#4a3a44");
    g.addColorStop(1, "#8a5a3a");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);
    // far skyline (parallax)
    ctx.fillStyle = "#2a2a36";
    for (const b of SKY) {
      const x = ((b.x - cam * 0.25) % W + W) % W;
      ctx.fillRect(x, GROUND - b.h - 40, b.w, b.h + 40);
    }
    ctx.fillStyle = "#121216";
    ctx.fillRect(0, GROUND, W, H - GROUND);
    ctx.fillStyle = "rgba(255,200,120,0.25)";
    for (let x = -((cam * 1) % 60); x < W; x += 60) ctx.fillRect(x, GROUND + 14, 30, 2);
  }

  G.SIDE_LEVELS.held[2] = {
    title: "Level 2 — Leren vliegen (32 jaar)",
    intro:
      "Je bent 32 en ontdekt dat je kunt <strong>vliegen</strong>. Je eerste nacht boven de stad... en meteen gaat het mis: <strong>glazenwassers vallen</strong> van een gebouw!<br>" +
      "Vlieg met <strong>pijltjes / WASD</strong> tussen de wolkenkrabbers door. Raak geen gebouwen, kranen of helikopters (5 ❤).<br>" +
      "Vang minstens <strong>3 van de 4 vallende mensen</strong> voor ze de grond raken.",

    drawBackground(ctx, t) {
      drawSky(ctx, t, 0);
    },

    start(api) {
      this.api = api;
      this.city = buildCity();
      this.cam = 0;
      this.p = { x: 120, y: 200, vx: 0, vy: 0, hp: HP, invuln: 0, facing: 1 };
      this.people = [];
      this.nextPerson = 0;
      this.caught = 0;
      this.missed = 0;
      this.popups = [];
      this.flash = 0;
      this.over = false;
      this.won = 0;
    },

    popup(text, x, y, color) {
      this.popups.push({ text, x, y, color, life: 1300 });
    },

    hurt(text) {
      const p = this.p;
      if (p.invuln > 0 || this.over || this.won) return;
      p.hp--;
      p.invuln = 1100;
      this.flash = 300;
      G.fx.shake(6, 260);
      this.popup(text, p.x, p.y - 30, "#ff6b6b");
      p.vx = -160;
      p.vy = -80;
      if (p.hp <= 0) {
        this.over = true;
        this.api.fail("Je bent te vaak tegen de stad geknald. Vliegen is moeilijker dan het lijkt.");
      }
    },

    solid(wx, wy, r) {
      for (const tw of this.city.towers) if (wx + r > tw.x && wx - r < tw.x + tw.w && wy + r > GROUND - tw.h) return "gebouw";
      for (const c of this.city.cranes) if (Math.abs(wx - c.x) < 8 + r && wy - r < c.len) return "kraan";
      for (const h of this.city.helis) if (Math.abs(wx - h.x) < 30 + r && Math.abs(wy - h.cy) < 12 + r) return "helikopter";
      return null;
    },

    update(dt, t) {
      if (this.over) return;
      const s = dt / 1000;
      const p = this.p;
      this.popups = G.updatePopups(this.popups, dt);
      this.flash = Math.max(0, this.flash - dt);
      p.invuln = Math.max(0, p.invuln - dt);
      if (this.won) {
        this.won -= dt;
        this.cam += SCROLL * s;
        if (this.won <= 0) {
          this.over = true;
          this.api.complete();
        }
        return;
      }
      this.cam += SCROLL * s;
      for (const h of this.city.helis) h.cy = h.y + Math.sin(t * 1.3 + h.ph) * 30;

      const mx = (G.held.right ? 1 : 0) - (G.held.left ? 1 : 0);
      const my = (G.held.down ? 1 : 0) - (G.held.up ? 1 : 0);
      p.vx += mx * ACCEL * s;
      p.vy += my * ACCEL * s;
      if (!mx) p.vx *= 1 - Math.min(1, 4 * s);
      if (!my) p.vy *= 1 - Math.min(1, 4 * s);
      p.vx = G.clamp(p.vx, -MAX_V, MAX_V);
      p.vy = G.clamp(p.vy, -MAX_V, MAX_V);
      p.x = G.clamp(p.x + p.vx * s, 30, W - 40);
      p.y = G.clamp(p.y + p.vy * s, 50, GROUND - 14);
      p.facing = 1;
      const hit = this.solid(this.cam + p.x, p.y, 10);
      if (hit) this.hurt(`Au, een ${hit}! -1 ❤`);
      if (p.y >= GROUND - 14 && p.vy > 150) this.hurt("Te hard geland! -1 ❤");
      if (this.over) return;

      // falling people
      if (this.nextPerson < PEOPLE_AT.length && this.cam > PEOPLE_AT[this.nextPerson]) {
        const wx = this.cam + W - 70 - Math.random() * 120;
        this.people.push({ wx, y: 40, vy: 20, look: G.randomLook({ shirt: "#3a6a9a", pants: "#2a2a30" }), state: "fall" });
        this.popup("Help! Iemand valt!", W - 140, 70, "#ffd24a");
        this.nextPerson++;
      }
      for (const q of this.people) {
        if (q.state === "fall") {
          q.vy = Math.min(140, q.vy + 55 * s);
          q.y += q.vy * s;
          const sxp = q.wx - this.cam;
          if (Math.hypot(sxp - p.x, q.y - p.y) < 28) {
            q.state = "caught";
            q.t = 900;
            this.caught++;
            this.popup(`Gevangen! (${this.caught}/${NEED})`, p.x, p.y - 40, "#6ee07a");
          } else if (q.y > GROUND - 6 || sxp < -20) {
            q.state = "lost";
            this.missed++;
            this.popup("Te laat...", Math.max(40, sxp), GROUND - 30, "#ff6b6b");
            if (q.y > GROUND - 6) G.fx.bleed(sxp, GROUND, 4, { n: 24, scale: 1.4 });
            if (PEOPLE_AT.length - this.missed < NEED) {
              this.over = true;
              this.api.fail("Je hebt niet genoeg mensen kunnen vangen.");
              return;
            }
          }
        } else if (q.state === "caught") {
          q.t -= dt;
          q.wx = this.cam + p.x;
          q.y = p.y + 12;
          if (q.t <= 0) q.state = "saved";
        }
      }
      if (this.cam >= LENGTH) {
        if (this.caught >= NEED) {
          this.won = 2400;
          this.popup("De stad heeft een nieuwe held!", W / 2, 110, "#6ee07a");
        } else {
          this.over = true;
          this.api.fail("Je hebt niet genoeg mensen kunnen vangen.");
        }
      }
    },

    render(ctx, t) {
      const cam = this.cam;
      drawSky(ctx, t, cam);
      for (const tw of this.city.towers) {
        const x = tw.x - cam;
        if (x > W || x + tw.w < 0) continue;
        const g = ctx.createLinearGradient(x, 0, x + tw.w, 0);
        g.addColorStop(0, "#464c58");
        g.addColorStop(1, "#2a2e36");
        ctx.fillStyle = g;
        ctx.fillRect(x, GROUND - tw.h, tw.w, tw.h);
        let i = 0;
        for (let wy = GROUND - tw.h + 10; wy < GROUND - 10; wy += 16)
          for (let wx = x + 8; wx < x + tw.w - 10; wx += 14) {
            ctx.fillStyle = tw.lit[i++ % tw.lit.length] ? "rgba(255,210,140,0.55)" : "rgba(20,24,30,0.9)";
            ctx.fillRect(wx, wy, 7, 9);
          }
        ctx.fillStyle = "#ff3030";
        if (Math.floor(t * 2) % 2) ctx.fillRect(x + tw.w / 2 - 2, GROUND - tw.h - 4, 4, 4);
      }
      for (const c of this.city.cranes) {
        const x = c.x - cam;
        if (x < -60 || x > W + 60) continue;
        ctx.strokeStyle = "#c09020";
        ctx.lineWidth = 6;
        ctx.beginPath();
        ctx.moveTo(x - 60, 6);
        ctx.lineTo(x + 60, 6);
        ctx.stroke();
        ctx.strokeStyle = "#555";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(x, 6);
        ctx.lineTo(x, c.len - 14);
        ctx.stroke();
        ctx.fillStyle = "#6a5a3a";
        ctx.fillRect(x - 8, c.len - 14, 16, 14);
      }
      for (const h of this.city.helis) {
        const x = h.x - cam;
        if (x < -60 || x > W + 60) continue;
        ctx.fillStyle = "#2a3038";
        ctx.beginPath();
        ctx.ellipse(x, h.cy, 24, 10, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillRect(x + 16, h.cy - 3, 26, 4);
        ctx.strokeStyle = "rgba(200,200,200,0.6)";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(x - 30 * Math.cos(t * 30), h.cy - 13);
        ctx.lineTo(x + 30 * Math.cos(t * 30), h.cy - 13);
        ctx.stroke();
        // searchlight
        ctx.fillStyle = "rgba(255,255,220,0.07)";
        ctx.beginPath();
        ctx.moveTo(x - 10, h.cy + 8);
        ctx.lineTo(x - 70, GROUND);
        ctx.lineTo(x + 30, GROUND);
        ctx.fill();
      }
      for (const q of this.people) {
        if (q.state === "saved" || q.state === "lost") continue;
        const x = q.wx - cam;
        G.drawKid(ctx, x, q.y + 20, 0.42, q.look, { adult: true, t, facing: 1, pose: "stand", armAngle: -1.4 + Math.sin(t * 12) * 0.4, crying: q.state === "fall", noShadow: true });
      }
      // you, flying horizontally
      const p = this.p;
      ctx.save();
      ctx.globalAlpha = p.invuln > 0 && Math.floor(t * 12) % 2 ? 0.5 : 1;
      ctx.translate(p.x, p.y);
      ctx.rotate(Math.PI / 2 * 0.85 + G.clamp(p.vy * 0.0015, -0.3, 0.3));
      G.sx.drawSuper(ctx, 0, 30, 0.5, "held", { t, facing: 1, pose: "stand", armAngle: -1.45, flying: true, noShadow: true });
      ctx.restore();
      ctx.globalAlpha = 1;

      if (this.flash > 0) {
        ctx.fillStyle = `rgba(160,10,10,${0.3 * (this.flash / 300)})`;
        ctx.fillRect(0, 0, W, H);
      }
      ctx.fillStyle = "rgba(0,0,0,0.6)";
      ctx.fillRect(W / 2 - 100, 8, 200, 6);
      ctx.fillStyle = "#5ab0ff";
      ctx.fillRect(W / 2 - 100, 8, 200 * Math.min(1, cam / LENGTH), 6);
      ctx.fillStyle = "#d84848";
      ctx.font = "15px Segoe UI, sans-serif";
      ctx.textAlign = "left";
      ctx.fillText("❤".repeat(Math.max(0, p.hp)), 12, 22);
      ctx.fillStyle = "#e8e4dc";
      ctx.font = "bold 13px Segoe UI, sans-serif";
      ctx.textAlign = "right";
      ctx.fillText(`Gevangen ${this.caught}/${NEED}`, W - 12, 22);
      if (this.won) G.drawBanner(ctx, "De stad heeft een nieuwe held!", "#6ee07a", 120);
      G.drawPopups(ctx, this.popups);
    },

    hud() {
      return `Gevangen ${this.caught}/${NEED} · gemist ${this.missed}`;
    },
  };
})();
