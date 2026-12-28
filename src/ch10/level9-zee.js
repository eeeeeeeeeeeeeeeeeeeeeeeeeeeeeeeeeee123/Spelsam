// Chapter 10, level 9 (89 years): by train to the sea, the furthest you ever got.
(() => {
  const c7 = G.c7;
  const H = c7.hud;
  const R = Math.random;
  const { sin, cos, PI, abs, min, max, hypot, atan2 } = Math;
  const sm = c7.smooth;
  const pick = c7.pickOne;
  const ZEE = "Duinoord aan Zee";
  const BEST = [ZEE, "Oud-Duinen", "Groningen", "Maastricht"];
  // ---- the station: two platforms that end at the same square; x of the edge, side of the track
  const SPOOR = [{ x: -10, s: -1 }, { x: -4, s: 1 }, { x: 4, s: -1 }, { x: 10, s: 1 }];
  const DZ = [2.45, -16.45, -19.85];
  const VERTREK = 135;
  // ---- the train: two coaches, z of their middle
  const ZB = 400;
  const VT = 27;
  const ZONT = 300;
  const WAG = [ZB - 11, ZB + 11.1];
  const HAL = [{ s: 640, n: "Veenkerk" }, { s: 1380, n: "Duinoord-Dorp" }, { s: 2240, n: ZEE }];
  const vest = WAG.flatMap((z) => [z - 9.45, z + 9.45]);
  const stoel = (w, i, d, x) => ({ x, z: WAG[w] + 5.52 - 3.676 * i - d * 1.02, yaw: d > 0 ? PI : 0 });
  const SLAAP = [stoel(1, 0, -1, 0.62), stoel(1, 2, 1, -0.62), stoel(0, 0, 1, 0.62), stoel(0, 2, -1, -0.62)];
  // ---- the dunes: d = metres from the platform towards the sea
  const ZC = -600;
  const PX = (d) => 7 * sin(d * 0.040) * sm(4, 22, d);
  const lijn = (d) => 4.2 * sm(14, 44, d) * sm(66, 52, d) + 9.0 * sm(56, 90, d) * sm(124, 98, d) + 1.7 * sm(150, 90, d) * sm(60, 90, d);
  const PLANK = [[9, 38], [51, 70], [85, 97]]; // where the boards are still there
  const ZIT = 151; // the last bench

  const hoor = (s, k) => s.split(" ").map((w) => (R() < k && w.length > 2 ? (R() < 0.5 ? "…" + w.slice(Math.ceil(w.length * 0.55)) : w.slice(0, Math.floor(w.length * 0.45)) + "…") : w)).join(" ");

  const L = (G.c10level9 = c7.sluipLevel({
    title: "Level 9: Naar zee (89 jaar)",
    intro: `Henk ligt vanavond in jóuw bed, met jouw pet op. Dat geeft je een paar uur. Genoeg voor de verste ontsnapping ooit: <b>met de trein naar zee</b>.<br>
      Je ogen en oren zijn niet meer wat ze waren. Kom dicht bij de <b>borden</b>, en vertrouw de omroep niet zomaar. De trein naar <b>Duinoord aan Zee</b> vertrekt om 19:12.<br>
      Een kaartje heb je niet. In de trein: <b>doe alsof je slaapt</b> als de conducteur komt, of buk (<b>B</b>) achter de stoelen.<br>
      <b>Spatie</b> = doen, of even op je rollator zitten.`,
    next: "c10level10",
    needs: { tex: ["grass", "meadow", "sand", "gravel", "concrete", "asphalt", "dirt", "bark", "water", "wood", "fabric", "leather", "z_stuc", "z_baksteen", "z_stoppel", "r_kassei"], packs: ["b_trein", "b_spul", "b_mens_g", "b_mens_directeur", "b_mens_broeder", "b_mens_conducteur", "z_mens_zuster", "z_stad", "r_holland", "flora", "cars", "z_bloed", "z_wapens", "z_los"], sky: "z_dageraad" },
    fov: 68,
    near: 0.05,
    far: 1500,

    build(S) {
      const T = c7.T;
      c7.light(S, { sky: "z_dageraad", horizon: true, haze: 2.4, rot: PI, til: 5, warm: [1.25, 1.0, 0.8], density: 0.0021, sunI: 2.6, envI: 1.05, expo: 1.15, disc: 0, shadowSize: 34, ground: [0.24, 0.19, 0.13] });
      S.sunI0 = S.sun.intensity;
      const groep = () => {
        const g = new T.Group();
        S.scene.add(g);
        return g;
      };
      S.GA = groep();
      S.GB = groep(); // the land outside the train
      S.GT = groep(); // the train itself
      S.GC = groep();
      const put = (g, pack, n, x, y, z, ry = 0, s = 1) => {
        const m = c7.model(pack, n);
        m.position.set(x, y, z);
        m.rotation.y = ry;
        Array.isArray(s) ? m.scale.set(...s) : m.scale.setScalar(s);
        m.traverse((q) => q.isMesh && (q.castShadow = q.receiveShadow = true));
        g.add(m);
        return m;
      };
      S.put = (p, n, x, y, z, ry, s) => put(S.scene, p, n, x, y, z, ry, s);
      const veel = (g, pack, n, l, cast = true) => g.add(c7.instances(c7.model(pack, n), l.map((q) => c7.mtx(q[0], q[1], q[2], q[3] || 0, q[4] || 1)), { cast }));
      const sub = (g) => Object.assign(Object.create(S), { scene: g });
      const rnd = c7.rng(89);
      const doek = (w, h) => {
        const c = document.createElement("canvas");
        c.width = w;
        c.height = h;
        const t = S.track(new T.CanvasTexture(c));
        t.colorSpace = T.SRGBColorSpace;
        t.anisotropy = 4;
        return { c, g: c.getContext("2d"), t };
      };
      const vlak = (g, t, w, h, x, y, z, ry, glow = 0.8) => {
        const m = new T.Mesh(S.track(new T.PlaneGeometry(w, h)), new T.MeshStandardMaterial({ map: t, roughness: 0.6, emissive: 0xffffff, emissiveMap: t, emissiveIntensity: glow }));
        m.position.set(x, y, z);
        m.rotation.y = ry;
        g.add(m);
        return m;
      };
      const naambord = (g, n, x, y, z, ry) => {
        put(g, "b_trein", "naambord", x, y, z, ry);
        const q = doek(512, 100);
        q.g.fillStyle = "#1c3a78";
        q.g.fillRect(0, 0, 512, 100);
        q.g.fillStyle = "#ffffff";
        q.g.font = "bold 54px Arial, sans-serif";
        q.g.textAlign = "center";
        q.g.textBaseline = "middle";
        q.g.fillText(n, 256, 53);
        for (const s of [0, 1]) vlak(g, q.t, 2.5, 0.48, x + 0.034 * sin(ry + s * PI), y + 2.3, z + 0.034 * cos(ry + s * PI), ry + s * PI, 0.25);
      };

      // ================================================= A: the station
      const cA = [];
      const muA = (x0, z0, x1, z1, h = 1.2) => cA.push(x0, z0, x1, z1, h);
      for (const x of [-7, 7]) {
        const n = [];
        for (let z = 5; z > -80; z -= 10) n.push([x, 0, z]);
        veel(S.GA, "b_trein", "perron", n);
        veel(S.GA, "b_trein", "kap", n.slice(1, 6));
        for (const [, , z] of n.slice(1, 6)) for (const d of [-2.5, 2.5]) muA(x - 0.16, z + d - 0.16, x + 0.16, z + d + 0.16, 3);
      }
      const sq = c7.terrainMat({ layers: [{ tex: "r_kassei", uv: 0.5, far: 0.23, tint: [1.0, 0.95, 0.88] }, { tex: "gravel", uv: 0.45, far: 0.2, tint: [0.75, 0.68, 0.6] }, { tex: "grass", uv: 0.35, far: 0.13, tint: [1.1, 1.0, 0.62] }, { tex: "asphalt", uv: 0.4, far: 0.17 }], sv: 0.2 });
      c7.ground(sub(S.GA), { x0: -60, z0: -160, x1: 60, z1: 60, step: 2, block: 60, mat: sq, w: (x, z, Q) => ((Q[0] = z > 9.5 && z < 44 && abs(x) < 34 ? 1 : 0), (Q[1] = Q[0] ? 0 : abs(x) < 15.5 && z <= 10 ? 1 : 0), (Q[2] = 1 - Q[0] - Q[1]), (Q[3] = 0)), h: (x, z) => (z > 10 ? -0.012 : -1.12) });
      c7.ground(sub(S.GA), { x0: -900, z0: -1000, x1: 900, z1: 800, step: 40, block: 24, mat: sq, w: (x, z, Q) => ((Q[2] = 1), (Q[0] = Q[1] = Q[3] = 0)), h: (x, z) => (abs(x) < 58 && z > -158 && z < 58 ? -7 : z > 40 ? -0.05 : -1.15) });
      const rail = [], trein = [], kop = [];
      for (const q of SPOOR) {
        const x = q.x + q.s * 1.63;
        for (let z = 4; z > -150; z -= 10) rail.push([x, -0.95, z]);
        put(S.GA, "b_trein", "stootjuk", x, -0.95, 8.6);
        trein.push([x, -0.95, -7], [x, -0.95, -29.3]);
        kop.push([x, -0.95, -51.6]);
      }
      veel(S.GA, "b_trein", "spoor10", rail, false);
      veel(S.GA, "b_trein", "rijtuig", trein);
      veel(S.GA, "b_trein", "treinkop", kop);
      muA(-17, -90, -10, 9.2, 3), muA(-4, -90, 4, 9.2, 3), muA(10, -90, 17, 9.2, 3), muA(-17, -91, 17, -78, 3);
      muA(-17, 26.2, 17, 28, 3), muA(-18, 9, -16, 27, 3), muA(16, 9, 18, 27, 3);
      put(S.GA, "z_stad", "winkels", 0, 0, 36.2, PI);
      for (const [n, x, z, r] of [["pand1", -32, 12, PI / 2], ["pand2", 32, 12, -PI / 2], ["kerk", -46, -58, 0], ["rij1", 40, -40, -PI / 2], ["rij3", 40, -80, -PI / 2], ["rij2", -40, -34, PI / 2]]) put(S.GA, "z_stad", n, x, z > 10 ? 0 : -1.1, z, r);
      put(S.GA, "b_trein", "kiosk", -13.4, 0, 21.5, PI / 2 + 0.0);
      muA(-14.6, 20.2, -12.2, 22.8, 2.6);
      put(S.GA, "b_trein", "kiosk", 13.4, 0, 14.5, -PI / 2);
      muA(12.2, 13.2, 14.6, 15.8, 2.6);
      for (const x of [-1.2, 1.2]) put(S.GA, "b_trein", "automaat", x, 0, 25.4, PI);
      muA(-1.7, 25, 1.7, 26, 1.7);
      put(S.GA, "b_trein", "klok", 3.6, 0, 10.4);
      const BK = [[-7, -5, 0], [7, -5, 0], [-7, -25, 0], [7, -25, 0], [-9.4, 17.6, 0], [9.0, 21, 0]];
      veel(S.GA, "b_trein", "perronbank", BK.map(([x, z]) => [x, 0, z, PI / 2]));
      for (const [x, z] of BK) muA(x - 0.45, z - 0.9, x + 0.45, z + 0.9, 0.95);
      // the departure board, and a sign over every track
      const bd = (S.bord = doek(1024, 420));
      const bx = new T.Mesh(S.track(new T.BoxGeometry(5.0, 2.15, 0.16)), c7.paintMat([0.02, 0.03, 0.05], 0.5));
      bx.position.set(0, 3.2, 11.2);
      S.GA.add(bx);
      vlak(S.GA, bd.t, 4.85, 1.99, 0, 3.2, 11.29, 0, 0.9);
      for (const s of [-2.2, 2.2]) {
        const p = new T.Mesh(S.track(new T.CylinderGeometry(0.07, 0.07, 4.2, 12)), c7.paintMat([0.12, 0.14, 0.16], 0.4));
        p.position.set(s, 2.1, 11.15);
        S.GA.add(p);
        muA(s - 0.12, 11, s + 0.12, 11.3, 3);
      }
      S.bordjes = SPOOR.map((q) => {
        const o = doek(512, 150);
        for (const z of [6.2, -18.1]) for (const s of [0, 1]) vlak(S.GA, o.t, 1.7, 0.5, q.x - q.s * 1.35, 2.75, z + (s ? -0.045 : 0.045), s * PI, 0.85);
        for (const z of [6.2, -18.1]) {
          const b = new T.Mesh(S.track(new T.BoxGeometry(1.76, 0.56, 0.08)), c7.paintMat([0.02, 0.05, 0.14], 0.5));
          b.position.set(q.x - q.s * 1.35, 2.75, z);
          S.GA.add(b);
        }
        return o;
      });
      const la = [];
      for (const x of [-15.5, 15.5]) for (const z of [12, 24]) la.push([x, 0, z, x > 0 ? -PI / 2 : PI / 2]);
      veel(S.GA, "z_stad", "lantaarn", la);
      veel(S.GA, "b_trein", "mast", [-60, -100, -140].flatMap((z) => [[-14.4, -0.95, z], [14.4, -0.95, z, PI]]));
      S.lodA = c7.scatter({ near: c7.model("flora", "loof1"), far: c7.model("flora", "loof_ver"), items: Array.from({ length: 70 }, () => [rnd() * 260 - 130, -200 + rnd() * 250]).filter(([x]) => abs(x) > 54).map(([x, z]) => c7.mtx(x, -1.1, z, rnd() * 6, 0.8 + rnd() * 0.5)), cell: 60, lod: 70, max: 200 });
      S.GA.add(S.lodA);
      S.navA = new c7.Nav(cA, [-17, -80, 17, 27]);

      // ================================================= B: inside the train, and the land that goes by
      const cB = [];
      const muB = (x0, z0, x1, z1, h = 1.2) => cB.push(x0, z0, x1, z1, h);
      S.blad = [];
      for (const z of WAG) {
        put(S.GT, "b_trein", "binnen", 0, 0, z);
        put(S.GT, "b_trein", "wc", 0, 0, z);
        muB(-1.4, z - 8.45, -0.43, z - 6.98, 3);
        for (let i = 0; i < 4; i++) for (const d of [-1, 1]) {
          const y = z + 5.52 - 3.676 * i - d * 1.02;
          for (const s of [-1, 1]) muB(min(s * 0.40, s * 1.4), y - 0.40, max(s * 0.40, s * 1.4), y + 0.40, 0.95);
        }
        for (const e of [-8.42, 8.42]) for (const s of [-1, 1]) muB(min(s * 0.55, s * 1.4), z + e - 0.06, max(s * 0.55, s * 1.4), z + e + 0.06, 3);
        for (const e of [-10.97, 10.97]) for (const s of [-1, 1]) muB(min(s * 0.50, s * 1.4), z + e - 0.08, max(s * 0.50, s * 1.4), z + e + 0.08, 3);
        for (const e of [-9.45, 9.45]) for (const s of [-1, 1]) for (const k of [-1, 1]) S.blad.push({ m: put(S.GT, "b_trein", "deurblad", s * 1.375, 0, z + e + k * 0.352, s > 0 ? 0 : PI), s, k, z: z + e + k * 0.352 });
      }
      S.navB = new c7.Nav(cB, [-1.36, ZB - 22, 1.36, ZB + 22.1], { cell: 0.16 });
      const Z = (s) => ZB - s;
      const lm = c7.terrainMat({ layers: [{ tex: "grass", uv: 0.3, far: 0.12, tint: [1.0, 1.0, 0.62] }, { tex: "z_stoppel", uv: 0.3, far: 0.12 }, { tex: "gravel", uv: 0.4, far: 0.2, tint: [0.7, 0.64, 0.58] }, { tex: "sand", uv: 0.25, far: 0.1 }], sv: 0.2 });
      const duin = (x, s) => sm(1950, 2200, s) * (3.2 + 3 * sin(x * 0.09 + s * 0.031) + 2.4 * sin(x * 0.047 - s * 0.022)) * sm(9, 26, abs(x));
      c7.ground(sub(S.GB), {
        x0: -240, z0: Z(2800), x1: 240, z1: Z(-240), step: 6, block: 120, mat: lm,
        w: (x, z, Q) => {
          const s = ZB - z;
          const t = sm(7.6, 6.8, abs(x + 2.4));
          const v = (Math.floor((s + 40 * sin(x * 0.02)) / 95) + Math.floor(x / 80)) % 3 === 0 ? 1 : 0;
          const dn = sm(1.0, 3.4, duin(x, s)) * (0.5 + 0.5 * sin(x * 0.3 + s * 0.17));
          Q[2] = t;
          Q[3] = (1 - t) * dn;
          Q[1] = (1 - t - Q[3]) * v * sm(2000, 1900, s) * sm(9, 12, abs(x + 2.4));
          Q[0] = 1 - Q[1] - Q[2] - Q[3];
        },
        h: (x, z) => -1.12 + duin(x, ZB - z) - (abs(x + 2.4) > 9 && abs(x + 2.4) < 13 ? 0.35 : 0),
      });
      const far = new T.Mesh(S.track(new T.PlaneGeometry(4000, 7000)), new T.MeshStandardMaterial({ color: new T.Color(0.20, 0.19, 0.08), roughness: 1 }));
      far.rotation.x = -PI / 2;
      far.position.set(0, -1.75, Z(1200));
      S.GB.add(far);
      const rl = [];
      for (let s = -290; s < 2700; s += 10) rl.push([-4.7, -0.95, Z(s)]);
      for (let i = 0; i < rl.length; i += 20) veel(S.GB, "b_trein", "spoor10", rl.slice(i, i + 20), false);
      const mast = [];
      for (let s = -200; s < 2700; s += 52) mast.push([-7.6 + 3.2 + 0.0, -0.95, Z(s)]);
      veel(S.GB, "b_trein", "mast", mast, false);
      const bm = [];
      for (let i = 0; i < 620; i++) {
        const s = -200 + rnd() * 2250, x = (rnd() < 0.5 ? -1 : 1) * (13 + rnd() ** 1.6 * 200);
        if (HAL.some((h) => abs(h.s - s) < 85 && abs(x) < 60)) continue;
        bm.push(c7.mtx(x, -1.2, Z(s), rnd() * 6, 0.7 + rnd() * 0.6));
      }
      for (let s = 250; s < 560; s += 9) bm.push(c7.mtx(15, -1.2, Z(s), s, 0.85));
      S.lodB = c7.scatter({ near: c7.model("flora", "loof1"), far: c7.model("flora", "loof_ver"), items: bm, cell: 80, lod: 34, max: 700 });
      S.GB.add(S.lodB);
      const hs = { rij1: [], rij2: [], rij3: [] };
      for (const h of HAL.slice(0, 2)) for (let k = -2; k < 3; k++) hs[["rij1", "rij2", "rij3"][(k + 4) % 3]].push([38, -1.15, Z(h.s + k * 40), -PI / 2], [-40, -1.15, Z(h.s + k * 40 + 12), PI / 2]);
      for (const n in hs) veel(S.GB, "z_stad", n, hs[n], false);
      put(S.GB, "z_stad", "kerk", 78, -1.2, Z(700), 0.4);
      put(S.GB, "r_holland", "molen", 44, -1.2, Z(1060), 0.8);
      put(S.GB, "r_holland", "molen", -70, -1.2, Z(1720), 2.2);
      const per = [], kp = [], hm = [];
      for (const h of HAL) for (let k = -4; k <= 4; k++) per.push([4.66, 0, Z(h.s + k * 10)]), abs(k) < 3 && kp.push([4.66, 0, Z(h.s + k * 10)]);
      veel(S.GB, "b_trein", "perron", per);
      veel(S.GB, "b_trein", "kap", kp);
      for (const h of HAL) for (const k of [-19, -2, 17]) naambord(S.GB, h.n, 5.4, 0, Z(h.s + k), PI / 2);
      for (let i = 0; i < 500; i++) {
        const s = 1980 + rnd() * 700, x = (rnd() < 0.5 ? -1 : 1) * (10 + rnd() * 60);
        if (abs(x - 4.6) < 5) continue;
        hm.push([x, -1.15 + duin(x, s), Z(s), rnd() * 6, 1.1 + rnd() * 0.9]);
      }
      veel(S.GB, "b_trein", "helmgras", hm, false);

      // ================================================= C: the dunes and the sea
      const hC = (S.hC = (x, z) => {
        const d = ZC - z;
        if (d < 6) return 0;
        const p = abs(x - PX(d));
        const b = sm(2.2, 15, p) * sm(6, 22, d) * sm(140, 112, d);
        const zee = -0.035 * max(0, d - 146);
        return lijn(d) + b * (2.4 + 2.6 * sin(x * 0.13 + d * 0.06) + 1.8 * sin(x * 0.071 - d * 0.093 + 1) + 0.5 * sin(x * 0.4 + d * 0.31)) + zee;
      });
      const dm = c7.terrainMat({ layers: [{ tex: "sand", uv: 0.35, far: 0.13, tint: [1.12, 1.22, 1.38] }, { tex: "grass", uv: 0.35, far: 0.13, tint: [1.15, 1.0, 0.6] }, { tex: "sand", uv: 0.5, far: 0.16, tint: [0.6, 0.62, 0.66] }, { tex: "gravel", uv: 0.45, far: 0.2 }], sv: 0.25 });
      const wC = (x, z, Q) => {
        const d = ZC - z;
        const p = abs(x - PX(d));
        Q[2] = sm(154, 160, d + 1.5 * sin(x * 0.11));
        const g = sm(3, 7, p) * sm(132, 112, d) * sm(-0.35, 0.5, sin(x * 0.19 + 1.3 * sin(d * 0.11)) + sin(d * 0.17 + x * 0.05));
        Q[1] = (d < 6 ? 0.9 : g) * (1 - Q[2]);
        Q[3] = 0;
        Q[0] = 1 - Q[1] - Q[2];
      };
      c7.ground(sub(S.GC), { x0: -110, z0: ZC - 176, x1: 110, z1: ZC + 40, step: 1.6, block: 44, mat: dm, w: wC, h: (x, z) => hC(x, z) - (z > ZC - 5.4 && x > -3 ? 1.1 : 0.02) });
      c7.ground(sub(S.GC), { x0: -900, z0: ZC - 170, x1: 900, z1: ZC + 700, step: 20, block: 30, mat: dm, w: (x, z, Q) => ((Q[0] = 0.4), (Q[1] = 0.6), (Q[2] = Q[3] = 0), ZC - z > 140 && ((Q[0] = 1), (Q[1] = 0))), h: (x, z) => (abs(x) < 106 && z > ZC - 175 && z < ZC + 36 ? -9 : ZC - z > 135 ? 0.2 - 0.03 * max(0, ZC - z - 146) : 3 + 3 * sin(x * 0.05) * sin(z * 0.04)) });
      const wt = (S.wt = S.track(c7.tex("water").n.clone()));
      wt.repeat.set(170, 120);
      wt.needsUpdate = true;
      const wm = new T.MeshStandardMaterial({ color: 0x1c3a46, roughness: 0.16, normalMap: wt, normalScale: new T.Vector2(0.55, 0.55) });
      const zee = (S.zee = new T.Mesh(S.track(new T.PlaneGeometry(4200, 2600)), wm));
      zee.rotation.x = -PI / 2;
      zee.position.set(0, -0.34, ZC - 150 - 1300);
      zee.receiveShadow = true;
      S.GC.add(zee);
      // foam on the edge of the water
      const fq = doek(1024, 128);
      for (let i = 0; i < 900; i++) {
        const x = rnd() * 1024, y = 26 + 26 * sin(x * 0.0184) + 12 * sin(x * 0.0491 + 1) + rnd() ** 2 * 70;
        fq.g.fillStyle = `rgba(255,255,255,${0.75 * (1 - y / 128) + 0.05})`;
        fq.g.beginPath();
        fq.g.ellipse(x, y, 3 + rnd() * 9, 1.5 + rnd() * 3, 0, 0, 7);
        fq.g.fill();
      }
      fq.t.wrapS = T.RepeatWrapping;
      fq.t.repeat.set(9, 1);
      fq.t.needsUpdate = true;
      S.schuim = [0, 1, 2].map((i) => {
        const m = new T.Mesh(S.track(new T.PlaneGeometry(260, 3.4)), new T.MeshStandardMaterial({ map: fq.t, transparent: true, depthWrite: false, roughness: 0.9, polygonOffset: true, polygonOffsetFactor: -2 }));
        m.rotation.x = -PI / 2;
        m.rotation.z = PI;
        S.GC.add(m);
        return m;
      });
      const pl = [], hek = [], hg = [];
      for (const [a, b] of PLANK) for (let d = a; d < b; d += 2.4) {
        const x = PX(d), x2 = PX(d + 0.5), y = hC(x, ZC - d), y2 = hC(x2, ZC - d - 0.5);
        pl.push(c7.mtx(x, y + 0.02, ZC - d, atan2(-(x2 - x), 0.5), 1, atan2(y2 - y, 0.5)));
      }
      S.GC.add(c7.instances(c7.model("b_trein", "vlonder"), pl, { cast: true }));
      for (const s of [-1, 1]) for (let d = 10; d < 122; d += 2.4) if (rnd() > 0.12) {
        const x = PX(d) + s * 1.75, x2 = PX(d + 0.5) + s * 1.75;
        hek.push(c7.mtx(x, hC(x, ZC - d) - 0.05, ZC - d, PI / 2 + atan2(-(x2 - x), 0.5), 1, 0, 0.06 * (rnd() - 0.5)));
      }
      S.GC.add(c7.instances(c7.model("b_trein", "duinhek"), hek, { cast: true }));
      const Q = [0, 0, 0, 0];
      for (let i = 0; i < 5200 && hg.length < 1900; i++) {
        const d = 8 + rnd() * 116, x = PX(d) + (rnd() < 0.5 ? -1 : 1) * (2.6 + rnd() ** 1.7 * 70);
        wC(x, ZC - d, Q);
        if (rnd() > Q[1] + 0.06) continue;
        hg.push([x, hC(x, ZC - d) - 0.04, ZC - d, rnd() * 6, 0.9 + rnd() * 0.8]);
      }
      const cel = {};
      for (const q of hg) (cel[Math.floor(q[0] / 36) + "," + Math.floor(q[2] / 36)] ||= []).push(q);
      for (const k in cel) veel(S.GC, "b_trein", "helmgras", cel[k], false);
      const cC = [];
      const muC = (x0, z0, x1, z1, h = 1.2) => cC.push(x0, z0, x1, z1, h);
      const pC = [], kC = [];
      for (let k = -3; k <= 3; k++) pC.push([0, 0, ZC + 2.6 + 0 * k]);
      for (let x = -40; x <= 40; x += 10) (pC.push([x, 0, ZC + 3, PI / 2]), abs(x) < 25 && kC.push([x, 0, ZC + 3, PI / 2]));
      veel(S.GC, "b_trein", "perron", pC.slice(7));
      veel(S.GC, "b_trein", "kap", kC);
      const tC = (x, n) => put(S.GC, "b_trein", n, x, -0.95, ZC + 7.65, PI / 2);
      tC(11, "rijtuig"), tC(-11.3, "rijtuig"), tC(33.3, "rijtuig");
      naambord(S.GC, ZEE, -5, 0, ZC + 1.2, 0);
      muC(-46, ZC + 5.6, 46, ZC + 9, 3), muC(-46, ZC - 0.4, -2.2, ZC + 0.1, 1.1), muC(2.2, ZC - 0.4, 46, ZC + 0.1, 1.1), muC(-46, ZC, -20, ZC + 6, 3), muC(20, ZC, 46, ZC + 6, 3);
      for (let d = 1; d < 124; d += 1) for (const s of [-1, 1]) {
        const x = PX(d) + s * 2.15;
        s < 0 ? muC(x - 3, ZC - d - 0.6, x, ZC - d + 0.6, 0.8) : muC(x, ZC - d - 0.6, x + 3, ZC - d + 0.6, 0.8);
      }
      const bk = [[59, 1], [104, -1]];
      S.bankC = bk.map(([d, s]) => {
        const x = PX(d) + s * 1.35;
        put(S.GC, "b_spul", "tuinbank", x, hC(x, ZC - d), ZC - d, -s * PI / 2);
        return { x, z: ZC - d };
      });
      const zx = PX(ZIT);
      put(S.GC, "b_spul", "tuinbank", zx, hC(zx, ZC - ZIT), ZC - ZIT, PI);
      muC(zx - 0.95, ZC - ZIT - 0.2, zx + 0.95, ZC - ZIT + 0.35, 0.8);
      for (const [x, d, r] of [[-26, 130, 0.1], [-29.5, 130.5, 0], [-33, 130, -0.05], [31, 131, 0], [34.6, 131, 0.08]]) put(S.GC, "b_spul", "strandhuisje", x, hC(x, ZC - d), ZC - d, PI + r);
      for (let i = 0; i < 4; i++) put(S.GC, "b_spul", "strandpalen", 22 + i * 0.1, -0.5, ZC - 152 - i * 6, PI / 2 * 0);
      put(S.GC, "b_spul", "strandbord", PX(122) - 2.6, hC(PX(122) - 2.6, ZC - 122), ZC - 122, 0);
      muC(-60, ZC - 158.5, 60, ZC - 157, 0.5);
      S.navC = new c7.Nav(cC, [-46, ZC - 158, 46, ZC + 7]);
      const zon = (S.zonM = new T.Mesh(S.track(new T.CircleGeometry(24, 48)), new T.MeshBasicMaterial({ color: new T.Color(5, 2.4, 0.8), fog: false })));
      S.GC.add(zon);
      const gl = document.createElement("canvas");
      gl.width = gl.height = 128;
      const gg = gl.getContext("2d");
      const gr = gg.createRadialGradient(64, 64, 6, 64, 64, 64);
      gr.addColorStop(0, "rgba(255,190,110,0.9)"), gr.addColorStop(0.25, "rgba(255,140,60,0.35)"), gr.addColorStop(1, "rgba(255,110,40,0)");
      gg.fillStyle = gr;
      gg.fillRect(0, 0, 128, 128);
      const gt = S.track(new T.CanvasTexture(gl));
      S.gloed = new T.Mesh(S.track(new T.PlaneGeometry(330, 330)), new T.MeshBasicMaterial({ map: gt, transparent: true, blending: T.AdditiveBlending, depthWrite: false, fog: false }));
      S.GC.add(S.gloed);
      S.meeuw = Array.from({ length: 9 }, (_, i) => {
        const m = put(S.GC, "b_trein", "meeuw", 0, 0, 0, 0, 1.25);
        const w = [1, -1].map((s) => {
          const q = c7.model("b_trein", "meeuw_vleugel");
          q.position.set(s * 0.05, 0.03, -0.02);
          q.scale.x = s;
          m.add(q);
          return q;
        });
        return { m, w, a: i * 0.7, r: 9 + i * 3.1, h: 7 + (i % 4) * 2.3, x: -14 + i * 4.2, d: 120 + (i % 3) * 15 };
      });

      // ================================================= people
      S.nav = S.navA;
      S.me = new c7.Opa(S, { x: 0, z: 22, yaw: 0, speed: 1.42, waas: 0.38, rollator: true, tired: 0.12, rest: 0.08, duck: 0.45, floor: (x, z) => (S.zone === 2 ? hC(x, z) : 0) });
      S.ria = new c7.Wacht(S, "mens_zuster", [[9, 13.5, 1.5, 0.3], [-9, 13.5, 2, -0.3], [-9, 22.5, 1, -PI / 2], [8, 24, 2.5, PI / 2]], { naam: "ZUSTER RIA", v: 0.85, zicht: 8.5 });
      S.karim = new c7.Wacht(S, "mens_broeder", [[-8.4, 6, 1.5, 0], [-8.4, -22, 2.5, PI], [-5.6, 6, 0.5], [5.6, 6, 1.5, 0], [5.6, -22, 2.5, PI], [8.4, 6, 0.5]], { naam: "BROEDER KARIM", v: 0.95, zicht: 9 });
      S.nav = S.navB;
      const rt = [];
      for (let z = ZB - 20; z < ZB + 20.5; z += 3.7) rt.push([0, z, 1.0, (rt.length % 2 ? 1 : -1) * 1.1]);
      S.con = new c7.Wacht(S, "mens_conducteur", rt, { naam: "DE CONDUCTEUR", v: 0.72, zicht: 7, hoek: 0.7, heen: true, on: false });
      S.nav = S.navA;
      S.betrapt = (w) => c7.vang(S, w, L, w === S.con ? "“Uw kaartje, meneer? …Niet? Hoe heet u?”" : pick(["“Meneer Jansen! Wéér u!”", "“Op uw leeftijd! Met de trein!”"]));
      const f = (S.volk = new c7.Folk(S, ["oma1", "oma2", "opa1", "opa2", "verkoper", "winterv", "jongen", "meisje"], 60));
      const NM = ["winterv", "verkoper", "oma1", "opa2", "meisje", "jongen", "oma2", "opa1"];
      S.vA = [];
      for (const [x, z, y] of [[-12, 24.4, 2.4], [5.2, 12.6, 0], [4.3, 12.4, 0.6], [-8.8, -9, PI / 2], [-5.2, -14, -PI / 2], [8.7, -10, -PI / 2], [5.0, -13, PI / 2], [8.8, -2, 0.4], [-11.6, 21.6, PI / 2 + 3.14], [11.5, 14.6, -PI / 2]]) S.vA.push(f.add({ n: NM[S.vA.length % 8], x, z, yaw: y, pose: "staan" }));
      S.gaan = [[[-13, 16.5], [13, 16.5]], [[-8.9, 8], [-8.9, -40]], [[5.0, -40], [5.0, 9]]].map((l, i) => ({ l, s: 8 * i + 3, dir: 1, v: 1.1 + 0.1 * i, p: f.add({ n: NM[(i * 3 + 1) % 8], pose: "loop" }) }));
      S.vB = [];
      WAG.forEach((_, w) => {
        for (let i = 0; i < 4; i++) for (const d of [-1, 1]) for (const x of [-1.09, -0.6, 0.6, 1.09]) {
          const q = stoel(w, i, d, x);
          if (SLAAP.some((k) => abs(k.z - q.z) < 0.1 && k.x * x > 0) || rnd() > 0.42) continue;
          S.vB.push(f.add({ n: NM[Math.floor(rnd() * 8)], x, z: q.z, y: -0.33, yaw: q.yaw, pose: "zit", on: false }));
        }
      });
      S.vC = [[-16, 141, 1.2], [-15, 141.4, 1.5], [18, 148, 0], [19.1, 147.6, 0.2], [-34, 150, 2.8]].map(([x, d, y], i) => f.add({ n: NM[i], x, z: ZC - d, y: hC(x, ZC - d), yaw: y, pose: i === 4 ? "zwaai" : "staan", on: false }));

      S.acts = [];
      SPOOR.forEach((q, i) => DZ.forEach((z) => S.acts.push({ x: q.x, z, r: 1.5, muur: false, label: `INSTAPPEN · SPOOR ${i + 1}`, on: () => S.zone === 0 && !S.film && S.klaar, do: () => this.instap(S, i) })));
      vest.forEach((z) => S.acts.push({ x: 1.2, z, r: 1.35, muur: false, label: "UITSTAPPEN", on: () => S.zone === 1 && !S.film && S.deurK > 0.8, do: () => this.uitstap(S) }));
      S.acts.push({ x: zx, z: ZC - ZIT + 0.3, r: 2.2, muur: false, label: "GAAN ZITTEN", on: () => S.zone === 2 && !S.film, do: () => this.zitten(S) });
      const op = (n, h) => ({ ...h, uit: () => S.zone !== n || (h.een !== undefined && S.een[h.een]) });
      c7.schuilplekken(S, [
        ...BK.map(([x, z], i) => { const s = i % 2 ? -1 : 1; return op(0, { x: x - s * 0.36, z, ux: x - s * 0.95, uz: z, ax: x - s * 0.9, az: z, y: 1.16, yaw: s * PI / 2, soort: "krant", label: "KRANT LEZEN OP HET BANKJE", wijd: 1.1, r: 1.7, zin: "Je vouwt een krant open", sub: "Niemand kijkt ooit achter een krant" }); }),
        ...SLAAP.map((q, i) => op(1, { ...q, een: i, x: q.x, ux: 0, uz: q.z + (q.yaw ? 0.75 : -0.75), ax: q.x * 0.55, az: q.z + (q.yaw ? 0.62 : -0.62), y: 1.14, soort: "slaap", label: "DOEN ALSOF JE SLAAPT", wijd: 0.9, r: 1.15, zin: "Je doet je ogen bijna dicht", sub: "Een beetje snurken mag" })),
        ...WAG.map((z, i) => op(1, { x: -0.95, z: z - 7.72, een: 4 + i, ux: -0.05, uz: z - 7.72, ax: -0.45, az: z - 7.72, y: 1.42, yaw: -PI / 2, soort: "kast", label: "DE WC IN", wijd: 0.7, r: 1.2, zin: "Bezet", sub: "Rollator en al. Het past net." })),
      ].map((h) => h));
      this.reset(S);
    },

    zet(S, n) {
      S.zone = n;
      S.nav = [S.navA, S.navB, S.navC][n];
      S.GA.visible = n === 0;
      S.GB.visible = S.GT.visible = n === 1;
      S.GC.visible = n === 2;
      for (const g of S.vA) g.on = n === 0;
      for (const g of S.gaan) g.p.on = n === 0;
      for (const g of S.vB) g.on = n === 1;
      for (const g of S.vC) g.on = n === 2;
      S.ria.toon(n === 0);
      S.karim.toon(n === 0);
      S.con.toon(n === 1);
      S.me.o.speed = [1.42, 1.05, 1.45][n];
    },
    reset(S) {
      const f = S.me;
      c7.sluipReset(S);
      const c = S.cp || 0;
      S.con.blind = false;
      S.con.snel = 1;
      Object.assign(S, { klaar: true, zit: 0, zitk: 0, een: [], deurK: 0, streng: 0.85, tA: VERTREK, wissel: 0, omT: 5, rit: { s: 12, v: 0, h: 0, stop: 0, t: 0 }, zonT: ZONT, zonH: 1, flits: 0, eind: 0 });
      this.zet(S, c);
      // which train goes where, this time
      const l = [0, 1, 2, 3].sort(() => R() - 0.5);
      S.naar = l.map((i) => BEST[i]);
      this.borden(S);
      if (c === 0) {
        f.put(0, 22, 0);
        S.ria.reset(0);
        S.karim.reset(3);
      } else if (c === 1) {
        f.put(0.2, vest[3], 0);
        S.con.reset(0);
      } else {
        f.put(0, ZC + 2.4, 0);
        f.y = 0;
      }
      S.dirP && (S.dirP.root.visible = false);
      this.doelen(S);
    },
    begin(S) {
      this.zet(S, S.cp || 0);
      if (S.zone === 0) H.say("19:10", "Zoek de trein naar Duinoord aan Zee", 3000, "#ffdca0");
      else if (S.zone === 1) H.say("De trein rijdt", "Uitstappen bij Duinoord aan Zee. Niet eerder.", 3000, "#ffdca0");
      else H.say("Je ruikt het al", "Zout", 2400, "#ffdca0");
    },
    doelen(S) {
      S.wijs = null;
      S.doel = ["Vind de trein naar Duinoord aan Zee", "Blijf uit het zicht van de conducteur", "Over het duin, voor de zon ondergaat"][S.zone];
    },
    borden(S) {
      const { g, c, t } = S.bord;
      g.fillStyle = "#0a1a3a";
      g.fillRect(0, 0, 1024, 420);
      g.fillStyle = "#ffd23a";
      g.font = "bold 40px Arial, sans-serif";
      g.textBaseline = "middle";
      g.textAlign = "left";
      g.fillText("VERTREK", 30, 40);
      g.textAlign = "right";
      g.fillText("SPOOR", 994, 40);
      const rij = S.naar.map((n, i) => [n, i]).sort((a, b) => BEST.indexOf(a[0]) - BEST.indexOf(b[0]));
      const orde = [2, 0, 3, 1];
      orde.forEach((k, j) => {
        const [n, i] = rij[k];
        const y = 112 + j * 82;
        const w = S.wissel && (n === ZEE || n === S.ruil);
        g.fillStyle = w ? "#7a1a14" : j % 2 ? "#0e2250" : "#0c1c42";
        g.fillRect(16, y - 38, 992, 76);
        g.fillStyle = "#ffffff";
        g.font = "bold 46px Arial, sans-serif";
        g.textAlign = "left";
        g.fillText(["19:12", "19:14", "19:12", "19:17"][k], 34, y);
        g.fillText(n, 200, y);
        g.textAlign = "right";
        g.fillStyle = "#ffd23a";
        g.fillText(String(i + 1), 975, y);
      });
      t.needsUpdate = true;
      S.bordjes.forEach((o, i) => {
        const q = o.g;
        q.fillStyle = "#0a1a3a";
        q.fillRect(0, 0, 512, 150);
        q.fillStyle = "#ffd23a";
        q.fillRect(0, 0, 104, 150);
        q.fillStyle = "#0a1a3a";
        q.textAlign = "center";
        q.textBaseline = "middle";
        q.font = "bold 104px Arial, sans-serif";
        q.fillText(String(i + 1), 52, 80);
        q.fillStyle = "#ffffff";
        q.textAlign = "left";
        q.font = "bold 42px Arial, sans-serif";
        q.fillText(S.naar[i], 120, 78);
        o.t.needsUpdate = true;
      });
    },

    // ------------------------------------------------ the station
    station(dt, S, t) {
      S.tA -= dt;
      if (S.tA < 82 && !S.wissel) {
        // at the last moment, another platform
        const a = S.naar.indexOf(ZEE);
        const b = pick([0, 1, 2, 3].filter((i) => i !== a && Math.floor(i / 2) !== Math.floor(a / 2)));
        S.ruil = S.naar[b];
        [S.naar[a], S.naar[b]] = [S.naar[b], S.naar[a]];
        S.wissel = 1;
        this.borden(S);
        S.omT = 14;
        c7.lawaai(S, 0, 0, 0);
        H.say("BING BONG", "“" + hoor(`Dames en heren, let op! De trein naar Duinoord aan Zee vertrekt van een ander spoor.`, 0.42) + "”", 5200, "#9ac0ff");
      } else if ((S.omT -= dt) < 0) {
        S.omT = 24;
        const i = S.naar.indexOf(ZEE) + 1;
        H.say("BING BONG", "“" + hoor(`De trein naar ${ZEE} vertrekt van spoor ${["een", "twee", "drie", "vier"][i - 1]}`, 0.5) + "”", 4200, "#9ac0ff");
      }
      if (S.tA < 20) c7.once(S, "haast", "Nog twintig seconden!", "De deuren gaan zo dicht", 2000, "#ffb08a");
      if (S.tA <= 0 && !S.film && !S.ended) {
        S.klaar = false;
        H.say("Fluitje.", "De deuren gaan dicht. Daar gaat ie.", 2600, "#ffb08a");
        L.lose("De trein naar zee is weg. De volgende gaat pas morgen.", 2.2);
      }
      for (const g of S.gaan) {
        const [[x0, z0], [x1, z1]] = g.l;
        const l = hypot(x1 - x0, z1 - z0);
        g.s += g.v * g.dir * dt;
        if (g.s > l || g.s < 0) (g.dir *= -1), (g.s = c7.clamp(g.s, 0, l));
        const k = g.s / l;
        Object.assign(g.p, { x: x0 + (x1 - x0) * k, z: z0 + (z1 - z0) * k });
        g.p.yaw += c7.turnTo(g.p.yaw, atan2(-(x1 - x0) * g.dir, -(z1 - z0) * g.dir)) * min(1, dt * 4);
        g.p.ph += g.v * 4.6 * dt;
      }
    },
    instap(S, i) {
      const n = S.naar[i];
      S.veilig = true;
      S.klaar = false;
      const goed = n === ZEE;
      c7.film(S, [
        [0.1, () => (H.say("Voorzichtig… één wiel, nog een wiel", "", 1800, "#ffdca0"), (S.dicht = 1))],
        [1.9, () => {
          if (!goed) return void L.lose(`Verkeerde trein. Deze ging naar ${n}.`, 0.4);
          S.cp = 1;
          this.zet(S, 1);
          S.con.reset(0);
          S.me.put(0.2, vest[3], 0);
          S.dicht = 0;
          S.veilig = false;
          this.doelen(S);
          H.say("De trein rijdt", "Uitstappen bij Duinoord aan Zee. Niet eerder.", 3400, "#ffdca0");
        }],
      ], (dt) => S.me.update(dt, { freeze: true }));
    },

    // ------------------------------------------------ the ride
    rijden(dt, S, t) {
      const r = S.rit;
      const f = S.me;
      const h = HAL[r.h];
      r.t += dt;
      if (r.stop > 0) {
        r.v = 0;
        r.stop -= dt;
        S.deurK = c7.ease(S.deurK, r.stop > 1.6 ? 1 : 0, 3, dt);
        if (r.stop <= 0) {
          r.h++;
          S.deurK = 0;
          if (r.h >= HAL.length) {
            H.say("De deuren gaan dicht", "De trein rijdt weer terug. Zonder zee.", 2600, "#ffb08a");
            S.klaar = false;
            L.lose("Je bent te laat uitgestapt. De trein reed weer naar huis.", 2.2);
            r.h = HAL.length - 1;
          }
        }
      } else {
        const d = h.s - r.s;
        const vm = VT;
        const want = min(vm, Math.sqrt(max(0, 2 * 1.15 * d)) + 0.12);
        r.v = c7.clamp(want, r.v - 1.6 * dt, r.v + 1.05 * dt);
        r.s = min(h.s, r.s + r.v * dt);
        if (d < 330 && !r["om" + r.h]) {
          r["om" + r.h] = 1;
          H.say("OMROEP", "“" + hoor(`Volgende halte: ${h.n}`, 0.55).replace(h.n, h.n.slice(0, 4) + "…") + "”", 4200, "#9ac0ff");
        }
        if (d < 0.05) {
          r.s = h.s;
          r.stop = r.h === 2 ? 24 : 12;
          H.say("De trein stopt", "Kijk naar het bord op het perron", 2600, "#9ac0ff");
        }
      }
      S.GB.position.set(0, 0, r.s);
      for (const b of S.blad) b.m.position.z = b.z + (b.s > 0 ? b.k * 0.66 * S.deurK : 0);
      const k = r.v / VT;
      S.cam.rotation.z = 0.0035 * k * sin(t * 2.3) + 0.002 * k * sin(t * 5.1);
      f.rig.position.y += 0.006 * k * sin(t * 11) * sin(t * 1.7);
      if (r.s > 980 && r.s < 1100) c7.once(S, "molen", "Een molen", "Hier was je met Marie. Of was dat een andere molen?", 3400, "#ffdca0");
      if (r.s > 2000) c7.once(S, "duin", "EEN KIND, VERDEROP", "“Mama! Ik zie de duinen!”", 3200, "#ffd9ec");
      // at a stop the conductor helps people on and off, and sees nothing else
      const c = S.con;
      c.blind = r.stop > 0;
      c.snel = r.stop > 0 ? 0 : 1;
      if (r.stop > 0 && r.h < 2) c7.once(S, "halte", "De conducteur helpt iemand met een koffer", "Bij een halte let hij niet op jou", 2600, "#a8c8d8");
      // a place to hide works once
      if (f.hid && f.hid.een !== undefined && hypot(c.x - f.hid.x, c.z - f.hid.z) < 1.7 && !f.hid.langs) {
        f.hid.langs = 1;
        const q = f.hid.een;
        H.say("DE CONDUCTEUR", q > 3 ? "“Bezet, zie ik.”" : pick(["“Ach. Laat maar slapen.”", "“Slaap lekker, meneer.”"]), 2400, "#ffd98a");
        S.een2 = q;
      }
      if (!f.hid && S.een2 !== undefined) {
        S.een[S.een2] = 1;
        S.een2 = undefined;
        c7.once(S, "een", "Die truc werkt hier maar één keer", "Zoek de volgende keer een andere plek", 2600, "#a8c8d8");
      }
    },
    uitstap(S) {
      const h = HAL[S.rit.h];
      S.veilig = true;
      S.klaar = false;
      const goed = h.n === ZEE;
      c7.film(S, [
        [0.1, () => ((S.dicht = 1), H.say("Je stapt uit", h.n, 1800, "#ffdca0"))],
        [1.8, () => {
          if (!goed) return void L.lose(`Dit is ${h.n}. Hier is geen zee. En de trein is weg.`, 0.4);
          S.cp = 2;
          S.con.blind = false;
          this.zet(S, 2);
          S.me.put(0, ZC + 2.4, 0);
          S.me.y = 0;
          S.dicht = 0;
          S.veilig = false;
          S.klaar = true;
          this.doelen(S);
          H.say("Je ruikt het al", "Zout. Achter het duin.", 3400, "#ffdca0");
        }],
      ], (dt) => S.me.update(dt, { freeze: true }));
    },

    // ------------------------------------------------ the dunes
    zon(dt, S, t) {
      const f = S.me;
      const a = S.zonH * 0.135 - 0.034;
      const D = 1000;
      const p = f.rig.position;
      S.zonM.position.set(p.x, p.y + D * a, p.z - D);
      S.gloed.position.set(p.x, p.y + D * a, p.z - D + 6);
      const k = c7.clamp(S.zonH, 0, 1);
      S.sun.intensity = S.sunI0 * (0.12 + 0.88 * sm(-0.02, 0.35, k));
      S.zonM.material.color.setRGB(5, 1.5 + 1.6 * k, 0.4 + 0.8 * k);
      S.tint = [1.05 + 0.05 * (1 - k), 0.98 - 0.05 * (1 - k), 0.92 - 0.04 * (1 - k)];
      S.sky.material.uniforms.warm.value.set(1.25 + 0.55 * (1 - k), 1.0 - 0.12 * (1 - k), 0.8 - 0.3 * (1 - k));
      S.sky.material.uniforms.gain.value = 0.45 + 0.55 * sm(-0.1, 0.5, S.zonH);
      S.wt.offset.set(t * 0.004, t * 0.011);
      S.schuim.forEach((m, i) => {
        const q = (t * 0.115 + i / 3) % 1;
        const d = 161 - 6.4 * sin(q * PI) + i * 0.6;
        m.position.set(i * 7, S.hC(0, ZC - d) + 0.035 + 0.01 * i, ZC - d - 1.0);
        m.material.opacity = 0.85 * sin(q * PI) ** 0.7;
      });
      for (const g of S.meeuw) {
        g.a += dt * (0.32 + 0.02 * g.r / 9);
        const x = g.x + g.r * cos(g.a), z = ZC - g.d + g.r * sin(g.a);
        g.m.position.set(x, g.h + 0.8 * sin(g.a * 2.3), z);
        g.m.rotation.set(0.0, atan2(g.r * sin(g.a), -g.r * cos(g.a)), 0.25);
        const fl = sin(t * 5 + g.r) * (sin(t * 0.5 + g.r) > 0 ? 0.55 : 0.08) + 0.1;
        g.w[0].rotation.z = fl;
        g.w[1].rotation.z = -fl;
      }
    },
    duinen(dt, S, t) {
      const f = S.me;
      const d = ZC - f.z;
      const plank = d < 7 || (PLANK.some(([a, b]) => d > a - 0.8 && d < b) && abs(f.x - PX(d)) < 1.15);
      const nat = d > 146;
      S.zand = !plank && !nat;
      const y2 = S.hC(f.x - sin(f.yaw) * 0.6, f.z - cos(f.yaw) * 0.6);
      const op = c7.clamp((y2 - f.y) / 0.6, -0.4, 0.6);
      const zit = c7.rolzit(dt, S);
      const bij = S.bankC.some((q) => hypot(q.x - f.x, q.z - f.z) < 2.2);
      const loopt = f.v > 0.2;
      f.update(dt, { freeze: zit, slow: (plank ? 1 : nat ? 0.85 : 0.76) * (1 - 0.4 * max(0, op)), tk: 0.8, rust: loopt ? -0.35 - (S.zand ? 0.55 : 0) - 1.3 * max(0, op) : 1, adem: zit ? (bij ? 0.3 : 0.2) : 0 });
      f.y = c7.ease(f.y, S.hC(f.x, f.z), 14, dt);
      if (S.zand && loopt) c7.once(S, "zand", "De planken zijn weg", "Rul zand. Zwaar duwen. Neem de tijd.", 2600, "#ffb08a");
      if (S.adem < 0.3) c7.once(S, "rust", "Je hart bonst", "Spatie = op je rollator zitten. Bij een bankje gaat het sneller.", 3200, "#ffb08a");
      if (d > 88) c7.once(S, "zee", "Daar.", "De zee.", 4200, "#ffdca0");
      if (!S.film) S.zonT -= dt;
      S.zonH = max(0.04, S.zonT / ZONT);
      if (S.zonT <= 0 && !S.ended && !S.film) {
        H.say("De zon is onder", "", 2200, "#ffb08a");
        L.lose("Je was er bijna. Maar de zon was al onder.", 2);
      }
    },
    // the bench at the water
    zitten(S) {
      const f = S.me;
      const zx = PX(ZIT), zz = ZC - ZIT;
      S.cp = 0;
      S.veilig = true;
      S.doel = "";
      S.wijs = null;
      const D = (S.dirP ||= new c7.Person(S, "mens_directeur", { state: "mens" }));
      D.sit = false;
      D.root.visible = false;
      const zeg = (w, z, s, c = "#ffd98a") => H.say(w, z, s * 1000, c);
      const h0 = S.zonH;
      const by = S.hC(zx, zz);
      const p0 = { x: f.x, z: f.z };
      c7.film(S, [
        [0.5, () => zeg("Hè.", "", 1.8, "#ffdca0")],
        [3.0, () => zeg("De zee.", "Je was vergeten hoe groot ze was.", 4.2, "#ffdca0")],
        [8.0, () => {
          D.root.visible = true;
          Object.assign(D, { x: zx + 3.4, z: zz + 9, y: S.hC(zx + 3.4, zz + 9), vx: 0, vz: 0, vel: 0, yaw: 0 });
        }],
        [13.2, () => zeg("DE DIRECTEUR", "“Negenentachtig. Met een rollator. Met de trein.”", 3.8)],
        [17.4, () => zeg("JIJ", "“Kom je me halen?”", 2.4, "#ffffff")],
        [20.2, () => zeg("DE DIRECTEUR", "“Ja.” En dan, na een hele tijd: “Maar eerst dit.”", 4.2)],
        [26.0, () => zeg("DE DIRECTEUR", "“Hier gingen wij vroeger ook heen. Elke zomer.”", 3.6)],
        [30.0, () => zeg("JIJ", "“Wij?”", 2.0, "#ffffff")],
        [32.6, () => zeg("DE DIRECTEUR", "“…Mijn ouders en ik. Mijn vader kon het verst zwemmen van iedereen.”", 4.6)],
        [38.4, () => zeg("JIJ", "“Knappe vent.”", 2.2, "#ffffff")],
        [41.2, () => zeg("DE DIRECTEUR", "“Ja.”", 3.0)],
        [47.0, () => zeg("De zon is onder.", "Het geeft niet. Je hebt haar gezien.", 4.0, "#ffdca0")],
        [51.4, () => (S.dicht = 1)],
        [53.2, () => L.win(0.4)],
      ], (dt, T) => {
        S.eind = T;
        const k = sm(0, 2.4, T);
        f.x = p0.x + (zx - 0.42 - p0.x) * k;
        f.z = p0.z + (zz - 0.12 - p0.z) * k;
        f.y = by;
        S.zonH = c7.lerp(h0, -0.24, sm(2, 46, T) ** 0.8);
        if (D.root.visible) {
          const gx = zx + 0.45, gz = T < 12.0 ? zz + 1.6 : zz - 0.12;
          const l = hypot(gx - D.x, gz - D.z);
          const v = D.sit ? 0 : min(1.15, l * 1.8);
          if (l > 0.06 && !D.sit) (D.x += ((gx - D.x) / l) * v * dt), (D.z += ((gz - D.z) / l) * v * dt);
          D.vel = c7.ease(D.vel, v, 8, dt);
          D.ph += (D.vel / 0.72) * PI * dt;
          if (T > 12.4) (D.sit = true), (D.vel = 0), (D.x = c7.ease(D.x, gx, 5, dt)), (D.z = c7.ease(D.z, gz, 5, dt));
          D.y = S.hC(D.x, D.z);
          D.yaw += c7.turnTo(D.yaw, D.sit ? 0 : atan2(-(gx - D.x), -(gz - D.z))) * min(1, dt * 5);
          D.pose(dt);
          D.place();
        }
        const opzij = (T > 13 && T < 17) || (T > 30 && T < 36.5);
        if (opzij) f.kijk(D.x, by + 1.12, D.z - 0.12, dt, 1.6);
        else f.kijk(zx - 1.2 * 0 + sin(T * 0.1) * 6, by + 3.2, zz - 90, dt, 1.3);
        f.o.eye = c7.ease(f.o.eye, 1.14, 2.2, dt);
        f.update(dt, { freeze: true });
        f.st.position.x = -0.75 * k;
        f.st.position.z -= 0.35 * k;
        f.st.visible = T < 1.6;
      });
    },

    // ------------------------------------------------
    idle(t, S, dt) {
      if (S.zone !== 2) this.zet(S, 2);
      S.me.st.visible = false;
      S.zonH = 0.6;
      S.me.rig.position.set(10 * sin(t * 0.05), 11.6, ZC - 92);
      S.me.rig.rotation.set(-0.06, 0.12 * sin(t * 0.08), 0);
      S.cam.rotation.set(0, 0, 0);
      this.zon(dt, S, t);
      S.volk.draw(t);
      c7.follow(S, S.me.rig.position);
    },
    update(dt, S, t) {
      const f = S.me;
      f.st.visible = true;
      if (S.zone === 2) this.duinen(dt, S, t);
      else {
        const zit = c7.rolzit(dt, S);
        f.update(dt, { freeze: zit || !!S.praat, tk: 0.85, rust: f.v > 0.3 ? -0.05 : 1, adem: zit ? 0.12 : 0 });
        S.sun.intensity = S.sunI0;
        S.tint = [1.05, 0.98, 0.92];
      }
      c7.wachters(dt, S, t);
      if (S.zone === 0) this.station(dt, S, t), S.lodA.lod(f.rig.position);
      if (S.zone === 1) {
        if (!S.ended && !S.film) this.rijden(dt, S, t);
        S.lodB.lod({ x: f.rig.position.x, y: f.rig.position.y, z: f.rig.position.z - S.rit.s });
      } else S.cam.rotation.z = 0;
      if (S.zone === 2) this.zon(dt, S, t);
      S.volk.draw(t);
      c7.follow(S, f.rig.position);
    },
    film(dt, S, t) {
      S.volk.draw(t);
      if (S.zone === 2) this.zon(dt, S, t);
      c7.follow(S, S.me.rig.position);
    },
    after(dt, S) {
      S.volk.draw(S.t);
    },
    action: (S) => (S.me.act || S.me.hid ? false : c7.rolzitActie(S)),
    over(ctx, S) {
      if (S.film) return;
      if (S.zone === 0) {
        H.panel(ctx, 12, 52, 126, 28, 0.5);
        H.text(ctx, "VERTREK OVER", 20, 70, 9, S.tA < 25 ? "#ff9a7a" : "#c9c5bd", "left", 700);
        H.text(ctx, String(max(0, Math.ceil(S.tA))), 130, 71, 15, S.tA < 25 ? "#ff8a6a" : "#ffe2a0", "right", 800);
      } else if (S.zone === 1) {
        const r = S.rit;
        H.panel(ctx, 12, 52, 150, 28, 0.5);
        H.text(ctx, r.stop > 0 ? (S.deurK > 0.8 ? "DEUREN OPEN" : "STILSTAND") : "ONDERWEG", 20, 64, 8.5, r.stop > 0 ? "#9fe8a8" : "#c9c5bd", "left", 700);
        ctx.strokeStyle = "rgba(255,255,255,.35)";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(22, 73), ctx.lineTo(152, 73), ctx.stroke();
        HAL.forEach((h) => ((ctx.fillStyle = r.s >= h.s ? "#9ac0ff" : "#ffffff"), ctx.beginPath(), ctx.arc(22 + (130 * h.s) / 2240, 73, 3, 0, 7), ctx.fill()));
        ctx.fillStyle = "#ffd23a";
        ctx.fillRect(22 + (130 * min(2240, r.s)) / 2240 - 4, 70, 8, 6);
      } else H.bar(ctx, 18, 66, 114, "DE ZON", S.zonT / ZONT, "#ff9a4a", S.zonT < 45);
      if (S.zit) H.hint(ctx, "Even uitblazen…");
    },
    status: () => "",
  }));
})();
