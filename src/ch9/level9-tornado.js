// Chapter 9, level 9 (79 years): a tornado in America. With an old pick-up you bring seven people to the storm shelter.
(() => {
  const c7 = G.c7;
  const H = c7.hud;
  const R = Math.random;
  const { sin, cos, PI, abs, min, max, hypot, atan2 } = Math;
  const sm = (a, b, x) => c7.smooth(a, b, x);
  // roads: x0, z0, x1, z1, half width, asphalt
  const WEG = [[0, -430, 0, 430, 4.2, 1], [-300, -180, 300, -180, 3.4, 0], [-300, 140, 300, 140, 3.4, 0], [-270, -200, -270, 160, 3.4, 0], [270, -200, 270, 160, 3.4, 0]];
  const MAIS = [[22, -158, 122, -62], [-128, 20, -40, 118], [60, 40, 190, 118], [-245, -110, -170, -20]];
  const KEL = { x: 25, z: 20 }; // the shelter, door towards the road
  // who, where, how long the tornado takes
  const WIE = [
    { n: "cowboy", naam: "COWBOY CARL", x: -200, z: -188, yaw: PI, eta: 48, txt: "“Mijn koeien vliegen weg! Letterlijk!”" },
    { n: "boerin", naam: "BOERIN BETTY", x: -279, z: 98, yaw: -PI / 2, eta: 39, txt: "“Ik heb mijn taart moeten achterlaten!”" },
    { n: "heer", naam: "OPA EARL", x: -72, z: -189, yaw: PI, eta: 43, txt: "“Ik heb ergere wind gehad. Meestal na bonen.”" },
    { n: "vrouw", naam: "MARY", x: 124, z: -189, yaw: PI, eta: 45, txt: "“Ik zag een tractor. In de lucht!”" },
    { n: "man", naam: "BOB", x: 279, z: -30, yaw: PI / 2, eta: 38, txt: "“Mijn dak is al onderweg naar Texas.”" },
    { n: "ober", naam: "HANK VAN DE POMP", x: 108, z: 149, yaw: 0, eta: 39, txt: "“Tanken kan niet meer. De pomp is weg.”" },
    { n: "henk", naam: "HENK", x: 11, z: -366, yaw: PI / 2, eta: 50, txt: "“EINDELIJK LEKKER ETEN! Ik neem hem mee!”" },
  ];
  const n1 = (x, z) => 0.5 * sin(x * 0.05 + 1.3 * sin(z * 0.04)) + 0.3 * sin(z * 0.083 + x * 0.03) + 0.2 * sin(x * 0.14 + z * 0.11);
  const wegD = (x, z) => {
    let b = 1e9;
    let k = -1;
    for (let i = 0; i < WEG.length; i++) {
      const [x0, z0, x1, z1, w] = WEG[i];
      const d = hypot(x - c7.clamp(x, x0, x1), z - c7.clamp(z, z0, z1)) - w;
      if (d < b) (b = d), (k = i);
    }
    return [b, k];
  };
  const inM = (x, z, m = 0) => MAIS.some((q) => x > q[0] - m && x < q[2] + m && z > q[1] - m && z < q[3] + m);
  const land = (x, z) => 0.55 * n1(x, z) * sm(1, 30, wegD(x, z)[0]) + 7 * sm(380, 900, max(abs(x), abs(z))) * (1 + n1(x / 6, z / 6));

  // the funnel: shells that turn, see-through at the edges
  class Wind {
    constructor(S) {
      const T = c7.T;
      const N = 128;
      const d = new Uint8Array(N * N * 4);
      const g = [8, 16, 32, 64].map((n) => Float32Array.from({ length: n * n }, () => R()));
      const v = (k, x, y) => {
        const n = [8, 16, 32, 64][k];
        const a = (x / N) * n;
        const b = (y / N) * n;
        const i = Math.floor(a);
        const j = Math.floor(b);
        const s = (q) => q * q * (3 - 2 * q);
        const q = (u, w) => g[k][(u % n) + (w % n) * n];
        return c7.lerp(c7.lerp(q(i, j), q(i + 1, j), s(a - i)), c7.lerp(q(i, j + 1), q(i + 1, j + 1), s(a - i)), s(b - j));
      };
      for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
        const q = v(0, x, y) * 0.42 + v(1, x, y) * 0.28 + v(2, x, y) * 0.18 + v(3, x, y) * 0.12;
        d.fill(c7.clamp((q - 0.22) * 1.8, 0, 1) * 255, (y * N + x) * 4, (y * N + x) * 4 + 4);
      }
      const t = S.track(new T.DataTexture(d, N, N));
      t.wrapS = t.wrapT = T.RepeatWrapping;
      t.magFilter = T.LinearFilter;
      t.minFilter = T.LinearMipmapLinearFilter;
      t.generateMipmaps = true;
      t.needsUpdate = true;
      this.U = { uT: { value: 0 }, n: { value: t }, fog: { value: S.scene.fog.color }, dens: { value: 0.001 }, uK: { value: 1 } };
      this.g = new T.Group();
      const shell = (rad, y0, y1, o) => {
        const geo = S.track(new T.CylinderGeometry(1, 1, 1, 44, 40, true));
        const p = geo.attributes.position;
        const w = new Float32Array(p.count * 2);
        for (let i = 0; i < p.count; i++) {
          const k = p.getY(i) + 0.5;
          const a = atan2(p.getZ(i), p.getX(i));
          const r = rad(k);
          p.setXYZ(i, cos(a) * r, c7.lerp(y0, y1, k), sin(a) * r);
          w[i * 2] = geo.attributes.uv.getX(i);
          w[i * 2 + 1] = k;
        }
        geo.setAttribute("aW", new T.BufferAttribute(w, 2));
        geo.computeVertexNormals();
        const m = new T.ShaderMaterial({
          transparent: true, depthWrite: false, side: T.DoubleSide,
          uniforms: { ...this.U, sp: { value: o.sp }, a: { value: o.a }, c0: { value: new T.Color(...o.c0) }, c1: { value: new T.Color(...o.c1) }, rep: { value: new T.Vector2(...o.rep) }, bend: { value: o.bend ?? 1 }, soft: { value: o.soft ?? 0.7 }, ends: { value: new T.Vector2(...(o.ends || [0.02, 0.9])) } },
          vertexShader: `attribute vec2 aW; uniform float uT, bend; varying vec2 w; varying float e, dst, li;
            void main(){ w = aW; float y = position.y / 300.0; vec3 p = position; p.x += bend * (sin(uT * 0.55 + y * 5.0) * 9.0 * y + 26.0 * y * y * sin(uT * 0.21)); p.z += bend * (cos(uT * 0.47 + y * 4.3) * 9.0 * y + 26.0 * y * y * cos(uT * 0.17));
            vec4 q = modelMatrix * vec4(p, 1.0); vec3 n = normalize(mat3(modelMatrix) * normal); vec3 v = normalize(cameraPosition - q.xyz); vec2 h = normalize(v.xz + 1e-4); e = abs(dot(normalize(n.xz + 1e-4), h)); li = 0.5 + 0.5 * dot(n, normalize(vec3(0.5, 0.5, 0.6))); dst = distance(cameraPosition, q.xyz); gl_Position = projectionMatrix * viewMatrix * q; }`,
          fragmentShader: `uniform sampler2D n; uniform float uT, sp, a, dens, soft, uK; uniform vec3 c0, c1, fog; uniform vec2 rep, ends; varying vec2 w; varying float e, dst, li;
            void main(){ float s1 = texture2D(n, vec2(w.x * rep.x + uT * sp + w.y * 1.4, w.y * rep.y - uT * 0.10)).r; float s2 = texture2D(n, vec2(w.x * rep.x * 2.0 + uT * sp * 1.7 + w.y * 2.6 + 0.3, w.y * rep.y * 2.3 - uT * 0.2)).r;
            float k = s1 * 0.65 + s2 * 0.45; float al = a * smoothstep(0.0, soft, e) * smoothstep(0.16, 0.62, k + 0.12) * smoothstep(0.0, ends.x, w.y) * (1.0 - smoothstep(ends.y, 1.0, w.y));
            vec3 c = mix(c0, c1, clamp(k * 0.9 - 0.15 + (li - 0.5) * 0.7, 0.0, 1.0)); c = mix(c, fog, 1.0 - exp(-dst * dst * dens * dens)); gl_FragColor = vec4(c, al * uK); }`,
        });
        S.track(m);
        const q = new T.Mesh(geo, m);
        q.frustumCulled = false;
        q.renderOrder = o.order || 5;
        this.g.add(q);
        return q;
      };
      const F = (k) => 7 + 20 * k ** 1.5 + 60 * k ** 5 + 120 * k ** 12;
      shell((k) => F(k) * 0.72, 0, 300, { sp: 0.75, a: 0.95, c0: [0.018, 0.018, 0.018], c1: [0.10, 0.098, 0.092], rep: [2, 2.2], order: 5 });
      shell((k) => F(k), 0, 300, { sp: 0.55, a: 0.8, c0: [0.025, 0.025, 0.024], c1: [0.15, 0.145, 0.132], rep: [3, 2.6], order: 6 });
      shell((k) => F(k) * 1.35, 0, 300, { sp: 0.38, a: 0.35, c0: [0.045, 0.043, 0.038], c1: [0.19, 0.18, 0.16], rep: [3, 3], order: 7 });
      shell((k) => 19 + 24 * k, -2, 36, { sp: 0.5, a: 0.75, c0: [0.10, 0.075, 0.045], c1: [0.30, 0.24, 0.16], rep: [3, 1], order: 8, ends: [0.05, 0.35] });
      shell((k) => 34 + 40 * k, -2, 30, { sp: 0.3, a: 0.4, c0: [0.13, 0.10, 0.06], c1: [0.32, 0.26, 0.18], rep: [4, 1], order: 9, ends: [0.05, 0.3] });
      shell((k) => 720 - 560 * k, 330, 292, { sp: 0.06, a: 0.9, c0: [0.03, 0.034, 0.034], c1: [0.12, 0.13, 0.125], rep: [5, 1.4], order: 4, bend: 0, soft: 0.02, ends: [0.55, 1.2] });
      S.scene.add(this.g);
    }
    put(x, z, t, k = 1) {
      this.g.position.set(x, 0, z);
      this.g.scale.set(k, 1, k);
      this.U.uT.value = t;
    }
  }

  const L = (G.c9level9 = c7.level({
    title: "Level 9: De tornado (79 jaar)",
    intro: `<b>Amerika.</b> Henk zit in een echte diner. Jij hebt een oude pick-up geleend. En dan gaat de sirene…<br>
      Haal alle <b>7 inwoners</b> op en breng ze naar de <b>schuilkelder</b>, vóór de tornado er is. Er passen er 3 in de laadbak.<br>
      <b>↑</b> gas · <b>↓</b> remmen en achteruit · <b>← →</b> sturen. Stop vlak bij iemand, dan springt die erin.`,
    next: "c9level10",
    needs: { tex: ["grass", "dirt", "asphalt", "meadow", "wood", "concrete", "leather", "fabric", "bark", "water", "z_stoppel", "z_baksteen", "r_blok"], packs: ["r_amerika", "r_groen", "flora", "r_mens_a", "r_mens_b", "r_mens_c", "r_mens_f", "z_bloed"], sky: "storm" },
    fov: 72,
    near: 0.05,
    far: 6000,

    build(S) {
      const T = c7.T;
      c7.light(S, { sky: "storm", horizon: true, haze: 6, density: 0.0013, sunI: 0.75, envI: 1.05, expo: 0.92, shadowSize: 46, disc: 0, ground: [0.12, 0.11, 0.06] });
      S.tint = [0.97, 1.03, 0.88];
      S.sat = 0.86;
      const rnd = c7.rng(79);
      const A = "r_amerika";
      S.h = land;
      const put = (name, x, z, yaw = 0, s = 1, y, pack = A) => {
        const m = c7.model(pack, name);
        m.position.set(x, y ?? land(x, z), z);
        m.rotation.y = yaw;
        m.scale.setScalar(s);
        m.traverse((o) => o.isMesh && (o.castShadow = o.receiveShadow = true));
        S.scene.add(m);
        return m;
      };
      const mat = c7.terrainMat({ layers: [{ tex: "grass", uv: 0.35, far: 0.14, tint: [1.45, 1.05, 0.58] }, { tex: "dirt", uv: 0.35, far: 0.16, tint: [1.15, 0.92, 0.68] }, { tex: "meadow", uv: 0.3, far: 0.12, tint: [1.35, 1.05, 0.55] }], sv: false, bump: 1 });
      const w = (x, z, Q) => {
        const [d, k] = wegD(x, z);
        const v = k >= 0 && !WEG[k][5] ? sm(1.0, -0.4, d + 0.5 * n1(x * 9, z * 9)) : sm(1.6, 0.2, d) * 0.7;
        Q[1] = max(v, inM(x, z, 1) ? 0.9 : 0, sm(24, 14, hypot(x - KEL.x + 8, z - KEL.z)) * 0.6);
        Q[2] = (1 - Q[1]) * c7.clamp(0.5 + 0.9 * n1(x / 2, z / 2), 0, 1);
        Q[0] = 1 - Q[1] - Q[2];
      };
      c7.ground(S, { x0: -330, z0: -440, x1: 330, z1: 440, step: 4, block: 40, mat, h: land, w });
      c7.ground(S, { x0: -3600, z0: -3600, x1: 3600, z1: 3600, step: 60, block: 40, mat, h: (x, z) => (abs(x) < 320 && abs(z) < 430 ? -9 : land(x, z) - 0.25), w: (x, z, Q) => ((Q[2] = c7.clamp(0.5 + n1(x / 9, z / 9), 0, 1)), (Q[0] = 1 - Q[2])) });
      this.weg(S);

      // ------------------------------------------------ corn, grass, trees
      S.lods = [];
      const Gr = "r_groen";
      const mais = [];
      for (const [x0, z0, x1, z1] of MAIS)
        for (let x = x0; x < x1; x += 1.7) for (let z = z0; z < z1; z += 1.25) if (rnd() < 0.94) mais.push(c7.mtx(x + rnd() * 0.4, land(x, z) - 0.05, z + rnd() * 0.5, rnd() * 6, 0.85 + rnd() * 0.4));
      const gras = [];
      const boom = [];
      const struik = [];
      for (let i = 0; i < 9000; i++) {
        const x = (rnd() - 0.5) * 640;
        const z = (rnd() - 0.5) * 860;
        if (wegD(x, z)[0] < 0.6 || inM(x, z) || hypot(x - KEL.x, z - KEL.z) < 17) continue;
        gras.push(c7.mtx(x, land(x, z) - 0.05, z, rnd() * 6, 0.6 + rnd() * 0.7));
      }
      const huis = [[-292, 98], [-200, -206], [-186, -212], [-88, -198], [120, -204], [294, -30], [110, 163], [24, -372], [KEL.x, KEL.z], [-30, -20], [0, 0]];
      for (let i = 0; i < 420; i++) {
        const x = (rnd() - 0.5) * 900;
        const z = (rnd() - 0.5) * 1100;
        if (wegD(x, z)[0] < 9 || inM(x, z, 4) || huis.some((h) => hypot(x - h[0], z - h[1]) < 26)) continue;
        (i % 3 ? struik : boom).push(c7.mtx(x, land(x, z) - 0.1, z, rnd() * 6, 0.7 + rnd() * 0.5));
        if (i % 3 === 0) S.boomR = (S.boomR || []).concat([{ x, z, r: 0.45 }]);
      }
      const sp = (pack, k, items, o) => items.length && S.lods.push(c7.scatter({ near: c7.model(pack, k), far: o.far ? c7.model(pack, o.far) : null, items, cell: o.cell || 60, lod: o.lod, max: o.max || o.lod, cast: o.cast }));
      S.lods.push(S.mais = c7.scatter({ near: c7.model(Gr, "mais"), far: c7.model(A, "mais_laag"), items: mais, cell: 20, lod: 14, max: 340, cast: false }));
      sp(Gr, "savanne", gras, { lod: 90, cell: 30, cast: false });
      sp("flora", "loof1", boom, { far: "loof_ver", lod: 110, max: 900 });
      sp("flora", "struik", struik, { lod: 160 });
      S.lods.forEach((l) => S.scene.add(l));

      // ------------------------------------------------ buildings: they can be blown away
      S.sol = [...(S.boomR || [])];
      S.geb = [];
      const geb = (n, x, z, yaw, hw, hd, extra) => {
        const m = put(n, x, z, yaw);
        const q = abs(sin(yaw)) > 0.7 ? [hd, hw] : [hw, hd];
        const b = { x0: x - q[0], x1: x + q[0], z0: z - q[1], z1: z + q[1] };
        S.sol.push(b);
        const g = { m, x, z, b, r: max(hw, hd), extra, yaw };
        S.geb.push(g);
        return g;
      };
      geb("boerderij", -292, 98, PI / 2, 4.7, 5.4);
      geb("boerderij", 294, -30, -PI / 2, 4.7, 5.4);
      geb("boerderij", -31, -22, PI / 2, 4.7, 5.4);
      geb("schuur", -200, -207, 0, 6.2, 8.2);
      geb("schuur", 300, 60, -PI / 2, 6.2, 8.2);
      geb("silo", -186, -210, 0, 2.3, 2.3);
      geb("silo", 291, 74, 0, 2.3, 2.3);
      geb("caravan", -88, -198, 0, 5.1, 1.8);
      geb("caravan", -108, -201, 0.0, 5.1, 1.8);
      geb("watertoren", 120, -204, 0, 4.2, 4.2);
      geb("tankstation", 110, 165, PI, 4.2, 7);
      geb("diner", 24, -372, -PI / 2, 7.1, 3.3);
      geb("tractor", -214, -196, 0.6, 1.2, 1.8);
      geb("tractor", 286, 12, 2, 1.2, 1.8);
      for (const [x, z] of [[-52, 62], [250, 104]]) {
        const g = geb("windmolen", x, z, PI, 1.2, 1.2);
        g.rad = c7.model(A, "molenrad");
        g.rad.position.set(0, 9.9, 0.45);
        g.m.add(g.rad);
      }
      put("welkom", 9.5, 92, 0);
      S.sol.push({ x: 7.3, z: 92, r: 0.3 }, { x: 11.7, z: 92, r: 0.3 });
      // the shelter
      S.kel = put("kelder", KEL.x, KEL.z, -PI / 2);
      S.sol.push({ x0: KEL.x - 1.6, x1: KEL.x + 6, z0: KEL.z - 5.6, z1: KEL.z + 5.6 });
      S.deur = ["L", "R"].map((k, i) => {
        const g = new T.Group();
        const m = c7.model(A, "kelderdeur" + k);
        g.add(m);
        const s = i ? 1 : -1;
        g.position.set(KEL.x - 1.95, land(KEL.x, KEL.z), KEL.z + s * 1.42);
        S.scene.add(g);
        return { g, s };
      });
      // bales, fences, poles
      S.baal = [];
      for (let i = 0; i < 26; i++) {
        const x = (rnd() - 0.5) * 520;
        const z = (rnd() - 0.5) * 640;
        if (wegD(x, z)[0] < 5 || inM(x, z, 3) || huis.some((h) => hypot(x - h[0], z - h[1]) < 20)) continue;
        put("hooibaal", x, z, rnd() * 6, 1, land(x, z) + 0.74);
        S.sol.push({ x, z, r: 0.85, zacht: 1 });
      }
      S.hek = [];
      const hek = (x0, z0, x1, z1) => {
        const l = hypot(x1 - x0, z1 - z0);
        const n = Math.round(l / 3);
        const a = atan2(-(z1 - z0), x1 - x0);
        for (let i = 0; i < n; i++) {
          const k = (i + 0.5) / n;
          const x = c7.lerp(x0, x1, k);
          const z = c7.lerp(z0, z1, k);
          if (wegD(x, z)[0] < 0.8) continue;
          S.hek.push({ x, z, a, m: c7.mtx(x, land(x, z), z, a, 1) });
        }
      };
      hek(-262, 80, -262, 118), hek(-230, -172, -168, -172), hek(-60, -172, -20, -172), hek(262, -52, 262, -8), hek(80, 132, 98, 132), hek(120, 132, 150, 132), hek(-14, -40, -14, -4);
      hek(-34, 16, -34, 122), hek(18, -56, 128, -56), hek(54, 34, 54, 122);
      S.hekI = c7.instances(c7.model(A, "hek"), S.hek.map((q) => q.m));
      S.hekM = [];
      S.hekI.traverse((o) => o.isInstancedMesh && (S.hekM.push(o), (o.castShadow = true), (o.frustumCulled = false)));
      S.scene.add(S.hekI);
      S.paal = [];
      const pal = (x, z, yaw, dx, dz) => S.paal.push({ x, z, yaw, dx, dz, m: put("stroompaal", x, z, yaw) });
      for (let z = -410; z < 420; z += 46) if (abs(z + 180) > 9 && abs(z - 140) > 9 && abs(z - KEL.z) > 12) pal(-6.6, z, 0, 1, 0);
      for (let x = -240; x < 260; x += 50) if (abs(x) > 12 && abs(x + 270) > 9) pal(x, -174.2, PI / 2, 0, -1);
      this.draden(S);

      // ------------------------------------------------ loose in the air
      S.wind = new Wind(S);
      const plk = c7.model(A, "plank");
      let pm = null;
      plk.traverse((o) => o.isMesh && (pm = o));
      S.orb = new T.InstancedMesh(pm.geometry, pm.material, 130);
      S.orb.frustumCulled = false;
      S.scene.add(S.orb);
      S.orbD = Array.from({ length: 130 }, (_, i) => ({ r: 14 + rnd() * 46, y: 3 + rnd() ** 1.6 * 130, a: rnd() * 6.3, w: 1.6 + rnd(), s: 0.7 + rnd() * 1.6, k: rnd() * 6, i }));
      S.koe = new c7.Herd(S, A, "koe9", 26, (p, part, e, t) => {
        if (part[0] === "L" || part[0] === "R") e.x = p.vlieg ? 0.8 * sin(t * 9 + (part === "LV" ? 0 : part === "RV" ? 2 : 4)) : 0;
      });
      for (let i = 0; i < 9; i++) S.koe.add({ x: -238 - rnd() * 26, z: -150 + rnd() * 34, y: 0, yaw: rnd() * 6 });
      for (let i = 0; i < 6; i++) S.koe.add({ x: 210 + rnd() * 40, z: -110 + rnd() * 40, y: 0, yaw: rnd() * 6 });
      for (const k of S.koe.all) k.y = land(k.x, k.z);
      S.koeO = [0, 1, 2, 3].map((i) => S.koe.add({ orb: 1, vlieg: 1, r: 22 + i * 9, y0: 18 + i * 14, w: 1.3 - i * 0.12, a: i * 2 }));
      const ring = S.track(new T.CircleGeometry(1, 28).rotateX(-PI / 2));
      S.los = [0, 1, 2, 3].map(() => {
        const k = new T.Mesh(ring, new T.MeshBasicMaterial({ color: 0x050403, transparent: true, opacity: 0.6, depthWrite: false }));
        k.visible = false;
        S.scene.add(k);
        const tr = put("tractor", 0, 0);
        const ba = put("hooibaal", 0, 0);
        tr.visible = ba.visible = false;
        return { on: 0, k, tr, ba, koe: S.koe.add({ on: false, vlieg: 1 }) };
      });
      const img = c7.pack("common").img.sprites;
      S.stof = new c7.Particles(S, { max: 620, img, grid: 4, near: 0.8 });
      S.spat = new c7.Particles(S, { max: 420, img: c7.pack("z_bloed").img.spat, grid: 4, near: 0.3 });
      S.regen = c7.weather(S, { n: 1700, box: 34, sz: 0.007, col: [0.62, 0.66, 0.68], a: 0.35, clip: [KEL.x - 1.4, KEL.z - 6, KEL.x + 9, KEL.z + 6, 4] });

      // ------------------------------------------------ people and the truck
      S.folk = new c7.Folk(S, ["cowboy", "boerin", "heer", "vrouw", "man", "ober", "henk"], 8);
      S.wie = WIE.map((q) => ({ ...q, f: S.folk.add({ n: q.n, x: q.x, z: q.z, y: land(q.x, q.z), yaw: q.yaw, pose: "zwaai" }) }));
      S.car = new c7.Kar(S, { pack: A, name: "pickup", eye: [-0.40, 1.47, 0.06], henk: [0.40, 0.11, 0.12], look: -0.07, dial: 160, mirror: { at: [0, 1.95, 0.55], fov: 22, w: 448, h: 116, tilt: 0.02 } });
      S.car.body.traverse((o) => o.isMesh && o.material.clearcoat && ((o.material.clearcoatRoughness = 0.45), (o.material.roughness = 0.5)));
      S.bak = c7.model(A, "pickup_bak");
      S.bak.traverse((o) => o.isMesh && (o.castShadow = true));
      S.car.tilt.add(S.bak);
      S.brg = c7.model(A, "burger");
      S.brg.position.set(0.40, 1.20, -0.34);
      S.brg.scale.setScalar(1.5);
      S.car.sus.add(S.brg);
      // the doorway from inside, for the end
      S.poort = put("poort", KEL.x - 1.2, KEL.z, -PI / 2);
      S.poort.visible = false;
      S.camH = new T.Group();
      S.scene.add(S.camH);
      this.reset(S);
      this.wereld(0, S, 0);
    },
    weg(S) {
      const T = c7.T;
      const wm = (tex, w, l, uv, col) => {
        const m = new T.MeshStandardMaterial({ color: col, roughness: 1 });
        const t = c7.tex(tex);
        m.map = t.c.clone();
        m.map.wrapS = m.map.wrapT = T.RepeatWrapping;
        m.map.repeat.set(w * uv, l * uv);
        m.map.needsUpdate = true;
        S.track(m.map);
        return S.track(m);
      };
      for (const [x0, z0, x1, z1, w, a] of WEG) {
        if (!a) continue;
        const l = hypot(x1 - x0, z1 - z0);
        const m = new T.Mesh(S.track(new T.PlaneGeometry(w * 2, l).rotateX(-PI / 2)), wm("asphalt", w * 2, l, 0.25, 0xb0b0b0));
        m.position.set((x0 + x1) / 2, 0.035, (z0 + z1) / 2);
        m.receiveShadow = true;
        S.scene.add(m);
        const n = Math.floor(l / 9);
        const geel = new T.InstancedMesh(S.track(new T.PlaneGeometry(0.14, 3.4).rotateX(-PI / 2)), S.track(new T.MeshStandardMaterial({ color: 0xd8a818, roughness: 0.9 })), n);
        for (let i = 0; i < n; i++) geel.setMatrixAt(i, c7.mtx(0, 0.045, z0 + 4 + i * 9, 0, 1));
        geel.frustumCulled = false;
        geel.receiveShadow = true;
        S.scene.add(geel);
        for (const s of [-1, 1]) {
          const q = new T.Mesh(S.track(new T.PlaneGeometry(0.12, l).rotateX(-PI / 2)), S.track(new T.MeshStandardMaterial({ color: 0xc8c8c0, roughness: 0.9 })));
          q.position.set(s * (w - 0.3), 0.045, (z0 + z1) / 2);
          q.receiveShadow = true;
          S.scene.add(q);
        }
      }
      // concrete in front of the shelter and the diner
      for (const [x, z, a, b] of [[13.6, KEL.z, 19, 15], [12, -372, 16, 26]]) {
        const m = new T.Mesh(S.track(new T.PlaneGeometry(a, b).rotateX(-PI / 2)), wm("concrete", a, b, 0.22, 0xb8b4a8));
        m.position.set(x, 0.028, z);
        m.receiveShadow = true;
        S.scene.add(m);
      }
    },
    draden(S) {
      const T = c7.T;
      const p = [];
      for (let i = 0; i < S.paal.length - 1; i++) {
        const a = S.paal[i];
        const b = S.paal[i + 1];
        if (a.yaw !== b.yaw || hypot(a.x - b.x, a.z - b.z) > 101) continue;
        for (const d of [-1.1, 0, 1.1]) {
          let o = null;
          for (let k = 0; k <= 8; k++) {
            const u = k / 8;
            const q = [c7.lerp(a.x, b.x, u) + cos(a.yaw) * d, 8.9 - 1.3 * 4 * u * (1 - u), c7.lerp(a.z, b.z, u) + sin(a.yaw) * d];
            if (o) p.push(...o, ...q);
            o = q;
          }
        }
      }
      const g = S.track(new T.BufferGeometry());
      g.setAttribute("position", new T.Float32BufferAttribute(p, 3));
      S.dr = new T.LineSegments(g, S.track(new T.LineBasicMaterial({ color: 0x15130f, transparent: true, opacity: 0.75 })));
      S.scene.add(S.dr);
    },

    reset(S) {
      const c = S.cp || 0;
      Object.assign(S, { x: [-1.8, 10, 10, 6][c], z: [70, KEL.z + 1, KEL.z + 1, -352][c], yaw: [0, PI / 2, -PI / 2, PI][c], hp: c === 0 ? 100 : max(S.hpC || 70, 55), nat: 0, tijd: 0, spT: 7, klaar: 0, ein: 0, said: c ? S.said || {} : {}, log: S.log || {}, zuig: 0, dood: 0, dichtT: 0, lift: 0, uit: [], fase: c });
      S.car.v = 0;
      S.car.steer = 0;
      S.wie.forEach((q, i) => {
        q.st = i < [0, 3, 6, 7][c] ? "veilig" : "wacht";
        if (c === 3 && i === 6) q.st = "bak";
        Object.assign(q.f, { x: q.x, z: q.z, y: land(q.x, q.z), yaw: q.yaw, pose: "zwaai", on: q.st === "wacht" });
      });
      S.tor = { x: [-430, -150, 60, 16][c], z: [-330, -250, -200, -440][c], i: [0, 3, 6, 7][c], t: 0 };
      S.tor.t = S.wie[S.tor.i]?.eta || 0;
      for (const g of S.geb) (g.weg = 0), (g.m.visible = true), (g.b.on = true), g.m.position.set(g.x, land(g.x, g.z), g.z), g.m.rotation.set(0, g.yaw, 0);
      S.hek.forEach((q, i) => {
        q.stuk = 0;
        S.hekM.forEach((m) => (m.setMatrixAt(i, q.m), (m.instanceMatrix.needsUpdate = true)));
      });
      for (const p of S.paal) (p.v = 0), (p.stuk = 0), p.m.rotation.set(0, p.yaw, 0), (p.m.visible = true);
      for (const o of S.los) (o.on = 0), (o.k.visible = o.tr.visible = o.ba.visible = false), (o.koe.on = false);
      S.stof.clear();
      S.spat.clear();
      S.car.henk.visible = S.brg.visible = c === 3;
      S.poort.visible = false;
      S.kel.visible = true;
      for (const { g } of S.deur) (g.position.x = KEL.x - 1.95), g.scale.setScalar(1);
      S.car.head.add(S.cam);
      S.cam.position.set(0, 0, 0);
      S.cam.rotation.set(0, 0, 0);
      this.zet(S, 0);
    },
    begin(S) {
      const c = S.cp || 0;
      S.fase = c;
      if (!c) H.say("TORNADO!", "Haal Carl, Betty en opa Earl op. Volg de pijl!", 3400, "#ffd98a");
      else H.say(["", "Nog 4 te gaan!", "Waar is Henk?!", "RIJDEN!"][c], ["", "Mary, Bob, Hank… en Henk", "Hij zit nog in de diner!", "Naar de schuilkelder!"][c], 2600, "#ffd98a");
    },
    au(S, n, why, txt, sub) {
      if (S.nat > 0 || S.dood || S.klaar) return;
      S.nat = 0.9;
      S.why = why;
      S.log[why] = (S.log[why] || 0) + n;
      S.hp -= n;
      S.shake = max(S.shake, 0.6 + n / 16);
      S.car.bump = 2.2;
      if (n > 6) c7.flash(0.7, 0.1, 0.05, 0.28);
      if (S.hp <= 0) {
        S.hp = 0;
        S.dood = 0.001;
        L.lose(why + ".", 1.8);
      } else if (txt) H.say(txt, sub || "", 1100, "#ff9a7a");
    },
    meenemen(S, why) {
      if (S.dood || S.klaar) return;
      S.dood = 0.001;
      S.lift = 0.001;
      S.hp = 0;
      L.lose(why, 3);
    },
    zet(S, dt) {
      const e = 1.4;
      const fx = -sin(S.yaw);
      const fz = -cos(S.yaw);
      const a = land(S.x + fx * e, S.z + fz * e);
      const b = land(S.x - fx * e, S.z - fz * e);
      const l = land(S.x - cos(S.yaw) * 0.8, S.z + sin(S.yaw) * 0.8);
      const r = land(S.x + cos(S.yaw) * 0.8, S.z - sin(S.yaw) * 0.8);
      S.car.pose(S.x, (a + b) / 2 + (S.liftY || 0), S.z, S.yaw, atan2(a - b, 2 * e) + (S.liftP || 0), atan2(l - r, 1.6) * -1 + (S.liftR || 0));
    },
    breek(S, x, y, z, n, col, k = 1) {
      for (let i = 0; i < n; i++) S.spat.add({ x: x + (R() - 0.5) * 2 * k, y: y + R() * k, z: z + (R() - 0.5) * 2 * k, vx: (R() - 0.5) * 9, vy: 2 + R() * 6, vz: (R() - 0.5) * 9, grav: 9, drag: 0.3, life: 1 + R(), size: 0.06 + R() * 0.12, col, a: 1, cell: 8 + ((R() * 3) | 0), spin: 6 });
    },
    update(dt, S, t) {
      const K = G.keys || {};
      const Hd = G.held;
      S.tijd += dt;
      S.nat = max(0, S.nat - dt);
      if (S.ein) return this.einde(dt, S, t);
      const car = S.car;
      const inp = { gas: Hd.up ? 1 : 0, brake: Hd.down ? 1 : 0, steer: (Hd.right || K.KeyD ? 1 : 0) - (Hd.left || K.KeyA ? 1 : 0) };
      const [wd, wk] = wegD(S.x, S.z);
      const mais = inM(S.x, S.z);
      const conc = hypot(S.x - 13, S.z - KEL.z) < 9;
      const vmax = wd < 0.4 || conc ? (WEG[wk][5] ? 33 : 28) : mais ? 14 : 20;
      car.step(dt, inp, { vmax, acc: 8, stop: 13, back: 8, grip: wd < 0.4 ? 1 : 0.85, lat: 8.5, lock: 0.6, base: 2.7, quick: 5 });
      S.yaw -= car.w * dt;
      S.x += -sin(S.yaw) * car.v * dt;
      S.z += -cos(S.yaw) * car.v * dt;
      // out of the county
      if (abs(S.x) > 318 || abs(S.z) > 425) {
        S.x = c7.clamp(S.x, -318, 318);
        S.z = c7.clamp(S.z, -425, 425);
        car.v *= 0.9;
        c7.once(S, "rand" + ((t / 6) | 0), "Omkeren!", "Daar woont niemand", 1200, "#ffd98a");
      }
      this.botsen(dt, S);
      this.tornado(dt, S, t);
      this.vliegend(dt, S);
      this.mensen(dt, S, t);
      this.zet(S, dt);
      car.view(dt, { rough: wd < 0.4 && WEG[wk][5] ? 0.8 : wd < 0.4 ? 1.8 : 3.4, look: 0 });
      // dust behind the wheels, leaves in the corn
      if (abs(car.v) > 6 && !(wd < 0.4 && WEG[wk][5]) && R() < dt * 26) S.stof.add({ x: S.x + sin(S.yaw) * 2 + (R() - 0.5), y: 0.4, z: S.z + cos(S.yaw) * 2 + (R() - 0.5), vx: (R() - 0.5) * 2, vy: 0.7, vz: (R() - 0.5) * 2, drag: 0.6, life: 1.8, size: 0.7, grow: 1.6, col: [0.42, 0.34, 0.22], a: 0.3, cell: (R() * 4) | 0 });
      if (mais && abs(car.v) > 3) {
        if (R() < dt * 40) this.breek(S, S.x - sin(S.yaw) * 2.6, 0.9, S.z - cos(S.yaw) * 2.6, 2, [0.12, 0.16, 0.04], 0.8);
        car.bump = max(car.bump, 0.35 * R());
        this.plet(S);
      }
      S.calm = (S.calm || 0) + dt;
      if (S.nat > 0) S.calm = 0;
      if (S.calm > 6 && S.hp < 50) S.hp = min(50, S.hp + dt * 1.5);
      this.wereld(dt, S, t);
    },
    // the corn goes flat under the truck
    plet(S) {
      const T = c7.T;
      const m = new T.Matrix4();
      const fx = -sin(S.yaw);
      const fz = -cos(S.yaw);
      for (const q of S.mais.cells) {
        if (abs(q.c.x - S.x) > 16 || abs(q.c.z - S.z) > 16) continue;
        for (const g of [q.near, q.far]) g.traverse((o) => {
          if (!o.isInstancedMesh) return;
          let n = 0;
          for (let i = 0; i < o.count; i++) {
            const e = o.instanceMatrix.array;
            const x = e[i * 16 + 12] - S.x;
            const z = e[i * 16 + 14] - S.z;
            const u = x * fx + z * fz;
            if (u > 4.2 || u < -2.6 || abs(x * fz - z * fx) > 2.0 || e[i * 16 + 13] < -5) continue;
            if (e[i * 16 + 5] < 0.4) continue;
            m.compose(new T.Vector3(x + S.x, land(x + S.x, z + S.z) + 0.08, z + S.z), new T.Quaternion().setFromAxisAngle(new T.Vector3(fz, 0, -fx), 1.5), new T.Vector3(1, 0.9, 0.35));
            o.setMatrixAt(i, m);
            n++;
          }
          if (n) o.instanceMatrix.needsUpdate = true;
        });
      }
    },
    botsen(dt, S) {
      const car = S.car;
      for (const e of [1.7, -1.7]) {
        const px = () => S.x - sin(S.yaw) * e;
        const pz = () => S.z - cos(S.yaw) * e;
        for (const b of S.sol) {
          if (b.on === false) continue;
          const x = px();
          const z = pz();
          let nx;
          let nz;
          let d;
          if (b.r !== undefined) {
            if (abs(x - b.x) > 4 || abs(z - b.z) > 4) continue;
            nx = x - b.x;
            nz = z - b.z;
            const l = hypot(nx, nz) || 1;
            d = b.r + 1.05 - l;
            nx /= l;
            nz /= l;
          } else {
            const cx = c7.clamp(x, b.x0, b.x1);
            const cz = c7.clamp(z, b.z0, b.z1);
            nx = x - cx;
            nz = z - cz;
            const l = hypot(nx, nz);
            if (l > 1.05) continue;
            if (l < 1e-3) {
              const q = [[x - b.x0, -1, 0], [b.x1 - x, 1, 0], [z - b.z0, 0, -1], [b.z1 - z, 0, 1]].sort((p, r) => p[0] - r[0])[0];
              [d, nx, nz] = q;
              d += 1.05;
            } else (nx /= l), (nz /= l), (d = 1.05 - l);
          }
          if (d <= 0) continue;
          S.x += nx * d;
          S.z += nz * d;
          const fr = abs(nx * -sin(S.yaw) + nz * -cos(S.yaw));
          const v = abs(car.v) * fr;
          if (v > 3) {
            this.au(S, min(22, v * (b.zacht ? 0.5 : 0.95)), "De pick-up is total loss", v > 9 ? "KNAL!" : "BONK!", "");
            this.breek(S, x - nx, 0.8, z - nz, 10, b.zacht ? [0.7, 0.55, 0.25] : [0.5, 0.5, 0.48]);
          }
          car.v *= 1 - min(0.95, fr * 0.9);
          S.yaw += (nx * -cos(S.yaw) - nz * -sin(S.yaw)) * 0.02 * Math.sign(e);
        }
      }
      // fences just break
      const fx = S.x - sin(S.yaw) * 2.2 * Math.sign(car.v || 1);
      const fz = S.z - cos(S.yaw) * 2.2 * Math.sign(car.v || 1);
      S.hek.forEach((q, i) => {
        if (q.stuk || abs(q.x - fx) > 3 || abs(q.z - fz) > 3) return;
        const u = (fx - q.x) * cos(q.a) - (fz - q.z) * sin(q.a);
        const v = (fx - q.x) * sin(q.a) + (fz - q.z) * cos(q.a);
        if (abs(u) > 2.1 || abs(v) > 0.7) return;
        this.hekStuk(S, q, i);
        car.v *= 0.92;
        car.bump = 1.4;
        S.shake = max(S.shake, 0.5);
      });
      for (const p of S.paal) {
        if (p.v < 1 || p.stuk) continue;
        // lies from (x, z) over 9 metres
        for (const e of [2.0, -1.6]) {
          const x = S.x - sin(S.yaw) * e - p.x;
          const z = S.z - cos(S.yaw) * e - p.z;
          const u = x * p.dx + z * p.dz;
          const v = abs(x * p.dz - z * p.dx);
          if (u > 0.2 && u < 9.2 && v < 0.9) {
            p.stuk = 1;
            p.m.visible = false;
            this.breek(S, p.x + p.dx * u, 0.4, p.z + p.dz * u, 24, [0.35, 0.25, 0.15], 2);
            this.au(S, min(14, 4 + abs(car.v) * 0.5), "De pick-up is total loss", "KRAK! Een paal", "Rij eromheen");
            car.v *= 0.45;
            break;
          }
        }
      }
    },
    hekStuk(S, q, i) {
      q.stuk = 1;
      S.hekM.forEach((m) => (m.setMatrixAt(i, c7.mtx(q.x, -50, q.z, 0, 0.01)), (m.instanceMatrix.needsUpdate = true)));
      this.breek(S, q.x, 0.6, q.z, 12, [0.5, 0.42, 0.32]);
    },
    tornado(dt, S, t) {
      const o = S.tor;
      const q = S.wie[o.i];
      const d = hypot(S.x - o.x, S.z - o.z);
      S.torD = d;
      let tx;
      let tz;
      let v;
      if (S.fase === 3) {
        // behind you, all the way
        tx = S.x;
        tz = S.z;
        v = c7.clamp(17 + (d - 85) * 0.14, 8, 25);
        if (S.tijd < 2) v = 6;
      } else if (q) {
        o.t -= dt;
        tx = q.x;
        tz = q.z;
        const l = hypot(tx - o.x, tz - o.z) - 14;
        v = c7.clamp(l / max(1.5, o.t), 0, 26);
        if (o.t <= 0 || l < 1) {
          q.f.pose = "bang";
          q.weg = 1;
          this.meenemen2(S, q);
        }
      } else {
        // everybody is in the back: he wanders after you
        tx = S.x;
        tz = S.z;
        v = 6.5;
      }
      const l = hypot(tx - o.x, tz - o.z) || 1;
      const wob = 0.5 * sin(t * 0.4);
      const ux = (tx - o.x) / l;
      const uz = (tz - o.z) / l;
      // he goes around the shelter
      const kd = hypot(o.x - KEL.x, o.z - KEL.z);
      o.x += (ux + uz * wob * 0.5) * v * dt;
      o.z += (uz - ux * wob * 0.5) * v * dt;
      if (kd < 75 && S.fase < 3) (o.x += ((o.x - KEL.x) / kd) * v * 1.3 * dt), (o.z += ((o.z - KEL.z) / kd) * v * 1.3 * dt);
      // pulling and shaking
      const k = sm(95, 26, d);
      S.zuig = k;
      if (k > 0) {
        S.x += ((o.x - S.x) / d) * k * 5.5 * dt;
        S.z += ((o.z - S.z) / d) * k * 5.5 * dt;
        S.yaw += sin(t * 2.3) * k * 0.10 * dt;
        S.shake = max(S.shake, k * 0.55);
        if (d < 48) (S.hp -= dt * 7 * sm(48, 20, d)), (S.why = "In de tornado gereden"), c7.once(S, "dicht" + ((t / 5) | 0), "TE DICHTBIJ!", "Weg van de tornado!", 1000, "#ff6a4a");
        if (d < 19 || S.hp <= 0) this.meenemen(S, "De tornado heeft de pick-up opgetild. Je landde drie staten verderop, in een zwembad.");
      }
      // what he meets is gone
      for (const g of S.geb) {
        if (g.weg) continue;
        if (hypot(g.x - o.x, g.z - o.z) < 26 + g.r * 0.6) {
          g.weg = 0.001;
          g.b.on = false;
          this.breek(S, g.x, 3, g.z, 60, [0.6, 0.55, 0.48], g.r);
          for (let i = 0; i < 16; i++) S.stof.add({ x: g.x + (R() - 0.5) * 12, y: 2 + R() * 4, z: g.z + (R() - 0.5) * 12, vx: (R() - 0.5) * 8, vy: 4 + R() * 6, vz: (R() - 0.5) * 8, drag: 0.4, life: 3, size: 4, grow: 3, col: [0.42, 0.36, 0.28], a: 0.5, cell: (R() * 4) | 0 });
        }
      }
      S.hek.forEach((h, i) => !h.stuk && hypot(h.x - o.x, h.z - o.z) < 24 && this.hekStuk(S, h, i));
      for (const p of S.paal) if (!p.v && hypot(p.x - o.x, p.z - o.z) < 30) p.v = 0.001;
    },
    meenemen2(S, q) {
      if (S.dood) return;
      S.dood = 0.001;
      L.lose(`Te laat! De tornado nam ${q.naam} mee. (Zachte landing, twee staten verderop.)`, 1.8);
    },
    // cows, tractors, bales and poles
    vliegend(dt, S) {
      const car = S.car;
      S.spT -= dt * (S.fase === 3 ? 1.35 : S.fase > 0 ? 1.1 : 0.9);
      const fx = -sin(S.yaw);
      const fz = -cos(S.yaw);
      if (S.spT < 0 && car.v > 9) {
        S.spT = 3.4 + R() * 2.6;
        const wat = R() < 0.42 ? "koe" : R() < 0.5 ? "tr" : R() < 0.6 ? "paal" : "ba";
        if (wat === "paal") {
          const p = S.paal.find((q) => !q.v && (q.x - S.x) * fx + (q.z - S.z) * fz > car.v * 1.5 && (q.x - S.x) * fx + (q.z - S.z) * fz < car.v * 1.5 + 45 && abs((q.x - S.x) * fz - (q.z - S.z) * fx) < 11);
          if (p) (p.v = 0.001), H.say("EEN PAAL VALT OM!", "", 1000, "#ff9a6a");
          else S.spT = 0.6;
        } else {
          const o = S.los.find((q) => !q.on);
          if (o) {
            const T_ = wat === "tr" ? 2.1 : 1.9;
            const l = car.v * T_ + 5;
            const side = Math.sign((S.tor.x - S.x) * -fz + (S.tor.z - S.z) * fx) || 1;
            const e = (R() - 0.5) * 4.5;
            const x1 = S.x + fx * l - fz * e;
            const z1 = S.z + fz * l + fx * e;
            Object.assign(o, { on: 0.001, wat, T: T_, x1, z1, y1: land(x1, z1), hit: 0, s: side, rx: R() * 6 });
            const far = wat === "tr" ? 22 : wat === "ba" ? 34 : 46;
            Object.assign(o, { x0: x1 - fz * side * far, z0: z1 + fx * side * far, y0: wat === "tr" ? 46 : wat === "ba" ? 0.8 : 17 });
            H.say(wat === "koe" ? "VLIEGENDE KOE!" : wat === "tr" ? "EEN TRACTOR! UIT DE LUCHT!" : "ROLLENDE HOOIBAAL!", side > 0 ? "van rechts" : "van links", 1100, "#ff9a6a");
          }
        }
      }
      for (const o of S.los) {
        if (!o.on) continue;
        o.on += dt;
        const k = o.on / o.T;
        const q = min(k, 1);
        const vx = (o.x1 - o.x0) / o.T;
        const vz = (o.z1 - o.z0) / o.T;
        const m = o.wat === "koe" ? null : o[o.wat];
        const blijft = o.wat === "tr";
        const na = max(0, o.on - o.T);
        const x = k < 1 || !blijft ? o.x0 + vx * (o.on - (blijft ? 0 : 0.35 * na)) : o.x1;
        const z = k < 1 || !blijft ? o.z0 + vz * (o.on - (blijft ? 0 : 0.35 * na)) : o.z1;
        let y;
        if (o.wat === "ba") y = land(x, z) + 0.78 + abs(sin(o.on * 5)) * 0.5;
        else if (k < 1) y = c7.lerp(o.y0, o.y1 + (blijft ? 0 : 0.2), q * q);
        else y = blijft ? o.y1 : land(x, z) + 0.2 + 6 * abs(sin(min(PI * 2, na * 2.2))) * Math.exp(-na * 0.8);
        if (blijft && k >= 1 && k - dt / o.T < 1) {
          S.shake = max(S.shake, 1.1);
          this.breek(S, x, 0.5, z, 30, [0.4, 0.3, 0.2], 2);
          for (let i = 0; i < 8; i++) S.stof.add({ x, y: 0.5, z, vx: (R() - 0.5) * 9, vy: 1 + R() * 3, vz: (R() - 0.5) * 9, drag: 1, life: 1.6, size: 1.4, grow: 2.4, col: [0.45, 0.38, 0.27], a: 0.5, cell: (R() * 4) | 0 });
        }
        if (m) {
          m.visible = true;
          m.position.set(x, y, z);
          if (o.wat === "ba") m.rotation.set(0, atan2(vx, vz) + 0, 0), m.rotateX(o.on * 9);
          else m.rotation.set(k < 1 ? o.rx + o.on * 3 : 0.12, o.rx, k < 1 ? o.on * 2.2 : -0.1);
        } else Object.assign(o.koe, { on: true, x, y: y + 0.0, z, yaw: o.rx + o.on * 2, pit: na > 2.4 ? 0 : sin(o.on * 3) * 1.1, rol: na > 2.4 ? 0 : o.on * 2.6 });
        o.k.visible = k < 1.02 && o.wat !== "ba";
        o.k.position.set(o.x1, o.y1 + 0.06, o.z1);
        o.k.scale.setScalar(1 + 2.0 * q);
        o.k.material.opacity = 0.15 + 0.5 * q;
        if (!o.hit && !S.dood) {
          for (const e of [1.6, -1.4]) {
            const l = hypot(S.x + fx * e - x, S.z + fz * e - z);
            if (l < (blijft ? 2.0 : 1.7) && y < land(x, z) + 1.7) {
              o.hit = 1;
              const [n, a, b] = { koe: [13, "BOE!", "Een koe op je motorkap"], tr: [22, "KNAL! Een tractor", ""], ba: [9, "POF! Hooi", ""] }[o.wat];
              this.au(S, n, "De pick-up is total loss", a, b);
              car.v *= o.wat === "ba" ? 0.8 : 0.45;
              if (o.wat === "ba") this.breek(S, x, 1, z, 40, [0.75, 0.6, 0.28], 1.5), (o.on = 99);
              break;
            }
          }
        }
        if (o.on > (blijft ? 14 : 6.5)) (o.on = 0), (o.k.visible = o.tr.visible = o.ba.visible = false), (o.koe.on = false);
      }
      for (const p of S.paal) if (p.v && p.v < 1) {
        p.v = min(1, p.v + dt / 1.25);
        const a = 1.52 * p.v ** 2.2;
        p.m.quaternion.setFromAxisAngle(new c7.T.Vector3(p.dz, 0, -p.dx), a).multiply(new c7.T.Quaternion().setFromAxisAngle(new c7.T.Vector3(0, 1, 0), p.yaw));
        if (p.v >= 1) S.shake = max(S.shake, 0.5);
      }
    },
    // where somebody stands in the back
    plek(S, i) {
      const [a, b] = [[-0.42, 1.25], [0.42, 1.3], [0.0, 2.2], [0.45, 2.3]][i % 4];
      const c = cos(S.yaw);
      const s = sin(S.yaw);
      return { x: S.x + c * a + s * b, z: S.z - s * a + c * b, y: land(S.x, S.z) + 0.84 + (S.liftY || 0) + S.car.sus.position.y };
    },
    mensen(dt, S) {
      const car = S.car;
      const nu = S.wie.slice([0, 3, 6, 7][S.fase], [3, 6, 7, 7][S.fase]);
      let i = 0;
      for (const q of nu) {
        const f = q.f;
        const d = hypot(q.f.x - S.x, q.f.z - S.z);
        if (q.st === "wacht") {
          const w = atan2(-(S.x - f.x), -(S.z - f.z));
          if (d < 60) f.yaw = w;
          f.pose = d < 26 && abs(car.v) < 6 ? "ren" : "zwaai";
          if (d < 20 && abs(car.v) < 6) (f.x += ((S.x - f.x) / d) * 4.6 * dt), (f.z += ((S.z - f.z) / d) * 4.6 * dt), (f.ph += dt * 11);
          f.y = land(f.x, f.z);
          if (d < 3.1 && abs(car.v) < 6) {
            q.st = "bak";
            q.t = 0;
            H.say(q.n === "henk" ? "HENK!" : `${q.naam} ZIT ERIN!`, q.txt, 3000, "#a8ffb0");
            if (q.n === "henk") {
              S.fase = S.cp = 3;
              S.hpC = S.hp = min(100, S.hp + 20);
              S.tijd = 0;
              f.on = false;
              S.car.henk.visible = S.brg.visible = true;
              Object.assign(S.tor, { i: 7 });
              const l = hypot(S.tor.x - S.x, S.tor.z - S.z);
              if (l < 95 || l > 130) (S.tor.x = S.x + 10), (S.tor.z = S.z - 118);
            } else if (S.wie[S.tor.i] === q) {
              S.tor.i = S.wie.findIndex((e, j) => j >= [0, 3, 6][S.fase] && j < [3, 6, 7][S.fase] && e.st === "wacht");
              if (S.tor.i < 0) S.tor.i = 99;
              S.tor.t = S.wie[S.tor.i]?.eta || 0;
              S.tor.t = max(S.tor.t, 30);
            }
          }
        } else if (q.st === "bak") {
          const p = this.plek(S, i++);
          Object.assign(f, p, { yaw: S.yaw + (i === 3 ? 0.3 : 0), pose: S.torD < 110 ? "bang" : "staan", on: true });
        }
      }
      // at the shelter
      const bij = hypot(S.x - (KEL.x - 9), S.z - KEL.z) < 11;
      const vol = nu.filter((q) => q.st === "bak");
      if (S.fase < 2 && bij && abs(car.v) < 4 && vol.length) {
        if (vol.length < nu.length && !S.said["half" + vol.length + S.fase]) c7.once(S, "half" + vol.length + S.fase, `${vol.length} GERED!`, "Er staan er nog meer te zwaaien", 1800, "#a8ffb0");
        for (const q of vol) (q.st = "loopt"), S.uit.push(q);
        if (nu.every((q) => q.st !== "wacht")) {
          S.fase++;
          S.cp = S.fase;
          S.hpC = S.hp = min(100, S.hp + 18);
          const o = S.tor;
          o.i = [0, 3, 6][S.fase];
          o.t = S.wie[o.i].eta + 6;
          // out of sight he comes back from another side
          const v = [0, [60, -330], [-60, -430]][S.fase];
          o.nx = v;
          H.say(S.fase === 1 ? "3 GERED! NOG 4" : "6 GERED! MAAR WAAR IS HENK?!", S.fase === 1 ? "Mary, Bob en Hank van de pomp" : "Hij zit nog in de diner! Naar het noorden!", 3800, "#ffd98a");
        }
      } else if (S.fase === 3 && bij && abs(car.v) < 7) {
        S.ein = 0.001;
        S.klaar = 0.001;
        S.cp = 0;
        H.say("NAAR BINNEN!", "", 1200, "#a8ffb0");
        L.win(8.2);
      }
      for (const q of S.uit) {
        const f = q.f;
        const dx = KEL.x - 1.6 - f.x;
        const dz = KEL.z - f.z;
        const l = hypot(dx, dz);
        f.pose = "ren";
        f.yaw = atan2(-dx, -dz);
        f.ph += dt * 11;
        f.y = land(f.x, f.z);
        if (l > 0.6) (f.x += (dx / l) * 5 * dt), (f.z += (dz / l) * 5 * dt);
        else (q.st = "veilig"), (f.on = false);
      }
      S.uit = S.uit.filter((q) => q.st === "loopt");
    },
    // from inside the shelter: the truck goes up, the doors go shut
    einde(dt, S, t) {
      S.ein += dt;
      S.klaar += dt;
      const k = S.ein;
      const y = land(KEL.x, KEL.z);
      if (k < 0.7) {
        S.car.v *= Math.exp(-dt * 5);
        S.x += -sin(S.yaw) * S.car.v * dt;
        S.z += -cos(S.yaw) * S.car.v * dt;
      } else {
        if (S.cam.parent !== S.camH) {
          S.camH.add(S.cam);
          S.cam.position.set(0, 0, 0);
          S.kel.visible = false;
          for (const { g } of S.deur) (g.position.x = KEL.x - 1.5), g.scale.set(1, 1.07, 1.05);
          S.poort.visible = true;
          S.yaw = 0.5;
          S.x = 7.5;
          S.z = KEL.z + 1.5;
          S.tor.x = -46;
          S.tor.z = KEL.z - 34;
          S.car.sus.visible = true;
          S.car.henk.visible = false;
          H.say("Net op tijd…", "", 1500, "#ffd98a");
        }
        const s = sm(0.7, 4, k);
        S.camH.position.set(KEL.x + 1.2 + 0.5 * s, y + 1.45, KEL.z + 0.1);
        S.camH.rotation.set(0, PI / 2 + 0.05, 0);
        S.cam.rotation.set(0.06 + 0.16 * sm(1.6, 3.6, k), 0, 0);
        S.tor.x = c7.lerp(-46, -14, sm(0.7, 5.5, k));
        S.tor.z = c7.lerp(KEL.z - 34, KEL.z - 9, sm(0.7, 5.5, k));
        S.shake = max(S.shake, 0.35 * sm(0.7, 3, k));
        const u = max(0, k - 1.7);
        S.liftY = 1.6 * u * u;
        S.liftP = 0.35 * u;
        S.liftR = 0.55 * u * u;
        S.yaw += dt * 1.3 * u;
        S.x -= dt * u * 2.2;
        S.brg.position.set(0.40, 1.2 + u * 0.4, -0.34);
      }
      this.zet(S, dt);
      S.car.view(dt, {});
      const dk = 1 - sm(4.4, 5.6, k); // 1 = open
      for (const { g, s } of S.deur) g.rotation.y = -PI / 2 + s * 1.95 * (k > 0.7 ? dk : 1);
      if (k > 5.7 && !S.said.uit) {
        S.said.uit = 1;
        H.say("IEDEREEN GERED!", "Henk: “Mijn burger! Hij heeft MIJN BURGER!”", 4000, "#a8ffb0");
        S.shake = 1;
      }
      S.wind.put(S.tor.x, S.tor.z, t, 0.62);
      this.wereld(dt, S, t, 1);
    },
    after(dt, S) {
      if (S.ein) return this.einde(dt, S, S.t);
      if (S.dood) S.dood += dt;
      if (S.lift) {
        S.lift += dt;
        const u = S.lift;
        S.liftY = 2.4 * u * u;
        S.liftP = 0.25 * u;
        S.liftR = 0.4 * u;
        S.yaw += dt * 1.6 * min(1, u);
        S.shake = max(S.shake, 0.6);
      } else S.car.v *= Math.exp(-dt * 2);
      S.x += -sin(S.yaw) * S.car.v * dt * (S.lift ? 0 : 1);
      S.z += -cos(S.yaw) * S.car.v * dt * (S.lift ? 0 : 1);
      this.zet(S, dt);
      S.car.view(dt, {});
      this.wereld(dt, S, S.t);
    },
    idle(t, S, dt) {
      this.wereld(dt, S, t);
    },
    wereld(dt, S, t, ein) {
      const T = c7.T;
      const c = S.cam.getWorldPosition(new T.Vector3());
      if (!S.lift && !S.ein) S.liftY = S.liftP = S.liftR = 0;
      if (!ein) {
        S.brg.position.set(0.40, 1.20, -0.34);
        for (const { g, s } of S.deur) g.rotation.y = -PI / 2 + s * 1.95 * (S.uit.length || (S.fase === 3 && hypot(S.x - KEL.x, S.z - KEL.z) < 40) ? 1 : 0.55);
      }
      const o = S.tor;
      if (o.nx && dt) {
        // to his next starting place while you are not looking that way
        o.x = c7.ease(o.x, o.nx[0], 0.5, dt);
        o.z = c7.ease(o.z, o.nx[1], 0.5, dt);
        if (hypot(o.x - o.nx[0], o.z - o.nx[1]) < 60) o.nx = null;
      }
      if (!ein) S.wind.put(o.x, o.z, t);
      S.wind.U.dens.value = S.scene.fog.density * 0.55;
      const D = new T.Object3D();
      for (const q of S.orbD) {
        const a = q.a + (t * q.w * 16) / q.r;
        const b = o.x + sin(t * 0.55 + (q.y / 300) * 5) * 9 * (q.y / 300);
        D.position.set(b + cos(a) * q.r * (0.7 + q.y / 160), q.y + 2 * sin(t * 2 + q.k), o.z + sin(a) * q.r * (0.7 + q.y / 160));
        D.rotation.set(t * 3 + q.k, a, t * 4);
        D.scale.set(q.s, q.s * 2, q.s * 2);
        D.updateMatrix();
        S.orb.setMatrixAt(q.i, D.matrix);
      }
      S.orb.instanceMatrix.needsUpdate = true;
      for (const k of S.koeO) {
        const a = k.a + t * k.w;
        Object.assign(k, { x: o.x + cos(a) * k.r, z: o.z + sin(a) * k.r, y: k.y0 + 5 * sin(t * 0.7 + k.a), yaw: -a, pit: t * 1.3 + k.a, rol: t * 1.7 });
      }
      S.koe.draw(t);
      for (const g of S.geb) {
        if (g.rad) g.rad.rotation.z = -t * (3 + 6 * (S.zuig || 0));
        if (g.weg && g.weg < 6) {
          g.weg += dt;
          const u = g.weg;
          g.m.position.set(g.x + (o.x - g.x) * min(1, u * 0.35), land(g.x, g.z) + 7 * u * u, g.z + (o.z - g.z) * min(1, u * 0.35));
          g.m.rotation.set(0.3 * u, g.yaw + u * 1.6, 0.35 * u);
          g.m.scale.setScalar(max(0.05, 1 - u * 0.2));
          if (u > 4.6) g.m.visible = false;
        } else if (!g.weg) g.m.scale.setScalar(1);
      }
      if (dt) {
        // dust around the foot of the funnel, straw in the wind
        for (let i = 0; i < 2; i++) if (R() < dt * 30) {
          const a = R() * 6.3;
          const r = 14 + R() * 26;
          S.stof.add({ x: o.x + cos(a) * r, y: 1 + R() * 6, z: o.z + sin(a) * r, vx: -sin(a) * 22, vy: 3 + R() * 7, vz: cos(a) * 22, drag: 0.5, life: 2.4, size: 5, grow: 5, col: [0.36, 0.30, 0.21], a: 0.42, cell: (R() * 4) | 0 });
        }
        if (R() < dt * 34) {
          const a = R() * 6.3;
          const l = hypot(o.x - c.x, o.z - c.z) || 1;
          const v = 13 + 14 * (S.zuig || 0);
          S.spat.add({ x: c.x + cos(a) * 13 - ((o.x - c.x) / l) * 8, y: 0.4 + R() * 4, z: c.z + sin(a) * 13 - ((o.z - c.z) / l) * 8, vx: ((o.x - c.x) / l) * v, vy: 0.4 + R(), vz: ((o.z - c.z) / l) * v, grav: 0.4, life: 1.6, size: 0.04 + R() * 0.05, col: [0.34, 0.27, 0.14], a: 1, cell: 8 + ((R() * 3) | 0), spin: 9 });
        }
      }
      const l = hypot(o.x - c.x, o.z - c.z) || 1;
      const p0 = S.camP || c;
      const cv = { x: 0, y: 0, z: 0 };
      if (dt > 0 && c.distanceTo(p0) < 5) (cv.x = (c.x - p0.x) / dt), (cv.z = (c.z - p0.z) / dt);
      S.camP = c;
      S.regen.update(dt, { x: ((o.x - c.x) / l) * 9, y: -13, z: ((o.z - c.z) / l) * 9 }, cv);
      c7.follow(S, new T.Vector3(c.x - sin(S.yaw) * 20, 0, c.z - cos(S.yaw) * 20));
      S.stof.update(dt);
      S.spat.update(dt);
      S.folk.draw(t);
      S.lods.forEach((q) => q.lod(c));
      const sees = S.ein > 0.7;
      S.dr.visible = !S.paal.some((p) => p.v && hypot(p.x - c.x, p.z - c.z) < 160) && !sees;
    },
    draw(ctx, S) {
      const W = G.W;
      if (!S.ein) H.bar(ctx, 14, 30, 110, "PICK-UP", S.hp / 100, S.hp > 45 ? "#7fe08a" : S.hp > 22 ? "#ffd05a" : "#ff6a55");
      if (S.ended || S.ein) return;
      const nu = S.wie.slice([0, 3, 6, 7][S.fase], [3, 6, 7, 7][S.fase]);
      const wacht = nu.filter((q) => q.st === "wacht");
      const q = S.wie[S.tor.i]?.st === "wacht" ? S.wie[S.tor.i] : wacht[0];
      const doel = q ? { x: q.f.x, z: q.f.z, n: q.naam } : { x: KEL.x - 9, z: KEL.z, n: "SCHUILKELDER" };
      const d = hypot(doel.x - S.x, doel.z - S.z);
      H.panel(ctx, W / 2 - 140, 10, 280, 46, 0.62);
      H.text(ctx, doel.n, W / 2 + 16, 29, 14, q ? "#ffd98a" : "#a8ffb0", "center", 800);
      const tt = Math.ceil(S.tor.t);
      H.text(ctx, q ? (d < 24 && abs(S.car.v) > 5 ? "STOPPEN!" : `${Math.round(d)} m  ·  tornado over ${tt} s`) : S.fase === 3 ? `${Math.round(d)} m  ·  tornado ${Math.round(S.torD || 0)} m achter je` : `${Math.round(d)} m`, W / 2 + 16, 47, 11, q && tt < 14 ? "#ff7a5a" : "#fff", "center", 600);
      ctx.save();
      ctx.translate(W / 2 - 112, 33);
      ctx.rotate(atan2(doel.x - S.x, -(doel.z - S.z)) + S.yaw);
      ctx.fillStyle = q ? "#ffd98a" : "#a8ffb0";
      ctx.beginPath();
      ctx.moveTo(0, -16);
      ctx.lineTo(10, 11);
      ctx.lineTo(0, 5);
      ctx.lineTo(-10, 11);
      ctx.fill();
      ctx.restore();
      if (S.fase < 2) H.text(ctx, `LAADBAK ${nu.filter((e) => e.st === "bak").length}/3   ·   GERED ${S.wie.filter((e) => e.st === "veilig" || e.st === "loopt").length}/7`, W / 2, 72, 11, "#fff", "center", 600);
      // the map
      const s = 0.155;
      const mw = 104;
      const mh = 136;
      const mx = 14 + mw / 2;
      const my = 52 + mh / 2;
      ctx.save();
      ctx.fillStyle = "rgba(14,18,14,0.62)";
      ctx.fillRect(mx - mw / 2, my - mh / 2, mw, mh);
      ctx.beginPath();
      ctx.rect(mx - mw / 2, my - mh / 2, mw, mh);
      ctx.clip();
      ctx.strokeStyle = "rgba(235,225,190,0.7)";
      for (const [x0, z0, x1, z1, , a] of WEG) {
        ctx.lineWidth = a ? 2.4 : 1.4;
        ctx.beginPath();
        ctx.moveTo(mx + x0 * s, my + z0 * s);
        ctx.lineTo(mx + x1 * s, my + z1 * s);
        ctx.stroke();
      }
      const dot = (x, z, c, r) => {
        ctx.fillStyle = c;
        ctx.beginPath();
        ctx.arc(mx + x * s, my + z * s, r, 0, 7);
        ctx.fill();
      };
      ctx.fillStyle = "#a8ffb0";
      ctx.fillRect(mx + KEL.x * s - 3, my + KEL.z * s - 3, 6, 6);
      for (const e of wacht) dot(e.f.x, e.f.z, e === q ? "#ffb030" : "#ffe6a8", e === q ? 3.4 : 2.4);
      const ox = mx + S.tor.x * s;
      const oz = my + S.tor.z * s;
      ctx.strokeStyle = "#ff5a48";
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      for (let i = 0; i < 26; i++) {
        const a = i * 0.55 + S.t * 5;
        ctx.lineTo(ox + cos(a) * i * 0.27, oz + sin(a) * i * 0.27);
      }
      ctx.stroke();
      ctx.translate(mx + S.x * s, my + S.z * s);
      ctx.rotate(-S.yaw);
      ctx.fillStyle = "#fff";
      ctx.beginPath();
      ctx.moveTo(0, -5.5);
      ctx.lineTo(3.6, 4);
      ctx.lineTo(-3.6, 4);
      ctx.fill();
      ctx.restore();
    },
    status: (S) => (S.ein ? "Veilig!" : ["3 mensen ophalen", "Nog 3 mensen", "Henk redden!", "Wegwezen!"][S.fase || 0]),
  }));
})();
