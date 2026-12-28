// Chapter 9, level 4 (74 years): poachers have taken a baby elephant. You stand in the back of the jeep, Henk drives.
(() => {
  const c7 = G.c7;
  const H = c7.hud;
  const R = Math.random;
  const { sin, cos, PI, abs } = Math;
  const BITS = [[240, 0], [200, 34], [260, -62], [160, 10], [240, 48], [220, -30], [180, 0], [260, -44], [240, 58], [200, -10], [260, 36], [220, -56], [200, 8], [260, 40], [240, -34], [220, 0], [260, -30], [240, 44], [200, 0], [240, -20], [200, 0], [240, 0]];
  const LEN = BITS.reduce((a, b) => a + b[0], 0);
  const END = LEN - 260; // the border
  const HW = 5.2;
  const LIM = 7.6;
  // where each part starts
  const CPS = [36, 1060, 2120];
  const CROSS = [640, 1560, 1830, 2700, 3300]; // zebras
  const V0 = 17;

  c7.ARMS.safari = { model: "buks", type: "vuur", name: "Bandenschieter", clip: 6, pellets: 1, dmg: 0, spread: 0.0004, range: 160, rate: 0.75, load: 1.7, big: true, push: 0, kick: 0.45 };

  // standing in the back of something that drives: the gun goes where you look, or (with the keys) finds the tyres itself
  class Schutter extends c7.Fps {
    update(dt, inp) {
      const S = this.S;
      this.yaw += inp.dyaw || 0;
      this.pitch = c7.clamp(this.pitch, -0.7, 0.5);
      const rel = Math.atan2(sin(this.yaw - inp.base), cos(this.yaw - inp.base));
      if (abs(rel) > 2.2) this.yaw = inp.base + Math.sign(rel) * 2.2;
      this.hurtT = Math.max(0, this.hurtT - dt);
      this.safe += dt;
      if (this.safe > 4 && !this.dead && this.hp < 50) this.hp = Math.min(50, this.hp + dt * 2.5);
      this.cool -= dt;
      this.raise = Math.min(1, (this.raise || 0) + dt * 2.6);
      this.recoil = c7.ease(this.recoil, 0, 7, dt);
      this.rise = c7.ease(this.rise, 0, 5, dt);
      this.sway = c7.ease(this.sway, 0, 6, dt);
      S.trigger = Math.max(0, (S.trigger || 0) - dt);
      // the road shakes the barrel; a mouse holds it a bit better than Henk's driving allows with the keys
      this.wt = (this.wt || 0) + dt;
      const w = (0.35 + inp.rough) * (this.locked ? 0.0050 : 0.0170);
      const ox = sin(this.wt * 3.1) * w + sin(this.wt * 5.7 + 1) * w * 0.6;
      const oy = sin(this.wt * 4.3 + 2) * w * 0.8 + sin(this.wt * 7.9) * w * 0.4;
      const t = !this.dead && !inp.freeze && inp.aim;
      if (t && !this.locked) {
        const dx = t.x - this.x;
        const dz = t.z - this.z;
        const l = Math.hypot(dx, dz) || 1;
        const a = Math.atan2(-dx, -dz) - this.yaw + ox;
        this.yaw += Math.atan2(sin(a), cos(a)) * Math.min(1, dt * 3.0);
        this.pitch = c7.ease(this.pitch, Math.atan2(t.y - this.y - this.eye(), l) + oy, 4.6, dt);
      } else if (!this.locked) {
        this.yaw += Math.atan2(sin(inp.base - this.yaw), cos(inp.base - this.yaw)) * Math.min(1, dt * 1.8);
        this.pitch = c7.ease(this.pitch, -0.10, 2, dt);
      } else {
        this.yaw += ox * dt * 4;
        this.pitch += oy * dt * 4;
      }
      if (!this.dead && !inp.freeze && (G.held.action || (G.mouseDown && this.locked) || S.trigger > 0)) this.attack(dt);
      this.weapon(dt);
      this.fire.update(dt);
      this.smoke.update(dt);
      this.flash.intensity *= Math.exp(-dt * 26);
      if (this.dead) this.dead += dt;
      this.v = 0.6;
      this.bob = 0;
      this.apply(dt, inp);
    }
  }

  // a truck: body and wheels, at (s, d) along the track
  class Wagen {
    constructor(S, name, o) {
      const T = c7.T;
      Object.assign(this, { S, name, r: 0.44, w: 0.95, l: 2.5, hp: 1, s: 0, d: 0, v: 0, psi: 0, roll: 0, spin: 0, q: {}, ...o });
      this.g = new T.Group();
      this.body = new T.Group();
      this.body.add(c7.model("r_kenia", name));
      this.g.add(this.body);
      this.wheels = o.at.map(([x, z, rear]) => {
        const m = c7.model("r_kenia", name + "wiel");
        const h = new T.Group();
        h.add(m);
        h.position.set(x, this.r, z);
        this.g.add(h);
        return { h, m, x, z, rear, hp: this.hp, p: new T.Vector3() };
      });
      this.g.traverse((x) => x.isMesh && (x.castShadow = x.receiveShadow = true));
      S.scene.add(this.g);
    }
    reset(s, d) {
      Object.assign(this, { s, d, v: 0, psi: 0, vlucht: 0, roll: 0, st: "rij", t: 0, dn: 0, dT: 0, off: 0, gooi: 2.5 + R() * 2, net: 5 + R() * 3, ram: 5, vy: 0, lean: 0 });
      this.wheels.forEach((w) => ((w.hp = this.hp), (w.h.scale.set(1, 1, 1)), (w.flat = 0)));
      this.body.rotation.set(0, 0, 0);
      this.g.visible = true;
    }
    get flat() {
      return this.wheels.filter((w) => w.hp <= 0).length;
    }
    place(dt, t, lnd) {
      const q = this.S.path.at(this.s, this.d, this.q);
      let y = q.y;
      if (abs(this.d) > HW + 1) y = c7.lerp(q.y, lnd.h(q.x, q.z), c7.smooth(HW + 1, HW + 5, abs(this.d)));
      this.g.position.set(q.x, y, q.z);
      this.g.rotation.set(Math.asin(c7.clamp(q.ty || 0, -0.4, 0.4)), q.yaw - this.psi, 0, "YXZ");
      this.spin += (this.v * dt) / this.r;
      const k = Math.min(1, this.v / 12);
      let rx = 0;
      let rz = 0;
      for (const w of this.wheels) {
        w.m.rotation.x = -this.spin;
        if (w.hp <= 0) {
          w.flat = c7.ease(w.flat, 1, 6, dt);
          w.h.scale.set(1 + 0.18 * w.flat, 1 - 0.24 * w.flat, 1);
          w.h.position.y = this.r * (1 - 0.24 * w.flat);
          rz += Math.sign(w.x) * -0.035 * w.flat;
          rx += Math.sign(w.z) * 0.012 * w.flat;
        } else w.h.position.y = this.r;
        w.h.getWorldPosition(w.p);
      }
      this.body.rotation.set(rx + 0.006 * k * sin(t * 13 + this.s), 0, rz + 0.012 * k * sin(t * 7.3 + this.d));
      this.body.position.y = 0.02 * k * sin(t * 17);
      this.g.rotation.z = this.roll;
      this.g.position.y += abs(sin(this.roll)) * this.w * 0.8;
    }
  }

  const L = (G.c9level4 = c7.fpsLevel({
    title: "Level 4: De stropers (74 jaar)",
    intro: `<b>Kenia.</b> Stropers hebben een <b>babyolifant</b> gevangen! Henk rijdt de jeep, jij staat achterop met de bandenschieter.<br>
      <b>Muis</b> = richten (klik eerst in het beeld), of laat het richten vanzelf gaan met de toetsen · <b>spatie / klik</b> = schieten · <b>R</b> = laden.<br>
      <b>← →</b> = Henk laten uitwijken · <b>↑ ↓</b> = dichterbij of meer afstand. Schiet de <b>banden</b> lek, niet de mensen! Ontwijk kisten en netten, en red het olifantje vóór de grens.`,
    next: "c9level5",
    needs: { tex: ["meadow", "dirt", "rock", "sand", "wood", "leather", "fabric", "bark", "grass", "z_staal"], packs: ["r_kenia", "r_groen", "r_mens_a", "r_mens_c", "r_mens_d", "z_wapens", "z_bloed", "flora"], sky: "z_oogst" },
    fov: 62,
    near: 0.06,
    far: 9000,
    hud: {},

    build(S) {
      const T = c7.T;
      c7.light(S, { sky: "z_oogst", horizon: true, haze: 10, rot: 0.6, density: 0.0011, sunI: 3.3, envI: 0.95, expo: 1.03, shadowSize: 44, ground: [0.3, 0.22, 0.12] });
      S.tint = [1.06, 0.99, 0.90];
      const q = {};
      const flat = c7.route(BITS, {});
      const hill = (x, z) => 4.5 * sin(x / 160 + 1) * sin(z / 210) + 1.6 * sin(x / 61 + z / 83) + 0.5 * sin(x / 23) * sin(z / 29 + 2);
      const ys = [];
      for (let s = 0; s <= flat.len; s += 4) ys.push(hill(flat.at(s, 0, q).x, q.z));
      const sm = ys.map((_, i) => {
        let a = 0;
        let n = 0;
        for (let k = -7; k <= 7; k++) if (ys[i + k] !== undefined) (a += ys[i + k]), n++;
        return a / n;
      });
      const path = (S.path = c7.route(BITS, { hill: (s) => sm[Math.min(sm.length - 1, s / 4)] }));
      let x0 = 1e9;
      let x1 = -1e9;
      let z0 = 1e9;
      let z1 = -1e9;
      for (let s = 0; s <= path.len; s += 20) {
        path.at(s, 0, q);
        (x0 = Math.min(x0, q.x)), (x1 = Math.max(x1, q.x)), (z0 = Math.min(z0, q.z)), (z1 = Math.max(z1, q.z));
      }
      const M = 330;
      const st = 7;
      const box = { x0: Math.floor((x0 - M) / st) * st, x1: Math.ceil((x1 + M) / st) * st, z0: Math.floor((z0 - M) / st) * st, z1: Math.ceil((z1 + M) / st) * st, step: st };
      const land = (S.lnd = c7.roadLand(path, { ...box, base: hill, flat: 8, reach: 60, sink: 0.22 }));
      const mat = c7.terrainMat({ layers: [{ tex: "meadow", uv: 0.34, far: 0.11, tint: [3.0, 1.55, 0.62] }, { tex: "dirt", uv: 0.36, far: 0.17, tint: [1.5, 0.98, 0.66] }, { tex: "grass", uv: 0.3, far: 0.12, tint: [2.6, 1.42, 0.62] }], sv: false, bump: 1.1 });
      c7.ground(S, {
        ...box, block: 56, mat, h: land.h,
        w: (x, z, W) => {
          const n = sin(x * 0.031 + 2 * sin(z * 0.021)) * sin(z * 0.037 + 1);
          W[1] = Math.max(c7.smooth(0.45, 0.9, n), c7.smooth(13, 5, land.d(x, z)) * 0.85);
          W[2] = (1 - W[1]) * c7.smooth(0.1, -0.6, n);
          W[0] = 1 - W[1] - W[2];
        },
      });
      const cx = (x0 + x1) / 2;
      const cz = (z0 + z1) / 2;
      c7.ground(S, { x0: cx - 7000, z0: cz - 7000, x1: cx + 7000, z1: cz + 7000, step: 200, block: 70, mat, h: (x, z) => (x > box.x0 + 40 && x < box.x1 - 40 && z > box.z0 + 40 && z < box.z1 - 40 ? -45 : hill(x, z) * 0.6 - 3 + 34 * Math.max(0, sin(x / 900 + 1) * sin(z / 1100)) * c7.smooth(500, 2200, Math.hypot(x - cx, z - cz))), w: (x, z, W) => (W[0] = 1) });
      const D = [0, 1, 0, 0];
      const E = [0.5, 0.5, 0, 0];
      // two ruts in red earth
      c7.ribbon(S, path, { mat, block: 200, cols: [{ d: -HW - 3, y: -0.25, w: E }, { d: -HW, y: 0.02, w: D }, { d: -1.9, y: 0.06, w: D }, { d: -1.3, y: -0.03, w: D }, { d: -0.7, y: 0.07, w: [0.35, 0.65, 0, 0] }, { d: 0.7, y: 0.07, w: [0.35, 0.65, 0, 0] }, { d: 1.3, y: -0.03, w: D }, { d: 1.9, y: 0.06, w: D }, { d: HW, y: 0.02, w: D }, { d: HW + 3, y: -0.25, w: E }] });

      const rnd = c7.rng(74);
      S.lods = [];
      const put = (name, s, d, ry = 0, dy = 0, pack = "r_kenia") => {
        const m = c7.model(pack, name);
        path.at(s, d, q);
        m.position.set(q.x, (abs(d) > HW + 1 ? land.h(q.x, q.z) : q.y) + dy, q.z);
        m.rotation.y = q.yaw + ry;
        m.traverse((o) => o.isMesh && (o.castShadow = o.receiveShadow = true));
        S.scene.add(m);
        return m;
      };
      const spread = (pack, name, items, o = {}) => items.length && S.lods.push(c7.scatter({ near: c7.model(pack, name), far: o.far ? c7.model(pack, o.far) : null, items, cell: o.cell || 80, lod: o.lod || 120, max: o.max || 600, cast: o.cast }));
      put("poortpark", 52, 0);
      // plants: umbrella trees, thorn bushes, grass by the metre
      const P_ = { acacia: [], doorn: [], savanne: [], termiet: [], rots1: [], rots2: [] };
      const W_ = box.x1 - box.x0;
      const Z_ = box.z1 - box.z0;
      const n = Math.round((W_ * Z_) / 520);
      for (let i = 0; i < n; i++) {
        const x = box.x0 + rnd() * W_;
        const z = box.z0 + rnd() * Z_;
        const d = land.d(x, z);
        const k = rnd();
        const y = land.h(x, z);
        const wood = sin(x / 110 + 3) * sin(z / 90);
        if (k < 0.17 + 0.12 * wood && d > 12.5) P_.acacia.push(c7.mtx(x, y - 0.15, z, rnd() * 6, 0.75 + rnd() * 0.6));
        else if (k < 0.55 && d > 11) P_.doorn.push(c7.mtx(x, y - 0.1, z, rnd() * 6, 0.8 + rnd() * 1.0));
        else if (k < 0.585 && d > 11) P_.termiet.push(c7.mtx(x, y - 0.1, z, rnd() * 6, 0.7 + rnd() * 0.9));
        else if (k < 0.60 && d > 17) for (let j = 0; j < 4; j++) P_.rots1.push(c7.mtx(x + (rnd() - 0.5) * 9, y - 0.2 + (j === 3 ? 2.2 : 0), z + (rnd() - 0.5) * 9, rnd() * 6, 0.9 + rnd() * 1.0));
      }
      for (let s = 4; s < path.len; s += 0.24)
        for (const sd of [-1, 1]) {
          const a = HW + 1.2 + rnd() ** 1.7 * 34;
          path.at(s, sd * a, q);
          if (land.d(q.x, q.z) > HW + 0.9) P_.savanne.push(c7.mtx(q.x, land.h(q.x, q.z) - 0.03, q.z, rnd() * 6, 0.8 + rnd() * 0.9));
        }
      // things in the way: rocks beside the ruts
      S.obst = [];
      for (let s = 260; s < END - 60; s += 95 + rnd() * 90) {
        const sd = rnd() < 0.5 ? -1 : 1;
        const d = sd * (1.8 + rnd() * 4.6);
        path.at(s, d, q);
        const big = rnd() < 0.6;
        if (big) P_.rots2.push(c7.mtx(q.x, q.y + 0.12, q.z, rnd() * 6, 0.85 + rnd() * 0.25));
        else P_.termiet.push(c7.mtx(q.x, q.y - 0.05, q.z, rnd() * 6, 0.75));
        S.obst.push({ s, d, w: big ? 0.75 : 0.62, l: 0.8, why: big ? "Tegen een rots gereden" : "Tegen een termietenheuvel gereden" });
      }
      spread("r_groen", "acacia", P_.acacia, { far: "acacia_ver", cell: 90, lod: 75, max: 900 });
      spread("r_groen", "doorn", P_.doorn, { lod: 170, max: 170 });
      spread("r_groen", "savanne", P_.savanne, { cell: 30, lod: 58, max: 58, cast: false });
      spread("r_kenia", "termiet", P_.termiet, { lod: 260, max: 260 });
      spread("r_kenia", "rots1", P_.rots1, { lod: 500, max: 500 });
      spread("r_kenia", "rots2", P_.rots2, { lod: 200, max: 200 });
      S.lods.forEach((l) => S.scene.add(l));
      // the mountain
      const k = c7.model("r_kenia", "kilimanjaro");
      const far = path.at(path.len * 0.7, 0, {});
      k.position.set(far.x + 900, -60, far.z - 5600);
      k.scale.set(4300, 4300, 5600);
      k.traverse((o) => {
        if (!o.isMesh) return;
        o.frustumCulled = false;
        o.material = o.material.clone();
        o.material.vertexColors = true;
        o.material.fog = false;
        o.material.color.setRGB(0.80, 0.78, 0.80);
        o.material.emissive.setRGB(0.40, 0.34, 0.34);
        o.material.emissiveIntensity = 0.22;
      });
      S.scene.add(k);
      // the border
      for (const sd of [-1, 1]) put("rots1", END + 6, sd * 9, sd, 0);

      // the jeep, Henk behind the wheel
      const j = (S.jeep = new T.Group());
      S.jb = new T.Group();
      S.jb.add(c7.model("r_kenia", "jeep"));
      j.add(S.jb);
      S.jw = [[-0.76, -1.28], [0.76, -1.28], [-0.76, 1.28], [0.76, 1.28]].map(([x, z]) => {
        const m = c7.model("r_kenia", "jeepwiel");
        const h = new T.Group();
        h.add(m);
        h.position.set(x, 0.42, z);
        j.add(h);
        return { h, m, front: z < 0 };
      });
      S.hk = c7.model("r_mens_c", "henkzit");
      S.hk.position.set(0.40, 0.61, 0.20);
      S.hk.traverse((x) => x.isMesh && (x.material.vertexColors = true));
      S.jb.add(S.hk);
      j.traverse((x) => x.isMesh && ((x.castShadow = x.receiveShadow = true), (x.frustumCulled = false)));
      S.scene.add(j);

      const pk = [[-0.80, -1.55, 0], [0.80, -1.55, 0], [-0.80, 1.45, 1], [0.80, 1.45, 1]];
      S.wag = [0, 1, 2].map((i) => new Wagen(S, "stropers", { at: pk, i, need: 2, hp: 2 }));
      S.big = new Wagen(S, "vracht", { at: [[-0.95, -2.55, 0], [0.95, -2.55, 0], [-0.95, 2.9, 1], [0.95, 2.9, 1]], r: 0.55, w: 1.2, l: 4.3, hp: 4, i: 3, need: 2 });
      S.wag.push(S.big);
      S.hek = c7.model("r_kenia", "vrachthek");
      S.hek.position.set(0, 1.27, 4.4);
      S.slot = c7.model("r_kenia", "slot");
      S.slot.position.set(0, 2.35, 4.52);
      for (const m of [S.hek, S.slot]) (m.traverse((o) => o.isMesh && (o.castShadow = true)), S.big.body.add(m));
      S.folk = new c7.Folk(S, ["stroper", "stroper2", "ranger", "henk"], 14);
      // two men in every pick-up, three on the big one
      S.crew = [];
      S.wag.forEach((w, i) => {
        const l = i < 3 ? [[-0.45, 0.93, 1.1], [0.45, 0.93, 1.9]] : [[-0.5, 3.47, 0.6], [0.55, 3.47, 2.6]];
        l.forEach(([x, y, z], m) => S.crew.push(Object.assign(S.folk.add({ n: (i + m) % 2 ? "stroper" : "stroper2" }), { w, at: new T.Vector3(x, y, z), m, th: 0 })));
      });
      S.ranger = S.folk.add({ n: "ranger", pose: "zwaai" });
      path.at(47, 4.4, q);
      Object.assign(S.ranger, { x: q.x, y: q.y, z: q.z, yaw: q.yaw + PI });
      S.held = S.folk.add({ n: "henk", pose: "hoera", on: false });

      S.olif = new c7.Herd(S, "r_kenia", "olifant", 26, (p, t, e, tm) => {
        if (t.startsWith("oor")) e.y = (t === "oorL" ? 1 : -1) * (0.25 + 0.32 * sin(tm * (p.run ? 5 : 1.6) + p.k) + (p.boos ? -0.7 : 0));
        else if (t === "slurf") (e.x = (p.boos ? 0.9 : 0.05) + 0.16 * sin(tm * 1.3 + p.k)), (e.z = 0.14 * sin(tm * 0.9 + p.k * 2));
        else if (t === "staart") e.z = 0.3 * sin(tm * 2.1 + p.k);
        else c7.gait(p, t, e, 0.42);
      });
      S.zeb = new c7.Herd(S, "r_kenia", "zebra", 40, (p, t, e) => c7.gait(p, t, e, 0.75));
      S.gir = new c7.Herd(S, "r_kenia", "giraf", 16, (p, t, e) => c7.gait(p, t, e, 0.4));
      S.kalf = S.olif.add({ sc: 0.42, k: 1 });
      S.ren = Array.from({ length: 7 }, (_, i) => S.olif.add({ sc: i === 0 ? 1.0 : 0.72 + rnd() * 0.3, k: rnd() * 6, i, on: false }));
      for (const [s, d, m] of [[190, 34, 4], [900, -38, 4], [1400, 42, 3]]) for (let i = 0; i < m; i++) { path.at(s + rnd() * 22, d + rnd() * 16, q); S.olif.add({ x: q.x, y: land.h(q.x, q.z) - 0.05, z: q.z, yaw: rnd() * 6, sc: i === 1 ? 0.45 : 0.75 + rnd() * 0.3, k: rnd() * 6 }); }
      for (const [s, d] of [[330, -20], [345, -27], [980, 22], [1250, -24], [1262, -19], [2050, 24], [2420, -22], [2440, -28], [3100, 23]]) { path.at(s, d, q); S.gir.add({ x: q.x, y: land.h(q.x, q.z) - 0.05, z: q.z, yaw: rnd() * 6, sc: 0.85 + rnd() * 0.3, s, d }); }
      S.kud = CROSS.map((s, i) => ({ s, sd: i % 2 ? 1 : -1, l: Array.from({ length: 8 }, (_, m) => S.zeb.add({ sc: 0.95 + rnd() * 0.15, m, on: false })) }));

      const kist = c7.model("r_kenia", "kist");
      S.kist = Array.from({ length: 10 }, () => {
        const m = kist.clone();
        m.traverse((o) => o.isMesh && (o.castShadow = true));
        m.visible = false;
        S.scene.add(m);
        return { m, on: 0 };
      });
      S.netten = Array.from({ length: 3 }, () => {
        const m = c7.model("r_kenia", "net");
        const ring = new T.Mesh(S.track(new T.RingGeometry(0.88, 1, 40).rotateX(-PI / 2)), new T.MeshBasicMaterial({ color: new T.Color(2.4, 1.2, 0.3), transparent: true, opacity: 0.7, depthWrite: false }));
        m.visible = ring.visible = false;
        S.scene.add(m, ring);
        return { m, ring, on: 0 };
      });
      const im = c7.pack("common").img.sprites;
      S.dust = new c7.Particles(S, { max: 420, img: im, grid: 4, near: 1.5 });
      S.bits = new c7.Particles(S, { max: 120, img: im, grid: 4, near: 0.4 });
      S.me = new Schutter(S, { arms: ["safari"], eye: 1.62, mouseK: () => 0.8 });
      S.me.floor = () => S.gy || 0;
      S.nav = null;
      S.onRay = (o, d) => this.ray(S, o, d);
      S.onDead = () => L.lose((S.why || "De jeep is kapot") + ".", 1.6);
      this.reset(S);
      this.view(0, S, 0);
    },
    reset(S) {
      const c = S.cp || 0;
      const s = CPS[c];
      Object.assign(S, { fase: c, P: s + 20, vP: c ? V0 : 0, j: { s, d: 0, v: c ? V0 : 0, vd: 0, want: 17, hit: 0, spin: 0, bump: 0, roll: 0 }, netT: 0, said: c ? S.said || {} : {}, stopS: 0, klaar: 0, hekA: 0, hekV: 0, slotV: 0, intro: c ? 0 : 5.2, kap: 0, log: S.log || {}, why: "", rust: 2.5, over: 0 });
      S.wag.forEach((w, i) => w.reset(i < 3 && (i < 1 ? c > 0 : c > 1) ? -100 : s + (c ? [24, 24, 40, c > 1 ? 24 : 62][i] : [34, 46, 57, 72][i]), i === 2 ? 2.4 : i === 1 && c ? -2 : 0));
      S.wag.forEach((w, i) => (w.klaar = i < 3 && (i < 1 ? c > 0 : c > 1)) && ((w.g.visible = false), (w.st = "weg")));
      S.crew.forEach((p) => ((p.on = !p.w.klaar), (p.vrij = 0), (p.th = 0)));
      S.kist.forEach((k) => ((k.on = 0), (k.m.visible = false)));
      S.netten.forEach((k) => ((k.on = 0), (k.m.visible = k.ring.visible = false)));
      S.kud.forEach((k) => ((k.on = 0), k.l.forEach((p) => (p.on = false))));
      S.ren.forEach((p) => ((p.on = c > 1), (p.s = s - 4 - p.i * 6), (p.d = (p.i % 2 ? 1 : -1) * (17 + ((p.i * 7) % 11))), (p.boos = 0)));
      S.kalf.vrij = 0;
      S.kalf.boos = 0;
      S.slot.visible = true;
      S.slot.position.set(0, 2.35, 4.52);
      S.held.on = false;
      S.dust.clear();
      S.bits.clear();
      const q = S.path.at(s, 0, {});
      S.me.put(q.x, q.z, q.yaw);
      S.by = q.yaw;
      S.me.pitch = -0.08;
    },
    begin(S) {
      if (S.fase === 0) H.say("De stropers!", "Parkwachter: “Ze hebben een olifantje! Houd ze tegen!”", 3400, "#ffe0a8");
      else H.say(["", "Nog twee pick-ups", "De vrachtwagen!"][S.fase], ["", "Schiet hun banden lek", "Daarin zit het olifantje"][S.fase], 2200, "#ffe0a8");
    },
    // the tyres that count now
    doel(S) {
      if (S.fase === 0) return [S.wag[0]];
      if (S.fase === 1) return [S.wag[1], S.wag[2]].filter((w) => w.st !== "weg");
      return S.big.st === "stil" || S.big.st === "rem" ? [] : [S.big];
    },
    banden(S) {
      const l = [];
      for (const w of this.doel(S))
        for (const b of w.wheels) {
          if (b.hp <= 0) continue;
          // the front ones only count when you can see them from the side
          const seen = b.rear || w.s < S.j.s + 3;
          if (seen && (w.i === 3 ? b.rear : true)) l.push(b);
        }
      return l;
    },
    ray(S, o, d) {
      const v = new c7.T.Vector3();
      let best = null;
      const test = (p, r, f) => {
        v.set(p.x - o.x, p.y - o.y, p.z - o.z);
        const t = v.dot(d);
        if (t < 1 || t > 170) return;
        const m = Math.sqrt(Math.max(0, v.lengthSq() - t * t));
        if (m > r + t * 0.004) return;
        if (!best || t - f.pri < best.t - best.pri) best = { t, m, ...f };
      };
      for (const w of this.doel(S)) for (const b of w.wheels) if (b.hp > 0 && (w.i < 3 || b.rear)) test(b.p, S.me.locked ? 0.52 : 0.60, { pri: 6, b, w });
      if (S.big.st === "stil" && !S.open) test(S.slotP || S.slot.getWorldPosition((S.slotP = new c7.T.Vector3())), 0.34, { pri: 3, slot: 1 });
      for (const k of S.kist) if (k.on) test(k.m.position, 0.65, { pri: 1, k });
      for (const p of S.crew) if (p.on) test({ x: p.x, y: p.y + 1.1, z: p.z }, 0.35, { pri: 0, p });
      for (const p of S.olif.all) if (p.on && p !== S.kalf) test({ x: p.x, y: p.y + 2 * p.sc, z: p.z }, 1.1 * p.sc, { pri: 0, dier: 1 });
      if (!best) return;
      const at = { x: o.x + d.x * best.t, y: o.y + d.y * best.t, z: o.z + d.z * best.t };
      if (best.b) {
        best.b.hp--;
        const leeg = best.b.hp <= 0;
        for (let i = 0; i < (leeg ? 14 : 6); i++) S.bits.add({ ...at, vx: (R() - 0.5) * 5, vy: 1 + R() * 3, vz: (R() - 0.5) * 5, grav: 7, life: 0.7, size: 0.07 + R() * 0.06, col: [0.03, 0.03, 0.03], a: 0.95, cell: 0 });
        for (let i = 0; i < 8; i++) S.dust.add({ ...at, vx: (R() - 0.5) * 3, vy: 0.6 + R(), vz: (R() - 0.5) * 3, drag: 1.5, life: 0.9, size: 0.3, grow: 1.5, col: [0.75, 0.73, 0.70], a: 0.45, cell: 0 });
        S.mark = 0.35;
        best.w.vlucht = 4.2 + R() * 1.6;
        if (!leeg) H.say("RAAK!", best.b.hp > 1 ? `Nog ${best.b.hp} keer op die band` : "Nog één keer op die band", 900, "#ffd98a");
        else if (best.w.flat < best.w.need) H.say("PSSSSST!", "Eén band lek!", 1100, "#a8ffb0");
        if (best.w.flat >= best.w.need) this.uit(S, best.w);
      } else if (best.slot) {
        S.open = 1;
        S.slotV = 0.1;
        S.mark = 0.35;
      } else if (best.k) {
        this.stuk(S, best.k);
        S.mark = 0.25;
      } else if (best.p) c7.once(S, "mens" + ((S.me.wt / 6) | 0), "Niet op mensen!", "Henk: “De BANDEN! We zijn geen boeven!”", 1500, "#ff9a7a");
      else if (best.dier) c7.once(S, "dier" + ((S.me.wt / 6) | 0), "Voorzichtig!", "Henk: “Niet op de olifanten!”", 1500, "#ff9a7a");
    },
    uit(S, w) {
      w.t = 0;
      if (w.i === 3) {
        w.st = "rem";
        H.say("HIJ STOPT!", "De olifanten versperren de weg!", 2600, "#a8ffb0");
        return;
      }
      w.st = "weg";
      w.sd = Math.sign(w.d - S.j.d) || (R() < 0.5 ? -1 : 1);
      H.say(["DE EERSTE IS ERAF!", "NOG ÉÉN PICK-UP!", "NOG ÉÉN PICK-UP!"][w.i], ["Henk: “Heb je dat gezien? Mooi gestuurd hè!”", "", ""][w.i], 2000, "#a8ffb0");
      const over = S.wag.slice(1, 3).every((x) => x.st === "weg");
      if (w.i === 0) (S.fase = 1), (S.cp = Math.max(S.cp || 0, 1)), (S.rust = 3.5);
      else if (over && S.fase === 1) {
        S.fase = 2;
        S.cp = 2;
        S.rust = 4;
        S.ren.forEach((p) => ((p.on = true), (p.s = S.j.s - 46 - p.i * 6)));
        H.say("DE VRACHTWAGEN!", "Kijk! De hele kudde rent met ons mee!", 2800, "#ffe0a8");
      }
    },
    stuk(S, k) {
      k.on = 0;
      k.m.visible = false;
      const p = k.m.position;
      for (let i = 0; i < 16; i++) S.bits.add({ x: p.x, y: p.y, z: p.z, vx: (R() - 0.5) * 8, vy: 1 + R() * 5, vz: (R() - 0.5) * 8, grav: 10, life: 0.8, size: 0.07 + R() * 0.10, spin: 6, col: [0.45, 0.28, 0.14], a: 1, cell: 8 });
      for (let i = 0; i < 5; i++) S.dust.add({ x: p.x, y: p.y, z: p.z, vx: (R() - 0.5) * 3, vy: 1, vz: (R() - 0.5) * 3, drag: 1.4, life: 1, size: 0.5, grow: 1.4, col: [0.6, 0.45, 0.32], a: 0.4, cell: 0 });
    },
    // Henk drives, you say which way
    rijd(dt, S, t) {
      const j = S.j;
      const inp = c7.ride();
      const go = S.intro <= 0;
      j.want = c7.ease(j.want, 17 - (inp.gas ? 6 : 0) + (inp.brake ? 11 : 0), 1.6, dt);
      // the convoy sets the pace, but it never gets out of reach
      const stop = S.big.st === "rem" || S.big.st === "stil";
      const back = S.P - j.s;
      let vp = V0 + 1.4 * sin(t * 0.23) - c7.smooth(30, 60, back) * 6;
      if (!go) vp = S.intro < 1.2 ? 7 : 5.5;
      S.vP = c7.ease(S.vP, vp, 1.2, dt);
      S.P += S.vP * dt;
      j.hit = Math.max(0, j.hit - dt);
      let v = S.vP + (S.P - j.want - j.s) * 0.55;
      v = c7.clamp(v, go ? 7 : 0, 24.5);
      if (S.intro > 1.2) v = 0;
      if (stop) {
        // up to a good distance behind the cage
        const g = S.big.s - 14.5 - j.s;
        v = c7.clamp(g * 0.9, 0, 15);
      }
      if (j.hit > 0) v *= 0.55;
      j.v = c7.ease(j.v, v, v < j.v ? 2.4 : 1.1, dt);
      j.s += j.v * dt;
      const k = Math.min(1, j.v / 9);
      const wob = 0.45 * sin(t * 0.61) + 0.3 * sin(t * 1.13 + 2);
      j.vd = c7.ease(j.vd, (inp.steer * 6.2 + (go ? wob * 0.6 : 0)) * k, 4.5, dt);
      if (stop && j.v < 8) j.vd = c7.ease(j.vd, -j.d * 0.8, 3, dt);
      j.d += j.vd * dt;
      if (abs(j.d) > LIM) (j.d = Math.sign(j.d) * LIM), (j.vd = 0);
      j.rough = Math.min(1, j.v / 14) * (abs(j.d) > HW ? 2.2 : 1);
      // in the way
      if (j.hit <= 0 && !stop && go)
        for (const o of S.obst)
          if (abs(o.s - j.s - 0.4) < o.l + 1.7 && abs(o.d - j.d) < o.w + 0.78) {
            this.klap(S, 12, o.why, "BONK!");
            j.vd = Math.sign(j.d - o.d || 1) * 5;
            break;
          }
    },
    klap(S, n, why, txt) {
      const j = S.j;
      if (j.hit > 0) return;
      j.hit = 0.9;
      j.bump = 1;
      S.shake = 1.6;
      S.why = why;
      (S.log ||= {})[why] = (S.log[why] || 0) + n;
      S.me.hurt(n / 1.35, null);
      S.me.safe = 0;
      if (txt) H.say(txt, "", 800, "#ff9a7a");
    },
    wagens(dt, S, t) {
      const j = S.j;
      const go = S.intro <= 0;
      S.rust -= dt;
      const doel = this.doel(S);
      S.wag.forEach((w) => {
        if (w.klaar) return;
        w.t += dt;
        if (w.st === "weg") {
          // off the track, on its side, in a cloud of dust
          w.v = Math.max(0, w.v - (w.t < 0.8 ? 5 : 11) * dt);
          w.s += w.v * dt * cos(w.psi);
          w.psi = c7.ease(w.psi, w.sd * 0.75, 1.6, dt);
          w.d += w.v * sin(w.psi) * dt;
          const kan = w.i === 0 ? 1.45 : 0.10;
          w.roll = c7.ease(w.roll, -w.sd * kan * c7.smooth(0.9, 1.9, w.t), 5, dt);
          if (w.v > 1) for (let i = 0; i < 2; i++) this.stof(S, w, 1.6, 0.6);
          if (w.s < j.s - 90) (w.klaar = 1), (w.g.visible = false);
        } else if (w.st === "rem" || w.st === "stil") {
          w.v = Math.max(0, w.v - 5.2 * dt);
          w.s += w.v * dt;
          w.d = c7.ease(w.d, 0, 0.8, dt);
          if (w.v > 2) this.stof(S, w, 1.8, 0.6);
          if (w.v <= 0 && w.st === "rem") {
            w.st = "stil";
            w.t = 0;
            S.stopS = w.s;
          }
          if (w.st === "stil" && w.t > 1.2) c7.once(S, "slot", "Schiet het slot open!", "Achterop de kooi hangt een geel slot", 3000);
        } else {
          const cur = doel.includes(w);
          const n = doel.indexOf(w);
          let gap = cur ? (n > 0 && doel.length > 1 ? 13 : 0) : 26 + 16 * (w.i - (S.fase === 0 ? 0 : S.fase === 1 ? 1 : 2));
          w.dT -= dt;
          if (w.dT <= 0) (w.dT = 1.6 + R() * 2.2), (w.dn = (R() - 0.5) * (w.i === 3 ? 4.5 : 7.5));
          let want = w.dn;
          // rocks: they know the way
          for (const o of S.obst) if (o.s > w.s && o.s - w.s < 26 && abs(want - o.d) < w.w + o.w + 0.5) want = o.d + (o.d > 0 ? -1 : 1) * (w.w + o.w + 0.9);
          let rate = 1.5;
          w.vlucht = Math.max(0, w.vlucht - dt);
          if (w.vlucht > 0) gap += 20;
          let ts = S.P + gap;
          // one of them drops back and tries to push you off the track
          if (S.fase === 1 && cur && go && w.i === 2 - (S.wag[2].st === "weg" ? 1 : 0)) {
            w.ram -= dt;
            if (w.ram < 0 && w.ram > -3.4) {
              ts = j.s + 0.6;
              w.sd ||= j.d > 0 ? -1 : 1;
              want = c7.clamp(j.d + w.sd * 3.5, -LIM - 1, LIM + 1);
              rate = 3;
              if (abs(w.s - j.s) < 9) c7.once(S, "ram" + S.ramN, "HIJ GAAT RAMMEN!", w.sd > 0 ? "Hij komt van RECHTS! Wijk uit!" : "Hij komt van LINKS! Wijk uit!", 1300, "#ff9a6a");
              if (abs(w.s - j.s) > 3) w.ram = Math.max(w.ram, -2.0);
            } else if (w.ram <= -3.4 && w.ram > -4.4) {
              ts = j.s + 0.6;
              want = (w.rd ??= j.d);
              rate = 5.5;
              if (abs(w.d - j.d) < 2.05 && abs(w.s - j.s) < 4.4) {
                this.klap(S, 15, "Van de weg geramd", "RAM!");
                j.vd = -w.sd * 8;
                w.ram = -4.4;
              }
            } else if (w.ram <= -4.4) (w.ram = 7 + R() * 3), (w.sd = 0), (w.rd = undefined), (S.ramN = (S.ramN || 0) + 1);
          }
          w.d += c7.clamp((want - w.d) * rate, -4.6, 4.6) * dt;
          w.psi = c7.ease(w.psi, c7.clamp((want - w.d) * rate, -4.6, 4.6) / 17, 5, dt);
          const lek = w.flat;
          let v = S.vP + c7.clamp((ts - w.s) * 0.6, -8.5, 7) - (lek ? 0.6 : 0);
          w.v = c7.ease(w.v, Math.max(0, v), 2.2, dt);
          // never through each other or through you
          for (const o of S.wag) if (o !== w && o.st === "rij" && o.s > w.s && o.s - w.s < o.l + w.l + 1.2 && abs(o.d - w.d) < 2.4) w.v = Math.min(w.v, o.v * 0.9);
          w.s += w.v * dt;
          if (w.s < j.s + 5.5 && w.s > j.s - 3 && abs(w.d - j.d) < 1.9 && w.ram >= 0) w.s = j.s + 5.5;
          w.d += lek * 0.5 * sin(t * 9) * dt;
          if (R() < dt * 26) this.stof(S, w, 1.0, cur ? 0.13 : 0.30);
          if (cur && go && S.rust < 0) this.gooi(dt, S, w, t, doel.length);
        }
        w.place(dt, t, S.lnd);
      });
    },
    stof(S, w, sz, a) {
      const b = w.wheels[2 + ((R() * 2) | 0)];
      S.dust.add({ x: b.p.x + (R() - 0.5) * 0.6, y: b.p.y - 0.1, z: b.p.z + (R() - 0.5) * 0.6, vx: (R() - 0.5) * 1.5, vy: 0.5 + R() * 0.8, vz: (R() - 0.5) * 1.5, drag: 0.8, life: 1.7 + R() * 0.8, size: 0.35 * sz, grow: 1.1 * sz, col: [0.62, 0.42, 0.27], a, cell: (R() * 4) | 0 });
    },
    // boxes and nets from the back
    gooi(dt, S, w, t, n) {
      const j = S.j;
      const me = S.crew.filter((p) => p.w === w);
      const ram = w.ram < 0 && w.i < 3 && S.fase === 1;
      w.gooi -= dt * (n > 1 ? 0.75 : 1);
      if (w.gooi < 0.45 && !me[0].th && !ram) me[0].th = 0.9;
      if (w.gooi <= 0) {
        w.gooi = (w.i === 3 ? 1.9 : 2.3) + R() * 1.3;
        const k = S.kist.find((x) => !x.on);
        if (k && !ram && w.s - j.s > 8) {
          const p = me[0];
          Object.assign(k, { on: 1, s: w.s + w.l + 0.4 - 2 * w.l, d: w.d, y: p.at.y + 1.2, v: w.v * 0.75, vy: 2.2, vd: c7.clamp((j.d + (R() - 0.5) * 3 - w.d) * 0.75, -3.4, 3.4), rx: R() * 6, rz: R() * 6, t: 0 });
          k.m.visible = true;
          c7.once(S, "kist", "KISTEN!", "← → uitwijken, of schiet ze kapot", 1700, "#ff9a6a");
        }
      }
      if (S.fase === 0 && !S.said.kist) return;
      w.net -= dt * (n > 1 ? 0.7 : 1);
      if (w.i < 3 && w.net < 0.4 && !ram && !me[1].th) me[1].th = 0.8;
      if (w.i < 3 && w.net <= 0) {
        w.net = 5.5 + R() * 2.5;
        const k = S.netten.find((x) => !x.on);
        if (k && !ram) {
          const p = me[1];
          Object.assign(k, { on: 1, t: 0, d: j.d, x0: p.x, y0: p.y + 1.4, z0: p.z });
          k.m.visible = k.ring.visible = true;
          c7.once(S, "net", "EEN NET!", "Wijk uit! Weg uit de cirkel!", 1500, "#ff9a6a");
        }
      }
    },
    dingen(dt, S, t) {
      const j = S.j;
      const q = (S.q1 ||= {});
      for (const k of S.kist) {
        if (!k.on) continue;
        k.t += dt;
        k.s += k.v * dt;
        k.d += k.vd * dt;
        k.vy -= 12 * dt;
        k.y += k.vy * dt;
        S.path.at(k.s, k.d, q);
        if (k.y < 0.34) {
          k.y = 0.34;
          if (k.vy < -1.5) {
            k.vy *= -0.38;
            for (let i = 0; i < 4; i++) S.dust.add({ x: q.x, y: q.y + 0.1, z: q.z, vx: (R() - 0.5) * 3, vy: 0.8, vz: (R() - 0.5) * 3, drag: 1.2, life: 1, size: 0.4, grow: 1.2, col: [0.62, 0.42, 0.27], a: 0.4, cell: 0 });
          } else k.vy = 0;
          k.v *= Math.exp(-dt * 2.4);
          k.vd *= Math.exp(-dt * 2.4);
        }
        k.rx += dt * k.v * 0.55;
        k.rz += dt * k.vd;
        const rest = k.v < 1.2 && !k.vy;
        k.m.position.set(q.x, q.y + k.y, q.z);
        k.m.rotation.set(rest ? Math.round(k.rx / (PI / 2)) * (PI / 2) : -k.rx, q.yaw, rest ? 0 : k.rz, "YXZ");
        if (k.y < 1.9 && abs(k.s - j.s) < 2.2 && abs(k.d - j.d) < 1.22) {
          this.stuk(S, k);
          this.klap(S, 13, "Tegen een kist gereden", "KRAK!");
        }
        if (k.s < j.s - 12) (k.on = 0), (k.m.visible = false);
      }
      for (const k of S.netten) {
        if (!k.on) continue;
        k.t += dt / 1.45;
        S.path.at(j.s + 0.6, k.d, q);
        const e = Math.min(1, k.t);
        k.m.position.set(c7.lerp(k.x0, q.x, e), c7.lerp(k.y0, q.y + 1.5, e) + 3.2 * sin(e * PI), c7.lerp(k.z0, q.z, e));
        k.m.scale.setScalar(0.25 + 0.75 * c7.smooth(0, 0.6, e));
        k.m.rotation.set(0.3 * sin(t * 5), t * 2.2, 0.3 * cos(t * 6));
        k.ring.position.set(q.x, q.y + 0.14, q.z);
        k.ring.scale.setScalar(1.75);
        if (k.t >= 1) {
          if (abs(j.d - k.d) < 1.75) {
            S.netT = 1.7;
            this.klap(S, 7, "Gevangen in een net", "GEVANGEN!");
            j.hit = 0.3;
          }
          k.on = 0;
          k.m.visible = k.ring.visible = false;
        }
      }
      S.netT = Math.max(0, S.netT - dt);
    },
    dieren(dt, S, t) {
      const j = S.j;
      const q = (S.q2 ||= {});
      for (const k of S.kud) {
        if (!k.on && k.s - j.s < 88 && k.s - j.s > 20 && S.intro <= 0) {
          k.on = 1;
          k.l.forEach((p, i) => Object.assign(p, { on: true, s: k.s + (R() - 0.5) * 17, d: k.sd * (17 + i * 2.3 + R() * 3), v: 8.6 + R() * 1.6, hit: 0, run: 1 }));
          c7.once(S, "zeb" + k.s, "ZEBRA'S!", "Stuur eromheen", 1300);
        }
        if (k.on)
          for (const p of k.l) {
            if (!p.on) continue;
            p.d -= k.sd * p.v * dt;
            // a zebra is not stupid
            const vl = abs(p.s - j.s - 6) < 5 && abs(p.d - j.d) < 3.2 && !p.hit ? 0.25 : 1;
            if (vl < 1) p.d += k.sd * p.v * dt * 0.7;
            p.ph += dt * 13;
            S.path.at(p.s, p.d, q);
            Object.assign(p, { x: q.x, y: abs(p.d) > HW + 1 ? S.lnd.h(q.x, q.z) : q.y, z: q.z, yaw: q.yaw + (k.sd * PI) / 2 });
            p.y += abs(sin(p.ph)) * 0.09;
            if (!p.hit && abs(p.s - j.s) < 2.4 && abs(p.d - j.d) < 1.35) {
              p.hit = 1;
              this.klap(S, 9, "Tegen een zebra gebotst", "HIIIII!");
            }
            if (abs(p.d) > 70 && p.d * k.sd < 0) p.on = false;
          }
      }
      for (const p of S.gir.all) {
        const near = abs(p.s - j.s) < 46;
        p.run = c7.ease(p.run, near ? 1 : 0, 2, dt);
        if (p.run > 0.05) {
          p.ph += dt * 6 * p.run;
          p.d += Math.sign(p.d) * 4.5 * p.run * dt;
          p.s += 3 * p.run * dt;
          S.path.at(p.s, p.d, q);
          Object.assign(p, { x: q.x, y: S.lnd.h(q.x, q.z) - 0.05, z: q.z, yaw: q.yaw - Math.sign(p.d) * 0.95 });
        }
      }
      // the herd that wants its child back
      const B = S.big;
      const halt = B.st === "stil" || B.st === "rem";
      for (const p of S.ren) {
        if (!p.on) continue;
        const sd = Math.sign(p.d);
        let ts = j.s + 9 + ((p.i * 11) % 34) - 8;
        let td = sd * (15 + ((p.i * 7) % 11));
        let face = 0;
        if (halt) {
          const e = B.st === "stil" ? B.s : B.s + (B.v * B.v) / 10.4;
          ts = e + 12 + abs(((p.i * 5) % 7) - 3) * 1.6;
          td = p.s > e + 6 ? -7.5 + p.i * 2.7 : sd * 11;
          if (p.i === 0 && S.open) (ts = B.s + 5.2 + 2.2), (td = 5.0);
          // the mother walks round the truck to the back
          if (p.i === 0 && S.open) ts = p.d > 3.6 ? B.s - 7.5 : p.s;
          if (p.i === 0 && S.open && p.s < B.s - 6) (ts = B.s - 8.4), (td = 2.6);
        }
        const ds = ts - p.s;
        const dd = td - p.d;
        const m = halt ? (S.open ? 3.2 : 21) : 22;
        const vs = c7.clamp(ds * 0.9 + (halt ? 0 : j.v), halt ? -m : 5, m);
        const vd = c7.clamp(dd * 0.9, -5, 5);
        p.vs = c7.ease(p.vs || 0, vs, 2, dt);
        p.vd = c7.ease(p.vd || 0, vd, 2, dt);
        p.s += p.vs * dt;
        p.d += p.vd * dt;
        const v = Math.hypot(p.vs, p.vd);
        p.run = c7.clamp(v / 7, 0, 1);
        p.ph += dt * (2.2 + v * 0.42) * (v > 0.3 ? 1 : 0);
        S.path.at(p.s, p.d, q);
        p.x = q.x;
        p.z = q.z;
        p.y = (abs(p.d) > HW + 1 ? S.lnd.h(q.x, q.z) : q.y) - 0.04 + abs(sin(p.ph)) * 0.05 * p.run;
        if (v > 0.8) face = q.yaw - Math.atan2(p.vd, p.vs);
        else face = q.yaw + (halt ? (p.i === 0 && S.open ? 0.9 : PI) : 0);
        p.yaw += Math.atan2(sin(face - p.yaw), cos(face - p.yaw)) * Math.min(1, dt * 3);
        p.boos = halt && !S.open ? 1 : 0;
      }
      // the little one
      const K = S.kalf;
      if (!K.vrij) {
        const v = (S.v3 ||= new c7.T.Vector3()).set(0, 1.27, 2.0);
        B.body.localToWorld(v);
        Object.assign(K, { x: v.x, y: v.y, z: v.z, yaw: B.g.rotation.y + 0.25 * sin(t * 0.7), run: 0.12, ph: K.ph + dt * 3, on: B.g.visible });
      } else {
        // down the ramp, to mother
        K.vrij += dt;
        const e = K.vrij - 0.6;
        const s = c7.lerp(-2.0, -8.6, c7.smooth(0, 4.2, e));
        S.path.at(B.s + s, c7.lerp(0, 0.75, c7.smooth(2.2, 4.2, e)), q);
        K.x = q.x;
        K.z = q.z;
        K.y = q.y + (s > -4.4 ? 1.27 : 1.27 * Math.max(0, 1 - (-4.4 - s) / 1.75));
        K.run = e > 0 && e < 4.2 ? 0.8 : 0;
        K.ph += dt * 9 * K.run;
        K.yaw = q.yaw + PI - 0.6 * c7.smooth(3, 4.4, e);
        K.boos = e > 3.4 ? 1 : 0;
      }
    },
    bemanning(dt, S, t) {
      const v = (S.v4 ||= new c7.T.Vector3());
      const q = (S.q3 ||= {});
      for (const p of S.crew) {
        const w = p.w;
        if (w.klaar) {
          p.on = false;
          continue;
        }
        p.th = Math.max(0, p.th - dt);
        if ((w.st === "weg" && w.t > 1.5) || (w.st === "stil" && w.t > 0.6)) {
          if (!p.vrij) {
            p.vrij = 0.001;
            p.ps = w.s + (p.m ? -1.5 : 1);
            p.pd = w.d + (w.sd || (p.m ? 1 : -1)) * 2;
          }
          // away from there, with their hands on their heads
          p.vrij += dt;
          const sd = w.i === 3 ? (p.m ? 1 : -1) : w.sd;
          p.pd += sd * 4.2 * dt;
          p.ps -= 1.2 * dt;
          S.path.at(p.ps, p.pd, q);
          p.ph += dt * 11;
          Object.assign(p, { x: q.x, y: abs(p.pd) > HW + 1 ? S.lnd.h(q.x, q.z) : q.y, z: q.z, yaw: q.yaw - (sd * PI) / 2 - 0.25 * sd, pose: "bang", arm: undefined, armL: undefined, lean: 0 });
          if (p.vrij > 14) p.on = false;
          continue;
        }
        v.copy(p.at);
        w.body.localToWorld(v);
        const k = p.th > 0 ? sin((1 - p.th / 0.9) * PI) : 0;
        Object.assign(p, { x: v.x, y: v.y, z: v.z, yaw: w.g.rotation.y + PI + 0.25 * sin(t * 0.8 + p.m * 3), roll: w.g.rotation.z, pose: "staan", lean: 0.05 * sin(t * 3 + p.m), arm: 0.7 + 2.1 * k + 0.1 * sin(t * 5), armZ: 0.1, armL: p.m ? 0.9 : 0.7 + 2.1 * k, armLZ: -0.1 });
      }
    },
    view(dt, S, t) {
      const T = c7.T;
      const j = S.j;
      const q = (S.q0 ||= {});
      S.path.at(j.s, j.d, q);
      let y = q.y;
      if (abs(j.d) > HW) y = Math.max(y - 0.25, c7.lerp(q.y, S.lnd.h(q.x, q.z), c7.smooth(HW, HW + 3, abs(j.d))));
      const psi = Math.atan2(j.vd, Math.max(j.v, 5));
      const yaw = q.yaw - psi;
      const pitch = Math.asin(c7.clamp(q.ty || 0, -0.4, 0.4));
      S.jeep.position.set(q.x, y, q.z);
      S.jeep.rotation.set(pitch, yaw, 0, "YXZ");
      j.bump *= Math.exp(-dt * 5);
      const r = j.rough || 0;
      j.roll = c7.ease(j.roll, c7.clamp(j.vd * 0.013, -0.09, 0.09), 5, dt);
      const oy = (sin(t * 11) * 0.012 + sin(t * 17.3) * 0.007) * r - 0.10 * j.bump * abs(sin(t * 16));
      S.jb.position.y = oy;
      S.jb.rotation.set(sin(t * 6.1) * 0.006 * r + 0.02 * j.bump, 0, j.roll + sin(t * 7.7) * 0.006 * r);
      j.spin += (j.v * dt) / 0.42;
      for (const w of S.jw) (w.m.rotation.x = -j.spin), (w.h.rotation.y = w.front ? -psi * 1.6 : 0);
      S.hk.rotation.set(0.02 * sin(t * 3) * r, 0, -j.roll * 1.2);
      if (dt && j.v > 6 && R() < dt * 16) {
        const c = S.jeep.localToWorld(new T.Vector3(R() < 0.5 ? -0.7 : 0.7, 0.2, 1.9));
        S.dust.add({ x: c.x, y: c.y, z: c.z, vx: (R() - 0.5) * 1.5, vy: 0.6 + R(), vz: (R() - 0.5) * 1.5, drag: 0.8, life: 1.6, size: 0.5, grow: 1.4, col: [0.62, 0.42, 0.27], a: 0.3, cell: 0 });
      }
      // you, behind the roll bar
      S.jeep.updateMatrixWorld(true);
      const e = S.jb.localToWorld(new T.Vector3(-0.12, 1.01, 1.02));
      const me = S.me;
      me.x = e.x;
      me.y = e.y;
      me.z = e.z;
      S.gy = y;
      const dy = Math.atan2(sin(yaw - S.by), cos(yaw - S.by));
      S.by = yaw;
      let aim = null;
      if (S.big.st === "stil" && !S.open) aim = S.slot.getWorldPosition((S.slotP ||= new T.Vector3()));
      else if (S.intro <= 0 && S.netT <= 0) {
        let b = 1e9;
        for (const k of this.banden(S)) {
          const l = Math.hypot(k.p.x - me.x, k.p.z - me.z);
          if (l > 60) continue;
          const a = Math.atan2(-(k.p.x - me.x), -(k.p.z - me.z)) - me.yaw;
          const m = abs(Math.atan2(sin(a), cos(a))) * 30 + l * 0.5 - (k === S.aimAt ? 4 : 0);
          if (m < b) (b = m), (aim = k.p), (S.aimN = k);
        }
        S.aimAt = aim ? S.aimN : null;
      }
      const bz = S.netT > 0;
      if (dt || !S.ooit) me.update(dt, { dyaw: dy * (me.locked ? 1 : 1), base: yaw, aim: S.ended ? null : aim, rough: r, freeze: bz || S.intro > 0 || S.ended, roll: S.jb.rotation.z * 0.6, oz: 0, oy: 0 });
      S.ooit = 1;
      c7.follow(S, S.jeep.position);
      S.dust.update(dt);
      S.bits.update(dt);
      S.olif.draw(t);
      S.zeb.draw(t);
      S.gir.draw(t);
      S.folk.draw(t);
      const c = S.cam.getWorldPosition(new T.Vector3());
      S.lods.forEach((l) => l.lod(c));
    },
    idle(t, S, dt) {
      S.wag.forEach((w) => !w.klaar && w.place(0, t, S.lnd));
      this.dieren(0, S, t);
      this.bemanning(0, S, t);
      this.view(dt * 0.0001, S, t);
    },
    update(dt, S, t) {
      if (S.intro > 0) {
        S.intro -= dt;
        if (S.intro < 1.4) c7.once(S, "gas", "GAS, HENK!", "Henk: “Ik heb al veertig jaar mijn rijbewijs!”", 2200, "#ffd98a");
      }
      S.mark = Math.max(0, (S.mark || 0) - dt);
      this.rijd(dt, S, t);
      this.wagens(dt, S, t);
      this.dingen(dt, S, t);
      this.dieren(dt, S, t);
      this.bemanning(dt, S, t);
      // the lock falls, the cage opens
      if (S.open) {
        S.slotV += 9.8 * dt;
        S.slot.position.y -= S.slotV * dt;
        if (S.slot.position.y < 0.6) S.slot.visible = false;
        S.kap += dt;
        if (S.kap > 0.4) {
          S.hekV += 6 * dt;
          S.hekA = Math.min(2.18, S.hekA + S.hekV * dt);
          if (S.hekA >= 2.18 && !S.kalf.vrij) {
            S.kalf.vrij = 0.001;
            S.shake = 0.8;
            H.say("HIJ IS VRIJ!", "", 1800, "#a8ffb0");
          }
        }
        if (S.kalf.vrij > 4.6 && !S.klaar) {
          S.klaar = 1;
          H.say("SAMEN!", "Henk: “Ik huil niet. Er zit zand in mijn oog.”", 5000, "#ffe0a8");
          S.cp = 0;
          this.view(dt, S, t);
          return L.win(5.6);
        }
      }
      S.hek.rotation.x = S.hekA;
      if (S.P > END - 420 && S.big.st === "rij") c7.once(S, "grens", "DE GRENS!", "Nog vierhonderd meter! Snel!", 2200, "#ff9a6a");
      if (S.big.st === "rij" && S.P > END) {
        L.lose("De stropers zijn over de grens. Schiet sneller op de banden!", 1.4);
      }
      this.view(dt, S, t);
    },
    after(dt, S) {
      const t = S.t;
      S.slowT = (S.slowT || 0) + dt;
      if (S.me.dead) S.j.v = c7.ease(S.j.v, 0, 2, dt);
      S.j.s += S.j.v * dt * (S.me.dead ? 1 : 0);
      this.wagens(S.me.dead ? 0 : dt, S, t);
      this.dieren(dt, S, t);
      this.bemanning(dt, S, t);
      S.hek.rotation.x = S.hekA;
      this.view(dt, S, t);
    },
    over(ctx, S) {
      const W = G.W;
      // the tyres that you have to hit
      if (!S.ended && S.intro <= 0 && S.netT <= 0) {
        const v = new c7.T.Vector3();
        const show = (p, col, r) => {
          v.copy(p).project(S.cam);
          if (v.z > 1 || abs(v.x) > 1.1) return;
          const l = p.distanceTo(S.cam.getWorldPosition(new c7.T.Vector3()));
          const s = c7.clamp((r * 420) / l, 6, 46);
          const x = ((v.x + 1) / 2) * W;
          const y = ((1 - v.y) / 2) * G.H;
          ctx.strokeStyle = col;
          ctx.lineWidth = 2;
          ctx.beginPath();
          for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
            ctx.moveTo(x + a * s, y + b * s * 0.5);
            ctx.lineTo(x + a * s, y + b * s);
            ctx.lineTo(x + a * s * 0.5, y + b * s);
          }
          ctx.stroke();
        };
        for (const b of this.banden(S)) show(b.p, b === S.aimAt ? "rgba(255,200,90,0.95)" : "rgba(255,200,90,0.45)", 0.6);
        if (S.big.st === "stil" && !S.open && S.slotP) show(S.slotP, "rgba(255,220,90,0.95)", 0.4);
      }
      if (S.mark > 0) {
        ctx.strokeStyle = `rgba(160,255,170,${S.mark * 3})`;
        ctx.lineWidth = 3;
        ctx.beginPath();
        for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) ctx.moveTo(W / 2 + a * 8, G.H / 2 + b * 8), ctx.lineTo(W / 2 + a * 17, G.H / 2 + b * 17);
        ctx.stroke();
      }
      if (S.netT > 0) {
        ctx.strokeStyle = `rgba(222,205,160,${Math.min(0.9, S.netT * 1.6)})`;
        ctx.lineWidth = 5;
        ctx.beginPath();
        const o = 12 * sin(S.t * 9);
        for (let i = -4; i < 14; i++) {
          ctx.moveTo(i * 78 + o, -10);
          ctx.quadraticCurveTo(i * 78 + 150, G.H / 2 + o, i * 78 + 280, G.H + 10);
          ctx.moveTo(i * 78 + 280 - o, -10);
          ctx.quadraticCurveTo(i * 78 + 120, G.H / 2 - o, i * 78, G.H + 10);
        }
        ctx.stroke();
      }
      if (S.big.st === "rij") H.bar(ctx, W / 2 - 90, 30, 180, `GRENS  ${Math.max(0, Math.round((END - S.P) / 10) * 10)} m`, c7.clamp(1 - (S.P - CPS[S.fase]) / (END - CPS[S.fase]), 0, 1), "#ffd98a");
      const n = S.wag.filter((w) => w.st === "rij" || w.st === "rem").length;
      if (n) H.text(ctx, `Nog ${n} ${n === 1 ? "wagen" : "wagens"}`, W - 20, 32, 12, "#fff", "right", 700);
    },
    status: (S) => (S.klaar ? "Gered!" : `Wagen ${Math.min(4, 5 - S.wag.filter((w) => w.st === "rij").length)} van 4`),
  }));
  const def = L.def;
  void def;
})();
