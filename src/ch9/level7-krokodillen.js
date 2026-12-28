// Chapter 9, level 7 (77 years): the tour boat sinks between the crocodiles. From log to log to the other side.
(() => {
  const c7 = G.c7;
  const H = c7.hud;
  const R = Math.random;
  const { sin, cos, PI, abs, min, max, hypot, atan2 } = Math;
  // what floats past: z, what, speed, distance between two
  const RIJ = [
    [-7.6, "stam1", 0.7, 9.4], [-10.8, "vlonder", -0.8, 6.2], [-14.0, "stam2", 1.15, 7.4], [-17.2, "rots", 0, 5.4], [-20.4, "krok", -0.7, 6.6],
    [-41.0, "tonnen", 1.0, 6.2], [-44.2, "stam1", -1.3, 9.8], [-47.4, "krok", 0.8, 6.6], [-50.6, "klein", -0.9, 4.6], [-53.8, "stam2", 1.4, 7.4],
  ];
  const MAAT = { stam1: [3.05, 0.42, 0.42], stam2: [2.2, 0.38, 0.36], vlonder: [1.55, 0.74, 0.10], tonnen: [1.5, 0.5, 0.27], koelbox: [0.72, 0.48, 0.34], boei: [0.62, 0.62, 0.17], rots: [1.35, 1.05, 0.5], krok: [1.55, 0.38, 0.2] };
  const I1 = [-31, 15, 9.4];
  const I2 = [-62, 9, 7.4];
  const BOOM = [-84, -66.4, 1.2];
  const SPR = [-70.6, -75.4, -80];
  const KANT = -104;
  const SLAAP = [[-1.6, -27.6, 1.9], [2.6, -30.2, -1.2], [-3.6, -32.4, 0.6], [1.0, -34.6, 2.6], [6.4, -34.2, 0.2], [-7.4, -29, 2.2]];
  const W = 36;

  const L = (G.c9level7 = c7.walkLevel({
    title: "Level 7: De krokodillenrivier (77 jaar)",
    intro: `<b>Australië.</b> De rondvaartboot heeft een gat, en het water zit vol krokodillen. Spring van stam naar stam naar de overkant.<br>
      <b>↑ ↓</b> lopen · <b>← →</b> draaien · <b>A D</b> opzij · <b>Shift</b> = rennen · <b>spatie</b> = <b>springen</b>.<br>
      Komt er een krokodil uit het water? <b>Spatie = klap met de peddel!</b> Langs slapende krokodillen: <b>sluipen met C of B</b>.`,
    next: "c9level8",
    needs: { tex: ["r_blok", "grass", "dirt", "rock", "sand", "sandstone", "water", "wood", "bark", "fabric"], packs: ["r_australie", "r_groen", "flora", "r_mens_a", "r_mens_d", "z_wapens", "z_bloed"], sky: "canyon" },
    fov: 72,
    near: 0.04,
    far: 6000,

    build(S) {
      const T = c7.T;
      c7.light(S, { sky: "canyon", horizon: true, haze: 7, rot: S.rot ?? 3.6, density: 0.0009, sunI: 3.4, envI: 1.0, expo: 1.0, shadowSize: 34, ground: [0.3, 0.2, 0.12] });
      S.tint = [1.05, 0.99, 0.92];
      const rnd = c7.rng(77);
      const A = "r_australie";
      const put = (name, x, y, z, ry = 0, pack = A) => {
        const m = c7.model(pack, name);
        m.position.set(x, y, z);
        m.rotation.y = ry;
        m.traverse((o) => o.isMesh && (o.castShadow = o.receiveShadow = true));
        S.scene.add(m);
        return m;
      };
      const n1 = (x, z) => 0.5 * sin(x * 0.31 + 1.3 * sin(z * 0.23)) + 0.3 * sin(z * 0.47 + x * 0.19) + 0.2 * sin(x * 0.9 + z * 0.7);
      const eil = (x, z, [cz, a, b], top) => {
        const r = hypot(x / a, (z - cz) / b) + 0.05 * n1(x * 2, z * 2);
        return -3.2 + (3.2 + top) * c7.smooth(1.28, 0.72, r);
      };
      const h = (x, z) => {
        let y = -3.2 + 0.3 * n1(x, z);
        y = max(y, eil(x, z, I1, 0.75 + 0.15 * n1(x, z)), eil(x, z, I2, 0.95));
        // the ford and the far bank
        const o = 3.0 * sin(x / 37) * c7.smooth(14, 50, abs(x));
        const wad = c7.smooth(24, 15, abs(x));
        y = max(y, -3.2 + 2.93 * c7.smooth(-79, -83.5, z) * wad);
        y = c7.lerp(y, max(y, 2.2 + 0.8 * n1(x / 3, z / 3) + 1.6 * c7.smooth(-112, -160, z)), c7.smooth(-96.5 + o, -107 + o, z));
        return c7.lerp(y, 2.4 + 0.8 * n1(x / 3, z / 3), c7.smooth(46 + 6 * sin(x / 41), 60 + 6 * sin(x / 41), z));
      };
      S.h = h;
      const mat = c7.terrainMat({ layers: [{ tex: "grass", uv: 0.4, far: 0.15, tint: [1.7, 1.25, 0.55] }, { tex: "dirt", uv: 0.4, far: 0.17, tint: [1.75, 0.95, 0.62] }, { tex: "sand", uv: 0.3, far: 0.2, tint: [0.62, 0.42, 0.28] }, { tex: "rock", uv: 0.3, far: 0.2, side: true, tint: [1.4, 0.8, 0.55] }], sv: false, bump: 1.2 });
      const w = (x, z, Q, ny) => {
        const y = h(x, z);
        Q[3] = c7.smooth(0.86, 0.7, ny) * c7.smooth(0.4, 1, y);
        const r = 1 - Q[3];
        const wet = c7.smooth(0.42, 0.12, y);
        Q[2] = r * wet;
        Q[1] = r * (1 - wet) * c7.clamp(0.72 + 0.6 * n1(x / 2, z / 2), 0, 1);
        Q[0] = max(0, r - Q[1] - Q[2]);
      };
      c7.ground(S, { x0: -30, z0: -112, x1: 30, z1: -20, step: 1, block: 46, mat, h, w });
      c7.ground(S, { x0: -330, z0: -330, x1: 330, z1: 210, step: 5, block: 60, mat, h: (x, z) => (abs(x) < 29 && z < -21 && z > -111 ? -9 : h(x, z) - (abs(x) < 34 && z < -16 && z > -116 ? 0.05 : 0)), w });
      c7.ground(S, { x0: -4800, z0: -4800, x1: 4800, z1: 4800, step: 160, block: 60, mat, h: (x, z) => (abs(x) < 340 && z < 220 && z > -340 ? -40 : abs(z + 25) < 90 ? -6 : 5 + 14 * sin(x / 700) * sin(z / 620)), w: (x, z, Q) => ((Q[1] = 0.8), (Q[0] = 0.2)) });
      // water, muddy
      const wn = c7.tex("water").n.clone();
      wn.repeat.set(260, 34);
      wn.needsUpdate = true;
      S.wn = S.track(wn);
      const wa = new T.Mesh(S.track(new T.PlaneGeometry(2600, 340).rotateX(-PI / 2)), S.track(new T.MeshStandardMaterial({ color: 0x6a4e22, roughness: 0.16, envMap: S.scene.environment, envMapIntensity: 0.42, normalMap: wn, normalScale: new T.Vector2(0.5, 0.5), transparent: true, opacity: 0.93 })));
      // our normal maps hold roughness in blue
      c7.packedNormal(wa.material);
      if (S.scene.environmentRotation) wa.material.envMapRotation.copy(S.scene.environmentRotation);
      wa.position.set(0, 0, -25);
      wa.receiveShadow = true;
      S.scene.add(wa);

      // ------------------------------------------------ the banks
      S.lods = [];
      const P_ = {};
      const M = (k) => (P_[k] ||= []);
      for (let i = 0; i < 9; i++) for (const s of [-1, 1]) {
        const x = (i - 4) * 41 + rnd() * 8;
        const z = s < 0 ? -168 - rnd() * 26 : 128 + rnd() * 20;
        const k = 0.9 + rnd() * 0.7;
        M("rotswand").push(c7.mtx(x, h(x, z) - 1.2, z, s < 0 ? 0 : PI, k));
      }
      for (let i = 0; i < 2400; i++) {
        const far = rnd() < 0.62;
        const x = (rnd() - 0.5) * 520;
        const z = far ? -104 - rnd() * 170 : 52 + rnd() * 110;
        const y = h(x, z);
        const k = rnd();
        if (y < 0.5 || (abs(x) < 7 && z > -125 && far)) continue;
        if (z < -150 && z > -205 && k > 0.5) continue;
        if (k < 0.10) M("gum").push(c7.mtx(x, y - 0.1, z, rnd() * 6, 0.7 + rnd() * 0.7));
        else if (k < 0.22) M("jstruik").push(c7.mtx(x, y - 0.05, z, rnd() * 6, 0.5 + rnd() * 0.6));
        else if (k < 0.30) M("roodrots1").push(c7.mtx(x, y - 0.2, z, rnd() * 6, 0.4 + rnd() * 1.1));
        else M("savanne").push(c7.mtx(x, y - 0.04, z, rnd() * 6, 1 + rnd() * 0.8));
      }
      for (let i = 0; i < 5200; i++) {
        const x = (rnd() - 0.5) * 130;
        const z = -97 - rnd() * 60;
        const y = h(x, z);
        if (y > 0.25) M("savanne").push(c7.mtx(x, y - 0.04, z, rnd() * 6, 0.8 + rnd() * 0.8));
      }
      for (let i = 0; i < 1500; i++) {
        const x = (rnd() - 0.5) * 240;
        const z = rnd() < 0.75 ? -94 - rnd() * 14 : 44 + rnd() * 14;
        const y = h(x, z);
        if (y > -0.5 && y < 0.35 && abs(x) > 6) M("riet").push(c7.mtx(x, y - 0.1, z, rnd() * 6, 0.8 + rnd() * 0.7));
      }
      for (const [cz, a, b] of [I1, I2])
        for (let i = 0; i < 260; i++) {
          const an = rnd() * 2 * PI;
          const r = 0.72 + rnd() * 0.32;
          const x = cos(an) * a * r;
          const z = cz + sin(an) * b * r;
          const y = h(x, z);
          if (abs(x) < 5.5 || y < -0.35) continue;
          M(rnd() < 0.7 ? "riet" : "savanne").push(c7.mtx(x, y - 0.1, z, rnd() * 6, 0.6 + rnd() * 0.6));
        }
      const sp = (pack, k, o) => P_[k]?.length && S.lods.push(c7.scatter({ near: c7.model(pack, k), far: o.far ? c7.model(pack, o.far) : null, items: P_[k], cell: o.cell || 60, lod: o.lod, max: o.max || o.lod, cast: o.cast }));
      const Gr = "r_groen";
      sp(A, "rotswand", { lod: 900, cell: 200 });
      sp(A, "roodrots1", { lod: 260 });
      sp(Gr, "gum", { far: "gum_ver", lod: 90, max: 700 });
      sp(Gr, "jstruik", { lod: 130, cast: false });
      sp(Gr, "savanne", { lod: 55, cell: 24, cast: false });
      sp(Gr, "riet", { lod: 110, cell: 40, cast: false });
      S.lods.forEach((l) => S.scene.add(l));
      put("bord", 3.4, h(3.4, -101.4) - 0.1, -101.4, PI);
      put("bord", -5.2, h(-5.2, -26.6) - 0.1, -26.6, 0.2);
      put("brugboom", 0, BOOM[2], (BOOM[0] + BOOM[1]) / 2 - 0.0, 0);
      for (const [x, z, s] of [[4.6, -64, 1], [-5, -61, 1.2], [6.5, -60, 0.8], [-3.6, -67, 0.8]]) put("roodrots1", x, h(x, z) + 0.1, z, x).scale.setScalar(s);
      put("gum", -6.4, h(-6.4, -63.6) - 0.1, -63.6, 1, Gr).scale.setScalar(0.7);
      this.uluru(S);

      // ------------------------------------------------ boat
      S.boot = put("boot", 0, 0, 0);
      S.dak = put("bootdak", 0, 2.62, 0.8);
      S.solid = [];
      S.zits = [];
      for (const z of [3.2, 1.9, 0.6]) for (const s of [-1, 1]) S.zits.push({ x0: s > 0 ? 0.47 : -1.55, x1: s > 0 ? 1.55 : -0.47, z0: z - 0.24, z1: z + 0.3, top: 1.4, low: -1 });
      S.zits.push({ x0: 0.33, x1: 1.07, z0: -1.95, z1: -1.45, top: 1.5, low: -1 });
      S.solid.push(...S.zits);
      S.muur = { x0: -40, x1: 40, z0: -99.2, z1: -97.6, top: 9, low: -2 };
      S.solid.push(S.muur);
      for (const [x, z, r] of [[4.6, -64, 1.6], [-5, -61, 1.9]]) S.solid.push({ x, z, r, top: 3, low: -1 });

      // ------------------------------------------------ everything that floats
      S.vlot = [];
      RIJ.forEach(([z, k, v, gap], r) => {
        const n = Math.ceil((2 * W) / gap);
        const len = n * gap;
        for (let i = 0; i < n; i++) {
          const kind = k === "klein" ? ["koelbox", "boei", "vlonder"][i % 3] : k;
          const [hw, hd, top] = MAAT[kind];
          const p = { r, z: z + (k === "klein" || k === "rots" ? (((i * 7) % 5) - 2) * 0.12 : 0), v, k: kind, x0: i * gap + (k === "rots" ? (((i * 13) % 7) - 3) * 0.2 : 0) + r * 2.3, len, hw, hd, top, dip: 0, ph: rnd() * 6, flip: rnd() < 0.5 };
          if (kind !== "krok") p.m = put(kind === "rots" ? "roodrots2" : kind, 0, 0, p.z, kind === "rots" ? rnd() * 6 : p.flip ? PI : 0);
          else p.kr = { yaw: v > 0 ? -PI / 2 : PI / 2 };
          S.vlot.push(p);
        }
      });
      S.kr = new c7.Herd(S, A, "krok", 60, (p, part, e, t) => this.pose(p, part, e, t));
      for (const p of S.vlot) if (p.kr) p.kr = S.kr.add({ yaw: p.kr.yaw, zwem: 1 });
      S.bijt = [0, 1].map(() => S.kr.add({ on: false, st: 0 }));
      S.slaap = SLAAP.map(([x, z, yaw]) => S.kr.add({ x, z, y: h(x, z) - 0.02, yaw, x9: x, z9: z, yaw9: yaw, st: "slaap", wek: 0, sc: 0.95 }));
      for (const q of S.slaap) for (const d of [-1.1, 0, 1.1]) S.solid.push((q.b9 ||= []) && ((q.b9[q.b9.length] = { x: q.x - sin(q.yaw) * d, z: q.z - cos(q.yaw) * d, r: 0.42, top: 1.2, low: -1 })));
      S.spr = SPR.map((z, i) => S.kr.add({ z, i, yaw: i % 2 ? PI / 2 : -PI / 2, sc: 1.0 }));
      S.rond = Array.from({ length: 11 }, (_, i) => S.kr.add({ cx: (rnd() - 0.5) * 50 + (rnd() < 0.5 ? -14 : 14), cz: [-26, 14, 24, -72, -78, -40, -60, -10, 30, -74, -47][i], r9: 3 + rnd() * 5, w9: (rnd() < 0.5 ? -1 : 1) * (0.16 + rnd() * 0.1), zwem: 1 }));
      S.barry = S.kr.add({ sc: 1.75, x: 0, z: -92 });
      S.barryB = [0, 1, 2].map(() => ({ x: 0, z: 0, r: 0.62, top: 1.3, low: -1 }));
      S.solid.push(...S.barryB);
      S.kan = new c7.Herd(S, A, "kangoeroe", 16, (p, part, e, t) => {
        const k = p.hop;
        if (part === "poten") e.x = k ? 0.9 * sin(p.ph) * k : 0;
        if (part === "staart") e.x = k ? -0.35 * sin(p.ph) * k : 0.05 * sin(t + p.ph);
      });
      for (let i = 0; i < 14; i++) S.kan.add({ x: (rnd() - 0.5) * 120, z: -112 - rnd() * 40, sc: 0.9 + rnd() * 0.35, v9: 3 + rnd() * 3, dir: rnd() < 0.5 ? -1 : 1, hop: i % 3 ? 1 : 0, yaw: rnd() * 6 });

      S.folk = new c7.Folk(S, ["henk", "ranger"], 4);
      S.henk = S.folk.add({ n: "henk", pose: "zit" });
      S.koel = put("koelbox", 0, 0, 0);
      S.ranger = S.folk.add({ n: "ranger", x: -2.4, z: -107, y: h(-2.4, -107), yaw: PI, pose: "zwaai" });
      S.brood = put("broodje", 0, -9, 0);
      S.brood.scale.setScalar(1.6);
      const img = c7.pack("common").img.sprites;
      S.spat = new c7.Particles(S, { max: 420, img: c7.pack("z_bloed").img.spat, grid: 4, near: 0.12 });
      S.nevel = new c7.Particles(S, { max: 120, img, grid: 4, near: 0.4 });

      const me = (S.me = new c7.Avon(S, { eye: 1.6, duck: 1.0, speed: 2.9, jump: 4.7, grav: 13, heal: 4, ground: (x, z, py) => this.grond(S, x, z, py) }));
      // the paddle in your hand
      S.peddel = c7.model(A, "peddel");
      S.peddel.traverse((o) => o.isMesh && ((o.frustumCulled = false), (o.castShadow = false)));
      S.hand = new T.Group();
      S.hand.add(S.peddel);
      S.hand.scale.setScalar(0.62);
      S.cam.add(S.hand);
      S.rects = [{ x0: -44, x1: 44, z0: -140, z1: 5.2 }];
      S.acts = [0, 1].map((i) => ({ x: 0, z: 0, r: 3.7, label: "KLAP MET DE PEDDEL!", on: () => S.bijt[i].st > 0.3 && S.bijt[i].st < 1.75 && !S.bijt[i].raak, do: () => this.mep(S, S.bijt[i]) }));
      S.acts.push({ x: 0, z: 0, r: 4.4, label: () => (S.barry.st === "moe" ? "MEP BARRY!" : "Wacht tot hij moe is…"), on: () => S.barry.st === "moe" && S.barry.tik < 2, do: () => this.mepBarry(S) });
      S.onDead = () => L.lose((S.why || "Opgegeten") + ".", 1.6);
      void me;
      this.reset(S);
      this.wereld(0, S, 0);
    },
    uluru(S) {
      const T = c7.T;
      const g = S.track(new T.SphereGeometry(1, 90, 40, 0, PI * 2, 0, PI / 2));
      const p = g.attributes.position;
      const c = new Float32Array(p.count * 3);
      for (let i = 0; i < p.count; i++) {
        const a = atan2(p.getZ(i), p.getX(i));
        const y = p.getY(i);
        const rib = 0.5 * sin(a * 31 + 2 * sin(a * 5)) + 0.3 * sin(a * 73) + 0.2 * sin(a * 11);
        const k = 1 + 0.035 * rib * c7.smooth(1, 0.6, y);
        p.setXYZ(i, p.getX(i) * 720 * k, y ** 0.55 * 205 * (1 + 0.05 * sin(a * 3) + 0.03 * sin(p.getX(i) * 9)), p.getZ(i) * 330 * k);
        const b = 0.85 + 0.2 * rib;
        c[i * 3] = 0.62 * b;
        c[i * 3 + 1] = 0.21 * b;
        c[i * 3 + 2] = 0.10 * b;
      }
      g.setAttribute("color", new T.BufferAttribute(c, 3));
      g.computeVertexNormals();
      const m = new T.Mesh(g, S.track(new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.95 })));
      m.position.set(420, -4, -2100);
      m.frustumCulled = false;
      S.scene.add(m);
    },
    // where the jaw, tail and legs are
    pose(p, part, e, t) {
      const z = p.zwem || p.run || 0;
      if (part === "kaak") e.x = -(p.bek || 0);
      else if (part === "staart") e.y = 0.35 * sin(t * (2 + 3 * z) + p.ph) * (0.25 + 0.75 * z);
      else if (p.run) c7.gait(p, part, e, 0.6);
      else if (p.zwem) e.x = -0.9;
    },
    dek(S, z) {
      return 0.57 - S.zink - z * 0.6 * S.hel;
    },
    grond(S, x, z, py) {
      if (z > -4.95 && abs(x) < 1.72 * (z < -1.6 ? 1 - 0.62 * c7.smooth(-1.6, -4.95, z) : 1)) {
        const y = this.dek(S, z);
        if (y > -0.35) return y;
      }
      if (z < BOOM[1] && z > BOOM[0] && abs(x) < 0.5 && (py === undefined || py > BOOM[2] - 0.55)) return BOOM[2];
      const y = S.h(x, z);
      if (y > -0.42) return y;
      for (const p of S.vlot) if (abs(z - p.z) < p.hd + 0.2 && abs(x - p.x) < p.hw + 0.18 && p.y + p.top > -0.25) return p.y + p.top;
      return -1e9;
    },
    reset(S) {
      const c = S.cp || 0;
      Object.assign(S, { tijd: 0, zink: c ? 4 : 0, hel: c ? 0.3 : 0, nat: 0, aT: 5, rijd: null, mepT: 0, said: c ? S.said || {} : {}, log: S.log || {}, why: "", klaar: 0, broodT: 0, laatst: c, vv: 0, wekT: 0 });
      for (const b of S.bijt) (b.st = 0), (b.on = false);
      for (const q of S.slaap) Object.assign(q, { x: q.x9, z: q.z9, yaw: q.yaw9, st: "slaap", wek: 0, bek: 0, run: 0, y: S.h(q.x9, q.z9) - 0.02 });
      Object.assign(S.barry, { x: 0, z: -92.5, y: -0.62, yaw: PI, st: "wacht", t: 0, hp: 6, tik: 0, bek: 0, weg: 0, on: true, zwem: 0.4 });
      S.muur.on = true;
      for (const q of S.zits) q.on = !c;
      const [x, z, y] = [[0, 4.0, 0.57], [0, -24.6], [0, -57.6], [0, -84.6]][c];
      S.me.put(x, z, 0, y ?? S.h(x, z));
      S.maatX = 3;
      S.koelP = [3, z + 1];
      S.spat.clear();
      S.nevel.clear();
      this.varen(0, S, S.t || 0);
    },
    begin(S) {
      if (!S.cp) H.say("DE BOOT ZINKT!", "Henk: “En ik had nog zó’n honger na die Vegemite.”", 3200, "#ffe0a8");
      else H.say("Verder!", "", 1200, "#ffe0a8");
    },
    au(S, n, why, txt, sub) {
      const f = S.me;
      if (S.nat > 0 || f.dead || S.klaar) return false;
      S.nat = 1.1;
      S.why = why;
      (S.log ||= {})[why] = (S.log[why] || 0) + n;
      f.hurt(n / 1.35, null);
      S.shake = 1.5;
      c7.flash(0.75, 0.05, 0.02, 0.32);
      if (!f.dead) H.say(txt, sub || "", 1200, "#ff9a7a");
      return true;
    },
    plons(S, x, z, n = 26, k = 1) {
      for (let i = 0; i < n; i++) {
        const a = R() * 2 * PI;
        const v = (0.6 + R() * 2.2) * k;
        S.spat.add({ x: x + cos(a) * 0.3, y: 0.05, z: z + sin(a) * 0.3, vx: cos(a) * v, vy: (1.6 + R() * 3.6) * k, vz: sin(a) * v, grav: 9.5, life: 0.7 + R() * 0.4, size: (0.03 + R() * 0.07) * k, st: 0.02, col: [0.62, 0.62, 0.5], a: 0.8, cell: 10 });
      }
      for (let i = 0; i < n / 5; i++) S.nevel.add({ x, y: 0.2, z, vx: (R() - 0.5) * 2, vy: 0.8 + R(), vz: (R() - 0.5) * 2, drag: 1, life: 0.8, size: 0.4 * k, grow: 1.2, col: [0.8, 0.8, 0.72], a: 0.28, cell: (R() * 4) | 0 });
    },
    bubbel(S, x, z, n = 1) {
      for (let i = 0; i < n; i++) S.spat.add({ x: x + (R() - 0.5) * 0.9, y: 0.02, z: z + (R() - 0.5) * 0.9, vx: 0, vy: 0.5 + R() * 0.7, vz: 0, grav: 4, life: 0.35 + R() * 0.2, size: 0.03 + R() * 0.05, col: [0.8, 0.82, 0.74], a: 0.8, cell: 10 });
    },
    slag(S) {
      S.mepT = 0.0001;
      S.shake = max(S.shake, 0.5);
    },
    mep(S, b) {
      this.slag(S);
      b.raak = 1;
      b.st = max(b.st, 1.7);
      this.plons(S, b.x, b.z, 20, 0.9);
      S.me.hp = min(100, S.me.hp + 1);
      H.say(["TIK!", "WEG JIJ!", "BOEM, OP Z’N NEUS!", "AF!"][(R() * 4) | 0], "", 700, "#a8ffb0");
      S.aT = 3.6 + R() * 2.2;
    },
    mepBarry(S) {
      const b = S.barry;
      this.slag(S);
      b.hp--;
      b.tik++;
      b.klap = 1;
      this.plons(S, b.x - sin(b.yaw) * 2.4, b.z - cos(b.yaw) * 2.4, 16, 1);
      if (b.hp <= 0) {
        b.st = "brood";
        b.t = 0;
        H.say("Henk gooit zijn boterham!", "“Hier! Vegemite! Eet jij het maar op!”", 2600, "#ffe0a8");
        S.broodT = 0.001;
      } else H.say("RAAK!", `Nog ${b.hp}x`, 700, "#a8ffb0");
    },
    varen(dt, S, t) {
      for (const p of S.vlot) {
        const x = (((p.x0 + p.v * t) % p.len) + p.len) % p.len;
        p.x = x - p.len / 2;
        const on = S.rijd === p;
        p.dip = c7.ease(p.dip, on ? 0.09 : 0, 5, dt);
        let y = p.k === "rots" ? 0 : 0.025 * sin(t * 1.6 + p.ph) - p.dip;
        if (p.kr) {
          // a back to stand on: he dives every now and then
          const c = (t + p.ph * 1.3) % 7.4;
          p.warn = c > 4.6 && c < 5.6;
          y = p.k ? c7.lerp(-0.02, -1.3, c7.smooth(5.6, 6.0, c) * (1 - c7.smooth(6.9, 7.4, c))) - p.dip + (p.warn ? 0.03 * sin(t * 40) : 0) : 0;
          Object.assign(p.kr, { x: p.x, z: p.z, y: y + p.top - 0.56, rol: p.warn ? 0.05 * sin(t * 31) : 0.02 * sin(t + p.ph) });
          if (p.warn && dt && R() < dt * 26) this.bubbel(S, p.x + (R() - 0.5) * 2, p.z);
        }
        p.y = y;
        if (p.m) {
          p.m.position.set(p.x, y + { stam1: -0.02, stam2: -0.02, vlonder: 0.05, tonnen: 0.02, koelbox: -0.01, boei: 0, rots: -0.02 }[p.k], p.z);
          if (p.k !== "rots") p.m.rotation.x = 0.03 * sin(t * 1.3 + p.ph) + (on ? 0.02 : 0);
        }
      }
    },
    update(dt, S, t) {
      const f = S.me;
      S.tijd += dt;
      S.nat = max(0, S.nat - dt);
      if (S.mepT) S.mepT = S.mepT + dt > 0.5 ? 0 : S.mepT + dt;
      this.varen(dt, S, t);
      // the boat goes down
      if (!S.cp && S.tijd > 2) {
        const k = S.tijd - 2;
        S.zink = 0.006 * k + 0.0011 * k * k;
        S.hel = min(0.32, 0.011 * k);
        if (k > 2) c7.once(S, "spring", "Naar de punt van de boot!", "Loop door het gangpad en spring op een boomstam", 2600, "#ffe0a8");
      } else if (S.cp) (S.zink = 4), (S.hel = 0.3);
      const inp = {};
      // riding along
      const op = !f.air && S.vlot.find((p) => abs(f.z - p.z) < p.hd + 0.2 && abs(f.x - p.x) < p.hw + 0.18 && abs(f.py - p.y - p.top) < 0.4);
      S.rijd = op || null;
      if (op) (S.vv = op.v), (S.laatst = op.r + 10);
      else if (!f.air) S.vv = 0;
      inp.dx = S.vv;
      const boom = f.z < BOOM[1] - 0.2 && f.z > BOOM[0] && f.py > 0.8;
      if (boom) {
        c7.once(S, "boom", "OVER DE BOOMSTAM", "Wacht als het water borrelt!", 2200, "#ffe0a8");
        S.laatst = 2;
        if (!f.air) inp.dx = 0.30 * sin(t * 1.15) + 0.18 * sin(t * 2.7);
        inp.roll = 0.03 * sin(t * 1.15);
      } else if (op) inp.roll = 0.015 * sin(t * 1.4);
      else if (!S.cp && f.z > -5) inp.roll = 0.02 * sin(t * 1.2);
      const land = !op && !f.air && !boom && f.z < -20 && f.py > -0.4;
      if (land && f.z < -23 && f.z > -40) this.cp(S, 1);
      if (land && f.z < -56 && f.z > -68) this.cp(S, 2);
      if (land && f.z < -83.5) this.cp(S, 3);
      if (S.klaar) inp.freeze = true;
      f.update(dt, inp);
      // in the water
      if (f.py < -0.75 && this.grond(S, f.x, f.z, f.py) < -1e8) this.water(S);
      else if (abs(f.x) > 31) {
        H.say("TE VER AFGEDREVEN!", "", 1200, "#ff9a7a");
        this.water(S, 1);
      } else if (op && abs(f.x) > 23) c7.once(S, "ver" + ((t / 9) | 0), "Je drijft af!", "Spring verder", 1100, "#ff9a6a");
      this.happen(dt, S, t);
      this.eiland(dt, S, t);
      this.springers(dt, S, t);
      this.dikke(dt, S, t);
      if (f.z < KANT && !S.klaar) {
        S.klaar = 0.001;
        S.cp = 0;
        f.act = null;
        H.say("AAN DE OVERKANT!", "Ranger: “G’day! Waarom ging u niet over de brug?”", 5200, "#a8ffb0");
        L.win(5);
      }
      this.wereld(dt, S, t);
    },
    cp(S, n) {
      if (n > (S.cp || 0)) {
        S.cp = n;
        S.me.hp = min(100, S.me.hp + 10);
        if (n < 3) H.say(n === 1 ? "Een eilandje!" : "Halverwege!", n === 1 ? "Sst… ze slapen. SLUIPEN: houd C of B vast" : "Zoek de omgevallen boom", 2400, "#a8ffb0");
      }
      if (S.laatst > 3 || S.laatst < n) S.laatst = n;
    },
    water(S, zacht) {
      const f = S.me;
      this.plons(S, f.x, f.z, 46, 1.3);
      if (!zacht) this.au(S, 20, "In het water gevallen, tussen de krokodillen", "PLONS!", "Henk trekt je er snel weer uit");
      if (f.dead) return;
      const hp = f.hp;
      const sf = f.safe;
      let x = 0;
      let z = 0;
      let y;
      let yaw = 0;
      const c = S.cp || 0;
      if (S.laatst >= 10) {
        const r = S.laatst - 10;
        const p = S.vlot.filter((q) => q.r === r && q.y > -0.3 && !q.warn).sort((a, b) => abs(a.x + a.v * 2) - abs(b.x + b.v * 2))[0];
        if (p) (x = p.x), (z = p.z), (y = p.y + p.top);
        else [x, z] = [[0, -4.2], [0, -36.6], [0, -57.6], [0, -84.6]][c];
      } else if (c === 0) {
        if (this.dek(S, -4) > -0.2) (x = 0), (z = -3.8);
        else {
          const p = S.vlot.filter((q) => q.r === 0).sort((a, b) => abs(a.x) - abs(b.x))[0];
          (x = p.x), (z = p.z);
        }
      } else [x, z] = [0, [0, -36.6], [0, -65.2], [0, -84.6]][c] || [0, -57.6];
      if (c === 1 && S.laatst < 10) (x = c7.clamp(f.x, -5, 5)), (z = f.z > -30 ? -25 : -36.8);
      if (c === 2 && S.laatst < 10) (x = 0), (z = -65.2);
      f.put(x, z, yaw, y ?? this.grond(S, x, z, 9));
      Object.assign(f, { hp, safe: sf });
      S.aT = max(S.aT, 3);
    },
    // a crocodile comes up next to you
    happen(dt, S, t) {
      const f = S.me;
      const varen = !!S.rijd;
      S.aT -= dt * (varen ? 1 : 0.25);
      if (S.aT < 0 && varen && !f.air) {
        const b = S.bijt.find((q) => !q.st);
        S.aT = 0.4;
        if (b) {
          const s0 = R() < 0.5 ? -1 : 1;
          for (const a of [s0 * 0.75, -s0 * 0.75, s0 * 0.35, s0 * 1.2, -s0 * 1.2]) {
            const an = f.yaw + a;
            const x = f.x - sin(an) * 2.5;
            const z = f.z - cos(an) * 2.5;
            const q = S.vlot.find((p) => abs(z - p.z) < p.hd + 0.7 && abs(x - p.x) < p.hw + 0.8);
            if (q || S.h(x, z) > -0.9 || (z > -5.5 && abs(x) < 2.4)) continue;
            Object.assign(b, { on: true, st: 0.001, x, z, yaw: atan2(-(f.x - x), -(f.z - z)), y: -1.4, raak: 0, v: S.rijd.v, bek: 0, tx: f.x, tz: f.z, pit: 0, zwem: 1 });
            S.aT = 4.4 + R() * 2.4;
            break;
          }
        }
      }
      S.bijt.forEach((b, i) => {
        if (!b.st) return;
        b.st += dt;
        b.x += b.v * dt;
        b.tx += b.v * dt;
        const k = b.st;
        const a = S.acts[i];
        const up = c7.smooth(0, 0.8, k) * 0.75 + c7.smooth(1.0, 1.4, k) * 0.75;
        const neer = c7.smooth(1.75, 2.6, k);
        b.y = -1.4 + up * 0.95 - neer * 1.6 + (b.raak ? -0.2 * neer : 0);
        b.pit = 0.42 * c7.smooth(0.9, 1.35, k) * (1 - neer) + (b.raak ? 0.3 * (1 - neer) : 0);
        b.bek = b.raak ? 0.15 : 0.75 * c7.smooth(0.8, 1.3, k) * (1 - c7.smooth(1.68, 1.75, k));
        const lunge = c7.smooth(1.0, 1.6, k) * (1 - neer) * 0.9;
        b.dx = lunge;
        a.x = b.x - sin(b.yaw) * lunge;
        a.z = b.z - cos(b.yaw) * lunge;
        a.y = f.py;
        if (k < 1 && R() < dt * 40) this.bubbel(S, b.x - sin(b.yaw) * 1.2, b.z - cos(b.yaw) * 1.2, 2);
        if (!b.hap && k > 1.72) {
          b.hap = 1;
          if (!b.raak) {
            this.plons(S, a.x, a.z, 18, 1);
            if (hypot(f.x - b.tx, f.z - b.tz) < 1.35) this.au(S, 18, "Gebeten door een krokodil", "HAP!", "Klap met de peddel zodra je hem ziet (spatie)");
          }
        }
        if (k > 2.7) (b.st = 0), (b.on = false), (b.hap = 0);
      });
      void t;
    },
    eiland(dt, S, t) {
      const f = S.me;
      const hier = f.z < -23.4 && f.z > -38.6 && S.cp === 1;
      S.wekM = 0;
      for (const q of S.slaap) {
        const d = hypot(q.x - f.x, q.z - f.z);
        for (const b of q.b9) b.on = q.st === "slaap";
        if (q.st === "slaap") {
          q.y = S.h(q.x, q.z) - 0.02 + 0.008 * sin(t * 1.4 + q.ph);
          const lawaai = f.air ? 1.2 : f.v > 3.3 ? 1.9 : f.v > 1.75 ? 1.05 : d < 1.3 ? 0.7 : 0;
          q.wek = c7.clamp(q.wek + (hier && d < 5.2 && lawaai ? lawaai * dt * (1.5 - d / 6) : -0.35 * dt), 0, 1.01);
          S.wekM = max(S.wekM, q.wek);
          q.bek = q.wek > 0.55 ? 0.15 : 0;
          if (q.wek > 1) (q.st = "jaag"), (q.t = 0), H.say("HIJ IS WAKKER!", "RENNEN!", 1300, "#ff6a4a");
        } else {
          q.t += dt;
          const weg = q.st === "weg";
          const tx = weg ? q.x + (q.x > 0 ? 9 : -9) : f.x;
          const tz = weg ? q.z : f.z;
          const w = atan2(-(tx - q.x), -(tz - q.z));
          q.yaw += atan2(sin(w - q.yaw), cos(w - q.yaw)) * min(1, dt * 3.4);
          const v = weg ? 1.8 : d > 2 ? 3.5 : 0.6;
          q.run = 1;
          q.ph += dt * v * 3.2;
          if (S.h(q.x, q.z) > -1.6 || weg) (q.x -= sin(q.yaw) * v * dt), (q.z -= cos(q.yaw) * v * dt);
          q.y = max(S.h(q.x, q.z), -0.45) - 0.02;
          q.bek = weg ? 0 : 0.35 + 0.3 * sin(q.t * 9);
          if (!weg && d < 2.5 && abs(f.py - q.y) < 1.2 && abs(atan2(sin(w - q.yaw), cos(w - q.yaw))) < 0.7) {
            if (this.au(S, 20, "Een slapende krokodil wakker gemaakt", "HAP!", "Sluipen (C of B), dan slapen ze door")) q.st = "weg";
          }
          if (!weg && (q.t > 6 || !hier)) q.st = "weg";
          if (abs(q.x) > 22) q.on = false;
        }
      }
    },
    springers(dt, S, t) {
      const f = S.me;
      for (const q of S.spr) {
        const c = (t + q.i * 1.35) % 3.9;
        const s = q.i % 2 ? -1 : 1;
        q.warn = c > 1.6 && c < 2.6;
        const k = c7.clamp((c - 2.6) / 1.0, 0, 1);
        q.x = -s * 3.6 + s * 7.2 * k;
        q.y = k > 0 && k < 1 ? -1.2 + 3.4 * sin(k * PI) : -2.4;
        q.pit = 1.0 * cos(k * PI);
        q.bek = 0.6 * sin(k * PI);
        q.on = abs(f.z - q.z) < 60;
        if (q.warn && R() < dt * 40) this.bubbel(S, -s * 2.4, q.z, 2);
        if (c > 2.6 && c - dt <= 2.6 && abs(f.z - q.z) < 30) this.plons(S, -s * 2.2, q.z, 22, 1);
        if (k >= 1 && c - dt < 3.6 && abs(f.z - q.z) < 30) this.plons(S, s * 2.6, q.z, 26, 1.1);
        if (k > 0.22 && k < 0.8 && abs(f.z - q.z) < 0.75 && f.py > 0.6) this.au(S, 18, "Door een springende krokodil gegrepen", "HAP!", "Wacht tot hij gesprongen heeft");
      }
    },
    dikke(dt, S, t) {
      const b = S.barry;
      const f = S.me;
      const A = S.acts[2];
      b.t += dt;
      b.klap = max(0, (b.klap || 0) - dt * 3);
      const kop = 3.0; // snout to middle
      const naar = (w, k) => (b.yaw += atan2(sin(w - b.yaw), cos(w - b.yaw)) * min(1, dt * k));
      const w = atan2(-(f.x - b.x), -(f.z - b.z));
      const d = hypot(f.x - b.x, f.z - b.z);
      const nx = (s) => (b.st = s) && (b.t = 0);
      if (b.st === "wacht") {
        b.y = c7.ease(b.y, -0.62, 2, dt);
        b.bek = 0;
        if (f.z < -85.2 && f.z > -99) nx("brul"), H.say("DIKKE BARRY!", "De baas van de rivier. Ontwijk zijn aanval, en mep dan!", 2800, "#ff9a6a"), this.plons(S, b.x, b.z, 50, 1.6);
      } else if (b.st === "brul") {
        b.y = c7.ease(b.y, -0.20, 4, dt);
        naar(w, 4);
        b.bek = 0.8 * sin(min(1, b.t / 1.8) * PI);
        S.shake = max(S.shake, 0.5);
        if (b.t > 1.9) nx("mik");
      } else if (b.st === "mik") {
        if (b.t < 0.75) naar(w, 5);
        b.bek = 0.75 * c7.smooth(0.1, 0.8, b.t);
        b.run = 0;
        if (b.t > 1.15) nx("stoot"), (b.ref = 0);
      } else if (b.st === "stoot") {
        const v = 9.5 * (1 - c7.smooth(0.35, 0.7, b.t));
        b.run = 1;
        b.ph += dt * v * 2;
        const x = b.x - sin(b.yaw) * v * dt;
        const z = b.z - cos(b.yaw) * v * dt;
        if (z < -82.6 && z > -97.4 && abs(x) < 15) (b.x = x), (b.z = z);
        b.bek = 0.75 * (1 - c7.smooth(0.42, 0.55, b.t));
        // distance from you to the line of his head
        const ux = -sin(b.yaw);
        const uz = -cos(b.yaw);
        const s = c7.clamp((f.x - b.x) * ux + (f.z - b.z) * uz, 0.6, kop + 0.9);
        const e = hypot(f.x - b.x - ux * s, f.z - b.z - uz * s);
        if (!b.ref && e < 0.95 && f.py < 0.9) (b.ref = 1), this.au(S, 22, "Opgegeten door Dikke Barry", "HAP!", "Stap opzij (A of D) als hij zijn bek opendoet"), (f.x += (f.x > b.x ? 1 : -1) * 0.5), (f.z += 0.6);
        if (R() < dt * 60) this.plons(S, b.x + ux * 2, b.z + uz * 2, 3, 0.8);
        if (b.t > 0.8) nx("moe"), (b.tik = 0);
      } else if (b.st === "moe") {
        b.run = 0;
        b.bek = 0.22 + 0.06 * sin(t * 7);
        b.rol = 0.05 * sin(t * 3);
        if (b.t > 2.7 || b.tik >= 2) nx("terug");
      } else if (b.st === "terug") {
        b.rol = 0;
        const ww = atan2(-(0 - b.x), -(-92.5 - b.z));
        const dd = hypot(b.x, b.z + 92.5);
        b.bek = 0;
        if (dd > 0.6 && b.t < 2) naar(ww, 4), (b.run = 1), (b.ph += dt * 7), (b.x -= sin(b.yaw) * 2.6 * dt), (b.z -= cos(b.yaw) * 2.6 * dt);
        else naar(w, 5);
        if (b.t > 1.5) nx("mik");
      } else if (b.st === "brood") {
        b.run = 0;
        naar(atan2(-(S.koelP[0] - b.x), -(S.koelP[1] - b.z)), 3);
        b.bek = 0.8 * c7.smooth(0.2, 0.8, b.t) * (1 - c7.smooth(1.15, 1.25, b.t)) + 0.15 * abs(sin(b.t * 9)) * c7.smooth(1.3, 1.5, b.t);
        if (b.t > 2.4) nx("vlucht"), H.say("BLÈÈÈH!", "Zelfs Barry lust het niet. Snel naar de kant!", 2600, "#a8ffb0"), (S.muur.on = false);
      } else {
        // he swims away as fast as he can
        naar(PI / 2 + 0.25, 3);
        b.run = 1;
        b.ph += dt * 16;
        b.x -= sin(b.yaw) * 6.5 * dt;
        b.z -= cos(b.yaw) * 6.5 * dt;
        b.y = -0.2 - 1.2 * c7.smooth(1.5, 4, b.t);
        if (R() < dt * 40 && b.t < 4) this.plons(S, b.x, b.z, 3, 0.8);
        if (b.t > 7) b.on = false;
      }
      if (S.broodT) {
        S.broodT += dt;
        const k = min(1, S.broodT / 1.15);
        const hx = b.x - sin(b.yaw) * 3;
        const hz = b.z - cos(b.yaw) * 3;
        S.brood.position.set(c7.lerp(S.koelP[0], hx, k), 1.1 + 2.4 * sin(k * PI) - 0.5 * k, c7.lerp(S.koelP[1], hz, k));
        S.brood.rotation.set(k * 9, k * 5, 0);
        S.brood.visible = k < 1;
      } else S.brood.visible = false;
      const vecht = b.on && b.st !== "vlucht";
      S.barryB.forEach((q, i) => {
        q.on = vecht;
        q.x = b.x - sin(b.yaw) * (i - 1) * 1.25;
        q.z = b.z - cos(b.yaw) * (i - 1) * 1.25;
      });
      const ns = c7.clamp((f.x - b.x) * -sin(b.yaw) + (f.z - b.z) * -cos(b.yaw), -1.6, kop);
      A.x = b.x - sin(b.yaw) * ns;
      A.z = b.z - cos(b.yaw) * ns;
      A.y = f.py;
      void d;
    },
    after(dt, S) {
      const f = S.me;
      const t = S.t;
      this.varen(dt, S, t);
      if (S.klaar) S.klaar += dt;
      f.dead ? f.update(dt, {}) : f.apply(dt, {});
      this.wereld(dt, S, t);
    },
    idle(t, S, dt) {
      this.varen(dt, S, t);
      this.wereld(dt, S, t);
    },
    wereld(dt, S, t) {
      const T = c7.T;
      const f = S.me;
      const c = S.cam.getWorldPosition(new T.Vector3());
      const zk = min(S.zink, 3.4);
      S.boot.position.set(0, -zk + 0.03 * sin(t * 1.1), 0);
      S.boot.rotation.set(S.hel * 0.62, 0, 0.02 * sin(t * 1.2));
      S.dak.position.set(0, 2.62 - zk, 0.8);
      S.dak.rotation.copy(S.boot.rotation);
      S.boot.visible = S.dak.visible = zk < 3.3;
      if (dt && S.zink > 0.3 && S.zink < 3 && R() < dt * 20) this.bubbel(S, (R() - 0.5) * 3, 3 + R() * 2, 2);
      for (const q of S.zits) q.on = S.zink < 0.7;
      // swimmers around you
      for (const q of S.rond) {
        const a = t * q.w9 + q.ph;
        Object.assign(q, { x: q.cx + cos(a) * q.r9, z: q.cz + sin(a) * q.r9 * 0.7, y: -0.46 + 0.02 * sin(t + q.ph), yaw: atan2(sin(a) * q.r9, -cos(a) * q.r9 * 0.7) + (q.w9 < 0 ? PI : 0) });
        q.on = S.h(q.x, q.z) < -0.7;
      }
      // the biter leans forward out of the water
      for (const b of S.bijt) if (b.on) (b.x9 = b.x), (b.z9 = b.z), (b.x -= sin(b.yaw) * (b.dx || 0)), (b.z -= cos(b.yaw) * (b.dx || 0));
      const B = S.barry;
      const kl = B.klap || 0;
      B.pit = 0.12 * kl;
      S.kr.draw(t);
      for (const b of S.bijt) if (b.on) (b.x = b.x9), (b.z = b.z9);
      for (const p of S.kan.all) {
        if (p.hop && dt) {
          p.ph += dt * 7.5;
          p.x += p.dir * p.v9 * dt;
          if (abs(p.x) > 70) p.dir *= -1;
          p.yaw = c7.ease(p.yaw, p.dir > 0 ? -PI / 2 : PI / 2, 4, dt);
        }
        p.y = S.h(p.x, p.z) + (p.hop ? 0.55 * max(0, sin(p.ph)) : 0);
        p.pit = p.hop ? 0.16 * cos(p.ph) : 0;
      }
      S.kan.draw(t);
      // Henk in the cool box, always somewhere close
      const op = f.z < -23.5 && f.z > -38.5 ? [17.5, f.z] : f.z < -56 && f.z > -68 ? [11.5, f.z] : f.z < -68 && f.z > -83 ? [4.6, f.z + 1] : f.z <= -83 ? [5.4, -81.4] : null;
      let g = op;
      if (!g) {
        // between two rows
        const r = RIJ.map((q) => q[0] + 1.6).filter((z) => z > f.z + 0.4);
        g = [f.x + 3.2, r.length ? r[r.length - 1] : 6.4];
        if (g[1] > -5.6) g = [3.4, max(-3, f.z)];
      }
      if (dt) for (const i of [0, 1]) S.koelP[i] = c7.ease(S.koelP[i], g[i], i ? 2.4 : 1.7, dt);
      const [kx, kz] = S.koelP;
      const ky = 0.03 * sin(t * 1.7);
      S.koel.position.set(kx, ky, kz);
      const kw = atan2(-(f.x - kx), -(f.z - kz));
      S.koel.rotation.set(0.03 * sin(t * 1.3), kw, 0.03 * sin(t * 1.6));
      Object.assign(S.henk, S.klaar ? { x: 2.1, z: f.z - 2.2, y: S.h(2.1, f.z - 2.2), yaw: PI, pose: "hoera" } : { x: kx + sin(kw) * 0.1, z: kz + cos(kw) * 0.1, y: ky - 0.46, yaw: kw, pose: "zit", arm: S.broodT && S.broodT < 0.5 ? 2.6 : undefined });
      S.koel.visible = !S.klaar;
      S.ranger.yaw = atan2(-(f.x - S.ranger.x), -(f.z - S.ranger.z));
      // the paddle
      const m = S.mepT;
      const k = m ? (m < 0.16 ? c7.smooth(0, 0.16, m) : 1 - c7.smooth(0.2, 0.5, m)) : 0;
      const b = f.bob || 0;
      const bw = min(1, (f.v || 0) / 2.6);
      S.hand.position.set(0.40 - 0.30 * k + cos(b) * 0.010 * bw, -0.30 + 0.10 * k - abs(sin(b)) * 0.014 * bw - (f.dead ? 0.5 : 0), -0.52 - 0.18 * k);
      S.hand.rotation.set(-0.42 - 1.2 * k, 0.15, -0.10 + 0.85 * k);
      S.wn.offset.set(-t * 0.055, t * 0.006);
      c7.follow(S, new T.Vector3(c.x, 0, c.z - 9));
      S.spat.update(dt);
      S.nevel.update(dt);
      S.folk.draw(t);
      S.lods.forEach((l) => l.lod(c));
    },
    over(ctx, S) {
      const f = S.me;
      if (S.ended || S.klaar) return;
      const Wd = G.W;
      H.bar(ctx, Wd / 2 - 90, 30, 180, `OVERKANT: ${max(0, Math.round(f.z - KANT))} m`, c7.clamp((f.z - KANT) / 108, 0, 1), "#ffd98a");
      const y = G.H * 0.42;
      const kop = (s, col, k) => {
        H.panel(ctx, Wd / 2 - 124, y - 20, 248, 38, 0.6);
        H.text(ctx, s, Wd / 2, y, 15, col, "center", 800);
        ctx.fillStyle = col;
        ctx.fillRect(Wd / 2 - 112, y + 8, 224 * c7.clamp(k, 0, 1), 4);
      };
      const b = S.barry;
      if (b.st !== "wacht" && b.st !== "vlucht" && b.st !== "brood") H.bar(ctx, Wd / 2 - 80, 62, 160, "DIKKE BARRY", b.hp / 6, "#ff6a55");
      const q = S.bijt.find((e) => e.st && e.st < 1.72 && !e.raak);
      if (b.st === "mik") kop("BEK OPEN: OPZIJ!  (A of D)", "#ff8a5a", 1 - b.t / 1.15);
      else if (q) kop("KROKODIL! KLAP  (spatie)", "#ff8a5a", 1 - q.st / 1.72);
      else if (S.rijd?.warn) kop("HIJ DUIKT! SPRING!", "#ff8a5a", 1);
      else if (S.wekM > 0.05) kop("SST! SLUIPEN  (C of B)", S.wekM > 0.5 ? "#ff6a4a" : "#ffd98a", S.wekM);
      else if (f.z < BOOM[1] + 0.6 && f.z > BOOM[0]) {
        const s = S.spr.find((e) => e.z < f.z && f.z - e.z < 3.4);
        if (s) {
          const c = (S.t + s.i * 1.35) % 3.9;
          const ok = c > 3.4 || c < 1.3;
          kop(ok ? "NU ERLANGS!" : "WACHT…", ok ? "#9dffa8" : "#ff8a5a", ok ? 1 : 0.5);
        }
      }
    },
    status: (S) => (S.klaar ? "Aan de overkant!" : ["Op de rivier", "Krokodilleneiland", "Over de boomstam", "Dikke Barry"][S.cp || 0]),
  }));
})();
