(() => {
  const { W, H } = G;
  const BEAT_MS = 720;
  const HIT_WINDOW = 170;
  const LENGTH = 3600;
  const TIME = 70000;
  const HULL = 5;
  const BOAT_Y = 340;

  function buildSea() {
    const rocks = [];
    for (let d = 400; d < LENGTH; d += 110 + Math.random() * 90) {
      const n = Math.random() < 0.4 ? 2 : 1;
      for (let i = 0; i < n; i++) rocks.push({ d: d + i * 30, x: 40 + Math.random() * (W - 80), r: 16 + Math.random() * 18, ice: Math.random() < 0.4 });
    }
    return rocks;
  }

  G.WARRIOR_LEVELS.viking[3] = {
    title: "Level 3 — Drakenboot door de storm (43 jaar)",
    intro:
      "Je bent 43 en mag mee op <strong>tocht</strong>. Maar onderweg breekt een zware <strong>storm</strong> los!<br>" +
      "Stuur de drakenboot met <strong>← →</strong> langs rotsen en <strong>ijsbergen</strong>. Druk <strong>SPATIE</strong> precies op de <strong>trom</strong> (de cirkel) om je mannen harder te laten roeien: verkeerd geroeid = langzamer.<br>" +
      "Pas op voor de <strong>grote golven</strong> die je opzij duwen. Bereik de kust voor de storm je boot verzwelgt.",

    drawBackground(ctx, t) {
      this.drawSea(ctx, t, 0);
    },

    drawSea(ctx, t, dist) {
      const g = ctx.createLinearGradient(0, 0, 0, H);
      g.addColorStop(0, "#1a2a34");
      g.addColorStop(1, "#24404a");
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, W, H);
      ctx.strokeStyle = "rgba(200,220,230,0.18)";
      ctx.lineWidth = 2;
      for (let i = 0; i < 30; i++) {
        const y = (((i * 37 + dist * 0.9) % (H + 40)) + H + 40) % (H + 40) - 20;
        const x = (i * 83) % W;
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.quadraticCurveTo(x + 15, y - 5 + Math.sin(t * 3 + i) * 3, x + 30, y);
        ctx.stroke();
      }
      if (Math.sin(t * 1.3) > 0.992) {
        ctx.fillStyle = "rgba(220,230,255,0.25)";
        ctx.fillRect(0, 0, W, H);
      }
    },

    start(api) {
      this.api = api;
      this.rocks = buildSea();
      this.dist = 0;
      this.boatX = W / 2;
      this.vx = 0;
      this.speed = 70;
      this.beatT = BEAT_MS;
      this.lastBeat = 0;
      this.clock = 0;
      this.hull = HULL;
      this.time = TIME;
      this.waves = [];
      this.waveT = 6000;
      this.invuln = 0;
      this.combo = 0;
      this.popups = [];
      this.flash = 0;
      this.over = false;
      this.won = 0;
      this.pulse = 0;
    },

    onAction() {
      if (this.over || this.won) return;
      // how close to a drum beat?
      const since = this.clock - this.lastBeat;
      const off = Math.min(since, BEAT_MS - since);
      if (off < HIT_WINDOW) {
        this.combo++;
        this.speed = Math.min(190, this.speed + 22);
        this.pulse = 200;
        if (this.combo % 5 === 0) this.popups.push({ text: `Roeien! x${this.combo}`, x: this.boatX, y: BOAT_Y - 70, color: "#ffe066", life: 800 });
      } else {
        this.combo = 0;
        this.speed = Math.max(40, this.speed - 25);
        this.popups.push({ text: "Uit de maat!", x: this.boatX, y: BOAT_Y - 70, color: "#ff8a6a", life: 700 });
      }
    },

    hit(text) {
      if (this.invuln > 0) return;
      this.hull--;
      this.invuln = 1200;
      this.flash = 300;
      this.speed = Math.max(40, this.speed * 0.5);
      G.fx.shake(8, 300);
      this.popups.push({ text, x: this.boatX, y: BOAT_Y - 60, color: "#ff6b6b", life: 1000 });
      if (this.hull <= 0) {
        this.over = true;
        this.api.fail("Je drakenboot is verpletterd. De zee neemt jullie mee...");
      }
    },

    update(dt) {
      if (this.over) return;
      const s = dt / 1000;
      this.clock += dt;
      this.popups = G.updatePopups(this.popups, dt);
      this.flash = Math.max(0, this.flash - dt);
      this.invuln = Math.max(0, this.invuln - dt);
      this.pulse = Math.max(0, this.pulse - dt);
      if (this.clock - this.lastBeat >= BEAT_MS) this.lastBeat += BEAT_MS * Math.floor((this.clock - this.lastBeat) / BEAT_MS);
      if (this.won) {
        this.won -= dt;
        this.dist += 40 * s;
        if (this.won <= 0) {
          this.over = true;
          this.api.complete();
        }
        return;
      }
      if (this.clock - this.lastBeat >= BEAT_MS) this.lastBeat += BEAT_MS;
      this.time -= dt;
      if (this.time <= 0) {
        this.over = true;
        this.api.fail("De storm was te sterk. Jullie zijn omgeslagen.");
        return;
      }
      // the crew slowly tires without the drum
      this.speed = Math.max(50, this.speed - 8 * s);
      const steer = (G.held.right ? 1 : 0) - (G.held.left ? 1 : 0);
      this.vx += steer * 600 * s;
      this.vx *= 1 - Math.min(1, 3 * s);
      // big waves push you sideways
      this.waveT -= dt;
      if (this.waveT <= 0) {
        this.waveT = 5000 + Math.random() * 3000;
        this.waves.push({ dir: Math.random() < 0.5 ? -1 : 1, warn: 1200, t: 1500 });
      }
      for (const w of this.waves) {
        if (w.warn > 0) w.warn -= dt;
        else {
          w.t -= dt;
          this.vx += w.dir * 420 * s;
        }
      }
      this.waves = this.waves.filter((w) => w.warn > 0 || w.t > 0);
      this.boatX = G.clamp(this.boatX + this.vx * s, 40, W - 40);
      this.dist += this.speed * s;
      for (const r of this.rocks) {
        if (r.hitDone) continue;
        const ry = BOAT_Y - (r.d - this.dist);
        if (Math.abs(ry - BOAT_Y) < r.r + 24 && Math.abs(r.x - this.boatX) < r.r + 14) {
          r.hitDone = true;
          this.hit(r.ice ? "IJsberg! -1" : "Rots! -1");
        }
      }
      if (this.dist >= LENGTH) {
        this.won = 2600;
        this.popups.push({ text: "Land in zicht!", x: W / 2, y: 120, color: "#ffe066", life: 2400 });
      }
    },

    render(ctx, t) {
      this.drawSea(ctx, t, this.dist);
      // the coast at the end
      const coastY = BOAT_Y - (LENGTH - this.dist) - 80;
      if (coastY > -200) {
        ctx.fillStyle = "#3a3a2a";
        ctx.fillRect(0, coastY - 400, W, 400);
        ctx.fillStyle = "#c8c0a0";
        ctx.fillRect(0, coastY - 10, W, 12);
      }
      for (const r of this.rocks) {
        const ry = BOAT_Y - (r.d - this.dist);
        if (ry < -40 || ry > H + 40) continue;
        ctx.fillStyle = r.ice ? "#c8e0ec" : "#3a3a3e";
        ctx.beginPath();
        ctx.ellipse(r.x, ry, r.r, r.r * 0.8, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = r.ice ? "#f0f8ff" : "#5a5a60";
        ctx.beginPath();
        ctx.ellipse(r.x - r.r * 0.3, ry - r.r * 0.3, r.r * 0.4, r.r * 0.3, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = "rgba(230,240,250,0.4)";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.ellipse(r.x, ry + 2, r.r + 4, r.r * 0.8 + 4, 0, 0, Math.PI * 2);
        ctx.stroke();
      }
      for (const w of this.waves) {
        ctx.fillStyle = w.warn > 0 ? "rgba(230,240,250,0.12)" : "rgba(230,240,250,0.3)";
        ctx.fillRect(0, BOAT_Y - 60, W, 120);
        ctx.fillStyle = "#e8e4dc";
        ctx.font = "bold 16px Segoe UI, sans-serif";
        ctx.textAlign = "center";
        ctx.fillText(w.dir > 0 ? "GOLF →" : "← GOLF", W / 2, BOAT_Y - 70);
      }
      // the longship from above
      const bx = this.boatX, by = BOAT_Y;
      ctx.save();
      ctx.globalAlpha = this.invuln > 0 && Math.floor(t * 12) % 2 ? 0.5 : 1;
      ctx.translate(bx, by);
      ctx.rotate(G.clamp(this.vx * 0.002, -0.3, 0.3));
      ctx.fillStyle = "#5a3a1e";
      ctx.beginPath();
      ctx.moveTo(0, -48);
      ctx.quadraticCurveTo(20, -20, 16, 30);
      ctx.lineTo(0, 46);
      ctx.lineTo(-16, 30);
      ctx.quadraticCurveTo(-20, -20, 0, -48);
      ctx.fill();
      ctx.fillStyle = "#3a2410";
      ctx.fillRect(-11, -30, 22, 56);
      // dragon head and oars
      ctx.fillStyle = "#8a5a2a";
      ctx.beginPath();
      ctx.arc(0, -50, 5, 0, Math.PI * 2);
      ctx.fill();
      const oar = Math.sin(this.clock / BEAT_MS * Math.PI * 2) * 0.4;
      ctx.strokeStyle = "#a0805a";
      ctx.lineWidth = 2;
      for (let i = 0; i < 5; i++)
        for (const sd of [-1, 1]) {
          ctx.beginPath();
          ctx.moveTo(sd * 12, -20 + i * 11);
          ctx.lineTo(sd * (30 + 6 * Math.cos(oar)), -20 + i * 11 + 10 * Math.sin(oar) * sd);
          ctx.stroke();
        }
      // striped sail
      for (let i = 0; i < 5; i++) {
        ctx.fillStyle = i % 2 ? "#e8e4dc" : "#9a1a1a";
        ctx.fillRect(-24 + i * 9.6, -6, 9.6, 6);
      }
      ctx.restore();
      ctx.globalAlpha = 1;
      // the drum
      const since = this.clock - this.lastBeat;
      const k = G.clamp(since / BEAT_MS, 0, 1);
      ctx.strokeStyle = "rgba(255,230,120,0.9)";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(W - 60, H - 60, 14 + (1 - k) * 22, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = this.pulse > 0 ? "#ffe066" : "#6a4a2a";
      ctx.beginPath();
      ctx.arc(W - 60, H - 60, 14, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#e8e4dc";
      ctx.font = "bold 10px Segoe UI, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText("TROM", W - 60, H - 22);
      if (this.flash > 0) {
        ctx.fillStyle = `rgba(160,10,10,${0.3 * (this.flash / 300)})`;
        ctx.fillRect(0, 0, W, H);
      }
      ctx.fillStyle = "rgba(0,0,0,0.6)";
      ctx.fillRect(W / 2 - 100, 10, 200, 7);
      ctx.fillStyle = "#c8c0a0";
      ctx.fillRect(W / 2 - 100, 10, 200 * Math.min(1, this.dist / LENGTH), 7);
      ctx.fillStyle = "#d84848";
      ctx.font = "15px Segoe UI, sans-serif";
      ctx.textAlign = "left";
      ctx.fillText("🛶".repeat(0) + "❤".repeat(Math.max(0, this.hull)), 12, 22);
      ctx.fillStyle = "#e8e4dc";
      ctx.font = "bold 13px Segoe UI, sans-serif";
      ctx.textAlign = "right";
      ctx.fillText(`Snelheid ${Math.round(this.speed)} · storm ${Math.max(0, Math.ceil(this.time / 1000))}s`, W - 12, 22);
      if (this.won) G.drawBanner(ctx, "Land in zicht!", "#ffe066", 120);
      G.drawPopups(ctx, this.popups);
    },

    hud() {
      return `Drakenboot ${Math.min(100, Math.round((this.dist / LENGTH) * 100))}%`;
    },
  };
})();
