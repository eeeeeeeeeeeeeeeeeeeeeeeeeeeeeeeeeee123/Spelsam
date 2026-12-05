(() => {
  const { W, H } = G;
  // Third-person flight down a street canyon at dusk: you see the hero from
  // behind and fly forward between the skyscrapers. People in trouble are
  // marked with light beams, rings and arrows; fly through them to save them.
  const F = 280; // focal length
  const HORIZON = 190;
  const STREET = 170; // half width of the street (the building fronts)
  const SPEED = 250;
  const BRAKE_SPEED = 150;
  const STEER = 200;
  const CLIMB = 175;
  const CAM_BACK = 140;
  const NEAR = 30;
  const FAR = 2300;
  const LENGTH = 7300;
  const RESCUE_R = 50;
  const NEED = 5;
  const MAX_MISS = 3;
  const HEARTS = 4;
  const PEOPLE = [
    { z: 1000, kind: "ledge", side: -1, y: 120 },
    { z: 1800, kind: "fall", x: 40 },
    { z: 2600, kind: "ledge", side: 1, y: 230 },
    { z: 3400, kind: "ledge", side: -1, y: 70 },
    { z: 4200, kind: "fall", x: -50 },
    { z: 5000, kind: "ledge", side: 1, y: 150 },
    { z: 5800, kind: "ledge", side: -1, y: 250 },
    { z: 6600, kind: "fall", x: 0 },
  ];
  const BRIDGES = [
    { z: 1400, y0: 140 }, { z: 2200, y0: 60 }, { z: 3000, y0: 205 }, { z: 3800, y0: 120 },
    { z: 4600, y0: 45 }, { z: 5400, y0: 195 }, { z: 6200, y0: 95 }, { z: 7000, y0: 165 },
  ];
  const BRIDGE_H = 44;
  const BRIDGE_D = 36;

  // the buildings along both sides, always the same
  function rand(seed) {
    const x = Math.sin(seed * 127.1 + 311.7) * 43758.5453;
    return x - Math.floor(x);
  }
  const BUILDINGS = [];
  for (const side of [-1, 1]) {
    let z = -400, i = 0;
    while (z < LENGTH + FAR) {
      const d = 170 + rand(side * 1000 + i) * 170;
      BUILDINGS.push({ side, z0: z, z1: z + d, h: 260 + rand(side * 2000 + i) * 380, tone: rand(side * 3000 + i), seed: side * 5000 + i * 31 });
      z += d + 24 + rand(side * 4000 + i) * 30;
      i++;
    }
  }

  const project = (cam, x, y, z) => {
    const dz = Math.max(NEAR * 0.5, z - cam.z);
    const k = F / dz;
    return { x: W / 2 + (x - cam.x) * k, y: HORIZON - (y - cam.y) * k, k, dz };
  };
  const fogOf = (dz) => G.clamp((dz - 300) / (FAR - 300), 0, 1);

  function quad(ctx, a, b, c, d) {
    ctx.beginPath();
    ctx.moveTo(a.x, a.y);
    ctx.lineTo(b.x, b.y);
    ctx.lineTo(c.x, c.y);
    ctx.lineTo(d.x, d.y);
    ctx.closePath();
  }

  function drawSky(ctx, cam, t) {
    const g = ctx.createLinearGradient(0, 0, 0, HORIZON + 40);
    g.addColorStop(0, "#0c1222");
    g.addColorStop(0.65, "#2a2a48");
    g.addColorStop(1, "#6a4a52");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = "rgba(255,255,255,0.7)";
    for (let i = 0; i < 40; i++) ctx.fillRect((i * 97) % W, (i * 53) % 110, 1.2, 1.2);
    // far skyline at the end of the street
    ctx.fillStyle = "#1a1a2a";
    for (let i = 0; i < 14; i++) {
      const w = 18 + ((i * 13) % 20), h = 20 + ((i * 29) % 50);
      ctx.fillRect(W / 2 - 150 + i * 22 - cam.x * 0.05, HORIZON - h, w, h);
    }
    // the street far below
    const sg = ctx.createLinearGradient(0, HORIZON, 0, H);
    sg.addColorStop(0, "#3a3036");
    sg.addColorStop(1, "#141418");
    ctx.fillStyle = sg;
    ctx.fillRect(0, HORIZON, W, H - HORIZON);
    // lane markings and car lights on the ground
    for (let z = Math.floor(cam.z / 90) * 90 + 90; z < cam.z + FAR; z += 90) {
      for (const lx of [-85, 0, 85]) {
        const a = project(cam, lx, 0, z), b = project(cam, lx, 0, z + 40);
        if (a.y > H + 40) continue;
        ctx.strokeStyle = lx ? `rgba(220,220,220,${0.25 * (1 - fogOf(a.dz))})` : `rgba(230,200,80,${0.4 * (1 - fogOf(a.dz))})`;
        ctx.lineWidth = Math.max(0.5, a.k * 3);
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(b.x, b.y);
        ctx.stroke();
      }
      if (Math.floor(z / 90) % 7 === 0) {
        const c = project(cam, Math.floor(z / 90) % 2 ? -50 : 50, 0, z);
        ctx.fillStyle = `rgba(255,${Math.floor(z / 90) % 2 ? 230 : 60},${Math.floor(z / 90) % 2 ? 180 : 60},${0.8 * (1 - fogOf(c.dz))})`;
        ctx.fillRect(c.x - c.k * 8, c.y - c.k * 3, c.k * 4, c.k * 3);
        ctx.fillRect(c.x + c.k * 4, c.y - c.k * 3, c.k * 4, c.k * 3);
      }
    }
  }

  function drawBuilding(ctx, cam, b) {
    const z0 = Math.max(b.z0, cam.z + NEAR), z1 = b.z1;
    if (z1 <= z0) return;
    const x = b.side * STREET;
    const nb = project(cam, x, 0, z0), nt = project(cam, x, b.h, z0);
    const fb = project(cam, x, 0, z1), ft = project(cam, x, b.h, z1);
    const base = 36 + b.tone * 30;
    const shade = b.side < 0 ? 1 : 0.82; // the light comes from the left
    const fog = fogOf(nb.dz);
    // the face toward you (seen across the gap between buildings)
    if (b.z0 > cam.z + NEAR) {
      const ob = project(cam, x + b.side * 160, 0, b.z0), ot = project(cam, x + b.side * 160, b.h, b.z0);
      ctx.fillStyle = `rgb(${Math.round(base * 0.7)},${Math.round(base * 0.72)},${Math.round(base * 0.85)})`;
      quad(ctx, nb, nt, ot, ob);
      ctx.fill();
    }
    // the facade along the street
    const g = ctx.createLinearGradient(0, nt.y, 0, nb.y);
    g.addColorStop(0, `rgb(${Math.round(base * 1.25 * shade)},${Math.round(base * 1.25 * shade)},${Math.round(base * 1.5 * shade)})`);
    g.addColorStop(1, `rgb(${Math.round(base * 0.7 * shade)},${Math.round(base * 0.7 * shade)},${Math.round(base * 0.85 * shade)})`);
    ctx.fillStyle = g;
    quad(ctx, nb, nt, ft, fb);
    ctx.fill();
    // windows, only on the nearer buildings
    if (nb.dz < 1500) {
      for (let wy = 30; wy < b.h - 20; wy += 42) {
        for (let wz = b.z0 + 20; wz < b.z1 - 20; wz += 46) {
          if (wz < cam.z + NEAR) continue;
          const lit = rand(b.seed + wy * 7 + wz) < 0.35;
          const a = project(cam, x, wy, wz), c = project(cam, x, wy + 22, wz + 26);
          ctx.fillStyle = lit ? `rgba(255,${210 + Math.floor(rand(b.seed + wz) * 40)},150,0.85)` : "rgba(20,24,36,0.85)";
          ctx.fillRect(Math.min(a.x, c.x), c.y, Math.abs(c.x - a.x), a.y - c.y);
        }
      }
    }
    // fog: far buildings fade into the dusk
    if (fog > 0) {
      ctx.fillStyle = `rgba(58,50,70,${fog})`;
      quad(ctx, nb, nt, ft, fb);
      ctx.fill();
    }
  }

  function drawBridge(ctx, cam, br, t) {
    if (br.z + BRIDGE_D < cam.z + NEAR) return;
    const z = Math.max(br.z, cam.z + NEAR);
    const a = project(cam, -STREET, br.y0, z), b = project(cam, STREET, br.y0 + BRIDGE_H, z);
    const fog = fogOf(a.dz);
    ctx.fillStyle = "#4a4a54";
    ctx.fillRect(a.x, b.y, b.x - a.x, a.y - b.y);
    ctx.fillStyle = "rgba(160,200,230,0.35)";
    ctx.fillRect(a.x, b.y + (a.y - b.y) * 0.2, b.x - a.x, (a.y - b.y) * 0.45);
    ctx.fillStyle = "#2a2a30";
    ctx.fillRect(a.x, a.y - (a.y - b.y) * 0.15, b.x - a.x, (a.y - b.y) * 0.15);
    // red warning lights
    if (Math.floor(t * 3) % 2) {
      ctx.fillStyle = "#ff3030";
      for (let k = 0; k <= 6; k++) {
        ctx.beginPath();
        ctx.arc(a.x + ((b.x - a.x) * k) / 6, b.y, Math.max(1.2, a.k * 4), 0, Math.PI * 2);
        ctx.fill();
      }
    }
    if (fog > 0) {
      ctx.fillStyle = `rgba(58,50,70,${fog})`;
      ctx.fillRect(a.x, b.y, b.x - a.x, a.y - b.y);
    }
  }

  // the hero seen from behind: arms forward, cape flowing back at you
  function drawHeroBack(ctx, x, y, s, bank, t, look) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(bank);
    ctx.scale(s, s);
    const flap = Math.sin(t * 12) * 3;
    // arms reaching forward (up on screen) with fists
    ctx.strokeStyle = look.shirt;
    ctx.lineWidth = 7;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(-11, -30);
    ctx.lineTo(-7, -58);
    ctx.moveTo(11, -30);
    ctx.lineTo(7, -58);
    ctx.stroke();
    ctx.fillStyle = look.skin;
    ctx.beginPath();
    ctx.arc(-7, -61, 4, 0, Math.PI * 2);
    ctx.arc(7, -61, 4, 0, Math.PI * 2);
    ctx.fill();
    // legs and boots trailing below
    ctx.strokeStyle = look.pants;
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.moveTo(-6, 14);
    ctx.lineTo(-8, 38);
    ctx.moveTo(6, 14);
    ctx.lineTo(8, 38);
    ctx.stroke();
    ctx.fillStyle = "#9a1414";
    ctx.fillRect(-12, 36, 8, 8);
    ctx.fillRect(4, 36, 8, 8);
    // body
    ctx.fillStyle = look.shirt;
    ctx.beginPath();
    ctx.roundRect(-14, -36, 28, 52, 8);
    ctx.fill();
    // the back of the head: neck and hair (and the knot of the mask)
    ctx.fillStyle = look.skin || "#e0b090";
    ctx.fillRect(-4, -38, 8, 6);
    ctx.fillStyle = look.hairColor || "#3a2a1a";
    ctx.beginPath();
    ctx.arc(0, -46, 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#0e1a3a";
    ctx.fillRect(-10, -48, 20, 4);
    // cape billowing toward the camera
    const cg = ctx.createLinearGradient(0, -34, 0, 34);
    cg.addColorStop(0, "#b01818");
    cg.addColorStop(1, "#6a0a0a");
    ctx.fillStyle = cg;
    ctx.beginPath();
    ctx.moveTo(-15, -34);
    ctx.lineTo(15, -34);
    ctx.quadraticCurveTo(24 + flap, 0, 22 + flap, 30);
    ctx.quadraticCurveTo(0, 36 - flap, -22 - flap, 30);
    ctx.quadraticCurveTo(-24 - flap, 0, -15, -34);
    ctx.fill();
    ctx.strokeStyle = "rgba(0,0,0,0.25)";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(-5, -30);
    ctx.quadraticCurveTo(-8, 0, -10, 30);
    ctx.moveTo(6, -30);
    ctx.quadraticCurveTo(9, 0, 11, 30);
    ctx.stroke();
    ctx.restore();
  }

  G.SIDE_LEVELS.held[2] = {
    title: "Level 2 — Leren vliegen (32 jaar)",
    intro:
      "Je bent 32 en ontdekt dat je kunt <strong>vliegen</strong>. Je eerste avond boven de stad... en meteen gaat het mis: de <strong>gondels van glazenwassers</strong> breken af!<br>" +
      "Je vliegt <strong>tussen de wolkenkrabbers</strong> door. <strong>← →</strong> sturen, <strong>↑ ↓</strong> hoger/lager (of WASD), <strong>SPATIE</strong> ingedrukt = afremmen.<br>" +
      "Mensen in nood hebben een <strong>gele lichtbundel</strong>, een <strong>ring</strong> en een <strong>pijl</strong> aan de rand van je scherm: vlieg door ze heen om ze te redden. Ontwijk de <strong>loopbruggen</strong> (rode lampjes). Red er minstens <strong>5 van de 8</strong>.",

    drawBackground(ctx, t) {
      const cam = { x: 0, y: 160, z: -CAM_BACK };
      drawSky(ctx, cam, t);
      for (const b of BUILDINGS.filter((q) => q.z1 > cam.z && q.z0 < cam.z + FAR).sort((a, c) => c.z0 - a.z0)) drawBuilding(ctx, cam, b);
      drawHeroBack(ctx, W / 2, 290, 1, 0, t, G.sx.heroLook());
    },

    start(api) {
      this.api = api;
      this.h = { x: 0, y: 140, z: 0, vx: 0, vy: 0, hearts: HEARTS, stun: 0, invuln: 0 };
      this.cam = { x: 0, y: 180, z: -CAM_BACK };
      this.people = PEOPLE.map((p) => ({ ...p, x: p.kind === "fall" ? p.x : p.side * (STREET - 12), y: p.kind === "fall" ? 300 : p.y, state: "wait", fallen: false }));
      this.saved = 0;
      this.missed = 0;
      this.carry = [];
      this.popups = [];
      this.flash = 0;
      this.over = false;
      this.won = 0;
    },

    popup(text, color) {
      this.popups.push({ text, x: W / 2, y: 120, color, life: 1300 });
    },

    update(dt, t) {
      if (this.over) return;
      const s = dt / 1000;
      const h = this.h;
      this.popups = G.updatePopups(this.popups, dt);
      this.flash = Math.max(0, this.flash - dt);
      h.stun = Math.max(0, h.stun - dt);
      h.invuln = Math.max(0, h.invuln - dt);
      for (const c of this.carry) c.t -= dt;
      this.carry = this.carry.filter((c) => c.t > 0);
      if (this.won) {
        this.won -= dt;
        h.z += SPEED * 0.6 * s;
        h.y += 60 * s;
        this.follow(s);
        if (this.won <= 0) {
          this.over = true;
          this.api.complete();
        }
        return;
      }

      // flying: steer, climb, brake; the stun after a crash slows you down
      const mx = (G.held.right ? 1 : 0) - (G.held.left ? 1 : 0);
      const my = (G.held.up ? 1 : 0) - (G.held.down ? 1 : 0);
      h.vx += (mx * STEER - h.vx) * Math.min(1, 6 * s);
      h.vy += (my * CLIMB - h.vy) * Math.min(1, 6 * s);
      h.x = G.clamp(h.x + h.vx * s, -STREET + 25, STREET - 25);
      h.y = G.clamp(h.y + h.vy * s, 25, 330);
      const speed = (G.held.action ? BRAKE_SPEED : SPEED) * (h.stun > 0 ? 0.5 : 1);
      const oz = h.z;
      h.z += speed * s;

      // walkways across the street
      for (const br of BRIDGES) {
        if (h.invuln > 0) break;
        if (h.z > br.z - 6 && oz < br.z + BRIDGE_D && h.y > br.y0 - 16 && h.y < br.y0 + BRIDGE_H + 16) {
          h.hearts--;
          h.invuln = 1300;
          h.stun = 700;
          this.flash = 350;
          G.fx.shake(8, 350);
          h.y = h.y < br.y0 + BRIDGE_H / 2 ? br.y0 - 22 : br.y0 + BRIDGE_H + 22;
          this.popup("BOEM! Tegen een loopbrug! -1 ❤", "#ff6b6b");
          if (h.hearts <= 0) {
            this.over = true;
            this.api.fail("Je bent te vaak ergens tegenaan gevlogen. Vliegen is lastiger dan het lijkt...");
            return;
          }
        }
      }

      // people in trouble: some hang from broken window-cleaning cradles, some fall
      for (const p of this.people) {
        if (p.state !== "wait") continue;
        if (p.kind === "fall" && p.z - h.z < 700) {
          p.falling = true;
          p.y = Math.max(-40, p.y - 70 * s);
        }
        if (h.z >= p.z - 4) {
          if (Math.hypot(h.x - p.x, h.y - p.y) < RESCUE_R && p.y > -10) {
            p.state = "saved";
            this.saved++;
            this.carry.push({ look: p.look || G.randomLook(), t: 1400 });
            this.popup(`Gered! (${this.saved}/${NEED})`, "#6ee07a");
          } else {
            p.state = "missed";
            this.missed++;
            this.popup(`Gemist... (${this.missed}/${MAX_MISS + 1})`, "#ff8a3a");
            if (this.missed > MAX_MISS) {
              this.over = true;
              this.api.fail("Je hebt te veel mensen gemist. Oefen nog wat met vliegen.");
              return;
            }
          }
        }
      }
      if (h.z >= LENGTH) {
        if (this.saved >= NEED) {
          this.won = 2800;
          this.popup(`${this.saved} mensen gered! De stad heeft een held.`, "#6ee07a");
        } else {
          this.over = true;
          this.api.fail(`Maar ${this.saved} mensen gered. Er waren er ${NEED} nodig.`);
        }
      }
      this.follow(s);
    },

    // the camera hangs behind and a bit above you, and follows smoothly
    follow(s) {
      const h = this.h, c = this.cam;
      c.x += (h.x * 0.8 - c.x) * Math.min(1, 5 * s);
      c.y += (h.y + 40 - c.y) * Math.min(1, 5 * s);
      c.z = h.z - CAM_BACK;
    },

    nextPerson() {
      return this.people.find((p) => p.state === "wait");
    },

    render(ctx, t) {
      const cam = this.cam, h = this.h;
      drawSky(ctx, cam, t);
      // everything in the world, far to near
      const items = [];
      for (const b of BUILDINGS) if (b.z1 > cam.z + NEAR && b.z0 < cam.z + FAR) items.push({ z: Math.max(b.z0, cam.z), draw: () => drawBuilding(ctx, cam, b) });
      for (const br of BRIDGES) if (br.z + BRIDGE_D > cam.z + NEAR && br.z < cam.z + FAR) items.push({ z: br.z, draw: () => drawBridge(ctx, cam, br, t) });
      for (const p of this.people) if (p.state === "wait" && p.z > cam.z + NEAR && p.z < cam.z + FAR + 400) items.push({ z: p.z - 1, draw: () => this.drawPerson(ctx, p, t) });
      items.sort((a, b) => b.z - a.z);
      for (const it of items) it.draw();

      // you, from behind (blinking after a crash), carrying whoever you just caught
      const hp = project(cam, h.x, h.y, h.z);
      ctx.globalAlpha = h.invuln > 0 && Math.floor(t * 12) % 2 ? 0.45 : 1;
      for (const c of this.carry) G.drawKid(ctx, hp.x, hp.y + 64, 0.42, c.look, { adult: true, t, armAngle: -2.6, noShadow: true, noBlood: true });
      drawHeroBack(ctx, hp.x, hp.y, 1, -h.vx / STEER * 0.35, t, G.sx.heroLook());
      ctx.globalAlpha = 1;

      // where to go next: an arrow at the edge of the screen and the distance
      const nx = this.nextPerson();
      if (nx && !this.won) {
        const q = project(cam, nx.x, nx.y, nx.z);
        const dist = Math.max(0, Math.round((nx.z - h.z) / 10));
        const off = q.x < 20 || q.x > W - 20 || q.y < 50 || q.y > H - 20;
        const ax = G.clamp(q.x, 30, W - 30), ay = G.clamp(q.y, 70, H - 40);
        const a = Math.atan2(q.y - hp.y, q.x - hp.x);
        if (off) {
          ctx.save();
          ctx.translate(ax, ay);
          ctx.rotate(a);
          ctx.fillStyle = `rgba(255,220,60,${0.7 + 0.3 * Math.sin(t * 8)})`;
          ctx.beginPath();
          ctx.moveTo(16, 0);
          ctx.lineTo(-8, -10);
          ctx.lineTo(-8, 10);
          ctx.fill();
          ctx.restore();
        }
        // a small guide arrow next to the hero pointing at the target
        ctx.save();
        ctx.translate(hp.x + Math.cos(a) * 52, hp.y - 10 + Math.sin(a) * 52);
        ctx.rotate(a);
        ctx.fillStyle = "rgba(255,220,60,0.75)";
        ctx.beginPath();
        ctx.moveTo(9, 0);
        ctx.lineTo(-5, -6);
        ctx.lineTo(-5, 6);
        ctx.fill();
        ctx.restore();
        const where = `${nx.kind === "fall" ? "valt naar beneden" : nx.side < 0 ? "links" : "rechts"} · ${nx.y > h.y + 40 ? "hoger" : nx.y < h.y - 40 ? "lager" : "zelfde hoogte"}`;
        ctx.fillStyle = "rgba(0,0,0,0.55)";
        ctx.fillRect(W / 2 - 120, H - 32, 240, 22);
        ctx.fillStyle = "#ffe066";
        ctx.font = "bold 12px Segoe UI, sans-serif";
        ctx.textAlign = "center";
        ctx.fillText(`Volgende: ${dist} m · ${where}`, W / 2, H - 16);
      }
      // warning for the next walkway close ahead
      const br = BRIDGES.find((q) => q.z > h.z && q.z - h.z < 420);
      if (br && !this.won) {
        const above = h.y > br.y0 + BRIDGE_H / 2;
        ctx.fillStyle = "#ff6060";
        ctx.font = "bold 13px Segoe UI, sans-serif";
        ctx.textAlign = "center";
        ctx.fillText(`LOOPBRUG! ${above ? "blijf erboven ↑" : "blijf eronder ↓"}`, W / 2, 62);
      }

      if (this.flash > 0) {
        ctx.fillStyle = `rgba(200,40,40,${0.3 * (this.flash / 350)})`;
        ctx.fillRect(0, 0, W, H);
      }
      ctx.fillStyle = "#ff6b6b";
      ctx.font = "16px Segoe UI, sans-serif";
      ctx.textAlign = "left";
      ctx.fillText("❤".repeat(Math.max(0, h.hearts)), 12, 24);
      ctx.fillStyle = "#e8e4dc";
      ctx.font = "bold 13px Segoe UI, sans-serif";
      ctx.textAlign = "right";
      ctx.fillText(`Gered ${this.saved}/${NEED} · gemist ${this.missed}/${MAX_MISS + 1}`, W - 12, 22);
      ctx.fillStyle = "rgba(0,0,0,0.5)";
      ctx.fillRect(W / 2 - 80, 12, 160, 6);
      ctx.fillStyle = "#5ab0ff";
      ctx.fillRect(W / 2 - 80, 12, 160 * Math.min(1, h.z / LENGTH), 6);
      if (this.won) G.drawBanner(ctx, "Je kunt vliegen... en redden!", "#6ee07a", 150);
      G.drawPopups(ctx, this.popups);
    },

    drawPerson(ctx, p, t) {
      const cam = this.cam;
      const q = project(cam, p.x, p.y, p.z);
      const fog = fogOf(q.dz);
      // the beacon: a yellow beam of light up into the sky, visible from far away
      const top = project(cam, p.x, p.y + 900, p.z);
      const bg = ctx.createLinearGradient(0, top.y, 0, q.y);
      bg.addColorStop(0, "rgba(255,220,80,0)");
      bg.addColorStop(1, `rgba(255,220,80,${0.55 * (1 - fog * 0.5)})`);
      ctx.fillStyle = bg;
      ctx.fillRect(q.x - Math.max(2, q.k * 10), top.y, Math.max(4, q.k * 20), q.y - top.y);
      // the cradle / ledge they hang from
      if (p.kind === "ledge") {
        const a = project(cam, p.x - p.side * 8, p.y - 4, p.z - 30), b = project(cam, p.x - p.side * 8, p.y + 2, p.z + 30);
        ctx.fillStyle = "#8a8a90";
        ctx.fillRect(Math.min(a.x, b.x), b.y, Math.max(3, Math.abs(b.x - a.x)), Math.max(2, a.y - b.y));
        ctx.strokeStyle = "rgba(200,200,200,0.6)";
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(q.x, q.y);
        ctx.lineTo(project(cam, p.x, p.y + 140, p.z).x, project(cam, p.x, p.y + 140, p.z).y);
        ctx.stroke();
      }
      // the person, hanging on and waving
      p.look ||= G.randomLook({ shirt: G.pick(["#d0d0d0", "#3a6ad0", "#e0a020"]), pants: "#2a2a30" });
      const s = 0.5 * q.k;
      if (s > 0.04) G.drawKid(ctx, q.x, q.y + 45 * q.k, Math.min(1.6, s), p.look, { adult: true, t, armAngle: p.falling ? -2.4 + Math.sin(t * 14) * 0.4 : -2.6 + Math.sin(t * 8) * 0.3, crying: true, noShadow: true, noBlood: true, facing: p.side ? -p.side : 1 });
      // a ring that shows where to fly through when they come close
      if (q.dz < 800) {
        ctx.strokeStyle = `rgba(255,220,60,${0.5 + 0.4 * Math.sin(t * 10)})`;
        ctx.lineWidth = Math.max(1, q.k * 4);
        ctx.beginPath();
        ctx.ellipse(q.x, q.y, RESCUE_R * q.k, RESCUE_R * q.k, 0, 0, Math.PI * 2);
        ctx.stroke();
      }
      if (q.dz < 600) G.drawBubble(ctx, q.x, q.y - 40 * q.k - 18, p.falling ? "AAAAH!" : "HELP!");
    },

    hud() {
      return `Vliegen · gered ${this.saved}/${NEED}`;
    },
  };
})();
