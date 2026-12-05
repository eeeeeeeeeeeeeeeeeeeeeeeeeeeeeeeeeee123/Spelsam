(() => {
  const { W, H } = G;
  const RAIL = 384;
  const FRONT = 380;
  const LOCO_TOP = 296;
  const START_V = 130;
  const DIST = 1000;
  const PUSH_DECEL = 14;
  const MAX_DRONES = 2;
  const RUNAWAY = 0.6;
  const STAMINA_DRAIN = 22;
  const STAMINA_REGEN = 28;
  const HP = 6;

  function drawScene(ctx, t, scroll, dist) {
    const g = ctx.createLinearGradient(0, 0, 0, RAIL);
    g.addColorStop(0, "#1a1e28");
    g.addColorStop(1, "#4a3a30");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);
    // mountains (parallax)
    ctx.fillStyle = "#2a2a30";
    for (let i = -1; i < 6; i++) {
      const x = i * 160 - ((scroll * 0.15) % 160);
      ctx.beginPath();
      ctx.moveTo(x, RAIL - 40);
      ctx.lineTo(x + 80, RAIL - 160 - (i % 2) * 40);
      ctx.lineTo(x + 160, RAIL - 40);
      ctx.fill();
    }
    // the ground and the gorge ahead
    const gapX = FRONT + dist * 1.2;
    ctx.fillStyle = "#2a241e";
    ctx.fillRect(0, RAIL + 6, Math.min(W, gapX), H - RAIL);
    if (gapX < W) {
      ctx.fillStyle = "#06070a";
      ctx.fillRect(gapX, RAIL + 6, W - gapX, H - RAIL);
      ctx.fillStyle = "#2a241e";
      ctx.fillRect(gapX + 170, RAIL + 6, W, H - RAIL);
      ctx.fillStyle = "#ff3030";
      ctx.font = "bold 12px Segoe UI, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText("BRUG INGESTORT", gapX + 80, RAIL - 40);
    }
    // sleepers and rails
    ctx.fillStyle = "#3a2a1a";
    for (let x = -((scroll * 1) % 24); x < Math.min(W, gapX); x += 24) ctx.fillRect(x, RAIL, 14, 8);
    ctx.fillStyle = "#8a8a90";
    ctx.fillRect(0, RAIL - 2, Math.min(W, gapX), 3);
    if (gapX < W) ctx.fillRect(gapX + 170, RAIL - 2, W, 3);
  }

  function drawTrain(ctx, t, shake) {
    const y0 = LOCO_TOP + shake;
    // carriages behind
    for (let i = 0; i < 3; i++) {
      const x = FRONT - 150 - (i + 1) * 135;
      ctx.fillStyle = "#3a4a5a";
      ctx.fillRect(x, y0 + 18, 128, 66);
      ctx.fillStyle = "rgba(255,220,160,0.6)";
      for (let k = 0; k < 4; k++) ctx.fillRect(x + 10 + k * 30, y0 + 30, 20, 16);
      ctx.fillStyle = "rgba(20,20,20,0.6)";
      for (let k = 0; k < 4; k++) ctx.fillRect(x + 14 + k * 30, y0 + 36, 6, 10);
    }
    // locomotive
    const g = ctx.createLinearGradient(0, y0, 0, y0 + 84);
    g.addColorStop(0, "#c03030");
    g.addColorStop(1, "#6a1818");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(FRONT - 150, y0 + 84);
    ctx.lineTo(FRONT - 150, y0 + 10);
    ctx.lineTo(FRONT - 30, y0 + 10);
    ctx.quadraticCurveTo(FRONT, y0 + 20, FRONT, y0 + 84);
    ctx.fill();
    ctx.fillStyle = "rgba(30,40,50,0.9)";
    ctx.fillRect(FRONT - 50, y0 + 22, 34, 22);
    ctx.fillStyle = "#e8e4dc";
    ctx.fillRect(FRONT - 150, y0 + 60, 150, 4);
    ctx.fillStyle = "#ffe8a0";
    ctx.beginPath();
    ctx.arc(FRONT - 6, y0 + 68, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "rgba(255,240,180,0.12)";
    ctx.beginPath();
    ctx.moveTo(FRONT, y0 + 64);
    ctx.lineTo(W, y0 + 30);
    ctx.lineTo(W, y0 + 100);
    ctx.fill();
    ctx.fillStyle = "#111";
    for (let x = FRONT - 140; x < FRONT; x += 36) {
      ctx.beginPath();
      ctx.arc(x + 12, RAIL - 4, 9, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  G.SIDE_LEVELS.held[6] = {
    title: "Level 6 — De ontspoorde trein (36 jaar)",
    intro:
      "Je bent 36. Een volle trein rijdt <strong>zonder remmen</strong> op een <strong>ingestorte brug</strong> af!<br>" +
      "Vlieg voor de locomotief en <strong>houd ← ingedrukt</strong> om hem af te remmen. Je <strong>kracht</strong>-meter loopt dan leeg: laat af en toe los om bij te tanken.<br>" +
      "<strong>Drones</strong> van de schurk schieten je weg (nooit meer dan 2 tegelijk). Schiet ze neer met de <strong>muis</strong>, of houd <strong>B</strong> / de <strong>rechtermuisknop</strong> ingedrukt voor een <strong>energieschild</strong> (kost kracht). Stop de trein voor de afgrond!",

    drawBackground(ctx, t) {
      drawScene(ctx, t, 0, DIST);
      drawTrain(ctx, t, 0);
    },

    start(api) {
      this.api = api;
      this.p = { x: FRONT + 40, y: 330, hp: HP, invuln: 0, energy: 100, stamina: 100, tired: false, kx: 0, blastT: 0, pushing: false };
      this.v = START_V;
      this.dist = DIST;
      this.scroll = 0;
      this.drones = [];
      this.droneT = 3000;
      this.shots = [];
      this.blasts = [];
      this.booms = [];
      this.popups = [];
      this.aim = { x: 450, y: 150 };
      this.flash = 0;
      this.over = false;
      this.won = 0;
    },

    popup(text, x, y, color) {
      this.popups.push({ text, x, y, color, life: 1200 });
    },

    blast() {
      const p = this.p;
      if (p.blastT > 0 || p.energy < 12 || this.over || this.won) return;
      p.energy -= 12;
      p.blastT = 220;
      const a = Math.atan2(this.aim.y - (p.y - 20), this.aim.x - p.x);
      this.blasts.push({ x: p.x, y: p.y - 20, vx: Math.cos(a) * 540, vy: Math.sin(a) * 540, life: 900 });
    },
    onPointer(x, y) {
      this.aim = { x, y };
      this.blast();
    },
    onPointerMove(x, y) {
      this.aim = { x, y };
    },

    hurt() {
      const p = this.p;
      if (p.invuln > 0 || this.over || this.won) return;
      p.hp--;
      p.invuln = 900;
      p.kx = 260;
      this.flash = 300;
      G.fx.shake(5, 220);
      this.popup("Weggeschoten! -1 ❤", p.x, p.y - 44, "#ff6b6b");
      if (p.hp <= 0) {
        this.over = true;
        this.api.fail("De drones hebben je uitgeschakeld. De trein stort in de afgrond...");
      }
    },

    update(dt) {
      if (this.over) return;
      const s = dt / 1000;
      const p = this.p;
      this.popups = G.updatePopups(this.popups, dt);
      this.flash = Math.max(0, this.flash - dt);
      p.invuln = Math.max(0, p.invuln - dt);
      p.blastT = Math.max(0, p.blastT - dt);
      p.energy = Math.min(100, p.energy + 18 * s);
      for (const bm of this.booms) bm.life -= dt;
      this.booms = this.booms.filter((bm) => bm.life > 0);
      if (this.won) {
        this.won -= dt;
        if (this.won <= 0) {
          this.over = true;
          this.api.complete();
        }
        return;
      }
      if (G.mouseDown) this.blast();

      // flying
      const mx = (G.held.right ? 1 : 0) - (G.held.left ? 1 : 0);
      const my = (G.held.down ? 1 : 0) - (G.held.up ? 1 : 0);
      p.x += (mx * 170 + p.kx) * s;
      p.y += my * 170 * s;
      p.kx *= 1 - Math.min(1, 5 * s);
      p.y = G.clamp(p.y, 50, RAIL - 6);
      // the locomotive is solid
      if (p.x < FRONT + 12 && p.y > LOCO_TOP + 10) p.x = FRONT + 12;
      p.x = G.clamp(p.x, 20, W - 20);

      // energy shield (B / right mouse button) costs power while it is up
      this.shield = !!G.held.block && p.stamina > 0 && !p.tired;
      if (this.shield) p.stamina = Math.max(0, p.stamina - 6 * s);
      const atFront = p.x < FRONT + 22 && p.y > LOCO_TOP + 14;
      p.pushing = atFront && G.held.left && !p.tired && p.kx < 60;
      if (p.pushing) {
        p.stamina -= STAMINA_DRAIN * s;
        this.v = Math.max(0, this.v - PUSH_DECEL * s);
        if (Math.random() < 0.4) G.fx.sparks(FRONT + 4, RAIL - 2, 2);
        if (p.stamina <= 0) {
          p.stamina = 0;
          p.tired = true;
          this.popup("Op! Laat los om bij te komen", p.x, p.y - 50, "#ffd24a");
        }
      } else {
        p.stamina = Math.min(100, p.stamina + STAMINA_REGEN * s);
        if (p.tired && p.stamina > 35) p.tired = false;
        if (this.v > 0) this.v += RUNAWAY * s;
      }
      this.scroll += (this.v / 3.6) * 6 * s;
      this.dist -= (this.v / 3.6) * s;
      if (this.v <= 0) {
        this.won = 3000;
        this.popup(`Gestopt op ${Math.max(0, Math.round(this.dist))} meter van de afgrond!`, W / 2, 110, "#6ee07a");
        return;
      }
      if (this.dist <= 0) {
        this.over = true;
        this.api.fail("De trein is de afgrond in gestort...");
        return;
      }

      // drones
      this.droneT -= dt;
      if (this.droneT <= 0 && this.drones.length < MAX_DRONES) {
        this.droneT = 3800;
        this.drones.push({ x: W + 20, y: 80 + Math.random() * 100, hp: 3, flash: 0, fireT: 1500, ph: Math.random() * 6 });
      }
      for (const d of this.drones) {
        d.flash = Math.max(0, d.flash - dt);
        d.ph += s * 1.3;
        // they hover around you but always stay on screen
        const tx = G.clamp(p.x + 90 + Math.cos(d.ph) * 60, 30, W - 30), ty = G.clamp(p.y - 110 + Math.sin(d.ph * 1.3) * 40, 60, RAIL - 60);
        d.x += (tx - d.x) * Math.min(1, s * 1.4);
        d.y += (ty - d.y) * Math.min(1, s * 1.4);
        if (d.x > W - 20) d.x = Math.max(W - 20, d.x - 240 * s);
        d.fireT -= dt;
        if (d.fireT <= 0) {
          d.fireT = 1700 + Math.random() * 700;
          const a = Math.atan2(p.y - 20 - d.y, p.x - d.x);
          this.shots.push({ x: d.x, y: d.y, vx: Math.cos(a) * 260, vy: Math.sin(a) * 260 });
        }
      }
      for (const sh of this.shots) {
        sh.x += sh.vx * s;
        sh.y += sh.vy * s;
        if (sh.x < 0 || sh.x > W || sh.y < 0 || sh.y > RAIL) sh.done = true;
        else if (Math.hypot(sh.x - p.x, sh.y - (p.y - 20)) < (this.shield ? 24 : 14)) {
          sh.done = true;
          if (this.shield) {
            p.stamina = Math.max(0, p.stamina - 14);
            G.fx.sparks(sh.x, sh.y, 6, "#9fd3ff");
            this.popup("Geblokt!", p.x, p.y - 50, "#9fd3ff");
          } else this.hurt();
        }
      }
      this.shots = this.shots.filter((sh) => !sh.done);
      if (this.over) return;
      for (const b of this.blasts) {
        b.x += b.vx * s;
        b.y += b.vy * s;
        b.life -= dt;
        if (b.life <= 0) b.done = true;
        for (const d of this.drones) {
          if (b.done || d.dead || Math.hypot(d.x - b.x, d.y - b.y) > 14) continue;
          b.done = true;
          d.hp--;
          d.flash = 90;
          G.fx.sparks(d.x, d.y, 6);
          if (d.hp <= 0) {
            d.dead = true;
            this.booms.push({ x: d.x, y: d.y, r: 22, life: 380 });
          }
        }
      }
      this.blasts = this.blasts.filter((b) => !b.done);
      this.drones = this.drones.filter((d) => !d.dead);
    },

    render(ctx, t) {
      drawScene(ctx, t, this.scroll, this.dist);
      drawTrain(ctx, t, this.v > 0 ? Math.sin(t * 40) * Math.min(1.5, this.v / 80) : 0);
      const p = this.p;
      for (const d of this.drones) G.sx.drawDrone(ctx, d.x, d.y, t, { flash: d.flash > 0 });
      ctx.globalAlpha = p.invuln > 0 && Math.floor(t * 12) % 2 ? 0.5 : 1;
      G.sx.drawSuper(ctx, p.x, p.y + 12, 0.5, "held", { t, facing: -1, pose: "stand", armAngle: p.pushing ? 0 : -0.4, flying: true, angry: p.pushing, noShadow: true });
      if (this.shield) {
        ctx.strokeStyle = `rgba(110,190,255,${0.6 + 0.3 * Math.sin(t * 12)})`;
        ctx.fillStyle = "rgba(110,190,255,0.12)";
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.ellipse(p.x, p.y - 18, 26, 32, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
      ctx.strokeStyle = "#ffe080";
      ctx.lineWidth = 2;
      for (const sh of this.shots) {
        ctx.beginPath();
        ctx.moveTo(sh.x, sh.y);
        ctx.lineTo(sh.x - sh.vx * 0.03, sh.y - sh.vy * 0.03);
        ctx.stroke();
      }
      ctx.fillStyle = "#5ab0ff";
      for (const b of this.blasts) {
        ctx.beginPath();
        ctx.arc(b.x, b.y, 4.5, 0, Math.PI * 2);
        ctx.fill();
      }
      for (const bm of this.booms) {
        ctx.fillStyle = `rgba(255,150,40,${bm.life / 400})`;
        ctx.beginPath();
        ctx.arc(bm.x, bm.y, bm.r * (1.4 - bm.life / 400), 0, Math.PI * 2);
        ctx.fill();
      }
      if (this.flash > 0) {
        ctx.fillStyle = `rgba(160,10,10,${0.3 * (this.flash / 300)})`;
        ctx.fillRect(0, 0, W, H);
      }
      // gauges
      ctx.fillStyle = "#d84848";
      ctx.font = "15px Segoe UI, sans-serif";
      ctx.textAlign = "left";
      ctx.fillText("❤".repeat(Math.max(0, p.hp)), 12, 22);
      const bar = (y, v, col, label) => {
        ctx.fillStyle = "rgba(0,0,0,0.6)";
        ctx.fillRect(12, y, 130, 8);
        ctx.fillStyle = col;
        ctx.fillRect(12, y, 130 * v, 8);
        ctx.fillStyle = "#e8e4dc";
        ctx.font = "bold 8px Segoe UI, sans-serif";
        ctx.fillText(label, 146, y + 7);
      };
      bar(30, p.stamina / 100, p.tired ? "#806020" : "#e0a020", "KRACHT");
      bar(42, p.energy / 100, "#5ab0ff", "ENERGIE");
      ctx.fillStyle = "#e8e4dc";
      ctx.font = "bold 14px Segoe UI, sans-serif";
      ctx.textAlign = "right";
      ctx.fillText(`${Math.round(this.v)} km/u · afgrond ${Math.max(0, Math.round(this.dist))} m`, W - 12, 22);
      if (this.won) G.drawBanner(ctx, "Trein gestopt!", "#6ee07a", 120);
      G.drawPopups(ctx, this.popups);
    },

    hud() {
      return `${Math.round(this.v)} km/u · ${Math.max(0, Math.round(this.dist))} m`;
    },
  };
})();
