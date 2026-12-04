(() => {
  const { W, H } = G;
  const R = 12;
  const SPEED = 150;
  const HP = 6;
  const INVULN_MS = 850;
  const FIRE_MS = 210;
  const BULLET_SPEED = 660;
  const FOE_HP = 13;
  const FOE_SPEED = 120;
  const KNIFE_SPEED = 240;
  const WINDUP_MS = 780;
  const FLASHES = 3;
  const FLASH_R = 75;
  const FLASH_STUN = 2600;
  const FLASH_FLIGHT = 450;
  const SMOKE_MS = 900;
  const INTRO_MS = 2800;
  const COUNTERS = [
    { x: 90, y: 90, w: 120, h: 26 }, { x: 330, y: 90, w: 120, h: 26 },
    { x: 60, y: 210, w: 26, h: 90 }, { x: 454, y: 210, w: 26, h: 90 },
    { x: 200, y: 330, w: 140, h: 26 }, { x: 240, y: 200, w: 60, h: 50 },
  ];
  const FOE_LOOK = { ...G.SKINS.zwart, hair: "kort", hairColor: "#1a1212", eyes: G.EYES.bruin, gender: "jongen", shirt: "#22242c", pants: "#15161a" };

  const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
  const inCounter = (x, y) => COUNTERS.some((c) => x > c.x && x < c.x + c.w && y > c.y && y < c.y + c.h);
  function collide(o) {
    for (const c of COUNTERS) {
      const cx = G.clamp(o.x, c.x, c.x + c.w), cy = G.clamp(o.y, c.y, c.y + c.h);
      const d = Math.hypot(o.x - cx, o.y - cy);
      if (d < R && d > 0) {
        o.x = cx + ((o.x - cx) / d) * R;
        o.y = cy + ((o.y - cy) / d) * R;
      }
    }
    o.x = G.clamp(o.x, R + 16, W - R - 16);
    o.y = G.clamp(o.y, R + 46, H - R - 10);
  }
  function freeSpot() {
    for (let i = 0; i < 30; i++) {
      const s = { x: 40 + Math.random() * (W - 80), y: 70 + Math.random() * (H - 100) };
      if (!COUNTERS.some((c) => s.x > c.x - 16 && s.x < c.x + c.w + 16 && s.y > c.y - 16 && s.y < c.y + c.h + 16)) return s;
    }
    return { x: W / 2, y: H - 40 };
  }

  function drawKitchen(ctx, t) {
    ctx.fillStyle = "#d8d8d0";
    ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = "#c8c8c0";
    for (let x = 0; x < W; x += 30) for (let y = 40; y < H; y += 30) if ((x + y) % 60 === 0) ctx.fillRect(x, y, 30, 30);
    ctx.fillStyle = "#5a5a5a";
    ctx.fillRect(0, 0, W, 40);
    ctx.fillStyle = "#e8e8e8";
    ctx.font = "bold 12px Segoe UI, Roboto, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("HOTEL YANGGAKDO — KEUKEN", W / 2, 26);
    for (const c of COUNTERS) {
      ctx.fillStyle = "#9aa0a8";
      ctx.fillRect(c.x, c.y, c.w, c.h);
      ctx.fillStyle = "#b8bec6";
      ctx.fillRect(c.x + 3, c.y + 3, c.w - 6, c.h - 6);
    }
    // pans and steam on the counters
    ctx.fillStyle = "rgba(255,255,255,0.4)";
    for (const c of COUNTERS.slice(0, 2)) {
      ctx.beginPath();
      ctx.arc(c.x + 30, c.y - 8 - Math.sin(t * 4) * 3, 7, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  G.CAREER_LEVELS.huurmoordenaar[7] = {
    title: "Level 7 — Duel: de Spion (27 jaar)",
    intro:
      "Je contract: een <strong>geheim document</strong> uit een hotel in Pyongyang halen. Maar een <strong>spion</strong> is je voor...<br>" +
      "Hij schiet <strong>verdovingspijltjes</strong> en verdwijnt in een <strong>rookbom</strong> (let op het rode <strong>!</strong> waar hij weer opduikt).<br>" +
      "Lopen met <strong>WASD / pijltjes</strong>, mik met de <strong>muis</strong>, schiet met <strong>klik</strong> (ingedrukt = doorvuren). De keukenbanken houden alles tegen.<br>" +
      "<strong>G</strong> = <strong>flitsgranaat</strong> (3 stuks) naar je muis: is de spion dichtbij de knal, dan staat hij even <strong>verblind</strong> stil en doen je schoten dubbele schade.",

    drawBackground(ctx, t) {
      drawKitchen(ctx, t);
    },

    start(api) {
      this.api = api;
      this.p = { x: 60, y: H - 50, hp: HP, invuln: 0, facing: 1, moving: false };
      this.f = { x: W - 70, y: 70, hp: FOE_HP, state: "talk", timer: INTRO_MS, flash: 0, facing: -1, goal: null, cycle: 0, vis: 1 };
      this.aim = { x: W - 70, y: 70 };
      this.fire = 0;
      this.bullets = [];
      this.knives = [];
      this.popups = [];
      this.flash = 0;
      this.over = false;
      this.won = 0;
      this.flashLeft = FLASHES;
      this.bangs = [];
      this.whiteout = 0;
    },

    // G: flashbang toward the mouse
    onGadget() {
      if (this.over || this.won || this.flashLeft <= 0 || this.f.state === "talk") return;
      this.flashLeft--;
      const p = this.p;
      this.bangs.push({ sx: p.x, sy: p.y - 10, tx: this.aim.x, ty: this.aim.y, t: 0 });
    },

    popup(text, x, y, color) {
      this.popups.push({ text, x, y, color, life: 800 });
    },

    doFire() {
      if (this.over || this.won || this.fire > 0 || this.f.state === "talk") return;
      this.fire = FIRE_MS;
      const p = this.p;
      const d = dist(p, this.aim) || 1;
      this.bullets.push({ x: p.x, y: p.y - 10, vx: ((this.aim.x - p.x) / d) * BULLET_SPEED, vy: ((this.aim.y - p.y) / d) * BULLET_SPEED });
    },

    onAction() { this.doFire(); },
    onPointer(x, y) { this.aim = { x, y }; this.doFire(); },
    onPointerMove(x, y) { this.aim = { x, y }; },

    hurt() {
      const p = this.p;
      if (p.invuln > 0 || this.over) return;
      p.hp--;
      p.invuln = INVULN_MS;
      this.flash = 300;
      this.popup("-1 ❤", p.x, p.y - 40, "#ff6b6b");
      if (p.hp <= 0) {
        this.over = true;
        this.api.fail("De spion was je te slim af. Het document is weg.");
      }
    },

    throwKnives() {
      const f = this.f, p = this.p;
      const base = Math.atan2(p.y - f.y, p.x - f.x);
      for (const off of [-0.22, 0, 0.22]) this.knives.push({ x: f.x, y: f.y - 10, vx: Math.cos(base + off) * KNIFE_SPEED, vy: Math.sin(base + off) * KNIFE_SPEED, rot: 0 });
    },

    update(dt) {
      if (this.over) return;
      const s = dt / 1000;
      const p = this.p, f = this.f;
      this.fire = Math.max(0, this.fire - dt);
      this.flash = Math.max(0, this.flash - dt);
      p.invuln = Math.max(0, p.invuln - dt);
      f.flash = Math.max(0, f.flash - dt);
      this.popups = G.updatePopups(this.popups, dt);

      if (this.won) {
        this.won -= dt;
        if (this.won <= 0) {
          this.over = true;
          this.api.complete();
        }
        return;
      }
      if (G.held.action || G.mouseDown) this.doFire();

      const mx = (G.held.right ? 1 : 0) - (G.held.left ? 1 : 0);
      const my = (G.held.down ? 1 : 0) - (G.held.up ? 1 : 0);
      p.moving = !!(mx || my) && f.state !== "talk";
      if (p.moving) {
        const len = Math.hypot(mx, my);
        p.x += (mx / len) * SPEED * s;
        p.y += (my / len) * SPEED * s;
        collide(p);
      }
      p.facing = this.aim.x >= p.x ? 1 : -1;
      if (!(f.stun > 0)) f.facing = p.x >= f.x ? 1 : -1;
      this.whiteout = Math.max(0, this.whiteout - dt);

      // flashbangs
      for (const bg of this.bangs) {
        bg.t += dt;
        if (bg.t >= FLASH_FLIGHT && !bg.done) {
          bg.done = true;
          this.whiteout = 260;
          G.fx.sparks(bg.tx, bg.ty, 22, "#ffffff");
          if (f.state !== "smoke" && dist(f, { x: bg.tx, y: bg.ty }) < FLASH_R) {
            f.stun = FLASH_STUN;
            this.popup("VERBLIND!", f.x, f.y - 44, "#ffffff");
          }
        }
      }
      this.bangs = this.bangs.filter((bg) => !bg.done);
      if (f.stun > 0) {
        // blinded: he stands still and does nothing
        f.stun -= dt;
        f.state = f.state === "smoke" ? "smoke" : "dash";
        f.goal = { x: f.x, y: f.y };
        f.timer = 1500;
      }

      // spy: dash to a spot, fire darts, every third round vanish in smoke
      if (!(f.stun > 0)) f.timer -= dt;
      if (f.stun > 0) {
        // nothing
      } else if (f.state === "talk") {
        if (f.timer <= 0) {
          f.state = "dash";
          f.goal = freeSpot();
          f.timer = 1500;
        }
      } else if (f.state === "dash") {
        const d = dist(f, f.goal);
        if (d > 4) {
          f.x += ((f.goal.x - f.x) / d) * FOE_SPEED * s;
          f.y += ((f.goal.y - f.y) / d) * FOE_SPEED * s;
          collide(f);
        }
        if (d < 6 || f.timer <= 0) {
          f.state = "windup";
          f.timer = WINDUP_MS;
        }
      } else if (f.state === "windup" && f.timer <= 0) {
        this.throwKnives();
        f.cycle++;
        if (f.cycle % 3 === 0) {
          f.state = "smoke";
          f.timer = SMOKE_MS;
          f.smokeAt = { x: f.x, y: f.y };
          // reappear behind you
          const a = Math.atan2(p.y - f.y, p.x - f.x);
          const spot = { x: G.clamp(p.x + Math.cos(a) * 120, 40, W - 40), y: G.clamp(p.y + Math.sin(a) * 120, 70, H - 30) };
          f.reappear = inCounter(spot.x, spot.y) ? freeSpot() : spot;
        } else {
          f.state = "dash";
          f.goal = freeSpot();
          f.timer = 1500;
        }
      } else if (f.state === "smoke") {
        f.vis = Math.max(0, f.timer / SMOKE_MS);
        if (f.timer <= 0) {
          f.x = f.reappear.x;
          f.y = f.reappear.y;
          f.vis = 1;
          f.state = "windup";
          f.timer = WINDUP_MS + 200;
          f.cycle++;
        }
      }

      for (const k of this.knives) {
        k.x += k.vx * s;
        k.y += k.vy * s;
        k.rot = Math.atan2(k.vy, k.vx) + Math.PI;
        if (k.x < 0 || k.x > W || k.y < 40 || k.y > H || inCounter(k.x, k.y)) k.done = true;
        else if (dist(k, { x: p.x, y: p.y - 10 }) < R + 1) {
          k.done = true;
          this.hurt();
        }
      }
      this.knives = this.knives.filter((k) => !k.done);
      if (this.over) return;

      for (const b of this.bullets) {
        b.x += b.vx * s;
        b.y += b.vy * s;
        if (b.x < 0 || b.x > W || b.y < 40 || b.y > H || inCounter(b.x, b.y)) b.done = true;
        else if (f.state !== "smoke" && dist(b, { x: f.x, y: f.y - 10 }) < R + 4) {
          b.done = true;
          f.hp -= f.stun > 0 ? 2 : 1;
          f.flash = 90;
          if (f.hp <= 0) {
            this.won = 3000;
            this.knives = [];
          }
        }
      }
      this.bullets = this.bullets.filter((b) => !b.done);
    },

    render(ctx, t) {
      drawKitchen(ctx, t);
      const p = this.p, f = this.f;

      if (f.state === "smoke") {
        ctx.fillStyle = `rgba(90,90,90,${0.6 * f.vis + 0.2})`;
        for (let i = 0; i < 5; i++) {
          ctx.beginPath();
          ctx.arc(f.smokeAt.x + Math.cos(i * 1.3 + t) * 12, f.smokeAt.y - 10 + Math.sin(i * 1.7 + t) * 10, 16 + (1 - f.vis) * 14, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.fillStyle = "#ff3030";
        ctx.font = "bold 22px Segoe UI, Roboto, sans-serif";
        ctx.textAlign = "center";
        ctx.fillText("!", f.reappear.x, f.reappear.y - 24);
      }
      if (f.state !== "smoke") {
        const hand = G.drawKid(ctx, f.x, f.y + 14, 0.5, FOE_LOOK, { adult: true, t, facing: f.facing, pose: this.won ? "down" : f.state === "dash" && !(f.stun > 0) ? "walk" : "stand", flash: f.flash > 0, angry: !this.won, eyesClosed: f.stun > 0, armAngle: f.stun > 0 ? -2.2 : f.state === "windup" ? -1.4 : -0.1 });
        if (f.stun > 0 && !this.won) {
          ctx.fillStyle = "#fff";
          ctx.font = "bold 11px Segoe UI, Roboto, sans-serif";
          ctx.textAlign = "center";
          ctx.fillText("✶ verblind ✶", f.x, f.y - 46);
        }
        if (!this.won) {
          G.drawShades(ctx, f.x, f.y + 14, 0.5, f.facing);
          if (f.state === "windup") G.drawPistol(ctx, hand.x, hand.y, Math.atan2(p.y - f.y, p.x - f.x), 0.6, "#555");
        }
        ctx.fillStyle = "rgba(0,0,0,0.5)";
        ctx.fillRect(f.x - 18, f.y - 38, 36, 4);
        ctx.fillStyle = "#c0c0c0";
        ctx.fillRect(f.x - 18, f.y - 38, 36 * Math.max(0, f.hp / FOE_HP), 4);
      }

      const ang = Math.atan2(this.aim.y - p.y, this.aim.x - p.x);
      const hand = G.drawKid(ctx, p.x, p.y + 14, 0.5, G.hitLook(), { adult: true, t, facing: p.facing, pose: p.moving ? "walk" : "stand", flash: p.invuln > 0, armAngle: G.clamp(p.facing === 1 ? ang : Math.PI - ang, -1.4, 1) });
      G.drawTie(ctx, p.x, p.y + 14, 0.5);
      G.drawPistol(ctx, hand.x, hand.y, ang, 0.7);

      // flashbangs in flight
      for (const bg of this.bangs) {
        const k = Math.min(1, bg.t / FLASH_FLIGHT);
        const x = bg.sx + (bg.tx - bg.sx) * k, y = bg.sy + (bg.ty - bg.sy) * k - Math.sin(k * Math.PI) * 40;
        ctx.fillStyle = "#4a4a4a";
        ctx.beginPath();
        ctx.arc(x, y, 3.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = "rgba(255,255,255,0.5)";
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.arc(bg.tx, bg.ty, FLASH_R, 0, Math.PI * 2);
        ctx.stroke();
      }

      ctx.fillStyle = "#333";
      for (const b of this.bullets) ctx.fillRect(b.x - 2, b.y - 1, 4, 2);
      for (const k of this.knives) {
        ctx.save();
        ctx.translate(k.x, k.y);
        ctx.rotate(k.rot);
        ctx.fillStyle = "#c8ccd0";
        ctx.fillRect(-6, -1, 10, 2);
        ctx.fillStyle = "#ff4fa0";
        ctx.fillRect(4, -2.5, 5, 5);
        ctx.restore();
      }

      ctx.strokeStyle = "rgba(0,0,0,0.7)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(this.aim.x, this.aim.y, 8, 0, Math.PI * 2);
      ctx.stroke();

      if (f.state === "talk") {
        const first = f.timer > INTRO_MS / 2;
        G.drawBubble(ctx, first ? p.x : f.x, (first ? p.y : f.y) - 46, first ? "Dat document is van mij, spion." : "Droom maar lekker verder.");
      }
      if (this.won) {
        G.drawBanner(ctx, "Spion uitgeschakeld!", "#6ee07a", 100);
        if (this.won < 2000) G.drawBubble(ctx, p.x, p.y - 46, "Contract voltooid. Het document is van mij.");
      }
      if (this.flash > 0) {
        ctx.fillStyle = `rgba(200,40,40,${0.3 * (this.flash / 300)})`;
        ctx.fillRect(0, 0, W, H);
      }

      ctx.fillStyle = "#ff6b6b";
      ctx.font = "18px Segoe UI, sans-serif";
      ctx.textAlign = "left";
      ctx.fillText("❤".repeat(Math.max(0, p.hp)), 12, 64);
      ctx.font = "bold 12px Segoe UI, sans-serif";
      ctx.fillStyle = this.flashLeft ? "#3a3a3a" : "rgba(0,0,0,0.35)";
      ctx.fillText(`G = flitsgranaat ×${this.flashLeft}`, 12, 84);
      if (this.whiteout > 0) {
        ctx.fillStyle = `rgba(255,255,255,${(this.whiteout / 260) * 0.7})`;
        ctx.fillRect(0, 0, W, H);
      }
      G.drawPopups(ctx, this.popups);
    },

    hud() {
      return `Duel · spion ${Math.max(0, this.f.hp)}/${FOE_HP}`;
    },
  };
})();
