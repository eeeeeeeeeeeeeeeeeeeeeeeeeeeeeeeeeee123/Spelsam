// Chapter 8, level 5 (65 years): on the old motorbike through a horde, to the ferry.
(() => {
  const c7 = G.c7;
  const H = c7.hud;
  const R = Math.random;
  const { sin, cos, PI, abs } = Math;
  const END = 3230;
  const RAMP = 1290; // foot of the car transporter
  const BLOCK = 880;
  const HELI = 2060;
  const NAMES = ["arbeider", "zakenman", "loopster", "boer", "kassa"];
  const FULL = ["arbeider", "zakenman", "loopster", "dikke", "kassa", "winter"];
  const PROF = [[-8, 0.02], [-2, 1.45], [7, 2.6], [7.6, 2.62]];
  const plank = (y) => {
    for (let i = 0; i < PROF.length - 1; i++) if (y <= PROF[i + 1][0]) return c7.lerp(PROF[i][1], PROF[i + 1][1], (y - PROF[i][0]) / (PROF[i + 1][0] - PROF[i][0]));
    return 0;
  };
  // how many of them there are along the road, 0..1
  const dens = (s) => 0.08 + 0.35 * c7.smooth(300, 700, s) + 0.3 * c7.smooth(1500, 1900, s) + 0.27 * c7.smooth(2350, 2700, s) - 0.5 * c7.smooth(END - 130, END - 40, s) - 0.25 * c7.smooth(RAMP - 160, RAMP - 40, s) * (1 - c7.smooth(RAMP + 60, RAMP + 200, s));

  G.c8level5 = c7.level({
    title: "Level 5: Dwars door de horde (65 jaar)",
    intro: `Eindelijk pensioen! En je hebt je oude motor nog. Aan het eind van de snelweg vertrekt het <b>veerpont</b> naar de overkant. Henk zit achterop.<br>
      <b>↑</b> gas · <b>↓</b> remmen, en als je stilstaat <b>achteruit</b> · <b>← →</b> sturen · <b>spatie</b> = <b>slaan met je wandelstok</b>, naar de kant waar er een staat.<br>
      Rijd om de wrakken heen. Hangt er een zombie aan je motor? <b>Meteen slaan!</b> En blijf rijden: achter je komt de hele horde.`,
    next: "c8level6",
    needs: { tex: ["asphalt", "grass", "dirt", "leather", "fabric", "bark", "concrete", "wood", "water", "z_staal", "z_golf", "z_baksteen", "z_stoppel"], packs: ["bike", "level4", "flora", "cars", "z_level4", "z_level5", "z_massa", "z_bloed", "z_wapens", "z_los", ...new Set([...NAMES, ...FULL])].map((n) => (["arbeider", "zakenman", "loopster", "boer", "kassa", "dikke", "winter"].includes(n) ? "z_" + n : n)), sky: "z_dageraad" },
    fov: 68,
    near: 0.06,
    far: 2600,

    build(S) {
      const T = c7.T;
      c7.light(S, { sky: "z_dageraad", horizon: true, haze: 5, rot: 2.766, density: 0.0034, sunI: 2.6, envI: 1.15, expo: 1.05, shadowSize: 34, ground: [0.14, 0.13, 0.08] });
      const n = Math.ceil((END + 60) / 4);
      const p = [];
      let x = 0;
      let z = 0;
      let h = 0;
      for (let i = 0; i <= n; i++) {
        const s = i * 4;
        p.push(x, 0.8 * sin(s / 190) + 0.5 * sin(s / 83 + 1), z);
        const ease = c7.smooth(0, 160, s) * (1 - c7.smooth(END - 260, END - 120, s)) * (1 - 0.8 * c7.smooth(RAMP - 190, RAMP - 80, s) * (1 - c7.smooth(RAMP + 80, RAMP + 190, s)));
        h += (0.0021 * sin(s / 210) + 0.0024 * sin(s / 118 + 2)) * 4 * ease;
        x += sin(h) * 4;
        z -= cos(h) * 4;
      }
      const path = (S.path = new c7.Path({ step: 4, p }));
      const tar = c7.terrainMat({ layers: [{ tex: "asphalt", uv: 0.45, far: 0.21, tint: [1.05, 1.02, 0.98] }, { tex: "grass", uv: 0.4, far: 0.13, tint: [1.05, 0.98, 0.7] }, { tex: "dirt", uv: 0.33, far: 0.19 }], sv: false });
      const mud = c7.rng(3);
      const wob = Array.from({ length: 900 }, () => mud());
      const dirt = (k) => (s) => wob[((s / 4) * 3 + k * 37) % 900 | 0];
      const A = [1, 0, 0, 0];
      const g = [0, 1, 0, 0];
      const E = [0.45, 0.35, 0.2, 0];
      c7.ribbon(S, path, {
        mat: tar,
        block: 160,
        cols: [
          { d: -170, y: -1.2, w: g }, { d: -70, y: -0.8, w: g }, { d: -36, y: -1.3, w: g }, { d: -26, y: -0.3, w: [0, 0.7, 0.3, 0] }, { d: (s) => -9.6 - dirt(1)(s) * 0.8, y: -0.05, w: g }, { d: (s) => -8.1 - dirt(2)(s) * 0.6, y: 0, w: E }, { d: -6.9, y: 0.01, w: A }, { d: -2.4, y: 0.05, w: A },
          { d: 2.4, y: 0.05, w: A }, { d: 6.9, y: 0.01, w: A }, { d: (s) => 8.1 + dirt(3)(s) * 0.6, y: 0, w: E }, { d: (s) => 9.6 + dirt(4)(s) * 0.8, y: -0.05, w: g }, { d: 26, y: -0.4, w: [0, 0.7, 0.3, 0] }, { d: 38, y: -1.4, w: g }, { d: 70, y: -0.8, w: g }, { d: 170, y: -1.0, w: g },
        ],
      });
      const white = c7.paintMat([0.42, 0.42, 0.40], 0.6);
      for (const [d, o] of [[-6.4, {}], [6.4, {}], [-2.15, { dash: [3, 9], step: 1.5 }], [2.15, { dash: [3, 9], step: 1.5 }]]) c7.line(S, path, d, 0.15, white, { y: 0.062, step: 4, ...o });
      const q = {};
      const at = (s, d, dy = 0, ry = 0, sc = 1) => {
        path.at(s, d, q);
        return c7.mtx(q.x, q.y + dy, q.z, q.yaw + ry, sc);
      };
      const rnd = c7.rng(21);
      const rust = c7.rust;
      const shade = (m) => m.traverse((o) => o.isMesh && (o.castShadow = o.receiveShadow = true));
      const put = (pack, name, s, d, ry = 0, dy = 0, old = 0) => {
        const m = c7.model(pack, name);
        if (old) rust(m, old);
        path.at(s, d, q);
        m.position.set(q.x, q.y + dy, q.z);
        m.rotation.y = q.yaw + ry;
        shade(m);
        S.scene.add(m);
        return m;
      };
      // things you can drive into: { s, d, w, l } half sizes
      S.obst = [];
      const wreck = (name, s, d, ry, pack = "cars") => {
        put(pack, name, s, d, ry, pack === "cars" ? -0.1 : 0, pack === "cars" ? 1 : 1.15);
        const big = name.startsWith("bus");
        const L = big ? 2.7 : 2.05;
        const W = big ? 1.0 : 0.88;
        S.obst.push({ s, d, w: abs(cos(ry)) * W + abs(sin(ry)) * L, l: abs(sin(ry)) * W + abs(cos(ry)) * L });
      };
      const CAR = ["auto1", "auto2", "auto3", "bus1", "wrak1", "wrak2"];
      const one = (s, d, ry = (rnd() - 0.5) * 2.4) => {
        const n = CAR[(rnd() * CAR.length) | 0];
        wreck(n, s, d, ry, n.startsWith("wrak") ? "z_level5" : "cars");
      };
      // zigzags: always a gap of at least three metres
      const LANE = [-4.4, 0, 4.4];
      let free = 1;
      for (let s = 330; s < END - 170; s += 44 + rnd() * 34) {
        if (abs(s - BLOCK) < 46 || (s > RAMP - 95 && s < RAMP + 95) || abs(s - HELI) < 45) continue;
        const k = rnd() < 0.5 ? free : c7.clamp(free + (rnd() < 0.5 ? -1 : 1), 0, 2);
        const both = rnd() < 0.42 && s > 600;
        LANE.forEach((d, i) => i !== k && (both || rnd() < 0.55) && one(s + (rnd() - 0.5) * 9, d + (rnd() - 0.5) * 1.2));
        free = k;
      }
      put("z_level5", "wegblok", BLOCK, 0.2);
      S.obst.push({ s: BLOCK, d: -3.4, w: 4.75, l: 0.8 });
      // the ramp, and what you fly over
      put("z_level5", "oprij", RAMP + 8, 0, PI * 0);
      S.pile = { s0: RAMP + 17, s1: RAMP + 31 };
      for (let i = 0; i < 15; i++) {
        const s = RAMP + 18.5 + (i % 3) * 4.6;
        const d = -7 + ((i / 3) | 0) * 2.9 + rnd() * 0.5;
        if (d > 5) continue;
        const nm = CAR[(rnd() * 6) | 0];
        const m = put(nm.startsWith("wrak") ? "z_level5" : "cars", nm, s, d, (rnd() - 0.5) * 2.6, (i % 3 === 1 ? 0.75 : 0) - 0.1, nm.startsWith("wrak") ? 1.15 : 1);
        if (i % 3 === 1) m.rotation.z = (rnd() - 0.5) * 0.5;
      }
      S.obst.push({ s: RAMP + 24, d: -1.6, w: 6.6, l: 6.5, pile: true });
      for (const sd of [-1, 1]) S.obst.push({ s: RAMP + 11, d: sd * 1.55, w: 0.12, l: 4.6, low: true });
      put("z_level5", "heli", HELI, -5.2, 0.7);
      S.obst.push({ s: HELI, d: -4.6, w: 2.6, l: 3.6 });
      // lorries that have been left on the verge
      for (const [s, d, ry] of [[470, 10.6, 0.05], [1010, -10.8, PI + 0.1], [1820, 11.2, 0.2], [2480, -10.9, PI - 0.08], [2890, 10.8, 0.04]]) {
        const nm = "truck" + (1 + ((s / 10) & 1));
        put("cars", nm + "_trekker", s, d, ry + 0.35, -0.1, 1);
        put("cars", nm + "_oplegger", s - 2.6 * cos(ry), d - 0.4, ry, -0.1, 1);
      }
      for (const [n, s, d, ry] of [["bord2", 120, 8.6, 0.1], ["bord1", 560, -8.8, -0.2], ["bord3", 1180, 8.7, 0.1], ["bord4", 1690, 8.5, 0.1], ["bord1", 2300, 8.6, 0.15], ["koffers", 260, 5.5, 0.3], ["koffers", 720, -5.6, 1.4], ["koffers", 1560, 5.4, 2.2], ["koffers", 2620, -5.2, 0.5]]) put("z_level5", n, s, d, ry);
      for (const [n, s, d, ry] of [["portaal", 610, 0, 0], ["portaal", 1960, 0, 0], ["viaduct", 1560, 0, 0], ["viaduct", 2760, 0, 0]]) put("level4", n, s, d, ry);
      for (const [n, s, d, ry] of [["boerderij", 420, 62, 1.2], ["schuur", 1130, -66, -1.4], ["silo", 1150, -52, 0], ["boerderij", 1740, -58, -1.3], ["schuur", 2230, 64, 1.5], ["boerderij", 2950, 60, 1.7]]) put("z_level4", n, s, d, ry, -1);
      const rails = [];
      const poles = [];
      const weeds = [];
      const trees = [];
      const bush = [];
      for (let s = 30; s < END - 70; s += 4) {
        const gone = (k) => sin(s * 0.013 + k * 2.1) + sin(s * 0.037 + k) > 0.75;
        if (!gone(1)) rails.push(at(s, 9.9, -0.12, 0));
        if (!gone(2)) rails.push(at(s, -9.9, -0.12, PI));
        if (s % 60 === 30 && !gone(3)) poles.push(at(s, -10.8, -0.2, 0));
        for (let i = 0; i < 3; i++) weeds.push(at(s + rnd() * 4, [-6.9, -2.15, 2.15, 6.9, 7.8, -7.8][(rnd() * 6) | 0] + (rnd() - 0.5) * 0.5, 0, rnd() * 0.4, 0.5 + rnd() * 1.1));
        for (const sd of [-1, 1]) {
          if (rnd() < 0.22) trees.push(at(s, sd * (24 + rnd() * rnd() * 110), -1.1, rnd() * 6, 0.75 + rnd() * 0.7));
          if (rnd() < 0.18) bush.push(at(s, sd * (12.5 + rnd() * 9), -0.4, rnd() * 6, 0.8 + rnd() * 1.1));
        }
      }
      S.scene.add(c7.instances(c7.model("level4", "vangrail"), rails, { cast: false }), c7.instances(c7.model("level4", "lichtmast"), poles, { cast: false }));
      const wd = c7.model("z_level5", "onkruid");
      wd.traverse((o) => o.isMesh && (o.material.vertexColors = true));
      S.lods = [
        c7.scatter({ near: wd, items: weeds, cell: 30, lod: 70, max: 70, cast: false }),
        c7.scatter({ near: c7.model("flora", "loof1"), far: c7.model("flora", "loof_ver"), items: trees, cell: 60, lod: 55, max: 420, cast: false }),
        c7.scatter({ near: c7.model("flora", "struik"), items: bush, cell: 50, lod: 90, max: 90, cast: false }),
      ];
      S.lods.forEach((l) => S.scene.add(l));
      // the river and the ferry
      const wt = c7.tex("water").n.clone();
      wt.repeat.set(70, 40);
      wt.needsUpdate = true;
      S.wt = S.track(wt);
      path.at(END + 40, 0, q);
      const lake = new T.Mesh(S.track(new T.PlaneGeometry(1400, 700)), new T.MeshStandardMaterial({ color: 0x1c2a30, roughness: 0.1, normalMap: wt, normalScale: new T.Vector2(0.4, 0.4) }));
      const fw = path.at(path.len, 0, {});
      lake.rotation.set(-PI / 2, 0, 0);
      const lg = new T.Group();
      lg.add(lake);
      lake.position.z = -350;
      lg.position.set(fw.x, fw.y - 1.4, fw.z);
      lg.rotation.y = fw.yaw;
      S.scene.add(lg);
      S.veer = put("z_level5", "veer", path.len, 0, 0, 0.12);

      S.bike = new c7.Moto(S);
      S.r = new c7.RoadRider(S.bike, path, 24, 0);
      S.gore = new c7.Gore(S, { floor: () => 0 });
      S.horde = new c7.Horde(S, { floor: (x, z) => this.floor(S, x, z), bodies: 14 });
      S.crowd = new c7.Crowd(S, { names: NAMES, max: 84, pace: 5.5 });
      S.many = Array.from({ length: 400 }, (_, i) => ({ i, s: 0, d: 0, v: 0.5 + R() * 0.8, sc: 0.93 + R() * 0.14, k: R() }));
      S.smoke = new c7.Particles(S, { max: 260, img: c7.pack("common").img.sprites, grid: 4, near: 2 });
      S.fire = new c7.Particles(S, { max: 220, img: c7.pack("z_bloed").img.spat, grid: 4, add: true, near: 1 });
      S.burn = [[530, 7.6], [1140, -8.4], [RAMP + 24, -3], [HELI + 2, -7], [2570, 8.2], [2840, -8]].map(([s, d]) => ({ s, d, ...path.at(s, d, {}) }));
      S.kits = [620, 1080, 1480, 1990, 2400, 2760].map((s, i) => {
        const m = c7.model("z_los", "ehbo");
        m.scale.setScalar(2.1);
        S.scene.add(m);
        return { s, d: [3, -3.5, 2.5, 0, -2, 2][i], m };
      });
      // the walking stick, for blows to the right and mirrored for the left
      S.stick = [1, -1].map((sd) => {
        const o = new T.Group();
        const m = c7.model("z_wapens", "stok");
        m.traverse((x2) => x2.isMesh && (x2.frustumCulled = false));
        o.add(m);
        o.scale.x = sd;
        o.visible = false;
        S.cam.add(o);
        return o;
      });
      this.reset(S);
      this.idle(0, S, 0);
    },
    // height of the road under a point close to the rider
    floor(S, x, z) {
      const r = S.r;
      const q = S.path.at(r.s, 0, (S.fq ||= {}));
      const l = Math.hypot(q.tx, q.tz) || 1;
      const ds = ((x - q.x) * q.tx + (z - q.z) * q.tz) / l;
      return S.path.at(r.s + ds, 0, S.fq).y + 0.03;
    },
    reset(S) {
      S.horde.clear();
      S.gore.clear();
      S.smoke.clear();
      S.fire.clear();
      Object.assign(S, { hp: 100, swing: 0, side: 1, grab: null, h: 0, vy: 0, air: false, safe: 0, kills: 0, said: {}, stop: 0, splat: 0, blowT: 0, trick: 0 });
      S.slide = null;
      const cp = S.cp || 24;
      S.mass = cp - 150;
      S.next = cp + 90;
      S.tip = 0;
      Object.assign(S.r, { s: cp, d: cp > 24 ? 1.5 : 0, psi: 0 });
      Object.assign(S.bike, { v: 0, phi: 0, steer: 0, yawRate: 0, look: 0 });
      S.kits.forEach((k) => (k.m.visible = true));
      S.stick.forEach((o) => (o.visible = false));
      S.many.forEach((m) => this.seat(S, m, 30 + R() * 240));
    },
    // a new place for one of the crowd
    seat(S, m, ds) {
      m.s = S.r.s + ds;
      const sd = R() < 0.5 ? -1 : 1;
      const tight = c7.smooth(2300, 2900, m.s);
      m.d = sd * (c7.lerp(15, 10.6, tight) + R() * R() * c7.lerp(75, 34, tight));
      m.on = m.k < dens(m.s) * 1.15;
    },
    begin(S) {
      S.bike.v = 9;
      if (S.cp) H.say("Verder vanaf hier!", "Henk: “Nog een keer, maar nu zónder die auto.”", 2600);
      else H.say("Naar het veerpont!", "Henk: “Rijden, ik hou me wel vast!”", 2600);
    },
    action(S) {
      if (S.swing > 0) return;
      S.swing = 0.42;
      S.done = false;
      // to the side where the nearest one is
      let best = 1e9;
      if (S.grab) S.side = S.grab.sd;
      else
        for (const q of S.horde.all) {
          const a = q.s - S.r.s;
          const b = q.d - S.r.d;
          if (a > -1 && a < 9 && abs(b) < 3.2 && a + abs(b) < best) {
            best = a + abs(b);
            S.side = b < 0 ? -1 : 1;
          }
        }
    },
    spawn(S) {
      const r = S.r;
      while (S.next < r.s + 125 && S.next < END - 60) {
        const s = S.next;
        S.next += 6 + 9 / Math.max(0.1, dens(s)) * (0.35 + R() * 0.8);
        if (s < r.s + 45 || S.horde.all.length > 24 || (s > RAMP - 12 && s < RAMP + 60) || abs(s - BLOCK) < 6) continue;
        const d = (R() - 0.5) * 12.5;
        if (S.obst.some((o) => abs(o.s - s) < o.l + 0.7 && abs(o.d - d) < o.w + 0.6)) continue;
        const p = S.path.at(s, d, {});
        const n = FULL[(R() * FULL.length) | 0];
        const q = S.horde.add(n, { x: p.x, z: p.z, y: p.y, yaw: p.yaw + PI, awake: true, hp: 60, fly: true, s, d, speed: n === "loopster" ? 1.9 : 0.9 + R() * 0.8, state: "loop", ai: (z, dt) => this.brain(S, z, dt) });
        q.s = s;
        q.d = d;
      }
      for (const q of [...S.horde.all])
        if (q.s < r.s - 9) {
          S.horde.all.splice(S.horde.all.indexOf(q), 1);
          q.remove();
        }
    },
    // they live on the road: s along it, d across it
    brain(S, q, dt) {
      const r = S.r;
      const near = q.s - r.s;
      const p = S.path.at(q.s, q.d, (S.bq ||= {}));
      if (S.grab === q) return;
      const want = c7.clamp(r.d - q.d, -1, 1);
      const go = near < 75 && near > 0 ? 1 : 0.35;
      q.d += want * q.speed * 0.75 * go * dt * (q.hitT > 0 ? 0.2 : 1);
      q.s -= q.speed * 0.45 * go * dt;
      q.state = near < 5 && near > -1 && abs(q.d - r.d) < 2.4 ? "pak" : "loop";
      if (q.state === "pak") q.atk = 0.4;
      const w = p.yaw + PI + want * 0.7;
      q.yaw += Math.atan2(sin(w - q.yaw), cos(w - q.yaw)) * Math.min(1, dt * 4);
      q.x = p.x;
      q.z = p.z;
      q.y = p.y + 0.04;
      q.vx = q.vz = 0;
      q.ph += q.speed * 5 * dt;
    },
    knock(S, q, power, side) {
      const p = S.path.at(q.s, q.d, {});
      const v = S.bike.v;
      const l = Math.hypot(p.tx, p.tz) || 1;
      const dx = (p.tx / l) * v * 0.055 * power + (-p.tz / l) * side * 0.9;
      const dz = (p.tz / l) * v * 0.055 * power + (p.tx / l) * side * 0.9;
      S.gore.hit(q.x, q.y + 1.3, q.z, dx, 0.5, dz, 1.5);
      S.gore.burst(q.x, q.y + 1.2, q.z, dx, dz, 5);
      if (G.gore && R() < 0.35) q.lose(R() < 0.5 ? "kop" : "armL");
      S.horde.kill(q, dx, dz, 1.7 + v * 0.05);
      q.vx = dx * 5;
      q.vz = dz * 5;
      S.kills++;
    },
    ouch(S, n, why, txt) {
      if (S.safe > 0) return;
      S.hp -= n;
      S.calm = 0;
      (S.log ||= {})[why] = (S.log[why] || 0) + n;
      S.why = why;
      S.blowT = 1;
      c7.flash(0.7, 0.05, 0.02, 0.35);
      if (txt) H.say(txt, "", 900, "#ff9a7a");
    },
    fight(dt, S) {
      const r = S.r;
      const b = S.bike;
      for (const q of [...S.horde.all]) {
        if (q === S.grab || S.h > 0.9) continue;
        const a = q.s - r.s;
        const e = q.d - r.d;
        // the stick
        if (S.swing > 0.06 && S.swing < 0.32 && a > -0.8 && a < 1.2 + b.v * 0.13 + 1.2 && Math.sign(e || 1) === S.side && abs(e) < 2.7) {
          this.knock(S, q, 1, S.side);
          S.shake = Math.max(S.shake, 0.35);
          S.trick++;
          continue;
        }
        if (a > -0.6 && a < 1.5 && abs(e) < 0.62) {
          // straight on top of one
          this.knock(S, q, 1.5, Math.sign(e) || 1);
          b.v *= 0.80;
          b.bump = 1.2;
          S.shake = 1.1;
          S.splat = 1;
          this.ouch(S, 5, "Van de motor getrokken");
        } else if (!S.grab && a > -0.7 && a < 1.0 && abs(e) < 1.25 && q.name !== "dikke" && R() < dt * 9) {
          S.grab = q;
          q.sd = Math.sign(e) || 1;
          S.grabT = 0;
          H.say("Er hangt er een aan je motor!", "Spatie = slaan!", 1500, "#ffb36a");
        }
      }
      const q = S.grab;
      if (q) {
        S.grabT += dt;
        const p = S.path.at(r.s - 0.25, r.d + q.sd * 0.72, {});
        q.s = r.s - 0.25;
        q.d = r.d + q.sd * 0.72;
        q.x = p.x;
        q.z = p.z;
        q.y = p.y - 0.22 + S.h;
        q.yaw = p.yaw + q.sd * 0.9;
        q.state = "pak";
        q.atk = 0.5;
        q.place();
        b.v -= dt * 5 * c7.clamp(b.v / 14, 0, 1);
        S.hp -= dt * 3.5;
        S.calm = 0;
        S.why = "Van de motor getrokken";
        S.shake = Math.max(S.shake, 0.22);
        if (S.swing > 0.06 && S.swing < 0.32) {
          S.grab = null;
          this.knock(S, q, 0.6, q.sd);
          S.shake = 0.7;
        } else if (S.grabT > 5) {
          S.grab = null;
          q.s = r.s - 8;
        }
      }
    },
    arm(dt, S) {
      S.swing = Math.max(0, S.swing - dt);
      const k = 1 - S.swing / 0.42;
      S.stick.forEach((o, i) => {
        const me = (i ? -1 : 1) === S.side && S.swing > 0;
        o.visible = me;
        if (!me) return;
        const sd = i ? -1 : 1;
        const a = c7.smooth(0.05, 0.6, k);
        const up = c7.smooth(0, 0.22, k) * (1 - c7.smooth(0.72, 1, k));
        o.position.set(sd * (0.05 + 0.09 * a), -0.42 + 0.36 * up, -0.04);
        o.rotation.set(-0.12 + 0.1 * a, sd * (0.55 - 1.12 * a), sd * (-0.1 - 0.62 * a), "YXZ");
      });
    },
    people(dt, S, t) {
      const r = S.r;
      const C = S.crowd;
      const q = (S.cq ||= {});
      C.begin();
      for (const m of S.many) {
        if (m.s < r.s - 6) this.seat(S, m, 195 + R() * 75);
        if (!m.on) continue;
        const lim = c7.lerp(13, 8.3, c7.smooth(2300, 2900, m.s));
        const sd = Math.sign(m.d);
        if (abs(m.d) > lim) m.d -= sd * m.v * dt * (m.s - r.s < 120 ? 1.5 : 0.5);
        const e = abs(m.d);
        if (m.s > END + 5) continue;
        S.path.at(m.s, m.d, q);
        const y = e > 26 ? c7.lerp(-0.35, -1.35, c7.smooth(26, 37, e)) : e > 10 ? c7.lerp(-0.05, -0.35, (e - 10) / 16) : 0;
        const w = Math.atan2(-(S.wx - q.x), -(S.wz - q.z));
        C.put(m.i, q.x, q.y + y, q.z, w, m.sc);
      }
      C.end();
      // fires along the road
      for (const f of S.burn) {
        if (f.s < r.s - 20 || f.s > r.s + 330) continue;
        if (R() < dt * 26) S.fire.add({ x: f.x + (R() - 0.5) * 1.6, y: f.y + 0.5 + R() * 0.5, z: f.z + (R() - 0.5) * 1.6, vy: 1.2 + R(), vx: 0.3, life: 0.5 + R() * 0.4, size: 0.9 + R() * 0.9, col: [1.8, 0.75, 0.22], a: 0.85, cell: 12 + ((R() * 4) | 0), spin: (R() - 0.5) });
        if (R() < dt * 9) S.smoke.add({ x: f.x, y: f.y + 1.8, z: f.z, vx: 0.9 + R() * 0.6, vy: 2.6 + R() * 1.2, vz: 0.3, life: 5.5, size: 1.6, grow: 1.5, drag: 0.15, col: [0.035, 0.032, 0.03], a: 0.5, cell: (R() * 4) | 0, spin: (R() - 0.5) * 0.4 });
      }
      S.fire.update(dt);
      S.smoke.update(dt);
      for (const k of S.kits) {
        if (!k.m.visible) continue;
        S.path.at(k.s, k.d, q);
        k.m.position.set(q.x, q.y + 0.75 + 0.1 * sin(t * 3), q.z);
        k.m.rotation.y = t * 1.6;
        if (abs(k.s - r.s) < 1.6 && abs(k.d - r.d) < 1.5) {
          k.m.visible = false;
          S.hp = Math.min(100, S.hp + 35);
          H.say("EHBO-koffer", "+35", 1000, "#9fe8a8");
        }
      }
    },
    view(dt, S, t) {
      const r = S.r;
      const q = r.pose(S.h, { pitch: S.tip || 0 });
      S.wx = q.x;
      S.wz = q.z;
      S.bike.view(dt, {});
      c7.follow(S, S.bike.rig.position);
      S.lods.forEach((l) => l.lod(S.bike.rig.position));
      this.people(dt, S, t);
      S.wt.offset.set(t * 0.01, t * 0.006);
    },
    idle(t, S, dt) {
      this.arm(1, S);
      this.view(dt, S, t);
    },
    // standing still and still holding the brake: you push the bike back with your feet
    reverse(dt, S) {
      const r = S.r;
      const b = S.bike;
      const want = G.held.down && !G.held.up && !S.air && !S.slide && !(S.stop > 0) && S.h < 0.05 && b.v < 0.4;
      S.backT = want ? (S.backT || 0) + dt : 0;
      S.bv = c7.ease(S.bv || 0, S.backT > 0.2 ? 3.6 : 0, want ? 3 : 12, dt);
      if (!want || S.backT <= 0.2) return false;
      b.v = 0;
      const st = (G.held.right ? 1 : 0) - (G.held.left ? 1 : 0);
      const s0 = r.s;
      const d0 = r.d;
      const hit = () => S.obst.some((o) => !o.low && abs(r.s - o.s) < o.l + 0.95 && abs(r.d - o.d) < o.w + 0.4);
      r.s = Math.max(6, r.s - S.bv * dt);
      if (hit()) ((r.s = s0), (S.bv = 0));
      r.d = c7.clamp(r.d + st * S.bv * 0.55 * dt, -7.2, 7.2);
      if (hit()) r.d = d0;
      r.psi = c7.ease(r.psi, -st * 0.12, 3, dt);
      return true;
    },
    ride(dt, S, on) {
      const r = S.r;
      const b = S.bike;
      const inp = on ? c7.ride() : { gas: 0, brake: 0, steer: 0 };
      if (S.stop > 0) {
        S.stop -= dt;
        inp.gas = 0;
        inp.steer = 0;
      }
      const os = r.s;
      const od = r.d;
      if (on && this.reverse(dt, S)) return;
      if (S.air) {
        r.s += b.v * dt;
        S.vy -= 7.6 * dt;
        S.h += S.vy * dt;
        S.tip = c7.ease(S.tip || 0, c7.clamp(S.vy * 0.035, -0.2, 0.2), 4, dt);
        if (S.h <= 0) {
          S.h = 0;
          S.air = false;
          b.bump = 2;
          S.shake = 1.3;
          if (r.s > S.pile.s1 - 1) H.say("Wat een sprong!", "Henk: “IK HEB MIJN GEBIT NOG!”", 2200, "#ffd98a");
        }
      } else {
        r.step(dt, inp, { vmax: 33, acc: 7.5, assist: 1, lane: undefined, settle: 1.4, maxPsi: 0.42, slope: 0 });
        const y = r.s - (RAMP + 8);
        const onR = y > -8 && y < 7.6 && abs(r.d) < 1.65 && (S.h > 0.05 || y < -5.5);
        if (onR) {
          S.h = plank(y);
          S.tip = c7.ease(S.tip || 0, y < -2 ? 0.23 : 0.12, 8, dt);
          r.d = c7.clamp(r.d, -1.35, 1.35);
        } else if (S.h > 0.05) {
          S.air = true;
          S.vy = b.v > 13 ? 1.4 + b.v * 0.115 : 0;
          H.say("SPRINGEN!", "", 900, "#ffd98a");
        } else {
          S.h = 0;
          S.tip = c7.ease(S.tip || 0, 0, 6, dt);
        }
      }
      // off the road it is slow
      if (abs(r.d) > 7.3 && !S.air) {
        b.v = Math.max(5, b.v - dt * 9);
        S.shake = Math.max(S.shake, 0.2);
      }
      const lim = r.s > RAMP - 30 && r.s < RAMP + 40 ? 8.4 : 8.9;
      if (abs(r.d) > lim) {
        r.d = Math.sign(r.d) * lim;
        r.psi *= -0.2;
      }
      for (const o of S.obst) {
        if (S.slide || S.h > (o.low ? 0.05 : 1.15)) continue;
        if (abs(r.s - o.s) < o.l + 0.85 && abs(r.d - o.d) < o.w + 0.36) {
          const from = abs(os - o.s) < o.l + 0.85 && abs(od - o.d) > o.w + 0.33; // came in from the side
          if (from) {
            r.d = od + Math.sign(od - o.d) * 0.06;
            r.psi = Math.sign(od - o.d) * 0.06;
            b.v *= 1 - dt * 1.5;
            S.shake = Math.max(S.shake, 0.4);
          } else {
            const v = b.v;
            r.s = o.s - o.l - 1.0;
            S.h = 0;
            S.air = false;
            if (v > 4) {
              this.ouch(S, 4 + v * 0.5, "Tegen een wrak gereden", "BOEM!");
              S.shake = 2;
              S.safe = 1.6;
              b.bump = 2;
            }
            b.v = 0;
            S.stop = 0.5;
            // put the bike beside it, so that you can go on
            // (the nearest gap that no other wreck stands in, also not a bit further on)
            const free = (d) => S.obst.every((k) => k.low || k.s + k.l < r.s - 1 || k.s - k.l > o.s + o.l + 4 || abs(k.d - d) > k.w + 0.7);
            let want = null;
            for (let i = 1; i < 80 && want === null; i++) for (const d of [r.d - i * 0.2, r.d + i * 0.2]) if (want === null && abs(d) < 7.2 && free(d)) want = d;
            S.slide = { d: want ?? r.d - Math.sign(r.d) * 2, t: 0.75 };
            r.psi = 0;
          }
        }
      }
      if (S.slide) {
        S.slide.t -= dt;
        r.d = c7.ease(r.d, S.slide.d, 6, dt);
        if (S.slide.t <= 0) S.slide = null;
      }
    },
    update(dt, S, t) {
      const r = S.r;
      const b = S.bike;
      const u = c7.post.u;
      S.safe -= dt;
      // get your breath back
      if ((S.calm = (S.calm || 0) + dt) > 3 && S.hp < 60) S.hp = Math.min(60, S.hp + dt * 2.5);
      S.blowT = Math.max(0, S.blowT - dt);
      S.splat = Math.max(0, S.splat - dt * 0.35);
      this.ride(dt, S, true);
      this.spawn(S);
      this.arm(dt, S);
      this.fight(dt, S);
      S.horde.update(dt, null);
      S.gore.update(dt);
      this.view(dt, S, t);
      u.rush.value = c7.clamp((b.v - 17) / 34, 0, 0.42);
      // the big horde behind you
      S.mass += (10.5 + 3 * c7.smooth(900, 2600, r.s)) * dt * (r.s > 200 ? 1 : 0.2);
      S.mass = Math.max(S.mass, r.s - 150);
      S.gap = r.s - S.mass;
      if (S.gap < 40 && !S.said.gap) {
        S.said.gap = 1;
        H.say("De horde haalt je in!", "Gas geven!", 1500, "#ff8a6a");
      } else if (S.gap > 80) S.said.gap = 0;
      if (S.gap < 3) {
        S.mass = r.s - 3;
        S.hp -= dt * 16;
        S.why = "Ingehaald door de horde";
        S.shake = Math.max(S.shake, 0.5);
      }
      if (r.s > BLOCK - 210) this.once(S, "blok", "Wegversperring!", "Rechts erlangs", 1900);
      if (r.s > RAMP - 230) this.once(S, "ramp", "De weg is dicht!", "Rijd MIDDEN over de autotransporter en geef gas", 2900);
      if (r.s > 2380) this.once(S, "veel", "Daar is de hele stad…", "Blijf in het midden en sla om je heen", 2300);
      if (r.s > END - 210) this.once(S, "pont", "Het veerpont!", "Volgas de klep op!", 2400, "#9fe8a8");
      if (r.s > END - 6) {
        H.say("GEHAALD!", "Henk: “Eh… niet schrikken. Maar kijk eens naar mijn been.”", 5200, "#ffd98a");
        S.grab = null;
        S.cp = 0;
        L.win(5);
      } else if (S.hp <= 0) {
        S.hp = 0;
        S.cp = [2330, 1710, 1010].find((c) => r.s > c + 40) || 0;
        L.lose(`${S.why || "Van de motor getrokken"}. Daar gaat je pensioen.`, 1.4);
      }
    },
    once(S, k, a, b, ms, col = "#ffd98a") {
      if (S.said[k]) return;
      S.said[k] = 1;
      H.say(a, b, ms, col);
    },
    after(dt, S, over) {
      const b = S.bike;
      const r = S.r;
      if (S.ended.win) {
        const left = S.path.len + 13.5 - r.s;
        b.v = Math.max(0, Math.min(b.v, Math.sqrt(Math.max(0, left) * 2 * 5.5)));
        r.s += b.v * dt;
        r.d = c7.ease(r.d, 0.9, 1.8, dt);
        r.psi = c7.ease(r.psi, 0, 4, dt);
        b.phi = c7.ease(b.phi, 0, 4, dt);
        b.yawRate = 0;
        b.acc = -4;
      } else {
        b.v *= Math.exp(-dt * 2.5);
        b.phi = c7.ease(b.phi, 1.0, 3, dt);
        c7.post.u.fade.value = c7.smooth(0.4, 1.4, over) * 0.8;
      }
      this.arm(dt, S);
      S.horde.update(dt, null);
      S.gore.update(dt);
      this.view(dt, S, c7.U.time.value);
      c7.post.u.rush.value *= Math.exp(-dt * 3);
    },
    draw(ctx, S) {
      const r = S.r;
      const me = (S.fake ||= { v: 0, ammo: {} });
      me.hp = S.hp;
      me.hurtT = S.blowT * 0.6 + S.splat * 0.35;
      c7.fpsHud(ctx, { me }, { bare: true });
      H.bar(ctx, 20, 30, 120, "GEZONDHEID", S.hp / 100, S.hp > 35 ? "#7ad08a" : "#ff6a55", S.hp < 35);
      const g = c7.clamp((S.gap || 150) / 150, 0, 1);
      H.bar(ctx, 20, 66, 120, "VOORSPRONG", g, g > 0.3 ? "#8ac8ff" : "#ff6a55", g < 0.3);
      H.bar(ctx, G.W / 2 - 90, 24, 180, `VEERPONT ${(Math.max(0, END - r.s) / 1000).toFixed(1).replace(".", ",")} km`, c7.clamp(r.s / END, 0, 1), "#ffd98a");
      c7.speedo(ctx, S.bike.v > 0.4 ? S.bike.v : S.bv || 0);
      H.hint(ctx, S.grab ? "SPATIE = van je motor af slaan!" : S.bike.v < 1 && S.r.s > 40 ? "↑ gas · ↓ = achteruit" : "↑ gas · ↓ rem · ← → sturen · spatie = slaan");
    },
    status: (S) => `🏍 Geraakt: ${S.kills}`,
    stop(S) {
      if (S) S.bike.v = 0;
    },
  });
  const L = G.c8level5;
})();
