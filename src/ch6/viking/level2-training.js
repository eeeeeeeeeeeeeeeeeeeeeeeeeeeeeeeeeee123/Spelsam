(() => {
  const { W, H } = G;
  const sx = G.sx, wx = G.wx;
  const AXE_MS = 40000;
  const NEED_TARGETS = 8;
  const STEPS = 10;
  const VOLLEY_WARN = 900;
  const WALL_HP = 3;

  function drawYard(ctx, t) {
    ctx.fillStyle = "#4a5a3a";
    ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = "#42523a";
    for (let i = 0; i < 40; i++) ctx.fillRect((i * 83) % W, 50 + ((i * 59) % 390), 22, 4);
    // longhouses behind the yard
    for (const x of [30, 200, 370]) {
      ctx.fillStyle = "#3a2a1a";
      ctx.beginPath();
      ctx.moveTo(x, 110);
      ctx.lineTo(x + 70, 50);
      ctx.lineTo(x + 140, 110);
      ctx.fill();
      ctx.fillStyle = "#5a4028";
      ctx.fillRect(x + 10, 110, 120, 30);
    }
    ctx.fillStyle = "rgba(0,0,0,0.25)";
    ctx.fillRect(16, 150, W - 32, 3);
  }

  function drawShore(ctx, t, step) {
    const g = ctx.createLinearGradient(0, 0, 0, 220);
    g.addColorStop(0, "#5a6a7a");
    g.addColorStop(1, "#9a9a8a");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, 220);
    ctx.fillStyle = "#6a6a5a";
    ctx.fillRect(0, 220, W, H - 220);
    ctx.fillStyle = "rgba(0,0,0,0.08)";
    for (let i = 0; i < 30; i++) ctx.fillRect(((i * 71) - step * 14) % W + W * (((i * 71) - step * 14) % W < 0 ? 1 : 0), 230 + ((i * 41) % 200), 18, 3);
    // the archers on the hill
    for (let i = 0; i < 4; i++) {
      const x = 470 + (i % 2) * 30, y = 230 + i * 18;
      wx.drawWarrior(ctx, x, y, 0.55, "viking", { look: { ...G.playerKidLook(), shirt: "#3a3a2a", pants: "#2a2a20" }, facing: -1, t, armAngle: -0.4, weapon: "bow", shield: null, noShadow: false });
    }
  }

  G.WARRIOR_LEVELS.viking[2] = {
    title: "Level 2 — Dorpstraining (42 jaar)",
    intro:
      "Je bent 42 en landt in <strong>Scandinavië, 900</strong>. Het dorp neemt je op, maar eerst moet je laten zien wat je kunt.<br>" +
      "<strong>Deel 1:</strong> gooi met <strong>bijlen</strong> (klik of muis vasthouden) naar de <strong>8 houten schijven</strong>, binnen 40 seconden.<br>" +
      "<strong>Deel 2: de schildmuur.</strong> Houd <strong>B</strong> ingedrukt als de pijlenregen komt (rood <strong>!</strong>) en loop met <strong>→</strong> een stap vooruit als het veilig is. 10 stappen tot bij de boogschutters.",

    drawBackground(ctx, t) {
      drawYard(ctx, t);
    },

    start(api) {
      this.api = api;
      wx.setupTop(this, { kind: "viking", arena: { x: 16, y: 300, w: W - 32, h: 140 }, x: W / 2, y: 400, hp: 5 });
      this.missile = { ...wx.MISSILES.viking, cost: 16, cd: 380 };
      this.failMsg = "Te veel pijlen. De dorpsoudste schudt zijn hoofd.";
      this.phase = "axes";
      this.timer = AXE_MS;
      this.hits = 0;
      this.spawnTargets();
      this.step = 0;
      this.volley = null;
      this.volleyT = 1800;
      this.wallHp = WALL_HP;
      this.prevRight = false;
      this.marchT = 0;
    },

    spawnTargets() {
      const spots = [[80, 190], [170, 230], [270, 180], [370, 240], [460, 190], [120, 270], [320, 270], [430, 280]];
      for (const [x, y] of spots) {
        const moving = Math.random() < 0.5;
        sx.spawn(this, "custom", x, y, {
          hp: 1, maxHp: 1, r: 14, vanish: false, moving, base: x, ph: Math.random() * 6,
          update: (L, e, dt) => {
            if (e.moving) {
              e.ph += dt / 1000;
              e.x = e.base + Math.sin(e.ph * 1.6) * 40;
            }
          },
          draw: (ctx, e) => {
            ctx.fillStyle = "#3a2a1a";
            ctx.fillRect(e.x - 2, e.y - 6, 4, 26);
            for (const [r, c] of [[14, "#c8a878"], [10, "#9a2a1a"], [6, "#c8a878"], [2.5, "#9a2a1a"]]) {
              ctx.fillStyle = c;
              ctx.beginPath();
              ctx.arc(e.x, e.y - 16, r, 0, Math.PI * 2);
              ctx.fill();
            }
          },
          drawDead: (ctx, e) => {
            ctx.fillStyle = "#3a2a1a";
            ctx.fillRect(e.x - 2, e.y - 6, 4, 26);
            ctx.fillStyle = "#8a6a4a";
            ctx.fillRect(e.x - 10, e.y + 14, 20, 5);
          },
        });
      }
    },

    onEnemyDown() {
      this.hits++;
      sx.popup(this, `Raak! ${this.hits}/${NEED_TARGETS}`, W / 2, 140, "#ffe066");
      if (this.hits >= NEED_TARGETS) {
        this.phase = "wall";
        this.enemies = [];
        this.blasts = [];
        sx.popup(this, "Deel 2: de schildmuur!", W / 2, 120, "#ffe066");
      }
    },

    update(dt) {
      if (this.over) return;
      if (sx.updateWin(this, dt)) return;
      if (this.phase === "axes") {
        sx.updatePlayer(this, dt);
        sx.updateEnemies(this, dt);
        sx.updateProjectiles(this, dt);
        this.timer -= dt;
        if (this.timer <= 0 && this.phase === "axes") {
          this.over = true;
          this.api.fail("Te weinig schijven geraakt. De andere vikingen lachen je uit.");
        }
        return;
      }
      // shield wall
      this.popups = G.updatePopups(this.popups, dt);
      this.flash = Math.max(0, this.flash - dt);
      this.marchT = Math.max(0, this.marchT - dt);
      const right = !!G.held.right;
      if (right && !this.prevRight && !G.held.block && this.marchT <= 0) {
        this.step++;
        this.marchT = 350;
        if (this.step >= STEPS) {
          this.won = 2800;
          sx.popup(this, "De boogschutters vluchten! Welkom in de clan!", W / 2, 120, "#ffe066");
        }
      }
      this.prevRight = right;
      this.volleyT -= dt;
      if (!this.volley && this.volleyT <= 0) {
        this.volley = { warn: VOLLEY_WARN - this.step * 25 };
      }
      if (this.volley) {
        this.volley.warn -= dt;
        if (this.volley.warn <= 0) {
          if (G.held.block) sx.popup(this, "Pijlen in je schild!", 200, 200, "#9fd3ff");
          else {
            this.wallHp--;
            this.flash = 300;
            G.fx.shake(5, 250);
            G.fx.bleed(200, 330, 30, { n: 14 });
            sx.popup(this, "Geraakt! -1 ❤", 200, 200, "#ff6b6b");
            if (this.wallHp <= 0) {
              this.over = true;
              this.api.fail("Je bent door de pijlen geveld. De schildmuur breekt.");
            }
          }
          this.volley = null;
          this.volleyT = 900 + Math.random() * 1400;
        }
      }
    },

    render(ctx, t) {
      if (this.phase === "axes") {
        drawYard(ctx, t);
        sx.renderCombat(ctx, this, t);
        sx.drawHud(ctx, this, `Schijven ${this.hits}/${NEED_TARGETS} · ${Math.max(0, Math.ceil(this.timer / 1000))}s`);
        return;
      }
      drawShore(ctx, t, this.step);
      // the shield wall: you in the middle of your clan
      const x0 = 120 + this.step * 22;
      const block = !!G.held.block;
      for (let i = -2; i <= 2; i++) {
        const isMe = i === 0;
        const x = x0 + i * 4, y = 300 + i * 26;
        wx.drawWarrior(ctx, x, y, 0.9, "viking", { look: isMe ? undefined : wx.foeLook("viking", { shirt: "#5a3a22" }), facing: 1, t, armAngle: block ? -1.35 : -0.6, block: isMe ? block : true, pose: "stand" });
      }
      if (this.volley) {
        ctx.fillStyle = "#ff4040";
        ctx.font = "bold 40px Segoe UI, sans-serif";
        ctx.textAlign = "center";
        ctx.fillText("!", x0 + 40, 200);
        const k = Math.max(0, this.volley.warn / VOLLEY_WARN);
        ctx.strokeStyle = "#8a6a3a";
        ctx.lineWidth = 2;
        for (let i = 0; i < 10; i++) {
          const ax = 460 - (1 - k) * (460 - x0) + i * 6, ay = 220 - Math.sin((1 - k) * Math.PI) * 120 + (i % 3) * 8;
          ctx.beginPath();
          ctx.moveTo(ax, ay);
          ctx.lineTo(ax - 10, ay + 4);
          ctx.stroke();
        }
      }
      if (this.flash > 0) {
        ctx.fillStyle = `rgba(160,10,10,${0.3 * (this.flash / 300)})`;
        ctx.fillRect(0, 0, W, H);
      }
      ctx.fillStyle = "#d84848";
      ctx.font = "15px Segoe UI, sans-serif";
      ctx.textAlign = "left";
      ctx.fillText("❤".repeat(Math.max(0, this.wallHp)), 12, 22);
      ctx.fillStyle = "#e8e4dc";
      ctx.font = "bold 13px Segoe UI, sans-serif";
      ctx.textAlign = "right";
      ctx.fillText(`Stappen ${this.step}/${STEPS} · B = schild · → = stap`, W - 12, 22);
      if (this.won) G.drawBanner(ctx, "Welkom in de clan!", "#ffe066", 120);
      G.drawPopups(ctx, this.popups);
    },

    hud() {
      return this.phase === "axes" ? `Bijlwerpen ${this.hits}/${NEED_TARGETS}` : `Schildmuur ${this.step}/${STEPS}`;
    },
  };
})();
