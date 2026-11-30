(() => {
  const { W, H } = G;
  const FLOOR = 360;
  const OVERLOAD_MS = 7000;

  function drawLab(ctx, t, glow, wreck) {
    const g = ctx.createLinearGradient(0, 0, 0, FLOOR);
    g.addColorStop(0, "#1a1e24");
    g.addColorStop(1, "#2a3038");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, FLOOR);
    // wall panels and pipes
    ctx.fillStyle = "#232830";
    for (let x = 0; x < W; x += 90) ctx.fillRect(x + 4, 40, 82, 220);
    ctx.strokeStyle = "#3a424c";
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(0, 30);
    ctx.lineTo(W, 30);
    ctx.moveTo(0, 270);
    ctx.lineTo(W, 270);
    ctx.stroke();
    // warning stripes
    for (let x = 0; x < W; x += 30) {
      ctx.fillStyle = (x / 30) % 2 ? "#c09020" : "#1a1a1a";
      ctx.fillRect(x, FLOOR - 8, 30, 8);
    }
    ctx.fillStyle = "#30343a";
    ctx.fillRect(0, FLOOR, W, H - FLOOR);
    ctx.fillStyle = "#3a3f46";
    for (let x = 0; x < W; x += 60) ctx.fillRect(x, FLOOR + 10, 58, 2);
    // the reactor tube
    const cx = 330;
    ctx.fillStyle = "#4a5058";
    ctx.fillRect(cx - 50, FLOOR - 30, 100, 30);
    ctx.fillRect(cx - 50, 70, 100, 24);
    if (!wreck) {
      const k = 0.5 + 0.5 * Math.sin(t * (3 + glow * 20));
      const lg = ctx.createLinearGradient(cx - 36, 0, cx + 36, 0);
      lg.addColorStop(0, `rgba(80,255,${180 - glow * 140},0.35)`);
      lg.addColorStop(0.5, `rgba(${160 + glow * 95},255,${220 - glow * 200},${0.6 + 0.3 * k})`);
      lg.addColorStop(1, `rgba(80,255,${180 - glow * 140},0.35)`);
      ctx.fillStyle = lg;
      ctx.fillRect(cx - 36, 94, 72, FLOOR - 124);
      // the crystal
      ctx.fillStyle = `rgba(255,255,255,${0.6 + 0.4 * k})`;
      ctx.beginPath();
      ctx.moveTo(cx, 150 - 20);
      ctx.lineTo(cx + 14, 190);
      ctx.lineTo(cx, 250);
      ctx.lineTo(cx - 14, 190);
      ctx.fill();
      ctx.strokeStyle = "rgba(220,240,255,0.5)";
      ctx.lineWidth = 2;
      ctx.strokeRect(cx - 36, 94, 72, FLOOR - 124);
    } else {
      ctx.fillStyle = "#1a1c1e";
      ctx.fillRect(cx - 36, 94, 72, FLOOR - 124);
      ctx.fillStyle = "rgba(180,220,255,0.5)";
      for (let i = 0; i < 9; i++) {
        ctx.beginPath();
        ctx.moveTo(cx - 40 + i * 12, FLOOR - 4);
        ctx.lineTo(cx - 34 + i * 12, FLOOR - 14 - (i % 3) * 6);
        ctx.lineTo(cx - 30 + i * 12, FLOOR - 4);
        ctx.fill();
      }
    }
    // console
    ctx.fillStyle = "#2a2e34";
    ctx.fillRect(110, FLOOR - 70, 90, 70);
    ctx.fillStyle = wreck ? "#111" : glow > 0.6 ? (Math.floor(t * 8) % 2 ? "#ff3030" : "#601010") : "#30a060";
    ctx.fillRect(118, FLOOR - 62, 74, 26);
    ctx.fillStyle = "#e8e4dc";
    ctx.font = "bold 9px Segoe UI, sans-serif";
    ctx.textAlign = "center";
    if (!wreck) ctx.fillText(glow > 0.6 ? "OVERBELAST!" : "EXPERIMENT 31", 155, FLOOR - 46);
  }

  G.c5level1 = {
    title: "Level 1 — Het ongeluk (31 jaar)",
    intro:
      "Je bent 31 en werkt als onderzoeker in een geheim lab, aan <strong>Experiment 31</strong>: een energiekristal.<br>" +
      "Vannacht gaat er iets mis... Ram op <strong>SPATIE</strong> om de reactor te koelen. Het helpt niet.<br>" +
      "Na de klap heb je <strong>superkrachten</strong>. Daarna kies je met <strong>← →</strong> en <strong>SPATIE</strong> (of klik): word je een <strong>superheld</strong> of een <strong>superschurk</strong>?",

    drawBackground(ctx, t) {
      drawLab(ctx, t, 0, false);
    },

    start(api) {
      this.api = api;
      this.phase = "overload";
      this.timer = OVERLOAD_MS;
      this.heat = 20;
      this.cool = 0;
      this.flashT = 0;
      this.choice = 0;
      this.rects = [];
      this.done = false;
      this.shake = 0;
    },

    onAction() {
      if (this.phase === "overload") {
        this.cool++;
        this.heat = Math.max(10, this.heat - 3);
      } else if (this.phase === "choice") this.pick();
    },
    onDirection(dx) {
      if (this.phase === "choice" && dx) this.choice = dx > 0 ? 1 : 0;
    },
    onPointer(x, y) {
      if (this.phase !== "choice") return;
      const i = this.rects.findIndex((r) => x > r.x && x < r.x + r.w && y > r.y && y < r.y + r.h);
      if (i >= 0) {
        this.choice = i;
        this.pick();
      }
    },
    pick() {
      if (this.done) return;
      this.done = true;
      G.setSide(G.SIDE_IDS[this.choice]);
      this.phase = "picked";
      this.timer = 1600;
    },

    update(dt) {
      this.timer -= dt;
      this.shake = Math.max(0, this.shake - dt);
      if (this.phase === "overload") {
        // the heat keeps rising faster than you can cool it
        this.heat = Math.min(100, this.heat + dt * (0.012 + (OVERLOAD_MS - this.timer) / 400000));
        if (this.timer <= 0 || this.heat >= 100) {
          this.phase = "boom";
          this.timer = 2600;
          this.flashT = 1;
          G.fx.shake(12, 900);
        }
      } else if (this.phase === "boom") {
        this.flashT = Math.max(0, this.timer / 2600);
        if (this.timer <= 0) {
          this.phase = "wake";
          this.timer = 2600;
        }
      } else if (this.phase === "wake") {
        if (this.timer <= 0) this.phase = "choice";
      } else if (this.phase === "picked" && this.timer <= 0) {
        this.phase = "end";
        this.api.complete();
      }
    },

    render(ctx, t) {
      const wreck = this.phase !== "overload";
      ctx.save();
      if (this.phase === "overload" && this.heat > 60) ctx.translate((Math.random() - 0.5) * (this.heat - 60) * 0.15, 0);
      drawLab(ctx, t, this.phase === "overload" ? this.heat / 100 : 0, wreck);
      ctx.restore();
      const look = { ...G.playerKidLook(), shirt: "#e8e8e4", pants: "#3a3e46" };
      if (this.phase === "overload") {
        G.drawKid(ctx, 230, FLOOR, 0.9, look, { adult: true, t, facing: -1, pose: "stand", armAngle: this.cool % 2 ? -0.2 : 0.3, angry: this.heat > 60 });
        ctx.fillStyle = "rgba(0,0,0,0.6)";
        ctx.fillRect(W / 2 - 120, 12, 240, 14);
        ctx.fillStyle = this.heat > 75 ? "#ff3030" : "#e0a020";
        ctx.fillRect(W / 2 - 120, 12, 240 * (this.heat / 100), 14);
        ctx.fillStyle = "#fff";
        ctx.font = "bold 10px Segoe UI, sans-serif";
        ctx.textAlign = "center";
        ctx.fillText(`REACTOR ${Math.round(this.heat)}% · RAM SPATIE OM TE KOELEN`, W / 2, 23);
      } else if (this.phase === "boom") {
        G.drawKid(ctx, 180, FLOOR, 0.9, look, { adult: true, t, facing: 1, pose: "down", eyesClosed: true, noBlood: true });
      } else {
        // standing up, crackling with energy
        const glowCol = this.phase === "choice" || this.phase === "picked" ? (this.choice ? "rgba(190,80,255," : "rgba(90,170,255,") : "rgba(160,255,220,";
        for (let i = 0; i < 6; i++) {
          const a = t * 5 + i;
          ctx.strokeStyle = glowCol + "0.7)";
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(200 + Math.cos(a) * 18, FLOOR - 50 + Math.sin(a * 1.3) * 30);
          ctx.lineTo(200 + Math.cos(a + 0.6) * 30, FLOOR - 50 + Math.sin(a * 1.3 + 0.8) * 40);
          ctx.stroke();
        }
        const g = ctx.createRadialGradient(200, FLOOR - 50, 5, 200, FLOOR - 50, 80);
        g.addColorStop(0, glowCol + "0.35)");
        g.addColorStop(1, glowCol + "0)");
        ctx.fillStyle = g;
        ctx.fillRect(100, FLOOR - 150, 200, 160);
        G.drawKid(ctx, 200, FLOOR, 0.9, { ...look, shirt: "#c8c8c0" }, { adult: true, t, facing: 1, pose: "stand", armAngle: -0.4 });
        if (this.phase === "wake") G.drawBubble(ctx, 200, FLOOR - 100, "Wat... gebeurt er met me? Ik voel me... ONSTUITBAAR.");
      }
      if (this.flashT > 0) {
        ctx.fillStyle = `rgba(255,255,255,${Math.min(1, this.flashT * 1.4)})`;
        ctx.fillRect(0, 0, W, H);
      }
      if (this.phase === "choice" || this.phase === "picked") {
        ctx.fillStyle = "rgba(0,0,0,0.55)";
        ctx.fillRect(0, 0, W, H);
        ctx.fillStyle = "#e8e4dc";
        ctx.font = "bold 20px Segoe UI, sans-serif";
        ctx.textAlign = "center";
        ctx.fillText("Wat doe je met je krachten?", W / 2, 60);
        const cards = [
          { id: "held", title: "SUPERHELD", lines: ["Red de stad", "Stop schurken en rampen", "Krijgt later laserogen"] },
          { id: "schurk", title: "SUPERSCHURK", lines: ["Neem de stad over", "Kraak kluizen, bouw een leger", "Steelt later andermans krachten"] },
        ];
        this.rects = [];
        cards.forEach((c, i) => {
          const x = 50 + i * 230, y = 90, w = 210, h = 300;
          this.rects.push({ x, y, w, h });
          const sel = this.choice === i;
          ctx.fillStyle = sel ? "rgba(30,30,36,0.95)" : "rgba(14,14,18,0.85)";
          ctx.fillRect(x, y, w, h);
          ctx.strokeStyle = sel ? (i ? "#c050ff" : "#5ab0ff") : "#3a3d44";
          ctx.lineWidth = sel ? 3 : 1;
          ctx.strokeRect(x, y, w, h);
          G.sx.drawSuper(ctx, x + w / 2, y + 190, 1.25, c.id, { t, facing: i ? -1 : 1, pose: "stand", armAngle: sel ? -0.9 : 0.6 });
          ctx.fillStyle = i ? "#c050ff" : "#5ab0ff";
          ctx.font = "bold 18px Segoe UI, sans-serif";
          ctx.textAlign = "center";
          ctx.fillText(c.title, x + w / 2, y + 222);
          ctx.fillStyle = "#c8c4bc";
          ctx.font = "12px Segoe UI, sans-serif";
          c.lines.forEach((l, k) => ctx.fillText(l, x + w / 2, y + 246 + k * 16));
        });
        ctx.fillStyle = "rgba(255,255,255,0.6)";
        ctx.font = "12px Segoe UI, sans-serif";
        ctx.fillText("← → kiezen · SPATIE bevestigen (of klik)", W / 2, H - 22);
      }
    },

    hud() {
      return this.phase === "overload" ? "Experiment 31" : this.phase === "choice" ? "Kies je kant" : "";
    },
  };
})();
