// Chapter 9, level 1 (71 years): a thief has the passports. After him on a scooter, right through Paris.
(() => {
  const c7 = G.c7;
  const H = c7.hud;
  const R = Math.random;
  const { sin, cos, PI, abs } = Math;
  // street, boulevard, quay along the river, bridge, avenue to the tower
  const BITS = [[180, 0], [90, 62], [150, 0], [80, -48], [150, 14], [80, 52], [90, -40], [200, 0], [110, 28], [150, -8], [150, 22], [64, -82], [700, 0], [64, 90], [104, 0], [640, 0]];
  const BEFORE = BITS.slice(0, 12).reduce((a, b) => a + Math.round(b[0] / 4) * 4, 0);
  const QUAY = BEFORE + 700;
  const BRUG = QUAY + 64;
  const LAAN = BRUG + 104;
  const END = LAAN + 560;
  const BOUL = 820;
  const zone = (s) => (s < BOUL ? 0 : s < BEFORE - 40 ? 1 : s < QUAY + 32 ? 2 : s < LAAN ? 3 : 4);
  const mix = (s, a) => {
    // a = value per zone, with smooth changes
    const E = [BOUL, BEFORE - 40, QUAY + 32, LAAN];
    let v = a[0];
    E.forEach((e, i) => (v = c7.lerp(v, a[i + 1], c7.smooth(e - 14, e + 14, s))));
    return v;
  };
  const HW = (s) => mix(s, [4.3, 6.8, 5.6, 5.6, 6.8]); // half the road
  const FL = (s) => mix(s, [9.6, 15.5, 12.5, 8.6, 15.5]); // fronts on the left
  const FR = (s) => mix(s, [9.6, 15.5, 10.4, 8.6, 15.5]);
  const RIVER = -6.2;
  const THINGS = ["JOUW PASPOORT!", "HENKS PASPOORT!", "DE HELE TAS!"];

  G.c9level1 = c7.level({
    title: "Level 1: De paspoortendief van Parijs (71 jaar)",
    intro: `<b>Frankrijk.</b> Jij en Henk zitten net aan de koffie, of er rijdt een dief weg met jullie tas. Alle paspoorten zitten erin! Je pakt een huurscooter, Henk springt achterop.<br>
      <b>↑</b> gas · <b>↓</b> remmen en achteruit · <b>← →</b> sturen · <b>spatie</b> = de tas vasthaken met je <b>wandelstok</b>.<br>
      Rijd vlak achter of naast de dief en haak <b>drie keer</b> toe. Pas op voor het verkeer en voor wat hij naar je gooit. Hij mag de Eiffeltoren niet halen!`,
    next: "c9level2",
    needs: { tex: ["asphalt", "concrete", "grass", "dirt", "wood", "water", "leather", "fabric", "bark", "z_stuc", "z_golf", "r_kassei"], packs: ["sky_z_lente", "flora", "cars", "z_bloed", "z_wapens", "r_parijs", "r_scooter", "r_mens_a", "r_mens_b", "r_mens_c"] },
    fov: 70,
    near: 0.14,
    far: 2600,

    build(S) {
      const T = c7.T;
      c7.light(S, { sky: "z_lente", horizon: true, haze: 5, rot: 2.9, density: 0.0008, sunI: 3.4, envI: 0.95, expo: 1.0, shadowSize: 42, ground: [0.2, 0.19, 0.17] });
      S.tint = [1.07, 1.0, 0.9];
      const path = (S.path = c7.route(BITS, { zero: BEFORE, hill: (s) => 1.6 * c7.smooth(QUAY + 40, BRUG + 30, s) * (1 - c7.smooth(LAAN - 20, LAAN + 40, s)) }));
      const rnd = c7.rng(71);
      const q = {};
      const at = (s, d, dy = 0, ry = 0, sc = 1) => {
        path.at(s, d, q);
        return c7.mtx(q.x, q.y + dy, q.z, q.yaw + ry, sc);
      };
      const put = (pack, name, s, d, ry = 0, dy = 0, sc = 1) => {
        const m = c7.model(pack, name);
        path.at(s, d, q);
        m.position.set(q.x, q.y + dy, q.z);
        m.rotation.y = q.yaw + ry;
        m.scale.setScalar(sc);
        m.traverse((o) => o.isMesh && (o.castShadow = o.receiveShadow = true));
        S.scene.add(m);
        return m;
      };
      // ground: street, kerbs, pavements
      const mat = c7.terrainMat({ layers: [{ tex: "r_kassei", uv: 0.5, far: 0.23, tint: [1.12, 1.03, 0.92] }, { tex: "asphalt", uv: 0.45, far: 0.21, tint: [1.45, 1.36, 1.22] }, { tex: "concrete", uv: 0.42, far: 0.17, tint: [0.80, 0.74, 0.64] }], sv: false });
      const road = (s) => (zone(s) === 0 || zone(s) === 3 ? [1, 0, 0, 0] : [0, 1, 0, 0]);
      const P_ = [0, 0, 1, 0];
      const strip = (s0, s1, w) =>
        c7.ribbon(S, path, {
          mat, s0, s1, block: 160,
          cols: [{ d: (s) => -FL(s) - 1, y: 0.13, w: P_ }, { d: (s) => -HW(s) - 0.02, y: 0.13, w: P_ }, { d: (s) => -HW(s), y: 0.0, w: P_ }, { d: (s) => -HW(s) + 0.02, y: 0.0, w }, { d: 0, y: 0.05, w }, { d: (s) => HW(s) - 0.02, y: 0.0, w }, { d: (s) => HW(s), y: 0.0, w: P_ }, { d: (s) => HW(s) + 0.02, y: 0.13, w: P_ }, { d: (s) => FR(s) + (zone(s) === 2 ? 0.2 : 1), y: 0.13, w: P_ }],
        });
      strip(0, BOUL, [1, 0, 0, 0]);
      strip(BOUL, QUAY + 32, [0, 1, 0, 0]);
      strip(QUAY + 32, LAAN, [1, 0, 0, 0]);
      strip(LAAN, path.len, [0, 1, 0, 0]);
      const white = c7.paintMat([0.55, 0.55, 0.53], 0.6);
      c7.line(S, path, 0, 0.13, white, { s0: BOUL + 10, s1: QUAY, y: 0.062, step: 4, dash: [4, 8] });
      c7.line(S, path, 0, 0.13, white, { s0: LAAN, y: 0.062, step: 4, dash: [4, 8] });
      // zebra crossings
      for (const s of [70, 300, 520, 760, 980, 1190, BEFORE + 60, BEFORE + 380, LAAN + 30, LAAN + 280]) for (let d = -HW(s) + 0.5; d < HW(s) - 0.2; d += 1.0) c7.line(S, path, d, 0.5, white, { s0: s, s1: s + 3.2, y: 0.055, step: 3.2 });
      // the two banks, the river between them and its walls
      const flat = (x0, z0, x1, z1, y, m) => {
        const g = new T.PlaneGeometry(x1 - x0, z1 - z0);
        g.rotateX(-PI / 2);
        const e = new T.Mesh(S.track(g), m);
        e.position.set((x0 + x1) / 2, y, (z0 + z1) / 2);
        e.receiveShadow = true;
        S.scene.add(e);
        return e;
      };
      const pave = c7.mat({ tex: "concrete", uvs: 1, color: 0x8f8672 });
      pave.map.repeat.set(160, 160);
      pave.normalMap.repeat.set(160, 160);
      flat(-1300, -1500, 10.5, 900, -0.06, pave);
      flat(107, -1500, 1300, 900, -0.06, pave);
      const wt = c7.tex("water").n.clone();
      wt.repeat.set(9, 200);
      wt.needsUpdate = true;
      S.wt = S.track(wt);
      flat(10, -1500, 108, 900, RIVER, new T.MeshStandardMaterial({ color: 0x33403a, roughness: 0.12, normalMap: wt, normalScale: new T.Vector2(0.35, 0.35) }));
      const kade = c7.mat({ tex: "z_stuc", uvs: 1, color: 0xb8a888 });
      kade.map.repeat.set(900, 3);
      kade.normalMap.repeat.set(900, 3);
      for (const [x, s] of [[10.4, 1], [107, -1]]) {
        const w = new T.Mesh(S.track(new T.PlaneGeometry(2400, 6.6)), kade);
        w.position.set(x, RIVER + 3.2, -300);
        w.rotation.y = (s * PI) / 2;
        S.scene.add(w);
      }
      // houses on both sides, a distant version behind it
      const K = [{ n: "pand1", w: 15 }, { n: "pand2", w: 12.5 }, { n: "pand3", w: 17.5 }, { n: "pand4", w: 10 }];
      const taken = [];
      const list = {};
      const more = (a) => a.forEach((h) => (list[h.n] ||= []).push(h.m));
      // nothing may stand in the river or on the bridge
      const wet = (s, sd) => {
        const p = path.at(s, sd * 24, {});
        return p.x > 6 && p.x < 112;
      };
      for (const sd of [-1, 1]) {
        const f = sd < 0 ? FL : FR;
        more(c7.houses(path, sd, 4, BEFORE - (sd > 0 ? 34 : 0), f, K, rnd, { taken, skip: (s) => wet(s, sd) || (sd > 0 && s > BEFORE - 40) }));
        more(c7.houses(path, sd, LAAN + 14, path.len - 40, f, K, rnd, { taken }));
      }
      more(c7.houses(path, -1, BEFORE + 6, QUAY + 40, FL, K, rnd, { taken, skip: (s) => wet(s, -1) }));
      // behind the start, and the far bank
      for (const [d, sd] of [[-7, -1], [8, 1]]) more([{ n: "pand1", m: at(-13, d, 0, PI) }]);
      const far = {};
      for (let z = 760; z > -1400; ) {
        const k = K[(rnd() * 4) | 0];
        z -= k.w;
        if (abs(z - -780) < 26) continue;
        (far[k.n] ||= []).push(c7.mtx(119, 0, z + k.w / 2, -PI / 2));
      }
      S.lods = [];
      for (const k of K) {
        if (list[k.n]) S.lods.push(c7.scatter({ near: c7.model("r_parijs", k.n), far: c7.model("r_parijs", k.n + "_ver"), items: list[k.n], cell: 90, lod: 95, max: 900 }));
        if (far[k.n]) S.scene.add(c7.instances(c7.model("r_parijs", k.n + "_ver"), far[k.n], { cast: false }));
      }
      // street furniture
      const F = { lamp: [], bank: [], paaltje: [], zuil: [], boeken: [], muurtje: [], metro: [], terras: [], kraam: [] };
      const trees = [];
      const cars = { auto1: [], auto2: [], auto3: [] };
      S.sit = [];
      for (let s = 16; s < path.len - 20; s += 4) {
        const z = zone(s);
        for (const sd of [-1, 1]) {
          const h = HW(s);
          if (z === 3 || (z === 2 && sd > 0)) {
            F.muurtje.push(at(s, sd > 0 ? FR(s) - 0.2 : -FL(s) + 0.2, 0.1, PI / 2));
            if (z === 2 && s % 28 === 8) F.boeken.push(at(s, FR(s) - 0.9, 0.12, -PI / 2));
          }
          if (s % 32 === (sd > 0 ? 0 : 16)) F.lamp.push(at(s, sd * (h + 0.75), 0.12, PI / 2));
          const f = sd > 0 ? FR(s) : FL(s);
          if ((z === 1 || z === 4) && s % 16 === 4) trees.push(at(s, sd * (h + 3.1), 0, rnd() * 6, 0.62 + rnd() * 0.12));
          if (z === 2 && s % 20 === 12 && sd > 0) trees.push(at(s, h + 2.2, 0, rnd() * 6, 0.55 + rnd() * 0.1));
          if (z === 0 && rnd() < 0.10) F.paaltje.push(at(s, sd * (h + 0.35), 0.1));
          if (rnd() < 0.035 && z !== 3) F.bank.push(at(s, sd * (h + 1.3), 0.13, (sd * PI) / 2));
          if (z !== 3 && rnd() < (z === 0 ? 0.055 : 0.04) && !(z === 2 && sd > 0) && s > 40) {
            const m = at(s, sd * (f - 2.0), 0.13, (-sd * PI) / 2);
            F.terras.push(m);
            for (let i = 0; i < 3; i++) if (rnd() < 0.75) S.sit.push([s + (rnd() < 0.5 ? -1 : 1) * 1.75 * ((rnd() * 2) | 0), sd * (f - 2.0 + (rnd() < 0.5 ? 0 : -1.5)), rnd() < 0.5 ? -0.62 : 0.62, sd]);
          }
          if ((z === 1 || z === 4) && rnd() < 0.02) F.zuil.push(at(s, sd * (h + 1.7), 0.12));
          if (s % 7 < 4 && z !== 3 && z !== 0 && rnd() < 0.24) cars["auto" + (1 + ((rnd() * 3) | 0))].push(at(s, sd * (h - 0.4), 0.02, (sd < 0 ? PI : 0) + (rnd() - 0.5) * 0.05));
        }
      }
      for (const [s, sd] of [[860, 1], [1130, -1], [LAAN + 60, 1], [LAAN + 330, -1]]) F.metro.push(at(s, sd * (HW(s) + 2.0), 0.13, sd > 0 ? PI : 0));
      const VER = { terras: 85, bank: 75, lamp: 190, boeken: 100, paaltje: 60 };
      for (const k in F) if (F[k].length) S.lods.push(c7.scatter({ near: c7.model("r_parijs", k), items: F[k], cell: 40, lod: VER[k] || 260, max: VER[k] || 260, cast: k !== "boeken" && k !== "bank" }));
      for (const k in cars) S.lods.push(c7.scatter({ near: c7.model("cars", k), items: cars[k], cell: 50, lod: 150, max: 150, cast: false }));
      S.lods.push(c7.scatter({ near: c7.model("flora", "loof1"), far: c7.model("flora", "loof_ver"), items: trees, cell: 50, lod: 45, max: 600, cast: true }));
      S.lods.forEach((l) => S.scene.add(l));
      // bridge, tower, arch, boats
      for (let i = 0; i < 5; i++) {
        const m = put("r_parijs", "brugdeel", BRUG - 1 + i * 24, 0);
        m.position.y = Math.min(path.at(BRUG - 13 + i * 24, 0, {}).y, path.at(BRUG + 11 + i * 24, 0, {}).y) - 0.06;
      }
      for (const [s, d] of [[BRUG + 2, 10.4], [BRUG + 2, -10.4], [LAAN - 2, 10.4], [LAAN - 2, -10.4]]) put("r_parijs", "zuil_goud", s, d, 0, -1.2);
      const e = path.at(path.len, 0, {});
      const tw = c7.model("r_parijs", "eiffel");
      tw.position.set(e.x + e.tx * 170, 0, e.z + e.tz * 170);
      tw.rotation.y = e.yaw;
      // it stands out against the sky, however far away
      tw.traverse((o) => {
        if (!o.isMesh || !/eiffel/.test(o.material.name)) return;
        o.material = o.material.clone();
        o.material.fog = false;
        o.material.color.setRGB(0.10, 0.095, 0.10);
      });
      S.scene.add(tw);
      const ab = put("r_parijs", "boog", -60, 0, PI);
      ab.position.y = 0;
      S.boats = [[40, -120, 0, 3.2], [78, -420, PI, 2.4], [52, -640, 0, 2.8]].map(([x, z, ry, v]) => {
        const m = c7.model("r_parijs", "boot");
        m.rotation.y = ry;
        m.position.set(x, RIVER - 0.2, z);
        S.scene.add(m);
        return { m, z, v: ry ? v : -v };
      });

      // market stalls you can drive into, and the one at the very end of the chase
      S.obst = [];
      S.kram = [];
      for (const [s, d] of [[250, 3.1], [455, -2.9], [610, 3.0], [1020, 5.2], [BEFORE + 230, 4.2], [BEFORE + 520, -4.0]]) {
        put("r_parijs", "kraam", s, d, d > 0 ? -PI / 2 : PI / 2, 0.02);
        S.obst.push({ s, d, w: 1.15, l: 1.7, why: "Tegen een marktkraam" });
      }
      // the thief
      const g = (S.dief = new T.Group());
      const man = c7.model("r_parijs", "dief");
      g.add(c7.model("r_parijs", "dief_scooter"), man);
      S.arm = man.getObjectByName("dief_armR") || null;
      S.tas = c7.model("r_parijs", "tas");
      S.tas.position.set(-0.05, 1.12, 0.52);
      g.add(S.tas);
      g.traverse((o) => o.isMesh && (o.castShadow = o.receiveShadow = true));
      S.scene.add(g);
      // things he throws
      S.junk = Array.from({ length: 12 }, (_, i) => {
        const kind = i % 3 === 2 ? "krat" : "baguette";
        const m = c7.model("r_parijs", kind);
        if (kind === "baguette") m.scale.setScalar(1.25);
        m.traverse((o) => o.isMesh && (o.castShadow = true));
        m.visible = false;
        S.scene.add(m);
        return { m, kind, on: 0 };
      });
      S.folk = new c7.Folk(S, ["toerist", "dame", "heer", "vrouw", "man", "ober", "agent", "tegast", "zit1", "zit2"], 40);
      for (const [s, d, ds, sd] of S.sit.slice(0, 70)) {
        path.at(s + ds * 1, d, q);
        const p2 = S.folk.add({ n: R() < 0.5 ? "zit1" : "zit2", x: q.x, y: q.y + 0.13 - 0.06, z: q.z, yaw: q.yaw + (ds > 0 ? 0 : PI), pose: "zit", sc: 0.94 });
        p2.s = s;
        p2.fix = true;
      }
      const WALK = ["toerist", "dame", "heer", "vrouw", "man", "tegast", "ober"];
      for (let i = 0; i < 90; i++) {
        const p2 = S.folk.add({ n: WALK[i % 7], pose: i % 5 ? "loop" : "staan" });
        Object.assign(p2, { s: 0, d: 0, dir: R() < 0.5 ? 1 : -1, v: 1 + R() * 0.6 });
      }
      S.agent = S.folk.add({ n: "agent", on: false });
      S.birds = new c7.Birds(S, "r_parijs", "duif", "duif_vleugel", 60);
      for (const [s, d] of [[120, 1], [390, -1], [700, 1], [930, 4], [BEFORE + 100, 7], [BEFORE + 440, 7.5], [BRUG + 50, 2], [LAAN + 170, -3], [LAAN + 400, 3]]) {
        path.at(s, d, q);
        S.birds.flock(q.x, q.y + 0.05, q.z, 15, 2.6);
      }
      S.dust = new c7.Particles(S, { max: 160, img: c7.pack("common").img.sprites, grid: 4, near: 1 });
      S.bike = new c7.Moto(S, { model: "r_scooter", eye: [0, 1.56, 0.10], look: -0.13, dial: 120 });
      S.r = new c7.RoadRider(S.bike, path, 24, 1.6);
      S.cars = [["auto1", 1], ["auto2", 1], ["bus1", 1], ["auto3", 1], ["auto3", -1], ["auto1", -1], ["bus1", -1], ["auto2", -1]].map(([k, dir], i) => new c7.Traffic(S, path, k, { dir, v: dir > 0 ? 7 + (i % 3) : 9 + (i % 3), i }));
      c7.stick(S);
      this.reset(S);
      this.idle(0, S, 0);
    },
    lane: (s, dir) => dir * (zone(s) === 0 || zone(s) === 3 || zone(s) === 2 ? 2.3 : 2.4),
    reset(S) {
      const cp = S.cp || 24;
      Object.assign(S, { hp: 100, swing: 0, blowT: 0, calm: 9, safe: 0, said: {}, got: S.cpGot || 0, bv: 0, backT: 0, stopT: 0, slide: null, caught: 0, throwT: 3, thr: 0, hook: 0 });
      Object.assign(S.r, { s: cp, d: 1.6, psi: 0 });
      Object.assign(S.bike, { v: 0, phi: 0, steer: 0, yawRate: 0, look: 0 });
      Object.assign(S, { ds: cp + 34, dd: 0.5, dv: 9, sprint: 3.2, lean: 0, want: 0 });
      S.dief.rotation.set(0, 0, 0);
      S.tas.visible = true;
      S.junk.forEach((j) => ((j.on = 0), (j.m.visible = false)));
      S.cars.forEach((c, i) => {
        c.s = c.dir > 0 ? cp + 70 + i * 55 : cp + 130 + (i - 4) * 80;
        c.wait = 0;
      });
      S.folk.all.forEach((p) => !p.fix && p !== S.agent && this.seat(S, p, R() * 150 - 10));
      S.agent.on = false;
      S.birds.reset();
      S.dust.clear();
    },
    // a new place on the pavement
    seat(S, p, ds) {
      p.s = c7.clamp(S.r.s + ds, 4, S.path.len - 4);
      p.side = R() < 0.5 ? -1 : 1;
      p.k = R();
      p.shy = 0;
    },
    begin(S) {
      H.say("HÉ! MIJN TAS!", "Henk: “Rijden! Daar zit ook mijn broodje in!”", 3200, "#ffd98a");
    },
    view(dt, S, t) {
      const r = S.r;
      const p = r.pose(0);
      S.wx = p.x;
      S.wz = p.z;
      S.bike.view(dt, { rough: zone(r.s) === 0 || zone(r.s) === 3 ? 2.2 : 0.8 });
      c7.follow(S, S.bike.rig.position);
      S.lods.forEach((l) => l.lod(S.bike.rig.position));
      this.town(dt, S, t);
      S.stick.show(dt);
      // the thief
      if (!S.caught) {
        const q = S.path.at(S.ds, S.dd, (S.tq ||= {}));
        S.dief.position.set(q.x, q.y + 0.03, q.z);
        S.dief.rotation.set(0, q.yaw - S.lean * 0.5, -S.lean, "YXZ");
      }
      if (S.arm) {
        const k = S.thr > 0 ? 1 - S.thr / 0.7 : 0;
        S.arm.rotation.x = k ? sin(Math.min(1, k * 1.25) * PI) * 2.0 : 0;
        S.arm.rotation.z = k ? -sin(k * PI) * 0.7 : 0;
      }
      S.wt.offset.set(t * 0.004, t * 0.012);
    },
    town(dt, S, t) {
      const r = S.r;
      const q = (S.wq ||= {});
      for (const p of S.folk.all) {
        if (p === S.agent) continue;
        if (p.fix) {
          p.on = p.s > r.s - 10 && p.s < r.s + 95;
          continue;
        }
        if (p.s < r.s - 14 || p.s > r.s + 165) this.seat(S, p, p.s < r.s ? 70 + R() * 90 : R() * 100);
        const h = HW(p.s);
        const f = p.side > 0 ? FR(p.s) : FL(p.s);
        const near = abs(p.s - r.s) < 9 && Math.sign(r.d) === p.side && abs(r.d) > h - 1.4;
        if (near) p.shy = 1;
        const go = p.pose !== "staan";
        if (go) p.s += p.v * p.dir * dt;
        p.ph += dt * 5.4 * (p.v || 1);
        const d = p.side * c7.lerp(h + 1.0, f - 1.1, c7.clamp(p.k + p.shy * 0.6, 0, 1));
        S.path.at(p.s, d, q);
        p.x = q.x;
        p.y = q.y + 0.13;
        p.z = q.z;
        p.yaw = go ? q.yaw + (p.dir > 0 ? 0 : PI) : q.yaw + (p.side > 0 ? PI / 2 : -PI / 2) + sin(p.k * 9) * 0.8;
        p.on = p.s > r.s - 10 && p.s < r.s + 115;
      }
      S.folk.draw(t);
      const p0 = S.path.at(r.s, r.d, q);
      const v = S.bike.v;
      S.birds.update(dt, S.bike.rig.position, t, p0.tx * v, p0.tz * v);
      for (const b of S.boats) {
        b.m.position.z += b.v * dt;
        if (b.m.position.z < -1350) b.m.position.z = 500;
        if (b.m.position.z > 600) b.m.position.z = -1300;
      }
      S.dust.update(dt);
    },
    idle(t, S, dt) {
      for (const c of S.cars) c.place((s) => this.lane(s, c.dir));
      this.view(dt, S, t);
    },
    traffic(dt, S) {
      const r = S.r;
      for (const c of S.cars) {
        // keep your distance: from other cars and from a scooter in front of you
        let v = c.v;
        for (const o of S.cars) if (o !== c && o.dir === c.dir && (o.s - c.s) * c.dir > 0 && (o.s - c.s) * c.dir < 13) v = Math.min(v, o.v * 0.7);
        const gap = (r.s - c.s) * c.dir;
        if (gap > 0 && gap < 9 && abs(r.d - this.lane(c.s, c.dir)) < 1.6) v = 0;
        c.now_ = c7.ease(c.now_ ?? c.v, v, 2.5, dt);
        c.s += c.now_ * c.dir * dt;
        if (c.s < r.s - 30 || c.s > r.s + 330) c.s = c.dir > 0 ? r.s + 150 + R() * 130 : r.s + 180 + R() * 130;
        for (const o of S.cars) if (o !== c && o.dir === c.dir && abs(o.s - c.s) < 9 && o.i < c.i) c.s += 12;
        const on = c.s > 10 && c.s < S.path.len - 30;
        c.g.visible = on;
        if (!on) continue;
        c.place((s) => this.lane(s, c.dir));
      }
    },
    // what stands in the way at s, d?
    block(S, s, d, pad = 0) {
      for (const o of S.obst) if (abs(s - o.s) < o.l + 0.8 + pad && abs(d - o.d) < o.w + 0.35) return { ...o, v: 0 };
      for (const c of S.cars) if (c.g.visible && c.hit(s, d, 1.7 + pad, 0.62)) return { car: c, s: (c.front + c.back) / 2, d: c.now, l: c.len / 2, w: c.w / 2, v: c.now_ * c.dir, why: c.dir > 0 ? "Achterop een auto gereden" : "Tegen een auto gereden" };
      return null;
    },
    ride(dt, S) {
      const r = S.r;
      const b = S.bike;
      const inp = c7.ride();
      if (S.stopT > 0) {
        S.stopT -= dt;
        inp.gas = 0;
        inp.steer = 0;
      }
      if (this.reverse(dt, S)) return;
      const od = r.d;
      r.step(dt, inp, { vmax: 23.5, acc: 7, assist: 1, settle: 1.5, maxPsi: 0.45, slope: 0, maxLean: 0.6 });
      const lim = HW(r.s) + (zone(r.s) === 3 ? 1.6 : 1.4);
      if (abs(r.d) > HW(r.s) && abs(od) <= HW(r.s)) b.bump = 1.3; // up the kerb
      if (abs(r.d) > lim) {
        r.d = Math.sign(r.d) * lim;
        r.psi *= -0.2;
        b.v *= 1 - dt * 1.2;
      }
      const o = S.slide || S.safe > 0 ? null : this.block(S, r.s, r.d);
      if (o) {
        const side = abs(od - o.d) > o.w + 0.33;
        if (side) {
          r.d = od + Math.sign(od - o.d) * 0.08;
          r.psi = Math.sign(od - o.d) * 0.08;
          b.v *= 1 - dt * 2;
          S.shake = Math.max(S.shake, 0.4);
        } else {
          const hit = Math.max(0, b.v - (o.v || 0));
          if (hit > 3) c7.ouch(S, 5 + hit * 0.6, o.why, "BOEM!");
          S.shake = 1.6;
          b.bump = 1.6;
          b.v = Math.max(0, Math.min(b.v, o.v > 0 ? o.v * 0.6 : 0));
          S.stopT = 0.35;
          S.safe = 1.3;
          // slip past it on the side with the most room
          const L = o.d - o.w - 0.95;
          const Q = o.d + o.w + 0.95;
          const h = HW(r.s) + 0.8;
          S.slide = { d: Q > h ? L : L < -h ? Q : abs(r.d - L) < abs(r.d - Q) ? L : Q, t: 0.6 };
          r.psi = 0;
          if (o.car && o.car.dir < 0) o.car.s = r.s - 6;
        }
      }
      if (S.slide) {
        S.slide.t -= dt;
        r.d = c7.ease(r.d, S.slide.d, 7, dt);
        if (S.slide.t <= 0) S.slide = null;
      }
    },
    reverse(dt, S) {
      const r = S.r;
      const b = S.bike;
      const want = G.held.down && !G.held.up && !S.slide && b.v < 0.4;
      S.backT = want ? (S.backT || 0) + dt : 0;
      S.bv = c7.ease(S.bv || 0, S.backT > 0.2 ? 3.4 : 0, want ? 3 : 12, dt);
      if (!want || S.backT <= 0.2) return false;
      b.v = 0;
      const st = (G.held.right ? 1 : 0) - (G.held.left ? 1 : 0);
      const s0 = r.s;
      r.s = Math.max(6, r.s - S.bv * dt);
      if (this.block(S, r.s, r.d)) r.s = s0;
      r.d = c7.clamp(r.d + st * S.bv * 0.5 * dt, -HW(r.s) - 1, HW(r.s) + 1);
      r.psi = c7.ease(r.psi, -st * 0.12, 3, dt);
      return true;
    },
    // he looks for a free lane, throws things, and never gets too far away
    thief(dt, S) {
      const r = S.r;
      const gap = S.ds - r.s;
      let v = c7.lerp(19.4, 14.5, c7.smooth(55, 140, gap));
      if (gap < 20) v = 17.8;
      if (gap < -2) {
        v = 28; // you passed him: he comes by again
        c7.once(S, "voorbij", "Hij zit achter je!", "Laat hem langs en haak toe", 1800);
      }
      if (S.sprint > 0) {
        S.sprint -= dt;
        v = 30;
      }
      S.dv = c7.ease(S.dv, v, 1.6, dt);
      if (S.fall > 0) S.fall -= dt;
      S.ds += S.dv * dt;
      const h = HW(S.ds) - 0.9;
      const free = (d) => {
        for (let a = 2; a < 30; a += 3) if (this.block(S, S.ds + a, d, 1.2)) return a;
        return 40;
      };
      if ((S.lookT = (S.lookT || 0) - dt) <= 0) {
        S.lookT = 0.25;
        if (free(S.want) < 26) {
          let best = -1;
          for (let k = -3; k <= 3; k++) {
            const d = (k / 3) * h;
            const f = free(d) - abs(d - S.dd) * 0.9;
            if (f > best) (best = f), (S.want = d);
          }
        } else if (R() < 0.06) S.want = (R() - 0.5) * 1.6 * h;
      }
      const go = c7.clamp((S.want - S.dd) * 1.7, -5, 5);
      S.dd += go * dt;
      S.lean = c7.ease(S.lean, go * 0.075 + S.path.curv(S.ds) * S.dv * S.dv * 0.07, 6, dt);
      // throwing
      S.thr = Math.max(0, S.thr - dt);
      if ((S.throwT -= dt) <= 0 && gap > 9 && gap < 75 && S.sprint <= 0) {
        S.throwT = 2.7 + R() * 2.2;
        S.thr = 0.7;
        const j = S.junk.find((k) => !k.on && (k.kind === "krat") === R() < 0.4) || S.junk.find((k) => !k.on);
        if (j) {
          const aim = c7.clamp(r.d + (R() - 0.5) * 2.6, -h, h);
          Object.assign(j, { on: 1, s: S.ds - 0.8, d: S.dd + 0.3, y: 1.5, vs: S.dv - 6 - R() * 3, vd: (aim - S.dd) * 0.8, vy: 3.2, a: 0, spin: 6 + R() * 5, hit: false });
          j.m.visible = true;
        }
      }
      for (const j of S.junk) {
        if (!j.on) continue;
        j.vy -= 9.8 * dt;
        j.y += j.vy * dt;
        const fl = j.kind === "krat" ? 0.03 : 0.08;
        if (j.y < fl) {
          j.y = fl;
          j.vy = abs(j.vy) > 1.6 ? -j.vy * 0.35 : 0;
          const f = Math.exp(-dt * 4);
          j.vs *= f;
          j.vd *= f;
          j.spin *= f;
        }
        j.s += j.vs * dt;
        j.d += j.vd * dt;
        j.a += j.spin * dt;
        const q = S.path.at(j.s, j.d, (S.jq ||= {}));
        j.m.position.set(q.x, q.y + 0.04 + j.y, q.z);
        j.m.rotation.set(j.kind === "krat" ? j.a * 0.25 * (j.vy ? 1 : 0) : j.vy ? j.a : 0, q.yaw + j.a * 0.6, 0, "YXZ");
        if (!j.hit && j.y < 1.6 && abs(j.s - r.s) < 0.9 && abs(j.d - r.d) < (j.kind === "krat" ? 0.62 : 0.5)) {
          j.hit = true;
          const k = j.kind === "krat";
          c7.ouch(S, k ? 13 : 6, k ? "Over een kist tomaten gereden" : "Een stokbrood tegen je hoofd", k ? "TOMATEN!" : "STOKBROOD!");
          S.bike.v *= k ? 0.55 : 0.8;
          S.bike.bump = k ? 2 : 1;
          S.shake = Math.max(S.shake, k ? 1.2 : 0.6);
          this.splash(S, q.x, q.y + 0.4, q.z, k ? [0.75, 0.08, 0.03] : [0.8, 0.55, 0.25], k ? 26 : 12);
          j.vs = S.bike.v + 3;
          j.vd = (R() - 0.5) * 8;
          j.vy = 3;
        }
        if (j.s < r.s - 10) ((j.on = 0), (j.m.visible = false));
      }
    },
    splash(S, x, y, z, col, n) {
      const q = S.path.at(S.r.s, 0, {});
      const v = S.bike.v * 0.6;
      for (let i = 0; i < n; i++) S.dust.add({ x, y, z, vx: q.tx * v + (R() - 0.5) * 6, vy: 1 + R() * 4, vz: q.tz * v + (R() - 0.5) * 6, life: 0.5 + R() * 0.5, size: 0.05 + R() * 0.07, grav: 9, col, a: 0.95, cell: 1 });
    },
    // the hook of the walking stick
    grab(S) {
      const gap = S.ds - S.r.s;
      const e = S.dd - S.r.d;
      if (gap < 5.6 && gap > -1.6 && abs(e) < 2.7) {
        S.got++;
        S.shake = 0.8;
        H.say(THINGS[S.got - 1], ["Nog twee keer! Hij geeft gas.", "Henk: “Mijn pasfoto! Niet kijken!”", ""][S.got - 1], 2300, "#9fe8a8");
        this.splash(S, S.tq.x, S.tq.y + 1.2, S.tq.z, [0.9, 0.85, 0.7], 14);
        if (S.got >= 3) return this.crash(S);
        S.sprint = 4.8;
        S.want = -Math.sign(S.r.d || 1) * (HW(S.ds) - 1.2);
        S.cpGot = S.got;
        S.cp = Math.min(S.r.s, END - 640);
        S.hp = Math.min(100, S.hp + 15);
      } else if (gap < 16) H.say("Net mis!", gap >= 5.6 ? "Rijd dichter achter hem" : "Ga schuin achter hem rijden", 900, "#ffd98a");
    },
    crash(S) {
      S.caught = 0.001;
      S.tas.visible = false;
      S.cp = 0;
      S.cpGot = 0;
      const q = S.path.at(S.ds + 7, S.dd, {});
      const m = c7.model("r_parijs", "tas");
      Object.assign(S.agent, { on: true, x: q.x + q.tz * 2.4, y: q.y + 0.05, z: q.z - q.tx * 2.4, yaw: 0, pose: "staan", arm: 1.5 });
      m.position.set(0.34, -0.46, -0.95);
      S.cam.add((S.prize = m));
      setTimeout(() => 0, 0);
      L.win(6);
    },
    update(dt, S, t) {
      const r = S.r;
      S.safe -= dt;
      c7.heal(dt, S, 60, 2.5);
      this.ride(dt, S);
      this.traffic(dt, S);
      this.thief(dt, S);
      if (S.hook > 0 && (S.hook -= dt) <= 0) this.grab(S);
      if (S.caught) return void this.view(dt, S, t);
      this.view(dt, S, t);
      c7.post.u.rush.value = c7.clamp((S.bike.v - 14) / 40, 0, 0.25);
      const gap = S.ds - r.s;
      if (r.s > BOUL - 60) c7.once(S, "boul", "De boulevard", "Meer ruimte, maar ook meer verkeer", 1900);
      if (r.s > BEFORE - 30) c7.once(S, "seine", "Langs de Seine", "Henk: “Mooi hè? KIJK UIT!”", 2300);
      if (r.s > LAAN - 30) c7.once(S, "toren", "De Eiffeltoren!", "Pak hem nu, straks is hij in de drukte weg!", 2600, "#ff9a6a");
      if (gap < 14 && S.got === 0) c7.once(S, "haak", "Nu! Spatie!", "Haak de tas met je wandelstok", 1700, "#9fe8a8");
      const back = [0, 0, 0][0];
      if (S.ds > END + back) {
        S.why = "De dief is in de drukte bij de Eiffeltoren verdwenen. Met jullie paspoorten.";
        S.cp = Math.max(24, Math.min(S.cp || 24, END - 1500));
        L.lose(S.why, 1.6);
      } else if (S.hp <= 0) {
        S.hp = 0;
        S.cp = [LAAN - 40, BEFORE + 60, BOUL].find((c) => r.s > c + 60) || S.cp || 0;
        if (S.cp > END - 900) S.cp = END - 900;
        L.lose(`${S.why}. De scooter is total loss.`, 1.4);
      }
    },
    action(S) {
      if (S.swing > 0 || S.caught) return;
      S.swing = 0.42;
      S.side = S.dd >= S.r.d ? 1 : -1;
      S.hook = 0.17;
    },
    after(dt, S, over) {
      const b = S.bike;
      const r = S.r;
      if (S.ended.win) {
        // he slides on without a bag and ends up on his bottom, the police are already there
        S.caught += dt;
        const k = S.caught;
        const stop = S.ds0 ?? (S.ds0 = S.ds);
        const u = 1 - Math.exp(-k * 1.5);
        const q = S.path.at(stop + 9 * u, S.dd, (S.tq ||= {}));
        S.dief.position.set(q.x, q.y + 0.05 + 0.12 * c7.smooth(0, 0.6, k), q.z);
        S.dief.rotation.set(0, q.yaw + 1.9 * u, 1.35 * c7.smooth(0, 0.7, k), "YXZ");
        if (k < 1.1 && R() < dt * 50) S.dust.add({ x: q.x, y: q.y + 0.2, z: q.z, vy: 0.7, vx: R() - 0.5, vz: R() - 0.5, life: 1.3, size: 0.4, grow: 1.1, col: [0.45, 0.42, 0.38], a: 0.35, cell: 0 });
        const a = S.path.at(stop + 9.5, S.dd + 1.7, {});
        Object.assign(S.agent, { x: a.x, y: a.y + 0.05, z: a.z, yaw: Math.atan2(-(q.x - a.x), -(q.z - a.z)), arm: 1.35 });
        const left = stop + 3.2 - r.s;
        b.v = Math.max(0, Math.min(b.v, Math.sqrt(Math.max(0, left) * 2 * 6)));
        r.s += b.v * dt;
        r.d = c7.ease(r.d, S.dd - 1.6, 1.6, dt);
        r.psi = c7.ease(r.psi, 0, 4, dt);
        b.phi = c7.ease(b.phi, 0, 4, dt);
        b.yawRate = 0;
        if (k > 2.2) c7.once(S, "klaar", "HEBBES!", "Henk: “Alles is er nog. Alleen… hij heeft mijn broodje opgegeten.”", 4600, "#9fe8a8");
      } else {
        b.v *= Math.exp(-dt * 2.5);
        b.phi = c7.ease(b.phi, S.hp <= 0 ? 0.9 : 0, 3, dt);
        S.ds += 15 * dt;
        c7.post.u.fade.value = c7.smooth(0.5, 1.5, over) * 0.8;
      }
      this.view(dt, S, c7.U.time.value);
      c7.post.u.rush.value *= Math.exp(-dt * 3);
    },
    draw(ctx, S) {
      c7.lifeBar(ctx, S, "SCOOTER");
      const gap = Math.max(0, S.ds - S.r.s);
      const near = gap < 6;
      H.bar(ctx, G.W / 2 - 90, 24, 180, near ? "HAAK DE TAS! (SPATIE)" : `DIEF ${Math.round(gap)} m`, c7.clamp(1 - gap / 120, 0, 1), near ? "#7ad08a" : "#ffd98a");
      H.panel(ctx, G.W - 128, 14, 114, 40, 0.5);
      for (let i = 0; i < 3; i++) {
        ctx.fillStyle = i < S.got ? "#9fe8a8" : "rgba(255,255,255,0.22)";
        ctx.fillRect(G.W - 116 + i * 34, 22, 22, 25);
        H.text(ctx, i < S.got ? "✓" : ["1", "2", "3"][i], G.W - 105 + i * 34, 40, 14, i < S.got ? "#103018" : "#ddd");
      }
      H.bar(ctx, 20, 66, 120, "TOT DE EIFFELTOREN", c7.clamp(S.ds / END, 0, 1), S.ds > END - 500 ? "#ff6a55" : "#8ac8ff", S.ds > END - 400);
      c7.speedo(ctx, S.bike.v > 0.4 ? S.bike.v : S.bv || 0);
      H.hint(ctx, S.bike.v < 1 && S.r.s > 40 ? "↑ gas · ↓ = achteruit" : "↑ gas · ↓ rem · ← → sturen · spatie = tas haken");
    },
    status: (S) => `🛵 Terug: ${S.got} van 3`,
    stop(S) {
      if (S) {
        S.bike.v = 0;
        S.prize?.removeFromParent();
      }
    },
  });
  const L = G.c9level1;
})();
