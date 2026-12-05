(() => {
  const { W, H } = G;
  const sx = G.sx;
  const VAULT_DOOR = { x: 440, y: 154, w: 20, h: 152 };
  const BASE_WALLS = [
    { x: 440, y: 44, w: 84, h: 110 }, { x: 440, y: 306, w: 84, h: 134 },
    { x: 200, y: 110, w: 24, h: 24 }, { x: 200, y: 330, w: 24, h: 24 }, { x: 320, y: 220, w: 24, h: 24 },
  ];
  const CAR = { x: 30, y: 370, w: 70, h: 56 };
  const CRACK_MS = 3500;
  const GAP = 76;
  const LASERS = [
    { min: 130, max: 260, speed: 70 },
    { min: 250, max: 420, speed: 95 },
  ];

  function drawVault(ctx, t, L) {
    ctx.fillStyle = "#08090a";
    ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = "#24262a";
    ctx.fillRect(16, 44, W - 32, H - 54);
    for (let x = 16; x < W - 16; x += 48) {
      ctx.fillStyle = "rgba(255,255,255,0.03)";
      ctx.fillRect(x, 44, 2, H - 54);
    }
    // vault interior
    ctx.fillStyle = "#3a3220";
    ctx.fillRect(460, 154, 64, 152);
    for (const w of BASE_WALLS) {
      ctx.fillStyle = "#4a4c52";
      ctx.fillRect(w.x, w.y, w.w, w.h);
    }
    const open = L && L.cracked;
    ctx.fillStyle = open ? "#3a3c40" : "#7a7c84";
    if (!open) ctx.fillRect(VAULT_DOOR.x, VAULT_DOOR.y, VAULT_DOOR.w, VAULT_DOOR.h);
    else ctx.fillRect(VAULT_DOOR.x - 60, VAULT_DOOR.y - 8, 60, 8);
    ctx.fillStyle = "#c0a040";
    if (!open) {
      ctx.beginPath();
      ctx.arc(VAULT_DOOR.x + 10, VAULT_DOOR.y + 76, 8, 0, Math.PI * 2);
      ctx.fill();
    }
    // your hovercar
    ctx.fillStyle = "#1a0e20";
    ctx.beginPath();
    ctx.roundRect(CAR.x, CAR.y, CAR.w, CAR.h, 14);
    ctx.fill();
    ctx.fillStyle = "rgba(200,80,255,0.6)";
    ctx.fillRect(CAR.x + 10, CAR.y + CAR.h - 6, CAR.w - 20, 3);
    ctx.fillStyle = "rgba(255,40,40,0.5)";
    ctx.fillRect(CAR.x + 14, CAR.y + 10, CAR.w - 28, 14);
  }

  G.SIDE_LEVELS.schurk[3] = {
    blockHint: true,
    title: "Level 3 — De kluis kraken (33 jaar)",
    intro:
      "Je bent 33 en hebt geld nodig voor je plannen. Vannacht kraak je de <strong>kluis van de Centrale Bank</strong>.<br>" +
      "Glip door het <strong>gat</strong> in de rode <strong>laserstralen</strong>: raak je er één, dan gaat het <strong>alarm</strong> af en komen er extra robots. Ga bij de kluisdeur staan en <strong>houd SPATIE ingedrukt</strong> om hem open te wrikken.<br>" +
      "Pak de <strong>3 zakken goud</strong> en vlucht terug naar je <strong>zweefauto</strong> linksonder. Klik = energiestraal.",

    drawBackground(ctx, t) {
      drawVault(ctx, t, null);
    },

    start(api) {
      this.api = api;
      this.cracked = false;
      sx.setup(this, { walls: [...BASE_WALLS, VAULT_DOOR] });
      Object.assign(this, sx.inputs(this));
      this.failMsg = "De beveiligingsrobots hebben je uitgeschakeld.";
      this.p = sx.newPlayer(70, 340, "schurk", { hp: 6 });
      this.aim = { x: 300, y: 240 };
      this.lasers = LASERS.map((l, i) => ({ ...l, x: l.min + i * 40, dir: 1, gap: 150 + i * 160, gdir: i ? -1 : 1 }));
      this.crack = 0;
      this.alarm = 0;
      this.alarms = 0;
      this.gold = [{ x: 480, y: 180 }, { x: 505, y: 230 }, { x: 480, y: 280 }].map((g) => ({ ...g, got: false }));
      this.bags = 0;
      sx.spawn(this, "robot", 380, 100);
      sx.spawn(this, "robot", 380, 380);
    },

    triggerAlarm() {
      if (this.alarm > 0) return;
      this.alarm = 9000;
      this.alarms++;
      sx.popup(this, "ALARM!", W / 2, 90, "#ff3030");
      G.fx.shake(3, 300);
      sx.spawn(this, "robot", 420, 60);
      sx.spawn(this, "robot", 420, 420);
      sx.spawn(this, "drone", 300, 60);
      if (this.alarms > 1) sx.spawn(this, "drone", 300, 420);
    },

    update(dt) {
      if (this.over) return;
      if (sx.updateWin(this, dt)) return;
      const s = dt / 1000;
      sx.updatePlayer(this, dt, { speedMul: 1 - this.bags * 0.08 });
      sx.updateEnemies(this, dt);
      sx.updateProjectiles(this, dt);
      if (this.over) return;
      this.alarm = Math.max(0, this.alarm - dt);
      const p = this.p;
      for (const l of this.lasers) {
        l.x += l.dir * l.speed * s;
        if (l.x > l.max) l.dir = -1;
        if (l.x < l.min) l.dir = 1;
        l.gap += l.gdir * 45 * s;
        if (l.gap > 390) l.gdir = -1;
        if (l.gap < 100) l.gdir = 1;
        if (Math.abs(p.x - l.x) < 6 && Math.abs(p.y - 10 - l.gap) > GAP / 2 - 8) this.triggerAlarm();
      }
      // crack the vault by holding SPACE next to it
      if (!this.cracked) {
        const near = p.x > VAULT_DOOR.x - 40 && p.y > VAULT_DOOR.y && p.y < VAULT_DOOR.y + VAULT_DOOR.h;
        if (near && G.held.action) {
          this.crack += dt;
          if (Math.random() < 0.3) G.fx.sparks(VAULT_DOOR.x, p.y - 20, 2);
          if (this.crack >= CRACK_MS) {
            this.cracked = true;
            this.walls = [...BASE_WALLS];
            G.fx.shake(6, 400);
            sx.popup(this, "De kluis is open!", W / 2, 110, "#c050ff");
          }
        } else this.crack = Math.max(0, this.crack - dt * 0.3);
      }
      for (const g of this.gold) {
        if (!g.got && Math.hypot(g.x - p.x, g.y - p.y) < 22) {
          g.got = true;
          this.bags++;
          sx.popup(this, `Goud ${this.bags}/3`, g.x, g.y - 30, "#e0c040");
        }
      }
      if (this.bags === 3 && p.x < CAR.x + CAR.w + 6 && p.y > CAR.y - 10) {
        this.won = 2600;
        sx.popup(this, "Rijk! Op naar je eigen schurkenhol.", W / 2, 120, "#c050ff");
      }
    },

    render(ctx, t) {
      drawVault(ctx, t, this);
      for (const g of this.gold) {
        if (g.got) continue;
        ctx.fillStyle = "#b08a28";
        ctx.beginPath();
        ctx.ellipse(g.x, g.y, 9, 11, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#1a1a1a";
        ctx.font = "bold 9px Segoe UI, sans-serif";
        ctx.textAlign = "center";
        ctx.fillText("$", g.x, g.y + 3);
      }
      for (const l of this.lasers) {
        ctx.strokeStyle = this.alarm > 0 ? "rgba(255,40,40,0.95)" : `rgba(255,40,40,${0.55 + 0.25 * Math.sin(t * 20)})`;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(l.x, 44);
        ctx.lineTo(l.x, l.gap - GAP / 2);
        ctx.moveTo(l.x, l.gap + GAP / 2);
        ctx.lineTo(l.x, H - 10);
        ctx.stroke();
        ctx.fillStyle = "rgba(255,40,40,0.12)";
        ctx.fillRect(l.x - 5, 44, 10, l.gap - GAP / 2 - 44);
        ctx.fillRect(l.x - 5, l.gap + GAP / 2, 10, H - 10 - l.gap - GAP / 2);
        // emitters at the gap edges
        ctx.fillStyle = "#ff6060";
        ctx.fillRect(l.x - 3, l.gap - GAP / 2 - 3, 6, 3);
        ctx.fillRect(l.x - 3, l.gap + GAP / 2, 6, 3);
      }
      sx.renderCombat(ctx, this, t);
      if (!this.cracked && this.crack > 0) {
        ctx.fillStyle = "rgba(0,0,0,0.6)";
        ctx.fillRect(VAULT_DOOR.x - 50, VAULT_DOOR.y - 20, 70, 6);
        ctx.fillStyle = "#c050ff";
        ctx.fillRect(VAULT_DOOR.x - 50, VAULT_DOOR.y - 20, 70 * (this.crack / CRACK_MS), 6);
      }
      if (this.alarm > 0) {
        ctx.fillStyle = `rgba(255,0,0,${0.1 + 0.08 * Math.sin(t * 12)})`;
        ctx.fillRect(0, 0, W, H);
      }
      if (this.won) G.drawBanner(ctx, "Kluis leeggeroofd!", "#c050ff", 120);
      sx.drawHud(ctx, this, this.bags === 3 ? "Terug naar je zweefauto!" : this.cracked ? `Goud ${this.bags}/3` : "Kraak de kluis (houd SPATIE)");
    },

    hud() {
      return `Kluis · goud ${this.bags}/3${this.alarm > 0 ? " · ALARM" : ""}`;
    },
  };
})();
