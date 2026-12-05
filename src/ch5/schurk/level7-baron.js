(() => {
  const { W, H } = G;
  const sx = G.sx;
  const WALLS = [
    { x: 110, y: 120, w: 30, h: 30 }, { x: 400, y: 120, w: 30, h: 30 },
    { x: 110, y: 330, w: 30, h: 30 }, { x: 400, y: 330, w: 30, h: 30 },
  ];
  const BOSS_HP = 32;
  const VORTEX_MS = 2600;
  const BARON_LOOK = { ...G.SKINS.wit, hair: "kort", hairColor: "#0a0a0a", eyes: "#40ff90", gender: "jongen", shirt: "#1a1c1e", pants: "#0e0f10" };

  function drawRuins(ctx, t) {
    ctx.fillStyle = "#050607";
    ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = "#1a1c1c";
    ctx.fillRect(16, 44, W - 32, H - 54);
    ctx.fillStyle = "#202322";
    for (let i = 0; i < 30; i++) {
      ctx.beginPath();
      ctx.ellipse(30 + ((i * 97) % 480), 60 + ((i * 61) % 370), 26, 10, i, 0, Math.PI * 2);
      ctx.fill();
    }
    // green moonlight
    const g = ctx.createRadialGradient(W / 2, 0, 20, W / 2, 0, 500);
    g.addColorStop(0, "rgba(80,255,140,0.10)");
    g.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);
    for (const w of WALLS) {
      ctx.fillStyle = "#3a3e3c";
      ctx.fillRect(w.x, w.y, w.w, w.h);
      ctx.fillStyle = "#2a2e2c";
      ctx.fillRect(w.x + 4, w.y + 4, w.w - 8, w.h - 8);
    }
  }

  G.SIDE_LEVELS.schurk[7] = {
    blockHint: true,
    title: "Level 7 — Baron Duister (37 jaar)",
    intro:
      "Je bent 37. Een andere superschurk, <strong>Baron Duister</strong>, wil jouw doomsday-kern. Er kan maar één baas van de onderwereld zijn.<br>" +
      "Hij <strong>teleporteert</strong> en maakt <strong>schaduwklonen</strong> om je af te leiden: de nep-versies <strong>flikkeren</strong>, schieten niet en verdwijnen met één treffer.<br>" +
      "Pas op voor zijn <strong>zwarte gat</strong> dat je naar zich toe zuigt: loop er hard van weg! SPATIE = vuistslag, klik = energiestraal.",

    drawBackground(ctx, t) {
      drawRuins(ctx, t);
    },

    start(api) {
      this.api = api;
      sx.setup(this, { walls: WALLS });
      Object.assign(this, sx.inputs(this));
      this.failMsg = "Baron Duister heeft je verzwolgen in de schaduwen.";
      this.p = sx.newPlayer(80, H / 2, "schurk", { hp: 9 });
      this.aim = { x: 400, y: H / 2 };
      this.boss = this.makeBaron(W - 80, H / 2, false);
      this.tpT = 4500;
      this.vortexT = 7000;
      this.vortex = null;
      this.vortexTick = 0;
    },

    makeBaron(x, y, fake) {
      const e = sx.spawnRival(this, x, y, "schurk", {
        hp: fake ? 1 : BOSS_HP, name: "Baron Duister", look: BARON_LOOK, shotColor: "#40ff90", rate: fake ? 0 : 0.8, fake, vanish: fake, fan: !fake, shotSpeed: 310, human: !fake, noBlood: fake,
        cape: "#0a2a14",
      });
      const baseDraw = e.draw;
      e.draw = (ctx, q, t) => {
        ctx.save();
        ctx.globalAlpha = (q.vis ?? 1) * (q.fake ? 0.55 + 0.4 * Math.abs(Math.sin(t * 9 + q.seed)) : 1);
        baseDraw(ctx, q, t);
        ctx.restore();
        // green eyes glow
        ctx.fillStyle = `rgba(80,255,140,${0.6 * (q.vis ?? 1)})`;
        ctx.beginPath();
        ctx.arc(q.x + q.facing * 4, q.y - 25, 4, 0, Math.PI * 2);
        ctx.fill();
      };
      return e;
    },

    onEnemyDown(e) {
      if (e.fake) {
        sx.popup(this, "Nep!", e.x, e.y - 50, "#40ff90");
        G.fx.sparks(e.x, e.y - 20, 14, "#40ff90");
      } else if (e === this.boss) {
        this.won = 3200;
        this.vortex = null;
        for (const q of this.enemies) if (q.fake) q.dead = true;
        sx.popup(this, "Baron Duister is verslagen. Jij bent de enige baas!", W / 2, 110, "#c050ff");
      }
    },

    update(dt) {
      if (this.over) return;
      if (sx.updateWin(this, dt)) return;
      const p = this.p, b = this.boss;
      sx.updatePlayer(this, dt);
      // teleport + shadow clones
      this.tpT -= dt;
      if (b.tp) {
        b.tp -= dt;
        b.vis = Math.abs(b.tp - 300) / 300;
        if (b.tp <= 300 && !b.moved) {
          b.moved = true;
          let x, y;
          do {
            x = 60 + Math.random() * (W - 120);
            y = 90 + Math.random() * (H - 140);
          } while (Math.hypot(x - p.x, y - p.y) < 170 || sx.inWall(x, y, this.walls));
          b.x = x;
          b.y = y;
          const fakes = this.enemies.filter((q) => q.fake && !q.dead).length;
          for (let i = fakes; i < 2; i++) {
            let fx, fy;
            do {
              fx = 60 + Math.random() * (W - 120);
              fy = 90 + Math.random() * (H - 140);
            } while (Math.hypot(fx - p.x, fy - p.y) < 150 || sx.inWall(fx, fy, this.walls));
            this.makeBaron(fx, fy, true);
          }
        }
        if (b.tp <= 0) {
          b.tp = 0;
          b.vis = 1;
        }
      } else if (this.tpT <= 0) {
        this.tpT = b.rage ? 3600 : 4500;
        b.tp = 600;
        b.moved = false;
      }
      // the black hole
      this.vortexT -= dt;
      if (!this.vortex && this.vortexT <= 0) {
        this.vortexT = b.rage ? 7000 : 9000;
        this.vortex = { x: (p.x + b.x) / 2, y: (p.y + b.y) / 2, t: VORTEX_MS };
      }
      if (this.vortex) {
        const v = this.vortex;
        v.t -= dt;
        const d = Math.hypot(v.x - p.x, v.y - p.y) || 1;
        if (d < 240) {
          const pull = 110 * (1 - d / 240) + 30;
          p.x += ((v.x - p.x) / d) * pull * (dt / 1000);
          p.y += ((v.y - p.y) / d) * pull * (dt / 1000);
        }
        this.vortexTick -= dt;
        if (d < 26 && this.vortexTick <= 0) {
          this.vortexTick = 600;
          sx.hurtPlayer(this, 1, "Het zwarte gat! -1 ❤");
        }
        if (v.t <= 0) this.vortex = null;
      }
      sx.updateEnemies(this, dt);
      sx.updateProjectiles(this, dt);
    },

    render(ctx, t) {
      drawRuins(ctx, t);
      if (this.vortex) {
        const v = this.vortex;
        for (let i = 0; i < 5; i++) {
          ctx.strokeStyle = `rgba(80,255,140,${0.12 + i * 0.05})`;
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.arc(v.x, v.y, 70 - i * 13 + Math.sin(t * 10 + i) * 3, t * 4 + i, t * 4 + i + 4.5);
          ctx.stroke();
        }
        ctx.fillStyle = "#000";
        ctx.beginPath();
        ctx.arc(v.x, v.y, 18, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = "rgba(80,255,140,0.8)";
        ctx.lineWidth = 2;
        ctx.stroke();
      }
      sx.renderCombat(ctx, this, t);
      if (!this.won) sx.drawBossBar(ctx, "BARON DUISTER", this.boss.hp, BOSS_HP, "#40c070");
      if (this.won) G.drawBanner(ctx, "Baron Duister verslagen!", "#c050ff", 120);
      sx.drawHud(ctx, this);
    },

    hud() {
      return `Baron Duister ${Math.max(0, this.boss.hp)}/${BOSS_HP}`;
    },
  };
})();
