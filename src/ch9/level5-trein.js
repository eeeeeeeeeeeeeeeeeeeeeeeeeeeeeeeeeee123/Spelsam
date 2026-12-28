// Chapter 9, level 5 (75 years): a train without brakes. Over the roofs to the engine, before the bridge that is no longer there.
(() => {
  const c7 = G.c7;
  const H = c7.hud;
  const R = Math.random;
  const { sin, cos, PI, abs, min, max } = Math;
  const END = 4300; // here the bridge stops
  const RIV = [2360, END + 62]; // two rivers
  const TUN = [[1500, 3], [3240, 4]]; // tunnels: start, number of pieces of 24 m
  const STAT = 330;
  const dak = (x) => 3.95 - 0.18 * x * x + (abs(x) < 0.28 ? 0.07 : 0);
  const kool = (x, y) => 3.36 - 0.1 * x * x - max(0, (y - 1.5) / 2.5) ** 1.5;
  // the train from back to front: name, length, distance to the next one
  const TREIN = [["wagon_a", 20, 1.5], ["wagon_b", 20, 1.6], ["goederen", 20, 1.5], ["wagon_b", 20, 1.5], ["wagon_a", 20, 1.7], ["wagon_b", 20, 1.5], ["tender", 8, 0.7], ["loco", 14, 0]];
  // what stands on the roofs: wagon, kind, x, y along the wagon (forward is +)
  const SPUL = [
    [0, "bagage", -0.62, 0], [0, "mand", 0.75, 5.2], [1, "bagage", 0.62, -5], [1, "zakken", -0.62, -0.5], [1, "mand", 0.7, 4], [1, "kleed", -0.7, 6.8],
    [2, "krat_", -0.85, -6.2], [2, "strobaal", 0, -3.4], [2, "krat_", 0.85, -0.6], [2, "zakken", -0.9, 0.6], [2, "strobaal", 0, 3.2], [2, "strobaal", 0.55, 5.4], [2, "krat_", -0.85, 6.0],
    [3, "bagage", 0.62, -2], [3, "mand", -0.72, 3.4], [4, "zakken", 0.6, -6], [4, "bagage", -0.62, -1.6], [4, "bagage", 0.62, 3.4], [5, "mand", -0.7, -5], [5, "zakken", 0.62, -0.6], [5, "bagage", -0.62, 4.6],
  ];
  const MAAT = { bagage: [0.5, 0.32, 0.85], mand: [0.4, 0.4, 0.5], zakken: [0.62, 0.36, 0.55], strobaal: [0.62, 0.38, 0.62], krat_: [0.56, 0.42, 0.86], kleed: [0, 0, 0] };
  // people on the roof: wagon, side, y
  const VOLK = [[0, 1, -3], [0, -1, 6], [1, -1, -7.5], [1, 1, 1.4], [3, -1, -6], [3, 1, 6.5], [3, 1, 7.6], [4, -1, 6.4], [5, 1, -7.4], [5, -1, 0.6]];
  const START = [[0, 7.6, 0], [1, -8.0, 620], [3, -8.4, 1560], [4, -8.4, 2050], [6, -3.0, 2900]];

  const L = (G.c9level5 = c7.walkLevel({
    title: "Level 5: Trein zonder remmen (75 jaar)",
    intro: `<b>India.</b> De remmen van de trein zijn kapot, en verderop is de brug ingestort! Klim over het dak naar de <b>locomotief</b> en trek aan de noodrem.<br>
      <b>↑ ↓</b> lopen · <b>← →</b> draaien · <b>A D</b> opzij · <b>Shift</b> = rennen · <b>spatie</b> = springen of iets doen.<br>
      <b>C of B vasthouden = bukken!</b> Let op lage bruggen en tunnels, en stap opzij voor de seinborden.`,
    next: "c9level6",
    needs: { tex: ["meadow", "grass", "dirt", "rock", "sand", "mud", "gravel", "wood", "water", "leather", "fabric", "bark", "z_stuc", "z_staal", "z_stoppel", "r_blok"], packs: ["r_trein", "r_india", "r_groen", "flora", "r_mens_a", "r_mens_b", "r_mens_d", "z_wapens", "z_bloed"], sky: "z_lente" },
    fov: 72,
    near: 0.05,
    far: 7000,

    build(S) {
      const T = c7.T;
      c7.light(S, { sky: "z_lente", horizon: true, haze: 9, rot: 2.4, density: 0.0011, sunI: 3.2, envI: 1.0, expo: 1.02, shadowSize: 40, ground: [0.24, 0.22, 0.12] });
      S.tint = [1.05, 1.0, 0.92];
      S.I0 = S.sun.intensity;
      const rnd = c7.rng(75);
      const put = (name, x, y, z, ry = 0, pack = "r_india", par = S.scene) => {
        const m = c7.model(pack, name);
        m.position.set(x, y, z);
        m.rotation.y = ry;
        m.traverse((o) => o.isMesh && (o.castShadow = o.receiveShadow = true));
        par.add(m);
        return m;
      };
      // ------------------------------------------------ the land; the rails run along x = 0 towards -z
      const kuil = (s) => max(...RIV.map((r) => 1 - c7.smooth(46, 66, abs(s - r))));
      const tun = (s) => {
        for (const [a, n] of TUN) if (s > a - 34 && s < a + n * 24 + 34) return min(c7.smooth(a - 34, a - 1, s), 1 - c7.smooth(a + n * 24 + 1, a + n * 24 + 34, s));
        return 0;
      };
      const golf = (x, z) => 1.4 * sin(x / 90 + 1) * sin(z / 130) + 0.5 * sin(x / 31 + z / 47);
      const h = (x, z) => {
        const s = -z;
        const a = abs(x);
        let y = -1.7 + golf(x, z) * c7.smooth(8, 40, a) + 26 * c7.smooth(170, 330, a) * (0.6 + 0.4 * sin(z / 210 + x / 300));
        y = c7.lerp(-0.74, y, c7.smooth(3.5, 9, a));
        const t = tun(s);
        if (t > 0 && a > 6) y = c7.lerp(y, 8.4 + golf(x, z) * 1.4 + 9 * c7.smooth(14, 60, a) * (0.7 + 0.3 * sin(z / 40)), t);
        const k = kuil(s);
        return c7.lerp(y, -13.5, k);
      };
      S.h = h;
      const mat = c7.terrainMat({ layers: [{ tex: "grass", uv: 0.34, far: 0.13, tint: [1.05, 1.12, 0.55] }, { tex: "dirt", uv: 0.36, far: 0.17, tint: [1.4, 1.02, 0.74] }, { tex: "meadow", uv: 0.3, far: 0.11, tint: [1.55, 1.25, 0.5] }, { tex: "rock", uv: 0.2, far: 0.2, side: true, tint: [1.05, 0.9, 0.72] }], sv: false, bump: 1.1 });
      const veld = (x, z) => {
        // fields of thirty metres, each in its own colour
        const i = Math.floor((x + 9 * sin(z / 70)) / 26);
        const j = Math.floor((z + 7 * sin(x / 60)) / 34);
        const f = sin(i * 127.1 + j * 311.7) * 43758.5;
        return f - Math.floor(f);
      };
      c7.ground(S, {
        x0: -350, z0: -END - 700, x1: 350, z1: 260, step: 5, block: 50, mat, h,
        w: (x, z, W, ny) => {
          const f = veld(x, z);
          W[3] = max(c7.smooth(0.86, 0.72, ny), 0);
          const r = 1 - W[3];
          const p = c7.smooth(13, 5, abs(x));
          W[1] = r * max(p, f > 0.78 ? 0.85 : 0.1);
          W[2] = r * (1 - max(p, 0.1)) * (f < 0.36 ? 0.95 : 0);
          W[0] = max(0, r - W[1] - W[2]);
        },
      });
      c7.ground(S, { x0: -5400, z0: -END - 5000, x1: 5400, z1: 4200, step: 150, block: 72, mat, h: (x, z) => (abs(x) < 320 && z < 200 && z > -END - 640 ? -40 : 4 + 90 * max(0, sin(x / 1100 + 2) * sin(z / 1500 + 1)) * c7.smooth(500, 1800, abs(x)) + 18 * c7.smooth(300, 700, abs(x))), w: (x, z, W) => (W[0] = 1) });
      const wt = c7.tex("water").n.clone();
      wt.repeat.set(60, 9);
      wt.needsUpdate = true;
      S.wt = S.track(wt);
      for (const r of RIV) {
        const m = new T.Mesh(S.track(new T.PlaneGeometry(700, 132).rotateX(-PI / 2)), new T.MeshStandardMaterial({ color: 0x4a5a3c, roughness: 0.12, normalMap: wt, normalScale: new T.Vector2(0.4, 0.4) }));
        m.position.set(0, -10.2, -r);
        m.receiveShadow = true;
        S.scene.add(m);
      }

      S.lods = [];
      const spread = (pack, name, items, o = {}) => items.length && S.lods.push(c7.scatter({ near: c7.model(pack, name), far: o.far ? c7.model(pack, o.far) : null, items, cell: o.cell || 90, lod: o.lod || 130, max: o.max || 700, cast: o.cast }));
      const M = (n) => (P_[n] ||= []);
      const P_ = {};
      // the track
      for (let s = -200; s < END - 6; s += 24) M("spoor").push(c7.mtx(0, 0, -s - 12));
      for (let k = -2; k < 3; k++) M("truss").push(c7.mtx(0, 0, -RIV[0] - k * 24));
      put("truss", 0, 0, -(END - 12 - 4));
      put("kapot", 0, 0, -END);
      for (const d of [36, 74, 110]) put("pijler", (d % 7) * 0.3, 0, -END - d, 0.05 * d);
      put("stopbord", -1.2, -0.7, -(END - 280));
      put("stopbord", -1.2, -0.7, -(END - 90));
      for (const [a, n] of TUN) {
        put("tunnelmond", 0, 0, -a);
        put("tunnelmond", 0, 0, -a - n * 24);
        for (let i = 0; i < n; i++) M("tunnel").push(c7.mtx(0, 0, -a - 12 - i * 24)), M("tunneldak").push(c7.mtx(0, 0, -a - 12 - i * 24));
      }
      put("station", 0, -0.4, -STAT);
      // what hangs over the track; the pattern is always the same, so you can learn it
      S.ev = [];
      const SOORT = ["viaduct", "seinL", "leiding", "seinR", "viaduct", "seinR", "leiding", "seinL"];
      let n = 0;
      for (let s = 520; s < END - 700; s += 118 + rnd() * 34) {
        if (TUN.some(([a, k]) => s > a - 70 && s < a + k * 24 + 70)) continue;
        const near = RIV.some((r) => abs(s - r) < 80);
        const k = near ? (n++ % 2 ? "seinL" : "seinR") : SOORT[n++ % 8];
        S.ev.push({ k, s, d: k === "viaduct" ? 2.4 : 0.3, side: k === "seinL" ? -1 : k === "seinR" ? 1 : 0 });
        if (k.startsWith("sein")) put("sein", 0, 0, -s, k === "seinL" ? 0 : PI).scale.x = 1;
        else put(k, 0, k === "viaduct" ? 0 : 0, -s);
      }
      for (const [a, k] of TUN) S.ev.push({ k: "tunnel", s: a + k * 12, d: k * 12 + 0.8, side: 0 });
      S.ev.sort((a, b) => a.s - b.s);
      // villages, temples, a palace
      const bezet = [[0, -STAT, 40]];
      const vrij = (x, z, r) => !bezet.some(([a, b, c]) => Math.hypot(a - x, b - z) < c + r);
      const zet = (nm, x, z, ry, r) => (M(nm).push(c7.mtx(x, h(x, z) + 0.05, z, ry)), bezet.push([x, z, r]));
      for (const [s, x] of [[700, 46], [1250, -52], [2080, 44], [2900, -46], [3900, 50]]) zet("tempel", x, -s, x > 0 ? PI / 2 : -PI / 2, 12);
      for (const [s0, s1] of [[120, 760], [1080, 1420], [1780, 2230], [2560, 3130], [3480, 4060]])
        for (let s = s0; s < s1; s += 15)
          for (const sd of [-1, 1])
            for (let i = 0; i < 2; i++) {
              if (rnd() < 0.3) continue;
              const x = sd * (13 + rnd() * 7 + i * (13 + rnd() * 16));
              const z = -s - rnd() * 6;
              if (!vrij(x, z, 5.5)) continue;
              zet("hut" + (1 + ((rnd() * 3) | 0)), x, z, (sd > 0 ? -PI / 2 : PI / 2) + (rnd() - 0.5) * 0.7, 5);
            }
      for (let i = 0; i < 26; i++) {
        const s = 200 + rnd() * 3800;
        const x = (rnd() < 0.5 ? -1 : 1) * (9.5 + rnd() * 3);
        if (vrij(x, -s, 2.4) && !tun(s) && !kuil(s)) zet("stal", x, -s, (x > 0 ? -PI / 2 : PI / 2) + (rnd() - 0.5) * 0.4, 2.4);
      }
      const pal = put("paleis", 420, 15, -2700, PI / 2);
      pal.scale.setScalar(1.7);
      pal.traverse((o) => o.isMesh && ((o.castShadow = false), (o.frustumCulled = false)));
      for (let i = 0; i < 11000; i++) {
        const x = (rnd() < 0.5 ? -1 : 1) * (8 + rnd() ** 1.5 * 300);
        const z = 200 - rnd() * (END + 700);
        const s = -z;
        const k = rnd();
        if (kuil(s) > 0.02) {
          if (k < 0.3 && kuil(s) < 0.6 && abs(x) > 6) M("riet").push(c7.mtx(x, h(x, z) - 0.1, z, rnd() * 6, 1 + rnd()));
          continue;
        }
        if (tun(s) > 0 && abs(x) < 15) continue;
        const y = h(x, z);
        const wood = sin(x / 60 + 3) * sin(z / 75);
        const berm = abs(x) > 8.5 && vrij(x, z, 3);
        if (!berm) continue;
        if (k < 0.10 + 0.10 * wood) M(rnd() < 0.5 ? "palm1" : "palm2").push(c7.mtx(x, y - 0.1, z, rnd() * 6, 0.9 + rnd() * 0.6));
        else if (k < 0.18 && wood > 0 && abs(x) > 22) M("jungle1").push(c7.mtx(x, y - 0.2, z, rnd() * 6, 0.45 + rnd() * 0.3));
        else if (k < 0.27 && wood > -0.3) M("banaan").push(c7.mtx(x, y - 0.05, z, rnd() * 6, 0.9 + rnd() * 0.6));
        else if (k < 0.42) M("jstruik").push(c7.mtx(x, y - 0.05, z, rnd() * 6, 0.7 + rnd() * 0.7));
        else if (k < 0.44 && abs(x) > 14) M("rotsblok").push(c7.mtx(x, y - 0.4, z, rnd() * 6, 0.4 + rnd() * 0.6));
      }
      for (let s = -150; s < END; s += 0.8) for (const sd of [-1, 1]) if (rnd() < 0.6 && !kuil(s) && !tun(s)) { const x = sd * (4.6 + rnd() ** 1.6 * 16); M("gras2").push(c7.mtx(x, h(x, -s) - 0.03, -s, rnd() * 6, 1 + rnd() * 1.1)); }
      const I = "r_india";
      spread(I, "spoor", P_.spoor, { cell: 96, lod: 700, max: 700, cast: false });
      spread(I, "truss", P_.truss, { lod: 900, max: 900 });
      spread(I, "tunnel", P_.tunnel, { lod: 400, max: 400 });
      spread(I, "tunneldak", P_.tunneldak, { lod: 700, max: 700 });
      for (const k of ["hut1", "hut2", "hut3", "stal"]) if (P_[k]) spread(I, k, P_[k], { cell: 420, lod: 460, max: 460 });
      spread(I, "tempel", P_.tempel, { lod: 900, max: 900 });
      spread(I, "rotsblok", P_.rotsblok, { lod: 240, max: 240 });
      const Gr = "r_groen";
      for (const k of ["palm1", "palm2"]) spread(Gr, k, P_[k], { far: "palm_ver", lod: 70, max: 700 });
      spread(Gr, "jungle1", P_.jungle1, { far: "jungle_ver", lod: 80, max: 800 });
      spread(Gr, "banaan", P_.banaan, { lod: 120, max: 120 });
      spread(Gr, "jstruik", P_.jstruik, { lod: 110, max: 110, cast: false });
      spread(Gr, "riet", P_.riet, { lod: 160, max: 160, cast: false });
      spread("flora", "gras2", P_.gras2, { cell: 30, lod: 46, max: 46, cast: false });
      S.lods.forEach((l) => S.scene.add(l));

      // ------------------------------------------------ the train, everything on it lives in its own space
      const tr = (S.trein = new T.Group());
      S.scene.add(tr);
      let z = 0;
      S.units = TREIN.map(([nm, len, gap], i) => {
        if (i) z -= TREIN[i - 1][1] / 2 + TREIN[i - 1][2] + len / 2;
        const g = new T.Group();
        const m = c7.model("r_trein", nm);
        g.add(m);
        m.traverse((o) => o.isMesh && (o.castShadow = o.receiveShadow = true));
        tr.add(g);
        return { n: nm, len, gap, z0: z, z, g, i };
      });
      S.loco = S.units[7];
      S.rem = put("remhendel", 1.18, 1.62, 4.86, 0, "r_trein", S.loco.g);
      put("remvoet", 1.18, 1.62, 4.86, 0, "r_trein", S.loco.g);
      S.vuur = new T.PointLight(0xff8a3a, 5, 5, 1.5);
      S.vuur.position.set(0, 2.3, 5.3);
      S.loco.g.add(S.vuur);
      S.solid = [];
      for (const [i, nm, x, y] of SPUL) {
        const u = S.units[i];
        const b = u.n === "goederen" ? 1.30 : 3.95 - 0.18 * (abs(x) + (MAAT[nm][0] || 0.3) * 0.6) ** 2;
        const m = put(nm, x, b, -y, nm === "bagage" ? 0.2 : 0, "r_trein", u.g);
        if (u.n !== "goederen") m.rotation.z = -x * 0.30;
        const [w, l, t] = MAAT[nm];
        if (w) S.solid.push({ u, x0: x - w, x1: x + w, dz: -y, l, top: b + t, low: b });
      }
      const gw = S.units[2];
      for (const e of [-1, 1]) S.solid.push({ u: gw, x0: -2, x1: 2, dz: e * 9.96, l: 0.06, top: 2.35, low: 0 });
      // the firebox in the cab
      S.solid.push({ u: S.loco, x0: -2, x1: 2, dz: 4.4, l: 0.95, top: 9, low: 0 });
      S.solid.push({ u: S.loco, x0: -2, x1: -0.8, dz: 6.3, l: 0.28, top: 9, low: 0 });
      S.folk = new c7.Folk(S, ["henk", "indier", "indier2", "indiase"], 14, { parent: tr });
      S.henk = S.folk.add({ n: "henk" });
      S.maat = new c7.Maat(S, S.henk, { gap: 2.0 });
      const IN = ["indier", "indiase", "indier2"];
      S.zit = VOLK.map(([i, sd, y], k) => {
        const u = S.units[i];
        const p = S.folk.add({ n: IN[k % 3], pose: "zit", u, x: sd * 1.12, dz: -y, y: 3.95 - 0.18 * 1.12 ** 2 - 0.80, yaw: sd > 0 ? -PI / 2 : PI / 2, sc: 1 });
        S.solid.push({ u, x0: sd > 0 ? 0.92 : -2, x1: sd > 0 ? 2 : -0.92, dz: -y, l: 0.3, top: 6, low: 3 });
        return p;
      });
      // people beside the track
      S.volk = new c7.Folk(S, IN, 40);
      for (let i = 0; i < 16; i++) S.volk.add({ n: IN[i % 3], x: 4.2 + rnd() * 3.4, y: 0.75, z: -STAT + (rnd() - 0.5) * 34, yaw: PI / 2 + (rnd() - 0.5) * 0.8, pose: i % 3 ? "zwaai" : "staan" });
      S.langs = Array.from({ length: 34 }, () => {
        const s = 480 + rnd() * 3400;
        const x = (rnd() < 0.5 ? -1 : 1) * (6.6 + rnd() * 5);
        return S.volk.add({ n: IN[(rnd() * 3) | 0], x, y: h(x, -s), z: -s, yaw: (x > 0 ? PI / 2 : -PI / 2) + (rnd() - 0.5), pose: rnd() < 0.5 ? "zwaai" : "staan", ver: tun(s) > 0 || kuil(s) > 0 });
      });
      S.koe = new c7.Herd(S, I, "koe", 40, (p, t, e, tm) => c7.gait(p, t, e, 0.4));
      for (let i = 0; i < 40; i++) {
        const s = 150 + rnd() * 4000;
        const x = (rnd() < 0.5 ? -1 : 1) * (8 + rnd() * 30);
        if (!tun(s) && !kuil(s) && vrij(x, -s, 2)) S.koe.add({ x, y: h(x, -s) - 0.03, z: -s, yaw: rnd() * 6, sc: 0.95 + rnd() * 0.2 });
      }
      const im = c7.pack("common").img.sprites;
      S.rook = new c7.Particles(S, { max: 150, img: im, grid: 4, near: 2.2 });
      S.stoom = new c7.Particles(S, { max: 160, img: im, grid: 4, near: 0.4 });
      S.vonk = new c7.Particles(S, { max: 200, img: c7.pack("z_bloed").img.spat, grid: 4, add: true, near: 0.2 });

      const me = (S.me = new c7.Avon(S, { eye: 1.6, duck: 1.25, speed: 2.9, jump: 4.7, grav: 13, heal: 4, ground: (x, zz) => this.grond(S, x, zz) }));
      S.scene.remove(me.rig);
      tr.add(me.rig);
      S.rects = [{ x0: -1.5, x1: 1.5, z0: -400, z1: 9.9 }];
      S.acts = [
        { x: 0, r: 1.5, y: 1.3, label: "Ladder op", on: () => !S.klim, do: () => ((S.klim = 0.001), (S.kx = me.x), (S.kz = me.z)), u: gw, dz: -9.4 },
        { x: 0.3, r: 1.9, y: 1.6, label: () => (S.klep < 1 ? "Stoomkraan dichtdraaien!" : "TREK AAN DE REM!"), on: () => S.cab > 1.6 && !S.stil, do: () => this.trek(S), u: S.loco, dz: 5.3 },
      ];
      S.onDead = () => L.lose((S.why || "Je bent van het dak gevallen") + ".", 1.6);
      this.reset(S);
      this.wereld(0, S, 0);
    },
    // height of the floor in the space of the train
    grond(S, x, z) {
      for (const u of S.units) {
        const d = z - u.z;
        if (abs(d) > u.len / 2 + (u.n === "loco" ? 0.4 : 0)) continue;
        if (u.n === "goederen") return abs(d) > 9.9 ? 2.3 : 1.30;
        if (u.n === "tender") return kool(x, -d);
        if (u.n === "loco") return d > 4.3 ? 1.60 : 5;
        return dak(x);
      }
      return z > S.units[0].z ? dak(x) : -1e9;
    },
    reset(S) {
      const c = S.cp || 0;
      const [i, y, X] = START[c];
      Object.assign(S, { X, v: c ? 23 : 21, los: 0, losT: c > 2 ? 99 : 0, weg: 0, klim: 0, cab: 0, klep: 0, kracht: 0, stil: 0, val: 0, donker: 0, bonk: 0, said: c ? S.said || {} : {}, log: S.log || {}, why: "", evi: 0, knal: 0, fout: 0, sprong: 0, nat: 0, remt: 0, leun: 0, stort: 0 });
      S.trein.position.y = 0;
      S.units.forEach((u) => ((u.z = u.z0), (u.g.visible = true)));
      if (c > 2) this.los(S, 99);
      const u = S.units[i];
      const z = u.z - y;
      S.me.put(0, z, 0);
      S.vast = { u, d: -y };
      S.maat.put(0, z, S.me.py, 0);
      S.rook.clear();
      S.stoom.clear();
      S.vonk.clear();
      S.trein.position.z = -S.X;
      for (let k = 0; k < 70; k++) {
        this.pluim(S, k * 0.05);
        S.rook.update(0.001);
      }
    },
    los(S) {
      for (const u of S.units) if (u.i < 4) (u.g.visible = false), (u.z = u.z0 + 500);
    },
    begin(S) {
      if (!S.cp) H.say("De remmen doen het niet!", "Henk: “Over het dak? Ik heb net curry gegeten!”", 3400, "#ffe0a8");
      else H.say("Verder!", "Bukken = C of B vasthouden", 1600, "#ffe0a8");
    },
    // steam cock and brake: every press counts
    trek(S) {
      if (S.klep < 1) {
        S.klep = min(1, S.klep + 0.125);
        for (let i = 0; i < 8; i++) this.pfff(S, 0.4);
        if (S.klep >= 1) H.say("DICHT!", "Nu de REM! Blijf op spatie drukken!", 2000, "#a8ffb0");
        return;
      }
      S.kracht = min(1, S.kracht + 0.17);
      S.shake = max(S.shake, 0.35);
      S.remt = 1;
    },
    pfff(S, k) {
      const q = S.loco.g.localToWorld(new c7.T.Vector3((R() - 0.5) * 1.6, 2.5 + R() * 0.8, 4.9));
      S.stoom.add({ x: q.x, y: q.y, z: q.z, vx: (R() - 0.5) * 2, vy: 0.6 + R(), vz: -S.v + 1 + R() * 2, drag: 0, life: 0.7 + R() * 0.5, size: 0.12, grow: 0.9, col: [0.85, 0.85, 0.85], a: 0.35 * k + 0.1, cell: (R() * 4) | 0 });
    },
    pluim(S, back = 0) {
      const z = -S.X + S.loco.z - 5.35 + back * S.v;
      const k = back / 3.4;
      S.rook.add({ x: (R() - 0.5) * 0.2 + back * 3.2, y: 4.9 + back * 1.7 - k * k, z, vx: 3.0 + R() * 0.8, vy: 2.0 + R() * 0.6, vz: -1.5, drag: 0.35, life: 3.4 - back * 0.9, size: 0.55 + back * 1.3, grow: 1.6, col: [0.28, 0.27, 0.27], a: 0.42 * (1 - k * 0.7), cell: (R() * 4) | 0 });
    },
    au(S, n, why, txt, sub) {
      const f = S.me;
      if (S.nat > 0 || f.dead) return;
      S.nat = 1.1;
      S.why = why;
      (S.log ||= {})[why] = (S.log[why] || 0) + n;
      f.hurt(n / 1.35, null);
      S.shake = 1.6;
      c7.flash(0.7, 0.05, 0.02, 0.3);
      if (!f.dead) H.say(txt, sub || "", 1300, "#ff9a7a");
    },
    update(dt, S, t) {
      const f = S.me;
      S.nat = max(0, S.nat - dt);
      // the solid things move with their wagon
      for (const b of S.solid) (b.z0 = b.u.z + b.dz - b.l), (b.z1 = b.u.z + b.dz + b.l);
      for (const a of S.acts) a.z = a.u.z + a.dz;
      // how fast: quicker when you are quick, but never slow enough to dawdle
      const uit = S.units[6].z;
      const ver = c7.clamp((S.units[0].z0 + 7.6 - f.z) / (7.6 - S.units[6].z0), 0, 1);
      if (!S.cab) {
        const moet = 60 + 3340 * ver;
        const v = 23 + c7.clamp((moet - S.X) * 0.012, -5.5, 5);
        S.v = c7.ease(S.v, v, 0.5, dt);
      }
      S.X += S.v * dt;
      const u = S.units.find((q) => abs(f.z - q.z) < q.len / 2 + 0.3);
      // over the edge: Henk grabs your collar
      if (f.py < (u && u.n === "goederen" ? 0.2 : 2.6) && this.grond(S, f.x, f.z) < -1e8) {
        S.val += dt;
        if (f.py < 1.7) {
          this.au(S, 30, "Tussen de wagons gevallen", "BIJNA GEVALLEN!", "Henk trekt je aan je kraag omhoog");
          if (!f.dead) {
            const q = S.vast;
            const hp = f.hp;
            const [sf, yw] = [f.safe, 0];
            f.put(0, q.u.z + q.d, yw);
            f.hp = hp;
            f.safe = sf;
          }
        }
      } else if (u && !f.air && f.py > 1) {
        const d = f.z - u.z;
        S.vast = { u, d: c7.clamp(d, -u.len / 2 + 1.2, u.len / 2 - 0.8) };
        S.val = 0;
      }
      // the ladder at the end of the goods wagon
      let inp = {};
      if (S.klim) {
        S.klim += dt / 1.7;
        const k = min(1, S.klim);
        const g = S.units[2];
        const n = S.units[3];
        const a = c7.smooth(0, 0.62, k);
        const b = c7.smooth(0.55, 1, k);
        f.x = f.lx = c7.lerp(S.kx, 0, c7.smooth(0, 0.2, k));
        f.z = f.lz = c7.lerp(c7.lerp(S.kz, g.z - 9.35, c7.smooth(0, 0.2, k)), n.z + 9.3, b);
        f.py = f.y = c7.lerp(1.3, 3.95, a) + 0.22 * sin(b * PI);
        f.vy = f.air = 0;
        f.vx = f.vz = 0;
        f.yaw = c7.ease(f.yaw, Math.round(f.yaw / (2 * PI)) * 2 * PI, 8, dt);
        inp = { freeze: true, oy: 0.03 * sin(k * 30) * (1 - b) };
        if (k >= 1) S.klim = 0;
      }
      // hit by something that hangs over the track
      const wz = -S.X + f.z;
      S.next = null;
      for (const e of S.ev) {
        const d = -wz - e.s; // how far you are past the middle of it
        if (d < -e.d - 95 || d > e.d + 3) continue;
        const eta = (-e.d - d) / S.v;
        const laag = f.py < 2.4;
        if (!laag && !S.next && eta < 3.4) S.next = { e, eta };
        if (d < -e.d || d > e.d || laag || S.klim) continue;
        const weg = e.side ? f.x * e.side < -0.22 : f.crouch > 0.30;
        if (!weg && f.py + 1.5 > 4.1) {
          this.au(S, e.k === "tunnel" ? 24 : 28, { viaduct: "Tegen een brug geknald", leiding: "Tegen een waterleiding geknald", tunnel: "Je hoofd gestoten in de tunnel" }[e.k] || "Tegen een seinbord geknald", "BONK!", e.side ? "Stap opzij!" : "Bukken! (C of B)");
          S.bonk = 0.4;
        }
      }
      S.bonk = max(0, S.bonk - dt);
      if (S.bonk > 0 && !f.air && this.grond(S, f.x, f.z + 0.9) > 0) inp.dz = 4.5 * S.bonk;
      // hanging out of the window of the cab: from there you see the track
      if (S.cab > 1.9 && !f.dead) {
        const k = dt * 3;
        S.leun = min(1, (S.leun || 0) + dt * 0.9);
        f.x = f.lx = c7.ease(f.x, 0.88, 3, dt);
        f.z = f.lz = c7.ease(f.z, S.loco.z + 5.75, 3, dt);
        f.yaw += Math.atan2(sin(0.05 - f.yaw), cos(0.05 - f.yaw)) * min(1, k);
        f.pitch = c7.ease(f.pitch, -0.10, 3, dt);
        Object.assign(inp, { freeze: true, ox: 0.86 * c7.smooth(0, 1, S.leun), look: 0.0001 });
      }
      if (S.nat > 0.8) f.crouch = max(f.crouch, 0.5);
      if (!S.cab && !S.klim) inp.dx = 0.25 * sin(t * 0.7);
      // swaying
      inp.roll = 0.010 * sin(t * 1.25 + 1) + 0.006 * sin(t * 2.9);
      inp.oy = (inp.oy || 0) + 0.012 * sin(t * 9.1) * (S.v / 25);
      f.update(dt, inp);
      if (f.crouch > 0.3) c7.once(S, "buk", "", "", 1);

      // the coupling in front of the fifth wagon breaks
      if (S.losT < 90 && u && u.i === 3 && f.z < u.z + 5) S.losT = S.losT || 0.001;
      if (S.losT > 0 && S.losT < 90) {
        S.losT += dt;
        if (S.losT > 0.3) c7.once(S, "los", "DE KOPPELING BREEKT!", "Rennen en springen, voor het te laat is!", 2400, "#ff9a6a");
        const over = f.z < S.units[4].z + 10;
        if (!over || f.air) S.los = min(9, 0.16 * max(0, S.losT - 0.6) + 0.010 * max(0, S.losT - 9) ** 2);
        if (R() < dt * 30 && S.losT > 0.3) {
          const p = S.trein.localToWorld(new c7.T.Vector3((R() - 0.5) * 0.6, 1.0, S.units[3].z - 10.6));
          S.vonk.add({ x: p.x, y: p.y, z: p.z, vx: (R() - 0.5) * 4, vy: 1 + R() * 2, vz: -S.v + 6 + R() * 4, grav: 9, life: 0.4, size: 0.02, st: 0.02, col: [3, 1.6, 0.6], cell: 10 });
        }
        if (!over && S.los > 3.7) {
          S.weg = 0.001;
          L.lose("De wagon is losgebroken en jij stond er nog op. Sneller over de kapotte koppeling!", 2);
        }
        if (over && !f.air) {
          S.losT = 99;
          S.weg = 0.001;
          S.cp = max(S.cp || 0, 3);
          H.say("GEHAALD!", "De wagons achter ons blijven achter", 1900, "#a8ffb0");
        }
      }
      for (const q of S.units) q.z = q.i > 3 ? q.z0 - S.los : q.z;
      if (S.weg) {
        S.weg += dt;
        for (const q of S.units) if (q.i < 4) (q.z = q.z0 + 0.9 * S.weg ** 2), (q.g.visible = q.z < 300);
      }
      // checkpoints
      if (u && !f.air && !S.klim) {
        const c = u.i === 1 ? 1 : u.i === 3 ? 2 : u.i >= 6 ? 4 : 0;
        if (c > (S.cp || 0)) S.cp = c;
        if (u.i === 2) c7.once(S, "goed", "De goederenwagon", "Spring over het stro, en dan de ladder op", 2200);
        if (u.i === 6) c7.once(S, "kolen", "De kolenwagen!", "Henk: “Mijn schone broek…”", 2000);
      }
      if (S.next) {
        const e = S.next.e;
        if (e.k === "tunnel") c7.once(S, "tun" + e.s, "TUNNEL!", "Blijf gebukt tot het einde! (C of B)", 2200, "#ff9a6a");
        else if (!e.side) c7.once(S, "laag", "LAGE BRUG!", "Bukken: houd C of B vast", 2000, "#ff9a6a");
        else c7.once(S, "bord", "EEN SEINBORD!", e.side < 0 ? "Ga naar RECHTS (D)" : "Ga naar LINKS (A)", 2000, "#ff9a6a");
      }
      this.cabine(dt, S, t, u);
      void uit;
      this.wereld(dt, S, t);
    },
    cabine(dt, S, t, u) {
      const f = S.me;
      if (!S.cab && u && u.n === "loco" && f.py < 2) {
        S.cab = 0.001;
        H.say("De locomotief!", "Henk: “Laat mij maar! Is dit de rem?”", 1500, "#ffe0a8");
      }
      if (!S.cab) return;
      S.cab += dt;
      // Henk pulls the whistle: steam everywhere, and when it clears the bridge is near
      if (S.cab > 1.1 && S.cab < 2.6) {
        for (let i = 0; i < 3; i++) this.pfff(S, 2.4);
        S.wit = c7.smooth(1.1, 1.6, S.cab) * (1 - c7.smooth(1.75, 2.6, S.cab));
        c7.once(S, "fluit", "TOEEEEEEET!", "Henk: “Oeps. Dat was de fluit.”", 1900, "#ffffff");
        if (S.cab > 1.66 && !S.sprong) {
          S.sprong = 1;
          if (S.X < END - 640) S.X = END - 640;
          S.v = 28;
        }
      } else S.wit = 0;
      if (S.cab > 2.7) c7.once(S, "brug", "DAAR IS DE KAPOTTE BRUG!", "Eerst de stoomkraan dicht, dan de rem!", 2400, "#ff9a6a");
      if (S.cab > 2.7 && R() < dt * 14 * (1 - S.klep)) this.pfff(S, 0.7);
      S.kracht *= Math.exp(-dt * 0.85);
      const a = S.klep < 1 ? -0.15 : 0.25 + 1.75 * S.kracht;
      S.v = max(0, S.v - a * dt);
      if (S.klep < 1) S.v = min(S.v, 28.5);
      if (S.kracht > 0.12)
        for (let i = 0; i < 3; i++) {
          const sd = R() < 0.5 ? -1 : 1;
          const p = S.trein.localToWorld(new c7.T.Vector3(sd * 0.95, 0.2, S.loco.z + (R() - 0.5) * 8));
          S.vonk.add({ x: p.x, y: p.y, z: p.z, vx: sd * (2 + R() * 5), vy: 0.5 + R() * 3.5, vz: -S.v * 0.4 + R() * 4, grav: 8, life: 0.5 + R() * 0.3, size: 0.03, st: 0.03, col: [4, 1.9, 0.6], cell: 10 });
        }
      const over = END - (S.X - S.loco.z + 7.4);
      S.over = over;
      if (S.v <= 0.05 && S.remt && !S.stil) {
        S.v = 0;
        S.stil = 0.001;
        f.act = null;
        S.shake = 1.4;
        S.cp = 0;
        H.say("GESTOPT!", over < 30 ? `Nog ${Math.max(1, Math.round(over))} meter! Henk: “Precies zoals ik het bedoelde.”` : "Henk: “Zie je wel? Niks aan de hand!”", 5000, "#a8ffb0");
        L.win(5);
      }
      if (over < 0.5 && !S.stil) {
        S.stort = 0.001;
        f.act = null;
        S.cp = 4;
        S.why = "De trein is van de brug gereden";
        L.lose("De trein is van de brug gereden. Druk sneller op spatie bij de rem!", 2.4);
      }
    },
    after(dt, S) {
      const t = S.t;
      const f = S.me;
      if (S.stil) (S.stil += dt), this.wereld(dt, S, t);
      else if (S.stort) {
        S.stort += dt;
        S.v = 14;
        S.X += S.v * dt * 0.7;
        const k = S.stort;
        // the nose tips over the edge of the bridge
        const a = min(0.75, 0.16 * k * k);
        const zl = S.X - END;
        S.trein.rotation.x = -a;
        S.trein.position.set(0, -zl * sin(a) - 0.9 * k * k, -END - zl * cos(a));
        this.wereld(dt, S, t);
      } else {
        S.X += S.v * dt;
        if (S.weg) for (const q of S.units) if (q.i > 3) q.z -= 2.2 * dt * (1 + S.weg);
        this.wereld(dt, S, t);
      }
      f.dead ? f.update(dt, {}) : f.apply(dt, { roll: 0, ox: S.cab ? 0.86 * c7.smooth(0, 1, S.leun || 0) : 0 });
    },
    idle(t, S, dt) {
      S.X += S.v * dt * 0.0;
      this.wereld(dt, S, t);
    },
    wereld(dt, S, t) {
      const T = c7.T;
      const f = S.me;
      const tr = S.trein;
      if (!S.stort) (tr.position.set(0, 0, -S.X), (tr.rotation.x = 0));
      S.units.forEach((u) => {
        const k = min(1, S.v / 20);
        u.g.position.set(0.02 * k * sin(t * 1.7 + u.i * 1.3), 0.012 * k * sin(t * 9 + u.i * 2), u.z);
        u.g.rotation.z = 0.007 * k * sin(t * 1.25 + u.i * 0.9);
      });
      for (const p of S.zit) (p.z = p.u.z + p.dz), (p.on = p.u.g.visible);
      if (dt && !S.ended) {
        const jy = f.air ? 1.6 : S.cab ? 1.15 : 2.0;
        S.maat.update(dt, f, { gap: S.klim ? 2.6 : jy, max: 4.6 });
        const o = S.next;
        // Henk ducks as well
        if (o && !o.e.side && o.eta < 0.7 && S.henk.y > 3) S.henk.y = c7.ease(S.henk.y, S.maat.l[0].y - 0.75, 9, dt);
        else if (S.henk.pose === "staan") S.henk.y = c7.ease(S.henk.y, S.maat.l[0].y, 7, dt);
        if (S.cab > 1) Object.assign(S.henk, { arm: S.cab < 2.6 ? 2.6 : 0.8, armZ: 0 });
        else S.henk.arm = undefined;
      } else if (S.stil) Object.assign(S.henk, { pose: "hoera", arm: undefined });
      S.henk.on = Math.hypot(S.henk.x - f.x, S.henk.z - f.z) > 0.75;
      S.rem.rotation.x = c7.ease(S.rem.rotation.x, -0.55 + 1.2 * (S.stil ? 1 : S.kracht), 12, dt || 0.02);
      const c = S.cam.getWorldPosition(new T.Vector3());
      if (dt) {
        S.pt = (S.pt || 0) + dt * (S.klep >= 1 ? 6 : 19);
        while (S.pt > 1) (S.pt -= 1), this.pluim(S);
      }
      // dark in the tunnel
      let d = 0;
      for (const [a, n] of TUN) d = max(d, min(c7.smooth(a - 3, a + 9, -c.z), 1 - c7.smooth(a + n * 24 - 14, a + n * 24 + 2, -c.z)));
      S.donker = d;
      S.scene.environmentIntensity = 1.0 - 0.86 * d;
      S.wt.offset.x = t * 0.02;
      c7.follow(S, new T.Vector3(c.x, 3, c.z - 14));
      for (const p of S.volk.all) p.vis = abs(p.z - c.z) < 170;
      for (const p of S.volk.all) p.on = p.vis && !(p.ver);
      for (const p of S.koe.all) p.on = abs(p.z - c.z) < 220;
      S.rook.update(dt);
      S.stoom.update(dt);
      S.vonk.update(dt);
      S.folk.draw(t);
      S.volk.draw(t);
      S.koe.draw(t);
      S.lods.forEach((l) => l.lod(c));
      c7.post.u.rush.value = S.cab ? 0 : 0.05;
    },
    over(ctx, S) {
      const W = G.W;
      const f = S.me;
      if (S.wit > 0) {
        ctx.fillStyle = `rgba(238,238,236,${S.wit})`;
        ctx.fillRect(0, 0, W, G.H);
      }
      if (S.ended) return;
      if (S.cab > 2.7) {
        const o = max(0, S.over || 0);
        H.bar(ctx, W / 2 - 110, 30, 220, `KAPOTTE BRUG  ${Math.round(o)} m   ·   ${Math.round(S.v * 3.6)} km/u`, o / 600, o < 200 ? "#ff6a55" : "#ffd98a", o < 120);
        H.bar(ctx, W / 2 - 80, 62, 160, S.klep < 1 ? "STOOMKRAAN" : "REMKRACHT", S.klep < 1 ? S.klep : S.kracht, S.klep < 1 ? "#9fd8ff" : "#7ad08a");
        return;
      }
      H.bar(ctx, W / 2 - 90, 30, 180, `KAPOTTE BRUG  ${((END - S.X) / 1000).toFixed(1).replace(".", ",")} km`, c7.clamp((END - S.X) / END, 0, 1), END - S.X < 900 ? "#ff6a55" : "#ffd98a");
      const o = S.next;
      if (o && o.eta < 3.0) {
        const e = o.e;
        const ok = e.side ? f.x * e.side < -0.22 : f.crouch > 0.3;
        const s = e.side ? (e.side < 0 ? "NAAR RECHTS  →" : "←  NAAR LINKS") : e.k === "tunnel" ? "TUNNEL: BLIJF GEBUKT" : "BUKKEN  (C of B)";
        const y = G.H * 0.42;
        const col = ok ? "#9dffa8" : "#ff8a5a";
        H.panel(ctx, W / 2 - 112, y - 20, 224, 38, 0.6);
        H.text(ctx, s, W / 2, y, 15, col, "center", 800);
        ctx.fillStyle = col;
        ctx.fillRect(W / 2 - 100, y + 8, 200 * c7.clamp(o.eta / 3, 0, 1), 4);
      }
    },
    status: (S) => (S.stil ? "Gestopt!" : S.cab ? "In de locomotief" : `Wagon ${1 + max(0, S.units.findIndex((u) => abs(S.me.z - u.z) < u.len / 2 + 0.8))} van 8`),
  }));
})();
