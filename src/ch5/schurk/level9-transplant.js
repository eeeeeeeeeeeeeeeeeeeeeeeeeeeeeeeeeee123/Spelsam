(() => {
  const { W, H } = G;
  const sx = G.sx;
  const MACHINE = { x: W / 2, y: 92 };
  const TRANSFER_MS = 3500;
  const MAGMA_LOOK = { ...G.SKINS.wit, skin: "#d8a080", shade: "#b07850", hair: "stekels", hairColor: "#ff6a1a", eyes: "#ffb020", gender: "jongen", shirt: "#8a2a10", pants: "#3a1408" };
  const WALLS = [{ x: 90, y: 260, w: 40, h: 26 }, { x: 410, y: 260, w: 40, h: 26 }];

  function drawFoundry(ctx, t) {
    ctx.fillStyle = "#0a0605";
    ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = "#2a1e1a";
    ctx.fillRect(16, 44, W - 32, H - 54);
    // lava rivers along the sides
    for (const x of [16, W - 40]) {
      const g = ctx.createLinearGradient(x, 0, x + 24, 0);
      g.addColorStop(0, `rgba(255,${90 + 30 * Math.sin(t * 2)},20,0.9)`);
      g.addColorStop(1, "rgba(160,30,10,0.9)");
      ctx.fillStyle = g;
      ctx.fillRect(x, 44, 24, H - 54);
    }
    for (const w of WALLS) {
      ctx.fillStyle = "#4a3a30";
      ctx.fillRect(w.x, w.y, w.w, w.h);
    }
    // the transplant machine
    ctx.fillStyle = "#2a2a30";
    ctx.fillRect(MACHINE.x - 70, 46, 140, 46);
    for (const dx of [-46, 46]) {
      ctx.fillStyle = "rgba(160,220,255,0.25)";
      ctx.beginPath();
      ctx.roundRect(MACHINE.x + dx - 16, 50, 32, 40, 10);
      ctx.fill();
      ctx.strokeStyle = "#8aa0b0";
      ctx.lineWidth = 2;
      ctx.stroke();
    }
    ctx.fillStyle = "#c050ff";
    ctx.fillRect(MACHINE.x - 10, 60, 20, 20);
  }

  G.SIDE_LEVELS.schurk[9] = {
    blockHint: true,
    title: "Level 9 — Krachtentransplantatie (39 jaar)",
    intro:
      "Je bent 39. De vuurschurk <strong>Magmaro</strong> heeft wat jij wilt: <strong>vuurkrachten</strong>. Jij hebt een machine om krachten over te zetten...<br>" +
      "<strong>1.</strong> Sla Magmaro neer (pas op voor zijn vuurballen en de <strong>lavaplassen</strong>). <strong>2.</strong> Ga bij de <strong>machine</strong> bovenin staan en <strong>houd SPATIE ingedrukt</strong>; zijn handlangers proberen je te stoppen, en elke treffer kost voortgang.<br>" +
      "<strong>3.</strong> Met je nieuwe <strong>vuurballen</strong> maak je hem af als hij weer opstaat.",

    drawBackground(ctx, t) {
      drawFoundry(ctx, t);
    },

    start(api) {
      this.api = api;
      sx.setup(this, { walls: WALLS, arena: { x: 40, y: 44, w: W - 80, h: H - 54 } });
      Object.assign(this, sx.inputs(this));
      this.failMsg = "Magmaro heeft je verbrand.";
      this.p = sx.newPlayer(W / 2, 380, "schurk", { hp: 8 });
      this.aim = { x: W / 2, y: 200 };
      this.phase = "fight";
      this.boss = this.spawnMagmaro(W / 2, 200, 26, 1);
      this.pools = [];
      this.poolT = 4000;
      this.transfer = 0;
      this.henchT = 0;
      this.body = null;
    },

    spawnMagmaro(x, y, hp, rate) {
      return sx.spawnRival(this, x, y, "schurk", { hp, name: "Magmaro", look: MAGMA_LOOK, cape: "#5a1808", fireball: true, shotSpeed: 280, rate, fan: true });
    },

    onEnemyDown(e) {
      if (e !== this.boss) return;
      if (this.phase === "fight") {
        this.phase = "machine";
        this.body = { x: e.x, y: e.y, look: e.look };
        sx.popup(this, "Magmaro ligt neer! Snel naar de machine!", W / 2, 140, "#ffd24a");
      } else if (this.phase === "final") {
        this.won = 3200;
        this.pools = [];
        sx.popup(this, "Magmaro is uitgedoofd. Zijn vuur is van jou!", W / 2, 140, "#c050ff");
      }
    },

    update(dt) {
      if (this.over) return;
      if (sx.updateWin(this, dt)) return;
      const p = this.p;
      const hpBefore = p.hp;
      sx.updatePlayer(this, dt, { speedMul: this.phase === "machine" && G.held.action && Math.hypot(p.x - MACHINE.x, p.y - (MACHINE.y + 30)) < 40 ? 0 : 1 });
      sx.updateEnemies(this, dt);
      sx.updateProjectiles(this, dt);
      if (this.over) return;
      // lava pools while Magmaro is up
      if (this.phase !== "machine") {
        this.poolT -= dt;
        if (this.poolT <= 0) {
          this.poolT = this.phase === "final" ? 3800 : 5200;
          this.pools.push({ x: p.x + (Math.random() - 0.5) * 60, y: p.y + (Math.random() - 0.5) * 40, warn: 1100, life: 4000, tick: 0 });
        }
      }
      for (const pl of this.pools) {
        if (pl.warn > 0) {
          pl.warn -= dt;
          continue;
        }
        pl.life -= dt;
        pl.tick -= dt;
        if (Math.hypot(p.x - pl.x, p.y - pl.y) < 30 && pl.tick <= 0) {
          pl.tick = 600;
          sx.hurtPlayer(this, 1, "Lava! -1 ❤");
        }
      }
      this.pools = this.pools.filter((pl) => pl.warn > 0 || pl.life > 0);

      if (this.phase === "machine") {
        const near = Math.hypot(p.x - MACHINE.x, p.y - (MACHINE.y + 30)) < 40;
        if (near && G.held.action) {
          this.transfer += dt;
          if (Math.random() < 0.3) G.fx.sparks(MACHINE.x, MACHINE.y, 3, "#ff8a3a");
        }
        if (p.hp < hpBefore) {
          this.transfer = Math.max(0, this.transfer - TRANSFER_MS * 0.2);
        }
        this.henchT -= dt;
        if (this.henchT <= 0 && this.enemies.length < 5) {
          this.henchT = 2600;
          const e = sx.spawn(this, "thug", G.pick([60, W - 60]), 420);
          e.look = { ...e.look, shirt: "#5a2010" };
        }
        if (this.transfer >= TRANSFER_MS) {
          this.phase = "final";
          p.fire = true;
          p.energy = 100;
          G.fx.shake(8, 500);
          this.booms.push({ x: MACHINE.x, y: MACHINE.y, r: 60, life: 500 });
          sx.popup(this, "VUURKRACHTEN! Je energiestraal is nu een vuurbal.", W / 2, 150, "#ff8a3a");
          this.boss = this.spawnMagmaro(this.body.x, this.body.y, 20, 1.25);
          this.boss.fireball = false;
          this.boss.shotColor = "#ffb060";
          this.body = null;
          sx.popup(this, "Magmaro staat weer op, zonder zijn vuur!", W / 2, 180, "#ffd24a");
        }
      }
    },

    render(ctx, t) {
      drawFoundry(ctx, t);
      for (const pl of this.pools) {
        if (pl.warn > 0) {
          ctx.strokeStyle = `rgba(255,80,20,${0.5 + 0.4 * Math.sin(t * 20)})`;
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.ellipse(pl.x, pl.y, 32, 18, 0, 0, Math.PI * 2);
          ctx.stroke();
        } else {
          const g = ctx.createRadialGradient(pl.x, pl.y, 4, pl.x, pl.y, 32);
          g.addColorStop(0, "rgba(255,220,80,0.95)");
          g.addColorStop(1, `rgba(200,40,10,${Math.min(0.85, pl.life / 800)})`);
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.ellipse(pl.x, pl.y, 32, 18, 0, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      if (this.body) sx.drawSuper(ctx, this.body.x, this.body.y + 12, 0.52, "schurk", { t, facing: 1, look: this.body.look, pose: "down", noCape: true, dizzy: true });
      sx.renderCombat(ctx, this, t);
      if (this.phase === "machine") {
        ctx.fillStyle = "rgba(0,0,0,0.65)";
        ctx.fillRect(MACHINE.x - 70, 98, 140, 8);
        ctx.fillStyle = "#ff8a3a";
        ctx.fillRect(MACHINE.x - 70, 98, 140 * (this.transfer / TRANSFER_MS), 8);
        ctx.fillStyle = "#e8e4dc";
        ctx.font = "bold 10px Segoe UI, sans-serif";
        ctx.textAlign = "center";
        ctx.fillText("HOUD SPATIE BIJ DE MACHINE", MACHINE.x, 120);
      } else if (!this.won) sx.drawBossBar(ctx, this.phase === "final" ? "MAGMARO (zonder vuur)" : "MAGMARO", this.boss.hp, this.boss.maxHp, "#e06a20");
      if (this.won) G.drawBanner(ctx, "Krachten gestolen!", "#c050ff", 120);
      sx.drawHud(ctx, this);
    },

    hud() {
      return this.phase === "fight" ? "Sla Magmaro neer" : this.phase === "machine" ? `Transplantatie ${Math.round((this.transfer / TRANSFER_MS) * 100)}%` : "Maak Magmaro af";
    },
  };
})();
