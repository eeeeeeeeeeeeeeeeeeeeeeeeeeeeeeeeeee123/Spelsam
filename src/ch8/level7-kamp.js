// Chapter 8, level 7 (67 years): other survivors attack the camp. You are up in the watchtower with
// a rifle and a telescopic sight.
(() => {
  const c7 = G.c7;
  const H = c7.hud;
  const R = Math.random;
  const { sin, cos, PI, abs } = Math;
  const UP = 5.2; // floor of the tower
  const GATE = { x: -7, z: -5 };
  const ROWS = [-94, -72, -52, -34, -19];
  const WAVES = [
    { n: 7, max: 5, t: "Rovers in het veld!", s: "Schiet ze neer als ze achter hun dekking vandaan komen" },
    { n: 9, max: 6, bus: true, t: "Ze komen met een busje!", s: "Er ligt een rood vat op het dak. Schieten!" },
    { n: 9, max: 6, ram: true, t: "De baas komt zelf!", s: "Die ramtruck mag nooit bij de poort komen. Schiet op de rode vaten!" },
  ];

  G.c8level7 = c7.fpsLevel({
    title: "Level 7: Rovers! (67 jaar)",
    intro: `Jullie hebben een kamp gebouwd met andere overlevenden. Maar een bende <b>rovers</b> wil alles afpakken: het eten, het water en het serum. Jij staat op de <b>uitkijktoren</b> met een buks.<br>
      <b>pijltjes of muis</b> = richten · <b>spatie</b> = schieten · <b>G</b> = door het <b>vizier</b> kijken · <b>B</b> = <b>bukken</b> achter de zandzakken · <b>R</b> = laden.<br>
      Schiet op de <b>rode vaten</b>, die ontploffen! Houd de rovers weg bij de <b>poort</b>.`,
    next: "c8level8",
    needs: { tex: ["grass", "dirt", "z_stoppel", "wood", "bark", "fabric", "leather", "concrete", "z_staal", "z_golf", "z_baksteen"], packs: ["z_level7", "z_bloed", "z_wapens", "z_los", "z_rover1", "z_rover2", "z_henk", "z_mens_boer", "z_mens_zuster", "z_massa", "z_arbeider", "z_boer", "z_zakenman", "z_loopster", "z_kassa", "flora", "cars"], sky: "z_mist" },
    fov: 66,
    far: 900,

    build(S) {
      const T = c7.T;
      c7.light(S, { sky: "z_mist", horizon: true, haze: 7, rot: 1.394, density: 0.0046, sunI: 3.0, envI: 1.5, expo: 2.1, shadowSize: 46, ground: [0.12, 0.11, 0.07] });
      const P = (n) => c7.model("z_level7", n);
      const nz = (x, z) => 0.5 + 0.5 * sin(x * 0.23 + 1.7 * sin(z * 0.13)) * cos(z * 0.19 + 1.3 * sin(x * 0.17));
      const hf = (S.hf = (x, z) => c7.smooth(8, 45, -z) * (0.55 * sin(x * 0.05 + 1) * cos(z * 0.043) + 0.25 * sin(x * 0.13 + z * 0.09)) + c7.smooth(150, 260, Math.hypot(x, z)) * 5 * (0.5 + 0.5 * sin(x * 0.02 + z * 0.017)));
      const road = (x, z) => 1 - c7.smooth(1.5, 3.4, abs(x - GATE.x - 2.4 * sin(z * 0.022) * c7.smooth(10, 60, -z)) + nz(x * 2, z * 2) * 0.9);
      S.roadX = (z) => GATE.x + 2.4 * sin(z * 0.022) * c7.smooth(10, 60, -z);
      const mat = c7.terrainMat({ layers: [{ tex: "grass", uv: 0.36, far: 0.12, tint: [0.92, 0.86, 0.6] }, { tex: "dirt", uv: 0.33, far: 0.15, tint: [0.85, 0.78, 0.68] }, { tex: "z_stoppel", uv: 0.4, far: 0.17, tint: [0.75, 0.7, 0.55] }], sv: false });
      c7.ground(S, {
        x0: -220, x1: 220, z0: -300, z1: 100, step: 2.5, block: 40, mat, h: hf,
        w: (x, z, W) => {
          const camp = c7.smooth(-9, -3, z) * (1 - c7.smooth(24, 34, Math.hypot(x, z - 10)));
          const r = z < 0 ? road(x, z) : 0;
          const d = Math.max(camp * (0.65 + 0.35 * nz(x, z)), r);
          W[1] = d;
          W[2] = (1 - d) * c7.smooth(0.35, 0.8, nz(x + 40, z)) * 0.8;
          W[0] = 1 - W[1] - W[2];
        },
      });
      const shade = (m) => m.traverse((o) => o.isMesh && (o.castShadow = o.receiveShadow = true));
      const put = (m, x, z, ry = 0, y = hf(x, z)) => {
        m.position.set(x, y, z);
        m.rotation.y = ry;
        shade(m);
        S.scene.add(m);
        return m;
      };
      S.solid = [];
      // the camp
      put(P("toren"), 0, 0, 0, UP);
      const pal = [[], []];
      for (let i = 0; i < 18; i++) {
        const x = -4.2 + 4 * i + 2;
        if (x < 62) pal[i % 2].push(c7.mtx(x, hf(x, -5), -5, 0));
        const x2 = -9.8 - 4 * i - 2;
        pal[(i + 1) % 2].push(c7.mtx(x2, hf(x2, -5), -5, 0));
      }
      S.scene.add(c7.instances(P("pal1"), pal[0], { cast: true }), c7.instances(P("pal2"), pal[1], { cast: true }));
      for (const s of [-1, 1]) put(P("poortpaal"), GATE.x + s * 2.72, GATE.z);
      S.leaf = [-1, 1].map((s) => {
        const g = new T.Group();
        const m = P("poort");
        shade(m);
        m.rotation.y = s > 0 ? PI : 0;
        g.add(m);
        g.position.set(GATE.x + s * 2.6, hf(GATE.x, GATE.z), GATE.z);
        S.scene.add(g);
        return g;
      });
      put(P("cont1"), 13.5, 1.5, 0.03);
      put(P("cont2"), -18, 9, 1.4);
      put(P("cont3"), 20, 13, -0.5);
      put(P("tent"), -9, 17, 0.4);
      put(P("tent"), 5, 21, -0.3);
      put(P("kampvuur"), -2, 12, 0);
      put(P("watertank"), 9, 9, 0.2);
      put(P("waslijn"), 13, 18, 0.7);
      S.fireAt = [-2, 0.35, 12];
      S.glow = new T.PointLight(0xff8a3a, 0, 14, 1.6);
      S.glow.position.set(-2, 0.9, 12);
      S.scene.add(S.glow);
      put(P("molen"), -62, -128, 0.5);
      // cover in the field: { x, z, w half width, h, side it hides }
      const rnd = c7.rng(12);
      S.cover = [];
      const CAR = ["auto1", "auto2", "auto3", "bus1"];
      ROWS.forEach((z0, r) => {
        const n = [8, 8, 7, 6, 5][r];
        for (let i = 0; i < n; i++) {
          const x = -46 + r * 4 + ((92 - r * 8) / (n - 1)) * i + (rnd() - 0.5) * 6;
          const z = z0 + (rnd() - 0.5) * 7;
          if (abs(x - S.roadX(z)) < 4.4) continue;
          const k = r === 4 ? (i % 2 ? 1 : 2) : (i + r * 3) % 5;
          const ry = (rnd() - 0.5) * 0.5;
          const c = { x, z, row: r, w: 1.35, h: 0.95 };
          if (k === 0 || k === 4) {
            const m = put(c7.model("cars", CAR[(rnd() * 4) | 0]), x, z, PI / 2 + ry, hf(x, z) - 0.12);
            c7.rust(m, 1);
            Object.assign(c, { w: 2.1, h: 1.25, car: true });
          } else if (k === 1) put(P("barriere"), x, z, ry);
          else if (k === 2) (put(P("zakmuur"), x, z, ry), (c.w = 1.5));
          else (put(P("boomstam"), x, z, ry), (c.w = 2.4), (c.h = 0.75));
          S.cover.push(c);
          S.solid.push({ x, z, r: c.w * 0.62 });
        }
      });
      // red barrels next to some of them
      S.vats = [];
      S.cover.forEach((c, i) => {
        if (i % 4 !== 1 || c.row === 4) return;
        const x = c.x + c.w + 0.5;
        S.vats.push({ m: put(P("vat_rood"), x, c.z - 0.4, i), x, z: c.z - 0.4, y: hf(x, c.z) + 0.45 });
      });
      S.solid.push({ x: GATE.x - 4, z: -5, r: 1.2 }, { x: GATE.x + 4, z: -5, r: 1.2 });
      // trees in the mist, bushes and long grass
      const tr = [];
      const bu = [];
      const gr = [];
      for (let i = 0; i < 420; i++) {
        const a = rnd() * 6.283;
        const d = 105 + Math.pow(rnd(), 1.3) * 110;
        const x = cos(a) * d;
        const z = sin(a) * d - 22;
        if (abs(x - S.roadX(z)) < 7 || Math.hypot(x + 62, z + 128) < 17) continue;
        tr.push(c7.mtx(x, hf(x, z) - 0.15, z, rnd() * 6, 0.8 + rnd() * 0.7));
      }
      for (let i = 0; i < 150; i++) {
        const x = -90 + rnd() * 180;
        const z = -110 + rnd() * 96;
        if (abs(x - S.roadX(z)) < 5 || S.cover.some((c) => Math.hypot(c.x - x, c.z - z) < 4)) continue;
        if (rnd() < 0.35 && abs(x) > 36) bu.push(c7.mtx(x, hf(x, z), z, rnd() * 6, 0.7 + rnd() * 0.6));
      }
      for (let i = 0; i < 2600; i++) {
        const x = -48 + rnd() * 96;
        const z = -6 - Math.pow(rnd(), 1.4) * 80;
        if (road(x, z) > 0.25 || nz(x + 40, z) > 0.75) continue;
        gr.push(c7.mtx(x, hf(x, z), z, rnd() * 6, 0.7 + rnd() * 0.8));
      }
      const F = (n) => c7.model("flora", n);
      S.trees = [
        c7.scatter({ near: F("loof1"), far: F("loof_ver"), items: tr, cell: 60, lod: 62, max: 700, cast: false }),
        c7.scatter({ near: F("struik"), items: bu, cell: 40, lod: 140, cast: true }),
        c7.scatter({ near: F("gras1"), items: gr, cell: 16, lod: 58, max: 58, cast: false }),
      ];
      S.scene.add(...S.trees);
      for (const t of S.trees) t.lod({ x: 0, y: 6, z: -8 });

      // what they come in
      const vh = (name, n) => {
        const g = new T.Group();
        const m = c7.model("cars", name);
        c7.rust(m, 1);
        const b = new T.Box3().setFromObject(m);
        g.add(m);
        shade(g);
        const v = P("vat_rood");
        shade(v);
        g.visible = false;
        S.scene.add(g);
        const q = { g, n, front: -b.min.z, top: b.max.y, len: b.max.z - b.min.z };
        q.v = v;
        g.add(v);
        return q;
      };
      S.bus = vh("bus1", 5);
      S.bus.v.position.set(0, S.bus.top - 0.05, -0.2);
      S.bus.at = [0, S.bus.top + 0.4, -0.2];
      S.ram = vh("truck1_trekker", 3);
      const ram = P("ram");
      shade(ram);
      ram.position.set(0, 0, -S.ram.front + 0.1);
      S.ram.g.add(ram);
      S.ram.v.position.set(-0.42, 1.8, -S.ram.front + 0.35);
      const v2 = P("vat_rood");
      shade(v2);
      v2.position.set(0.42, 1.8, -S.ram.front + 0.35);
      S.ram.g.add(v2);
      S.ram.v2 = v2;
      S.ram.at = [0, 2.25, -S.ram.front + 0.35];

      S.gore = new c7.Gore(S, { floor: hf });
      S.horde = new c7.Horde(S, { floor: hf, bodies: 30 });
      S.horde.onKill = (q) => {
        S.killed++;
        if (q.gun) q.gun.visible = false;
      };
      S.me = new c7.Fps(S, { arms: ["scherp"], floor: () => UP, low: 0, heal: 8, noise: 0, aim: 150, duck: 1.15, pitch: -0.09, mouseK: () => (S.zoom > 0.5 ? 0.3 : 1) });
      const sp = c7.pack("z_bloed").img.spat;
      const dust = c7.pack("common").img.sprites;
      S.fx = new c7.Particles(S, { max: 420, img: sp, grid: 4, add: true, near: 0.3, order: 8 });
      S.smoke = new c7.Particles(S, { max: 320, img: dust, grid: 4, near: 1, order: 6 });
      S.boomL = new T.PointLight(0xffa050, 0, 60, 1.2);
      S.scene.add(S.boomL);
      S.friends = [
        new c7.Person(S, "mens_boer", { x: 12.4, z: 0.9, y: 2.6, yaw: 0.15, state: "mens", aim: true }),
        new c7.Person(S, "mens_zuster", { x: 15.2, z: 1.0, y: 2.6, yaw: -0.1, state: "mens", aim: true }),
        new c7.Person(S, "henk", { x: 1.15, z: -0.55, y: UP, yaw: 0.2, state: "mens", hurk: 0.55 }),
      ];
      S.friends.slice(0, 2).forEach((q) => this.arm(S, q));
      S.mob = new c7.Crowd(S, { names: ["arbeider", "boer", "zakenman", "loopster", "kassa"], max: 60, pace: 4.6, cast: false });
      S.block = (o, d) => this.block(S, o, d);
      S.onRay = (o, d, far) => this.onRay(S, o, d, far);
      this.reset(S);
    },
    // a rifle in the hands
    arm(S, q) {
      const g = c7.model("z_level7", "roverbuks");
      g.traverse((o) => o.isMesh && ((o.castShadow = true), (o.frustumCulled = false)));
      g.position.set(0, -0.26, 0);
      q.b[6].add(g);
      q.gun = g;
    },

    reset(S) {
      S.horde.clear();
      S.gore.clear();
      S.fx.clear();
      S.smoke.clear();
      const f = S.me;
      f.put(0, -0.75, 0);
      f.pitch = -0.09;
      Object.assign(S, { wave: -1, left: 0, pause: 3, gate: 100, killed: 0, zoom: 0, scope: false, shotT: 2, helpT: 4, over_: 0, tip: 0, spawnT: 0, mobZ: 0, booms: [], fl: 0 });
      for (const v of S.vats) ((v.gone = false), (v.m.visible = true));
      for (const v of [S.bus, S.ram]) {
        Object.assign(v, { on: false, hp: v === S.ram ? 2 : 1, z: -230, sp: 0, dead: false });
        v.g.visible = false;
        v.g.rotation.set(0, PI, 0);
        v.g.position.y = 0;
        v.v.visible = true;
        if (v.v2) v.v2.visible = true;
      }
      S.marks = [];
      S.cover.forEach((c) => (c.by = null));
      S.leaf.forEach((l) => (l.rotation.set(0, 0, 0), (l.position.y = S.hf(GATE.x, GATE.z))));
      S.mob.begin();
      S.mob.end();
      S.goal = null;
      S.onDead = c7.bitten(L, ["De rovers hebben nu jouw toren. En jouw pantoffels.", "Volgende keer iets eerder bukken…", "Henk moest de toren alleen verdedigen. Met zijn gebit."]);
    },
    begin() {
      H.say("Henk: “Daar! In de mist!”", "G = vizier · B = bukken", 3000, "#bfe0ff");
    },
    gadget(S) {
      S.scope = !S.scope;
    },

    // does cover (or a car) stop this shot?
    block(S, o, d) {
      let best = 0;
      const box = (x, z, w, l, y0, h) => {
        if (d.z >= -0.01) return;
        const t = (z + l - o.z) / d.z;
        if (t < 0.5 || (best && t > best)) return;
        const px = o.x + d.x * t;
        const py = o.y + d.y * t;
        if (abs(px - x) < w && py < y0 + h && py > y0) best = t;
      };
      for (const c of S.cover) box(c.x, c.z, c.w, 0.25, S.hf(c.x, c.z), c.h - 0.12);
      for (const v of [S.bus, S.ram]) if (v.on) box(v.g.position.x, v.z, 0.95, v.len / 2, S.hf(v.g.position.x, v.z), v.top - 0.1);
      return best;
    },
    onRay(S, o, d, far) {
      const hit = (x, y, z, r) => {
        const t = (x - o.x) * d.x + (y - o.y) * d.y + (z - o.z) * d.z;
        if (t < 1 || t > far + 3) return false;
        return Math.hypot(o.x + d.x * t - x, o.y + d.y * t - y, o.z + d.z * t - z) < r + t * 0.004;
      };
      const fat = S.me.locked ? 1 : 1.35;
      for (const v of S.vats) if (!v.gone && hit(v.x, v.y, v.z, 0.42 * fat)) return this.pop(S, v);
      for (const v of [S.bus, S.ram]) {
        if (!v.on || v.dead) continue;
        const p = this.vat(v);
        if (hit(p.x, p.y, p.z, (v === S.ram ? 0.85 : 0.5) * fat)) {
          v.hp--;
          if (v.hp <= 0) this.wreck(S, v);
          else {
            H.say("Raak! Nog een keer!", "", 1000, "#ffd98a");
            v.v2.visible = false;
            this.boom(S, p.x + 0.4, p.y, p.z, 2.2, 0);
          }
          return;
        }
      }
    },
    vat(v) {
      const q = (v.p ||= new c7.T.Vector3());
      return q.set(...v.at).applyMatrix4(v.g.matrixWorld);
    },
    pop(S, v) {
      if (v.gone) return;
      v.gone = true;
      v.m.visible = false;
      this.boom(S, v.x, v.y, v.z, 6.5, 1);
      for (const w of S.vats) if (!w.gone && Math.hypot(w.x - v.x, w.z - v.z) < 7) S.booms.push({ t: 0.25, v: w });
    },
    wreck(S, v) {
      v.dead = true;
      v.v.visible = false;
      if (v.v2) v.v2.visible = false;
      const p = v.g.position;
      this.boom(S, p.x, 1.6, p.z, 9, 1);
      v.g.rotation.z = v === S.ram ? 0.35 : 1.45;
      v.g.position.y = v === S.ram ? 0.05 : 0.95;
      H.say("BOEM!", v === S.ram ? "De ramtruck is uitgeschakeld!" : "Daar gaat hun busje", 2000, "#ffd98a");
    },
    boom(S, x, y, z, r, kill) {
      const k = r / 6;
      for (let i = 0; i < 46 * k; i++) {
        const a = R() * 6.28;
        const e = R() * 1.5;
        const v = (3 + R() * 9) * k;
        S.fx.add({ x, y, z, vx: cos(a) * cos(e) * v, vy: sin(e) * v * 1.1 + 1, vz: sin(a) * cos(e) * v, drag: 2.6, grav: -1.5, life: 0.5 + R() * 0.7, size: 0.5 * k, grow: 3.2 * k, spin: (R() - 0.5) * 4, col: [1.35, 0.52, 0.13], a: 0.42, cell: 12 + ((R() * 4) | 0) });
        if (i % 2) S.fx.add({ x, y, z, vx: cos(a) * v * 2.4, vy: 3 + R() * 9, vz: sin(a) * v * 2.4, grav: 9, drag: 0.4, st: 0.05, life: 0.9 + R(), size: 0.04, col: [3, 1.5, 0.5], cell: 10 });
        S.smoke.add({ x: x + (R() - 0.5) * r * 0.4, y: y + R() * 1.5, z: z + (R() - 0.5) * r * 0.4, vx: cos(a) * v * 0.35, vy: 1.2 + R() * 2.6, vz: sin(a) * v * 0.35, drag: 1.1, life: 2.5 + R() * 3, size: 1.0 * k, grow: 1.9 * k, spin: (R() - 0.5) * 0.6, col: [0.055, 0.05, 0.047], a: 0.62, cell: i % 4, fadeIn: 0.1 });
      }
      S.boomL.position.set(x, y + 1.5, z);
      S.boomL.intensity = 900 * k;
      S.shake = Math.max(S.shake, 1.6 * k * c7.clamp(60 / Math.hypot(x, z, 1), 0.25, 1));
      if (!kill) return;
      for (const q of [...S.horde.all]) {
        const l = Math.hypot(q.x - x, q.z - z);
        if (l < r) S.horde.hurt(q, 260 * (1.15 - l / r), { part: "romp", dx: (q.x - x) / (l + 0.1), dz: (q.z - z) / (l + 0.1), push: 5, force: 2.4 });
      }
    },

    // ------------------------------------------------------------ the raiders
    pick(S, q, row) {
      if (q.cov) q.cov.by = null;
      const l = S.cover.filter((c) => c.row === row && !c.by).sort((a, b) => abs(a.x - q.x) + a.r_ - abs(b.x - q.x) - b.r_);
      const c = l[(R() * Math.min(3, l.length)) | 0] || S.cover.filter((c) => c.row === row)[0];
      c.by = q;
      q.cov = c;
      q.row = row;
      q.gx = c.x + (R() - 0.5) * c.w * 0.9;
      q.gz = c.z - (c.car ? 1.35 : 0.85);
      q.job = "ren";
    },
    spawn(S, x, z, row = 0) {
      for (const c of S.cover) c.r_ = R() * 24;
      const q = S.horde.add(R() < 0.5 ? "rover1" : "rover2", { x, z, hp: 95, speed: 3.5 + R() * 0.6, state: "mens", human: true, awake: true, turn: 6, hurk: 0, t0: 0, ai: (z_, dt) => this.rover(S, z_, dt) });
      this.arm(S, q);
      this.pick(S, q, row);
      return q;
    },
    rover(S, q, dt) {
      const f = S.me;
      q.t0 -= dt;
      q.hide = q.job === "schuil" && q.hurk > 0.8;
      q.aimY = 1.38 - 0.62 * q.hurk;
      const crouch = (v) => (q.hurk = c7.ease(q.hurk, v, 7, dt));
      const face = (x, z) => {
        const w = Math.atan2(-(x - q.x), -(z - q.z));
        q.yaw += Math.atan2(sin(w - q.yaw), cos(w - q.yaw)) * Math.min(1, dt * 7);
      };
      q.vx *= Math.exp(-dt * 8);
      q.vz *= Math.exp(-dt * 8);
      if (S.flee) {
        q.aim = false;
        crouch(0);
        c7.walkTo(S, q, q.x + 30, q.z + 14, dt, 4.4);
        return;
      }
      if (q.job === "ren") {
        crouch(0);
        q.aim = false;
        const near = S.cover.filter((c) => c === q.cov);
        const sol = S.solid;
        const l = Math.hypot(q.gx - q.x, q.gz - q.z);
        if (l < 3.2) S.solid = []; // the last steps, close to the cover
        c7.walkTo(S, q, q.gx, q.gz, dt);
        S.solid = sol;
        if (l < 0.45 || !near) ((q.job = "schuil"), (q.t0 = 0.8 + R() * 1.6), (q.n = 1 + ((R() * 2) | 0)));
        return;
      }
      if (q.job === "schuil") {
        face(f.x, f.z);
        crouch(1);
        q.aim = false;
        if (q.t0 <= 0) {
          if (q.n-- <= 0) {
            if (q.row < 4) this.pick(S, q, q.row + 1);
            else {
              if (q.cov) q.cov.by = null;
              q.job = "poort";
              q.off = (R() - 0.5) * 3.6;
            }
          } else ((q.job = "mik"), (q.t0 = 1.9 + R() * 0.9), (q.shot = false));
        }
        return;
      }
      if (q.job === "mik") {
        // comes up, takes aim (a glint in the lens), fires
        face(f.x, f.z);
        crouch(0.12);
        q.aim = true;
        if (!q.shot && R() < dt * 9) {
          const p = this.muzzle(S, q);
          S.fx.add({ x: p.x, y: p.y + 0.12, z: p.z, life: 0.16, size: 0.28 + R() * 0.25, col: [1.6, 1.7, 2.0], a: 0.9, cell: 11, fadeIn: 0.03 });
        }
        if (!q.shot && q.t0 < 0.9 && S.shotT <= 0) {
          q.shot = true;
          S.shotT = 0.6;
          this.fireAt(S, q);
        }
        if (q.t0 <= 0) ((q.job = "schuil"), (q.t0 = 1.6 + R() * 2));
        return;
      }
      // at the gate with an axe and a crowbar
      const gx = GATE.x + q.off;
      const gz = GATE.z - 0.75;
      crouch(0);
      q.aim = false;
      if (Math.hypot(gx - q.x, gz - q.z) > 0.6 && !q.there) return void c7.walkTo(S, q, gx, gz, dt);
      q.there = true;
      face(q.x, GATE.z + 2);
      q.state = "bons";
      S.gate -= dt * 2.6;
      S.gateHot = 0.4;
    },
    muzzle(S, q) {
      return q.gun.getWorldPosition((this.tv ||= new c7.T.Vector3()));
    },
    tracer(S, p, x, y, z) {
      const d = Math.hypot(x - p.x, y - p.y, z - p.z);
      const v = 170;
      S.fx.add({ x: p.x, y: p.y, z: p.z, vx: ((x - p.x) / d) * v, vy: ((y - p.y) / d) * v, vz: ((z - p.z) / d) * v, st: 0.018, life: d / v, size: 0.022, col: [3, 2.0, 0.9], a: 0.9, cell: 11, fadeIn: 0.001 });
      for (let i = 0; i < 3; i++) S.fx.add({ x: p.x, y: p.y, z: p.z, life: 0.08, size: 0.25 + R() * 0.2, grow: 2, col: [3, 1.8, 0.8], a: 0.9, cell: 8 + (i % 2), fadeIn: 0.001 });
      S.smoke.add({ x: p.x, y: p.y, z: p.z, vy: 0.4, life: 0.9, size: 0.12, grow: 0.8, col: [0.5, 0.5, 0.5], a: 0.3, cell: 0 });
    },
    fireAt(S, q) {
      const f = S.me;
      const p = this.muzzle(S, q).clone();
      const low = f.crouch > 0.3;
      const hit = !low && R() < 0.34;
      const ex = f.x + (hit ? 0 : (R() - 0.5) * 3);
      const ey = hit ? UP + 1.5 : UP + 0.75 + (R() < 0.5 ? 0 : R() * 2);
      this.tracer(S, p, ex, ey, hit ? f.z - 0.3 : -1.9);
      if (hit) f.hurt(9, q);
      else if (ey < UP + 1.1)
        for (let i = 0; i < 7; i++) S.smoke.add({ x: c7.clamp(ex, -1.6, 1.6), y: UP + 1, z: -1.75, vx: (R() - 0.5) * 1.5, vy: 0.6 + R() * 1.6, vz: 0.6 + R(), grav: 3, life: 0.7, size: 0.05, grow: 0.5, col: [0.42, 0.36, 0.25], a: 0.5, cell: i % 4 });
    },
    // the people on the container help a little
    help(S, dt) {
      S.helpT -= dt;
      if (S.helpT > 0) return;
      S.helpT = 3.4 + R() * 2.4;
      const l = S.horde.all.filter((q) => !q.hide && q.z > -78);
      if (!l.length || S.flee) return;
      const q = l[(R() * l.length) | 0];
      const f = S.friends[(R() * 2) | 0];
      this.tracer(S, this.muzzle(S, f).clone(), q.x + (R() - 0.5), q.y + 1.2, q.z);
      if (R() < 0.45) S.horde.hurt(q, 55, { part: "romp", dx: 0, dz: -1, push: 1 });
    },
    drive(S, v, dt) {
      if (!v.on) return;
      v.g.visible = true;
      const stop = v === S.bus ? -56 : GATE.z - v.front - 0.8;
      if (!v.dead) {
        const want = v.z > stop - 0.3 ? 0 : v === S.ram ? 8.2 : Math.min(13, (stop - v.z) * 0.7 + 1);
        v.sp = c7.ease(v.sp, want, 1.6, dt);
        v.z += v.sp * dt;
        const x = S.roadX(v.z);
        v.g.position.set(x, S.hf(x, v.z), v.z);
        v.g.rotation.set(0.012 * sin(v.z * 1.3), PI + Math.atan2(-(S.roadX(v.z + 1) - x), 1), 0.014 * sin(v.z * 0.9));
        if (R() < dt * v.sp * 2) S.smoke.add({ x: x + (R() - 0.5) * 1.6, y: 0.2, z: v.z - v.len / 2, vy: 0.5, vz: -1, life: 1.8, size: 0.4, grow: 1.4, col: [0.34, 0.30, 0.24], a: 0.3, cell: (R() * 4) | 0 });
        if (v === S.bus && v.sp < 0.6 && v.z > -60 && v.n_ > 0 && (v.t = (v.t || 0) - dt) <= 0) {
          v.t = 0.7;
          v.n_--;
          this.spawn(S, x + (v.n_ % 2 ? 1.8 : -1.8), v.z - 1, 2);
        }
        if (v === S.ram && v.z >= stop - 0.4) {
          S.gate -= 45;
          this.wreck(S, v);
          H.say("De truck knalt op de poort!", "", 1800, "#ff7a5a");
          S.shake = 2.5;
        }
      } else if (R() < dt * 16) {
        const p = v.g.position;
        S.fx.add({ x: p.x + (R() - 0.5) * 1.6, y: 1.1 + R(), z: p.z + (R() - 0.5) * 2.5, vy: 1.4 + R(), life: 0.7 + R() * 0.5, size: 0.35, grow: 0.8, col: [1.5, 0.6, 0.18], a: 0.55, cell: 12 + ((R() * 4) | 0), fadeIn: 0.1 });
        S.smoke.add({ x: p.x, y: 2.4, z: p.z, vx: 0.8, vy: 2.0 + R(), life: 5, size: 0.8, grow: 1.1, col: [0.05, 0.047, 0.045], a: 0.45, cell: (R() * 4) | 0, fadeIn: 0.3 });
      }
    },

    update(dt, S, t) {
      const f = S.me;
      const W = WAVES[S.wave];
      S.shotT -= dt;
      // the sight
      S.zoom = c7.ease(S.zoom, S.scope && f.load <= 0 && !f.dead ? 1 : 0, 11, dt);
      const cam = S.cam;
      const fov = c7.lerp(66, 15, c7.smooth(0.35, 1, S.zoom));
      if (abs(cam.fov - fov) > 0.01) {
        cam.fov = fov;
        cam.updateProjectionMatrix();
      }
      f.hold.visible = S.zoom < 0.55;
      const z = S.zoom > 0.5;
      const sw = z ? 0.0016 : 0;
      f.yaw += sin(t * 0.9) * sw * dt;
      f.yaw = c7.clamp(f.yaw, -1.5, 1.5);
      f.update(dt, { f: 0, tk: z ? 0.17 : 0.62, look: z ? 0.16 : 0.5, cone: z ? 0.05 : 0.10 });
      f.x = c7.clamp(f.x, -1.25, 0.55);
      f.z = c7.clamp(f.z, -0.85, -0.6);
      S.marks = S.vats.filter((v) => !v.gone && S.horde.all.some((q) => !q.hide && Math.hypot(q.x - v.x, q.z - v.z) < 4)).map((v) => ({ x: v.x, y: v.y - 1.38, z: v.z, scale: 1, state: "" }));
      for (const v of [S.bus, S.ram]) if (v.on && !v.dead) { const p = this.vat(v); S.marks.push({ x: p.x, y: p.y - 1.38, z: p.z, scale: 1, state: "" }); }

      // the waves
      if (S.pause > 0) {
        S.pause -= dt;
        if (S.pause <= 0) {
          S.wave++;
          const w = WAVES[S.wave];
          S.left = w.n;
          S.spawnT = 0;
          H.say(w.t, w.s, 3600, "#ff9a7a");
          if (w.bus) Object.assign(S.bus, { on: true, z: -200, sp: 13, n_: 4 });
          if (w.ram) S.ramT = 14;
        }
      } else if (W) {
        S.spawnT -= dt;
        if (S.left > 0 && S.spawnT <= 0 && S.horde.all.length < W.max) {
          S.left--;
          S.spawnT = 1.3 + R() * 1.6;
          this.spawn(S, (R() - 0.5) * 90, -128 - R() * 10);
        }
        if (S.ramT > 0 && (S.ramT -= dt) <= 0) {
          Object.assign(S.ram, { on: true, z: -215, sp: 8 });
          H.say("DE RAMTRUCK!", "Midden op de weg. Schiet op de rode vaten!", 3200, "#ff7a5a");
        }
        const busy = (S.bus.on && !S.bus.dead && S.bus.n_ > 0) || (W.ram && (S.ramT > 0 || !S.ram.dead));
        if (S.left <= 0 && !busy && S.horde.all.length <= (S.wave === 2 ? 3 : 0)) {
          if (S.wave < 2) {
            S.pause = 4.5;
            f.hp = Math.min(100, f.hp + 30);
            H.say(["Even rust…", "Dat was het busje"][S.wave], "Henk: “Laden, laden, laden!”", 2600, "#9fe8a8");
          } else if (!S.flee) {
            // all that noise has drawn something else
            S.flee = 0.01;
            S.scope = false;
            for (let i = 0; i < 4; i++) this.spawn(S, -20 + i * 11, -96 - R() * 12);
            H.say("Al dat lawaai…", "Er beweegt iets in de mist. Héél veel iets.", 3600, "#ff9a7a");
          }
        }
      }
      if (S.flee) {
        S.flee += dt;
        if (S.flee > 5.2 && !S.said2) ((S.said2 = 1), H.say("De rovers rennen weg!", "Henk: “Wij ook! Hun kaart wijst naar een schip… en een laboratorium.”", 4600, "#bfe0ff"));
        if (S.flee > 9) {
          S.said2 = 0;
          L.win(3);
        }
      }
      if (S.gate <= 0 && !S.flee) {
        S.gate = 0;
        return void L.lose("De poort is kapot. De rovers hebben al het eten, zelfs de rozijnen.", 2);
      }
      this.world(dt, S, t);
    },
    world(dt, S, t) {
      this.help(S, dt);
      this.drive(S, S.bus, dt);
      this.drive(S, S.ram, dt);
      for (const b of S.booms) if ((b.t -= dt) <= 0 && !b.done) ((b.done = true), this.pop(S, b.v));
      S.booms = S.booms.filter((b) => !b.done);
      S.horde.update(dt, S.me);
      S.gore.update(dt);
      S.gateHot = Math.max(0, (S.gateHot || 0) - dt);
      const g = 1 - S.gate / 100;
      S.leaf.forEach((l, i) => (l.rotation.set(-g * 0.16 + (S.gateHot ? sin(t * 40) * 0.012 : 0), (i ? 1 : -1) * g * 0.12, 0), 0));
      // campfire and smoke
      const [x, y, z] = S.fireAt;
      if (R() < dt * 14) S.fx.add({ x: x + (R() - 0.5) * 0.4, y, z: z + (R() - 0.5) * 0.4, vy: 0.9 + R() * 0.6, life: 0.6, size: 0.15, grow: 0.3, col: [1.6, 0.7, 0.2], a: 0.6, cell: 12 + ((R() * 4) | 0), fadeIn: 0.1 });
      if (R() < dt * 3) S.smoke.add({ x, y: 1.4, z, vx: 0.3, vy: 1.1, life: 5, size: 0.25, grow: 0.5, col: [0.3, 0.3, 0.3], a: 0.2, cell: (R() * 4) | 0, fadeIn: 0.3 });
      S.glow.intensity = 9 + 3 * sin(t * 11) * sin(t * 7.3);
      S.boomL.intensity *= Math.exp(-dt * 6);
      S.fx.update(dt);
      S.smoke.update(dt);
      S.friends.forEach((q, i) => {
        if (i < 2) q.yaw = 0.15 * sin(t * 0.3 + i * 2);
        q.pose(dt);
        q.place();
      });
      // the horde out of the mist
      const M = S.mob;
      M.begin();
      if (S.flee) {
        S.mobZ += dt * 4.2;
        for (let i = 0; i < 290; i++) {
          const a = sin(i * 127.1) * 43758.5453;
          const b = sin(i * 311.7) * 24634.6345;
          const u = a - Math.floor(a);
          const v = b - Math.floor(b);
          const px = -78 + u * 156;
          const pz = -112 - v * 46 + S.mobZ * (0.8 + 0.4 * u);
          M.put(i % 5, px, S.hf(px, pz), pz, PI + (v - 0.5) * 0.5, 0.92 + u * 0.16);
        }
      }
      M.end();
    },
    after(dt, S, over) {
      const f = S.me;
      S.scope = false;
      S.zoom = c7.ease(S.zoom, 0, 9, dt);
      S.cam.fov = c7.lerp(66, 15, c7.smooth(0.35, 1, S.zoom));
      S.cam.updateProjectionMatrix();
      f.hold.visible = S.zoom < 0.55;
      f.update(dt, { freeze: true });
      this.world(dt, S, c7.U.time.value);
    },
    idle(t, S, dt) {
      const f = S.me;
      f.v = 0;
      f.yaw = sin(t * 0.2) * 0.3;
      f.pitch = -0.07;
      f.apply(dt);
      this.world(dt, S, t);
    },
    over(ctx, S) {
      const W = G.W;
      const h = G.H;
      if (S.zoom > 0.5) {
        // black round the lens, thin cross, small marks
        const k = c7.smooth(0.5, 1, S.zoom);
        const r = h * 0.47;
        const x = W / 2;
        const y = h / 2;
        ctx.save();
        ctx.globalAlpha = k;
        ctx.fillStyle = "#020202";
        ctx.beginPath();
        ctx.rect(0, 0, W, h);
        ctx.moveTo(x + r, y);
        ctx.arc(x, y, r, 0, 6.2832, true);
        ctx.fill();
        const g = ctx.createRadialGradient(x, y, r * 0.8, x, y, r);
        g.addColorStop(0, "rgba(0,0,0,0)");
        g.addColorStop(1, "rgba(0,0,0,0.92)");
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(x, y, r + 1, 0, 6.2832);
        ctx.fill();
        ctx.strokeStyle = "rgba(0,0,0,0.9)";
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(x - r, y);
        ctx.lineTo(x + r, y);
        ctx.moveTo(x, y - r);
        ctx.lineTo(x, y + r);
        for (let i = 1; i < 6; i++)
          for (const s of [-1, 1]) {
            ctx.moveTo(x + s * i * 22, y - 3);
            ctx.lineTo(x + s * i * 22, y + 3);
            ctx.moveTo(x - 3, y + s * i * 22);
            ctx.lineTo(x + 3, y + s * i * 22);
          }
        ctx.stroke();
        ctx.lineWidth = 4;
        ctx.beginPath();
        for (const [a, b] of [[-1, 0], [1, 0], [0, 1]]) {
          ctx.moveTo(x + a * r, y + b * r);
          ctx.lineTo(x + a * r * 0.62, y + b * r * 0.62);
        }
        ctx.stroke();
        ctx.fillStyle = "#e02a1a";
        ctx.beginPath();
        ctx.arc(x, y, 2, 0, 7);
        ctx.fill();
        ctx.restore();
        H.bar(ctx, 20, 30, 110, "GEZONDHEID", S.me.hp / 100, S.me.hp > 35 ? "#7ad08a" : "#ff6a55", S.me.hp < 35);
      }
      // a small red mark over everyone who shows himself
      const v = (S.pv ||= new c7.T.Vector3());
      const mark = (x, y, z, col) => {
        v.set(x, y, z).project(S.cam);
        if (v.z > 1 || abs(v.x) > 1 || abs(v.y) > 1) return;
        const px = (v.x * 0.5 + 0.5) * W;
        const py = (0.5 - v.y * 0.5) * h;
        if (S.zoom > 0.5 && Math.hypot(px - W / 2, py - h / 2) > h * 0.44) return;
        ctx.fillStyle = col;
        ctx.beginPath();
        ctx.moveTo(px, py);
        ctx.lineTo(px - 5, py - 8);
        ctx.lineTo(px + 5, py - 8);
        ctx.fill();
      };
      if (!S.flee) {
        for (const q of S.horde.all) if (!q.hide) mark(q.x, q.y + 2.15 - 0.6 * q.hurk, q.z, q.job === "mik" ? "rgba(255,60,40,0.95)" : "rgba(255,150,90,0.8)");
        for (const c of [S.bus, S.ram])
          if (c.on && !c.dead) {
            const p = this.vat(c);
            mark(p.x, p.y + 0.8, p.z, "rgba(255,220,60,0.95)");
          }
      }
      H.bar(ctx, 20, 56, 110, "POORT", S.gate / 100, S.gate > 35 ? "#8ac8ff" : "#ff6a55", S.gate < 35);
      if (S.wave >= 0 && !S.flee) {
        H.panel(ctx, W / 2 - 62, 12, 124, 24, 0.5);
        H.text(ctx, `Golf ${S.wave + 1} van 3 · nog ${S.left + S.horde.all.length + (S.bus.on && !S.bus.dead ? S.bus.n_ : 0)}`, W / 2, 28, 12, "#fff", "center", 700);
      }
      if (S.ram.on && !S.ram.dead) H.bar(ctx, W / 2 - 80, 52, 160, `RAMTRUCK  ${Math.max(0, Math.round(-S.ram.z - 12))} m`, c7.clamp(1 + S.ram.z / 215, 0, 1), "#ff6a3a", true);
      if (S.me.crouch > 0.3) H.text(ctx, "gebukt", W / 2, h - 20, 12, "#cfe8ff", "center", 700);
    },
    hud: { goal: false, cross: true },
    status: (S) => (S.flee ? "🧟 Wegwezen!" : S.wave < 0 ? "Klaar maken…" : `🔭 Golf ${S.wave + 1} van 3`),
  });
  const L = G.c8level7;
})();
