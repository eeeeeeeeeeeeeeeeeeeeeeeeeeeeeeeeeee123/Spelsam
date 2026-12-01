(() => {
  const { W, H } = G;
  const wx = G.wx;
  const CARDS = [
    { id: "ridder", title: "RIDDER", lines: ["Europa, 1250", "Zwaard en schild", "Eindbaas: de draak"], color: "#c0c8d8" },
    { id: "viking", title: "VIKING", lines: ["Scandinavië, 900", "Bijl en rond schild", "Eindbaas: de IJsreus"], color: "#d0a060" },
    { id: "samoerai", title: "SAMOERAI", lines: ["Japan, 1600", "Katana en shuriken", "Eindbaas: de Oni-generaal"], color: "#e05050" },
  ];

  function drawPortal(ctx, t) {
    ctx.fillStyle = "#06070a";
    ctx.fillRect(0, 0, W, H);
    for (let i = 0; i < 14; i++) {
      ctx.strokeStyle = `rgba(${120 + i * 8},${160 + i * 4},255,${0.05 + i * 0.012})`;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.ellipse(W / 2, H / 2 + 20, 40 + i * 22 + Math.sin(t * 2 + i) * 4, 20 + i * 12, t * 0.3 + i * 0.2, 0, Math.PI * 2);
      ctx.stroke();
    }
  }

  G.c6level1 = {
    title: "Level 1 — De tijdmachine (41 jaar)",
    intro:
      "Je bent 41 en bezoekt een museum waar een <strong>tijdmachine</strong> wordt getest. Je drukt op de verkeerde knop...<br>" +
      "Een flits, en je tuimelt door de tijd. <strong>Waar kom je terecht?</strong><br>" +
      "Kies met <strong>← →</strong> en <strong>SPATIE</strong> (of klik): <strong>ridder</strong>, <strong>viking</strong> of <strong>samoerai</strong>.",

    drawBackground(ctx, t) {
      drawPortal(ctx, t);
    },

    start(api) {
      this.api = api;
      this.choice = 0;
      this.rects = [];
      this.done = false;
      this.timer = 0;
    },

    onDirection(dx) {
      if (!this.done && dx) this.choice = G.clamp(this.choice + dx, 0, 2);
    },
    onAction() {
      this.pick();
    },
    onPointer(x, y) {
      const i = this.rects.findIndex((r) => x > r.x && x < r.x + r.w && y > r.y && y < r.y + r.h);
      if (i >= 0) {
        this.choice = i;
        this.pick();
      }
    },
    pick() {
      if (this.done) return;
      this.done = true;
      G.setWarrior(CARDS[this.choice].id);
      this.timer = 1400;
      G.fx.shake(6, 400);
    },

    update(dt) {
      if (this.done) {
        this.timer -= dt;
        if (this.timer <= 0 && !this.ended) {
          this.ended = true;
          this.api.complete();
        }
      }
    },

    render(ctx, t) {
      drawPortal(ctx, t);
      ctx.fillStyle = "#e8e4dc";
      ctx.font = "bold 20px Segoe UI, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText("Waar brengt de tijdmachine je heen?", W / 2, 46);
      this.rects = [];
      CARDS.forEach((c, i) => {
        const w = 160, h = 330, x = 20 + i * 170, y = 70;
        this.rects.push({ x, y, w, h });
        const sel = this.choice === i;
        ctx.fillStyle = sel ? "rgba(30,30,36,0.95)" : "rgba(14,14,18,0.85)";
        ctx.fillRect(x, y, w, h);
        ctx.strokeStyle = sel ? c.color : "#3a3d44";
        ctx.lineWidth = sel ? 3 : 1;
        ctx.strokeRect(x, y, w, h);
        wx.drawWarrior(ctx, x + w / 2, y + 205, 1.25, c.id, { facing: i === 2 ? -1 : 1, t, armAngle: sel ? -1.6 : -0.6, pose: "stand" });
        ctx.fillStyle = c.color;
        ctx.font = "bold 18px Segoe UI, sans-serif";
        ctx.textAlign = "center";
        ctx.fillText(c.title, x + w / 2, y + 240);
        ctx.fillStyle = "#c8c4bc";
        ctx.font = "12px Segoe UI, sans-serif";
        c.lines.forEach((l, k) => ctx.fillText(l, x + w / 2, y + 264 + k * 17));
      });
      if (this.done) {
        ctx.fillStyle = `rgba(255,255,255,${Math.min(1, (1400 - this.timer) / 900)})`;
        ctx.fillRect(0, 0, W, H);
      }
      ctx.fillStyle = "rgba(255,255,255,0.6)";
      ctx.font = "12px Segoe UI, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText("← → kiezen · SPATIE bevestigen (of klik)", W / 2, H - 16);
    },

    hud() {
      return "Kies je krijger";
    },
  };
})();
