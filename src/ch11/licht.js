// Chapter 11, level 10 (100 years): the last photograph is the ride on the mobility scooter, exactly as it was.
// After that: room 12, the evening of your hundredth birthday, and then the road that goes on.
// Three worlds in one level: "begin" (the old level), "kamer" and "weg". In the last two nothing can go wrong.
(() => {
  const c7 = G.c7;
  const H = c7.hud;
  const { sin, cos, PI, abs, min, max, hypot, atan2 } = Math;
  const sm = c7.smooth;
  const ROOS = "#ffc8d8", JIJ = "#ffffff", HENK = "#a8d8ff", GOUD = "#ffe2a0";
  const zeg = (w, z, s = 2.6, c = "#ffd98a") => H.say(w, z, s * 1000, c);
  const wit = (k) => c7.flash(1, 0.98, 0.93, k);
  const oud = G.c10level5.def;
  const ROT = 4.049; // turns the sky so that its light is at the end of the road

  // ================================================================== the evening
  const LAP = { x: 3.36, y: 0.97, z: 5.06 };
  const kamer = {
    bouw(S) {
      const { T, put } = c7.toenHulp(S);
      c7.light(S, { sky: "z_nacht", density: 0.006, sunI: 0.35, envI: 1.1, expo: 1.55, disc: 0, shadow: false, glow: [0.004, 0.006, 0.01] });
      S.sat = 0.98;
      S.tint = [1.03, 1.0, 0.95];
      c7.avondrood(S, { nacht: true, licht: 0.75, bounds: [-1, -14, 40, 12], buiten: false });
      c7.deuren(S, ["d12", "d14"], ["d11", "d13", "d15"]);
      const lamp = (x, y, z, i, r) => {
        const l = new T.PointLight(0xffc896, i, r, 1.6);
        l.position.set(x, y, z);
        S.scene.add(l);
        return l;
      };
      S.lampen = [lamp(2.35, 1.25, 6.2, 5, 7), lamp(1.4, 2.0, 3.6, 2.2, 6)];
      put("z_vlieg", "slinger", 2.2, 2.45, 3.4, 0, 0.8);
      put("z_vlieg", "ballonnen", 0.7, 0, 3.0, 0.4);
      // a chair next to the bed
      const hout = c7.mat({ tex: "wood", uvs: 1, color: 0xb08a5c });
      const st = new T.Group();
      for (const [x, y, z, a, b, c] of [[0, 0.45, 0, 0.44, 0.04, 0.42], [0, 0.86, 0.2, 0.42, 0.16, 0.025], [-0.19, 0.22, -0.18, 0.035, 0.44, 0.035], [0.19, 0.22, -0.18, 0.035, 0.44, 0.035], [-0.19, 0.47, 0.2, 0.035, 0.94, 0.035], [0.19, 0.47, 0.2, 0.035, 0.94, 0.035]]) {
        const m = new T.Mesh(S.track(new T.BoxGeometry(a, b, c)), hout);
        m.position.set(x, y, z);
        st.add(m);
      }
      st.position.set(2.42, 0, 4.72);
      st.rotation.y = -2.45;
      S.scene.add(st);
      S.nav = new c7.Nav([], [-1, -14, 40, 12]); // you lie in the bed, nothing may push you out
      S.boek = c7.album3d(S);
      S.boek.position.set(LAP.x, LAP.y, LAP.z);
      S.boek.rotation.set(0.62, 0, 0);
      S.me = new c7.Opa(S, { x: 3.25, z: 5.72, yaw: 0, waas: 0.12, eye: 1.3, floor: () => 0 });
      S.D = Object.assign(new c7.Person(S, "mens_directeur", { state: "mens" }), { x: 2.42, z: 4.72, yaw: -2.45, sit: true });
      S.hk = Object.assign(new c7.Person(S, "henk", { state: "mens" }), { x: 1.55, z: 3.75 });
      S.volk = new c7.Folk(S, ["kind2"], 1);
      S.bram = S.volk.add({ n: "kind2", x: 2.65, z: 3.35, sc: 0.8, pose: "staan" });
      for (const p of [S.hk, S.bram]) p.yaw = atan2(-(3.25 - p.x), -(5.72 - p.z));
      S.boek.scherp((i) => (i < 9 ? 1 : 0));
      c7.roomEnv(S, 2.2, 1.4, 4.4, 0.8);
      S.lk0 = S.lk2.value;
    },
    begin(S) {
      S.fk = 0;
      S.kijkt = "boek";
      S.moe = 0;
      const naar = (n) => () => (S.kijkt = n);
      c7.film(S, [
        [1.6, () => zeg("De avond van je honderdste verjaardag", "Het bezoek is naar huis. Bijna al het bezoek.", 3.8, "#a8c8d8")],
        [5.4, () => (S.fk = 0.001)],
        [7.4, () => zeg("ROOS", "“Kijk, pap. De laatste. Hij is er weer.”", 3, ROOS)],
        [10.8, () => zeg("JIJ", "“Zesendertig kilometer per uur.”", 2.6, JIJ)],
        [13.6, () => (naar("roos")(), zeg("ROOS", "“En ik er maar achteraan.”", 2.6, ROOS))],
        [17.4, () => zeg("JIJ", "kijkt haar aan. Heel lang.", 3, JIJ)],
        [21.4, () => zeg("JIJ", "“Dag Roos.”", 3.4, JIJ)],
        [25.8, () => zeg("ROOS", "“…Dag pap.”", 3.6, ROOS)],
        [30.0, () => (naar("bram")(), zeg("BRAM", "“Opa? Is dat allemaal echt gebeurd?”", 2.8, GOUD))],
        [33.2, () => zeg("JIJ", "“Allemaal, Bram.”", 2.2, JIJ)],
        [35.8, () => (naar("henk")(), zeg("HENK", "“Die robot was kleiner, hoor.”", 2.6, HENK))],
        [39.2, () => (naar("bram")(), zeg("JIJ", "“Het album is voor jou. Achterin is nog plek.”", 3.6, JIJ))],
        [43.6, () => (naar("roos")(), zeg("JIJ", "“Ik ben moe, Roos.”", 2.8, JIJ), (S.moe = 1))],
        [47.2, () => zeg("ROOS", "“Slaap maar, pap. Ik blijf zitten.”", 4.2, ROOS)],
        [51.0, () => (S.moe = 2)],
        [57.0, () => {
          c7.wereld(S, "weg", (q) => weg.bouw(q));
          weg.begin(S);
        }],
      ]);
    },
    update(dt, S, t) {
      const f = S.me;
      if (S.fk && S.fk < 1) {
        S.fk = min(1, S.fk + dt / 2.4);
        S.tk = (S.tk || 0) + 1;
        if (S.tk % 4 === 0 || S.fk === 1) S.boek.scherp((i) => (i < 9 ? 1 : sm(0, 1, S.fk)));
      }
      const k = S.kijkt;
      if (k === "boek") f.kijk(LAP.x + (S.fk ? 0.1 : 0), LAP.y, LAP.z + (S.fk ? 0.06 : 0), dt, 1.3);
      else if (k === "roos") f.kijk(S.D.x, 1.13, S.D.z, dt, 1.5);
      else if (k === "bram") f.kijk(S.bram.x, 1.15, S.bram.z, dt, 1.6);
      else f.kijk(S.hk.x, 1.45, S.hk.z, dt, 1.6);
      f.update(dt, { freeze: true, oy: S.moe ? -0.04 * S.moe : 0 });
      for (const p of [S.D, S.hk]) p.pose(dt), p.place();
      S.volk.draw(t);
      // the eyes: heavy at first, and then shut
      const u = c7.post.u.fade;
      const T = S.film?.t || 0;
      const w = S.moe === 2 ? sm(51, 56, T) : S.moe === 1 ? 0.45 * max(0, sin((T - 44) * 0.9)) ** 3 : 0;
      u.value = c7.ease(u.value, w, S.moe === 2 ? 3 : 4, dt);
      c7.post.u.waas.value = S.moe ? 0.12 + 0.5 * w : 0.1;
      S.lk2.value = c7.ease(S.lk2.value, S.lk0 * (S.moe ? 0.55 : 1), 0.6, dt);
    },
  };

  // ================================================================== the road
  const S0 = 78, DS = 53; // the first photograph, and how far to the next
  const plekS = (i) => S0 + i * DS;
  const JONG = plekS(9) + 74; // from here you are thirty again
  const EIND = JONG + 262;
  const BREED = 1.75;
  const weg = {
    bouw(S) {
      const { T, put, doek } = c7.toenHulp(S);
      const rnd = c7.rng(100);
      c7.light(S, { sky: "z_oogst", horizon: true, haze: 3.4, til: 2, warm: [1.22, 1.02, 0.84], rot: ROT, density: 0.0035, sunI: 2.6, envI: 1.15, expo: 1.1, disc: 0, shadowSize: 30, ground: [0.5, 0.45, 0.38] });
      S.tint = [1.05, 1.0, 0.94];
      S.sat = 1.02;
      // the glow is ahead of you, but the light falls over your shoulder: otherwise everybody would be a shadow
      S.fogA[0] = S.sunDir.clone();
      S.sunDir = new T.Vector3(0.42, 0.62, 0.66).normalize();
      S.fog1 = S.scene.fog.color.clone();
      S.hz1 = S.sky.material.uniforms.hz.value.clone();
      S.env1 = S.scene.environmentIntensity;
      const path = (S.path = c7.route([[70, 0], [130, 24], [130, -34], [130, 30], [130, -32], [130, 26], [130, -14], [110, 0], [140, 0]], { hill: (s) => 62 * sm(20, EIND + 40, s) }));
      const q = {};
      const at = (s, d, dy = 0, ry = 0, sc = 1) => (path.at(s, d, q), c7.mtx(q.x, q.y + dy, q.z, q.yaw + ry, sc));
      const zet = (pack, n, s, d, ry = 0, dy = 0, sc = 1) => {
        path.at(s, d, q);
        return put(pack, n, q.x, q.y + dy, q.z, q.yaw + ry, sc);
      };
      // a strip of meadow with a road on it, and nothing but clouds on both sides
      const mat = c7.terrainMat({ layers: [{ tex: "meadow", uv: 0.3, far: 0.13, tint: [1.05, 1.05, 0.72] }, { tex: "asphalt", uv: 0.4, far: 0.17 }, { tex: "gravel", uv: 0.4, far: 0.17, tint: [1.75, 1.6, 1.35] }, { tex: "grass", uv: 0.35, far: 0.13 }] });
      const Gr = [1, 0, 0, 0], As = [0, 1, 0, 0], Za = [0, 0, 1, 0];
      const strook = (s0, s1, w) =>
        c7.ribbon(S, path, { mat, s0, s1, block: 120, step: 4, cols: [{ d: -13, y: -5, w: Gr }, { d: -9, y: -0.9, w: Gr }, { d: -6, y: -0.05, w: Gr }, { d: -BREED - 0.5, y: 0, w: Gr }, { d: -BREED, y: 0.03, w }, { d: 0, y: 0.06, w }, { d: BREED, y: 0.03, w }, { d: BREED + 0.5, y: 0, w: Gr }, { d: 6, y: -0.05, w: Gr }, { d: 9, y: -0.9, w: Gr }, { d: 13, y: -5, w: Gr }] });
      strook(0, 60, As);
      strook(60, path.len, Za);
      const gr = [], b1 = [], b2 = [], bo = [];
      const naast = () => (rnd() < 0.5 ? -1 : 1) * (BREED + 0.5 + rnd() * 5.4);
      for (let s = 2; s < path.len - 4; s += 0.12) gr.push(at(s, naast(), -0.02, rnd() * 6, 0.7 + rnd() * 0.7));
      // flowers in patches, and more of them the further you get
      for (let s = 12; s < path.len - 6; s += 5.2 - 3.6 * sm(60, EIND, s)) {
        const d0 = naast(), l = rnd() < 0.5 ? b1 : b2;
        for (let k = 0; k < 9; k++) {
          const d = d0 + (rnd() - 0.5) * 2.2;
          if (abs(d) > BREED + 0.3) l.push(at(s + (rnd() - 0.5) * 2.4, d, -0.02, rnd() * 6, 1.3 + rnd() * 0.9));
        }
      }
      for (let i = 0; i < 10; i++) bo.push(at(plekS(i) + 27, (i % 2 ? 1 : -1) * 5.6, -0.15, rnd() * 6, 0.62 + rnd() * 0.12));
      for (let s = JONG + 30; s < EIND - 14; s += 19) for (const sd of [-1, 1]) bo.push(at(s + sd * 3, sd * 5.4, -0.15, rnd() * 6, 0.62 + rnd() * 0.15));
      const sc = (pack, n, far, items, lod, mx, cast = true) => c7.scatter({ near: c7.model(pack, n), far: far && c7.pack(pack).obj[far] ? c7.model(pack, far) : undefined, items, cell: 30, lod, max: mx, cast });
      S.lods = [sc("flora", "gras1", null, gr, 34, 34, false), sc("flora", "bloem1", null, b1, 60, 60, false), sc("flora", "bloem2", null, b2, 60, 60, false), sc("r_groen", "bloesem", null, bo, 320, 320)];
      S.lods.forEach((l) => S.scene.add(l));

      // clouds: a bank along the edge, a sea of them further out, and a few towers. Dark below, bright on top
      S.wolk = [[1, 1, 1], [1, 1, 1], [1, 1, 1]];
      S.cloud = new c7.Particles(S, { max: 1150, img: c7.pack("common").img.sprites, grid: 4, near: 7, order: 3 });
      const bank = (s, d, y, r, n, h = 0.45) => {
        path.at(s, d, q);
        const [x0, y0, z0] = [q.x, q.y + y, q.z];
        for (let i = 0; i < n; i++) {
          const a = rnd() * 6.283, e = Math.sqrt(rnd()) * r;
          const u = rnd() * (1 - 0.6 * (e / r));
          S.cloud.add({ x: x0 + cos(a) * e, y: y0 + u * r * h, z: z0 + sin(a) * e, life: 1e9, size: r * (0.42 + rnd() * 0.25), a: 0.62, col: S.wolk[u > 0.42 ? 0 : u > 0.18 ? 1 : 2], cell: (rnd() * 4) | 0, fadeIn: 1e-9 });
        }
      };
      for (let s = -6; s < EIND + 70; s += 15) for (const sd of [-1, 1]) bank(s + rnd() * 8, sd * (13 + rnd() * 4), -4.6 - rnd() * 1.2, 6 + rnd() * 3, 3);
      for (let i = 0; i < 66; i++) bank(-40 + rnd() * (EIND + 300), (rnd() < 0.5 ? -1 : 1) * (34 + rnd() ** 1.5 * 190), -17 - rnd() * 7, 20 + rnd() * 22, 8);
      for (let i = 0; i < 17; i++) bank(40 + i * 62, (i % 2 ? 1 : -1) * (170 + rnd() * 190), -26, 48 + rnd() * 40, 13, 0.95);

      // the ten photographs, as big as a door
      const f = (S.volk = new c7.Folk(S, ["opa2", "kind1", "kind2", "kind3", "man", "soldaat", "vrouw", "agent", "heer", "dame", "toerist", "cowboy", "boerin", "regen", "regenv", "zusterw", "verkoper", "winterv"], 16));
      const wie = (n, s, d, o = {}) => {
        path.at(s, d, q);
        return f.add({ n, x: q.x, y: q.y + 0.0, z: q.z, yaw: q.yaw + PI + Math.sign(d) * 0.45, pose: "zwaai", s, ...o });
      };
      S.fotos11 = Array.from({ length: 10 }, (_, i) => {
        const sd = i % 2 ? -1 : 1;
        const m = zet("b_school", "lijst", plekS(i), sd * 4.15, -sd * 0.42, 1.72, 5.4);
        const o = doek(448, 336);
        G.c11foto(o.g, i, 0, 0, 448, 336, 0);
        const p = new T.Mesh(S.track(new T.PlaneGeometry(0.36, 0.27)), S.track(new T.MeshStandardMaterial({ map: o.t, roughness: 0.6, emissive: 0xffffff, emissiveMap: o.t, emissiveIntensity: 0.75 })));
        p.position.set(0, 0, 0.012);
        m.add(p);
        return { m, o, s: plekS(i), k: 0, y: m.position.y, p };
      });
      const P = plekS;
      wie("opa2", P(0) + 3, 2.75);
      [["kind1", 2.6], ["kind2", 3.2], ["kind3", 3.9]].forEach(([n, d], i) => wie(n, P(1) + 3 + i * 0.7, -d, { sc: 0.72, pose: i === 1 ? "staan" : "hoera" }));
      wie("man", P(2) + 3, 2.7, { pose: "hoera" });
      for (let i = 0; i < 5; i++) wie("soldaat", P(3) + 2.6 + i * 1.5, -2.65, { pose: "staan", yaw: (path.at(P(3) + 2.6 + i * 1.5, -2.65, q), q.yaw - PI / 2 - 0.6) });
      [["vrouw", 2.6], ["agent", 3.3], ["toerist", 4.0], ["heer", 2.9]].forEach(([n, d], i) => wie(n, P(4) + 3 + (i % 3) * 0.9 + (i > 2 ? 2.4 : 0), d, { pose: "hoera" }));
      zet("b_winter", "paard", P(5) + 4.6, -3.5, PI - 0.75);
      zet("z_vlieg", "feesttafel", P(6) + 5.5, 3.6, PI / 2);
      zet("z_vlieg", "ballonnen", P(6) + 3.4, 2.75, 0.3);
      wie("dame", P(6) + 4.0, 3.6, { pose: "hoera" });
      wie("verkoper", P(6) + 7.6, 3.4, { pose: "staan" });
      [["toerist", 2.6], ["vrouw", 3.3], ["winterv", 2.9]].forEach(([n, d], i) => wie(n, P(7) + 3 + i * 1.1, -d, { pose: i === 1 ? "staan" : "hoera" }));
      [["cowboy", 2.5], ["boerin", 3.2], ["regen", 3.9], ["regenv", 2.7], ["heer", 3.4], ["dame", 2.6], ["man", 3.3]].forEach(([n, d], i) => wie(n, P(8) + 2.8 + i * 1.0, d, { pose: i % 2 ? "staan" : "hoera" }));
      S.ria = wie("zusterw", P(9) + 3, -2.7);

      // where it ends: a tree, a bench, and somebody who has waited for you
      zet("r_groen", "bloesem", EIND + 9, 4.6, 0.6, -0.1, 1.0);
      zet("r_groen", "bloesem", EIND + 11, -5.2, 2.6, -0.1, 0.9);
      zet("b_spul", "tuinbank", EIND + 6.4, 2.1, PI + 0.35 * -1);
      path.at(EIND + 3.5, 0.35, q);
      S.marie = Object.assign(new c7.Person(S, "mens_marie", { state: "mens" }), { x: q.x, y: q.y + 0.05, z: q.z, yaw: q.yaw + PI });
      const gl = doek(128, 128);
      const gg = gl.g.createRadialGradient(64, 64, 2, 64, 64, 63);
      gg.addColorStop(0, "rgba(255,255,255,1)");
      gg.addColorStop(0.25, "rgba(255,244,214,0.62)");
      gg.addColorStop(1, "rgba(255,226,170,0)");
      gl.g.fillStyle = gg;
      gl.g.fillRect(0, 0, 128, 128);
      S.zon = new T.Sprite(S.track(new T.SpriteMaterial({ map: gl.t, blending: T.AdditiveBlending, depthWrite: false, fog: false, transparent: true, color: new T.Color(1.6, 1.45, 1.2) })));
      path.at(EIND + 130, 0, q);
      S.zon.position.set(q.x, q.y + 26, q.z);
      S.scene.add(S.zon);
      S.zacht = new T.PointLight(0xfff0d8, 0, 9, 1.4);
      path.at(EIND + 2.6, -0.6, q);
      S.zacht.position.set(q.x, q.y + 2.3, q.z);
      S.scene.add(S.zacht);

      // you, on the scooter, and later on the motorbike
      S.kar = new c7.Kar(S, { pack: "b_spul", name: "scoot", eye: [0, 1.36, 0.16], look: -0.1, wmax: 0.62 });
      S.bike2 = new c7.Moto(S, { model: "bike" });
      S.bike2.rig.visible = false;
      S.lamp = new T.SpotLight(0xffe0b0, 26, 30, 0.5, 0.8, 1.3);
      S.lamp.position.set(0, 0.8, -0.8);
      S.lamp.target.position.set(0, -0.4, -9);
      S.kar.rig.add(S.lamp, S.lamp.target);
      S.bike = S.kar;
      S.kop = S.kar.head;
      S.me = { o: {}, x: 0, y: 0, z: 0, yaw: 0, v: 0, hk: 0, hid: null, act: null, crouch: 0, rig: S.kar.rig, update() {}, space() {}, kijk() {}, eruit() {}, put() {} };
      S.r = new c7.RoadRider(S.kar, path, 8, 0);
    },
    begin(S) {
      Object.assign(S, { i: -1, jong: 0, aan: 0, t0: 0, weg: 0, zegt: 0 });
      S.kar.v = 0;
      S.film = null;
      c7.post.u.waas.value = 0;
      this.licht(S, 8);
      zeg("…", "Je zit weer op de scootmobiel. Het is stil.", 3.6, "#a8c8d8");
    },
    // from a foggy night to a morning without an end
    licht(S, s) {
      const k = sm(20, 330, s);
      const e = sm(JONG, EIND + 6, s);
      const g = c7.lerp(0.05, 1, k ** 1.6);
      const C = S.scene.fog.color;
      C.copy(S.fog1).multiplyScalar(g * 1.0);
      C.r += 0.006 + 0.05 * e;
      C.g += 0.008 + 0.05 * e;
      C.b += 0.014 + 0.04 * e;
      S.scene.fog.density = c7.lerp(0.05, 0.0019, sm(8, 150, s)) + 0.0022 * e;
      const U = S.sky.material.uniforms;
      U.gain.value = g * (1 + 0.12 * e);
      U.hz.value.set(C.r, C.g, C.b, S.hz1.w);
      S.sun.intensity = 2.6 * k * k * (1 + 0.25 * e);
      S.scene.environmentIntensity = S.env1 * c7.lerp(0.09, 1, k ** 1.4) * (1 + 0.3 * e);
      const h = c7.lerp(0.035, 1, k ** 1.5);
      const kl = (i, r, g2, b2) => ((S.wolk[i][0] = r * h), (S.wolk[i][1] = g2 * h), (S.wolk[i][2] = b2 * h));
      kl(0, 1.32 + 0.2 * e, 1.18 + 0.26 * e, 1.02 + 0.3 * e);
      kl(1, 0.96 + 0.3 * e, 0.88 + 0.3 * e, 0.84 + 0.3 * e);
      kl(2, 0.60 + 0.4 * e, 0.60 + 0.38 * e, 0.68 + 0.3 * e);
      S.zon.material.opacity = sm(60, 420, s) * (0.55 - 0.2 * e);
      S.zon.scale.setScalar(70 + 90 * e);
      S.lamp.intensity = 26 * (1 - sm(60, 220, s));
      S.zacht.intensity = 0.25 * e;
      const w = S.weg ? sm(0, 0.6, S.weg) : 0; // the glow only takes over when she has said “kom”
      c7.post.u.bloom.value = 0.12 + 0.06 * k * (1 - e) - 0.05 * e + 0.4 * w;
    },
    woorden(S) {
      const s = S.r.s;
      const Z = (S.lijn ||= [
        [16, () => zeg("JIJ", "“Hè? De accu was toch leeg?”", 2.8, JIJ)],
        [34, () => zeg("HENK, ver weg", "“Ik heb hem opgeladen, kerel. Eindelijk.”", 3.4, HENK)],
        [P0(0), () => zeg("JE TWEELING", "“Honderd jaar. En nu was ík het eerst.”", 3.6, GOUD)],
        [P0(1), () => zeg("DE KINDEREN", "“Hij is het! Hij is het echt!”", 3, GOUD)],
        [P0(2), () => zeg("DE TRAINER", "“Handen hoog, jongen. Goed gedaan.”", 3.2, GOUD)],
        [P0(3), () => zeg("HET KONVOOI", "“Allemaal thuisgekomen. Door u.”", 3.8, GOUD)],
        [P0(4), () => zeg("DE STAD", "“Dat is 'm! Die van de robot!”", 3, GOUD)],
        [P0(5), () => zeg("Daar is je paard.", "Het heeft al die tijd gewacht.", 3.6, GOUD)],
        [P0(6), () => zeg("Taart.", "Er was altijd taart.", 3, GOUD)],
        [P0(7), () => zeg("HENK, ver weg", "“Rij maar vast vooruit. Ik kom later. En rem in de bochten!”", 4, HENK)],
        [P0(8), () => zeg("ZEVEN MENSEN", "“Bedankt voor de lift!”", 3, GOUD)],
        [P0(9), () => zeg("ZUSTER RIA", "“Zo hard als u wilt, meneer Jansen.”", 3.4, GOUD)],
        [P0(9) + 34, () => zeg("ROOS, heel zacht", "“Pap? Je mag wel gaan, hoor.”", 4.2, ROOS)],
        [P0(9) + 66, () => zeg("ROOS", "“Ik red me wel. Dat heb ik van jou.”", 4, ROOS)],
        [JONG + 34, () => zeg("Je handen doen geen pijn meer.", "", 3.4, GOUD)],
        [JONG + 92, () => zeg("ROOSJE, achterop", "“Harder, papa!”", 3.2, ROOS)],
        [JONG + 165, () => zeg("", "Er staat iemand op je te wachten.", 3.4, GOUD)],
      ]);
      while (S.zegt < Z.length && s >= Z[S.zegt][0]) Z[S.zegt++][1]();
    },
    // the scooter becomes the motorbike of 1975
    wissel(S) {
      S.jong = 1;
      S.kar.rig.visible = false;
      S.bike2.rig.visible = true;
      S.bike2.v = max(8, S.kar.v);
      const r = new c7.RoadRider(S.bike2, S.path, S.r.s, S.r.d);
      S.r = r;
      S.bike = S.bike2;
      S.kop = S.bike2.head;
      S.me.rig = S.bike2.rig;
      S.kop.add(S.cam);
      S.cam.position.set(0, 0, 0);
      S.cam.rotation.set(0, 0, 0);
      S.flashSpeed = 0.75;
      wit(1);
    },
    update(dt, S, t) {
      const r = S.r, b = S.bike;
      const u = c7.post.u;
      S.aan += dt;
      u.fade.value = S.aan < 1 ? 1 : c7.ease(u.fade.value, 0, 0.9, dt);
      // it drives by itself; you can go a bit faster or slower, and steer
      const h = c7.ride();
      const rest = EIND - r.s;
      const wil = rest < 60 ? min(S.jong ? 15 : 9, max(0, rest) * 0.3 + 0.25) : S.jong ? (h.gas ? 21 : h.brake ? 10 : 15.5) : S.aan < 3.4 ? 0 : (h.gas ? 9.6 : h.brake ? 4 : 7.4) * sm(3.4, 9, S.aan);
      const op = b.v < wil;
      const inp = { gas: op ? min(1, (wil - b.v) * 0.8 + 0.25) : 0, brake: b.v > wil + 0.4 ? min(1, (b.v - wil) * 0.25) : 0, steer: rest < 40 ? c7.clamp((-0.5 - r.d) * 0.3, -0.5, 0.5) : h.steer };
      if (rest < 0.7) (b.v = 0), (inp.gas = inp.brake = 0);
      r.step(dt, inp, S.jong ? { vmax: 24, acc: 6, assist: 1, settle: 1.6, maxPsi: 0.3, maxLean: 0.5, lane: 0, keep: 0.05 } : { vmax: 11, acc: 3, stop: 6, back: 0, base: 1.15, lock: 0.5, lat: 5.2, quick: 5, assist: 1, settle: 1.4, maxPsi: 0.35 });
      r.d = c7.clamp(r.d, -BREED + 0.45, BREED - 0.45);
      r.s = min(r.s, EIND);
      const q = r.pose(0.05);
      b.view(dt, { rough: 0.35 });
      Object.assign(S.me, { x: q.x, y: q.y, z: q.z, yaw: q.yaw });
      this.licht(S, r.s);
      this.woorden(S);
      if (!S.jong && r.s > JONG) this.wissel(S);
      for (const [i, F] of S.fotos11.entries()) {
        F.m.position.y = F.y + 0.05 * sin(t * 0.8 + i);
        const k = sm(F.s - 34, F.s - 13, r.s);
        if (k !== F.k && (abs(k - F.k) > 0.05 || k === 1 || k === 0)) {
          F.k = k;
          G.c11foto(F.o.g, i, 0, 0, 448, 336, k);
          F.o.t.needsUpdate = true;
        }
      }
      for (const p of S.volk.all) p.on = p.s > r.s - 8 && p.s < r.s + 90;
      S.volk.draw(t);
      S.lods.forEach((l) => l.lod(b.rig.position));
      c7.follow(S, b.rig.position);
      S.cloud.update(dt);
      S.marie.pose(dt);
      S.marie.place();
      u.rush.value = S.jong ? c7.clamp((b.v - 12) / 60, 0, 0.12) : 0;
      if (rest < 0.7 && !S.film && !S.weg) this.marie(S);
      if (S.weg) {
        S.weg = min(1, S.weg + dt / 4.2);
        S.flashSpeed = 0;
        wit(sm(0, 1, S.weg));
      }
    },
    marie(S) {
      S.kijk = 1;
      c7.film(S, [
        [1.0, () => zeg("MARIE", "“Daar ben je.”", 2.8, "#ffffff")],
        [4.4, () => zeg("MARIE", "“Je bent laat.”", 2.6, "#ffffff")],
        [7.6, () => zeg("JIJ", "“Ik moest eerst alles nog een keer zien.”", 3.4, JIJ)],
        [11.6, () => zeg("MARIE", "“En?”", 2, "#ffffff")],
        [14.2, () => zeg("JIJ", "“Het was prachtig.”", 3.4, JIJ)],
        [18.2, () => zeg("MARIE", "“Kom. Ik heb een plekje vrijgehouden.”", 4, "#ffffff")],
        [20.4, () => (S.weg = 0.001)],
        [26.6, () => G.c11level10.win(0.6)],
      ]);
    },
  };
  const P0 = (i) => plekS(i) - 17;

  // ================================================================== and the ride before it
  const L = (G.c11level10 = c7.level({
    ...oud,
    next: null,
    needs: {
      tex: [...new Set([...oud.needs.tex, ...c7.HUISTEX, "meadow", "gravel"])],
      packs: [...new Set([...oud.needs.packs, ...c7.HUISPAK, "b_school", "b_winter", "b_mens_h", "b_mens_marie", "z_henk", "z_vlieg", "r_mens_a", "r_mens_b", "r_mens_f", "r_groen", "bike"])],
      sky: oud.needs.sky,
      skies: ["z_nacht", "z_oogst"],
    },
    far: 2500,
    build(S) {
      S.L = L;
      oud.build.call(this, S);
    },
    reset(S) {
      if (S.wk && S.wk !== "begin") c7.wereld(S, "begin");
      S.L = L;
      S.flashSpeed = undefined;
      S.film = null;
      oud.reset.call(this, S);
    },
    // the battery is flat; nobody has to come and fetch you this time
    einde(S) {
      S.veilig = true;
      zeg("Stil.", "Achter je stopt een auto. Er stapt iemand uit met een fototoestel.", 3.4, "#ffe2a0");
      c7.film(S, [
        [5.4, () => {
          c7.wereld(S, "kamer", (q) => kamer.bouw(q));
          S.flashSpeed = 0.45;
          wit(1);
          kamer.begin(S);
        }],
      ], (dt, T) => {
        this.verkeerd(dt, S);
        this.zicht(dt, S, S.t);
        if (T > 3.0) wit(sm(3.0, 5.2, T));
      });
    },
    update(dt, S, t) {
      if (S.wk === "kamer") return c7.filmLoop(dt, S), S.wk === "kamer" && kamer.update(dt, S, t);
      if (S.wk === "weg") return c7.filmLoop(dt, S), weg.update(dt, S, t);
      oud.update.call(this, dt, S, t);
    },
    after(dt, S, over) {
      if (S.wk === "weg") return (S.weg = max(S.weg, 0.9)), weg.update(dt, S, S.t);
      if (S.wk === "kamer") return;
      oud.after.call(this, dt, S, over);
    },
    idle(t, S, dt) {
      if (S.wk && S.wk !== "begin") this.reset(S);
      oud.idle.call(this, t, S, dt);
    },
    draw(ctx, S, t) {
      if (S.wk === "kamer") return;
      if (S.wk === "weg") {
        const a = max(0, min(1, 1 - (S.r.s - 60) / 30)) * min(1, S.aan / 3);
        if (a > 0) {
          ctx.save();
          ctx.globalAlpha = a;
          const vol = sm(34, 52, S.r.s);
          H.bar(ctx, 20, 24, 120, `ACCU ${Math.round(vol * 100)}%`, vol, vol > 0.25 ? "#ffe2a0" : "#ff8a55");
          if (S.aan > 5) H.hint(ctx, "Hij rijdt vanzelf · ← → sturen · ↑ iets harder · ↓ iets rustiger");
          ctx.restore();
        }
        return;
      }
      oud.draw.call(this, ctx, S, t);
    },
    stop(S) {
      const u = c7.post.u;
      if (u) u.waas.value = u.rush.value = u.fade.value = 0;
      if (S?.bike) S.bike.v = 0;
    },
  }));
  c7.LICHT = { kamer, weg, JONG, EIND, plekS };
})();
