(() => {
  const { W, H } = G;
  const sx = G.sx;
  const WALLS = [
    // counters and pillars
    { x: 70, y: 110, w: 140, h: 18 }, { x: 330, y: 110, w: 140, h: 18 },
    { x: 120, y: 230, w: 22, h: 22 }, { x: 398, y: 230, w: 22, h: 22 },
    { x: 120, y: 340, w: 22, h: 22 }, { x: 398, y: 340, w: 22, h: 22 },
  ];
  const HOSTAGES = [{ x: 200, y: 200 }, { x: 330, y: 190 }, { x: 260, y: 300 }, { x: 170, y: 390 }, { x: 370, y: 400 }];
  const EXIT = { x: 250, y: 44, w: 40, h: 14 };
  const STRIKES = 2;

  function drawBank(ctx) {
    ctx.fillStyle = "#14120f";
    ctx.fillRect(0, 0, W, H);
    // marble floor
    ctx.fillStyle = "#3a3630";
    ctx.fillRect(16, 44, W - 32, H - 54);
    for (let x = 16; x < W - 16; x += 40)
      for (let y = 44; y < H - 10; y += 40) {
        ctx.fillStyle = ((x + y) / 40) % 2 ? "#433e36" : "#36322c";
        ctx.fillRect(x, y, 40, 40);
      }
    // vault door
    ctx.fillStyle = "#5a5a5e";
    ctx.beginPath();
    ctx.arc(W / 2, H - 14, 46, Math.PI, 0);
    ctx.fill();
    ctx.fillStyle = "#3a3a3e";
    ctx.beginPath();
    ctx.arc(W / 2, H - 14, 30, Math.PI, 0);
    ctx.fill();
    // exit doors
    ctx.fillStyle = "#6a5030";
    ctx.fillRect(EXIT.x, EXIT.y - 8, EXIT.w, EXIT.h + 8);
    ctx.fillStyle = "#e8e4dc";
    ctx.font = "bold 9px Segoe UI, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("UITGANG", W / 2, 40);
    for (const w of WALLS) {
      ctx.fillStyle = w.w > 30 ? "#5a4028" : "#8a8478";
      ctx.fillRect(w.x, w.y, w.w, w.h);
      ctx.fillStyle = "rgba(255,255,255,0.08)";
      ctx.fillRect(w.x, w.y, w.w, 3);
    }
  }

  G.SIDE_LEVELS.held[3] = {
    title: "Level 3 — Bankoverval (33 jaar)",
    intro:
      "Je bent 33. Een gewapende bende overvalt de <strong>Centrale Bank</strong> en houdt <strong>gijzelaars</strong> vast.<br>" +
      "Lopen met <strong>WASD / pijltjes</strong>. <strong>SPATIE</strong> = vuistslag (gooit overvallers tegen de muur), <strong>klik / muis vasthouden</strong> = energiestraal.<br>" +
      "Raak <strong>geen gijzelaars</strong> met je straal (2× = mislukt). Als de bende verslagen is, rent <strong>de leider</strong> met de buit naar de uitgang: hou hem tegen!",

    drawBackground(ctx) {
      drawBank(ctx);
    },

    start(api) {
      this.api = api;
      sx.setup(this, { walls: WALLS });
      Object.assign(this, sx.inputs(this));
      this.failMsg = "De overvallers hebben je neergeschoten.";
      this.p = sx.newPlayer(W / 2, H - 80, "held", { hp: 6 });
      this.aim = { x: W / 2, y: 100 };
      this.hostages = HOSTAGES.map((h) => ({ ...h, look: G.randomLook(), hit: false, shake: Math.random() * 6 }));
      this.strikes = 0;
      for (const [x, y] of [[90, 80], [450, 80], [60, 250], [480, 250], [100, 160], [440, 170]]) sx.spawn(this, "thug", x, y);
      this.leader = null;
      this.phase = "fight";
    },

    blastHits(b) {
      for (const h of this.hostages) {
        if (h.hit || Math.hypot(h.x - b.x, h.y - 16 - b.y) > 12) continue;
        h.hit = true;
        this.strikes++;
        G.fx.bleed(h.x, h.y, 16, { n: 14 });
        sx.popup(this, "Je raakte een gijzelaar!", h.x, h.y - 40, "#ff4040");
        if (this.strikes >= STRIKES) {
          this.over = true;
          this.api.fail("Je hebt gijzelaars geraakt. Zo ben je geen held.");
        }
        return true;
      }
      return false;
    },

    onEnemyDown(e) {
      if (e === this.leader) {
        this.won = 2600;
        sx.popup(this, "De bende is verslagen, de buit is terug!", W / 2, 120, "#6ee07a");
      }
    },

    update(dt) {
      if (this.over) return;
      if (sx.updateWin(this, dt)) return;
      sx.updatePlayer(this, dt);
      sx.updateEnemies(this, dt);
      sx.updateProjectiles(this, dt);
      if (this.over) return;
      if (this.phase === "fight" && !this.reinforced && this.enemies.length <= 2) {
        this.reinforced = true;
        for (const dx of [-50, 0, 50]) sx.spawn(this, "thug", W / 2 + dx, H - 40);
        sx.popup(this, "Meer overvallers uit de kluis!", W / 2, 110, "#ff8a3a");
      }
      if (this.phase === "fight" && !this.enemies.length) {
        this.phase = "chase";
        const look = { ...G.randomLook(), shirt: "#1a1a1a", pants: "#1a1a1a", hair: "kort" };
        this.leader = sx.spawn(this, "custom", W / 2, H - 50, {
          hp: 12, maxHp: 12, human: true, r: 12, look, fireT: 1200,
          update: (L, e, dt) => {
            const s = dt / 1000;
            const tx = EXIT.x + EXIT.w / 2, ty = EXIT.y + 10;
            const d = Math.hypot(tx - e.x, ty - e.y) || 1;
            e.x += ((tx - e.x) / d) * 30 * s + e.kx * s;
            e.y += ((ty - e.y) / d) * 30 * s + e.ky * s;
            e.kx *= 1 - Math.min(1, 5 * s);
            e.ky *= 1 - Math.min(1, 5 * s);
            sx.collide(e, 12, [], L.arena);
            e.facing = L.p.x >= e.x ? 1 : -1;
            e.fireT -= dt;
            if (e.fireT <= 0 && sx.los(e, L.p, L.walls)) {
              e.fireT = 1500;
              const a = Math.atan2(L.p.y - e.y, L.p.x - e.x);
              L.shots.push({ x: e.x, y: e.y - 26, vx: Math.cos(a) * 340, vy: Math.sin(a) * 340, life: 2000 });
            }
            if (d < 18) {
              L.over = true;
              L.api.fail("De leider is ontsnapt met de buit.");
            }
          },
          draw: (ctx, e, t, L) => {
            const ang = Math.atan2(L.p.y - e.y, L.p.x - e.x);
            const hand = G.drawKid(ctx, e.x, e.y, 0.5, e.look, { adult: true, t, facing: e.facing, pose: "walk", flash: e.flash > 0, angry: true, armAngle: G.clamp(e.facing === 1 ? ang : Math.PI - ang, -1.3, 1) });
            G.drawRifle(ctx, hand, ang, e.facing, 0.5, false);
          },
          drawDead: (ctx, e, t) => G.drawKid(ctx, e.x, e.y, 0.5, e.look, { adult: true, t, facing: e.facing, pose: "down" }),
        });
        sx.popup(this, "De leider komt uit de kluis met de buit!", W / 2, 110, "#ffd24a");
      }
    },

    render(ctx, t) {
      drawBank(ctx);
      for (const h of this.hostages) {
        if (h.hit) G.drawKid(ctx, h.x, h.y, 0.44, h.look, { adult: true, t, facing: 1, pose: "down" });
        else G.drawKid(ctx, h.x + Math.sin(t * 20 + h.shake) * 0.6, h.y, 0.44, h.look, { adult: true, t, facing: h.x < W / 2 ? 1 : -1, pose: "sit", armAngle: -1.5, crying: true });
      }
      sx.renderCombat(ctx, this, t);
      if (this.leader && !this.leader.dead) {
        ctx.fillStyle = "#c09020";
        ctx.beginPath();
        ctx.arc(this.leader.x + 10, this.leader.y - 20, 7, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#1a1a1a";
        ctx.font = "bold 8px Segoe UI, sans-serif";
        ctx.textAlign = "center";
        ctx.fillText("$", this.leader.x + 10, this.leader.y - 17);
      }
      if (this.won) G.drawBanner(ctx, "Bankoverval gestopt!", "#6ee07a", 110);
      sx.drawHud(ctx, this, this.phase === "chase" ? "Hou de leider tegen!" : `Overvallers: ${this.enemies.length} · gijzelaars geraakt ${this.strikes}/${STRIKES}`);
    },

    hud() {
      return this.phase === "chase" ? "De leider vlucht!" : `Overvallers ${this.enemies.length}`;
    },
  };
})();
