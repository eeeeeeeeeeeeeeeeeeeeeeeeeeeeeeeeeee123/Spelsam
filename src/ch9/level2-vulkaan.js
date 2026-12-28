// Chapter 9, level 2 (72 years): the volcano wakes up. Down the mountain in a car that is older than Henk's jokes.
(() => {
  const c7 = G.c7;
  const H = c7.hud;
  const R = Math.random;
  const { sin, cos, PI, abs } = Math;
  // terrace, hairpins through the vineyards, village, field of lava, viaduct, coast road, quay
  const BITS = [[160, 0], [84, -75], [140, 0], [64, 165], [220, -10], [64, -165], [200, 10], [64, 160], [120, 0], [92, -85], [60, 0], [120, 20], [120, -35], [100, 25], [120, -10], [200, 0], [160, 0], [84, -70], [440, 8], [76, 62], [152, 0]];
  const CUM = BITS.reduce((a, b) => [...a, a[a.length - 1] + Math.round(b[0] / 4) * 4], [0]);
  const DORP0 = CUM[10] + 20;
  const DORP1 = CUM[15] - 10;
  const BRUG0 = CUM[16];
  const BRUG1 = CUM[17];
  const KUST = CUM[18];
  const KADE = CUM[20];
  const END = CUM[21];
  const HW = (s) => c7.lerp(4.7, 4.1, c7.smooth(DORP0 - 20, DORP0, s) * (1 - c7.smooth(DORP1, DORP1 + 20, s)));
  const village = (s) => s > DORP0 && s < DORP1;
  const onBridge = (s) => s > BRUG0 && s < BRUG1;
  const CPS = [24, CUM[6], DORP0 - 30, BRUG0 - 110, KUST + 20];

  G.c9level2 = c7.level({
    title: "Level 2: De vulkaan (72 jaar)",
    intro: `<b>Italië.</b> Net als Henk zijn eerste hap pizza neemt, barst de vulkaan uit. Jullie hebben alleen een heel oud autootje. Naar de haven, daar vertrekt de laatste boot!<br>
      <b>↑</b> gas · <b>↓</b> remmen en achteruit · <b>← →</b> sturen · <b>spatie</b> = <b>toeteren</b>, dan gaan schapen en mensen opzij.<br>
      Kijk in je <b>spiegel</b>: daar komt de lava aan. Rem op tijd voor de haarspeldbochten en rijd niet door de lavaplassen.`,
    next: "c9level3",
    needs: { tex: ["asphalt", "r_kassei", "r_lava", "meadow", "dirt", "rock", "concrete", "water", "bark", "wood", "fabric", "leather", "z_golf", "z_stuc", "r_blok", "z_staal"], packs: ["flora", "cars", "r_kar", "r_italie", "r_groen", "r_mens_a", "r_mens_b", "r_mens_c", "r_parijs"], sky: "z_oogst" },
    fov: 66,
    near: 0.08,
    far: 7000,

    build(S) {
      const T = c7.T;
      c7.light(S, { sky: "z_oogst", horizon: true, haze: 9, rot: 2.2, density: 0.00042, sunI: 3.0, envI: 0.85, expo: 1.0, shadowSize: 48, ground: [0.2, 0.17, 0.12] });
      S.tint = [1.07, 0.98, 0.88];
      // the road first, seen from above; then the hill under it
      const flat = c7.route(BITS, {});
      const q = {};
      const e = flat.at(KADE, 0, {});
      const zs = (S.zs = e.z - 18); // coast line
      const bm = flat.at((BRUG0 + BRUG1) / 2, 0, {});
      const hill = (x, z) => {
        const t = z - zs;
        if (t < 0) return Math.max(-9, 2.4 + t * 0.4);
        const k = c7.smooth(60, 320, t);
        return 2.4 + t * 0.012 + Math.max(0, t - 60) * 0.118 + k * (7 * sin(x / 83 + 1) * sin(z / 97) + 3 * sin(x / 31 + z / 43));
      };
      const ys = [];
      for (let s = 0; s <= flat.len; s += 4) ys.push(hill(flat.at(s, 0, q).x, q.z));
      const sm = ys.map((_, i) => {
        let a = 0;
        let n = 0;
        for (let k = -9; k <= 9; k++) if (ys[i + k] !== undefined) (a += ys[i + k]), n++;
        return a / n;
      });
      const i0 = BRUG0 / 4;
      const i1 = BRUG1 / 4;
      for (let i = i0; i <= i1; i++) sm[i] = c7.lerp(sm[i0], sm[i1], (i - i0) / (i1 - i0));
      for (let i = KADE / 4 - 6; i < sm.length; i++) sm[i] = c7.lerp(sm[i], 2.4, c7.smooth(KADE / 4 - 6, KADE / 4 + 4, i));
      const path = (S.path = c7.route(BITS, { hill: (s) => sm[Math.min(sm.length - 1, s / 4)] }));
      const base = (x, z) => hill(x, z) - 62 * Math.exp(-(((z - bm.z) / 46) ** 2)) * c7.smooth(zs + 20, zs + 120, z);
      const land = (S.lnd = c7.roadLand(path, { x0: -620, z0: zs - 130, x1: 560, z1: 210, step: 5, base, flat: 9, reach: 62, sink: 0.3, skip: (s) => (s > BRUG0 + 6 && s < BRUG1 - 6) || s > KADE + 60 }));
      const mat = c7.terrainMat({ layers: [{ tex: "meadow", uv: 0.36, far: 0.12, tint: [1.35, 1.08, 0.62] }, { tex: "dirt", uv: 0.42, far: 0.2, tint: [1.15, 1.0, 0.8] }, { tex: "rock", uv: 0.22, far: 0.2, side: true, tint: [0.9, 0.82, 0.72] }], sv: false, bump: 1.1 });
      c7.ground(S, {
        x0: -620, z0: zs - 130, x1: 560, z1: 210, step: 5, block: 40, mat, h: land.h,
        w: (x, z, W, ny) => {
          const n = sin(x * 0.043 + 2 * sin(z * 0.031)) * sin(z * 0.05 + 1);
          W[2] = c7.smooth(0.90, 0.76, ny);
          W[1] = (1 - W[2]) * Math.max(c7.smooth(0.25, 0.75, n), c7.smooth(16, 7, land.d(x, z)) * 0.8, c7.smooth(40, 0, z - zs));
          W[0] = 1 - W[1] - W[2];
        },
      });
      // the hills further away, the sea
      c7.ground(S, { x0: -4200, z0: zs - 100, x1: 4200, z1: 3600, step: 120, block: 40, mat, h: (x, z) => (x > -600 && x < 540 && z < 190 && z > zs - 100 ? -40 : hill(x, z < 250 ? z : 250 + (z - 250) * 0.12) - 6 + 60 * sin(x / 700) * sin(z / 800 + 2) * c7.smooth(600, 1500, abs(x)) + 0.05 * Math.max(0, abs(x) - 600) * c7.smooth(zs, zs + 900, z)), w: (x, z, W, ny) => ((W[2] = c7.smooth(0.95, 0.85, ny)), (W[0] = 1 - W[2])) });
      const wt = c7.tex("water").n.clone();
      wt.repeat.set(420, 420);
      wt.needsUpdate = true;
      S.wt = S.track(wt);
      const sea = new T.Mesh(S.track(new T.PlaneGeometry(9000, 9000).rotateX(-PI / 2)), new T.MeshStandardMaterial({ color: 0x1c4a52, roughness: 0.14, normalMap: wt, normalScale: new T.Vector2(0.45, 0.45) }));
      sea.position.set(0, 0.35, zs - 4500 + 60);
      S.scene.add(sea);

      // roads
      const rm = c7.terrainMat({ layers: [{ tex: "asphalt", uv: 0.45, far: 0.21, tint: [1.5, 1.4, 1.22] }, { tex: "r_kassei", uv: 0.42, far: 0.23, tint: [1.35, 1.2, 1.0] }, { tex: "dirt", uv: 0.42, far: 0.2, tint: [1.15, 1.0, 0.8] }, { tex: "concrete", uv: 0.4, far: 0.2, tint: [0.95, 0.86, 0.7] }], sv: false });
      const A = [1, 0, 0, 0];
      const K = [0, 1, 0, 0];
      const D = [0, 0, 1, 0];
      const C = [0, 0, 0, 1];
      const road = (s0, s1) => c7.ribbon(S, path, { mat: rm, s0, s1, cols: [{ d: (s) => -HW(s) - 3.4, y: -0.6, w: D }, { d: (s) => -HW(s) - 0.7, y: -0.02, w: D }, { d: (s) => -HW(s) - 0.1, y: 0.0, w: D }, { d: (s) => -HW(s) + 0.1, y: 0.0, w: A }, { d: 0, y: 0.05, w: A }, { d: (s) => HW(s) - 0.1, y: 0, w: A }, { d: (s) => HW(s) + 0.1, y: 0, w: D }, { d: (s) => HW(s) + 0.7, y: -0.02, w: D }, { d: (s) => HW(s) + 3.4, y: -0.6, w: D }] });
      road(0, DORP0);
      road(DORP1, BRUG0);
      road(BRUG1, KADE + 20);
      c7.ribbon(S, path, { mat: rm, s0: DORP0, s1: DORP1, cols: [{ d: -9.5, y: 0.12, w: C }, { d: (s) => -HW(s) - 0.02, y: 0.12, w: C }, { d: (s) => -HW(s), y: 0, w: C }, { d: (s) => -HW(s) + 0.02, y: 0, w: K }, { d: 0, y: 0.04, w: K }, { d: (s) => HW(s) - 0.02, y: 0, w: K }, { d: (s) => HW(s), y: 0, w: C }, { d: (s) => HW(s) + 0.02, y: 0.12, w: C }, { d: 9.5, y: 0.12, w: C }] });
      const white = c7.paintMat([0.5, 0.48, 0.42], 0.7);
      for (const [a, b] of [[10, DORP0 - 12], [BRUG1 + 10, KADE]]) c7.line(S, path, 0, 0.12, white, { s0: a, s1: b, y: 0.062, step: 4, dash: [4, 8] });

      const rnd = c7.rng(72);
      S.lods = [];
      const at = (s, d, dy = 0, ry = 0, sc = 1) => {
        path.at(s, d, q);
        return c7.mtx(q.x, q.y + dy, q.z, q.yaw + ry, sc);
      };
      const put = (name, s, d, ry = 0, dy = 0, pack = "r_italie") => {
        const m = c7.model(pack, name);
        path.at(s, d, q);
        m.position.set(q.x, q.y + dy, q.z);
        m.rotation.y = q.yaw + ry;
        m.traverse((o) => o.isMesh && (o.castShadow = o.receiveShadow = true));
        S.scene.add(m);
        return m;
      };
      const spread = (pack, name, items, o = {}) => items.length && S.lods.push(c7.scatter({ near: c7.model(pack, name), far: o.far ? c7.model(pack, o.far) : null, items, cell: o.cell || 60, lod: o.lod || 120, max: o.max || 600, cast: o.cast }));
      // the village
      const kinds = [{ n: "casa1", w: 8.4 }, { n: "casa2", w: 10.5 }, { n: "casa3", w: 7.0 }, { n: "casa4", w: 12.5 }];
      const list = {};
      const taken = [];
      const TOR = (S.TOR = DORP0 + 262);
      const add = (a) => a.forEach((h) => (list[h.n] ||= []).push(h.m));
      add(c7.houses(path, -1, DORP0 + 4, DORP1 - 4, () => 9.2, kinds, rnd, { taken, clear: 12 }));
      add(c7.houses(path, 1, DORP0 + 4, DORP1 - 4, () => 9.2, kinds, rnd, { taken, clear: 12, skip: (s) => s > TOR - 12 && s < TOR + 34 }));
      put("kerk", TOR + 18, 13.5, -PI / 2, 0);
      // farms on the slope
      for (const [s, d, k] of [[70, -26, 0], [CUM[2] + 60, 22, 1], [CUM[4] + 110, -24, 3], [CUM[6] + 90, 24, 0], [CUM[8] + 60, -22, 2], [KUST + 130, -22, 1], [KUST + 300, -24, 3], [KUST + 220, -30, 0]]) {
        path.at(s, d, q);
        (list[kinds[k].n] ||= []).push(c7.mtx(q.x, land.h(q.x, q.z) + 0.1, q.z, q.yaw - (Math.sign(d) * PI) / 2));
        taken.push([q.x, q.z, 9]);
      }
      for (const k of kinds) if (list[k.n]) spread("r_italie", k.n, list[k.n], { cell: 260, lod: 900, max: 900 });
      // walls on the outside of bends and along the sea
      const wall = (S.wall = (s, sd) => (s > CUM[1] - 30 && s < CUM[9] ? abs(path.curv(s)) > 0.012 || abs(path.curv(s + 14)) > 0.012 || abs(path.curv(s - 14)) > 0.012 : false) || (s > KUST - 60 && s < KADE - 10 && sd > 0));
      const muur = [];
      for (let s = 8; s < KADE; s += 4) for (const sd of [-1, 1]) if (wall(s, sd) && !village(s) && !onBridge(s)) muur.push(at(s, sd * (HW(s) + 1.0), -0.15));
      spread("r_italie", "muur", muur, { cell: 120, lod: 420, max: 420, cast: false });
      // plants
      const P_ = { cipres: [], parasol: [], doorn: [], wijn: [], struik: [], gras2: [] };
      const free = (x, z, r) => {
        const d = land.d(x, z);
        if (d < r || z < zs + 14 || base(x, z) < hill(x, z) - 9) return false;
        return !taken.some(([a, b, c]) => Math.hypot(a - x, b - z) < c + r * 0.5);
      };
      for (let i = 0; i < 5200; i++) {
        const x = -420 + rnd() * 800;
        const z = zs + rnd() * (200 - zs);
        const k = rnd();
        const y = land.h(x, z);
        const wood = sin(x / 70 + 3) * sin(z / 60);
        if (k < 0.16 && wood > 0.1 && free(x, z, 9)) P_.parasol.push(c7.mtx(x, y - 0.1, z, rnd() * 6, 0.8 + rnd() * 0.5));
        else if (k < 0.24 && free(x, z, 9)) P_.cipres.push(c7.mtx(x, y - 0.1, z, rnd() * 6, 0.7 + rnd() * 0.5));
        else if (k < 0.50 && wood < 0.2 && free(x, z, 8)) P_.doorn.push(c7.mtx(x, y - 0.1, z, rnd() * 6, 1.2 + rnd() * 1.1));
        else if (k < 0.75 && free(x, z, 7.5)) P_.struik.push(c7.mtx(x, y - 0.1, z, rnd() * 6, 0.7 + rnd() * 0.7));
      }
      for (let s = 10; s < BRUG0 - 60; s += 9) if (!village(s)) for (const sd of [-1, 1]) if (rnd() < 0.42) { path.at(s, sd * (HW(s) + 3.4 + rnd() * 1.5), q); if (land.d(q.x, q.z) > 7) P_.cipres.push(c7.mtx(q.x, land.h(q.x, q.z) - 0.1, q.z, rnd() * 6, 0.75 + rnd() * 0.35)); }
      for (let z = zs + 330; z < 150; z += 3.4)
        for (let x = -330; x < 330; x += 6) {
          const f = sin(x / 62 + 1) * sin(z / 47 + 2);
          if (f > 0.28 && free(x, z, 10)) P_.wijn.push(c7.mtx(x, land.h(x, z) - 0.05, z, 0, 1, 0, Math.atan2(land.h(x + 3, z) - land.h(x - 3, z), 6)));
        }
      for (let s = 4; s < KADE; s += 1.3) if (!village(s) && !onBridge(s)) for (const sd of [-1, 1]) if (rnd() < 0.55) { path.at(s, sd * (HW(s) + 1.5 + rnd() * 6), q); if (land.d(q.x, q.z) > 5.5) P_.gras2.push(c7.mtx(q.x, land.h(q.x, q.z) - 0.02, q.z, rnd() * 6, 1 + rnd())); }
      spread("r_groen", "cipres", P_.cipres, { far: "cipres_ver", cell: 90, lod: 60, max: 1100 });
      spread("r_groen", "parasol", P_.parasol, { far: "parasol_ver", cell: 90, lod: 60, max: 1100 });
      spread("r_groen", "doorn", P_.doorn, { lod: 190, max: 190 });
      spread("r_groen", "wijn", P_.wijn, { cell: 40, lod: 130, max: 130, cast: false });
      spread("flora", "struik", P_.struik, { cell: 40, lod: 120, max: 120, cast: false });
      spread("flora", "gras2", P_.gras2, { cell: 26, lod: 42, max: 42, cast: false });
      S.lods.forEach((l) => S.scene.add(l));

      // the volcano behind it all, with a fountain of fire
      const v = c7.model("r_italie", "vulkaan");
      v.position.set(-120, 120, 2900);
      v.scale.setScalar(1.5);
      v.rotation.y = PI;
      v.traverse((o) => {
        if (!o.isMesh) return;
        o.frustumCulled = false;
        o.material = o.material.clone();
        o.material.fog = false;
        if (o.material.name === "vulkaan") o.material.color.multiplyScalar(0.8);
      });
      S.scene.add(v);
      S.top = new T.Vector3(-120, 120 + 1230, 2900);
      const glow = new T.Mesh(S.track(new T.SphereGeometry(1, 24, 16)), new T.MeshBasicMaterial({ color: new T.Color(5, 1.1, 0.12), fog: false, transparent: true, opacity: 0.9 }));
      glow.scale.set(215, 80, 215);
      glow.position.copy(S.top).add(new T.Vector3(0, -30, 0));
      S.scene.add(glow);
      // lava: the front that comes down the road, pools, and a river in the ravine
      const lm = (S.lava = c7.lavaMat(S));
      const NS = 26;
      const ND = 13;
      const g = S.track(new T.BufferGeometry());
      g.setAttribute("position", new T.BufferAttribute(new Float32Array(NS * ND * 3), 3).setUsage(T.DynamicDrawUsage));
      g.setAttribute("normal", new T.BufferAttribute(new Float32Array(NS * ND * 3), 3));
      g.setAttribute("uv", new T.BufferAttribute(new Float32Array(NS * ND * 2), 2));
      const idx = [];
      for (let i = 0; i < NS - 1; i++) for (let j = 0; j < ND - 1; j++) { const a = i * ND + j; idx.push(a, a + 1, a + ND, a + 1, a + ND + 1, a + ND); }
      g.setIndex(idx);
      S.front = new T.Mesh(g, lm);
      S.front.frustumCulled = false;
      S.front.userData = { NS, ND };
      S.scene.add(S.front);
      S.pools = [[CUM[2] + 70, 13, -1], [CUM[4] + 70, 14, 1], [CUM[4] + 160, 13, -1], [CUM[6] + 60, 15, -1], [CUM[6] + 140, 13, 1], [CUM[8] + 50, 14, -1], [DORP1 + 30, 20, 1], [DORP1 + 84, 18, -1], [DORP1 + 138, 22, 1], [KUST + 70, 15, -1], [KUST + 170, 16, 1], [KUST + 262, 15, -1], [KUST + 345, 18, 1]].map(([s, l, sd]) => {
        const p = { s0: s, s1: s + l, sd };
        // from far beside the road to a little past the middle
        const n = 12;
        const pos = [];
        const uv = [];
        const id = [];
        for (let i = 0; i <= n; i++) {
          const a = i / n;
          const w = sin(a * PI) ** 0.45;
          for (let j = 0; j <= 8; j++) {
            const t = j / 8;
            const inn = -0.35 * w + 0.35 * sin(a * 9 + s);
            const d = sd * c7.lerp(-inn, HW(s) + 26, t ** 1.6) ;
            const ss = s + (a - 0.5) * l * (1 + t * 0.5) + l / 2 + t * 5;
            path.at(ss, d, q);
            const y = abs(d) > HW(s) + 2 ? Math.max(land.h(q.x, q.z) + 0.12, q.y - 0.4) : q.y;
            pos.push(q.x, y + 0.10 + 0.38 * w * c7.smooth(0, 0.22, t) + 0.05, q.z);
            uv.push(ss, d);
            if (i < n && j < 8) { const k = i * 9 + j; id.push(k, k + 1, k + 9, k + 1, k + 10, k + 9); }
          }
        }
        const ge = S.track(new T.BufferGeometry());
        ge.setAttribute("position", new T.Float32BufferAttribute(pos, 3));
        ge.setAttribute("uv", new T.Float32BufferAttribute(uv, 2));
        ge.setIndex(id);
        ge.computeVertexNormals();
        const m = new T.Mesh(ge, lm);
        S.scene.add(m);
        return p;
      });
      const riv = new T.Mesh(S.track(new T.PlaneGeometry(1100, 74, 1, 1).rotateX(-PI / 2)), lm);
      const ruv = riv.geometry.attributes.uv;
      for (let i = 0; i < ruv.count; i++) ruv.setXY(i, ruv.getY(i) * 40, ruv.getX(i) * 600);
      S.kloof = land.h(bm.x + 5, bm.z) + 9;
      riv.position.set(bm.x, S.kloof, bm.z);
      S.scene.add(riv);
      S.licht = new T.PointLight(0xff5a18, 0, 60, 1.4);
      S.scene.add(S.licht);

      // the viaduct in eight pieces
      S.deck = [];
      for (let i = 0; i < 8; i++) {
        const s = BRUG0 + 10 + i * 20;
        const m = put("brugstuk", s, 0, 0, 0.0);
        m.rotation.x = Math.atan2(path.at(s + 8, 0, {}).y - path.at(s - 8, 0, {}).y, 16);
        S.deck.push({ m, s, y: m.position.y, rx: m.rotation.x, v: 0, t: -1 });
      }
      c7.ribbon(S, path, { mat: rm, s0: BRUG0, s1: BRUG0 + 0.5, cols: [{ d: -4, y: 0.04, w: A }, { d: 4, y: 0.04, w: A }] });
      // quay and boat
      const k = put("kade", END, 0, 0, 0);
      k.position.y = 2.4;
      S.veer = put("veer", END + 6.5, 0, 0, -0.6);
      for (let i = 0; i < 6; i++) put("ton", KADE + 62 + i * 9 + (i % 2), i % 2 ? 9.5 : -9.2, 0, 0);
      put("bord_porto", KUST + 20, -HW(KUST) - 1.4, 0, 0);
      put("bord_porto", CUM[2] + 8, 5.8, 0, 0);
      for (const s of [DORP0 + 40, DORP0 + 120, DORP0 + 210, DORP0 + 330]) put("was", s, 0, 0, 6.2).scale.x = 1.9;
      for (const [s, d] of [[DORP0 + 66, 6.6], [DORP0 + 150, -6.7], [DORP0 + 236, -6.6], [DORP0 + 356, 6.7]]) put("parasol", s, d);
      S.obst = [];
      for (const [s, d] of [[DORP0 + 96, 2.9], [DORP0 + 98, 3.6], [DORP0 + 182, -3.0], [DORP0 + 372, 2.7]]) {
        put("ton", s, d);
        S.obst.push({ s, d, w: 0.4, l: 0.4, why: "Tegen een ton gereden" });
      }
      // the terrace where it all starts
      for (const [s, d, k] of [[12, -7.4, 0.2], [14, 7.4, 0.5], [7, 6.9, 2.6]]) put("terras", s, d, k, 0, "r_parijs");
      put("parasol", 8, -8.2);
      // the bell tower stands free next to the church
      S.tor = put("toren", TOR, 11.2, PI, 0);
      S.torQ = S.tor.quaternion.clone();

      // stones that fall from the sky
      S.bombs = Array.from({ length: 10 }, () => {
        const m = c7.model("r_italie", "bom");
        m.traverse((o) => o.isMesh && ((o.material = lm), (o.castShadow = true)));
        m.visible = false;
        const ring = new T.Mesh(S.track(new T.RingGeometry(0.82, 1, 40).rotateX(-PI / 2)), new T.MeshBasicMaterial({ color: new T.Color(3, 0.35, 0.05), transparent: true, opacity: 0.7, depthWrite: false }));
        ring.visible = false;
        S.scene.add(m, ring);
        return { m, ring, on: 0 };
      });
      S.folk = new c7.Folk(S, ["henk", "vrouw", "man", "dame", "heer", "ober", "tegast", "toerist"], 24);
      const N7 = ["vrouw", "man", "dame", "heer", "ober", "tegast", "toerist"];
      for (let i = 0; i < 46; i++) {
        const p = S.folk.add({ n: N7[i % 7], pose: i % 3 ? "ren" : "bang" });
        Object.assign(p, { s0: DORP0 + 10 + rnd() * (DORP1 - DORP0 - 20), side: rnd() < 0.5 ? -1 : 1, k: rnd(), v: 3.2 + rnd() * 1.4, road: i < 12 });
      }
      S.eters = [["henk", 17.6, -1.7, PI + 0.5], ["ober", 13.4, -4.6, PI + 0.2], ["dame", 12, 3.0, PI - 0.3], ["heer", 9.6, 4.2, PI - 0.2]].map(([n, s, d, y]) => {
        path.at(s, d, q);
        return S.folk.add({ n, x: q.x, y: q.y + 0.05, z: q.z, yaw: q.yaw + y, pose: n === "henk" ? "staan" : "bang", intro: 1 });
      });
      for (let i = 0; i < 9; i++) Object.assign(S.folk.add({ n: N7[i % 7], pose: "hoera" }), { boat: i });
      S.sheep = new c7.Herd(S, "r_italie", "schaap", 30, (p, t, e, tm) => (t === "kop" ? (e.x = p.run ? 0.1 * sin(p.ph) : -0.5 + 0.5 * sin(tm * 0.6 + p.ph)) : c7.gait(p, t, e, 0.7)));
      S.kudde = [CUM[1] - 34, CUM[5] - 46, KUST + 110].map((s, k) => ({ s, k, l: Array.from({ length: 10 }, () => S.sheep.add({ sc: 0.85 + rnd() * 0.25 })) }));
      const im = c7.pack("common").img.sprites;
      S.dust = new c7.Particles(S, { max: 260, img: im, grid: 4, near: 1 });
      S.fire = new c7.Particles(S, { max: 160, img: im, grid: 4, near: 1, add: true });
      S.rook = new c7.Particles(S, { max: 90, img: im, grid: 4, near: 1, order: -5 });
      S.rook.mesh.material.depthTest = true;
      S.as = c7.weather(S, { n: 1500, snow: true, box: 26, sz: 0.018, col: [0.16, 0.14, 0.13], a: 0.8 });
      S.bike = new c7.Kar(S, { pack: "r_kar", name: "kar", eye: [-0.30, 1.19, 0.06], henk: [0.33, -0.17, 0.12], look: -0.10, dial: 120, mirror: { at: [0, 1.32, 1.0], fov: 15, w: 448, h: 112, tilt: 0.045 } });
      S.r = new c7.RoadRider(S.bike, path, 24, 1.6);
      S.cars = [["ape", 8.5], ["auto1", 12], ["auto2", 13], ["ape", 9], ["auto3", 12.5]].map(([n, v2], i) => new c7.Traffic(S, path, n, { v: v2, i, ...(n === "ape" ? { pack: "r_italie", len: 2.8, w: 1.4 } : {}) }));
      this.reset(S);
      this.idle(0, S, 0);
    },
    reset(S) {
      const cp = S.cp || 24;
      Object.assign(S, { hp: 100, blowT: 0, calm: 9, safe: 0, ls: cp - 95, stopT: 0, slide: null, bombT: cp < 30 ? 5 : 3, horn: 0, torT: S.cp > S.TOR ? 9 : 0, fly: 0, burn: 0, over_: 0, said: cp > 30 ? S.said || {} : {}, log: S.log || {} });
      Object.assign(S.r, { s: cp, d: 1.6, psi: 0 });
      Object.assign(S.bike, { v: 0, steer: 0, yawRate: 0, w: 0, look: 0, roll: 0, back: 0 });
      S.cars.forEach((c, i) => ((c.s = Math.max(cp + 120, [CUM[4] + 60, CUM[6] + 40, DORP0 + 60, BRUG1 + 60, KUST + 120][i])), (c.now_ = c.v), (c.d = 2.1)));
      S.bombs.forEach((b) => ((b.on = 0), (b.m.visible = b.ring.visible = false)));
      S.deck.forEach((b) => ((b.t = -1), (b.v = 0), (b.m.position.y = b.y), (b.m.rotation.z = 0), (b.m.rotation.x = b.rx), (b.m.visible = true)));
      for (const f of S.kudde) f.l.forEach((p) => Object.assign(p, { s: f.s + (R() - 0.5) * 9, d: (R() - 0.5) * 7.5, away: 0, run: 0, dir: R() * 6, on: true, hit: 0 }));
      S.folk.all.forEach((p) => p.boat === undefined && !p.intro && Object.assign(p, { s: p.s0, jump: 0, gone: false }));
      S.tor.quaternion.copy(S.torQ);
      S.dust.clear();
      S.fire.clear();
      S.gr = S.path.at(S.TOR, 11.2, {});
      S.rook.clear();
      for (let i = 0; i < 60; i++) {
        this.plume(S);
        S.rook.update(0.24);
      }
    },
    begin(S) {
      if (!(S.cp > 30)) {
        S.intro = 4.2;
        H.say("Pizza met uitzicht…", "Henk: “Zeg… hoort die berg dat te doen?”", 3000, "#ffe0a8");
      }
      else H.say("Verder!", "De lava staat niet stil", 1500, "#ffb070");
    },
    // the lava on the road behind you
    lavaFront(S, t) {
      const g = S.front.geometry;
      const { NS, ND } = S.front.userData;
      const P = g.attributes.position.array;
      const U = g.attributes.uv.array;
      const q = (S.fq ||= {});
      for (let i = 0; i < NS; i++) {
        const a = i / (NS - 1);
        const s = S.ls - 70 + a * 70;
        for (let j = 0; j < ND; j++) {
          const u = (j / (ND - 1)) * 2 - 1;
          const w = 11 * Math.sqrt(Math.max(0, 1 - a ** 5)) + 0.3;
          const wob = sin(u * 5 + S.ls * 0.12) * 1.1 + sin(u * 11 + 2) * 0.5;
          const ss = s + (a > 0.6 ? (1 - u * u) * 3 * a + wob * a : 0);
          S.path.at(ss, u * w, q);
          const h = 2.1 * (1 - a ** 7) * Math.sqrt(Math.max(0, 1 - u * u * 0.92)) + 0.25 * sin(u * 9 + s * 0.4) * (1 - a);
          const k = (i * ND + j) * 3;
          P[k] = q.x;
          P[k + 1] = q.y - 0.12 + Math.max(0, h);
          P[k + 2] = q.z;
          U[(k / 3) * 2] = u * w;
          U[(k / 3) * 2 + 1] = -(s - S.ls) - S.ls * 0.55;
        }
      }
      g.attributes.position.needsUpdate = g.attributes.uv.needsUpdate = true;
      g.computeVertexNormals();
      S.front.visible = S.ls > 6 && S.ls < BRUG0 + 6;
      const f = S.path.at(S.ls, 0, q);
      S.licht.position.set(f.x, f.y + 4, f.z);
      S.licht.intensity = S.front.visible ? 260 + 60 * sin(t * 7) : 0;
      S.lava.flow.value = -t * 0.12;
      if (S.front.visible && R() < 0.5) S.dust.add({ x: f.x + (R() - 0.5) * 9, y: f.y + 1, z: f.z + (R() - 0.5) * 9, vy: 3 + R() * 2, life: 2.6, size: 1.2, grow: 1.6, col: [0.10, 0.09, 0.085], a: 0.5, cell: 0 });
      if (S.front.visible) S.fire.add({ x: f.x + (R() - 0.5) * 12, y: f.y + 1.2, z: f.z + (R() - 0.5) * 12, vx: (R() - 0.5) * 3, vy: 3 + R() * 4, vz: (R() - 0.5) * 3, grav: 4, life: 0.8 + R() * 0.7, size: 0.07 + R() * 0.06, col: [4, 1.1, 0.2], a: 1, cell: 1 });
    },
    plume(S) {
      const big = 150 + R() * 80;
      S.rook.add({ x: S.top.x + (R() - 0.5) * 120, y: S.top.y + 30, z: S.top.z + (R() - 0.5) * 120, vx: 22 + R() * 16, vy: 105 + R() * 60, vz: -14 - R() * 14, drag: 0.10, life: 17, size: big, grow: 40, spin: (R() - 0.5) * 0.12, col: R() < 0.35 ? [0.50, 0.17, 0.08] : [0.15, 0.125, 0.115], a: 0.85, cell: 0 });
    },
    world(dt, S, t) {
      const r = S.r;
      const q = (S.wq ||= {});
      // smoke and fire over the mountain
      if ((S.plT = (S.plT || 0) - dt) <= 0) {
        S.plT = 0.24;
        this.plume(S);
      }
      if (R() < 0.6) S.fire.add({ x: S.top.x + (R() - 0.5) * 80, y: S.top.y, z: S.top.z + (R() - 0.5) * 80, vx: (R() - 0.5) * 190, vy: 170 + R() * 160, vz: (R() - 0.5) * 190, grav: 70, life: 5, size: 11 + R() * 14, col: [4.5, 1.0, 0.15], a: 1, cell: 1 });
      S.rook.update(dt);
      S.rook.mesh.material.uniforms.fd.value = 0.00006;
      S.fire.update(dt);
      S.dust.update(dt);
      const c = S.bike.rig.position;
      const v = S.bike.v;
      const p = S.path.at(r.s, r.d, q);
      S.as.update(dt, { x: 1.2, y: -1.6, z: -0.6 }, { x: p.tx * v, y: 0, z: p.tz * v });
      S.wt.offset.set(t * 0.003, t * 0.008);
      this.lavaFront(S, t);
      // sheep
      for (const f of S.kudde)
        for (const a of f.l) {
          const gap = a.s - r.s;
          a.on = gap > -30 && gap < 170;
          if (!a.on) continue;
          if (!a.away && ((S.horn > 0 && gap < 55 && gap > -3) || (gap < 7 && gap > -2 && abs(a.d - r.d) < 2))) a.away = (a.d + (R() - 0.5) * 3 >= r.d ? 1 : -1) * (HW(a.s) + 2.5 + R() * 5);
          let vd = 0;
          let vs = 0;
          if (a.away) {
            const e = a.away - a.d;
            vd = abs(e) > 0.2 ? Math.sign(e) * 5.4 : 0;
            vs = vd ? 0.8 : 0;
          } else {
            a.dir += (R() - 0.5) * dt * 3;
            vd = sin(a.dir) * 0.35;
            vs = cos(a.dir) * 0.35;
            if (abs(a.d) > HW(a.s) - 0.4) a.dir = Math.atan2(-Math.sign(a.d), 0.2);
          }
          a.d += vd * dt;
          a.s += vs * dt;
          const sp = Math.hypot(vd, vs);
          a.run = c7.ease(a.run, c7.clamp(sp / 3.4, 0, 1), 8, dt);
          a.ph += dt * (4 + sp * 2.4);
          S.path.at(a.s, a.d, q);
          a.x = q.x;
          a.y = abs(a.d) > HW(a.s) + 1.2 ? S.lnd.h(q.x, q.z) + 0.05 : q.y + 0.03;
          a.y += abs(sin(a.ph)) * 0.06 * a.run;
          a.z = q.z;
          if (sp > 0.05) {
            const want = q.yaw - Math.atan2(vd, vs);
            a.yaw += Math.atan2(sin(want - a.yaw), cos(want - a.yaw)) * Math.min(1, dt * 7);
          }
        }
      S.sheep.draw(t);
      // people
      for (const a of S.folk.all) {
        if (a.intro) {
          a.on = S.intro > 0 || (a.n !== "henk" && r.s < 90);
          a.ph += dt * (a.pose === "bang" ? 9 : 1);
          continue;
        }
        if (a.boat !== undefined) {
          const m = S.veer.position;
          a.on = r.s > KADE - 200;
          const w = 4.6 - (a.boat % 3) * 0.2;
          a.x = m.x + (a.boat < 5 ? -1 : 1) * (w + 0.4);
          a.z = m.z - 12 - (a.boat % 5) * 4.2;
          a.y = m.y + 0.02;
          a.yaw = PI + (a.boat < 5 ? -0.4 : 0.4);
          continue;
        }
        const go = r.s > DORP0 - 120;
        if (go) a.s += a.v * dt;
        const gap = a.s - r.s;
        a.on = gap > -12 && gap < 130 && a.s < DORP1 + 30;
        if (a.s > DORP1 + 20 || gap < -30) {
          if (r.s < DORP1 - 130 && r.s > DORP0) (a.s = r.s + 70 + R() * 50), (a.jump = 0);
        }
        a.ph += dt * 11;
        // some run on the road until you hoot
        if (a.road && !a.jump && gap > 0 && ((S.horn > 0 && gap < 45) || gap < 8)) a.jump = 0.01;
        if (a.jump) a.jump = Math.min(1, a.jump + dt * 1.6);
        const out = HW(a.s) + 0.9 + a.k * 2.6;
        const d = a.side * (a.road ? c7.lerp(0.6 + a.k * 2.4, out, a.jump) : out);
        S.path.at(a.s, d, q);
        a.d = d;
        a.x = q.x;
        a.y = q.y + (abs(d) > HW(a.s) ? 0.12 : 0.03);
        a.z = q.z;
        a.yaw = q.yaw - (a.jump > 0 && a.jump < 1 ? a.side * 0.8 : 0);
      }
      S.folk.draw(t);
      // the tower
      if (S.torT > 0 && S.torT < 9) {
        const T = c7.T;
        S.torT = Math.min(9, S.torT + dt);
        const k = Math.min(1, (S.torT / 2.0) ** 2.6);
        const g = S.gr;
        // it comes down across the road, away from you
        const ax = new T.Vector3(g.tz * 0.35 + g.tx * 0.94, 0, -g.tx * 0.35 + g.tz * 0.94).normalize();
        S.tor.quaternion.copy(S.torQ).premultiply(new T.Quaternion().setFromAxisAngle(ax, -k * 1.50));
        if (k >= 1 && !S.torB) {
          S.torB = 1;
          S.shake = 2.4;
          H.say("LINKS!", "Er is nog net plek", 1300, "#ffd98a");
        }
        if (S.torT > 1.7 && S.torT < 3.2) for (let i = 0; i < 3; i++) {
          const m = S.path.at(S.TOR + 1 + R() * 9, 9 - R() * 11, {});
          S.dust.add({ x: m.x, y: m.y + 0.4, z: m.z, vx: (R() - 0.5) * 5, vy: 1 + R() * 2.5, vz: (R() - 0.5) * 5, drag: 1.2, life: 2.4, size: 1.1, grow: 1.7, col: [0.55, 0.47, 0.36], a: 0.5, cell: 0 });
        }
      } else if (S.torT >= 9 && !S.torB) {
        S.torB = 1;
        S.torT = 0.001 + 8;
      }
      // the viaduct falls apart behind you
      for (const b of S.deck) {
        if (b.t < 0) continue;
        b.t += dt;
        if (b.t > 0.5) {
          b.v += 9.8 * dt;
          b.m.position.y -= b.v * dt;
          b.m.rotation.z += dt * 0.10 * (b.s % 40 ? 1 : -1);
          b.m.rotation.x += dt * 0.07;
        } else b.m.position.y = b.y - 0.05 * R();
        if (b.m.position.y < S.kloof - 40) b.m.visible = false;
      }
      // the boat leaves
      const z0 = S.path.at(END + 6.5, 0, q).z;
      if (!S.ended) S.veer.position.set(q.x, q.y - 0.6 + 0.10 * sin(t * 0.9), z0);
      S.veer.rotation.z = 0.006 * sin(t * 0.7);
      S.lods.forEach((l) => l.lod(c));
    },
    bombsAway(dt, S, t) {
      const r = S.r;
      S.bombT -= dt;
      const calm = village(r.s) || onBridge(r.s) || r.s > KADE - 90 || r.s > BRUG0 - 90;
      if (S.bombT <= 0 && !calm) {
        S.bombT = 2.2 + R() * 1.8;
        const b = S.bombs.find((x) => !x.on);
        if (b && S.bike.v > 3) {
          const s = r.s + S.bike.v * 1.9 + 8 + R() * 14;
          const d = c7.clamp(r.d + (R() - 0.5) * 6.5, -HW(s) + 0.7, HW(s) - 0.7);
          const p = S.path.at(s, d, {});
          Object.assign(b, { on: 1, s, d, t: 2.0, x: p.x, y: p.y, z: p.z, sc: 0.75 + R() * 0.4, hit: false });
          b.ax = (R() - 0.5) * 40;
          b.az = 46 + R() * 30;
          b.ring.position.set(p.x, p.y + 0.12, p.z);
          b.ring.visible = b.m.visible = true;
        }
      }
      for (const b of S.bombs) {
        if (!b.on) continue;
        if (b.t > 0) {
          b.t -= dt;
          const k = Math.max(0, b.t) / 2.0;
          b.m.position.set(b.x + b.ax * k, b.y + 0.35 + 92 * k * (0.35 + 0.65 * k), b.z + b.az * k);
          b.m.rotation.set(t * 5, t * 3, 0);
          b.m.scale.setScalar(b.sc);
          b.ring.scale.setScalar(1.3 + 1.6 * k);
          b.ring.material.opacity = 0.35 + 0.4 * abs(sin(t * 9));
          S.dust.add({ x: b.m.position.x, y: b.m.position.y, z: b.m.position.z, life: 1.0, size: 0.55, grow: 0.9, col: [0.14, 0.11, 0.10], a: 0.6, cell: 0 });
          if (b.t <= 0) {
            b.ring.visible = false;
            const g = Math.hypot(b.x - S.bike.rig.position.x, b.z - S.bike.rig.position.z);
            S.shake = Math.max(S.shake, 1.8 * c7.clamp(1 - g / 45, 0, 1));
            for (let i = 0; i < 16; i++) S.dust.add({ x: b.x, y: b.y + 0.2, z: b.z, vx: (R() - 0.5) * 9, vy: 2 + R() * 6, vz: (R() - 0.5) * 9, grav: 5, drag: 0.6, life: 0.9 + R() * 0.6, size: 0.25 + R() * 0.3, grow: 0.8, col: [0.22, 0.18, 0.15], a: 0.6, cell: 0 });
            for (let i = 0; i < 14; i++) S.fire.add({ x: b.x, y: b.y + 0.3, z: b.z, vx: (R() - 0.5) * 10, vy: 3 + R() * 6, vz: (R() - 0.5) * 10, grav: 11, life: 0.7 + R() * 0.5, size: 0.08 + R() * 0.07, col: [4, 1.1, 0.2], a: 1, cell: 1 });
          }
        }
        if (b.s < r.s - 25) (b.on = 0), (b.m.visible = b.ring.visible = false);
      }
    },
    block(S, s, d, pad = 0) {
      for (const o of S.obst) if (abs(s - o.s) < o.l + 1.2 + pad && abs(d - o.d) < o.w + 0.55) return { ...o, v: 0 };
      for (const b of S.bombs) if (b.on && b.t <= 0 && abs(s - b.s) < 1.7 + pad && abs(d - b.d) < 0.75 * b.sc + 0.6) return { s: b.s, d: b.d, w: 0.7 * b.sc, v: 0, why: "Tegen een steen uit de vulkaan gereden", bomb: b };
      for (const c of S.cars) if (c.g.visible && c.hit(s, d, 2.6 + pad, 1.2)) return { car: c, s: c.s, d: c.now, w: c.w / 2, v: c.now_, why: "Achterop een auto gereden" };
      if (S.torB && s > S.TOR - 2 - pad && s < S.TOR + 11 && d > -1.0) return { s: S.TOR + 5, d: 3, w: 4.2, v: 0, why: "Tegen de omgevallen toren gereden", left: 1 };
      return null;
    },
    pool(S, s, d) {
      return S.pools.find((p) => s > p.s0 && s < p.s1 && d * p.sd > -0.15);
    },
    drive(dt, S) {
      const r = S.r;
      const b = S.bike;
      const inp = c7.ride();
      if (S.stopT > 0) {
        S.stopT -= dt;
        inp.gas = 0;
        inp.steer = 0;
      }
      const od = r.d;
      const os = r.s;
      const slope = S.path.at(r.s, 0, (S.sq ||= {})).ty;
      const off = abs(r.d) > HW(r.s) + 0.3;
      r.step(dt, inp, { vmax: off ? 13 : 25.5, acc: 5.4, stop: 9.5, slope, assist: 1, lat: off ? 5 : 7.4, settle: 1.6, maxPsi: 0.5, back: 5, quick: 7 });
      r.s = Math.max(5, r.s);
      const hard = village(r.s) || onBridge(r.s) || S.wall(r.s, Math.sign(r.d));
      const lim = HW(r.s) + (hard ? (onBridge(r.s) ? -0.35 : village(r.s) ? 1.6 : -0.05) : 2.6);
      if (abs(r.d) > lim) {
        const hit = abs(b.v * sin(r.psi)) + abs(b.v * b.v * S.path.curv(r.s)) * 0.12;
        r.d = Math.sign(r.d) * lim;
        r.psi = -Math.sign(r.d) * 0.05;
        if (hard) {
          if (hit > 1.6 && S.safe <= 0) {
            c7.ouch(S, Math.min(18, 3 + hit * 2.6), "Tegen een muur gereden", "BAM!");
            S.safe = 0.8;
            S.shake = 1.2;
            b.bump = 1.2;
            b.v *= 0.72;
          } else b.v *= 1 - dt * 1.1;
        } else b.v *= 1 - dt * 1.5;
      }
      const o = S.slide || S.safe > 0 || b.v < 0 ? null : this.block(S, r.s, r.d);
      if (o) {
        const side = abs(od - o.d) > o.w + 0.5 && !o.left;
        if (side) {
          r.d = od + Math.sign(od - o.d) * 0.08;
          r.psi = Math.sign(od - o.d) * 0.06;
          b.v *= 1 - dt * 2;
          S.shake = Math.max(S.shake, 0.4);
        } else {
          const hit = Math.max(0, b.v - (o.v || 0));
          if (hit > 2.5) c7.ouch(S, 8 + hit * 1.05, o.why, "BOEM!");
          S.shake = 1.7;
          b.bump = 1.6;
          b.v = o.v > 0 ? Math.min(b.v, o.v * 0.6) : 0;
          S.stopT = 0.3;
          S.safe = 1.2;
          const h = HW(r.s) - 0.5;
          const L_ = o.d - o.w - 1.1;
          const Q = o.d + o.w + 1.1;
          S.slide = { d: o.left ? -2.6 : Q > h ? L_ : L_ < -h ? Q : abs(r.d - L_) < abs(r.d - Q) ? L_ : Q, t: 0.7 };
          r.psi = 0;
        }
      }
      if (S.slide) {
        S.slide.t -= dt;
        r.d = c7.ease(r.d, S.slide.d, 6, dt);
        if (S.slide.t <= 0) S.slide = null;
      }
      // hot tyres
      const p = this.pool(S, r.s, r.d);
      if (p) {
        b.v *= 1 - dt * 1.1;
        S.burn = 1.2;
        c7.once(S, "plas", "LAVA!", "Je banden smelten! Eruit!", 1300, "#ff8a5a");
      }
      if (S.burn > 0) {
        S.burn -= dt;
        S.hp -= dt * (p ? 21 : 3);
        S.calm = 0;
        S.why = "De banden zijn in de lava gesmolten";
        (S.log ||= {}).plas = (S.log.plas || 0) + dt * (p ? 21 : 3);
        S.blowT = Math.max(S.blowT, 0.3);
        const c = S.path.at(r.s, r.d, {});
        S.dust.add({ x: c.x + (R() - 0.5), y: c.y + 0.3, z: c.z + (R() - 0.5), vy: 2, life: 0.9, size: 0.4, grow: 1.4, col: [0.08, 0.07, 0.07], a: 0.5, cell: 0 });
      }
      for (const f of S.kudde)
        for (const a of f.l)
          if (a.on && !a.hit && abs(a.s - r.s) < 1.9 && abs(a.d - r.d) < 1.05 && b.v > 2) {
            a.hit = 1;
            a.away = Math.sign(a.d - r.d || 1) * (HW(a.s) + 4);
            c7.ouch(S, 7, "Tegen een schaap gebotst", "MÈÈÈ!");
            H.say("MÈÈÈ!", "Toeter eerst! (spatie)", 1300, "#ffd98a");
            b.v *= 0.45;
            b.bump = 1.2;
            S.shake = 0.9;
          }
      for (const a of S.folk.all)
        if (a.road && a.on && !a.jump && abs(a.s - r.s) < 2.4 && abs(a.d - r.d) < 1.1) a.jump = 0.3;
      return os;
    },
    traffic(dt, S) {
      for (const c of S.cars) {
        let v = c.v;
        for (const o of S.cars) if (o !== c && o.s > c.s && o.s - c.s < 12) v = Math.min(v, o.now_ * 0.85);
        v = Math.min(v, Math.sqrt(6 / Math.max(0.01, abs(S.path.curv(c.s + 6)))));
        if (S.r.s < 200) v = 0;
        c.now_ = c7.ease(c.now_, v, 2, dt);
        c.s += c.now_ * dt;
        // they keep to the lane where there is no lava
        let want = 2.1;
        for (const p of S.pools) if (c.s > p.s0 - 26 && c.s < p.s1 + 4) want = -p.sd * 2.1;
        if (S.torB && c.s > S.TOR - 26 && c.s < S.TOR + 14) want = -2.6;
        c.d = c7.ease(c.d, want, 1.6, dt);
        if (c.s < S.r.s - 40 && S.r.s < KADE - 500) c.s = S.r.s + 150 + c.i * 26;
        const on = c.s < KADE + 40;
        c.g.visible = on;
        if (on) c.place((s) => c.d + 0 * s);
        else c.s = Math.max(c.s, KADE + 60);
      }
    },
    view(dt, S, t) {
      const r = S.r;
      const p = r.pose(S.fy || 0);
      if (S.fly) S.bike.tilt.rotation.x = S.fp || 0;
      // first you look at the mountain, then you get in
      const on = S.intro > 0;
      for (const m of [S.bike.body, S.bike.wheel, S.bike.nd, S.bike.henk]) m.visible = !on;
      if (S.mirror) S.mirror.on = !on;
      S.bike.view(dt, { rough: village(r.s) ? 2.6 : abs(r.d) > HW(r.s) ? 3.2 : 1.1, look: 0 });
      if (on) {
        const k = 4.2 - S.intro;
        S.bike.head.position.set(0.2, 1.6, -0.5);
        S.bike.head.rotation.set(0.17 + 0.03 * k, PI + 0.10 - 0.02 * k, 0, "YXZ");
      }
      c7.follow(S, S.bike.rig.position);
      this.world(dt, S, t);
    },
    idle(t, S, dt) {
      this.traffic(0, S);
      this.view(dt, S, t);
    },
    update(dt, S, t) {
      const r = S.r;
      if (S.intro > 0) {
        S.intro -= dt;
        if (S.intro < 2.6 && !S.knal) {
          S.knal = 1;
          S.shake = 2.6;
          c7.flash(1, 0.5, 0.15, 0.5);
          for (let i = 0; i < 40; i++) S.fire.add({ x: S.top.x, y: S.top.y, z: S.top.z, vx: (R() - 0.5) * 260, vy: 150 + R() * 200, vz: (R() - 0.5) * 260, grav: 60, life: 6, size: 9 + R() * 14, col: [5, 1.2, 0.2], a: 1, cell: 1 });
          for (let i = 0; i < 12; i++) S.rook.add({ x: S.top.x + (R() - 0.5) * 200, y: S.top.y, z: S.top.z + (R() - 0.5) * 200, vx: (R() - 0.5) * 60, vy: 120 + R() * 90, vz: (R() - 0.5) * 60, drag: 0.25, life: 16, size: 90, grow: 60, col: [0.32, 0.13, 0.08], a: 0.9, cell: 0 });
        }
        if (S.intro > 0.6) S.shake = Math.max(S.shake, S.knal ? 0.5 : 0);
        if (S.intro <= 0) H.say("WEGWEZEN!", "Henk: “Ik had net één hap! ÉÉN HAP!”", 2600, "#ffb070");
        return void this.view(dt, S, t);
      }
      S.safe -= dt;
      S.horn = Math.max(0, S.horn - dt);
      c7.heal(dt, S, 50, 2.5);
      this.drive(dt, S);
      this.traffic(dt, S);
      this.bombsAway(dt, S, t);
      // the lava: never far, never hopeless
      const gap = r.s - S.ls;
      let v = c7.lerp(10, 19.5, c7.smooth(50, 170, gap));
      if (gap < 26) v = 8.2;
      if (r.s < 60) v *= 0.55;
      S.ls = Math.min(S.ls + v * dt, BRUG0 + 8);
      if (gap < 5) {
        S.hp -= 34 * dt;
        S.calm = 0;
        S.blowT = 1;
        S.why = "De lava heeft jullie ingehaald";
      }
      if (gap < 34) c7.once(S, "dicht" + Math.floor(t / 14), "SNELLER!", "Henk: “Ik voel het aan mijn achterwerk!”", 1300, "#ff8a5a");
      for (const f of S.kudde) if (f.s - r.s < 75 && f.s > r.s + 20) c7.once(S, "sch" + f.k, "SCHAPEN!", "Spatie = toeteren", 1500);
      if (r.s > CUM[3] - 60) c7.once(S, "bocht", "Haarspeldbocht!", "Remmen!", 1400);
      if (r.s > DORP0 - 20) c7.once(S, "dorp", "Het dorp", "Henk: “Kijk, een ijssalon! Nee? Oké.”", 2300);
      if (!S.torT && r.s > S.TOR - 72) {
        S.torT = 0.001;
        S.torB = 0;
        H.say("DE TOREN VALT!", "", 1500, "#ff9a6a");
      }
      if (r.s > BRUG0 - 45) c7.once(S, "brug", "Over de brug!", "Niet stoppen! Hij stort in!", 2000, "#ff9a6a");
      if (r.s > KUST) c7.once(S, "zee", "De zee!", "De boot vertrekt! Volg de weg naar de haven", 2300, "#9fd8ff");
      if (r.s > KADE - 20) c7.once(S, "kade", "PLANKGAS!", "Jullie moeten SPRINGEN!", 2400, "#ffd98a");
      // the bridge
      if (r.s > BRUG0 + 4) {
        S.bt = (S.bt || 0) + dt;
        const edge = BRUG0 - 6 + Math.max(0, S.bt - 0.6) * 12.5;
        for (const b of S.deck) if (b.t < 0 && b.s < edge) (b.t = 0), (S.shake = Math.max(S.shake, 0.5));
        const u = S.deck.find((b) => abs(b.s - r.s) <= 10);
        if (u && u.t > 0.7 && onBridge(r.s)) {
          S.why = "Met de brug in de diepte gestort";
          S.drop = 0.001;
          return L.lose(S.why + ". Volgende keer niet stoppen!", 1.6);
        }
      } else S.bt = 0;
      // the jump
      if (r.s >= END - 0.6) {
        if (S.bike.v > 11.5) {
          S.fly = 0.001;
          S.v0 = S.bike.v;
          S.cp = 0;
          this.view(dt, S, t);
          H.say("SPRINGEN!", "", 900, "#ffd98a");
          return L.win(7.4);
        }
        S.plons = 0.001;
        S.cp = KADE - 160;
        return L.lose("Te langzaam! Het autootje ligt in de haven. Neem een aanloop en geef vol gas.", 2);
      }
      this.view(dt, S, t);
      c7.post.u.rush.value = c7.clamp((S.bike.v - 17) / 45, 0, 0.22);
      if (S.hp <= 0) {
        S.hp = 0;
        L.lose(`${S.why}.`, 1.4);
      }
      if (S.ended) S.cp = [...CPS].reverse().find((c) => r.s > c + 20) || 24;
    },
    action(S) {
      S.horn = 0.8;
      H.say("TOET TOET!", "", 500, "#fff2c0");
    },
    after(dt, S, over) {
      const b = S.bike;
      const r = S.r;
      const t = c7.U.time.value;
      if (S.fly) {
        S.fly += dt;
        const k = S.fly;
        const G0 = 9.8;
        if (!S.land) {
          r.s += S.v0 * dt;
          S.fy = 3.6 * k - 0.5 * G0 * k * k;
          S.fp = c7.clamp(0.14 - k * 0.28, -0.2, 0.14);
          r.d = c7.ease(r.d, 0, 3, dt);
          r.psi = c7.ease(r.psi, 0, 4, dt);
          if (S.fy < -0.55 && r.s > END + 7) {
            S.land = 1;
            S.shake = 2.4;
            b.bump = 2.6;
            c7.flash(1, 0.9, 0.7, 0.3);
            H.say("GELAND!", "", 1200, "#9fe8a8");
          }
        } else {
          S.fy = -0.52 + 0.1 * sin(t * 0.9);
          S.fp = c7.ease(S.fp, 0, 6, dt);
          const left = END + 38 - r.s;
          b.v = Math.min(S.v0, Math.sqrt(Math.max(0, left) * 2 * 6.5));
          b.acc = b.v > 0.4 ? -6 : 0;
          r.s += b.v * dt;
          if (k > 3.0) c7.once(S, "eind", "OP DE BOOT!", "Henk: “Mijn pizza! Hij leeft nog!”", 4200, "#9fe8a8");
          S.veer.position.z -= 0;
        }
      } else if (S.plons) {
        S.plons += dt;
        r.s += Math.max(2, b.v) * dt;
        S.fy = -4.9 * S.plons ** 2;
        S.fp = -Math.min(0.9, S.plons * 1.0);
        S.fly = 1e-9;
        if (S.fy < -2.4) {
          c7.post.u.water.value = 1;
          c7.post.u.fade.value = c7.smooth(1, 2, over) * 0.8;
        }
      } else if (S.drop) {
        S.drop += dt;
        S.fy = -4.9 * S.drop ** 2;
        c7.post.u.fade.value = c7.smooth(0.8, 1.6, over);
      } else {
        b.v *= Math.exp(-dt * 2.2);
        r.s += b.v * dt;
        c7.post.u.fade.value = c7.smooth(0.5, 1.4, over) * 0.85;
      }
      this.view(dt, S, t);
      if (S.plons) S.fly = 0;
      c7.post.u.rush.value *= Math.exp(-dt * 3);
      if (over > (S.ended?.win ? 7.2 : 1.2)) S.gone_ = 1;
    },
    draw(ctx, S) {
      c7.lifeBar(ctx, S, "AUTOOTJE");
      const gap = Math.max(0, S.r.s - S.ls);
      if (S.r.s < BRUG0) H.bar(ctx, G.W / 2 - 90, 24, 180, `LAVA ${Math.round(gap)} m ACHTER JE`, c7.clamp(1 - gap / 170, 0, 1), gap < 45 ? "#ff5a30" : "#ffa040", gap < 32);
      H.bar(ctx, 20, 66, 120, "NAAR DE HAVEN", S.r.s / END, "#8ac8ff");
      c7.speedo(ctx, abs(S.bike.v));
      H.hint(ctx, S.r.s > KADE - 60 ? "↑ VOL GAS! Spring op de boot!" : "↑ gas · ↓ rem / achteruit · ← → sturen · spatie = toeteren");
    },
    status: (S) => `🌋 Nog ${Math.max(0, Math.round(END - S.r.s))} m`,
    stop(S) {
      if (S) S.bike.v = 0;
    },
  });
  const L = G.c9level2;
  // everything that belongs to one attempt
  const old = L.def.reset;
  L.def.reset = function (S) {
    old.call(this, S);
    Object.assign(S, { intro: 0, knal: 0, fy: 0, fp: 0, land: 0, plons: 0, drop: 0, bt: 0, torB: S.r.s > S.TOR ? 1 : 0 });
    if (S.r.s <= S.TOR) S.torT = 0;
  };
})();
