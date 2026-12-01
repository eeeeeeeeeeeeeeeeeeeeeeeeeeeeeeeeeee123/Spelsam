(() => {
  const { W, H } = G;
  const sx = G.sx, wx = G.wx;
  const HP = 140;
  const PILLAR_WARN = 1100;

  function drawHall(ctx, t) {
    ctx.fillStyle = "#1a0e0a";
    ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = "#4a3420";
    ctx.fillRect(16, 44, W - 32, H - 54);
    ctx.strokeStyle = "#3a2618";
    ctx.lineWidth = 2;
    for (let x = 16; x < W; x += 64) for (let y = 44; y < H; y += 32) ctx.strokeRect(x + ((y / 32) % 2) * 32, y, 64, 32);
    // the castle is burning: flames along the walls
    for (let x = 20; x < W; x += 36) {
      for (const y of [48, H - 14]) {
        const hgt = 14 + Math.sin(t * 9 + x) * 6;
        ctx.fillStyle = `rgba(255,${120 + Math.sin(t * 7 + x) * 40},30,0.7)`;
        ctx.beginPath();
        ctx.moveTo(x - 10, y);
        ctx.quadraticCurveTo(x, y - hgt * 2, x + 10, y);
        ctx.fill();
      }
    }
    ctx.fillStyle = `rgba(255,90,20,${0.06 + 0.04 * Math.sin(t * 5)})`;
    ctx.fillRect(0, 0, W, H);
  }

  function drawOni(ctx, o, t) {
    const x = o.x, y = o.y;
    ctx.fillStyle = "rgba(0,0,0,0.3)";
    ctx.beginPath();
    ctx.ellipse(x, y + 4, 48, 13, 0, 0, Math.PI * 2);
    ctx.fill();
    const skin = o.flash > 0 ? "#fff" : o.armor > 0 ? "#6a2a6a" : "#a82020";
    const f = o.facing;
    // legs and tiger-skin loincloth
    ctx.fillStyle = skin;
    ctx.fillRect(x - 24, y - 50, 18, 50);
    ctx.fillRect(x + 6, y - 50, 18, 50);
    ctx.fillStyle = "#d8a020";
    ctx.fillRect(x - 30, y - 64, 60, 20);
    ctx.fillStyle = "#1a1a1a";
    for (let i = 0; i < 4; i++) ctx.fillRect(x - 26 + i * 15, y - 62, 4, 16);
    // torso
    ctx.fillStyle = skin;
    ctx.beginPath();
    ctx.ellipse(x, y - 100, 38, 42, 0, 0, Math.PI * 2);
    ctx.fill();
    // arm with the iron club
    const raise = o.state === "smash" ? (o.timer > 300 ? -1.8 : 0.7) : 0.2;
    ctx.save();
    ctx.translate(x + f * 34, y - 120);
    ctx.rotate(f > 0 ? raise : Math.PI - raise);
    ctx.fillStyle = skin;
    ctx.fillRect(0, -8, 40, 16);
    ctx.fillStyle = "#2a2a2e";
    ctx.beginPath();
    ctx.moveTo(36, -6);
    ctx.lineTo(96, -14);
    ctx.lineTo(96, 14);
    ctx.lineTo(36, 6);
    ctx.fill();
    ctx.fillStyle = "#8a8e96";
    for (let i = 0; i < 6; i++) ctx.fillRect(48 + i * 8, -14, 3, 4);
    ctx.restore();
    // head with horns
    const hy = y - 150;
    ctx.fillStyle = skin;
    ctx.beginPath();
    ctx.arc(x, hy, 24, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#e8e0c8";
    for (const s of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(x + s * 10, hy - 18);
      ctx.lineTo(x + s * 22, hy - 44);
      ctx.lineTo(x + s * 18, hy - 16);
      ctx.fill();
    }
    ctx.fillStyle = "#ffd020";
    ctx.beginPath();
    ctx.arc(x - 8, hy - 4, 4, 0, Math.PI * 2);
    ctx.arc(x + 8, hy - 4, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#fff";
    ctx.fillRect(x - 10, hy + 10, 4, 6);
    ctx.fillRect(x + 6, hy + 10, 4, 6);
    if (o.armor > 0) {
      ctx.strokeStyle = `rgba(200,80,255,${0.5 + 0.3 * Math.sin(t * 10)})`;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.ellipse(x, y - 80, 52, 96, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
  }

  G.WARRIOR_LEVELS.samoerai[10] = {
    title: "Level 10 — Eindbaas: de Oni-generaal (50 jaar)",
    intro:
      "Je bent 50. Een <strong>Oni</strong>, een reusachtige demon, heeft het kasteel van je heer in brand gestoken. Hij noemt zichzelf de <strong>Oni-generaal</strong>.<br>" +
      "Ontwijk zijn <strong>ijzeren knots</strong> (rood <strong>!</strong>), de <strong>vuurzuilen</strong> (rode cirkels) en zijn <strong>demonen</strong>. Als hij <strong>paars</strong> gloeit, is hij onkwetsbaar: wacht dan even.<br>" +
      wx.controls("samoerai"),

    drawBackground(ctx, t) {
      drawHall(ctx, t);
    },

    start(api) {
      this.api = api;
      wx.setupTop(this, { kind: "samoerai", x: W / 2, y: H - 60, hp: 7 });
      this.failMsg = "De Oni-generaal heeft je verpletterd. Het kasteel brandt tot de grond toe af.";
      this.oni = { x: W / 2, y: 200, hp: HP, facing: 1, state: "walk", timer: 2500, flash: 0, armor: 0, goal: null, cycle: 0 };
      this.pillars = [];
      this.body = sx.spawn(this, "custom", W / 2, 200, { hp: 999, maxHp: 999, r: 40, vanish: true, draw: () => {}, drawDead: () => {} });
      this.oniDown = false;
    },

    blastHits(b) {
      return false;
    },

    update(dt, t) {
      if (this.over) return;
      if (sx.updateWin(this, dt)) return;
      const s = dt / 1000;
      const p = this.p, o = this.oni;
      sx.updatePlayer(this, dt);
      o.flash = Math.max(0, o.flash - dt);
      o.armor = Math.max(0, o.armor - dt);
      o.timer -= dt;
      o.facing = p.x >= o.x ? 1 : -1;
      // hits on the demon's body
      if (this.body.hp < 999) {
        const n = 999 - this.body.hp;
        this.body.hp = 999;
        if (o.armor > 0) {
          G.fx.sparks(o.x, o.y - 80, 6, "#e0a0ff");
        } else {
          o.hp -= n;
          o.flash = 90;
          G.fx.bleed(o.x, o.y, 60, { n: 10 });
          if (o.hp <= 0) {
            this.won = 3800;
            this.pillars = [];
            for (const e of this.enemies) if (e !== this.body) e.dead = true;
            G.fx.bleed(o.x, o.y, 60, { n: 50, scale: 2 });
            G.fx.pool(o.x, o.y + 6, 50);
            G.fx.shake(12, 900);
            sx.popup(this, "DE ONI-GENERAAL IS VERSLAGEN!", W / 2, 110, "#ffe066");
            return;
          }
        }
      }
      if (o.state === "walk") {
        if (!o.goal || Math.hypot(o.goal.x - o.x, o.goal.y - o.y) < 8) o.goal = { x: p.x + (Math.random() - 0.5) * 120, y: G.clamp(p.y - 60, 140, 320) };
        const d = Math.hypot(o.goal.x - o.x, o.goal.y - o.y) || 1;
        o.x = G.clamp(o.x + ((o.goal.x - o.x) / d) * 60 * s, 60, W - 60);
        o.y = G.clamp(o.y + ((o.goal.y - o.y) / d) * 60 * s, 140, 330);
        if (o.timer <= 0) {
          o.cycle++;
          const near = Math.hypot(p.x - o.x, p.y - o.y) < 150;
          if (o.cycle % 4 === 0) {
            o.state = "summon";
            o.timer = 900;
          } else if (near) {
            o.state = "smash";
            o.timer = 850;
            o.smashAt = { x: G.clamp(p.x, o.x - 110, o.x + 110), y: G.clamp(p.y, o.y - 20, o.y + 120) };
          } else {
            o.state = "pillars";
            o.timer = 700;
            const n = o.hp < HP / 2 ? 5 : 3;
            for (let i = 0; i < n; i++) this.pillars.push({ x: G.clamp(p.x + (i ? (Math.random() - 0.5) * 220 : 0), 30, W - 30), y: G.clamp(p.y + (i ? (Math.random() - 0.5) * 140 : 0), 60, H - 20), warn: PILLAR_WARN + i * 100, life: 600 });
          }
        }
      } else if (o.state === "smash") {
        if (o.timer <= 0) {
          G.fx.shake(9, 400);
          this.booms.push({ x: o.smashAt.x, y: o.smashAt.y, r: 46, life: 420 });
          if (Math.hypot(p.x - o.smashAt.x, p.y - o.smashAt.y) < 50) sx.hurtPlayer(this, 2, "Ijzeren knots! -2 ❤", o);
          o.state = "walk";
          o.timer = o.hp < HP / 2 ? 1500 : 2200;
        }
      } else if (o.state === "summon") {
        if (o.timer <= 0) {
          o.armor = 3500;
          for (let i = 0; i < (o.hp < HP / 2 ? 3 : 2); i++) {
            const imp = wx.spawn(this, "wolf", o.x + (i - 0.5) * 80, o.y + 40, "bandit", { hp: 3, maxHp: 3 });
            imp.color = "#6a1a1a";
          }
          sx.popup(this, "Demonen! Hij is even onkwetsbaar.", o.x, o.y - 200, "#e0a0ff");
          o.state = "walk";
          o.timer = 2200;
        }
      } else if (o.state === "pillars") {
        if (o.timer <= 0) {
          o.state = "walk";
          o.timer = 2000;
        }
      }
      this.body.x = o.x;
      this.body.y = o.y - 10;
      for (const pl of this.pillars) {
        if (pl.warn > 0) {
          pl.warn -= dt;
          if (pl.warn <= 0 && Math.hypot(p.x - pl.x, p.y - pl.y) < 30) sx.hurtPlayer(this, 1, "Vuurzuil! -1 ❤");
        } else pl.life -= dt;
      }
      this.pillars = this.pillars.filter((pl) => pl.warn > 0 || pl.life > 0);
      // the demon is huge: you bounce off him
      if (Math.hypot(p.x - o.x, p.y - o.y) < 46) {
        const d = Math.hypot(p.x - o.x, p.y - o.y) || 1;
        p.x += ((p.x - o.x) / d) * 180 * s;
        p.y += ((p.y - o.y) / d) * 180 * s;
      }
      sx.updateEnemies(this, dt);
      sx.updateProjectiles(this, dt);
    },

    render(ctx, t) {
      drawHall(ctx, t);
      const o = this.oni;
      for (const pl of this.pillars) {
        if (pl.warn > 0) {
          ctx.strokeStyle = `rgba(255,40,40,${0.5 + 0.4 * Math.sin(t * 20)})`;
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.ellipse(pl.x, pl.y, 30, 16, 0, 0, Math.PI * 2);
          ctx.stroke();
        } else {
          const g = ctx.createLinearGradient(0, pl.y - 140, 0, pl.y);
          g.addColorStop(0, "rgba(255,200,60,0)");
          g.addColorStop(1, "rgba(255,120,30,0.9)");
          ctx.fillStyle = g;
          ctx.fillRect(pl.x - 18, pl.y - 140, 36, 140);
        }
      }
      if (o.state === "smash") {
        ctx.strokeStyle = `rgba(255,40,40,${0.5 + 0.4 * Math.sin(t * 25)})`;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.ellipse(o.smashAt.x, o.smashAt.y, 50, 28, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.fillStyle = "#ff4040";
        ctx.font = "bold 22px Segoe UI, sans-serif";
        ctx.textAlign = "center";
        ctx.fillText("!", o.smashAt.x, o.smashAt.y - 30);
      }
      if (this.won) {
        ctx.save();
        ctx.translate(o.x, o.y);
        ctx.rotate(1.4);
        ctx.translate(-o.x, -o.y);
        drawOni(ctx, { ...o, state: "walk", armor: 0 }, 0);
        ctx.restore();
      } else drawOni(ctx, o, t);
      sx.renderCombat(ctx, this, t);
      if (!this.won) sx.drawBossBar(ctx, "DE ONI-GENERAAL", o.hp, HP, "#c02020");
      if (this.won) G.drawBanner(ctx, "De Oni-generaal is verslagen!", "#ffe066", 120);
      sx.drawHud(ctx, this);
    },

    hud() {
      return `Oni-generaal ${Math.max(0, this.oni.hp)}/${HP}`;
    },
  };
})();
