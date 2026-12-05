(() => {
  const { W, H } = G;
  const sx = G.sx;
  const CORE = { x: W / 2, y: 250 };
  const ENTRANCES = [
    { x: 30, y: 250, pad: { x: 80, y: 250 }, sw: { x: 190, y: 250 } },
    { x: W / 2, y: 54, pad: { x: W / 2, y: 104 }, sw: { x: W / 2, y: 170 } },
    { x: W - 30, y: 250, pad: { x: W - 80, y: 250 }, sw: { x: W - 190, y: 250 } },
  ];
  const WALLS = [
    { x: 110, y: 120, w: 40, h: 40 }, { x: 390, y: 120, w: 40, h: 40 },
    { x: 110, y: 350, w: 40, h: 40 }, { x: 390, y: 350, w: 40, h: 40 },
  ];
  const WAVES = [
    [["merc", 0], ["merc", 2], ["thug", 0], ["thug", 2]],
    [["merc", 0], ["merc", 1], ["merc", 2], ["thug", 1], ["drone", 0], ["drone", 2]],
    [["boss", 1], ["merc", 0], ["merc", 2], ["drone", 1], ["drone", 0]],
  ];
  const PAD_MS = 4000;
  const PAD_CD = 9000;

  function drawLair(ctx, t) {
    ctx.fillStyle = "#060508";
    ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = "#1c1820";
    ctx.fillRect(16, 44, W - 32, H - 54);
    // volcanic rock texture
    ctx.fillStyle = "#231d26";
    for (let i = 0; i < 40; i++) {
      ctx.beginPath();
      ctx.ellipse(30 + ((i * 113) % 480), 60 + ((i * 71) % 370), 20, 9, i, 0, Math.PI * 2);
      ctx.fill();
    }
    // lava channels
    ctx.fillStyle = `rgba(255,${90 + 30 * Math.sin(t * 2)},20,0.55)`;
    ctx.fillRect(16, 420, W - 32, 6);
    for (const w of WALLS) {
      ctx.fillStyle = "#3a3440";
      ctx.fillRect(w.x, w.y, w.w, w.h);
      ctx.fillStyle = "rgba(200,80,255,0.25)";
      ctx.fillRect(w.x + 4, w.y + 4, w.w - 8, 3);
    }
    for (const e of ENTRANCES) {
      ctx.fillStyle = "#000";
      ctx.beginPath();
      ctx.arc(e.x, e.y, 22, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  G.SIDE_LEVELS.schurk[4] = {
    blockHint: true,
    title: "Level 4 — Je schurkenhol verdedigen (34 jaar)",
    intro:
      "Je bent 34 en hebt van het gestolen goud een <strong>geheim hol in een vulkaan</strong> gebouwd. In het midden staat je <strong>energiemachine</strong>.<br>" +
      "Een leger <strong>huurlingen</strong> valt aan in 3 golven. Ze proberen je machine op te blazen: bescherm hem!<br>" +
      "Bij elke ingang hoort een <strong>stroomschakelaar ⚡</strong>: ga erbij staan en druk <strong>SPATIE</strong> om de vloer bij die ingang onder stroom te zetten. Klik = energiestraal.",

    drawBackground(ctx, t) {
      drawLair(ctx, t);
    },

    start(api) {
      this.api = api;
      sx.setup(this, { walls: WALLS });
      const inp = sx.inputs(this);
      this.onPointer = inp.onPointer;
      this.onPointerMove = inp.onPointerMove;
      this.decoys = true;
      this.failMsg = "De huurlingen hebben je uitgeschakeld.";
      this.p = sx.newPlayer(CORE.x, CORE.y + 70, "schurk", { hp: 6 });
      this.aim = { x: CORE.x, y: 120 };
      this.core = sx.spawn(this, "custom", CORE.x, CORE.y, {
        ally: true, hp: 60, maxHp: 60, r: 30, vanish: true,
        draw: (ctx, e, t) => {
          const k = 0.6 + 0.4 * Math.sin(t * 4);
          ctx.fillStyle = "#2a2430";
          ctx.beginPath();
          ctx.arc(e.x, e.y, 30, 0, Math.PI * 2);
          ctx.fill();
          const g = ctx.createRadialGradient(e.x, e.y - 6, 2, e.x, e.y - 6, 20);
          g.addColorStop(0, e.flash > 0 ? "#fff" : "#f0c0ff");
          g.addColorStop(1, `rgba(170,60,230,${k})`);
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.arc(e.x, e.y - 6, 18, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = "#5a4a66";
          ctx.lineWidth = 4;
          ctx.stroke();
        },
      });
      this.pads = ENTRANCES.map(() => ({ on: 0, cd: 0 }));
      this.wave = 0;
      this.waveDelay = 1500;
      this.queue = [];
      this.spawnT = 0;
      this.zapT = 0;
    },

    onEnemyDown(e) {
      if (e === this.core) {
        this.over = true;
        this.api.fail("Je energiemachine is opgeblazen. Je plannen gaan in rook op.");
      } else if (e.boss) sx.popup(this, "Kolonel Staal is verslagen!", e.x, e.y - 60, "#c050ff");
    },

    onAction() {
      sx.punch(this);
      const p = this.p;
      ENTRANCES.forEach((en, i) => {
        const pad = this.pads[i];
        if (pad.cd <= 0 && Math.hypot(en.sw.x - p.x, en.sw.y - p.y) < 34) {
          pad.on = PAD_MS;
          pad.cd = PAD_CD;
          sx.popup(this, "STROOM AAN!", en.pad.x, en.pad.y - 40, "#c050ff");
        }
      });
    },

    update(dt) {
      if (this.over) return;
      if (sx.updateWin(this, dt)) return;
      sx.updatePlayer(this, dt);
      sx.updateEnemies(this, dt);
      sx.updateProjectiles(this, dt);
      if (this.over) return;
      // electrified floors
      this.zapT -= dt;
      const zap = this.zapT <= 0;
      if (zap) this.zapT = 300;
      ENTRANCES.forEach((en, i) => {
        const pad = this.pads[i];
        pad.on = Math.max(0, pad.on - dt);
        pad.cd = Math.max(0, pad.cd - dt);
        if (pad.on > 0 && zap)
          for (const e of this.enemies) if (!e.ally && !e.flyer && Math.hypot(e.x - en.pad.x, e.y - en.pad.y) < 60) {
            sx.damageEnemy(this, e, 1);
            G.fx.sparks(e.x, e.y - 20, 4, "#e0a0ff");
          }
      });
      // waves
      const foes = this.enemies.filter((e) => !e.ally).length;
      if (!this.queue.length && !foes) {
        this.waveDelay -= dt;
        if (this.waveDelay <= 0) {
          if (this.wave >= WAVES.length) {
            this.won = 2600;
            sx.popup(this, "Het hol is veilig. Niemand pakt jou je machine af!", W / 2, 120, "#c050ff");
            return;
          }
          this.queue = WAVES[this.wave].slice();
          sx.popup(this, this.wave === 2 ? "Golf 3: Kolonel Staal!" : `Golf ${this.wave + 1}/3`, W / 2, 100, "#ff8a3a");
          this.wave++;
          this.waveDelay = 2500;
        }
      }
      this.spawnT -= dt;
      if (this.queue.length && this.spawnT <= 0) {
        this.spawnT = 1300;
        const [type, ei] = this.queue.shift();
        const en = ENTRANCES[ei];
        if (type === "boss") {
          const b = sx.spawn(this, "merc", en.x, en.y + 30, { hp: 26, maxHp: 26, boss: true, r: 14 });
          b.look = { ...b.look, shirt: "#1a1a1a", pants: "#2a2a2a", hair: "kort", hairColor: "#ddd" };
        } else sx.spawn(this, type, en.x, en.y);
      }
    },

    render(ctx, t) {
      drawLair(ctx, t);
      ENTRANCES.forEach((en, i) => {
        const pad = this.pads[i];
        ctx.fillStyle = pad.on > 0 ? `rgba(200,120,255,${0.35 + 0.25 * Math.sin(t * 30)})` : "rgba(120,80,160,0.15)";
        ctx.beginPath();
        ctx.arc(en.pad.x, en.pad.y, 60, 0, Math.PI * 2);
        ctx.fill();
        if (pad.on > 0) {
          ctx.strokeStyle = "rgba(240,200,255,0.8)";
          ctx.lineWidth = 1.5;
          for (let k = 0; k < 4; k++) {
            ctx.beginPath();
            let x = en.pad.x + (Math.random() - 0.5) * 100, y = en.pad.y + (Math.random() - 0.5) * 100;
            ctx.moveTo(x, y);
            for (let j = 0; j < 4; j++) ctx.lineTo((x += (Math.random() - 0.5) * 30), (y += (Math.random() - 0.5) * 30));
            ctx.stroke();
          }
        }
        // the switch
        ctx.fillStyle = pad.cd > 0 ? "#3a2a40" : "#7a3aa0";
        ctx.fillRect(en.sw.x - 10, en.sw.y - 10, 20, 20);
        ctx.fillStyle = "#ffe080";
        ctx.font = "bold 12px Segoe UI, sans-serif";
        ctx.textAlign = "center";
        ctx.fillText(pad.cd > 0 ? Math.ceil(pad.cd / 1000) : "⚡", en.sw.x, en.sw.y + 4);
      });
      sx.renderCombat(ctx, this, t);
      sx.drawBossBar(ctx, "ENERGIEMACHINE", this.core.hp, this.core.maxHp, "#c050ff");
      if (this.won) G.drawBanner(ctx, "Hol verdedigd!", "#c050ff", 120);
      sx.drawHud(ctx, this, `Golf ${Math.min(this.wave, 3)}/3`);
    },

    hud() {
      return `Hol · golf ${Math.min(this.wave, 3)}/3 · machine ${Math.max(0, this.core.hp)}`;
    },
  };
})();
