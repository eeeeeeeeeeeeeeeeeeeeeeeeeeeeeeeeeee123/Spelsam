(() => {
  const { W, H } = G;
  const CONFIRM_MS = 1800;

  function drawOffice(ctx, t) {
    const g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, "#26303a");
    g.addColorStop(1, "#161c22");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);
    // a lamp hanging above you
    const lg = ctx.createRadialGradient(W / 2, H - 120, 10, W / 2, H - 120, 220);
    lg.addColorStop(0, "rgba(255,230,180,0.16)");
    lg.addColorStop(1, "rgba(255,230,180,0)");
    ctx.fillStyle = lg;
    ctx.fillRect(0, 0, W, H);
    // desk
    ctx.fillStyle = "#4a3a2a";
    ctx.fillRect(0, H - 90, W, 90);
  }

  // A career figure in full gear, feet at (x, y).
  function drawGeared(ctx, id, x, y, s, t, base = G.playerKidLook()) {
    const breathe = Math.sin(t * 2.2) * 0.04;
    if (id === "soldaat") {
      const hand = G.drawKid(ctx, x, y, s, G.soldierLook(base), { adult: true, t, armAngle: -0.25 + breathe });
      G.drawHelmet(ctx, x, y, s);
      G.drawRifle(ctx, hand, -0.35, 1, s * 0.9);
    } else if (id === "spion") {
      const look = { ...G.spyLook(base) };
      const hand = G.drawKid(ctx, x, y, s, look, { adult: true, t, armAngle: -0.15 + breathe });
      G.drawShades(ctx, x, y, s);
      // white shirt collar and a thin black tie under the dark suit
      const ty = y - 58 * s;
      ctx.fillStyle = "#e8e8ec";
      ctx.beginPath();
      ctx.moveTo(x - 5 * s, ty);
      ctx.lineTo(x + 5 * s, ty);
      ctx.lineTo(x, ty + 9 * s);
      ctx.fill();
      ctx.fillStyle = "#0a0a0c";
      ctx.fillRect(x - 1.2 * s, ty + 2 * s, 2.4 * s, 12 * s);
      // pistol aimed forward
      ctx.save();
      ctx.translate(hand.x, hand.y);
      ctx.rotate(-0.12);
      ctx.scale(s, s);
      ctx.fillStyle = "#1a1a1e";
      ctx.fillRect(-2, -3, 18, 6);
      ctx.fillRect(-2, 2, 5, 8);
      ctx.fillStyle = "#3a3a42";
      ctx.fillRect(14, -2, 10, 4);
      ctx.restore();
    } else if (id === "huurmoordenaar") {
      const look = G.hitLook(base);
      const hand = G.drawKid(ctx, x, y, s, look, { adult: true, t, armAngle: 0.55 + breathe });
      const ty = y - 58 * s;
      ctx.fillStyle = "#f0f0f0";
      ctx.beginPath();
      ctx.moveTo(x - 5 * s, ty);
      ctx.lineTo(x + 5 * s, ty);
      ctx.lineTo(x, ty + 9 * s);
      ctx.fill();
      G.drawTie(ctx, x, y, s);
      // black gloves and a long silenced pistol pointing at the floor
      ctx.save();
      ctx.translate(hand.x, hand.y);
      ctx.rotate(0.9);
      ctx.scale(s, s);
      ctx.fillStyle = "#121214";
      ctx.fillRect(-2, -3, 16, 6);
      ctx.fillRect(-2, 2, 5, 8);
      ctx.fillStyle = "#2a2a30";
      ctx.fillRect(14, -2.2, 16, 4.4);
      ctx.restore();
      ctx.fillStyle = "#0c0c0e";
      ctx.beginPath();
      ctx.arc(hand.x, hand.y, 3.4 * s, 0, Math.PI * 2);
      ctx.fill();
    } else {
      const hand = G.drawKid(ctx, x, y, s, G.marineLook(base), { adult: true, t, armAngle: -0.3 + breathe });
      G.drawSpaceHelmet(ctx, x, y, s);
      G.drawLaserGun(ctx, hand, -0.3, 1, s * 0.9);
    }
  }

  // Themed backdrop inside each career card.
  function drawCardScene(ctx, id, x, y, w, h, t) {
    ctx.save();
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, 8);
    ctx.clip();
    if (id === "soldaat") {
      const g = ctx.createLinearGradient(0, y, 0, y + h);
      g.addColorStop(0, "#c89a5a");
      g.addColorStop(1, "#7a5a32");
      ctx.fillStyle = g;
      ctx.fillRect(x, y, w, h);
      ctx.fillStyle = "#a07840";
      ctx.beginPath();
      ctx.moveTo(x, y + h * 0.62);
      ctx.quadraticCurveTo(x + w * 0.3, y + h * 0.5, x + w * 0.6, y + h * 0.6);
      ctx.quadraticCurveTo(x + w * 0.85, y + h * 0.68, x + w, y + h * 0.58);
      ctx.lineTo(x + w, y + h);
      ctx.lineTo(x, y + h);
      ctx.fill();
      // helicopter silhouette
      const hx = x + w * 0.7 + Math.sin(t * 0.7) * 6, hy = y + 34;
      ctx.fillStyle = "rgba(40,30,20,0.7)";
      ctx.beginPath();
      ctx.ellipse(hx, hy, 12, 5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillRect(hx + 8, hy - 2, 14, 2.5);
      ctx.fillRect(hx - 16, hy - 8, 32 * Math.abs(Math.cos(t * 30)), 1.5);
    } else if (id === "spion") {
      const sg = ctx.createLinearGradient(0, y, 0, y + h);
      sg.addColorStop(0, "#1a2436");
      sg.addColorStop(1, "#2a3448");
      ctx.fillStyle = sg;
      ctx.fillRect(x, y, w, h);
      // searchlight sweeping over the night sky
      const a = Math.sin(t * 0.9) * 0.5;
      ctx.fillStyle = "rgba(255,250,210,0.09)";
      ctx.beginPath();
      ctx.moveTo(x + w * 0.2, y + h * 0.75);
      ctx.lineTo(x + w * 0.2 + Math.sin(a - 0.12) * h, y);
      ctx.lineTo(x + w * 0.2 + Math.sin(a + 0.12) * h, y);
      ctx.fill();
      ctx.fillStyle = "#11151d";
      for (let i = 0; i < 6; i++) ctx.fillRect(x + i * (w / 6), y + h * 0.48 + ((i * 37) % 30), w / 6 - 2, h);
      ctx.fillStyle = "rgba(255,210,120,0.55)";
      for (let i = 0; i < 14; i++) ctx.fillRect(x + 6 + ((i * 29) % (w - 12)), y + h * 0.56 + ((i * 17) % 40), 3, 3);
      // red star on a tower
      ctx.fillStyle = "#b02020";
      ctx.font = "14px serif";
      ctx.textAlign = "center";
      ctx.fillText("★", x + w * 0.82, y + h * 0.44);
    } else if (id === "huurmoordenaar") {
      const g = ctx.createRadialGradient(x + w / 2, y + h * 0.45, 4, x + w / 2, y + h * 0.45, h * 0.7);
      g.addColorStop(0, "#3a3a40");
      g.addColorStop(1, "#0c0c0e");
      ctx.fillStyle = g;
      ctx.fillRect(x, y, w, h);
      // scope cross-hair behind the figure
      ctx.strokeStyle = "rgba(200,30,30,0.5)";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(x + w / 2, y + h * 0.42, w * 0.38, 0, Math.PI * 2);
      ctx.moveTo(x + w / 2 - w * 0.45, y + h * 0.42);
      ctx.lineTo(x + w / 2 + w * 0.45, y + h * 0.42);
      ctx.moveTo(x + w / 2, y + h * 0.42 - w * 0.45);
      ctx.lineTo(x + w / 2, y + h * 0.42 + w * 0.45);
      ctx.stroke();
      // rain
      ctx.strokeStyle = "rgba(180,190,210,0.18)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      for (let i = 0; i < 18; i++) {
        const rx = x + ((i * 37 + t * 40) % w), ry = y + ((i * 53 + t * 260) % h);
        ctx.moveTo(rx, ry);
        ctx.lineTo(rx - 2, ry + 8);
      }
      ctx.stroke();
    } else {
      ctx.fillStyle = "#06080e";
      ctx.fillRect(x, y, w, h);
      ctx.fillStyle = "#fff";
      for (let i = 0; i < 30; i++) {
        ctx.globalAlpha = 0.3 + ((i * 7) % 10) / 14;
        ctx.fillRect(x + ((i * 47) % w), y + ((i * 31) % h), 1.4, 1.4);
      }
      ctx.globalAlpha = 1;
      const pg = ctx.createRadialGradient(x + w * 0.75, y + 40, 2, x + w * 0.75, y + 40, 26);
      pg.addColorStop(0, "#7ad0a0");
      pg.addColorStop(1, "#1a4a3a");
      ctx.fillStyle = pg;
      ctx.beginPath();
      ctx.arc(x + w * 0.75, y + 40, 22, 0, Math.PI * 2);
      ctx.fill();
      // little alien peeking from behind a moon rock
      ctx.fillStyle = "#4a4a52";
      ctx.beginPath();
      ctx.ellipse(x + w * 0.2, y + h - 4, 24, 16, 0, Math.PI, 0);
      ctx.fill();
      G.drawAlien(ctx, x + w * 0.2, y + h - 12 - Math.max(0, Math.sin(t * 1.5)) * 8, 0.4, t, { noBlood: true });
      ctx.fillStyle = "#4a4a52";
      ctx.beginPath();
      ctx.ellipse(x + w * 0.2, y + h + 2, 26, 12, 0, Math.PI, 0);
      ctx.fill();
    }
    // floor shadow
    const fg = ctx.createLinearGradient(0, y + h - 40, 0, y + h);
    fg.addColorStop(0, "rgba(0,0,0,0)");
    fg.addColorStop(1, "rgba(0,0,0,0.45)");
    ctx.fillStyle = fg;
    ctx.fillRect(x, y + h - 40, w, 40);
    ctx.restore();
  }

  const CARD = { w: 116, h: 196, y: 34 };

  function drawCareer(ctx, id, x, sel, t) {
    const c = G.CAREERS[id];
    const lift = sel ? 8 + Math.sin(t * 4) * 2 : 0;
    const cx = x - CARD.w / 2, cy = CARD.y - lift;
    ctx.save();
    // drop shadow of the card
    ctx.fillStyle = "rgba(0,0,0,0.5)";
    ctx.beginPath();
    ctx.roundRect(cx + 5, cy + 8, CARD.w, CARD.h, 8);
    ctx.fill();
    if (sel) {
      ctx.shadowColor = c.color;
      ctx.shadowBlur = 22;
    }
    ctx.fillStyle = "#111";
    ctx.beginPath();
    ctx.roundRect(cx, cy, CARD.w, CARD.h, 8);
    ctx.fill();
    ctx.restore();
    drawCardScene(ctx, id, cx, cy, CARD.w, CARD.h - 34, t);
    drawGeared(ctx, id, x, cy + CARD.h - 44, 0.95, t);
    // name plate
    ctx.fillStyle = sel ? c.color : "#2a2c30";
    ctx.beginPath();
    ctx.roundRect(cx, cy + CARD.h - 34, CARD.w, 34, [0, 0, 8, 8]);
    ctx.fill();
    ctx.fillStyle = sel ? "#101010" : "rgba(255,255,255,0.8)";
    ctx.font = `bold ${c.short.length > 12 ? 11 : 13}px Segoe UI, Roboto, sans-serif`;
    ctx.textAlign = "center";
    ctx.fillText(c.short.toUpperCase(), x, cy + CARD.h - 13);
    ctx.strokeStyle = sel ? c.color : "rgba(255,255,255,0.15)";
    ctx.lineWidth = sel ? 2.5 : 1;
    ctx.beginPath();
    ctx.roundRect(cx, cy, CARD.w, CARD.h, 8);
    ctx.stroke();
    if (!sel) {
      ctx.fillStyle = "rgba(0,0,0,0.3)";
      ctx.beginPath();
      ctx.roundRect(cx, cy, CARD.w, CARD.h, 8);
      ctx.fill();
    }
  }

  G.c4level1 = {
    title: "Level 1 — Carrièrekeuze (21 jaar)",
    intro:
      "Je bent 21 en volwassen. Tijd om te kiezen wat je met je leven doet.<br>" +
      "Kies met <strong>← →</strong> en bevestig met <strong>SPATIE</strong>, of klik op een kaart.<br>" +
      "<strong>Elke carrière heeft zijn eigen levels</strong> en een eigen eindbaas. Speel later opnieuw om de andere te zien!",

    drawBackground(ctx, t) {
      drawOffice(ctx, t);
      G.drawKid(ctx, W / 2, H - 60, 1.1, G.playerKidLook(), { adult: true, t });
    },

    start(api) {
      this.api = api;
      this.ids = G.CAREER_IDS;
      this.choice = G.makeChoice(this.ids.map((id) => G.CAREERS[id].short));
      this.choice.selected = Math.max(0, this.ids.findIndex((id) => G.careerReady(id)));
      this.msg = 0;
      this.phase = "choose";
      this.timer = 0;
      const n = this.ids.length;
      this.xs = this.ids.map((_, i) => W / 2 + (i - (n - 1) / 2) * (CARD.w + 10));
    },

    onDirection(dx) {
      if (this.phase === "choose") this.choice.onDirection(dx);
    },

    onAction() {
      if (this.phase === "choose") this.pick(this.choice.selected);
    },

    onPointer(x, y) {
      if (this.phase !== "choose") return;
      for (let i = 0; i < this.ids.length; i++) {
        if (Math.abs(x - this.xs[i]) < CARD.w / 2 && y > CARD.y - 10 && y < CARD.y + CARD.h) {
          this.choice.selected = i;
          this.pick(i);
          return;
        }
      }
    },

    pick(i) {
      if (!G.careerReady(this.ids[i])) {
        this.msg = 1500;
        return;
      }
      this.picked = this.ids[i];
      G.setCareer(this.picked);
      this.phase = "confirm";
      this.timer = CONFIRM_MS;
    },

    update(dt) {
      this.msg = Math.max(0, this.msg - dt);
      if (this.phase !== "confirm") return;
      this.timer -= dt;
      if (this.timer <= 0) this.api.complete();
    },

    render(ctx, t) {
      drawOffice(ctx, t);
      this.ids.forEach((id, i) => {
        ctx.globalAlpha = G.careerReady(id) ? 1 : 0.35;
        drawCareer(ctx, id, this.xs[i], this.phase === "choose" ? i === this.choice.selected : id === this.picked, t);
        ctx.globalAlpha = 1;
      });
      if (this.msg > 0) G.drawBanner(ctx, "Deze carrière komt binnenkort!", "#ffd24a", 300);
      // you, in the gear of the career you picked
      if (this.phase === "confirm") drawGeared(ctx, this.picked, W / 2, H - 60, 1.1, t);
      else G.drawKid(ctx, W / 2, H - 60, 1.1, G.playerKidLook(), { adult: true, t });
      if (this.phase === "choose") {
        const sel = G.CAREERS[this.ids[this.choice.selected]];
        ctx.fillStyle = sel.color;
        ctx.font = "bold 20px Segoe UI, Roboto, sans-serif";
        ctx.textAlign = "center";
        ctx.fillText(sel.label, W / 2, 270);
        ctx.fillStyle = "rgba(255,255,255,0.75)";
        ctx.font = "12px Segoe UI, Roboto, sans-serif";
        ctx.fillText("← → kiezen · SPATIE bevestigen (of klik op een kaart)", W / 2, H - 10);
      }
      else G.drawBanner(ctx, `Je wordt: ${G.CAREERS[this.picked].label}`, G.CAREERS[this.picked].color, 270);
    },

    hud() {
      return this.phase === "choose" ? "Kies je carrière" : "";
    },
  };
})();
