// Chapter 9, level 8 (78 years): lost in the Amazon. A machete, a jaguar, a home-made raft, rapids and a waterfall.
(() => {
  const c7 = G.c7;
  const H = c7.hud;
  const R = Math.random;
  const { sin, cos, PI, abs, min, max, hypot, atan2 } = Math;
  const sm = (a, b, x) => c7.smooth(a, b, x);
  const ZF = -560; // the edge of the waterfall
  const DIEP = -62;
  const PAD = 1.75; // half the width of the trail
  const PLEK = [-13, -147, -117]; // clearing: x0, z0, z1
  const GORD = [-13, -34, -61, -90, -111];
  const ZAND = [[-44, -0.75, 1.28], [-50.5, 0.75, 1.28]];
  const JAG = -76;
  const BOMEN = [[-9.5, -124.5], [-10.2, -133], [-6.4, -141.5], [0.6, -122.6], [-3.6, -130.4]];
  const TOUW = [[-11.2, -128.6], [-1.4, -143.2]];
  const VLOT = -136;
  const n1 = (x, z) => 0.5 * sin(x * 0.31 + 1.3 * sin(z * 0.23)) + 0.3 * sin(z * 0.47 + x * 0.19) + 0.2 * sin(x * 0.9 + z * 0.7);
  const px = (z) => 5.5 * sin(z / 21) * sm(-2, -26, z) * sm(-122, -100, z) + 2.2 * sin(z / 8.5) * sm(-4, -20, z) * sm(-118, -104, z);
  const rx = (z) => 16 + 26 * sm(-112, -64, z) + sm(-165, -215, z) * sm(ZF - 10, ZF + 60, z) * (15 * sin((z + 165) / 41) + 7 * sin((z + 165) / 23 + 1)) + 14 * sm(ZF + 60, ZF, z);
  const wd = (z) => 8.2 + 1.5 * sin(z / 31) * sm(-150, -200, z) + 1.6 * sm(ZF + 50, ZF + 10, z);
  const rapz = (z) => c7.clamp((0.15 + 0.85 * sm(-0.35, 0.55, sin((z + 190) / 30))) * sm(-178, -225, z), 0, 1) * (1 - 0.6 * sm(ZF + 60, ZF + 25, z)) + 0.04;
  // height of the water, added up once
  const YR = [0];
  for (let z = -1; z >= ZF - 40; z--) YR.push(YR[-z - 1] - (0.003 + 0.030 * rapz(z)));
  const ry = (z) => {
    const q = c7.clamp(-z, 0, YR.length - 1.01);
    const i = q | 0;
    return YR[i] + (YR[i + 1] - YR[i]) * (q - i);
  };
  const vlak = (x, z) => sm(4, -1.5, Math.max(PLEK[0] - x, PLEK[1] - z, z - PLEK[2])); // in or near the clearing
  const land = (x, z) => {
    if (z < ZF - 7) {
      const d = hypot((x - rx(ZF)) / 46, (z - ZF + 34) / 34);
      return DIEP + 1.5 * n1(x / 2, z / 2) + 4 * sm(0.9, 1.6, d) + 40 * sm(120, 420, abs(x - rx(ZF) - 0.18 * (z - ZF))) - 4.5 * sm(1.05, 0.8, d) - 4 * sm(26, 14, abs(x - rx(ZF) - 14 * sin((z - ZF) / 90))) * sm(ZF - 40, ZF - 70, z);
    }
    const d = abs(x - rx(z)) - wd(z);
    const y0 = ry(z);
    let y = y0 + 0.75 + 0.35 * n1(x, z) + sm(9, 70, d) * (9 + 5 * n1(x / 5, z / 5)) + 1.4 * sm(3, 9, d) * (0.5 + 0.5 * n1(x / 3, z / 3));
    const p = max(z > -121 ? sm(6.5, 1.9, abs(x - px(z))) * sm(9, 5, z - 3) : 0, vlak(x, z));
    if (p > 0) {
      let q = 0.85 + 0.25 * sin(z / 7);
      if (vlak(x, z) > 0.5) q = c7.lerp(q, 0.8 + 0.06 * n1(x, z), sm(-115, -122, z));
      y = c7.lerp(y, q, p);
    }
    y = c7.lerp(y0 - 1.7, y, sm(-2.4, 1.2, d));
    return z < ZF - 0.5 ? c7.lerp(y, DIEP - 1, sm(ZF - 0.5, ZF - 7, z + 0.8 * n1(x * 2, 4))) : y;
  };

  // a snake: a tube along points, made anew every frame
  class Slang {
    constructor(S, r = 0.055, col = [0.05, 0.2, 0.03]) {
      const T = c7.T;
      const N = (this.N = 34);
      const M = (this.M = 9);
      this.r = r;
      const g = (this.g = S.track(new T.BufferGeometry()));
      g.setAttribute("position", new T.BufferAttribute(new Float32Array(N * M * 3), 3));
      g.setAttribute("normal", new T.BufferAttribute(new Float32Array(N * M * 3), 3));
      const c = new Float32Array(N * M * 3);
      const ix = [];
      for (let i = 0; i < N; i++)
        for (let j = 0; j < M; j++) {
          const u = j / (M - 1);
          const buik = sm(0.25, 0.1, abs(u - 0.5));
          const vl = (i % 4 === 0 ? 0.9 : 0.0) * sm(0.36, 0.42, abs(u - 0.5));
          for (let k = 0; k < 3; k++) c[(i * M + j) * 3 + k] = c7.lerp(c7.lerp(col[k], [0.75, 0.72, 0.42][k], vl), [0.55, 0.5, 0.18][k], buik);
          if (i < N - 1 && j < M - 1) ix.push(i * M + j, i * M + j + 1, (i + 1) * M + j, i * M + j + 1, (i + 1) * M + j + 1, (i + 1) * M + j);
        }
      g.setAttribute("color", new T.BufferAttribute(c, 3));
      g.setIndex(ix);
      this.m = new T.Mesh(g, S.track(new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.4, side: T.DoubleSide })));
      this.m.frustumCulled = false;
      this.m.castShadow = true;
      this.kop = c7.model("r_brazilie", "slangkop");
      this.kop.scale.setScalar(r * 19);
      this.kop.traverse((o) => o.isMesh && (o.castShadow = true));
      this.kaak = this.kop.getObjectByName("slangkop_p_kaak");
      S.scene.add(this.m, this.kop);
      this.cv = new T.CatmullRomCurve3([]);
    }
    // points from the tail to the neck; d: where the head looks; open: the mouth
    draw(pts, d, open = 0) {
      const { N, M, cv, g } = this;
      const T = c7.T;
      cv.points = pts;
      const P = g.attributes.position;
      const Q = g.attributes.normal;
      const p = new T.Vector3();
      const t = new T.Vector3();
      const a = new T.Vector3();
      const b = new T.Vector3();
      for (let i = 0; i < N; i++) {
        const u = i / (N - 1);
        cv.getPoint(u, p);
        cv.getTangent(u, t);
        a.set(0, 1, 0).addScaledVector(t, -t.y);
        if (a.lengthSq() < 0.02) a.set(d.x, 0, d.z).addScaledVector(t, -(d.x * t.x + d.z * t.z));
        a.normalize();
        b.crossVectors(t, a);
        const r = this.r * min(1, 0.12 + u * 3) * (1 + 0.22 * sin(u * PI)) * (1 - 0.18 * sm(0.93, 1, u));
        for (let j = 0; j < M; j++) {
          const w = (j / (M - 1)) * 2 * PI;
          const x = a.x * cos(w) + b.x * sin(w);
          const y = a.y * cos(w) + b.y * sin(w);
          const z = a.z * cos(w) + b.z * sin(w);
          P.setXYZ(i * M + j, p.x + x * r, p.y + y * r, p.z + z * r);
          Q.setXYZ(i * M + j, x, y, z);
        }
      }
      P.needsUpdate = Q.needsUpdate = true;
      this.kop.position.copy(p);
      this.kop.rotation.set(atan2(d.y, hypot(d.x, d.z)), atan2(-d.x, -d.z), 0, "YXZ");
      if (this.kaak) this.kaak.rotation.x = -open;
    }
    show(v) {
      this.m.visible = this.kop.visible = v;
    }
  }

  const L = (G.c9level8 = c7.walkLevel({
    title: "Level 8: Verdwaald in de Amazone (78 jaar)",
    intro: `<b>Brazilië.</b> Jullie gids zag een spin, gilde en rende weg. Met de kaart. En met de lunch.<br>
      Hak je een weg door de jungle, bouw een <b>vlot</b> en zak de rivier af.<br>
      <b>↑ ↓</b> lopen · <b>← →</b> draaien · <b>Shift</b> = rennen · <b>spatie</b> = <b>hakken</b> of springen · <b>C of B</b> = bukken.`,
    next: "c9level9",
    needs: { tex: ["forest", "dirt", "rock", "water", "sand", "gravel", "wood", "bark", "fabric", "z_stoppel"], packs: ["r_brazilie", "r_australie", "r_groen", "flora", "r_mens_a", "z_wapens", "z_bloed"], sky: "canyon" },
    fov: 72,
    near: 0.04,
    far: 5000,

    build(S) {
      const T = c7.T;
      c7.light(S, { sky: "canyon", horizon: true, haze: 9, rot: 2.5, density: 0.0062, sunI: 3.9, envI: 0.95, expo: 1.08, shadowSize: 30, ground: [0.08, 0.13, 0.05], fog: [0.44, 0.56, 0.47] });
      S.tint = [0.96, 1.04, 0.93];
      const rnd = c7.rng(78);
      const B = "r_brazilie";
      const Gr = "r_groen";
      S.h = land;
      S.px = px;
      const put = (name, x, y, z, yaw = 0, pack = B, s = 1) => {
        const m = c7.model(pack, name);
        m.position.set(x, y, z);
        m.rotation.y = yaw;
        m.scale.setScalar(s);
        m.traverse((o) => o.isMesh && (o.castShadow = o.receiveShadow = true));
        S.scene.add(m);
        return m;
      };
      const mat = c7.terrainMat({ layers: [{ tex: "forest", uv: 0.4, far: 0.15, tint: [0.85, 1.0, 0.7] }, { tex: "dirt", uv: 0.45, far: 0.17, tint: [0.85, 0.62, 0.42] }, { tex: "gravel", uv: 0.5, far: 0.2, tint: [0.62, 0.55, 0.42] }, { tex: "rock", uv: 0.22, far: 0.25, side: true, tint: [0.62, 0.70, 0.52] }], sv: false, bump: 1.2 });
      const w = (x, z, Q, ny) => {
        const d = abs(x - rx(z)) - wd(z);
        Q[3] = sm(0.8, 0.62, ny);
        const r = 1 - Q[3];
        Q[2] = z < ZF - 8 ? 0 : r * sm(1.6, 0.2, d + 0.5 * n1(x * 2, z * 2));
        const pad = z > -121 && z < 8 ? sm(1.9, 0.7, abs(x - px(z)) + 0.5 * n1(x * 3, z * 3)) : 0;
        Q[1] = (r - Q[2]) * max(pad, vlak(x, z) * c7.clamp(0.55 + 0.8 * n1(x, z), 0.15, 1));
        Q[0] = max(0, r - Q[1] - Q[2]);
      };
      const inn = (x, z) => x > -38 && x < 76 && z > ZF - 14 && z < 10;
      c7.ground(S, { x0: -40, z0: ZF - 16, x1: 78, z1: 12, step: 1.5, block: 46, mat, h: land, w });
      c7.ground(S, { x0: -440, z0: -1000, x1: 460, z1: 220, step: 10, block: 90, mat, h: (x, z) => (inn(x, z) ? -70 : land(x, z) - 0.2), w });
      c7.ground(S, { x0: -4000, z0: -4600, x1: 4000, z1: 1200, step: 130, block: 40, mat, h: (x, z) => (abs(x) < 430 && z > -990 && z < 210 ? -140 : (z > -700 ? 6 : DIEP) + 16 * n1(x / 90, z / 90) + 190 * sm(1900, 3900, hypot(x, z + 560)) * (0.6 + 0.4 * n1(x / 160, z / 160)) - (z > -700 ? 0 : 6)), w: (x, z, Q) => (Q[0] = 1) });

      // ------------------------------------------------ river, waterfall and the pool below
      const step = 2;
      const p = [];
      const wds = [];
      const rap = [];
      let z = -58;
      while (z > ZF) {
        p.push(rx(z), ry(z), z);
        wds.push(wd(z));
        rap.push(rapz(z));
        z -= step / hypot(1, (rx(z - 0.5) - rx(z + 0.5)));
      }
      const path = (S.path = new c7.Path({ step, p, w: wds }));
      S.zs = (q) => { // distance along the river for a z
        let a = 0;
        let b = path.n - 1;
        while (b - a > 1) {
          const m = (a + b) >> 1;
          if (p[m * 3 + 2] > q) a = m;
          else b = m;
        }
        return a * step;
      };
      S.s0 = S.zs(VLOT);
      S.sE = path.len;
      S.rocks = [];
      const Q = {};
      const K1 = [];
      const K2 = [];
      let baan = 0;
      S.tak = [S.zs(-262), S.zs(-352), S.zs(-448)];
      for (let s = S.zs(-196); s < S.sE - 42; s += 10 + rnd() * 5) {
        const ww = path.width(s) - 1.4;
        baan = c7.clamp(baan + (rnd() - 0.5) * 9, -ww * 0.62, ww * 0.62);
        if (S.tak.some((q) => abs(q - s) < 9)) continue;
        for (let i = 0; i < 2; i++) {
          const d = (rnd() * 2 - 1) * ww;
          if (abs(d - baan) < 3.1) continue;
          const r = 0.7 + rnd() * 0.7;
          S.rocks.push({ s, d, r });
          path.at(s, d, Q);
          (rnd() < 0.5 ? K1 : K2).push(c7.mtx(Q.x, Q.y - 0.1, Q.z, rnd() * 6, r * 0.95));
        }
      }
      for (let i = 0; i < 90; i++) { // along the banks
        const s = 60 + rnd() * (S.sE - 60);
        const e = rnd() < 0.5 ? -1 : 1;
        path.at(s, e * (path.width(s) + 0.4 + rnd() * 1.4), Q);
        (rnd() < 0.5 ? K1 : K2).push(c7.mtx(Q.x, Q.y, Q.z, rnd() * 6, 0.5 + rnd() * 0.9));
      }
      S.lods = [];
      S.lods.push(c7.scatter({ near: c7.model(B, "mosrots1"), items: K1, cell: 60, lod: 190 }), c7.scatter({ near: c7.model(B, "mosrots2"), items: K2, cell: 60, lod: 190 }));
      S.water = c7.river(S, path, rap);
      S.water.mesh.children[0].material.hooks || 0;
      c7.hook(S.water.mesh.children[0].material, "bruin", (sh) => (sh.fragmentShader = sh.fragmentShader.replace("vec3(0.010, 0.050, 0.045), vec3(0.030, 0.105, 0.085)", "vec3(0.060, 0.046, 0.016), vec3(0.120, 0.092, 0.040)")));
      this.val(S);

      // ------------------------------------------------ jungle
      const P = {};
      const M = (k) => (P[k] ||= []);
      const vrij = (x, z_, m) => (z_ > -122 && z_ < 9 && abs(x - px(z_)) < PAD + m) || vlak(x, z_) > 0.6 - m * 0.2 || (z_ > ZF && abs(x - rx(z_)) < wd(z_) + min(m, 2.2)) || (z_ < ZF + 40 && z_ > ZF && x < rx(z_) - wd(z_) && x > rx(z_) - wd(z_) - 34);
      const zet = (k, n, m, f, s0, s1, dy = -0.08) => {
        for (let i = 0; i < n; i++) {
          const [x, z_] = f();
          if (vrij(x, z_, m)) continue;
          M(k).push(c7.mtx(x, land(x, z_) + dy, z_, rnd() * 6.3, s0 + rnd() * (s1 - s0)));
        }
      };
      const sp1 = () => (rnd() < 0.5 ? -1 : 1);
      const bij = (a, b) => () => { // next to the trail
        const q = 8 - rnd() * 134;
        return [px(q) + sp1() * (a + rnd() ** 1.6 * b), q];
      };
      const open = (a, b) => () => { // around the clearing
        const an = rnd() * 6.3;
        const k = a + rnd() * b;
        return [-3 + cos(an) * (12 + k), -132 + sin(an) * (16 + k)];
      };
      const oever = (a, b) => () => {
        const q = -112 - rnd() * (-112 - ZF);
        return [rx(q) + sp1() * (wd(q) + a + rnd() ** 1.5 * b), q];
      };
      for (const [k, n] of [["jungle1", 120], ["jungle2", 100]]) zet(k, n, 2.6, bij(4, 30), 0.75, 1.25), zet(k, 26, 2, open(2, 22), 0.8, 1.2), zet(k, n * 2.6, 3, oever(3, 34), 0.75, 1.3);
      for (const k of ["palm1", "palm2"]) zet(k, 40, 1.2, bij(3, 14), 0.55, 1), zet(k, 16, 1, open(0.5, 12), 0.6, 1), zet(k, 110, 1.3, oever(1.4, 14), 0.6, 1.1);
      zet("banaan", 230, 0.7, bij(2.7, 9), 0.6, 1.25), zet("banaan", 60, 0.7, open(0, 10), 0.7, 1.2), zet("banaan", 330, 0.9, oever(1, 12), 0.6, 1.2);
      zet("jstruik", 330, 0.6, bij(2.6, 13), 0.35, 0.8), zet("jstruik", 90, 0.7, open(0, 12), 0.4, 0.9), zet("jstruik", 620, 0.8, oever(1.2, 14), 0.5, 1.1);
      zet("varen", 900, 0.15, bij(1.9, 7), 0.7, 1.5), zet("varen", 160, 0.4, open(-1, 9), 0.7, 1.4), zet("varen", 700, 0.3, oever(0.4, 9), 0.7, 1.6);
      zet("varen2", 520, 0.2, bij(2.0, 8), 0.7, 1.4), zet("varen2", 90, 0.4, open(-1, 9), 0.7, 1.4), zet("varen2", 420, 0.3, oever(0.4, 9), 0.7, 1.5);
      zet("riet", 700, 0.1, oever(-0.2, 1.6), 0.6, 1.2);
      for (let i = 0; i < 420; i++) {
        const q = ZF + 1 + rnd() * 40;
        const x = rx(q) - wd(q) - 0.6 - rnd() * 34;
        const hx = rx(ZF + 21) - wd(ZF + 21) - 13;
        if (hypot((x - hx) / 7.5, (q - ZF - 21) / 9) < 1 || (x > hx - 2 && q < ZF + 27 && (i % 4 === 2 || rnd() < 0.6))) continue;
        M(["varen", "varen2", "jstruik", "varen"][i % 4]).push(c7.mtx(x, land(x, q) - 0.08, q, rnd() * 6, 0.5 + rnd() * 0.6));
      }
      const verz = [];
      for (let i = 0; i < 1500; i++) {
        const x = 30 + (rnd() - 0.5) * 760;
        const q = i < 760 ? ZF - 60 - rnd() * 370 : 60 - rnd() * 620;
        const dd = q < ZF ? hypot((x - rx(ZF)) / 60, (q - ZF + 34) / 46) : abs(x - rx(q)) / 46;
        if (dd < 1 || (q > -170 && x < 44 && x > -44) || (q < ZF && abs(x - rx(ZF) - 14 * sin((q - ZF) / 90)) < 18)) continue;
        verz.push(c7.mtx(x, land(x, q) - 0.5, q, rnd() * 6, 0.8 + rnd() * 0.6));
      }
      const sp = (k, o) => P[k]?.length && S.lods.push(c7.scatter({ near: c7.model(Gr, k), far: o.far ? c7.model(Gr, o.far) : null, items: P[k], cell: o.cell || 34, lod: o.lod, max: o.max || o.lod, cast: o.cast }));
      sp("jungle1", { far: "jungle_ver", lod: 52, max: 330 });
      sp("jungle2", { far: "jungle_ver", lod: 52, max: 330 });
      sp("palm1", { far: "palm_ver", lod: 46, max: 200 });
      sp("palm2", { far: "palm_ver", lod: 46, max: 200 });
      sp("banaan", { lod: 60, cell: 26 });
      sp("jstruik", { lod: 70, cell: 26, cast: false });
      sp("varen", { lod: 36, cell: 18, cast: false });
      sp("varen2", { lod: 36, cell: 18, cast: false });
      sp("riet", { lod: 60, cell: 40, cast: false });
      S.lods.push(c7.scatter({ near: c7.model(Gr, "jungle_ver"), items: verz, cell: 150, lod: 1400, cast: false }));
      S.lods.forEach((l) => S.scene.add(l));
      this.stralen(S, rnd);

      // ------------------------------------------------ along the trail
      S.solid = [];
      S.acts = [];
      S.gord = GORD.map((q, i) => {
        const x = px(q);
        const m = put(i % 2 ? "gordijn2" : "gordijn1", x, land(x, q) - 0.1, q, 0);
        const b = { x0: x - 3, x1: x + 3, z0: q - 0.12, z1: q + 0.12, top: 9, low: -9 };
        S.solid.push(b);
        const e = { m, b, x, z: q, y: m.position.y };
        S.acts.push({ x, z: q, r: 2.3, label: "HAK DE LIANEN DOOR", on: () => e.hp > 0, do: () => this.hak(S, e) });
        return e;
      });
      S.poel = ZAND.map(([q, o, r]) => {
        const x = px(q) + o;
        const y = land(x, q) + 0.035;
        const m = new T.Mesh(S.track(new T.CircleGeometry(r * 1.12, 30).rotateX(-PI / 2)), S.track(new T.MeshStandardMaterial({ color: 0x5a4426, roughness: 0.22 })));
        m.position.set(x, y, q);
        m.receiveShadow = true;
        S.scene.add(m);
        return { x, z: q, r, y };
      });
      S.acts.push({ x: 0, z: 0, r: 3, label: "TIK! TIK! TIK!", on: () => S.zand > 0, do: () => this.tik(S) });
      S.actZ = S.acts[S.acts.length - 1];
      // snakes hang from a branch and wait
      S.sl = [[-23.5, 1], [-84, -1]].map(([q, e], i) => {
        const x = px(q);
        const y = land(x, q);
        const tk = c7.model(B, "boombrug");
        tk.position.set(x, y + 3.5, q - 0.1);
        tk.scale.set(0.42, 0.36, 0.36);
        tk.rotation.y = 0.12 * e;
        tk.traverse((o) => o.isMesh && (o.castShadow = o.receiveShadow = true));
        S.scene.add(tk);
        const s = { x, z: q, y, e, l: new Slang(S, 0.082, i ? [0.16, 0.09, 0.03] : [0.05, 0.2, 0.03]), a: null };
        s.a = { x, z: q, r: 3.4, label: "SLANG! SLA HEM WEG!", on: () => s.st > 0.25 && s.st < 1.5 && !s.raak, do: () => this.slaSlang(S, s) };
        S.acts.push(s.a);
        return s;
      });
      // the jaguar
      S.jg = new c7.Herd(S, B, "jaguar", 1, (p_, part, e, t) => {
        if (part === "staart") e.set(0.1, 0.35 * sin(t * 2.4), 0);
        else c7.gait(p_, part, e, 0.62);
      });
      S.jag = S.jg.add({ x: 0, z: JAG, on: false });
      S.jagB = { x: 0, z: 0, r: 0.7, top: 2, low: -2, on: false };
      S.solid.push(S.jagB);
      S.acts.push({ x: 0, z: 0, r: 4.6, label: "KSST! JAAG HEM WEG!", on: () => S.jag.st === "ren" && S.fase === 2, do: () => this.ksst(S) });
      S.actJ = S.acts[S.acts.length - 1];
      // monkeys on a branch
      S.aap = new c7.Herd(S, B, "aap", 5, (p_, part, e) => (e.x = 1.5 * (p_.gooi || 0) - 0.4 * (p_.gooi ? 1 : 0)));
      S.apen = [];
      for (const [q, xs] of [[-98.5, [-1.6, 1.3]], [-106, [-0.4, 2.2]]]) {
        const x = px(q);
        const y = land(x, q);
        const tk = c7.model(B, "boombrug");
        tk.position.set(x, y + 4.9, q);
        tk.scale.set(0.6, 0.5, 0.5);
        tk.traverse((o) => o.isMesh && (o.castShadow = o.receiveShadow = true));
        S.scene.add(tk);
        for (const d of xs) S.apen.push(S.aap.add({ x: x + d, y: y + 4.9 + 0.13 + 0.17 * cos(d * 0.35), z: q, yaw: PI, sc: 1.25 }));
      }
      S.vr = [0, 1, 2, 3].map(() => {
        const m = put("papaja", 0, -90, 0, 0, B, 1.3);
        const k = new T.Mesh(S.track(new T.RingGeometry(0.34, 0.46, 26).rotateX(-PI / 2)), S.track(new T.MeshBasicMaterial({ color: 0xffa040, transparent: true, opacity: 0.8, depthWrite: false })));
        k.visible = false;
        S.scene.add(k);
        return { m, k, t: 0 };
      });

      // ------------------------------------------------ the clearing
      S.bom = BOMEN.map(([x, q], i) => {
        const y = land(x, q);
        put("stronk", x, y, q);
        const m = put("balsa", x, y, q, i);
        const b = { x, z: q, r: 0.3, top: 9, low: -9 };
        S.solid.push(b);
        const e = { x, z: q, y, m, b };
        S.acts.push({ x, z: q, r: 2.1, label: () => `HAK DE BOOM OM (${e.hp}x)`, on: () => S.fase === 2 && e.hp > 0, do: () => this.hakBoom(S, e) });
        return e;
      });
      S.touw = TOUW.map(([x, q]) => {
        const y = land(x, q);
        const m = put("liaanlus", x, y + 6.4, q);
        put("jungle1", x + (x < -5 ? -1.6 : 0.4), y - 0.2, q + (x < -5 ? 0 : -1.9), 1, Gr, 0.85);
        S.solid.push({ x: x + (x < -5 ? -1.6 : 0.4), z: q + (x < -5 ? 0 : -1.9), r: 0.8, top: 9, low: -9 });
        const e = { x, z: q, y, m };
        S.acts.push({ x, z: q, r: 2.0, label: "HAK HET TOUW LOS", on: () => S.fase === 2 && e.hp > 0, do: () => this.hakTouw(S, e) });
        return e;
      });
      S.vlot = new T.Group();
      S.scene.add(S.vlot);
      S.balk = [0, 1, 2, 3, 4].map((i) => {
        const m = c7.model(B, "vlotbalk");
        m.position.x = [0, -0.38, 0.38, -0.76, 0.76][i];
        m.rotation.z = i;
        S.vlot.add(m);
        return m;
      });
      S.knoop = c7.model(B, "vlottouw");
      S.vlot.add(S.knoop);
      S.vlot.scale.set(1.35, 1.1, 1.25);
      S.vlot.traverse((o) => o.isMesh && (o.castShadow = o.receiveShadow = true));
      S.acts.push({ x: rx(VLOT) - wd(VLOT) - 1.9, z: VLOT, r: 3.2, label: "HET WATER OP!", on: () => S.fase === 2 && S.klaarB, do: () => this.teWater(S) });

      // ------------------------------------------------ on the river
      S.takB = S.tak.map((s, i) => {
        path.at(s, 0, Q);
        const m = c7.model(B, "boombrug");
        m.position.set(Q.x, Q.y + 2.62, Q.z);
        m.rotation.y = Q.yaw + (i - 1) * 0.12;
        m.traverse((o) => o.isMesh && (o.castShadow = o.receiveShadow = true));
        S.scene.add(m);
        return { s, ok: 0 };
      });
      S.kr = new c7.Herd(S, "r_australie", "krok", 6, (p_, part, e, t) => {
        if (part === "kaak") e.x = -(p_.bek || 0);
        else if (part === "staart") e.y = 0.4 * sin(t * 5 + p_.ph);
        else e.x = -0.9;
      });
      S.kai = [0, 1].map(() => S.kr.add({ on: false, st: 0, sc: 0.72 }));
      S.actK = [0, 1].map((i) => {
        const a = { x: 0, z: 0, r: 6.2, label: "KAAIMAN! SLA!", on: () => S.fase === 3 && S.kai[i].st > 0.25 && S.kai[i].st < 1.75 && !S.kai[i].raak, do: () => this.slaKai(S, S.kai[i]) };
        S.acts.push(a);
        return a;
      });
      // the last trunk, with three vines
      const sB = S.sE - 5.5;
      path.at(sB, 0, Q);
      S.eind = { s: sB, x: Q.x, y: Q.y, z: Q.z, yaw: Q.yaw };
      const bt = c7.model(B, "boombrug");
      bt.position.set(Q.x, Q.y + 8.6, Q.z);
      bt.rotation.y = Q.yaw;
      bt.scale.set(1.15, 1.2, 1.2);
      bt.traverse((o) => o.isMesh && (o.castShadow = o.receiveShadow = true));
      S.scene.add(bt);
      S.lus = [-4.2, 0, 4.2].map((d) => {
        path.at(sB, d, Q);
        const m = put("liaanlus", Q.x, S.eind.y + 8.3, Q.z, 0, B, 1.12);
        return { d, m, x: Q.x, z: Q.z };
      });
      S.actL = { x: 0, z: 0, r: 99, label: "PAK DE LIAAN!", on: () => S.fase === 3 && S.pak, do: () => this.pakLiaan(S) };
      S.acts.push(S.actL);
      // the hotel, a few steps from the edge
      const hz = ZF + 21;
      const hx = rx(hz) - wd(hz) - 13;
      S.hot = { x: hx, z: hz, y: land(hx, hz) };
      put("hotel", hx, S.hot.y - 0.3, hz, PI / 2 - 0.25);
      put("hotelbord", hx + 7.5, land(hx + 7.5, hz + 8) - 0.1, hz + 8, PI / 2 - 0.5);
      for (const [a, b, c] of [[-4, -10, 1], [3, 12, 0.9], [-9, 4, 1.1], [6, -9, 0.7]]) put("palm1", hx + a, land(hx + a, hz + b) - 0.1, hz + b, a, Gr, c);

      // ------------------------------------------------ birds, people, you
      S.ara = new c7.Birds(S, B, "ara", "ara_vleugel", 40);
      for (const [q, y] of [[-30, 5], [-68, 6], [-104, 7], [-128, 6]]) S.ara.flock(px(q) + (rnd() - 0.5) * 5, land(px(q), q) + y, q, 5, 3);
      for (const q of [-215, -300, -400, -500]) S.ara.flock(rx(q), ry(q) + 7, q, 6, 6);
      S.ara.reset();
      S.folk = new c7.Folk(S, ["henk"], 1);
      S.henk = S.folk.add({ n: "henk", pose: "staan" });
      S.maat = new c7.Maat(S, S.henk, { gap: 2.3 });
      const img = c7.pack("common").img.sprites;
      S.spat = new c7.Particles(S, { max: 520, img: c7.pack("z_bloed").img.spat, grid: 4, near: 0.12 });
      S.nevel = new c7.Particles(S, { max: 420, img, grid: 4, near: 0.4 });
      S.me = new c7.Avon(S, { eye: 1.6, duck: 1.0, speed: 2.9, jump: 4.7, grav: 13, heal: 4, ground: (x, q, py) => this.grond(S, x, q, py) });
      S.mes = c7.model(B, "machete");
      S.mes.traverse((o) => o.isMesh && ((o.frustumCulled = false), (o.castShadow = false)));
      S.hand = new T.Group();
      S.hand.add(S.mes);
      S.cam.add(S.hand);
      S.onDead = () => L.lose((S.why || "De jungle was te sterk") + ".", 1.6);
      this.reset(S);
      this.wereld(0, S, 0);
    },
    // falling water, and the pool at the bottom
    val(S) {
      const T = c7.T;
      const x0 = rx(ZF);
      const w = wd(ZF) + 1.2;
      const y0 = ry(ZF);
      const g = S.track(new T.PlaneGeometry(1, 1, 30, 34));
      const p = g.attributes.position;
      for (let i = 0; i < p.count; i++) {
        const u = p.getX(i) * 2;
        const v = 0.5 - p.getY(i);
        const f = v * v;
        p.setXYZ(i, x0 + u * w * (1 + 0.35 * v), y0 + 0.02 - f * (y0 - DIEP + 2), ZF + 1.2 - 1.2 * min(1, v * 6) - 6.5 * v - 0.7 * sin(u * 7) * v);
      }
      g.computeVertexNormals();
      const m = S.track(new T.MeshStandardMaterial({ color: 0xffffff, roughness: 0.5, side: T.DoubleSide, transparent: true }));
      const tex = c7.tex("water").c;
      c7.hook(m, "val", (sh) => {
        Object.assign(sh.uniforms, { wc: { value: tex }, uT: c7.U.time });
        sh.vertexShader = sh.vertexShader.replace("#include <common>", "#include <common>\nvarying vec2 vV;").replace("#include <begin_vertex>", "#include <begin_vertex>\nvV = uv;");
        sh.fragmentShader = sh.fragmentShader.replace("#include <common>", "#include <common>\nuniform sampler2D wc; uniform float uT; varying vec2 vV;").replace("#include <map_fragment>", `float v_ = 1.0 - vV.y; float f1 = texture2D(wc, vec2(vV.x * 2.2, sqrt(v_ + 0.02) * 2.0 - uT * 0.55)).r; float f2 = texture2D(wc, vec2(vV.x * 5.0 + 0.3, sqrt(v_ + 0.02) * 3.1 - uT * 0.9)).r;
 float k_ = clamp(0.15 + f1 * 0.8 + f2 * 0.6 + v_ * 0.5, 0.0, 1.0); diffuseColor.rgb = mix(vec3(0.34, 0.33, 0.24), vec3(0.92, 0.95, 0.95), k_); diffuseColor.a = smoothstep(0.0, 0.05, vV.x) * smoothstep(1.0, 0.95, vV.x) * (0.75 + 0.25 * k_);`);
      });
      const e = new T.Mesh(g, m);
      e.frustumCulled = false;
      S.scene.add(e);
      const wn = c7.tex("water").n.clone();
      wn.repeat.set(40, 40);
      wn.needsUpdate = true;
      S.wn = S.track(wn);
      const wa = new T.Mesh(S.track(new T.PlaneGeometry(900, 700).rotateX(-PI / 2)), S.track(new T.MeshStandardMaterial({ color: 0x5a5a34, roughness: 0.14, normalMap: wn, normalScale: new T.Vector2(0.5, 0.5) })));
      c7.packedNormal(wa.material);
      wa.position.set(x0, DIEP - 1.2, ZF - 356);
      S.scene.add(wa);
    },
    // sun through the leaves
    stralen(S, rnd) {
      const T = c7.T;
      const c = document.createElement("canvas");
      c.width = 64;
      c.height = 128;
      const x = c.getContext("2d");
      for (let i = 0; i < 64; i++) for (let j = 0; j < 128; j++) {
        const u = abs(i / 31.5 - 1);
        x.fillStyle = `rgba(255,250,210,${0.5 * (1 - u) ** 2 * sm(0, 0.25, j / 128) * sm(1, 0.55, j / 128)})`;
        x.fillRect(i, j, 1, 1);
      }
      const t = S.track(new T.CanvasTexture(c));
      const m = S.track(new T.MeshBasicMaterial({ map: t, transparent: true, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide, opacity: 0.32, fog: false }));
      const g = S.track(new T.PlaneGeometry(1, 1));
      const d = S.sunDir.clone();
      for (let i = 0; i < 26; i++) {
        const z = 2 - rnd() * 146;
        const a = new T.Vector3(px(z) + (rnd() - 0.5) * 7, 0, z);
        a.y = land(a.x, z) - 0.5;
        const l = 13 / max(0.4, d.y);
        const w = 0.6 + rnd() * 1.5;
        for (const k of [0, 1.57]) {
          const q = new T.Mesh(g, m);
          q.position.copy(a).addScaledVector(d, l / 2);
          q.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), d);
          q.rotateY(k + i);
          q.scale.set(w, l, 1);
          S.scene.add(q);
        }
      }
    },
    // where you can stand; everything else is a wall of leaves
    grond(S, x, z, py) {
      if (S.fase >= 3) return S.dek;
      const pad = z > -121 && z < 4 && abs(x - px(z)) < PAD;
      const pl = x > PLEK[0] && z > PLEK[1] && z < PLEK[2] - 1 && x < rx(z) - wd(z) + 0.3 && (z < -121 || abs(x) < 4);
      return pad || pl ? land(x, z) : 1e3;
    },
    reset(S) {
      const c = S.cp || 0;
      const f = S.me;
      Object.assign(S, { fase: c < 1 ? 0 : c < 2 ? 1 : c < 3 ? 2 : 3, tijd: 0, zand: 0, nat: 0, mepT: 0, why: "", klaar: 0, klaarB: false, nB: 0, nT: 0, kalm: 0.15, boos: 0.2, jagT: 40, pak: null, zw: 0, vs: 2, vd: 0, psi: 0, pit: 0, rol: 0, py: null, vy: 0, kT: 5, dek: 0, fT: 2, duikT: 0, los_: 0, said: c ? S.said || {} : {}, log: S.log || {} });
      S.gord.forEach((e) => {
        e.hp = e.z > [9, JAG, -118, -118, -118][c] ? 0 : 3;
        e.b.on = e.hp > 0;
        e.v = e.hp ? 0 : 9;
        e.m.visible = e.hp > 0;
        e.m.position.set(e.x, e.y, e.z);
        e.m.rotation.set(0, 0, 0);
      });
      S.sl.forEach((s) => Object.assign(s, { st: 0, raak: 0, weg: 0, beet: 0 }));
      Object.assign(S.jag, { on: false, st: "", x: px(JAG) + 5, z: JAG, run: 0, yaw: 0 });
      S.jagB.on = false;
      S.vr.forEach((q) => ((q.t = 0), (q.m.visible = q.k.visible = false)));
      S.bom.forEach((e) => (Object.assign(e, { hp: 3, v: 0 }), e.m.rotation.set(0, 0, 0), e.m.scale.setScalar(1), (e.m.visible = c < 3), (e.b.on = true)));
      S.touw.forEach((e) => (Object.assign(e, { hp: 1, v: 0 }), (e.m.visible = c < 3), e.m.position.setY(e.y + 6.4)));
      S.kai.forEach((k) => Object.assign(k, { st: 0, on: false }));
      S.takB.forEach((k) => (k.ok = 0));
      S.lus.forEach((l) => l.m.rotation.set(0, 0, 0));
      const ax = rx(VLOT) - wd(VLOT) - 1.9;
      S.vlotP = { x: ax, y: land(ax, VLOT) + 0.12, z: VLOT };
      f.o.jump = 4.7;
      if (c < 3) {
        const z = [2.2, -66.5, -119.6][c];
        f.put(px(z), z, atan2(-(px(z - 2) - px(z)), 2), land(px(z), z));
        S.maat.put(px(z), z, land(px(z), z), f.yaw);
      } else {
        S.klaarB = true;
        S.nB = 5;
        S.nT = 2;
        S.s = c > 3 ? S.zs(-338) : S.s0 + 3;
        S.d = c > 3 ? 0 : -3;
        f.o.jump = 0;
        const q = S.path.at(S.s, S.d, {});
        f.put(q.x, q.z, q.yaw, q.y + 0.4);
        this.drijf(0, S, S.t || 0);
      }
      S.spat.clear();
      S.nevel.clear();
      S.cam.fov = 72;
      S.cam.updateProjectionMatrix();
      this.vlotZet(S);
    },
    begin(S) {
      const c = S.cp || 0;
      if (!c) H.say("HELEMAAL VERDWAALD", "Henk: “Ik hoop dat er ergens iets anders is dan rijst met bonen.”", 3400, "#c8ffb0");
      else H.say(["", "Rustig aan…", "Bouw een vlot!", "De rivier af!", "De rivier af!"][c], "", 1500, "#c8ffb0");
    },
    au(S, n, why, txt, sub) {
      const f = S.me;
      if (S.nat > 0 || f.dead || S.klaar || S.zw) return false;
      S.nat = 1.1;
      S.why = why;
      (S.log ||= {})[why] = (S.log[why] || 0) + n;
      f.hurt(n / 1.35, null);
      S.shake = 1.4;
      c7.flash(0.75, 0.05, 0.02, 0.32);
      if (!f.dead) H.say(txt, sub || "", 1200, "#ff9a7a");
      return true;
    },
    slag(S) {
      S.mepT = 0.0001;
      S.mepK = -(S.mepK || 1);
      S.shake = max(S.shake, 0.35);
    },
    snip(S, x, y, z, n, col = [0.12, 0.3, 0.06], sp = 0.9) {
      for (let i = 0; i < n; i++) S.spat.add({ x: x + (R() - 0.5) * sp, y: y + (R() - 0.5) * sp, z: z + (R() - 0.5) * 0.3, vx: (R() - 0.5) * 2.4, vy: R() * 2.4, vz: (R() - 0.3) * 1.6, grav: 6, drag: 0.8, life: 0.8 + R() * 0.7, size: 0.03 + R() * 0.05, col, a: 1, cell: 8 + ((R() * 3) | 0), spin: 3 });
    },
    plons(S, x, y, z, n = 24, k = 1) {
      for (let i = 0; i < n; i++) {
        const a = R() * 2 * PI;
        const v = (0.6 + R() * 2.2) * k;
        S.spat.add({ x: x + cos(a) * 0.3, y, z: z + sin(a) * 0.3, vx: cos(a) * v, vy: (1.4 + R() * 3) * k, vz: sin(a) * v, grav: 9.5, life: 0.7 + R() * 0.4, size: (0.03 + R() * 0.07) * k, st: 0.02, col: [0.72, 0.7, 0.58], a: 0.8, cell: 10 });
      }
      for (let i = 0; i < n / 5; i++) S.nevel.add({ x, y: y + 0.2, z, vx: (R() - 0.5) * 2, vy: 0.8 + R(), vz: (R() - 0.5) * 2, drag: 1, life: 0.8, size: 0.4 * k, grow: 1.2, col: [0.85, 0.86, 0.8], a: 0.28, cell: (R() * 4) | 0 });
    },
    hak(S, e) {
      if (S.mepT && S.mepT < 0.2) return;
      this.slag(S);
      e.hp--;
      e.tr = 1;
      this.snip(S, e.x + (S.me.x - e.x) * 0.6, e.y + 1.5, e.z + 0.1, 26, undefined, 1.4);
      if (!e.hp) (e.v = 0.001), (e.b.on = false);
    },
    slaSlang(S, s) {
      this.slag(S);
      s.raak = 1;
      this.snip(S, s.x, s.y + 1.6, s.z, 12);
      H.say(["WEG, SLANG!", "AU, ZEI DE SLANG"][(R() * 2) | 0], "", 900, "#a8ffb0");
    },
    tik(S) {
      const f = S.me;
      this.slag(S);
      S.zand = max(0.02, S.zand - 0.10);
      S.uit = (S.uit || 0) + 1;
      if (S.uit >= 7) {
        const p = S.poelN;
        S.zand = 0;
        S.vrijT = 1.6;
        f.x = p.x - Math.sign(p.x - px(p.z)) * (p.r + 0.42);
        f.z = p.z - 0.2;
        f.lx = f.x;
        f.lz = f.z;
        H.say("ERUIT!", "Henk trok aan je broekriem", 1300, "#a8ffb0");
      }
    },
    ksst(S) {
      this.slag(S);
      S.jag.st = "weg";
      S.jag.t = 0;
      S.jagT = 15 + R() * 5;
      H.say("KSST!", "De jaguar schrikt en rent weg", 1200, "#a8ffb0");
    },
    hakBoom(S, e) {
      if (S.mepT && S.mepT < 0.28) return;
      this.slag(S);
      e.hp--;
      e.tr = 1;
      this.snip(S, c7.lerp(e.x, S.me.x, 0.2), e.y + 0.9, c7.lerp(e.z, S.me.z, 0.2), 14, [0.75, 0.6, 0.38], 0.3);
      if (!e.hp) {
        e.v = 0.001;
        const a = atan2(e.x - S.me.x, e.z - S.me.z);
        e.dir = [sin(a), cos(a)];
        H.say("VAN ONDEREN!", "", 900, "#ffe0a8");
      }
    },
    hakTouw(S, e) {
      this.slag(S);
      e.hp = 0;
      e.v = 0.001;
      this.snip(S, e.x, e.y + 1.4, e.z, 16);
    },
    telAf(S) {
      if (S.nB === 5 && S.nT === 2) {
        S.klaarB = true;
        H.say("HET VLOT IS KLAAR!", "Ga naar de waterkant", 2400, "#a8ffb0");
      }
      this.vlotZet(S);
    },
    vlotZet(S) {
      S.balk.forEach((m, i) => (m.visible = i < S.nB));
      S.knoop.visible = S.klaarB;
    },
    teWater(S) {
      S.fase = 3;
      S.cp = 3;
      S.s = S.s0 + 1;
      S.d = -path0(S) + 2.4;
      S.me.o.jump = 0;
      S.me.act = null;
      S.py = null;
      S.jag.on = false;
      S.jagB.on = false;
      c7.flash(0.9, 1, 0.9, 0.2);
      H.say("DE RIVIER OP!", "← → sturen · ↓ remmen · C of B bukken", 3200, "#c8ffb0");
      this.drijf(0, S, S.t);
    },
    slaKai(S, k) {
      this.slag(S);
      k.raak = 1;
      k.st = max(k.st, 1.7);
      S.kT = 4.5 + R() * 3.5;
      H.say(["TIK, OP Z’N NEUS!", "WEGWEZEN!"][(R() * 2) | 0], "", 800, "#a8ffb0");
    },
    pakLiaan(S) {
      this.slag(S);
      S.zw = 0.001;
      S.zwL = S.pak;
      S.me.act = null;
      S.vl2 = { s: S.s, d: S.d, v: S.vs, y: 0, vy: 0, t: 0 };
      H.say("HEBBES!", "", 1400, "#a8ffb0");
    },
    action(S) {
      if (S.zw || S.klaar) return;
      S.me.space();
    },

    // ------------------------------------------------ what happens
    update(dt, S, t) {
      const f = S.me;
      S.tijd += dt;
      S.nat = max(0, S.nat - dt);
      S.vrijT = max(0, (S.vrijT || 0) - dt);
      if (S.mepT) S.mepT = S.mepT + dt > 0.42 ? 0 : S.mepT + dt;
      if (S.zw) return this.zwaai(dt, S, t);
      const inp = {};
      if (S.fase < 3) {
        if (S.zand > 0) this.inZand(dt, S, inp);
        f.update(dt, inp);
        if (!f.air) this.poelen(S);
        if (S.fase === 0 && f.z < -65) (S.fase = 1), (S.cp = 1), (f.hp = min(100, f.hp + 8));
        if (f.z < -119 && S.fase < 2) {
          S.fase = 2;
          S.cp = 2;
          f.hp = min(100, f.hp + 12);
          S.jag.on = false;
          S.jagB.on = false;
          S.jag.st = "";
          H.say("EEN RIVIER!", "Bouw een vlot: hak 5 dunne witte bomen om en 2 lianen los", 4200, "#c8ffb0");
        }
        this.slangen(dt, S, t);
        this.jaguar(dt, S, t);
        this.apenT(dt, S, t);
        S.maat.update(dt, f, S.jag.st === "staar" ? { pose: "bang" } : {});
      } else this.vaar(dt, S, t);
      this.wereld(dt, S, t);
    },
    poelen(S) {
      const f = S.me;
      if (S.zand > 0 || S.vrijT > 0) return;
      for (const p of S.poel) {
        if (hypot(f.x - p.x, f.z - p.z) > p.r - 0.12) continue;
        S.zand = 0.02;
        S.uit = 0;
        S.poelN = p;
        H.say("DRIJFZAND!", "Tik snel op spatie!", 1600, "#ff9a6a");
      }
    },
    inZand(dt, S, inp) {
      const f = S.me;
      S.zand += dt * 0.26;
      inp.slow = 0;
      inp.oy = -1.25 * min(1, S.zand);
      S.actZ.x = f.x - sin(f.yaw) * 0.3;
      S.actZ.z = f.z - cos(f.yaw) * 0.3;
      if (S.zand >= 1) (S.zand = 0.4), (S.nat = 0), this.au(S, 26, "Weggezakt in het drijfzand", "HAP, ZAND!", "Sneller tikken!");
    },
    slangen(dt, S) {
      const f = S.me;
      for (const s of S.sl) {
        if (!s.st) {
          if (S.fase < 2 && abs(f.z - s.z) < 5.2 && f.z > s.z - 0.5 && !s.weg) (s.st = 0.001), H.say("SLANG!", "", 800, "#ff9a6a");
          continue;
        }
        s.st += dt;
        if (s.st > 1.62 && !s.beet) {
          s.beet = 1;
          if (!s.raak && hypot(f.x - s.x, f.z - s.z) < 2.9 && f.crouch < 0.3) this.au(S, 20, "Gebeten door een slang", "GEBETEN!", "Slaan met spatie, of bukken");
        }
        if (s.st > 3.2) (s.st = 0), (s.weg = 1);
      }
    },
    jaguar(dt, S, t) {
      const j = S.jag;
      const f = S.me;
      j.t = (j.t || 0) + dt;
      const naar = (w, k) => (j.yaw += atan2(sin(w - j.yaw), cos(w - j.yaw)) * min(1, dt * k));
      const d = hypot(f.x - j.x, f.z - j.z);
      const w = atan2(-(f.x - j.x), -(f.z - j.z));
      const loop = (v) => ((j.run = v > 3 ? 1.35 : v ? 0.75 : 0), (j.ph += dt * v * (v > 3 ? 2.1 : 3.4)), (j.x -= sin(j.yaw) * v * dt), (j.z -= cos(j.yaw) * v * dt));
      if (S.fase === 1 && !j.st && f.z < JAG + 9.5) {
        Object.assign(j, { on: true, st: "kom", t: 0, x: px(JAG) + 4.2, z: JAG - 1, yaw: PI / 2 });
        S.kalm = 0.15;
        S.boos = 0.15;
        S.jagB.on = true;
        H.say("EEN JAGUAR!", "Niet rennen! Kijk hem aan en loop langzaam ACHTERUIT (↓)", 4600, "#ff9a6a");
      } else if (j.st === "kom") {
        const tx = px(JAG);
        if (abs(j.x - tx) > 0.25) naar(atan2(-(tx - j.x), -(JAG - j.z)), 6), loop(1.7);
        else (j.st = "staar"), (j.t = 0);
      } else if (j.st === "staar") {
        naar(w, 4);
        const kijk = abs(atan2(sin(atan2(-(j.x - f.x), -(j.z - f.z)) - f.yaw), cos(atan2(-(j.x - f.x), -(j.z - f.z)) - f.yaw))) < 0.55;
        const vz = (f.vx * (j.x - f.x) + f.vz * (j.z - f.z)) / (d || 1); // towards him
        const goed = kijk && !f.run && !f.air && vz < 0.4;
        S.kalm = c7.clamp(S.kalm + dt * (goed ? (vz < -0.4 ? 0.27 : 0.09) : -0.15), 0, 1.01);
        S.boos = c7.clamp(S.boos + dt * (goed ? -0.12 : f.run || vz > 2 ? 0.75 : 0.42), 0, 1.01);
        if (d > 3.4) loop(d > 7 ? 1.5 : 0.75);
        else j.run = 0;
        if (S.kalm >= 1) (j.st = "weg"), (j.t = 0), (S.jagB.on = false), H.say("Hij gaat weg…", "Henk: “Ik deed niks. Ik stond stil van de schrik.”", 2600, "#a8ffb0");
        else if (S.boos >= 1 || d < 1.9) (j.st = "ren"), (j.t = 0);
      } else if (j.st === "ren") {
        naar(w, 8);
        loop(d > 1.3 ? 7 : 0);
        S.actJ.x = j.x;
        S.actJ.z = j.z;
        if (d < 1.45 || j.t > 3) {
          this.au(S, 28, "Door een jaguar gepakt", "GRRRAUW!", S.fase === 1 ? "Kijk hem aan, langzaam achteruit (↓)" : "Jaag hem weg met spatie");
          if (S.fase === 1) (j.st = "staar"), (S.boos = 0.1), (S.kalm = max(S.kalm, 0.45)), (j.x = px(j.z)), (j.x += sin(j.yaw) * 2.6), (j.z += cos(j.yaw) * 2.6);
          else (j.st = "weg"), (S.jagT = 15);
          j.t = 0;
        }
      } else if (j.st === "weg") {
        naar(S.fase === 2 ? atan2(-(j.x + 40 - j.x), 0) + PI : PI / 2 + 0.5, 5);
        loop(S.fase === 2 ? 6.5 : 2.6);
        if (j.t > 3.2) (j.on = false), (j.st = S.fase === 2 ? "" : "klaar");
      } else if (S.fase === 2 && !S.klaarB) {
        // he comes back while you are building
        S.jagT -= dt;
        if (S.jagT < 0) Object.assign(j, { on: true, st: "ren", t: 0, x: PLEK[0] - 2, z: c7.clamp(f.z + 8, PLEK[1], PLEK[2]), yaw: -PI / 2 }), H.say("DE JAGUAR IS TERUG!", "Jaag hem weg met spatie als hij dichtbij is", 1800, "#ff9a6a");
      }
      j.y = land(j.x, j.z);
      S.jagB.x = j.x;
      S.jagB.z = j.z;
    },
    apenT(dt, S) {
      const f = S.me;
      const hier = f.z < -92.5 && f.z > -112;
      if (hier) c7.once(S, "apen", "APEN!", "Ze gooien met papaja’s. Blijf bewegen!", 2200, "#ff9a6a");
      S.fT -= dt * (hier ? 1 : 0);
      if (S.fT < 0) {
        const v = S.vr.find((q) => !q.t);
        const a = S.apen.filter((q) => q.z < f.z + 1 && f.z - q.z < 11).sort(() => R() - 0.5)[0];
        S.fT = 1.05 + R() * 0.7;
        if (v && a) {
          const z = f.z + f.vz * 0.65;
          const x = c7.clamp(f.x + f.vx * 0.65, px(z) - PAD, px(z) + PAD);
          Object.assign(v, { t: 0.001, a, x0: a.x + 0.25, y0: a.y + 0.8, z0: a.z, x1: x, z1: z, y1: land(x, z) });
          a.gooi = 1;
        }
      }
      for (const a of S.apen) (a.gooi = max(0, (a.gooi || 0) - dt * 2.2)), (a.yaw = atan2(-(f.x - a.x), -(f.z - a.z)));
      for (const v of S.vr) {
        if (!v.t) continue;
        v.t += dt / 1.2;
        const k = min(1, v.t);
        v.m.visible = v.k.visible = true;
        v.m.position.set(c7.lerp(v.x0, v.x1, k), c7.lerp(v.y0, v.y1 + 0.1, k) + 1.5 * sin(k * PI), c7.lerp(v.z0, v.z1, k));
        v.m.rotation.set(k * 8, 0, k * 5);
        v.k.position.set(v.x1, v.y1 + 0.05, v.z1);
        v.k.scale.setScalar(2.1 - k * 0.8);
        if (v.t >= 1) {
          v.t = 0;
          v.m.visible = v.k.visible = false;
          this.snip(S, v.x1, v.y1 + 0.2, v.z1, 26, [0.9, 0.35, 0.05], 0.3);
          if (hypot(f.x - v.x1, f.z - v.z1) < 0.72) this.au(S, 12, "Bekogeld door apen", "SPLETS!", "Een papaja op je hoofd");
        }
      }
    },
    // the raft on the waves
    drijf(dt, S, t) {
      const W = S.water;
      const T = c7.U.time.value;
      const q = S.path.at(S.s, S.d, (S.q ||= {}));
      const ha = W.y(S.s + 1.9, S.d, T);
      const hb = W.y(S.s - 1.9, S.d, T);
      const hl = W.y(S.s, S.d - 0.9, T);
      const hr = W.y(S.s, S.d + 0.9, T);
      const y = (ha + hb + hl + hr) / 4;
      if (S.py === null) S.py = y;
      S.vy += (y - S.py) * 50 * dt;
      S.vy *= Math.exp(-dt * 7);
      S.py = max(S.py + S.vy * dt, y - 0.2);
      S.pit = c7.ease(S.pit, atan2(ha - hb, 3.8), 6, dt || 1);
      S.rol = c7.ease(S.rol, atan2(hl - hr, 1.8) * 0.5, 6, dt || 1);
      S.dek = S.py + 0.60;
      S.boatU.value.set(S.s, S.d, S.psi, 0.6);
      Object.assign(S.vlotP, { x: q.x, y: S.py + 0.32, z: q.z, yaw: q.yaw - S.psi });
      void t;
      return q;
    },
    vaar(dt, S, t) {
      const f = S.me;
      const H_ = G.held;
      const K = G.keys || {};
      const ix = (H_.right || K.KeyD ? 1 : 0) - (H_.left || K.KeyA ? 1 : 0);
      const iy = (H_.up ? 1 : 0) - (H_.down ? 1 : 0);
      const rp = S.water.rap(S.s);
      S.vs = c7.ease(S.vs, 4.1 + 3.2 * rp + iy * 1.3, 1.5, dt);
      const k = S.path.curv(S.s);
      S.vd = c7.ease(S.vd, ix * 3.5 - k * S.vs * S.vs * 0.4, 2.4, dt);
      S.psi = c7.ease(S.psi, ix * 0.34 + sin(t * 1.1) * 0.07 * rp, 2.2, dt);
      S.s += (S.vs * dt) / max(0.5, 1 - k * S.d);
      S.d += S.vd * dt;
      const ww = S.path.width(S.s) - 1.5;
      if (abs(S.d) > ww) {
        const hard = abs(S.vd) > 1.8;
        S.d = Math.sign(S.d) * ww;
        S.vd *= -0.5;
        if (hard && S.tijd > 2) this.au(S, 7, "Tegen de oever geslagen", "BONK! De oever", "");
      }
      for (const r of S.rocks) {
        const ds = r.s - S.s;
        if (ds < -4 || ds > 50) continue;
        const l = hypot(ds / 1.9, r.d - S.d);
        const m = r.r + 0.95;
        if (l < m) {
          const e = Math.sign(S.d - r.d) || 1;
          S.d += e * (m - l);
          S.vd = e * 3;
          S.vs *= 0.4;
          this.plons(S, S.vlotP.x, S.dek, S.vlotP.z - 2, 20, 1.2);
          this.au(S, 17, "Op de rotsen geslagen", "KRAK! Een rots", "Stuur eromheen");
        }
      }
      // branches
      S.bukT = 0;
      for (const b of S.takB) {
        const ds = b.s - (S.s - 0.6);
        if (ds > 0 && ds < 17) S.bukT = ds;
        if (!b.ok && ds < 0.35) {
          b.ok = 1;
          if (f.crouch < 0.32) this.au(S, 20, "Met je hoofd tegen een boomstam", "BONK!", "Op tijd bukken: houd C of B vast");
          else H.say("NET ERONDER!", "", 900, "#a8ffb0");
        }
      }
      // caimans
      S.kT -= dt;
      if (S.kT < 0 && !S.bukT && S.sE - S.s > 60) {
        const b = S.kai.find((q) => !q.st);
        S.kT = 5 + R() * 3.5;
        if (b) Object.assign(b, { on: true, st: 0.001, e: R() < 0.5 ? -1 : 1, raak: 0, hap: 0 });
      }
      S.kai.forEach((b, i) => {
        if (!b.st) return;
        b.st += dt;
        const u = b.st;
        const up = sm(0, 0.8, u) * 0.6 + sm(1, 1.4, u) * 0.4;
        const neer = sm(1.75, 2.6, u);
        const q = S.path.at(S.s + 3.9 - 1.1 * sm(1, 1.6, u) - neer * 2, S.d + b.e * (2.9 - 1.0 * sm(1.0, 1.65, u) + neer), {});
        const y = S.water.y(S.s, S.d, c7.U.time.value);
        Object.assign(b, { x: q.x, z: q.z, y: y - 1.3 + up * 1.62 - neer * 1.9, yaw: atan2(-(f.x - q.x), -(f.z - q.z)), pit: 0.4 * sm(0.9, 1.35, u) * (1 - neer), bek: b.raak ? 0.1 : 0.75 * sm(0.8, 1.3, u) * (1 - sm(1.68, 1.75, u)) });
        Object.assign(S.actK[i], { x: q.x, z: q.z, y: f.py });
        if (u < 1 && R() < dt * 40) this.plons(S, q.x, y, q.z, 2, 0.5);
        if (u > 1.72 && !b.hap) {
          b.hap = 1;
          this.plons(S, q.x, y, q.z, 18, 1);
          if (!b.raak) this.au(S, 18, "Gebeten door een kaaiman", "HAP!", "Sla met spatie zodra je hem ziet");
        }
        if (u > 2.7) (b.st = 0), (b.on = false);
      });
      // the end: three vines
      const re = S.eind.s - S.s;
      if (re < 75) c7.once(S, "val", "EEN WATERVAL!", "Vaar naar een liaan en druk op spatie!", 3600, "#ff9a6a");
      S.pak = null;
      if (re < 6.5 && re > -3.5) S.pak = S.lus.find((l) => abs(l.d - S.d) < 1.75) || null;
      if (S.s > S.zs(-338) && S.cp === 3) S.cp = 4;
      if (S.s > S.sE - 0.8) {
        S.why = "Van de waterval gevallen";
        f.o.god = false;
        S.nat = 0;
        this.au(S, 400, S.why, "", "");
      }
      if (rp > 0.5 && R() < dt * 9) this.plons(S, S.vlotP.x - sin(S.vlotP.yaw) * 2.4 + (R() - 0.5) * 2, S.dek - 0.3, S.vlotP.z - cos(S.vlotP.yaw) * 2.4, 4, 0.8);
      const q = this.drijf(dt, S, t);
      const v = S.vlotP;
      f.x = f.lx = v.x + sin(v.yaw) * 1.1;
      f.z = f.lz = v.z + cos(v.yaw) * 1.1;
      f.py = S.dek;
      f.vy = 0;
      f.air = 0;
      f.yaw = q.yaw - S.path.curv(S.s + 9) * 4 - S.psi * 0.35;
      S.actL.x = f.x - sin(f.yaw);
      S.actL.z = f.z - cos(f.yaw);
      f.update(dt, { f: 0, slow: 0, tk: 0, roll: -S.rol * 0.5, look: 0 });
      f.y = f.py;
      f.pitch = c7.ease(f.pitch, -0.10 - S.pit * 0.3 + 0.04, 3, dt);
      f.apply(dt, { roll: -S.rol * 0.5 });
    },
    // on the vine over the edge, and back to the bank
    zwaai(dt, S, t) {
      const f = S.me;
      const e = S.eind;
      S.zw += dt;
      const k = S.zw;
      const l = S.zwL;
      const LEN = 6.4;
      const top = e.y + 8.3;
      let x;
      let y;
      let z;
      const land1 = { x: e.x - wd(ZF) - 4.6, z: e.z + 6.5 };
      land1.y = land(land1.x, land1.z) + 1.6;
      const uit = (q) => { // pendulum over the edge
        const a = 1.12 * sin(min(PI, q * 1.25));
        return [l.x + 0.32, top - cos(a) * LEN, l.z - sin(a) * LEN + 0.55, a];
      };
      const V = S.vl2;
      V.t += dt;
      if (k < 2.5) {
        let a;
        [x, y, z, a] = uit(k);
        f.yaw = c7.ease(f.yaw, 0, 3, dt);
        f.pitch = c7.ease(f.pitch, -0.62 * sm(0.3, 1.0, k) * sm(2.4, 1.7, k), 5, dt);
        for (const q of S.lus) q.m.rotation.x = q === l ? a : 0;
      } else {
        const [ax, ay, az] = uit(2.5);
        const q = sm(2.5, 4.2, k);
        x = c7.lerp(ax, land1.x, q);
        y = c7.lerp(ay, land1.y, q) + 0.7 * sin(q * PI);
        z = c7.lerp(az, land1.z, q);
        const wy = atan2(-(S.hot.x - x), -(S.hot.z - z));
        f.yaw += atan2(sin(wy - f.yaw), cos(wy - f.yaw)) * min(1, dt * 2.6);
        f.pitch = c7.ease(f.pitch, 0.03, 3, dt);
        l.m.rotation.x = c7.ease(l.m.rotation.x, 0, 1.5, dt);
      }
      if (k > 1.1 && k < 1.2) H.say("WAAAAAH!", "", 1200, "#ffe0a8");
      if (k > 4.3 && !S.klaar) {
        S.klaar = 0.001;
        S.cp = 0;
        H.say("HOTEL AMAZONAS?!", "Henk: “All inclusive! We liepen er al die tijd naast!” Op het menu: rijst met bonen.", 6400, "#a8ffb0");
        L.win(6);
      }
      const fv = 72 - 34 * sm(4.4, 6.6, k);
      if (abs(S.cam.fov - fv) > 0.01) (S.cam.fov = fv), S.cam.updateProjectionMatrix();
      f.x = f.lx = x;
      f.z = f.lz = z;
      f.py = f.y = y - 1.6;
      f.v = 0;
      f.crouch = 0;
      f.apply(dt, {});
      // the raft goes on without you
      if (V.t < 6) {
        V.s += V.v * dt;
        const q = S.path.at(min(V.s, S.sE), V.d, {});
        const o = max(0, V.s - S.sE);
        if (o > 0) V.vy += 9.8 * dt;
        V.y -= V.vy * dt;
        Object.assign(S.vlotP, { x: q.x, z: q.z - o, y: q.y + 0.12 + V.y, yaw: q.yaw, pit: -min(1.4, o * 0.35) });
      }
      this.wereld(dt, S, t);
    },
    after(dt, S) {
      const f = S.me;
      if (S.klaar) (S.klaar += dt), this.zwaai(dt, S, S.t);
      else {
        if (S.fase === 3) this.drijf(dt, S, S.t);
        f.dead ? f.update(dt, {}) : f.apply(dt, {});
        this.wereld(dt, S, S.t);
      }
    },
    idle(t, S, dt) {
      if (S.fase === 3) this.drijf(dt, S, t);
      this.wereld(dt, S, t);
    },
    wereld(dt, S, t) {
      const T = c7.T;
      const f = S.me;
      const c = S.cam.getWorldPosition(new T.Vector3());
      const V3 = (x, y, z) => new T.Vector3(x, y, z);
      for (const e of S.gord) {
        e.tr = max(0, (e.tr || 0) - dt * 3);
        if (e.hp > 0) e.m.rotation.z = 0.05 * sin(t * 30) * e.tr + 0.012 * sin(t * 0.8 + e.z);
        else if (e.v < 2) {
          e.v += dt;
          e.m.position.y = e.y - 4.6 * e.v * e.v;
          e.m.rotation.x = -0.5 * e.v;
          e.m.visible = e.v < 1.1;
        }
      }
      for (const s of S.sl) {
        const near = abs(f.z - s.z) < 45 && S.fase < 2;
        s.l.show(near);
        if (!near) continue;
        const k = s.st;
        // hangs down, draws back, strikes
        const uit = k ? sm(0, 0.5, k) * (s.raak ? sm(k, k - 0.6, 0) : 1) * (1 - sm(1.9, 2.8, k)) * (s.raak ? 1 - sm(0.3, 0.9, k - 0.2) : 1) : 0;
        const pull = k ? 0.35 * sm(0.7, 1.4, k) * (1 - sm(1.5, 1.6, k)) : 0;
        const st = k && !s.raak ? 1.25 * sm(1.5, 1.62, k) * (1 - sm(1.72, 2.1, k)) : 0;
        const w = 0.05 * sin(t * 1.7 + s.z);
        const y0 = s.y + 3.72;
        const hy = c7.lerp(y0 - 0.45, s.y + 1.62, uit);
        const hz = s.z + 0.25 + 0.55 * uit - pull + st;
        const dx = (f.x - s.x) * 0.35 * uit;
        s.l.draw([V3(s.x - 1.9 * s.e, y0 - 0.32, s.z + 0.16), V3(s.x - 1.5 * s.e, y0 + 0.02, s.z + 0.1), V3(s.x - 1.1 * s.e, y0 - 0.2, s.z - 0.28), V3(s.x - 0.7 * s.e, y0 + 0.04, s.z), V3(s.x - 0.25 * s.e, y0 - 0.05, s.z + 0.16), V3(s.x + w, c7.lerp(y0 - 0.12, hy + 0.75, uit), s.z + 0.16 - pull * 0.4), V3(s.x + w * 2 + dx * 0.5, hy + 0.14 + 0.1 * uit, s.z + 0.12 - pull), V3(s.x + w * 2 + dx, hy, hz)], V3((f.x - s.x) * 0.4, -0.1 - 0.4 * (1 - uit), 1).normalize(), 0.75 * sm(0.6, 1.0, k) * (k < 2 ? 1 : 0) * (s.raak ? 0 : 1));
      }
      for (const e of S.bom) {
        e.tr = max(0, (e.tr || 0) - dt * 3);
        if (e.hp > 0) e.m.rotation.z = 0.02 * sin(t * 34) * e.tr;
        else if (e.v && e.v < 5) {
          e.v += dt;
          const a = min(1.5, 0.35 * e.v ** 2.6);
          e.m.quaternion.setFromAxisAngle(V3(e.dir[1], 0, -e.dir[0]), a);
          if (!e.dom && a >= 1.5) {
            e.dom = 1;
            S.shake = max(S.shake, 0.9);
            this.snip(S, e.x + e.dir[0] * 4, e.y + 0.4, e.z + e.dir[1] * 4, 40, undefined, 3);
            S.nB++;
            H.say(`BOOMSTAM ${S.nB} VAN 5`, "", 1000, "#ffe0a8");
            this.telAf(S);
          }
          if (e.v > 2.7) (e.v = 9), (e.m.visible = false), (e.dom = 0), (e.b.on = false);
        }
      }
      for (const e of S.touw)
        if (e.v && e.v < 5) {
          e.v += dt;
          e.m.position.y = e.y + 6.4 - 6 * e.v * e.v;
          if (e.v > 0.95) {
            e.v = 9;
            e.m.visible = false;
            S.nT++;
            H.say(`TOUW ${S.nT} VAN 2`, "", 1000, "#ffe0a8");
            this.telAf(S);
          }
        } else if (e.hp) e.m.rotation.x = 0.03 * sin(t * 0.9 + e.x);
      const v = S.vlotP;
      S.vlot.position.set(v.x, v.y, v.z);
      S.vlot.rotation.set(v.pit ?? (S.fase === 3 ? S.pit : 0), S.fase === 3 ? v.yaw : 0, S.fase === 3 ? S.rol : 0, "YXZ");
      if (S.fase !== 3) v.pit = undefined;
      if (S.fase === 3) {
        const o = S.klaar || S.zw > 1.2;
        if (o) Object.assign(S.henk, { x: S.hot.x + 5.4, z: S.hot.z + 0.4, y: S.hot.y + 0.72, yaw: -PI / 2, pose: "hoera" });
        else Object.assign(S.henk, { x: v.x - sin(v.yaw) * 1.25, z: v.z - cos(v.yaw) * 1.25, y: S.dek - 0.40, yaw: v.yaw, pose: S.bukT && S.bukT < 6 ? "bang" : "zit" });
        // foam at the edge
        if (dt && S.sE - S.s < 130) for (let i = 0; i < 3; i++) {
          const x = rx(ZF) + (R() - 0.5) * 2 * wd(ZF);
          if (R() < dt * 26) S.nevel.add({ x, y: ry(ZF) - 0.5 - R() * 3, z: ZF - 2 - R() * 4, vx: (R() - 0.5) * 1.5, vy: 1.2 + R() * 1.6, vz: -0.5 + R(), drag: 0.3, life: 3 + R() * 2, size: 1.6, grow: 1.6, col: [0.95, 0.97, 0.95], a: 0.10, cell: (R() * 4) | 0 });
          if (S.zw && R() < dt * 40) S.nevel.add({ x: x + (R() - 0.5) * 20, y: DIEP + 2, z: ZF - 12 - R() * 14, vx: (R() - 0.5) * 5, vy: 3 + R() * 6, vz: -2 - R() * 4, drag: 0.4, life: 4, size: 5, grow: 3, col: [0.95, 0.97, 0.95], a: 0.08, cell: (R() * 4) | 0 });
        }
      }
      S.scene.fog.density = S.fase === 3 ? c7.lerp(0.0045, 0.0011, sm(150, 25, S.sE - S.s)) : 0.0062;
      S.jg.draw(t);
      S.aap.draw(t);
      S.kr.draw(t);
      S.ara.update(dt, S.fase === 3 ? { x: v.x, z: v.z } : f, t);
      // the machete
      const m = S.mepT;
      const k = m ? (m < 0.13 ? sm(0, 0.13, m) : 1 - sm(0.17, 0.42, m)) : 0;
      const e = S.mepK || 1;
      const b = f.bob || 0;
      const bw = min(1, (f.v || 0) / 2.6);
      S.hand.position.set(0.30 - 0.26 * k * (e > 0 ? 1 : 0.4) + cos(b) * 0.010 * bw, -0.25 + 0.09 * k - abs(sin(b)) * 0.014 * bw - (f.dead || S.zw ? 0.7 : 0), -0.50 - 0.16 * k);
      S.hand.rotation.set(-0.55 - 1.05 * k, 0.2 + 0.4 * k * e, 0.06 + 1.0 * k * e);
      S.wn.offset.set(0, t * 0.02);
      c7.follow(S, V3(c.x - sin(f.yaw) * 10, c.y, c.z - cos(f.yaw) * 10));
      S.spat.update(dt);
      S.nevel.update(dt);
      S.folk.draw(t);
      S.lods.forEach((l) => l.lod(c));
    },
    over(ctx, S) {
      const f = S.me;
      if (S.ended || S.klaar || S.zw) return;
      const Wd = G.W;
      const y = G.H * 0.345;
      const kop = (s, col, k) => {
        H.panel(ctx, Wd / 2 - 134, y - 20, 268, 38, 0.6);
        H.text(ctx, s, Wd / 2, y, 15, col, "center", 800);
        ctx.fillStyle = col;
        ctx.fillRect(Wd / 2 - 122, y + 8, 244 * c7.clamp(k, 0, 1), 4);
      };
      if (S.fase < 2) H.bar(ctx, Wd / 2 - 90, 30, 180, `RIVIER: ${max(0, Math.round(f.z + 119))} m`, c7.clamp((f.z + 119) / 121, 0, 1), "#c8ffb0");
      else if (S.fase === 2) {
        H.panel(ctx, Wd / 2 - 126, 12, 252, 34, 0.6);
        H.text(ctx, S.klaarB ? "NAAR HET VLOT, AAN HET WATER!" : `BOOMSTAMMEN ${S.nB}/5   ·   LIANEN ${S.nT}/2`, Wd / 2, 34, 13, S.klaarB ? "#a8ffb0" : "#ffe0a8", "center", 700);
        // which way
        const P = S.klaarB ? [{ x: rx(VLOT) - wd(VLOT) - 1.9, z: VLOT }] : [...S.bom, ...S.touw].filter((e) => e.hp > 0);
        const q = P.sort((a, b) => hypot(a.x - f.x, a.z - f.z) - hypot(b.x - f.x, b.z - f.z))[0];
        if (q && hypot(q.x - f.x, q.z - f.z) > 2.2) {
          const a = atan2(q.x - f.x, -(q.z - f.z)) + f.yaw;
          ctx.save();
          ctx.translate(Wd / 2, 66);
          ctx.rotate(a);
          ctx.fillStyle = "#ffe0a8";
          ctx.beginPath();
          ctx.moveTo(0, -13);
          ctx.lineTo(9, 9);
          ctx.lineTo(0, 4);
          ctx.lineTo(-9, 9);
          ctx.fill();
          ctx.restore();
        }
      } else H.bar(ctx, Wd / 2 - 90, 30, 180, `RIVIER nog ${max(0, Math.round(S.eind.s - S.s))} m`, c7.clamp((S.s - S.s0) / (S.eind.s - S.s0), 0, 1), "#c8ffb0");
      const s = S.sl.find((e) => e.st > 0 && e.st < 1.6 && !e.raak);
      const k = S.kai.find((e) => e.st && e.st < 1.72 && !e.raak);
      if (S.zand > 0) kop("DRIJFZAND! TIK OP SPATIE", "#ff8a5a", S.uit / 7);
      else if (S.fase === 1 && (S.jag.st === "staar" || S.jag.st === "kom")) kop(S.boos > 0.5 ? "RUSTIG! KIJK HEM AAN" : "LANGZAAM ACHTERUIT (↓)", S.boos > 0.5 ? "#ff6a4a" : "#c8ffb0", S.boos > 0.5 ? S.boos : S.kalm);
      else if (s && hypot(f.x - s.x, f.z - s.z) < 5) kop("SLANG! SLA  (spatie)", "#ff8a5a", 1 - s.st / 1.6);
      else if (S.fase === 3 && S.pak) kop("PAK DE LIAAN!  (spatie)", "#9dffa8", 1);
      else if (S.fase === 3 && S.eind.s - S.s < 60 && S.eind.s - S.s > 6) {
        const l = [...S.lus].sort((a, b) => abs(a.d - S.d) - abs(b.d - S.d))[0];
        const d = l.d - S.d;
        kop(abs(d) < 1.3 ? "ZO BLIJVEN…" : d > 0 ? "NAAR RECHTS →" : "← NAAR LINKS", abs(d) < 1.3 ? "#9dffa8" : "#ffd98a", 1 - (S.eind.s - S.s) / 60);
      } else if (S.bukT) kop("BUKKEN!  (houd C of B vast)", "#ff8a5a", 1 - S.bukT / 17);
      else if (k) kop("KAAIMAN! SLA  (spatie)", "#ff8a5a", 1 - k.st / 1.72);
    },
    status: (S) => (S.klaar ? "Hotel!" : ["Door de jungle", "Een jaguar!", "Een vlot bouwen", "De rivier af"][S.fase || 0]),
  }));
  const path0 = (S) => S.path.width(S.s0);
})();
