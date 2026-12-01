(() => {
  const { W, H } = G;
  const wx = G.wx;
  const LANE_ME = 352, LANE_FOE = 300;
  const PASS_MS = 3400;
  const BLOCK_WINDOW = 420;
  const PASSES = 3;

  function drawLists(ctx, t) {
    const g = ctx.createLinearGradient(0, 0, 0, 200);
    g.addColorStop(0, "#6a88a8");
    g.addColorStop(1, "#b8b4a0");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, 200);
    // stands with the crowd
    ctx.fillStyle = "#5a3a22";
    ctx.fillRect(0, 120, W, 80);
    for (let i = 0; i < 40; i++) {
      ctx.fillStyle = ["#7a2a2a", "#2a4a7a", "#7a6a2a", "#3a6a3a", "#6a6a6a"][i % 5];
      ctx.beginPath();
      ctx.arc(8 + i * 14, 130 + (i % 3) * 18 + Math.sin(t * 6 + i) * 1.5, 6, 0, Math.PI * 2);
      ctx.fill();
    }
    for (let x = 20; x < W; x += 90) {
      ctx.fillStyle = x % 180 ? "#9a1a1a" : "#1a3a8a";
      ctx.beginPath();
      ctx.moveTo(x, 40);
      ctx.lineTo(x + 30, 40);
      ctx.lineTo(x + 30, 100);
      ctx.lineTo(x + 15, 90);
      ctx.lineTo(x, 100);
      ctx.fill();
      ctx.fillStyle = "#3a2a1a";
      ctx.fillRect(x + 13, 30, 4, 90);
    }
    ctx.fillStyle = "#8a7a5a";
    ctx.fillRect(0, 200, W, H - 200);
    ctx.fillStyle = "rgba(0,0,0,0.07)";
    for (let i = 0; i < 40; i++) ctx.fillRect((i * 71) % W, 210 + ((i * 43) % 230), 18, 3);
    // the tilt barrier between the riders
    ctx.fillStyle = "#e8e4dc";
    ctx.fillRect(0, 318, W, 8);
    ctx.fillStyle = "#9a1a1a";
    for (let x = 0; x < W; x += 40) ctx.fillRect(x, 318, 20, 8);
    for (let x = 10; x < W; x += 60) {
      ctx.fillStyle = "#5a4a3a";
      ctx.fillRect(x, 326, 5, 16);
    }
  }

  function drawRider(ctx, x, y, facing, t, kind, look, lanceY, opts = {}) {
    wx.drawHorse(ctx, x, y, 0.8, t, { facing, run: 1.6, color: opts.horse, down: opts.down });
    if (opts.down) return;
    const tip = { x: x + facing * 110, y: lanceY };
    // the lance from the hand to the tip
    const hx = x + facing * 10, hy = y - 66;
    ctx.strokeStyle = opts.lanceColor || "#e8e4dc";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(hx - facing * 22, hy + 2);
    ctx.lineTo(tip.x, tip.y);
    ctx.stroke();
    ctx.strokeStyle = opts.stripe || "#9a1a1a";
    ctx.setLineDash([8, 8]);
    ctx.stroke();
    ctx.setLineDash([]);
    wx.drawWarrior(ctx, x - facing * 4, y - 36, 0.56, kind, { look, facing, pose: "sit", t, armAngle: 0.1, weapon: null, block: opts.block, noShadow: true, tabard: opts.tabard });
  }

  G.WARRIOR_LEVELS.ridder[3] = {
    title: "Level 3 — Het toernooi (43 jaar)",
    intro:
      "Je bent 43 en mag als ridder meedoen aan het <strong>toernooi van de koning</strong>: <strong>lanssteken</strong> te paard!<br>" +
      "Richt je lans met <strong>↑ ↓</strong> op het <strong>schild</strong> van je tegenstander (het wiebelt mee met zijn paard). Midden op het schild = <strong>2 punten</strong>, rand = 1.<br>" +
      "Houd vlak voor de botsing <strong>B</strong> ingedrukt om zijn lans met je schild af te weren (niet te vroeg!). Drie rondes, of gooi hem in één keer van zijn paard met 2× vol raak.",

    drawBackground(ctx, t) {
      drawLists(ctx, t);
    },

    start(api) {
      this.api = api;
      this.pass = 0;
      this.me = 0;
      this.foe = 0;
      this.full = 0;
      this.timer = 1400;
      this.state = "ready";
      this.lance = 186;
      this.offset = 0;
      this.blockT = -1;
      this.result = null;
      this.resultT = 0;
      this.foeLook = wx.foeLook("ridder", { shirt: "#8a8e96" });
      this.myLook = wx.playerLook("ridder");
      this.popups = [];
      this.over = false;
      this.won = 0;
      this.unhorsed = false;
    },

    // horse positions during a pass: 0 = start, 1 = impact
    progress() {
      return G.clamp(1 - this.timer / PASS_MS, 0, 1);
    },

    foeShield(t) {
      return LANE_FOE - 60 + this.offset + Math.sin(t * 7.5) * 16 + Math.sin(t * 3.1) * 7;
    },

    update(dt, t) {
      if (this.over) return;
      this.popups = G.updatePopups(this.popups, dt);
      if (this.won) {
        this.won -= dt;
        if (this.won <= 0) {
          this.over = true;
          this.api.complete();
        }
        return;
      }
      const s = dt / 1000;
      if (G.held.up) this.lance -= 120 * s;
      if (G.held.down) this.lance += 120 * s;
      this.lance = G.clamp(this.lance, 180, 300);
      // track how long the shield has been up
      if (G.held.block) this.blockT = this.blockT < 0 ? 0 : this.blockT + dt;
      else this.blockT = -1;

      this.timer -= dt;
      if (this.state === "ready") {
        if (this.timer <= 0) {
          this.state = "charge";
          this.timer = PASS_MS;
          this.pass++;
          // every pass he holds his shield a bit differently
          this.offset = (Math.random() - 0.5) * 36;
        }
        return;
      }
      if (this.state === "charge" && this.timer <= 0) {
        // impact!
        const shieldY = this.foeShield(t);
        const diff = Math.abs(this.lance - shieldY);
        let pts = 0, text;
        if (diff < 7) {
          pts = 2;
          this.full++;
          text = "VOL RAAK! +2";
        } else if (diff < 16) {
          pts = 1;
          text = "Raak! +1";
        } else text = "Mis!";
        this.me += pts;
        const blocked = this.blockT >= 0 && this.blockT < BLOCK_WINDOW + 400 && this.blockT > 0;
        const early = this.blockT > BLOCK_WINDOW + 400;
        let foeText;
        if (blocked) foeText = "Afgeweerd!";
        else {
          this.foe += Math.random() < 0.25 ? 2 : 1;
          foeText = early ? "Schild te vroeg omhoog!" : "Hij raakt jou!";
          G.fx.shake(6, 300);
        }
        if (pts) G.fx.shake(pts === 2 ? 8 : 4, 250);
        this.popups.push({ text, x: W / 2, y: 120, color: pts === 2 ? "#ffe066" : pts ? "#6ee07a" : "#ff6b6b", life: 1600 });
        this.popups.push({ text: foeText, x: W / 2, y: 150, color: blocked ? "#9fd3ff" : "#ff6b6b", life: 1600 });
        if (this.full >= 2) {
          this.unhorsed = true;
          this.won = 3200;
          this.popups.push({ text: "Je stoot hem van zijn paard!", x: W / 2, y: 90, color: "#ffe066", life: 2500 });
          return;
        }
        this.state = "ready";
        this.timer = 1900;
        if (this.pass >= PASSES && this.me !== this.foe) {
          if (this.me > this.foe) {
            this.won = 2800;
            this.popups.push({ text: `Gewonnen met ${this.me} tegen ${this.foe}!`, x: W / 2, y: 90, color: "#ffe066", life: 2500 });
          } else {
            this.over = true;
            this.api.fail(`Verloren met ${this.me} tegen ${this.foe} punten. De koning kijkt teleurgesteld.`);
          }
        } else if (this.pass >= PASSES) this.popups.push({ text: "Gelijkspel! Nog een ronde.", x: W / 2, y: 90, color: "#ffe066", life: 1800 });
      }
    },

    render(ctx, t) {
      drawLists(ctx, t);
      const k = this.state === "charge" ? this.progress() : this.state === "ready" && this.pass ? 1 : 0;
      // riders start at the edges and meet in the middle
      const meX = 60 + k * 180, foeX = W - 60 - k * 180;
      const shieldY = this.foeShield(t);
      drawRider(ctx, foeX, LANE_FOE, -1, t, "ridder", this.foeLook, LANE_ME - 70, { horse: "#2a2a2a", stripe: "#1a3a8a", tabard: "#1a3a8a", down: this.unhorsed && !!this.won });
      if (!(this.unhorsed && this.won)) wx.drawShield(ctx, foeX - 14, shieldY + 40, 1.05, -1, "heater", true);
      else G.drawKid(ctx, foeX + 30, LANE_FOE + 10, 0.56, this.foeLook, { adult: true, t, facing: -1, pose: "down", dizzy: true });
      drawRider(ctx, meX, LANE_ME, 1, t, "ridder", this.myLook, this.lance, { block: G.held.block });
      // aiming helper: where your lance points and the shield's centre
      ctx.strokeStyle = "rgba(255,230,120,0.8)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(foeX - 14, this.lance, 6, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = "rgba(255,255,255,0.5)";
      ctx.fillRect(foeX - 30, shieldY - 1, 32, 2);
      // scores
      ctx.fillStyle = "rgba(0,0,0,0.6)";
      ctx.fillRect(W / 2 - 110, 8, 220, 46);
      ctx.fillStyle = "#e8e4dc";
      ctx.font = "bold 14px Segoe UI, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(`Ronde ${Math.max(1, this.pass)}/${PASSES}`, W / 2, 26);
      ctx.fillText(`Jij ${this.me} — ${this.foe} Blauwe Ridder`, W / 2, 46);
      ctx.fillStyle = "#ffe066";
      ctx.textAlign = "left";
      ctx.font = "12px Segoe UI, sans-serif";
      ctx.fillText(`Vol raak: ${this.full}/2`, 12, 24);
      if (this.state === "charge" && this.timer < BLOCK_WINDOW + 300) {
        ctx.fillStyle = "#9fd3ff";
        ctx.font = "bold 18px Segoe UI, sans-serif";
        ctx.textAlign = "center";
        ctx.fillText("SCHILD! (B)", W / 2, 200);
      }
      if (this.won) G.drawBanner(ctx, "Toernooi gewonnen!", "#ffe066", 380);
      G.drawPopups(ctx, this.popups);
    },

    hud() {
      return `Toernooi · ${this.me}-${this.foe}`;
    },
  };
})();
