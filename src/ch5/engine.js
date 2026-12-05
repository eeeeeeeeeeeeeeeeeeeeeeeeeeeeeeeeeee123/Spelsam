(() => {
  // Shared top-down super-power combat for chapter 5.
  const { W, H } = G;
  const sx = (G.sx = {});
  sx.ARENA = { x: 16, y: 44, w: W - 32, h: H - 54 };
  const R = 12;
  sx.R = R;

  // ---- looks ----
  sx.heroLook = () => ({ ...G.playerKidLook(), shirt: "#1d3b80", pants: "#152a5c" });
  sx.villainLook = () => ({ ...G.playerKidLook(), shirt: "#2a1830", pants: "#140c18" });
  sx.look = (side) => (side === "schurk" ? sx.villainLook() : sx.heroLook());
  sx.capeColor = (side) => (side === "schurk" ? "#3a0a44" : "#9a1414");
  sx.blastColor = (side) => (side === "schurk" ? "#c050ff" : "#5ab0ff");

  function drawCape(ctx, x, y, s, facing, color, t, flying) {
    const flap = Math.sin(t * 9) * 4 + (flying ? 10 : 0);
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(x - facing * 2 * s, y - 58 * s);
    ctx.quadraticCurveTo(x - facing * (18 + flap) * s, y - 30 * s, x - facing * (14 + flap * 1.6) * s, y - 2 * s);
    ctx.lineTo(x - facing * (2 + flap * 0.4) * s, y - 4 * s);
    ctx.lineTo(x + facing * 6 * s, y - 56 * s);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = "rgba(0,0,0,0.25)";
    ctx.beginPath();
    ctx.moveTo(x - facing * 2 * s, y - 56 * s);
    ctx.quadraticCurveTo(x - facing * (12 + flap) * s, y - 30 * s, x - facing * (10 + flap * 1.4) * s, y - 4 * s);
    ctx.lineTo(x - facing * (2 + flap * 0.4) * s, y - 4 * s);
    ctx.closePath();
    ctx.fill();
  }

  // a costumed super person; returns the hand like G.drawKid
  sx.drawSuper = (ctx, x, y, s, side, o = {}) => {
    const facing = o.facing || 1;
    const look = o.look || sx.look(side);
    if (!o.noCape) drawCape(ctx, x, y, s, facing, o.cape || sx.capeColor(side), o.t || 0, o.flying);
    const hand = G.drawKid(ctx, x, y, s, look, { adult: true, ...o });
    if (o.pose === "down") return hand;
    const h = G.headOf(x, y, s, facing, true);
    // mask / visor
    ctx.fillStyle = side === "schurk" ? "#14080c" : "#0e1a3a";
    ctx.beginPath();
    ctx.roundRect(h.x - (facing > 0 ? 2 : 14) * h.u, h.y - 6 * h.u, 16 * h.u, 6 * h.u, 2 * h.u);
    ctx.fill();
    if (side === "schurk") {
      ctx.fillStyle = "#ff3030";
      ctx.fillRect(h.x + facing * 9 * h.u - 2 * h.u, h.y - 4.5 * h.u, 4 * h.u, 2.4 * h.u);
    }
    // chest emblem
    const ey = y - 50 * s;
    ctx.fillStyle = side === "schurk" ? "#a01818" : "#e0c040";
    ctx.beginPath();
    if (side === "schurk") {
      ctx.moveTo(x, ey - 4 * s);
      ctx.lineTo(x + 4 * s, ey + 3 * s);
      ctx.lineTo(x - 4 * s, ey + 3 * s);
    } else {
      ctx.moveTo(x - 5 * s, ey - 3 * s);
      ctx.lineTo(x + 5 * s, ey - 3 * s);
      ctx.lineTo(x, ey + 4 * s);
    }
    ctx.fill();
    return hand;
  };

  sx.drawRobot = (ctx, x, y, s, t, o = {}) => {
    const step = Math.sin(t * 8 + (o.seed || 0)) * 3 * s;
    ctx.fillStyle = "rgba(0,0,0,0.25)";
    ctx.beginPath();
    ctx.ellipse(x, y, 14 * s, 4 * s, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#3a3e46";
    ctx.lineWidth = 6 * s;
    ctx.beginPath();
    ctx.moveTo(x - 6 * s, y - 20 * s);
    ctx.lineTo(x - 6 * s + step, y);
    ctx.moveTo(x + 6 * s, y - 20 * s);
    ctx.lineTo(x + 6 * s - step, y);
    ctx.stroke();
    const g = ctx.createLinearGradient(x - 14 * s, 0, x + 14 * s, 0);
    g.addColorStop(0, o.flash ? "#fff" : "#5a606a");
    g.addColorStop(1, o.flash ? "#fff" : "#9aa2ae");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.roundRect(x - 14 * s, y - 48 * s, 28 * s, 30 * s, 4 * s);
    ctx.fill();
    ctx.fillStyle = "#2a2e36";
    ctx.beginPath();
    ctx.roundRect(x - 9 * s, y - 64 * s, 18 * s, 15 * s, 3 * s);
    ctx.fill();
    ctx.fillStyle = o.alert ? "#ff2020" : "#ff8a20";
    ctx.fillRect(x - 6 * s + (o.facing || 1) * 2 * s, y - 59 * s, 12 * s, 3 * s);
    ctx.fillStyle = "#e0b020";
    ctx.fillRect(x - 14 * s, y - 34 * s, 28 * s, 3 * s);
  };

  sx.drawWreck = (ctx, x, y, s) => {
    ctx.fillStyle = "#2a2c30";
    ctx.beginPath();
    ctx.ellipse(x, y - 4 * s, 18 * s, 7 * s, 0.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#4a4e56";
    ctx.fillRect(x - 10 * s, y - 12 * s, 12 * s, 8 * s);
    ctx.fillStyle = "rgba(40,40,40,0.5)";
    ctx.beginPath();
    ctx.arc(x + 4 * s, y - 20 * s, 6 * s, 0, Math.PI * 2);
    ctx.fill();
  };

  sx.drawDrone = (ctx, x, y, t, o = {}) => {
    ctx.fillStyle = "rgba(0,0,0,0.2)";
    ctx.beginPath();
    ctx.ellipse(x, y + 18, 10, 3, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = o.flash ? "#fff" : "#4a505a";
    ctx.beginPath();
    ctx.ellipse(x, y, 11, 6, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "rgba(200,210,220,0.5)";
    ctx.lineWidth = 2;
    for (const sd of [-1, 1]) {
      ctx.beginPath();
      ctx.ellipse(x + sd * 13, y - 5, 7, 1.5 + Math.abs(Math.sin(t * 40)) * 1.5, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.fillStyle = "#ff2020";
    ctx.fillRect(x - 1.5, y - 1.5, 3, 3);
  };

  // ---- geometry ----
  sx.inWall = (x, y, walls) => walls.some((w) => x > w.x && x < w.x + w.w && y > w.y && y < w.y + w.h);
  sx.los = (a, b, walls) => {
    const n = Math.ceil(Math.hypot(a.x - b.x, a.y - b.y) / 8);
    for (let i = 1; i < n; i++) if (sx.inWall(a.x + ((b.x - a.x) * i) / n, a.y + ((b.y - a.y) * i) / n, walls)) return false;
    return true;
  };
  // pushes o out of walls; returns the speed lost against a wall (for slam damage)
  sx.collide = (o, r, walls, arena) => {
    let hit = false;
    const a = arena;
    // two passes, so being squeezed between two walls (or a wall and the edge) settles instead of jittering
    for (let pass = 0; pass < 2; pass++) {
      for (const w of walls) {
        const cx = G.clamp(o.x, w.x, w.x + w.w), cy = G.clamp(o.y, w.y, w.y + w.h);
        const d = Math.hypot(o.x - cx, o.y - cy);
        if (d < r) {
          hit = true;
          if (d > 0) {
            o.x = cx + ((o.x - cx) / d) * r;
            o.y = cy + ((o.y - cy) / d) * r;
          } else {
            // centre inside the wall (thrown in hard): leave by the shortest way that stays in the arena
            const outs = [
              { x: w.x - r, y: o.y, d: o.x - w.x },
              { x: w.x + w.w + r, y: o.y, d: w.x + w.w - o.x },
              { x: o.x, y: w.y - r, d: o.y - w.y },
              { x: o.x, y: w.y + w.h + r, d: w.y + w.h - o.y },
            ].filter((q) => q.x >= a.x + r && q.x <= a.x + a.w - r && q.y >= a.y + r && q.y <= a.y + a.h - r);
            const best = outs.sort((m, n) => m.d - n.d)[0];
            if (best) {
              o.x = best.x;
              o.y = best.y;
            }
          }
        }
      }
      o.x = G.clamp(o.x, a.x + r, a.x + a.w - r);
      o.y = G.clamp(o.y, a.y + r, a.y + a.h - r);
    }
    if (o.x < a.x + r || o.x > a.x + a.w - r || o.y < a.y + r || o.y > a.y + a.h - r) hit = true;
    o.x = G.clamp(o.x, a.x + r, a.x + a.w - r);
    o.y = G.clamp(o.y, a.y + r, a.y + a.h - r);
    return hit;
  };

  // ---- player ----
  sx.newPlayer = (x, y, side, o = {}) => ({
    x, y, side,
    hp: o.hp ?? 6, maxHp: o.hp ?? 6,
    energy: 100, invuln: 0, facing: 1, moving: false,
    punchT: 0, punchAnim: 0, blastT: 0,
    laser: !!o.laser, fire: !!o.fire, beam: null,
    speed: o.speed ?? 165,
    stamina: 100,
    kx: 0, ky: 0,
  });

  sx.setup = (L, o = {}) => {
    L.arena = o.arena || sx.ARENA;
    L.walls = o.walls || [];
    L.enemies = [];
    L.corpses = [];
    L.shots = [];
    L.blasts = [];
    L.booms = [];
    L.popups = [];
    L.flash = 0;
    L.aim = { x: W / 2, y: H / 2 };
    L.over = false;
    L.won = 0;
    // every chapter 5 fight can block: B or the right mouse button raises an energy shield all around you
    L.canBlock = o.canBlock ?? true;
    L.blockAll = o.blockAll ?? true;
  };
  sx.BLOCK_HINT = "<br><strong>B</strong> of <strong>rechtermuisknop</strong> ingedrukt = <strong>blokkeren</strong> met een energieschild (kost kracht, je loopt trager).";

  sx.popup = (L, text, x, y, color = "#fff") => L.popups.push({ text, x, y, color, life: 1100 });

  sx.blocking = (L) => !!(L.canBlock && G.held.block && L.p.stamina > 0 && !L.over && !L.won);
  sx.hurtPlayer = (L, dmg = 1, text, from) => {
    const p = L.p;
    if (p.invuln > 0 || L.over || L.won) return;
    if (sx.blocking(L) && (L.blockAll || (from && (from.x - p.x) * p.facing > -12))) {
      p.stamina = Math.max(0, p.stamina - (L.blockAll ? 16 : 22) * dmg);
      p.invuln = 250;
      G.fx.sparks(from ? p.x + Math.sign(from.x - p.x || 1) * 16 : p.x, p.y - 28, 6, "#fff0c0");
      sx.popup(L, p.stamina > 0 ? "Geblokt!" : "Schild kapot!", p.x, p.y - 50, "#9fd3ff");
      if (from) {
        const d = Math.hypot(p.x - from.x, p.y - from.y) || 1;
        p.kx += ((p.x - from.x) / d) * 90;
        p.ky += ((p.y - from.y) / d) * 90;
      }
      return;
    }
    p.hp -= dmg;
    p.invuln = 800;
    L.flash = 300;
    G.fx.shake(5, 220);
    G.fx.bleed(p.x, p.y, 22, { n: 10 });
    if (from) {
      const d = Math.hypot(p.x - from.x, p.y - from.y) || 1;
      p.kx += ((p.x - from.x) / d) * 180;
      p.ky += ((p.y - from.y) / d) * 180;
    }
    sx.popup(L, text || `-${dmg} ❤`, p.x, p.y - 44, "#ff6b6b");
    if (p.hp <= 0) {
      L.over = true;
      L.api.fail(L.failMsg || "Je bent verslagen.");
    }
  };

  sx.damageEnemy = (L, e, dmg, kx = 0, ky = 0) => {
    if (e.dead) return;
    e.hp -= dmg;
    e.flash = 110;
    e.kx += kx;
    e.ky += ky;
    if (e.robot) G.fx.sparks(e.x, e.y - 30 * (e.s || 0.5), 8);
    if (e.bleeds) G.fx.bleed(e.x, e.y, 16, { n: 12, scale: 1.1 });
    if (e.hp <= 0) {
      e.dead = true;
      if (e.robot) {
        G.fx.sparks(e.x, e.y - 20, 22, "#ffb040");
        L.booms.push({ x: e.x, y: e.y - 16, r: 28, life: 420 });
        G.fx.shake(3, 160);
      } else if (e.human) {
        G.fx.bleed(e.x, e.y, 30, { n: 26, scale: 1.4 });
      }
      if (!e.vanish) L.corpses.push(e);
      if (L.corpses.length > 40) L.corpses.shift();
      L.onEnemyDown?.(e);
    }
  };

  sx.punch = (L) => {
    const p = L.p;
    if (L.over || L.won || p.punchT > 0) return;
    p.punchT = 330;
    p.punchAnim = 160;
    // the punch turns toward the nearest opponent in reach (otherwise toward the mouse)
    let a = Math.atan2(L.aim.y - p.y, L.aim.x - p.x);
    let near = null, nd = 1e9;
    for (const e of L.enemies) {
      if (e.dead || e.ally) continue;
      const d = Math.hypot(e.x - p.x, e.y - p.y);
      if (d < (e.r || R) + (L.meleeRange || 34) + 45 && d < nd) {
        nd = d;
        near = e;
      }
    }
    if (near) {
      a = Math.atan2(near.y - p.y, near.x - p.x);
      p.facing = near.x >= p.x ? 1 : -1;
    }
    p.punchAng = a;
    let hit = false;
    for (const e of L.enemies) {
      if (e.dead) continue;
      const d = Math.hypot(e.x - p.x, e.y - p.y);
      const da = Math.abs(Math.atan2(Math.sin(Math.atan2(e.y - p.y, e.x - p.x) - a), Math.cos(Math.atan2(e.y - p.y, e.x - p.x) - a)));
      if (d < (e.r || R) + (L.meleeRange || 34) && (da < (L.meleeArc || 1.0) || d < 20)) {
        sx.damageEnemy(L, e, L.punchDmg || 3, Math.cos(a) * 340, Math.sin(a) * 340);
        hit = true;
      }
    }
    L.onPunch?.(a);
    if (hit) G.fx.shake(3, 120);
  };

  sx.blast = (L) => {
    const p = L.p;
    if (L.over || L.won || p.blastT > 0 || p.laser) return;
    if (L.missile) {
      const m = L.missile;
      if (p.energy < m.cost) return;
      p.energy -= m.cost;
      p.blastT = m.cd;
      const ox = p.x, oy = p.y - 30;
      const a = Math.atan2(L.aim.y - oy, L.aim.x - ox);
      L.blasts.push({ x: ox + Math.cos(a) * 14, y: oy + Math.sin(a) * 14, vx: Math.cos(a) * m.speed, vy: Math.sin(a) * m.speed, dmg: m.dmg, kind: m.kind, life: m.life || 900, rot: 0 });
      return;
    }
    const cost = p.fire ? 14 : 12;
    if (p.energy < cost) return;
    p.energy -= cost;
    p.blastT = p.fire ? 260 : 210;
    const ox = p.x, oy = p.y - 30;
    const a = Math.atan2(L.aim.y - oy, L.aim.x - ox);
    L.blasts.push({ x: ox + Math.cos(a) * 14, y: oy + Math.sin(a) * 14, vx: Math.cos(a) * 520, vy: Math.sin(a) * 520, dmg: p.blastDmg || (p.fire ? 3 : 2), fire: p.fire, life: 900 });
  };

  sx.inputs = (L) => ({
    onAction() {
      sx.punch(L);
    },
    onPointer(x, y) {
      L.aim = { x, y };
      sx.blast(L);
    },
    onPointerMove(x, y) {
      L.aim = { x, y };
    },
  });

  sx.updatePlayer = (L, dt, o = {}) => {
    const s = dt / 1000;
    L.clock = (L.clock || 0) + dt;
    const p = L.p;
    p.invuln = Math.max(0, p.invuln - dt);
    p.punchT = Math.max(0, p.punchT - dt);
    p.punchAnim = Math.max(0, p.punchAnim - dt);
    p.blastT = Math.max(0, p.blastT - dt);
    p.energy = Math.min(100, p.energy + (p.beam ? 0 : 20) * s);
    L.flash = Math.max(0, L.flash - dt);
    const mx = (G.held.right ? 1 : 0) - (G.held.left ? 1 : 0);
    const my = (G.held.down ? 1 : 0) - (G.held.up ? 1 : 0);
    p.moving = !!(mx || my);
    const blocking = sx.blocking(L);
    p.stamina = Math.min(100, Math.max(0, (p.stamina ?? 100) + (blocking ? -6 : 22) * s));
    const sp = p.speed * (o.speedMul || 1) * (blocking ? 0.5 : 1);
    if (p.moving) {
      const len = Math.hypot(mx, my);
      p.x += (mx / len) * sp * s;
      p.y += (my / len) * sp * s;
    }
    p.x += p.kx * s;
    p.y += p.ky * s;
    p.kx *= 1 - Math.min(1, 6 * s);
    p.ky *= 1 - Math.min(1, 6 * s);
    if (!o.noCollide) sx.collide(p, R, o.flying ? [] : L.walls, L.arena);
    if (p.punchAnim > 0 && p.punchAng !== undefined) p.facing = Math.cos(p.punchAng) >= 0 ? 1 : -1;
    else p.facing = L.aim.x >= p.x ? 1 : -1;
    if (G.mouseDown && !L.won && !L.over && !L.noShoot) {
      if (p.laser) sx.updateBeam(L, dt);
      else sx.blast(L);
    } else p.beam = null;
  };

  // laser eyes: a continuous beam while the mouse is held
  sx.updateBeam = (L, dt) => {
    const p = L.p;
    if (p.energy <= 1) {
      p.beam = null;
      return;
    }
    p.energy = Math.max(0, p.energy - 22 * (dt / 1000));
    const h = G.headOf(p.x, p.y + 12, 0.5, p.facing, true);
    const ox = h.x + p.facing * 4, oy = h.y - 2;
    const a = Math.atan2(L.aim.y - oy, L.aim.x - ox);
    let len = 280, target = null;
    for (let d = 10; d <= 280; d += 6) {
      const x = ox + Math.cos(a) * d, y = oy + Math.sin(a) * d;
      if (sx.inWall(x, y, L.walls)) {
        len = d;
        break;
      }
      const e = L.enemies.find((q) => !q.dead && Math.hypot(q.x - x, q.y - (q.flyer ? 0 : 22) - y) < (q.r || R) + 2);
      if (e) {
        len = d;
        target = e;
        break;
      }
      const extra = L.beamTargets?.(x, y);
      if (extra) {
        len = d;
        extra.hit(dt);
        break;
      }
    }
    p.beam = { ox, oy, x: ox + Math.cos(a) * len, y: oy + Math.sin(a) * len };
    if (target) {
      target.beamAcc = (target.beamAcc || 0) + dt;
      if (target.beamAcc > 110) {
        target.beamAcc = 0;
        sx.damageEnemy(L, target, 1, Math.cos(a) * 40, Math.sin(a) * 40);
      }
    }
  };

  // ---- path finding: a distance field towards the player, around walls ----
  const FC = 12;
  const FGW = Math.ceil(W / FC), FGH = Math.ceil(H / FC);
  sx.flowField = (L) => {
    if (!L._open || L._openWalls !== L.walls) {
      L._openWalls = L.walls;
      L._open = new Uint8Array(FGW * FGH);
      const a = L.arena;
      for (let gy = 0; gy < FGH; gy++)
        for (let gx = 0; gx < FGW; gx++) {
          const x = gx * FC + FC / 2, y = gy * FC + FC / 2;
          let ok = x > a.x + 6 && x < a.x + a.w - 6 && y > a.y + 6 && y < a.y + a.h - 6;
          if (ok) for (const w of L.walls) if (x > w.x - 9 && x < w.x + w.w + 9 && y > w.y - 9 && y < w.y + w.h + 9) ok = false;
          L._open[gy * FGW + gx] = ok ? 1 : 0;
        }
    }
    const dist = new Int16Array(FGW * FGH).fill(-1);
    const p = L.p;
    const sxc = G.clamp(Math.floor(p.x / FC), 0, FGW - 1), syc = G.clamp(Math.floor(p.y / FC), 0, FGH - 1);
    const q = [syc * FGW + sxc];
    dist[q[0]] = 0;
    for (let i = 0; i < q.length; i++) {
      const c = q[i], cx = c % FGW, cy = (c - cx) / FGW;
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const nx = cx + dx, ny = cy + dy;
        if (nx < 0 || ny < 0 || nx >= FGW || ny >= FGH) continue;
        const n = ny * FGW + nx;
        if (dist[n] >= 0 || !L._open[n]) continue;
        dist[n] = dist[c] + 1;
        q.push(n);
      }
    }
    L._flow = dist;
  };
  // direction to walk for an enemy at e that cannot see the player
  sx.flowDir = (L, e) => {
    const f = L._flow;
    if (!f) return null;
    const gx = Math.floor(e.x / FC), gy = Math.floor(e.y / FC);
    let best = f[gy * FGW + gx];
    if (best < 0) best = 1e9;
    let tx = null, ty = null;
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]]) {
      const nx = gx + dx, ny = gy + dy;
      if (nx < 0 || ny < 0 || nx >= FGW || ny >= FGH) continue;
      if (dx && dy && (!L._open[gy * FGW + nx] || !L._open[ny * FGW + gx])) continue;
      const v = f[ny * FGW + nx];
      if (v >= 0 && v < best) {
        best = v;
        tx = nx * FC + FC / 2;
        ty = ny * FC + FC / 2;
      }
    }
    if (tx === null) return null;
    const d = Math.hypot(tx - e.x, ty - e.y) || 1;
    return { x: (tx - e.x) / d, y: (ty - e.y) / d };
  };

  // ---- enemies ----
  const TYPES = {
    guard: { hp: 3, speed: 70, human: true, range: 170, fire: 1500, shot: 320, look: { shirt: "#3a4048", pants: "#22262c" } },
    thug: { hp: 4, speed: 75, human: true, range: 160, fire: 1400, shot: 330, look: { shirt: "#3a2a22", pants: "#1e1e22" } },
    merc: { hp: 6, speed: 80, human: true, range: 190, fire: 2000, burst: 3, shot: 360, look: { shirt: "#3e4430", pants: "#2a2e22" } },
    robot: { hp: 8, speed: 55, robot: true, range: 140, fire: 2300, shot: 300, melee: true, r: 14 },
    drone: { hp: 3, speed: 110, robot: true, flyer: true, range: 130, fire: 1700, shot: 280, r: 11 },
    brute: { hp: 14, speed: 70, human: true, charger: true, r: 14, look: { shirt: "#d06a10", pants: "#a05008" } },
    pyro: { hp: 8, speed: 65, human: true, range: 170, fire: 1900, shot: 240, fireball: true, look: { shirt: "#d06a10", pants: "#a05008" } },
    clone: { hp: 5, speed: 120, human: true, ally: true, range: 120, fire: 900, shot: 380 },
    // handled by the level or by sx.updateRival
    rival: { hp: 34, human: true, custom: true, r: 13 },
    custom: { hp: 10, custom: true, r: 20 },
  };
  sx.TYPES = TYPES;

  sx.spawn = (L, type, x, y, extra = {}) => {
    const T = TYPES[type];
    const e = {
      type, x, y, hp: T.hp, maxHp: T.hp, speed: T.speed, human: !!T.human, robot: !!T.robot, flyer: !!T.flyer, ally: !!T.ally,
      r: T.r || R, fireT: 800 + Math.random() * (T.fire || 1000), flash: 0, kx: 0, ky: 0, facing: -1, seed: Math.random() * 9,
      state: "move", timer: 0, orbit: Math.random() * 6,
      look: T.look ? { ...G.randomLook(), ...T.look, hair: G.pick(["kort", "kort", "stekels", "krullen"]) } : null,
      ...extra,
    };
    L.enemies.push(e);
    return e;
  };

  sx.updateEnemies = (L, dt) => {
    const s = dt / 1000;
    const p = L.p;
    if (L.walls.length) {
      L._flowT = (L._flowT || 0) - dt;
      if (L._flowT <= 0) {
        L._flowT = 300;
        sx.flowField(L);
      }
    }
    for (const e of L.enemies) {
      if (e.dead) continue;
      const T = TYPES[e.type];
      e.flash = Math.max(0, e.flash - dt);
      if (T.custom) {
        if (e.type === "rival") sx.updateRival(L, e, dt);
        else e.update?.(L, e, dt);
        continue;
      }
      // allies (clones) target the nearest enemy instead of you
      let tgt = p;
      if (e.ally) {
        tgt = null;
        let bd = 1e9;
        for (const q of L.enemies) {
          if (q.dead || q.ally) continue;
          const d = Math.hypot(q.x - e.x, q.y - e.y);
          if (d < bd) {
            bd = d;
            tgt = q;
          }
        }
        if (!tgt) tgt = { x: p.x + 40, y: p.y };
      } else if (L.decoys) {
        // enemies may go for a clone that is closer than you
        let bd = Math.hypot(p.x - e.x, p.y - e.y);
        for (const q of L.enemies) {
          if (q.dead || !q.ally) continue;
          const d = Math.hypot(q.x - e.x, q.y - e.y);
          if (d < bd) {
            bd = d;
            tgt = q;
          }
        }
      }
      const dx = tgt.x - e.x, dy = tgt.y - e.y;
      const d = Math.hypot(dx, dy) || 1;
      const see = e.flyer || e.static || sx.los(e, tgt, L.walls);
      e.facing = dx >= 0 ? 1 : -1;
      let vx = 0, vy = 0;
      if (T.charger) {
        e.timer -= dt;
        if (e.state === "move") {
          const fd = !see && tgt === p && L.walls.length ? sx.flowDir(L, e) : null;
          vx = fd ? fd.x : dx / d;
          vy = fd ? fd.y : dy / d;
          if (d < 190 && see && e.timer <= 0) {
            e.state = "wind";
            e.timer = 550;
            e.cdx = dx / d;
            e.cdy = dy / d;
          }
        } else if (e.state === "wind") {
          if (e.timer <= 0) {
            e.state = "charge";
            e.timer = 520;
          }
        } else if (e.state === "charge") {
          e.x += e.cdx * 380 * s;
          e.y += e.cdy * 380 * s;
          if (!e.ally && Math.hypot(p.x - e.x, p.y - e.y) < e.r + R) sx.hurtPlayer(L, 2, "-2 ❤ BOEM!", e);
          if (e.timer <= 0) {
            e.state = "move";
            e.timer = 1400;
          }
        }
      } else if (e.flyer) {
        e.orbit += s * 1.2;
        const ox = tgt.x + Math.cos(e.orbit) * (T.range || 130), oy = tgt.y - 30 + Math.sin(e.orbit) * (T.range || 130) * 0.6;
        e.x += (ox - e.x) * Math.min(1, s * 1.6);
        e.y += (oy - e.y) * Math.min(1, s * 1.6);
      } else {
        const want = T.range || 150;
        const fd = !see && tgt === p && L.walls.length ? sx.flowDir(L, e) : null;
        if (fd) {
          vx = fd.x;
          vy = fd.y;
        } else if (d > want + 30 || !see) {
          vx = dx / d;
          vy = dy / d;
        } else if (d < want - 50) {
          vx = -dx / d * 0.7;
          vy = -dy / d * 0.7;
        } else {
          // strafe
          vx = (-dy / d) * Math.sin(e.seed + L.clock / 900) * 0.6;
          vy = (dx / d) * Math.sin(e.seed + L.clock / 900) * 0.6;
        }
        if (T.melee) {
          const reach = T.reach || 40;
          if (e.mw > 0) {
            // visible wind-up, then the blow lands if you are still close
            e.mw -= dt;
            if (e.mw <= 0) {
              e.meleeT = T.meleeCd || 900;
              e.swingAnim = 180;
              if (d < reach + 16) {
                if (tgt === p) sx.hurtPlayer(L, T.dmg || 1, undefined, e);
                else if (tgt.hp !== undefined) sx.damageEnemy(L, tgt, 2);
              }
            }
          } else if (d < reach) {
            e.meleeT = (e.meleeT || 0) - dt;
            if (e.meleeT <= 0) {
              if (T.windup) e.mw = T.windup;
              else {
                e.meleeT = 900;
                if (tgt === p) sx.hurtPlayer(L, T.dmg || 1, "-1 ❤", e);
                else if (tgt.hp !== undefined) sx.damageEnemy(L, tgt, 2);
              }
            }
          }
        }
        e.swingAnim = Math.max(0, (e.swingAnim || 0) - dt);
      }
      if (e.static) {
        vx = vy = 0;
        e.kx = e.ky = 0;
      }
      if (vx || vy) {
        const ox = e.x, oy = e.y;
        e.x += vx * e.speed * s;
        e.y += vy * e.speed * s;
        if (!e.flyer) {
          sx.collide(e, e.r, L.walls, L.arena);
          // stuck: slide along the wall
          if (Math.hypot(e.x - ox, e.y - oy) < e.speed * s * 0.3) {
            e.x += (-vy || 0.7) * e.speed * s;
            e.y += vx * e.speed * s;
            sx.collide(e, e.r, L.walls, L.arena);
          }
        }
      }
      // knockback, slamming into walls hurts
      if (Math.abs(e.kx) + Math.abs(e.ky) > 5) {
        e.x += e.kx * s;
        e.y += e.ky * s;
        const v = Math.hypot(e.kx, e.ky);
        e.kx *= 1 - Math.min(1, 5 * s);
        e.ky *= 1 - Math.min(1, 5 * s);
        if (!e.flyer && sx.collide(e, e.r, L.walls, L.arena) && v > 220) {
          e.kx = e.ky = 0;
          sx.damageEnemy(L, e, 2);
          sx.popup(L, "KRAK!", e.x, e.y - 50, "#ffb040");
        }
      }
      // shooting
      if (T.fire && !T.charger && see && d < (T.range || 150) + 120) {
        e.fireT -= dt;
        if (e.fireT <= 0) {
          e.fireT = T.fire * (0.8 + Math.random() * 0.4) * (L.fireMul || 1);
          const n = T.burst || 1;
          for (let i = 0; i < n; i++) {
            const a = Math.atan2(tgt.y - e.y, tgt.x - e.x) + (Math.random() - 0.5) * 0.12 + (i - (n - 1) / 2) * 0.08;
            const oy = e.flyer ? e.y : e.y - 26;
            L.shots.push({ x: e.x + Math.cos(a) * 14, y: oy, vx: Math.cos(a) * T.shot, vy: Math.sin(a) * T.shot, ally: e.ally, fireball: T.fireball, laser: e.robot, kind: T.shotKind, noWall: !!e.static, life: 2000 });
          }
        }
      }
    }
    L.enemies = L.enemies.filter((e) => !e.dead);
  };

  sx.updateProjectiles = (L, dt) => {
    const s = dt / 1000;
    const p = L.p;
    for (const sh of L.shots) {
      sh.x += sh.vx * s;
      sh.y += sh.vy * s;
      sh.life -= dt;
      if (sh.life <= 0 || (!sh.noWall && sx.inWall(sh.x, sh.y, L.walls)) || sh.x < 0 || sh.x > W || sh.y < 30 || sh.y > H) {
        sh.done = true;
        if (sh.fireball) L.booms.push({ x: sh.x, y: sh.y, r: 18, life: 300 });
        continue;
      }
      if (sh.ally) {
        for (const e of L.enemies) {
          if (e.dead || e.ally || Math.hypot(e.x - sh.x, e.y - (e.flyer ? 0 : 22) - sh.y) > e.r + 3) continue;
          sh.done = true;
          sx.damageEnemy(L, e, 1, sh.vx * 0.15, sh.vy * 0.15);
          break;
        }
        continue;
      }
      if (Math.hypot(p.x - sh.x, p.y - 22 - sh.y) < R + 3) {
        sh.done = true;
        sx.hurtPlayer(L, 1, undefined, { x: sh.x - sh.vx, y: sh.y - sh.vy });
        continue;
      }
      for (const e of L.enemies) {
        if (e.dead || !e.ally || Math.hypot(e.x - sh.x, e.y - 22 - sh.y) > e.r + 3) continue;
        sh.done = true;
        sx.damageEnemy(L, e, 1);
        break;
      }
      if (!sh.done && L.shotHits?.(sh)) sh.done = true;
    }
    L.shots = L.shots.filter((sh) => !sh.done);
    for (const b of L.blasts) {
      b.x += b.vx * s;
      b.y += b.vy * s;
      b.life -= dt;
      if (b.life <= 0 || sx.inWall(b.x, b.y, L.walls) || b.x < 0 || b.x > W || b.y < 30 || b.y > H) {
        b.done = true;
        if (b.fire) sx.explode(L, b.x, b.y, 34, 1);
        continue;
      }
      for (const e of L.enemies) {
        if (e.dead || e.ally || Math.hypot(e.x - b.x, e.y - (e.flyer ? 0 : 22) - b.y) > e.r + 4) continue;
        b.done = true;
        sx.damageEnemy(L, e, b.dmg, b.vx * 0.35, b.vy * 0.35);
        if (b.fire) sx.explode(L, b.x, b.y, 34, 1);
        break;
      }
      if (!b.done && L.blastHits?.(b)) b.done = true;
    }
    L.blasts = L.blasts.filter((b) => !b.done);
    for (const bm of L.booms) bm.life -= dt;
    L.booms = L.booms.filter((bm) => bm.life > 0);
    L.popups = G.updatePopups(L.popups, dt);
  };

  sx.explode = (L, x, y, r, dmg) => {
    L.booms.push({ x, y, r, life: 380 });
    for (const e of L.enemies) if (!e.dead && !e.ally && Math.hypot(e.x - x, e.y - 20 - y) < r + e.r) sx.damageEnemy(L, e, dmg, (e.x - x) * 4, (e.y - y) * 4);
  };

  // ---- drawing ----
  sx.drawEnemy = (ctx, e, t, L) => {
    if (e.draw) return e.draw(ctx, e, t, L);
    if (e.robot && e.flyer) return sx.drawDrone(ctx, e.x, e.y, t, { flash: e.flash > 0 });
    if (e.robot) return sx.drawRobot(ctx, e.x, e.y, 0.55, t, { flash: e.flash > 0, facing: e.facing, seed: e.seed, alert: true });
    if (e.ally) return sx.drawSuper(ctx, e.x, e.y, 0.46, L.p.side, { t, facing: e.facing, flash: e.flash > 0, pose: "walk", armAngle: 0 });
    const ang = Math.atan2(L.p.y - e.y, L.p.x - e.x);
    const charging = e.state === "wind" || e.state === "charge";
    const hand = G.drawKid(ctx, e.x, e.y, 0.48, e.look, { adult: true, t, facing: e.facing, pose: "walk", flash: e.flash > 0, angry: true, armAngle: charging ? -1 : G.clamp(e.facing === 1 ? ang : Math.PI - ang, -1.3, 1) });
    if (TYPES[e.type].fire && !TYPES[e.type].fireball) {
      if (e.type === "merc") G.drawRifle(ctx, hand, ang, e.facing, 0.5, false);
      else G.drawPistol(ctx, hand.x, hand.y, ang, 0.6, "#2a2c30");
    }
    if (TYPES[e.type].fireball) {
      ctx.fillStyle = `rgba(255,${120 + Math.random() * 80},30,0.8)`;
      ctx.beginPath();
      ctx.arc(hand.x, hand.y, 4 + Math.random() * 2, 0, Math.PI * 2);
      ctx.fill();
    }
    if (e.state === "wind") {
      ctx.fillStyle = "#ff4040";
      ctx.font = "bold 18px Segoe UI, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText("!", e.x, e.y - 52);
    }
  };

  // thrown weapons and arrows
  sx.drawProjectile = (ctx, b, clock) => {
    const a = Math.atan2(b.vy, b.vx);
    ctx.save();
    ctx.translate(b.x, b.y);
    if (b.kind === "arrow") {
      ctx.rotate(a);
      ctx.strokeStyle = "#8a6a3a";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-14, 0);
      ctx.lineTo(6, 0);
      ctx.stroke();
      ctx.fillStyle = "#c8ccd4";
      ctx.beginPath();
      ctx.moveTo(6, -3);
      ctx.lineTo(11, 0);
      ctx.lineTo(6, 3);
      ctx.fill();
      ctx.fillStyle = "#e8e4dc";
      ctx.fillRect(-15, -3, 4, 6);
    } else if (b.kind === "axe") {
      ctx.rotate(clock / 50);
      ctx.fillStyle = "#6a4a2a";
      ctx.fillRect(-9, -1.5, 18, 3);
      ctx.fillStyle = "#b0b6c0";
      ctx.beginPath();
      ctx.moveTo(4, -1);
      ctx.quadraticCurveTo(8, -9, 12, -8);
      ctx.lineTo(12, 6);
      ctx.quadraticCurveTo(8, 6, 5, 1);
      ctx.fill();
    } else if (b.kind === "shuriken") {
      ctx.rotate(clock / 30);
      ctx.fillStyle = "#c8ccd4";
      ctx.beginPath();
      for (let i = 0; i < 8; i++) {
        const r = i % 2 ? 2 : 7;
        const aa = (i / 8) * Math.PI * 2;
        ctx.lineTo(Math.cos(aa) * r, Math.sin(aa) * r);
      }
      ctx.fill();
    } else if (b.kind === "spear") {
      ctx.rotate(a);
      ctx.fillStyle = "#6a4a2a";
      ctx.fillRect(-22, -1.5, 30, 3);
      ctx.fillStyle = "#c8ccd4";
      ctx.beginPath();
      ctx.moveTo(8, -4);
      ctx.lineTo(16, 0);
      ctx.lineTo(8, 4);
      ctx.fill();
    } else if (b.kind === "fire") {
      ctx.fillStyle = `rgba(255,${140 + Math.random() * 80},40,0.9)`;
      ctx.beginPath();
      ctx.arc(0, 0, 7, 0, Math.PI * 2);
      ctx.fill();
    } else if (b.kind === "ice") {
      ctx.rotate(a);
      ctx.fillStyle = "#c8e8ff";
      ctx.beginPath();
      ctx.moveTo(-8, -4);
      ctx.lineTo(10, 0);
      ctx.lineTo(-8, 4);
      ctx.fill();
    }
    ctx.restore();
  };

  sx.drawCorpse = (ctx, e, t) => {
    if (e.drawDead) return e.drawDead(ctx, e, t);
    if (e.robot) return sx.drawWreck(ctx, e.x, e.y, 0.7);
    if (e.ally) return sx.drawSuper(ctx, e.x, e.y, 0.46, G.side, { t, facing: e.facing, pose: "down", noCape: true });
    G.drawKid(ctx, e.x, e.y, 0.48, e.look, { adult: true, t, facing: e.facing, pose: "down", dizzy: true });
  };

  sx.drawPlayer = (ctx, L, t, o = {}) => {
    const p = L.p;
    const punching = p.punchAnim > 0;
    const ang = punching && p.punchAng !== undefined ? p.punchAng : Math.atan2(L.aim.y - (p.y - 30), L.aim.x - p.x);
    ctx.globalAlpha = p.invuln > 0 && Math.floor(t * 12) % 2 ? 0.55 : 1;
    const arm = punching ? G.clamp(p.facing === 1 ? ang : Math.PI - ang, -1.4, 1.2) : o.armAngle ?? (G.mouseDown ? G.clamp(p.facing === 1 ? ang : Math.PI - ang, -1.4, 1.2) : undefined);
    const hand = sx.drawSuper(ctx, p.x, p.y + 12, o.s || 0.5, p.side, { t, facing: p.facing, pose: p.moving ? "walk" : "stand", armAngle: arm, flying: o.flying });
    ctx.globalAlpha = 1;
    if (punching) {
      ctx.strokeStyle = "rgba(255,255,255,0.6)";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(p.x, p.y - 20, 34, ang - 0.7, ang + 0.7);
      ctx.stroke();
    }
    if (sx.blocking(L)) {
      // energy shield
      const col = p.side === "schurk" ? "192,80,255" : "110,190,255";
      const k = 0.7 + 0.3 * Math.sin(t * 12);
      const g = ctx.createRadialGradient(p.x, p.y - 18, 8, p.x, p.y - 18, 30);
      g.addColorStop(0, `rgba(${col},0)`);
      g.addColorStop(0.75, `rgba(${col},${0.12 * k})`);
      g.addColorStop(1, `rgba(${col},${0.45 * k})`);
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.ellipse(p.x, p.y - 18, 26, 32, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = `rgba(${col},${0.8 * k})`;
      ctx.lineWidth = 1.5;
      ctx.stroke();
    }
    if (p.beam) {
      const col = p.side === "schurk" ? "255,60,60" : "255,80,40";
      ctx.strokeStyle = `rgba(${col},0.45)`;
      ctx.lineWidth = 8;
      ctx.beginPath();
      ctx.moveTo(p.beam.ox, p.beam.oy);
      ctx.lineTo(p.beam.x, p.beam.y);
      ctx.stroke();
      ctx.strokeStyle = "rgba(255,240,200,0.95)";
      ctx.lineWidth = 2.5;
      ctx.stroke();
      ctx.fillStyle = "rgba(255,200,120,0.8)";
      ctx.beginPath();
      ctx.arc(p.beam.x, p.beam.y, 5 + Math.random() * 3, 0, Math.PI * 2);
      ctx.fill();
    } else if (G.mouseDown || p.blastT > 100) {
      ctx.fillStyle = sx.blastColor(p.side);
      ctx.globalAlpha = 0.6;
      ctx.beginPath();
      ctx.arc(hand.x, hand.y, 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1;
    }
    return hand;
  };

  sx.renderCombat = (ctx, L, t, o = {}) => {
    G.fx.drawDecals(ctx);
    for (const c of L.corpses) sx.drawCorpse(ctx, c, t);
    const list = [...L.enemies.filter((e) => !e.flyer)];
    list.sort((a, b) => a.y - b.y);
    let drewPlayer = false;
    for (const e of list) {
      if (!drewPlayer && e.y > L.p.y && !o.noPlayer) {
        (L.drawPlayerFn || sx.drawPlayer)(ctx, L, t, o);
        drewPlayer = true;
      }
      sx.drawEnemy(ctx, e, t, L);
    }
    if (!drewPlayer && !o.noPlayer) (L.drawPlayerFn || sx.drawPlayer)(ctx, L, t, o);
    for (const e of L.enemies) if (e.flyer) sx.drawEnemy(ctx, e, t, L);
    for (const e of L.enemies) {
      if (e.hp >= e.maxHp || e.ally) continue;
      ctx.fillStyle = "rgba(0,0,0,0.55)";
      ctx.fillRect(e.x - 14, e.y - (e.flyer ? 20 : 60), 28, 3);
      ctx.fillStyle = e.robot ? "#e0b020" : "#d03030";
      ctx.fillRect(e.x - 14, e.y - (e.flyer ? 20 : 60), 28 * Math.max(0, e.hp / e.maxHp), 3);
    }
    for (const sh of L.shots) {
      if (sh.kind) {
        sx.drawProjectile(ctx, sh, L.clock || 0);
        continue;
      }
      if (sh.fireball) {
        ctx.fillStyle = `rgba(255,${130 + Math.random() * 80},30,0.95)`;
        ctx.beginPath();
        ctx.arc(sh.x, sh.y, 5, 0, Math.PI * 2);
        ctx.fill();
      } else if (sh.color) {
        ctx.fillStyle = sh.color;
        ctx.globalAlpha = 0.35;
        ctx.beginPath();
        ctx.arc(sh.x - sh.vx * 0.015, sh.y - sh.vy * 0.015, 8, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = 1;
        ctx.beginPath();
        ctx.arc(sh.x, sh.y, 4.5, 0, Math.PI * 2);
        ctx.fill();
      } else if (sh.laser) {
        ctx.strokeStyle = "#ff3030";
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.moveTo(sh.x, sh.y);
        ctx.lineTo(sh.x - sh.vx * 0.03, sh.y - sh.vy * 0.03);
        ctx.stroke();
      } else {
        ctx.strokeStyle = sh.ally ? sx.blastColor(G.side) : "#ffe080";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(sh.x, sh.y);
        ctx.lineTo(sh.x - sh.vx * 0.025, sh.y - sh.vy * 0.025);
        ctx.stroke();
      }
    }
    for (const b of L.blasts) {
      if (b.kind) {
        sx.drawProjectile(ctx, b, L.clock || 0);
        continue;
      }
      const col = b.fire ? "#ff7020" : sx.blastColor(L.p.side);
      ctx.fillStyle = col;
      ctx.globalAlpha = 0.35;
      ctx.beginPath();
      ctx.arc(b.x - b.vx * 0.015, b.y - b.vy * 0.015, 8, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1;
      ctx.beginPath();
      ctx.arc(b.x, b.y, 4.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#fff";
      ctx.beginPath();
      ctx.arc(b.x, b.y, 2, 0, Math.PI * 2);
      ctx.fill();
    }
    for (const bm of L.booms) {
      const k = bm.life / 420;
      ctx.fillStyle = `rgba(255,${120 + k * 100},40,${0.75 * k})`;
      ctx.beginPath();
      ctx.arc(bm.x, bm.y, bm.r * (1.3 - k * 0.5), 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = `rgba(60,55,50,${0.4 * k})`;
      ctx.beginPath();
      ctx.arc(bm.x, bm.y - 10 * (1 - k), bm.r * (1.5 - k * 0.4), 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.strokeStyle = "rgba(255,255,255,0.75)";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(L.aim.x, L.aim.y, 8, 0, Math.PI * 2);
    ctx.moveTo(L.aim.x - 12, L.aim.y);
    ctx.lineTo(L.aim.x - 4, L.aim.y);
    ctx.moveTo(L.aim.x + 4, L.aim.y);
    ctx.lineTo(L.aim.x + 12, L.aim.y);
    ctx.stroke();
  };

  sx.drawHud = (ctx, L, extra) => {
    const p = L.p;
    if (L.flash > 0) {
      ctx.fillStyle = `rgba(160,10,10,${0.35 * (L.flash / 300)})`;
      ctx.fillRect(0, 0, W, H);
    }
    ctx.fillStyle = "#d84848";
    ctx.font = "15px Segoe UI, sans-serif";
    ctx.textAlign = "left";
    ctx.fillText("❤".repeat(Math.max(0, Math.ceil(p.hp))), 12, 22);
    ctx.fillStyle = "rgba(0,0,0,0.6)";
    ctx.fillRect(12, 28, 110, 6);
    ctx.fillStyle = p.laser ? "#ff6a3a" : sx.blastColor(p.side);
    ctx.fillRect(12, 28, 110 * (p.energy / 100), 6);
    if (L.canBlock && L.blockAll) {
      ctx.fillStyle = "rgba(0,0,0,0.6)";
      ctx.fillRect(12, 37, 110, 5);
      ctx.fillStyle = sx.blocking(L) ? "#9fd3ff" : "#5a8ab0";
      ctx.fillRect(12, 37, 110 * ((p.stamina ?? 100) / 100), 5);
      ctx.fillStyle = "rgba(255,255,255,0.7)";
      ctx.font = "bold 8px Segoe UI, sans-serif";
      ctx.textAlign = "left";
      ctx.fillText("SCHILD (B)", 126, 42);
    }
    if (extra) {
      ctx.fillStyle = "#e8e4dc";
      ctx.font = "bold 13px Segoe UI, sans-serif";
      ctx.textAlign = "right";
      ctx.fillText(extra, W - 12, 22);
    }
    G.drawPopups(ctx, L.popups);
  };

  // ---- a super-powered opponent (duels and bosses) ----
  sx.spawnRival = (L, x, y, side, o = {}) => {
    const hp = o.hp ?? 34;
    const base = G.randomLook();
    const look = side === "schurk"
      ? { ...base, shirt: "#2a1830", pants: "#140c18", hair: "kort", hairColor: "#141010" }
      : { ...base, shirt: "#1d3b80", pants: "#152a5c", hair: "kort", hairColor: "#c09040" };
    return sx.spawn(L, "rival", x, y, {
      side, hp, maxHp: hp, look, flyer: false, blastT: 1400, dashT: 2600, wind: 0, dashLeft: 0,
      strikeT: 2600, rage: false, name: o.name || (side === "schurk" ? "De Schurk" : "De Held"),
      rate: o.rate || 1, storm: !!o.storm, fan: o.fan ?? true,
      draw: (ctx, e, t) => {
        sx.drawSuper(ctx, e.x, e.y + 12, 0.52, e.side, { t, facing: e.facing, look: e.look, cape: e.cape, noBlood: e.noBlood, flash: e.flash > 0, pose: e.dashLeft > 0 ? "stand" : "walk", armAngle: e.wind > 0 || e.dashLeft > 0 ? -0.2 : e.blastAnim > 0 ? 0 : undefined, flying: e.dashLeft > 0, angry: true });
        if (e.wind > 0) {
          ctx.fillStyle = "#ff4040";
          ctx.font = "bold 20px Segoe UI, sans-serif";
          ctx.textAlign = "center";
          ctx.fillText("!", e.x, e.y - 52);
        }
      },
      drawDead: (ctx, e, t) => sx.drawSuper(ctx, e.x, e.y + 12, 0.52, e.side, { t, facing: e.facing, look: e.look, pose: "down", noCape: true }),
      ...o,
    });
  };

  sx.updateRival = (L, e, dt) => {
    const s = dt / 1000;
    const p = L.p;
    const dx = p.x - e.x, dy = p.y - e.y;
    const d = Math.hypot(dx, dy) || 1;
    e.facing = dx >= 0 ? 1 : -1;
    e.blastAnim = Math.max(0, (e.blastAnim || 0) - dt);
    if (!e.rage && e.hp < e.maxHp / 2) {
      e.rage = true;
      sx.popup(L, `${e.name} wordt woedend!`, e.x, e.y - 60, "#ff8a3a");
    }
    const rate = e.rate * (e.rage ? 1.35 : 1);
    // dash attack
    if (e.wind > 0) {
      e.wind -= dt;
      if (e.wind <= 0) {
        e.dashLeft = 340;
        e.ddx = dx / d;
        e.ddy = dy / d;
      }
    } else if (e.dashLeft > 0) {
      e.dashLeft -= dt;
      e.x += e.ddx * 540 * s;
      e.y += e.ddy * 540 * s;
      if (Math.hypot(p.x - e.x, p.y - e.y) < 26 && !e.dashHit) {
        e.dashHit = true;
        sx.hurtPlayer(L, 2, "-2 ❤ VUISTSLAG!", e);
      }
    } else {
      e.dashHit = false;
      // circle around you at a distance
      const want = 175;
      const k = d > want + 30 ? 1 : d < want - 40 ? -0.8 : 0;
      const side = Math.sin(L.clock / 1300 + e.seed) > 0 ? 1 : -1;
      e.x += ((dx / d) * k + (-dy / d) * side * 0.8) * 110 * s;
      e.y += ((dy / d) * k + (dx / d) * side * 0.8) * 110 * s;
      e.dashT -= dt * rate;
      if (e.dashT <= 0 && d < 280) {
        e.dashT = 3000;
        e.wind = 480;
      }
      e.blastT -= dt * rate;
      if (e.blastT <= 0) {
        e.blastT = 1250;
        e.blastAnim = 200;
        const a0 = Math.atan2(dy + 0, dx);
        const offs = e.fan && Math.random() < 0.45 ? [-0.22, 0, 0.22] : [0];
        for (const off of offs) L.shots.push({ x: e.x + Math.cos(a0) * 14, y: e.y - 26, vx: Math.cos(a0 + off) * (e.shotSpeed || 360), vy: Math.sin(a0 + off) * (e.shotSpeed || 360), color: e.fireball ? null : e.shotColor || sx.blastColor(e.side), fireball: !!e.fireball, life: 2000 });
      }
    }
    // lightning storm
    if (e.storm) {
      e.strikeT -= dt * rate;
      if (e.strikeT <= 0) {
        e.strikeT = 2400;
        L.strikes = L.strikes || [];
        L.strikes.push({ x: p.x + (Math.random() - 0.5) * 30, y: p.y, warn: 900 });
        if (e.rage) L.strikes.push({ x: p.x + (Math.random() - 0.5) * 160, y: p.y + (Math.random() - 0.5) * 100, warn: 900 });
      }
    }
    // knockback from your punches
    e.x += e.kx * s;
    e.y += e.ky * s;
    e.kx *= 1 - Math.min(1, 5 * s);
    e.ky *= 1 - Math.min(1, 5 * s);
    const a = L.arena;
    e.x = G.clamp(e.x, a.x + 14, a.x + a.w - 14);
    e.y = G.clamp(e.y, a.y + 30, a.y + a.h - 14);
  };

  // lightning strikes queued by a storm rival
  sx.updateStrikes = (L, dt) => {
    if (!L.strikes) return;
    for (const k of L.strikes) {
      k.warn -= dt;
      if (k.warn <= 0 && !k.fired) {
        k.fired = true;
        k.life = 250;
        G.fx.shake(4, 150);
        if (Math.hypot(L.p.x - k.x, L.p.y - k.y) < 36) sx.hurtPlayer(L, 2, "-2 ❤ BLIKSEM!");
      } else if (k.fired) k.life -= dt;
    }
    L.strikes = L.strikes.filter((k) => !k.fired || k.life > 0);
  };
  sx.drawStrikes = (ctx, L, t) => {
    if (!L.strikes) return;
    for (const k of L.strikes) {
      if (!k.fired) {
        ctx.strokeStyle = `rgba(160,200,255,${0.5 + 0.4 * Math.sin(t * 25)})`;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.ellipse(k.x, k.y, 36, 20, 0, 0, Math.PI * 2);
        ctx.stroke();
      } else {
        ctx.strokeStyle = "rgba(230,240,255,0.95)";
        ctx.lineWidth = 3;
        ctx.beginPath();
        let x = k.x, y = 0;
        ctx.moveTo(x, y);
        while (y < k.y) {
          y += 30;
          x = k.x + (Math.random() - 0.5) * 26;
          ctx.lineTo(x, Math.min(y, k.y));
        }
        ctx.stroke();
        ctx.fillStyle = "rgba(200,220,255,0.35)";
        ctx.beginPath();
        ctx.ellipse(k.x, k.y, 40, 22, 0, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  };

  sx.drawBossBar = (ctx, name, hp, max, color = "#c03030") => {
    ctx.fillStyle = "rgba(0,0,0,0.65)";
    ctx.fillRect(W / 2 - 120, 8, 240, 10);
    ctx.fillStyle = color;
    ctx.fillRect(W / 2 - 120, 8, 240 * Math.max(0, hp / max), 10);
    ctx.fillStyle = "#e8e4dc";
    ctx.font = "bold 10px Segoe UI, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(name, W / 2, 30);
  };

  // finish helper: banner then complete
  sx.updateWin = (L, dt) => {
    if (!L.won) return false;
    L.won -= dt;
    L.popups = G.updatePopups(L.popups, dt);
    if (L.won <= 0 && !L.over) {
      L.over = true;
      L.api.complete();
    }
    return true;
  };
})();
