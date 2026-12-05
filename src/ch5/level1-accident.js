(() => {
  const { W, H } = G;
  const FLOOR = 360;
  const OVERLOAD_MS = 7000;

  const WALK_MS = 3600;
  const TOUCH_MS = 2200;
  const HIKER = () => ({ ...G.playerKidLook(), shirt: "#5a6a3a", pants: "#3a4658" });

  // you, in hiking gear: backpack behind you, feet at (x, y)
  function drawHiker(ctx, x, y, s, look, o) {
    const f = o.facing || 1;
    if (o.pose !== "down") {
      ctx.fillStyle = "#7a4a2a";
      ctx.beginPath();
      ctx.roundRect(x - f * 15 * s - 7 * s, y - 64 * s, 14 * s, 26 * s, 3 * s);
      ctx.fill();
      ctx.fillStyle = "#5a3418";
      ctx.fillRect(x - f * 15 * s - 7 * s, y - 52 * s, 14 * s, 3 * s);
      ctx.fillStyle = "#c8c0a8";
      ctx.fillRect(x - f * 15 * s - 8 * s, y - 68 * s, 16 * s, 5 * s);
    }
    return G.drawKid(ctx, x, y, s, look, o);
  }

  // outside: a forest in the late afternoon with a half-buried bunker
  const TREES = Array.from({ length: 16 }, (_, i) => ({ x: (i * 67 + (i % 3) * 23) % (W + 60) - 30, h: 90 + ((i * 37) % 70), far: i % 2 === 0 }));
  function drawForest(ctx, t) {
    const g = ctx.createLinearGradient(0, 0, 0, FLOOR);
    g.addColorStop(0, "#e8b878");
    g.addColorStop(0.6, "#b8b890");
    g.addColorStop(1, "#7a8a5a");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, FLOOR);
    // low sun
    const sun = ctx.createRadialGradient(90, 120, 5, 90, 120, 120);
    sun.addColorStop(0, "rgba(255,240,200,0.9)");
    sun.addColorStop(1, "rgba(255,240,200,0)");
    ctx.fillStyle = sun;
    ctx.fillRect(0, 0, 260, 260);
    // hills
    ctx.fillStyle = "#6a7a52";
    ctx.beginPath();
    ctx.moveTo(0, 250);
    for (let x = 0; x <= W; x += 30) ctx.lineTo(x, 240 - Math.sin(x * 0.012) * 30);
    ctx.lineTo(W, FLOOR);
    ctx.lineTo(0, FLOOR);
    ctx.fill();
    // pine trees, far ones lighter
    for (const tr of TREES) {
      const base = tr.far ? 270 : FLOOR + 4;
      const h = tr.far ? tr.h * 0.6 : tr.h;
      ctx.fillStyle = tr.far ? "#4a5a3a" : "#2a3a24";
      ctx.fillRect(tr.x - 3, base - 14, 6, 14);
      for (let k = 0; k < 3; k++) {
        ctx.beginPath();
        ctx.moveTo(tr.x, base - h + k * h * 0.22);
        ctx.lineTo(tr.x - (16 + k * 7) * (tr.far ? 0.7 : 1), base - 10 - (2 - k) * h * 0.2);
        ctx.lineTo(tr.x + (16 + k * 7) * (tr.far ? 0.7 : 1), base - 10 - (2 - k) * h * 0.2);
        ctx.fill();
      }
    }
    // the bunker: grey concrete, half overgrown, rusty door ajar
    const bx = 330;
    ctx.fillStyle = "#6a6a62";
    ctx.beginPath();
    ctx.moveTo(bx - 110, FLOOR);
    ctx.lineTo(bx - 90, FLOOR - 110);
    ctx.lineTo(bx + 120, FLOOR - 110);
    ctx.lineTo(bx + 140, FLOOR);
    ctx.fill();
    ctx.fillStyle = "#58584f";
    ctx.fillRect(bx - 96, FLOOR - 118, 222, 12);
    ctx.fillStyle = "#1a1a16";
    ctx.fillRect(bx - 22, FLOOR - 78, 56, 78);
    ctx.fillStyle = "#6a3a20";
    ctx.save();
    ctx.translate(bx + 34, FLOOR - 78);
    ctx.transform(1, 0.12, 0, 1, 0, 0);
    ctx.fillRect(0, 0, 20, 78);
    ctx.restore();
    ctx.fillStyle = "#8a4a2a";
    ctx.fillRect(bx - 22, FLOOR - 82, 56, 5);
    // moss and creepers
    ctx.fillStyle = "rgba(60,90,40,0.85)";
    for (let i = 0; i < 18; i++) {
      ctx.beginPath();
      ctx.ellipse(bx - 95 + ((i * 41) % 230), FLOOR - 112 + ((i * 17) % 20), 14, 6, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.strokeStyle = "rgba(50,80,34,0.9)";
    ctx.lineWidth = 2;
    for (let i = 0; i < 6; i++) {
      ctx.beginPath();
      const vx = bx - 80 + i * 38;
      ctx.moveTo(vx, FLOOR - 108);
      ctx.quadraticCurveTo(vx + 8, FLOOR - 70, vx - 4, FLOOR - 30 - (i % 3) * 10);
      ctx.stroke();
    }
    // faded sign
    ctx.fillStyle = "#c8b890";
    ctx.fillRect(bx + 60, FLOOR - 70, 52, 22);
    ctx.fillStyle = "#8a2a1a";
    ctx.font = "bold 7px Segoe UI, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("VERBODEN", bx + 86, FLOOR - 61);
    ctx.fillText("TOEGANG", bx + 86, FLOOR - 52);
    // a soft green glow leaking out of the doorway
    const dg = ctx.createRadialGradient(bx + 6, FLOOR - 30, 4, bx + 6, FLOOR - 30, 70);
    dg.addColorStop(0, `rgba(140,255,200,${0.25 + 0.1 * Math.sin(t * 3)})`);
    dg.addColorStop(1, "rgba(140,255,200,0)");
    ctx.fillStyle = dg;
    ctx.fillRect(bx - 70, FLOOR - 100, 150, 100);
    // forest floor and the path
    ctx.fillStyle = "#4a5a30";
    ctx.fillRect(0, FLOOR, W, H - FLOOR);
    ctx.fillStyle = "#8a7a5a";
    ctx.beginPath();
    ctx.moveTo(0, FLOOR + 30);
    ctx.quadraticCurveTo(200, FLOOR + 10, bx, FLOOR + 2);
    ctx.lineTo(bx + 30, FLOOR + 6);
    ctx.quadraticCurveTo(200, FLOOR + 30, 0, FLOOR + 60);
    ctx.fill();
    ctx.fillStyle = "#3a4a26";
    for (let x = 0; x < W; x += 14) ctx.fillRect(x, FLOOR - 4 + ((x * 7) % 6), 2, 6);
  }

  // inside: the old bunker with the machine and the glowing crystal
  function drawLab(ctx, t, glow, wreck) {
    const g = ctx.createLinearGradient(0, 0, 0, FLOOR);
    g.addColorStop(0, "#1c1e1a");
    g.addColorStop(1, "#2c2e28");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, FLOOR);
    // cracked concrete wall blocks, damp stains and moss
    ctx.strokeStyle = "rgba(0,0,0,0.35)";
    ctx.lineWidth = 1;
    for (let y = 20; y < FLOOR; y += 40) {
      for (let x = (y / 40) % 2 ? 0 : 45; x < W; x += 90) {
        ctx.strokeRect(x, y, 90, 40);
      }
    }
    ctx.fillStyle = "rgba(20,30,16,0.35)";
    for (let i = 0; i < 9; i++) {
      ctx.beginPath();
      ctx.ellipse((i * 113) % W, 30 + ((i * 57) % 200), 30, 60, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = "rgba(60,90,40,0.6)";
    for (let i = 0; i < 14; i++) {
      ctx.beginPath();
      ctx.ellipse((i * 47) % W, FLOOR - 6 - ((i * 13) % 10), 18, 6, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    // a crack of daylight from the door on the left
    ctx.fillStyle = "rgba(255,220,160,0.10)";
    ctx.beginPath();
    ctx.moveTo(0, 120);
    ctx.lineTo(0, FLOOR);
    ctx.lineTo(170, FLOOR);
    ctx.fill();
    // rusty pipes
    ctx.strokeStyle = "#4a3a2a";
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(0, 30);
    ctx.lineTo(W, 30);
    ctx.moveTo(0, 270);
    ctx.lineTo(W, 270);
    ctx.stroke();
    ctx.fillStyle = "rgba(120,60,30,0.6)";
    for (let x = 30; x < W; x += 110) ctx.fillRect(x, 33, 3, 14 + (x % 20));
    // faded warning stripes
    for (let x = 0; x < W; x += 30) {
      ctx.fillStyle = (x / 30) % 2 ? "rgba(150,110,30,0.7)" : "rgba(20,20,20,0.7)";
      ctx.fillRect(x, FLOOR - 8, 30, 8);
    }
    ctx.fillStyle = "#2c2a24";
    ctx.fillRect(0, FLOOR, W, H - FLOOR);
    ctx.fillStyle = "rgba(255,255,255,0.04)";
    for (let x = 0; x < W; x += 60) ctx.fillRect(x, FLOOR + 10, 58, 2);
    // the machine with the crystal
    const cx = 330;
    ctx.fillStyle = "#4a4840";
    ctx.fillRect(cx - 50, FLOOR - 30, 100, 30);
    ctx.fillRect(cx - 50, 70, 100, 24);
    ctx.fillStyle = "rgba(120,60,30,0.5)";
    ctx.fillRect(cx - 46, FLOOR - 26, 20, 6);
    ctx.fillRect(cx + 20, 74, 24, 5);
    if (!wreck) {
      const k = 0.5 + 0.5 * Math.sin(t * (3 + glow * 20));
      // the crystal lights up the whole bunker
      const room = ctx.createRadialGradient(cx, 190, 10, cx, 190, 300);
      room.addColorStop(0, `rgba(120,255,${200 - glow * 160},${0.16 + glow * 0.18})`);
      room.addColorStop(1, "rgba(120,255,200,0)");
      ctx.fillStyle = room;
      ctx.fillRect(0, 0, W, H);
      const lg = ctx.createLinearGradient(cx - 36, 0, cx + 36, 0);
      lg.addColorStop(0, `rgba(80,255,${180 - glow * 140},0.35)`);
      lg.addColorStop(0.5, `rgba(${160 + glow * 95},255,${220 - glow * 200},${0.6 + 0.3 * k})`);
      lg.addColorStop(1, `rgba(80,255,${180 - glow * 140},0.35)`);
      ctx.fillStyle = lg;
      ctx.fillRect(cx - 36, 94, 72, FLOOR - 124);
      ctx.fillStyle = `rgba(255,255,255,${0.6 + 0.4 * k})`;
      ctx.beginPath();
      ctx.moveTo(cx, 150 - 20);
      ctx.lineTo(cx + 14, 190);
      ctx.lineTo(cx, 250);
      ctx.lineTo(cx - 14, 190);
      ctx.fill();
      ctx.strokeStyle = "rgba(220,240,255,0.4)";
      ctx.lineWidth = 2;
      ctx.strokeRect(cx - 36, 94, 72, FLOOR - 124);
    } else {
      ctx.fillStyle = "#141412";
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
    // old control desk with a stencilled label
    ctx.fillStyle = "#3a3830";
    ctx.fillRect(110, FLOOR - 70, 90, 70);
    ctx.fillStyle = wreck ? "#111" : glow > 0.6 ? (Math.floor(t * 8) % 2 ? "#ff3030" : "#601010") : glow > 0 ? "#30a060" : "#1a2a1a";
    ctx.fillRect(118, FLOOR - 62, 74, 26);
    ctx.fillStyle = "#e8e4dc";
    ctx.font = "bold 9px Segoe UI, sans-serif";
    ctx.textAlign = "center";
    if (!wreck) ctx.fillText(glow > 0.6 ? "OVERBELAST!" : "EXPERIMENT 31", 155, FLOOR - 46);
    ctx.fillStyle = "#ffd24a";
    ctx.beginPath();
    ctx.arc(176, FLOOR - 24, 6, 0, Math.PI * 2);
    ctx.fill();
  }

  G.c5level1 = {
    title: "Level 1 — Het ongeluk (31 jaar)",
    intro:
      "Je bent 31 en je carrière zit erop. Tijd voor rust. Op een dag ga je <strong>wandelen in de natuur</strong>, diep het bos in...<br>" +
      "Daar vind je een <strong>verlaten bunker</strong>, half overwoekerd. Binnen staat een oude machine met een <strong>gloeiend kristal</strong>: <strong>Experiment 31</strong>. Je raakt hem aan en de machine slaat aan! Ram op <strong>SPATIE</strong> om hem uit te zetten. Het helpt niet.<br>" +
      "Na de klap heb je <strong>superkrachten</strong>. Daarna kies je met <strong>← →</strong> en <strong>SPATIE</strong> (of klik): word je een <strong>superheld</strong> of een <strong>superschurk</strong>?",

    drawBackground(ctx, t) {
      drawForest(ctx, t);
    },

    start(api) {
      this.api = api;
      this.phase = "walk";
      this.timer = WALK_MS;
      this.heat = 20;
      this.cool = 0;
      this.flashT = 0;
      this.choice = 0;
      this.rects = [];
      this.done = false;
      this.shake = 0;
    },

    onAction() {
      // SPACE skips the walk to the bunker
      if (this.phase === "walk") {
        this.timer = Math.min(this.timer, 1);
        return;
      }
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
      if (this.phase === "walk") {
        if (this.timer <= 0) {
          this.phase = "touch";
          this.timer = TOUCH_MS;
        }
      } else if (this.phase === "touch") {
        if (this.timer <= 0) {
          this.phase = "overload";
          this.timer = OVERLOAD_MS;
          G.fx.shake(3, 300);
        }
      } else if (this.phase === "overload") {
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
      const look = HIKER();
      if (this.phase === "walk") {
        // hiking up the path to the bunker
        drawForest(ctx, t);
        const k = 1 - Math.max(0, this.timer) / WALK_MS;
        const x = 40 + k * 260;
        drawHiker(ctx, x, FLOOR + 6 - k * 4, 0.8, look, { adult: true, t, facing: 1, pose: k < 0.85 ? "walk" : "stand" });
        if (k > 0.55) G.drawBubble(ctx, x, FLOOR - 90, k > 0.85 ? "Er brandt licht binnen...?" : "Hé... wat is dát voor bunker?");
        ctx.fillStyle = "rgba(255,255,255,0.7)";
        ctx.font = "12px Segoe UI, sans-serif";
        ctx.textAlign = "center";
        ctx.fillText("SPATIE = verder", W / 2, H - 14);
        return;
      }
      const wreck = this.phase !== "overload" && this.phase !== "touch";
      ctx.save();
      if (this.phase === "overload" && this.heat > 60) ctx.translate((Math.random() - 0.5) * (this.heat - 60) * 0.15, 0);
      drawLab(ctx, t, this.phase === "overload" ? this.heat / 100 : 0, wreck);
      ctx.restore();
      if (this.phase === "touch") {
        // reaching for the glowing tube
        const k = 1 - Math.max(0, this.timer) / TOUCH_MS;
        drawHiker(ctx, 262, FLOOR, 0.9, look, { adult: true, t, facing: 1, pose: "stand", armAngle: -0.05 - k * 0.3 });
        G.drawBubble(ctx, 250, FLOOR - 110, k < 0.6 ? "Een kristal... het gloeit nog steeds." : "Wat gebeurt er als ik...");
        if (k > 0.85) G.drawBanner(ctx, "DE MACHINE SLAAT AAN!", "#ff6040", 60);
        return;
      }
      if (this.phase === "overload") {
        drawHiker(ctx, 230, FLOOR, 0.9, look, { adult: true, t, facing: -1, pose: "stand", armAngle: this.cool % 2 ? -0.2 : 0.3, angry: this.heat > 60 });
        ctx.fillStyle = "rgba(0,0,0,0.6)";
        ctx.fillRect(W / 2 - 120, 12, 240, 14);
        ctx.fillStyle = this.heat > 75 ? "#ff3030" : "#e0a020";
        ctx.fillRect(W / 2 - 120, 12, 240 * (this.heat / 100), 14);
        ctx.fillStyle = "#fff";
        ctx.font = "bold 10px Segoe UI, sans-serif";
        ctx.textAlign = "center";
        ctx.fillText(`MACHINE ${Math.round(this.heat)}% · RAM SPATIE OP DE NOODKNOP`, W / 2, 23);
      } else if (this.phase === "boom") {
        drawHiker(ctx, 180, FLOOR, 0.9, look, { adult: true, t, facing: 1, pose: "down", eyesClosed: true, noBlood: true });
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
        drawHiker(ctx, 200, FLOOR, 0.9, look, { adult: true, t, facing: 1, pose: "stand", armAngle: -0.4 });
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
      return this.phase === "walk" ? "Een wandeling in het bos" : this.phase === "overload" || this.phase === "touch" ? "Experiment 31" : this.phase === "choice" ? "Kies je kant" : "";
    },
  };
})();
