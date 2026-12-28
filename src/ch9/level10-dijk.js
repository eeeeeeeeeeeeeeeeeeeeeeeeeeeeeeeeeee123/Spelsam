// Chapter 9, level 10 (80 years): home. The dike leaks, the dike breaks, a rescue boat through your own street,
// an old ship into the gap, and then the cake with eighty candles.
(() => {
  const c7 = G.c7;
  const H = c7.hud;
  const R = Math.random;
  const { sin, cos, PI, abs, min, max, hypot, atan2, exp } = Math;
  const sm = (a, b, x) => c7.smooth(a, b, x);
  const DZ = -100; // the middle of the dike
  const TOP = 5.6;
  const GAT = 35; // the middle of the gap
  const ZEE = 4.75;
  const VLOED = 2.3; // how high it gets in the street
  const FEEST = { x: 0, z: 900 };
  // the holes along the edge of the dike
  const LEK = [-7, 8, -15];
  // through the town
  const WEG = [[0, -84], [0, 21], [88, 21], [88, 98], [4, 98]];
  const RIJ = [
    ["rij1", -13.5, -50, 1], ["rij2", -13.5, -11, 1], ["rij3", 13.5, -48, -1], ["rij1", 13.5, -9, -1], ["rij3", -13.5, 30, 1],
    ["rij2", 10, 34.5, 2], ["rij1", 49, 34.5, 2], ["rij2", 37, 7.5, 0], ["rij3", 76, 7.5, 0],
    ["rij1", 101.5, 21, -1], ["rij2", 101.5, 60, -1], ["rij3", 101.5, 99, -1], ["rij2", 74.5, 58.5, 1],
    ["rij3", 59, 84.5, 0], ["rij1", 20, 84.5, 0], ["rij2", 98, 111.5, 2], ["rij1", 59, 111.5, 2], ["rij3", 20, 111.5, 2],
  ];
  const KERK = { x: -34, z: 98 };
  const WIE = [
    { n: "vrouw", naam: "JUF ANNIE", soort: "dak", op: "bushokje", x: 5.4, z: -44, yaw: PI / 2, y: 2.81, t: 34, txt: "“Ik heb jou nog leren lezen!” (Dat was 74 jaar geleden.)" },
    { n: "heer", naam: "OPA GERRIT", soort: "drijf", x: -4, z: 0, t: 32, txt: "“Is het al koffietijd?”" },
    { n: "man", naam: "BAKKER BAS", soort: "dak", op: "busje", x: 42, z: 15.2, yaw: PI / 2, y: 2.52, t: 42, txt: "“De krentenbollen drijven door de straat!”" },
    { n: "dame", naam: "MIEKE", soort: "drijf", x: 74, z: 25, t: 34, txt: "“Zwemmen was morgen pas!”" },
    { n: "schaap", naam: "WOLLIE HET SCHAAP", soort: "dak", op: "schuurdak", x: 92.5, z: 58, yaw: 0.4, y: 2.86, t: 36, txt: "“Bèèèh.”" },
    { n: "agent", naam: "AGENT DIRK", soort: "drijf", x: 48, z: 98, t: 34, txt: "“U vaart te hard. Dank u wel.”" },
  ];
  // where they sit in the boat
  const STOEL = [[0.52, -1.75], [-0.56, -2.62], [0.56, -2.62], [0.0, -2.68], [0.02, -3.35], [0.03, -1.82]];
  const DING = [
    ["auto1", 3.5, -18, 1.9], ["kliko", -5, -30, 0.6], ["boomstam", -1.5, 9, 1.7], ["kliko", 4.5, 14, 0.6], ["auto2", 24, 27.8, 1.9], ["kliko", 33, 21, 0.6], ["boomstam", 57, 18.5, 1.7],
    ["auto3", 82.5, 33, 1.9], ["kliko", 91, 44, 0.6], ["boomstam", 86.5, 70, 1.7], ["auto1", 92, 88, 1.9], ["kliko", 77, 101, 0.6], ["auto2", 66, 93, 1.9], ["boomstam", 34, 100.5, 1.7], ["kliko", 24, 95, 0.6], ["kliko", 87, 26, 0.6],
  ];
  // what hangs low across the street: x, z, turned, what
  const LAAG = [[0, -24, 0, "loopbrug"], [59, 21, 1, "kabel"], [88, 76, 0, "loopbrug"], [30, 98, 1, "kabel"]];
  // out at sea: marks and things that drift
  const TON = [[-168, -146], [-120, -134], [-72, -141], [-28, -124]];
  const ZOOI = [["container", -146, -138, 3.4], ["boomstam", -136, -147, 2.2], ["container", -98, -144, 3.4], ["boomstam", -92, -128, 2.2], ["schuurdak", -56, -131, 2.4], ["container", -44, -143, 3.4], ["boomstam", -14, -133, 2.2], ["schuurdak", -112, -152, 2.4]];
  const n1 = (x, z) => 0.5 * sin(x * 0.11 + 1.3 * sin(z * 0.09)) + 0.3 * sin(z * 0.19 + x * 0.07) + 0.2 * sin(x * 0.4 + z * 0.3);
  const dijk = (z) => min(TOP, TOP - (abs(z - DZ) - 2.6) / 2.45);
  const land = (x, z) => {
    let y = max(z < DZ ? -5 : 0, dijk(z));
    if (z < -60) y = min(y, c7.lerp(-1.6, 99, sm(9.5, 13.5, abs(x - GAT))) + 0.2 * abs(z - DZ) * sm(12, 40, abs(z - DZ)));
    if (z > DZ) y = max(y, 3.9 * sm(1.25, 0.72, hypot((x - KERK.x) / 34, (z - KERK.z) / 27)));
    return y + (abs(z - DZ) > 18 && hypot(x, z - 40) > 190 ? 0.4 * n1(x / 3, z / 3) : 0);
  };
  // how high the water stands: the same sum as in the shader
  const golf = (x, z, t) => 0.5 * sin(x * 0.22 + t * 1.1 + 1.2 * sin(z * 0.13)) + 0.3 * sin(z * 0.31 - t * 1.5 + x * 0.11) + 0.2 * sin((x + z) * 0.47 + t * 2.1);

  class Vloed {
    constructor(S) {
      const T = c7.T;
      const n = 150;
      const g = S.track(new T.PlaneGeometry(2, 2, n, n).rotateX(-PI / 2));
      const p = g.attributes.position;
      const k = (u) => Math.sign(u) * (abs(u) * 60 + abs(u) ** 5 * 1500);
      for (let i = 0; i < p.count; i++) p.setXYZ(i, k(p.getX(i)), 0, k(p.getZ(i)));
      const m = S.track(new T.MeshStandardMaterial({ color: 0xffffff, roughness: 0.12, metalness: 0, envMap: S.scene.environment, envMapIntensity: 0.8 }));
      if (S.scene.environmentRotation) m.envMapRotation.copy(S.scene.environmentRotation);
      const tx = c7.tex("water");
      this.U = { uT: { value: 0 }, uL: { value: new T.Vector4(ZEE, -3, 0.5, 0.06) }, uG: { value: new T.Vector3(0, 0, 0) }, uK: { value: 0 }, uF: { value: new T.Vector2(0, 1) }, wc: { value: tx.c }, wn: { value: tx.n } };
      c7.hook(m, "vloed", (sh) => {
        Object.assign(sh.uniforms, this.U);
        sh.vertexShader = sh.vertexShader
          .replace("#include <common>", `#include <common>
uniform float uT, uK; uniform vec4 uL; uniform vec3 uG; varying vec4 vQ;
float gv(vec2 p){ return 0.5 * sin(p.x * 0.22 + uT * 1.1 + 1.2 * sin(p.y * 0.13)) + 0.3 * sin(p.y * 0.31 - uT * 1.5 + p.x * 0.11) + 0.2 * sin((p.x + p.y) * 0.47 + uT * 2.1); }
float hv(vec2 p){ float s = smoothstep(${DZ - 5}.0, ${DZ + 9}.0, p.y); float gt = uK * exp(-pow((p.x - ${GAT}.0) / 11.0, 2.0)) * exp(-pow((p.y - ${DZ + 4}.0) / 11.0, 2.0));
 float far = 1.0 - 0.85 * smoothstep(120.0, 500.0, distance(p, cameraPosition.xz));
 return mix(uL.x, uL.y, s) + mix(uL.z, uL.w, s) * gv(p) * far + gt * (0.35 * sin(p.y * 1.1 - uT * 7.0) + 0.2 * sin(p.x * 1.7 + uT * 5.0)) + uG.y * exp(-pow((p.y - uG.x) / 2.6, 2.0)) * (0.8 + 0.2 * sin(p.x * 0.4)) * smoothstep(60.0, 30.0, abs(p.x - uG.z)); }`)
          .replace("#include <beginnormal_vertex>", "vec2 wp = (modelMatrix * vec4(position, 1.0)).xz; float w0 = hv(wp); vec3 objectNormal = normalize(vec3(-(hv(wp + vec2(0.4, 0.0)) - w0) / 0.4, 1.0, -(hv(wp + vec2(0.0, 0.4)) - w0) / 0.4));")
          .replace("#include <begin_vertex>", `vec3 transformed = vec3(position.x, w0, position.z); vQ = vec4(wp, uK * exp(-pow((wp.x - ${GAT}.0) / 10.0, 2.0)) * smoothstep(${DZ - 9}.0, ${DZ - 1}.0, wp.y) * smoothstep(${DZ + 46}.0, ${DZ + 8}.0, wp.y) + smoothstep(0.35, 1.4, uG.y * exp(-pow((wp.y - uG.x) / 2.0, 2.0))), smoothstep(${DZ - 4}.0, ${DZ + 4}.0, wp.y));`);
        sh.fragmentShader = sh.fragmentShader
          .replace("#include <common>", "#include <common>\nuniform sampler2D wc, wn; uniform float uT; uniform vec2 uF; varying vec4 vQ; float gF;")
          .replace("#include <map_fragment>", `vec2 fu = vQ.xy * 0.11; vec2 fl = mix(vec2(0.25, 0.12), uF, vQ.w) * uT * 0.07;
 float f1 = texture2D(wc, fu - fl).r; float f2 = texture2D(wc, fu * 0.47 + vec2(0.37, 0.1) - fl * 0.6).r; float f3 = texture2D(wc, fu * 2.6 - fl * 2.2).r;
 float am = clamp(0.30 - 0.14 * vQ.w + vQ.z * 0.85, 0.0, 1.0); gF = clamp(smoothstep(1.0 - am * 0.92, 1.25 - am * 0.75, f1 * 0.6 + f2 * 0.5 + f3 * 0.2), 0.0, 0.94);
 diffuseColor.rgb = mix(mix(vec3(0.022, 0.036, 0.036), vec3(0.060, 0.056, 0.040), vQ.w), vec3(0.62, 0.66, 0.66), gF);`)
          .replace("#include <roughnessmap_fragment>", "float roughnessFactor = mix(0.09, 0.75, gF);")
          .replace("#include <normal_fragment_maps>", `{ vec2 a = texture2D(wn, fu * 1.4 - fl * 1.4).rg - 0.5; vec2 b = texture2D(wn, fu * 3.3 - fl * 2.6 + 0.5).rg - 0.5; vec2 q = a + b * 0.8; normal = normalize(normal + mat3(viewMatrix) * vec3(-q.x, 0.0, -q.y) * 0.9 / (1.0 + length(vViewPosition) * 0.03)); }`);
      });
      this.m = new T.Mesh(g, m);
      this.m.frustumCulled = false;
      this.m.receiveShadow = true;
      S.scene.add(this.m);
      this.g = { z: 0, a: 0, x: 0 };
    }
    // the height at a place
    y(x, z, t) {
      const { x: a, y: b, z: c, w: d } = this.U.uL.value;
      const s = sm(DZ - 5, DZ + 9, z);
      return c7.lerp(a, b, s) + c7.lerp(c, d, s) * golf(x, z, t) + this.g.a * exp(-(((z - this.g.z) / 2.6) ** 2)) * sm(60, 30, abs(x - this.g.x));
    }
    update(t, c) {
      this.U.uT.value = t;
      this.U.uG.value.set(this.g.z, this.g.a, this.g.x);
      this.m.position.set(Math.round(c.x), 0, Math.round(c.z));
    }
  }

  const L = (G.c9level10 = c7.walkLevel({
    title: "Level 10: De dijk (80 jaar)",
    intro: `<b>Nederland. Weer thuis, en morgen word je 80!</b> Maar het stormt, het water staat hoger dan ooit, en de dijk lekt.<br>
      Leg <b>zandzakken</b> in de gaten (<b>spatie</b> = pakken en neerleggen) en <b>buk met C of B</b> als er een golf overheen slaat.<br>
      Daarna: met de reddingsboot je eigen straat in, en één laatste kans om het gat te dichten. <b>Pijltjes</b> = lopen, varen, sturen.`,
    needs: { tex: ["grass", "r_kassei", "dirt", "asphalt", "water", "wood", "bark", "fabric", "leather", "concrete", "z_baksteen", "z_stuc", "z_stoppel", "z_golf", "z_staal", "r_blok"], packs: ["r_holland", "z_stad", "cars", "flora", "r_mens_a", "r_mens_b", "r_mens_c", "r_mens_d", "r_mens_f", "z_wapens", "z_bloed", "z_vlieg"], sky: "storm" },
    fov: 72,
    near: 0.05,
    far: 5000,

    build(S) {
      const T = c7.T;
      c7.light(S, { sky: "storm", horizon: true, haze: 6, density: 0.0021, sunI: 0.7, envI: 0.95, expo: 0.95, disc: 0, shadowSize: 34, ground: [0.06, 0.07, 0.06] });
      S.sat = 0.86;
      S.tint = [0.94, 1.0, 1.04];
      const rnd = c7.rng(80);
      const A = "r_holland";
      const put = (name, x, y, z, ry = 0, pack = A, par) => {
        const m = c7.model(pack, name);
        m.position.set(x, y, z);
        m.rotation.y = ry;
        m.traverse((o) => o.isMesh && (o.castShadow = o.receiveShadow = true));
        (par || S.scene).add(m);
        return m;
      };
      S.put = put;
      const mat = c7.terrainMat({ layers: [{ tex: "grass", uv: 0.35, far: 0.13, tint: [0.95, 1.0, 0.72] }, { tex: "r_kassei", uv: 0.45, far: 0.2 }, { tex: "dirt", uv: 0.35, far: 0.15, tint: [0.7, 0.62, 0.5] }], sv: false, bump: 1 });
      const w = (x, z, Q) => {
        const d = min(...WEG.slice(1).map(([x1, z1], i) => {
          const [x0, z0] = WEG[i];
          return max(abs(x - c7.clamp(x, min(x0, x1), max(x0, x1))), abs(z - c7.clamp(z, min(z0, z1), max(z0, z1))));
        }));
        Q[1] = z > DZ + 10 ? sm(10.5, 9.5, d) : 0;
        Q[2] = max(sm(14, 11, abs(x - GAT)) * sm(30, 16, abs(z - DZ)), z < DZ - 8 ? 1 : 0) * (1 - Q[1]);
        Q[0] = 1 - Q[1] - Q[2];
      };
      c7.ground(S, { x0: -70, z0: -124, x1: 130, z1: -76, step: 1, block: 40, mat, h: land, w });
      c7.ground(S, { x0: -230, z0: -124, x1: 130, z1: 204, step: 3, block: 60, mat, h: (x, z) => (x > -69 && z < -78 ? -12 : land(x, z)), w });
      c7.ground(S, { x0: -1500, z0: -180, x1: 1500, z1: 1500, step: 30, block: 40, mat, h: (x, z) => (x > -220 && x < 120 && z > -120 && z < 195 ? -12 : -0.3 + n1(x / 5, z / 5) * 0.4), w });
      for (const s of [-1, 1]) {
        const pr = new T.Shape([[-17, 0], [17, 0], [2.6, TOP], [-2.6, TOP]].map(([a, b]) => new T.Vector2(a, b)));
        const g = S.track(new T.ExtrudeGeometry(pr, { depth: 900, bevelEnabled: false }).rotateY(PI / 2));
        const m = new T.Mesh(g, S.track(new T.MeshStandardMaterial({ color: 0x4a5a30, roughness: 1 })));
        m.position.set(s > 0 ? 129 : -1129, 0, DZ);
        S.scene.add(m);
      }
      S.zee = new Vloed(S);

      // ------------------------------------------------ on the dike
      const road = S.track(new T.PlaneGeometry(1, 2.9).rotateX(-PI / 2));
      const rm = S.track(new T.MeshStandardMaterial({ color: 0x3c3a36, roughness: 0.95 }));
      for (const [x0, x1] of [[-900, GAT - 13], [GAT + 13, 900]]) {
        const m = new T.Mesh(road, rm);
        m.scale.x = x1 - x0;
        m.position.set((x0 + x1) / 2, TOP + 0.03, DZ);
        m.receiveShadow = true;
        S.scene.add(m);
      }
      S.prop = put("prop", GAT, 0, DZ);
      S.stapel = put("stapel", 0, TOP, DZ + 1.7);
      S.lamp = [-14, 3, 16].map((x) => {
        put("werklamp", x, TOP, DZ + 2.2, PI);
        const l = new T.PointLight(0xffd9a0, 26, 15, 1.4);
        l.position.set(x, TOP + 1.95, DZ + 1.9);
        S.scene.add(l);
        return l;
      });
      S.zak = LEK.map((x) => [0, 1].map((i) => put("zandzak", x + (i ? 0.05 : -0.02), TOP - 0.1 + i * 0.17, DZ - 2.35 + i * 0.05, PI / 2 * 0 + i * 0.2, A)));
      S.zak.flat().forEach((m) => m.scale.set(2.0, 1.25, 1.5));
      // the mill, the houses, the church
      S.molen = put("molen", -58, 0, -62, PI - 0.5);
      S.wiek = c7.model(A, "wieken");
      S.wiek.position.set(0, 15.4, 4.9);
      S.wiek.rotation.y = PI;
      S.molen.rotation.y = 0.5;
      S.molen.add(S.wiek);
      const per = {};
      S.box = [];
      for (const [n, x, z, k] of RIJ) {
        (per[n] ||= []).push(c7.mtx(x, 0, z, [0, PI / 2, PI, -PI / 2][k === -1 ? 3 : k], 1));
        const q = abs(k) === 1 ? [4.6, 18.9] : [18.9, 4.6];
        S.box.push({ x0: x - q[0], x1: x + q[0], z0: z - q[1], z1: z + q[1] });
      }
      for (const n in per) S.scene.add(c7.instances(c7.model("z_stad", n), per[n]));
      put("kerk", KERK.x - 6, 3.6, KERK.z, PI / 2, "z_stad");
      S.box.push({ x0: 124, x1: 200, z0: -90, z1: 200 });
      const lt = [];
      for (const [x, z] of [[-8.2, -64], [8.2, -30], [-8.2, -4], [8.2, 12], [28, 29], [64, 13], [80, 44], [96.5, 74], [70, 106], [40, 90], [14, 106]]) lt.push(c7.mtx(x, 0, z, 0, 1));
      S.scene.add(c7.instances(c7.model("z_stad", "lantaarn"), lt));
      const bo = [];
      for (let i = 0; i < 60; i++) {
        const x = -210 + rnd() * 320;
        const z = -72 + rnd() * 260;
        if (S.box.some((b) => x > b.x0 - 5 && x < b.x1 + 5 && z > b.z0 - 5 && z < b.z1 + 5) || w4(x, z) < 14 || hypot(x - KERK.x, z - KERK.z) < 20 || hypot(x + 58, z + 62) < 12) continue;
        bo.push(c7.mtx(x, land(x, z) - 0.1, z, rnd() * 6, 0.8 + rnd() * 0.5));
      }
      S.lods = [c7.scatter({ near: c7.model("flora", "loof1"), far: c7.model("flora", "loof_ver"), items: bo, cell: 60, lod: 90, max: 900 })];
      S.lods.forEach((l) => S.scene.add(l));

      // ------------------------------------------------ what floats and hangs in the street
      S.ding = DING.map(([n, x, z, r], i) => ({ n, x0: x, z0: z, x, z, r, ph: i * 1.7, yaw: rnd() * 6, m: put(n, x, 0, z, 0, n.startsWith("auto") ? "cars" : A) }));
      S.laag = LAAG.map(([x, z, k, n]) => {
        if (n === "loopbrug") return { x, z, k, n, m: put(n, x, 0, z, k ? PI / 2 : 0) };
        const v = [];
        for (let i = 0; i <= 20; i++) v.push(new T.Vector3(x, 3.52 + 0.45 * ((i / 10 - 1) ** 2), z - 9.4 + i * 0.94));
        const m = new T.Mesh(S.track(new T.TubeGeometry(new T.CatmullRomCurve3(v), 30, 0.045, 6)), S.track(new T.MeshStandardMaterial({ color: 0x0a0a0a, roughness: 0.6 })));
        S.scene.add(m);
        const l = new T.PointLight(0x9fc8ff, 0, 9, 1.6);
        l.position.set(x, 3.6, z);
        S.scene.add(l);
        return { x, z, k, n, m, l };
      });
      S.folk = new c7.Folk(S, ["vrouw", "heer", "man", "dame", "agent", "regen", "regenv", "cowboy", "boerin", "ranger", "indier2", "ober", "toerist"], 4);
      S.schaap = put("schaap", 0, 0, 0);
      S.wie = WIE.map((q) => ({ ...q, f: q.n === "schaap" ? { on: true, pose: "staan", schaap: 1 } : S.folk.add({ n: q.n }), m: q.op ? put(q.op, q.x, q.op === "schuurdak" ? 2.2 : 0, q.z, q.yaw) : put("kliko", q.x, 0, q.z) }));
      S.wie.filter((q) => q.op && q.op !== "schuurdak").forEach((q) => S.box.push({ x0: q.x - (q.op === "busje" ? 2.8 : 1.0), x1: q.x + (q.op === "busje" ? 2.8 : 1.0), z0: q.z - (q.op === "busje" ? 1.0 : 2.2), z1: q.z + (q.op === "busje" ? 1.0 : 2.2) }));
      S.help = [["regen", 3.4, -101.4, 0.4], ["regenv", -14, -100.6, 2.2], ["regen", 14, -100.4, -2]].map(([n, x, z, yaw]) => S.folk.add({ n, x, z, y: TOP, yaw, x0: x }));

      // ------------------------------------------------ you: on foot, in the boat, in the wheelhouse
      S.solid = [{ x: 0, z: DZ + 1.9, r: 1.5, top: TOP + 0.7 }];
      S.acts = [
        { x: 0, z: DZ + 1.2, r: 2.9, label: "PAK EEN ZANDZAK", on: () => S.fase === 0 && !S.draag && S.dicht < 3, do: () => this.pak(S) },
        ...LEK.map((x, i) => ({ x, z: DZ - 2.0, r: 2.4, label: "LEG NEER", on: () => S.fase === 0 && S.draag && S.lek[i] < 2, do: () => this.leg(S, i) })),
      ];
      S.rects = [{ x0: -23, x1: 20, z0: DZ - 2.5, z1: DZ + 3.2 }];
      S.me = new c7.Avon(S, { eye: 1.6, duck: 1.0, speed: 2.9, jump: 4.7, grav: 13, heal: 4, ground: () => TOP + 0.04 });
      S.scene.add(S.me.rig);
      S.zakH = c7.model(A, "zakhand");
      S.zakH.traverse((o) => o.isMesh && (o.frustumCulled = false));
      S.boot = new c7.Kar(S, { pack: A, name: "vlet", eye: [0, 1.58, 0.12], henk: [-0.46, -0.23, -1.72], look: -0.13, wmax: 0.7 });
      S.schip = new c7.Kar(S, { pack: A, name: "schip", eye: [0, 3.50, 0.30], look: -0.05, wmax: 0.55 });
      S.camG = S.me.rig;
      S.boei = c7.model(A, "boei");
      S.scene.add(S.boei);
      const lg = S.track(new T.BufferGeometry());
      lg.setAttribute("position", new T.BufferAttribute(new Float32Array(14 * 3), 3));
      S.lijn = new T.Line(lg, S.track(new T.LineBasicMaterial({ color: 0xe8dcc0 })));
      S.lijn.frustumCulled = false;
      S.scene.add(S.lijn);
      // at sea
      S.ton = TON.flatMap(([x, z]) => [["ton_g", x, z - 8], ["ton_r", x, z + 8]].map(([n, a, b]) => ({ n, x0: a, z0: b, x: a, z: b, r: 1.2, ph: a, yaw: 0, m: put(n, a, 0, b) })));
      S.zooi = ZOOI.map(([n, x, z, r], i) => ({ n, x0: x, z0: z, x, z, r, ph: i * 2.1, yaw: rnd() * 6, m: put(n, x, 0, z) }));
      const img = c7.pack("common").img.sprites;
      S.mist = new c7.Particles(S, { max: 460, img, grid: 4, near: 0.6 });
      S.spat = new c7.Particles(S, { max: 420, img: c7.pack("z_bloed").img.spat, grid: 4, near: 0.25 });
      S.regen = c7.weather(S, { n: 2100, box: 32, sz: 0.007, col: [0.55, 0.60, 0.64], a: 0.4, clip: [FEEST.x - 8, FEEST.z - 8, FEEST.x + 8, FEEST.z + 8, 9] });
      S.hutL = new T.PointLight(0xffcf90, 0, 5, 1.3);
      S.hutL.position.set(0, 3.65, -0.05);
      S.schip.sus.add(S.hutL);
      S.onDead = () => L.lose((S.why || "Het water was te sterk") + ".", 1.6);
      this.feestzaal(S);
      this.reset(S);
      this.wereld(0, S, 0);
    },

    // the hall with the cake
    feestzaal(S) {
      const T = c7.T;
      const F = (S.zaal = new T.Group());
      F.position.set(FEEST.x, 0, FEEST.z);
      S.scene.add(F);
      const put = (n, x, y, z, ry = 0, pack) => S.put(n, x, y, z, ry, pack || "r_holland", F);
      put("zaal", 0, 0, 0);
      put("vlaggen", 0, 3.28, -4.35);
      put("tafel", 0, 0, 0);
      S.taart = put("taart80", 0, 0.772, 0.05);
      put("ballonnen", -3.1, 0, -1.4, 0, "z_vlieg");
      put("ballonnen", 3.2, 0, -1.2, 2, "z_vlieg");
      // eighty candles
      const pos = [];
      for (const [n, r, y] of [[38, 0.415, 0.162], [27, 0.29, 0.302], [15, 0.165, 0.432]]) for (let i = 0; i < n; i++) pos.push([cos((i / n) * 2 * PI + r * 9) * r, y, sin((i / n) * 2 * PI + r * 9) * r]);
      S.kaars = pos;
      const g = S.track(new T.CylinderGeometry(0.0055, 0.0055, 0.085, 7).translate(0, 0.042, 0));
      const im = new T.InstancedMesh(g, S.track(new T.MeshStandardMaterial({ roughness: 0.5 })), 80);
      const kl = [0xe85a7a, 0x4a9ad8, 0xf0c040, 0x6ac070].map((c) => new T.Color(c));
      pos.forEach(([x, y, z], i) => (im.setMatrixAt(i, c7.mtx(x, y, z, 0, 1)), im.setColorAt(i, kl[i % 4])));
      im.frustumCulled = false;
      S.taart.add(im);
      const fg = S.track(new T.SphereGeometry(0.008, 8, 8).scale(1, 2.3, 1).translate(0, 0.016, 0));
      S.vlam = new T.InstancedMesh(fg, S.track(new T.MeshBasicMaterial({ color: new T.Color(4.2, 2.3, 0.7) })), 80);
      S.vlam.frustumCulled = false;
      S.taart.add(S.vlam);
      S.kl = new T.PointLight(0xffb060, 0, 7, 1.4);
      S.kl.position.set(0, 1.75, 0.2);
      F.add(S.kl);
      S.zl = [-1.8, 1.8, 0].map((x) => {
        const l = new T.PointLight(0xffe2b8, 0, 12, 1.2);
        l.position.set(x, 2.75, x ? -0.5 : 2.2);
        F.add(l);
        return l;
      });
      const wie = [["henk", 1.35, -1.15], ["vrouw", -1.35, -1.2], ["heer", -0.55, -1.35], ["man", 0.42, -1.4], ["dame", -2.0, -0.75], ["agent", 2.15, -0.95], ["cowboy", -2.75, -1.95], ["boerin", -1.85, -2.3], ["ranger", -0.95, -2.45], ["indier2", 0.05, -2.55], ["ober", 0.95, -2.4], ["toerist", 1.85, -2.2], ["regenv", 2.8, -1.9]];
      S.zf = new c7.Folk(S, wie.map((q) => q[0]), 1);
      S.gast = wie.map(([n, x, z]) => S.zf.add({ n, x: FEEST.x + x, y: 0, z: FEEST.z + z, yaw: atan2(x, z - 1.6), sc: 1 }));
      S.hoed = S.gast.map((p, i) => {
        const m = c7.model("r_holland", "hoedje");
        m.scale.setScalar(1.05);
        m.rotation.set(0.05 * sin(i * 3), i, 0.09 * sin(i * 2));
        S.scene.add(m);
        return m;
      });
      S.zs = S.put("schaap", 2.75, 0, -0.25, -0.9, "r_holland", F);
      S.camF = new T.Group();
      S.scene.add(S.camF);
    },

    // ------------------------------------------------ start
    cam(S, wie) {
      const g = wie === "me" ? S.me.rig : wie === "feest" ? S.camF : S[wie].head;
      if (S.cam.parent !== g) {
        g.add(S.cam);
        S.cam.position.set(0, 0, 0);
        S.cam.rotation.set(0, 0, 0);
      }
      S.boot.rig.visible = wie === "boot";
      S.schip.rig.visible = wie === "schip";
    },
    reset(S) {
      const c = S.cp || 0; // 0 dike, 1 boat, 2 ship, 3 ship close by, 4 cake
      const f = S.me;
      Object.assign(S, { fase: [0, 1, 2, 2, 3][c], tijd: 0, nat: 0, why: "", klaar: 0, dood: 0, draag: 0, dicht: 0, lek: [0, 0, 0], druk: 0.12, golfT: 7, golfS: 0, breek: 0, over: 0, duik: 0, nu: 0, gooi: null, sluit: 0, uit: 0, blaas: 0, taartT: 0, gered: 0, log: S.log || {}, said: c ? S.said || {} : {}, tel: WIE[0].t });
      f.put(5, DZ + 0.2, PI / 2);
      f.hp = c ? max(f.hp || 0, 70) : 100;
      f.dead = 0;
      f.o.jump = 0;
      const U = S.zee.U;
      U.uL.value.set(ZEE, c ? VLOED : -3, 0.5, 0.07);
      U.uK.value = c && c < 4 ? 1 : 0;
      S.zee.g.a = 0;
      S.prop.visible = !c;
      S.prop.position.set(GAT, 0, DZ);
      S.prop.rotation.set(0, 0, 0);
      S.wie.forEach((q) => {
        q.st = c > 1 ? "weg" : "wacht";
        Object.assign(q.f, { x: q.x, z: q.z, y: q.y || 0, yaw: 0, pose: q.soort === "dak" ? "zwaai" : "bang", on: c < 2 });
        q.k = 0;
      });
      for (const l of [S.ding, S.ton, S.zooi]) l.forEach((d) => ((d.x = d.x0), (d.z = d.z0), (d.hit = 0)));
      S.help.forEach((p) => (p.on = !c));
      Object.assign(S.boot, { v: 0, w: 0, steer: 0 });
      Object.assign(S.schip, { v: c > 1 ? 5 : 0, w: 0, steer: 0 });
      S.b = { x: 0, z: -74, yaw: PI };
      S.s = c === 3 ? { x: -62, z: -138, yaw: -PI / 2 } : { x: -215, z: -146, yaw: -PI / 2 };
      S.uitB = Array(80).fill(0);
      S.mist.clear();
      S.spat.clear();
      c7.post.u.fade.value = 0;
      S.zaal.visible = c === 4;
      this.licht(S);
      this.cam(S, ["me", "boot", "schip", "schip", "feest"][c]);
      if (c === 4) this.naarFeest(S);
    },
    licht(S) {
      const z = S.fase === 3;
      S.tint = z ? [1.10, 1.0, 0.86] : [0.94, 1.0, 1.04];
      S.sat = z ? 1.05 : 0.86;
      S.zl.forEach((l) => (l.intensity = z ? 24 : 0));
      S.kl.intensity = z ? 5 : 0;
      S.hutL.intensity = S.fase === 2 ? 3.2 : 0;
      S.lamp.forEach((l) => (l.intensity = S.fase === 0 ? 26 : 0));
      S.regen.mesh.visible = !z;
      S.zee.m.visible = !z;
      S.gast.forEach((p) => (p.on = z));
      S.hoed.forEach((m) => (m.visible = z));
    },
    begin(S) {
      const c = S.cp || 0;
      if (!c) H.say("DE DIJK LEKT!", "Pak een zandzak bij de stapel en leg hem in het gat", 3800, "#ffd98a");
      else if (c === 1) H.say("RED JE STRAAT!", "6 bewoners zitten vast. Volg de pijl", 3200, "#ffd98a");
      else if (c < 4) H.say("HET SCHIP IN HET GAT!", "Vaar tussen de tonnen door, naar het gat in de dijk", 3600, "#ffd98a");
    },

    // ------------------------------------------------ small things
    au(S, n, why, txt, sub) {
      const f = S.me;
      if (S.nat > 0 || f.dead || S.dood || S.klaar || S.breek || S.sluit || S.over) return false;
      S.nat = 1.1;
      S.why = why;
      S.log[why] = (S.log[why] || 0) + n;
      f.hurt(n / 1.35, null);
      S.shake = 1.2;
      c7.flash(0.6, 0.05, 0.03, 0.28);
      if (!f.dead) H.say(txt, sub || "", 1200, "#ff9a7a");
      return true;
    },
    weg(S, msg) {
      if (S.dood || S.klaar) return;
      S.dood = 0.001;
      L.lose(msg, 1.6);
    },
    schuim(S, x, y, z, n, k = 1, v = 1) {
      for (let i = 0; i < n; i++) {
        S.mist.add({ x: x + (R() - 0.5) * 3 * k, y: y + R() * 0.6 * k, z: z + (R() - 0.5) * 1.6 * k, vx: (R() - 0.5) * 3 * v, vy: (1 + R() * 4) * v, vz: (R() - 0.3) * 4 * v, grav: 6, drag: 0.6, life: 0.8 + R() * 0.8, size: 0.35 * k, grow: 1.5 * k, col: [0.62, 0.67, 0.70], a: 0.36, cell: (R() * 4) | 0 });
        if (i % 2) S.spat.add({ x: x + (R() - 0.5) * 3 * k, y, z: z + (R() - 0.5) * 1.6 * k, vx: (R() - 0.5) * 4 * v, vy: (2 + R() * 5) * v, vz: (R() - 0.3) * 5 * v, grav: 9.8, drag: 0.1, life: 1.2, size: 0.05 + R() * 0.07, col: [0.62, 0.68, 0.72], a: 0.8, cell: 8 + ((R() * 3) | 0), spin: 4 });
      }
    },
    bukken(dt, S) {
      const d = G.held.block || (G.keys || {}).KeyC;
      S.duik = c7.ease(S.duik, d ? 1 : 0, 9, dt);
      return S.duik;
    },
    action(S) {
      if (S.dood || S.klaar || S.over) return;
      if (S.fase === 0) S.me.space();
      else if (S.fase === 1) this.doe(S);
      else if (S.fase === 2) this.stuurOm(S);
      else if (S.taartT > 1.2 && S.blaas <= 0 && S.uit < 80) (S.blaas = 0.9), (S.blies = 0);
    },

    // ------------------------------------------------ 1: the dike
    pak(S) {
      S.draag = 1;
      S.shake = 0.2;
      c7.once(S, "pak", "NAAR HET GAT!", "Waar het water overheen loopt", 1800, "#ffd98a");
    },
    leg(S, i) {
      S.draag = 0;
      S.lek[i]++;
      this.schuim(S, LEK[i], TOP + 0.2, DZ - 2.4, 6, 0.5, 0.5);
      if (S.lek[i] === 2) {
        S.dicht++;
        H.say(S.dicht < 3 ? "DICHT!" : "HET HOUDT!", S.dicht < 3 ? `Nog ${3 - S.dicht} gat${S.dicht < 2 ? "en" : ""}` : "Henk: “Zie je wel? Niks aan de… wat kraakt daar?”", S.dicht < 3 ? 1200 : 2800, "#a8ffb0");
        if (S.dicht === 3) S.breek = 0.001;
      } else H.say("NOG ÉÉN ZAK", "", 900, "#ffd98a");
    },
    dijk(dt, S, t) {
      const f = S.me;
      const inp = {};
      const g = S.zee.g;
      if (S.breek) return this.breuk(dt, S, t);
      S.druk = min(1, S.druk + dt * (0.0105 - 0.0022 * S.dicht));
      if (S.druk >= 1) return this.weg(S, "De dijk brak voordat de gaten dicht waren.");
      if (S.draag) inp.slow = 0.25;
      // a wave over the top: first the call, then the water
      S.golfT -= dt;
      if (S.golfT < 0 && !S.golfS) (S.golfS = 0.001), H.say("GOLF! BUKKEN!", "Houd C of B vast", 1300, "#ff9a6a");
      if (S.golfS) {
        S.golfS += dt;
        const u = S.golfS;
        g.x = f.x;
        g.z = c7.lerp(DZ - 24, DZ + 2, c7.clamp(u / 1.75, 0, 1));
        g.a = 2.5 * sm(0, 0.7, u) * sm(2.7, 1.8, u);
        if (u > 1.45 && u - dt <= 1.45) {
          for (let i = -4; i < 5; i++) this.schuim(S, f.x + i * 2.2, TOP + 0.4, DZ - 2.2, 9, 1.2, 1.25);
          S.shake = 0.8;
          if (f.crouch < 0.3 && !(G.held.block || (G.keys || {}).KeyC)) {
            if (S.draag) S.draag = 0;
            this.au(S, 22, "Van de dijk gespoeld", "KLETS! OMVER GESPOELD", "Bukken bij een golf! (C of B)");
            f.z = min(DZ + 2.4, f.z + 1.1);
            f.lz = f.z;
          }
        }
        if (u > 2.8) (S.golfS = 0), (g.a = 0), (S.golfT = 5.5 + R() * 3);
      }
      LEK.forEach((x, i) => {
        const k = 2 - S.lek[i];
        if (k > 0 && R() < dt * 14 * k) S.mist.add({ x: x + (R() - 0.5) * 1.6, y: TOP + 0.15, z: DZ - 2.4, vx: (R() - 0.5), vy: 0.8 + R(), vz: 2.4 + R() * 2, grav: 5, drag: 0.4, life: 0.9, size: 0.3, grow: 0.8, col: [0.6, 0.65, 0.68], a: 0.32, cell: (R() * 4) | 0 });
        if (k > 0 && R() < dt * 20 * k) S.spat.add({ x: x + (R() - 0.5) * 1.8, y: TOP + 0.1, z: DZ - 2.4, vx: (R() - 0.5) * 1.5, vy: 1 + R() * 2, vz: 2 + R() * 3, grav: 9.8, life: 0.9, size: 0.05 + R() * 0.06, col: [0.6, 0.66, 0.7], a: 0.8, cell: 8 + ((R() * 3) | 0), spin: 3 });
      });
      f.update(dt, inp);
    },
    breuk(dt, S, t) {
      const f = S.me;
      S.breek += dt;
      const u = S.breek;
      const a = atan2(-(GAT - f.x), -(DZ + 5 - f.z));
      f.crouch *= exp(-dt * 6);
      if (u > 2.4) {
        const e = atan2(sin(a - f.yaw), cos(a - f.yaw));
        f.yaw += e * min(1, dt * 4);
        f.pitch = c7.ease(f.pitch, -0.30, 4, dt);
        // you run to it, and see it go
        f.x = c7.ease(f.x, 15.5, 1.5, dt);
        f.z = c7.ease(f.z, DZ + 1.4, 1.5, dt);
        S.shake = max(S.shake, 0.9);
        c7.once(S, "breekt", "DE DIJK BREEKT!!!", "", 3000, "#ff6a4a");
      } else if (u > 1.6) S.shake = max(S.shake, 0.4);
      const k = sm(2.9, 6.2, u);
      S.prop.position.set(GAT, -6.4 * k * k, DZ + 10 * k * k);
      S.prop.rotation.set(0.5 * k * k, 0.12 * k, 0.05 * k);
      S.prop.visible = k < 0.98;
      S.zee.U.uK.value = sm(3.2, 5.2, u);
      S.zee.U.uL.value.y = c7.lerp(-1.2, 1.7, sm(3.3, 8.2, u));
      if (u > 2.9 && R() < dt * 34) this.schuim(S, GAT + (R() - 0.5) * 20, TOP - 1 - 3 * k, DZ + R() * 10, 4, 2.6, 1.6);
      S.help.forEach((p, i) => u > 3 + i * 0.2 && ((p.pose = "ren"), (p.yaw = PI / 2), (p.x -= dt * 4.6), (p.ph += dt * 11)));
      f.apply(dt, { oy: 2.6 * sm(2.6, 4.6, u) });
      f.v = 0;
      if (u > 6.6 && !S.over) this.wissel(S, 1);
    },
    // black, and on in the next part
    wissel(S, naar) {
      S.over = 0.001;
      S.naar = naar;
    },
    overgang(dt, S) {
      const was = S.over;
      S.over += dt;
      const u = S.over;
      c7.post.u.fade.value = u < 0.9 ? sm(0, 0.85, u) : 1 - sm(1.1, 2.0, u);
      if (was < 1.0 && u >= 1.0) {
        S.cp = S.naar;
        S.me.hp = min(100, S.me.hp + 25);
        const hp = S.me.hp;
        const o = S.over;
        this.reset(S);
        S.me.hp = hp;
        S.over = o;
        c7.post.u.fade.value = 1;
        this.begin(S);
      }
      if (u > 2) (S.over = 0), (c7.post.u.fade.value = 0);
    },

    // ------------------------------------------------ 2: the boat
    stroom(S, x, z) {
      // the water runs along the streets, away from the gap
      let b = 1e9;
      const o = { x: 0, z: 0, d: 0, i: 0 };
      for (let i = 1; i < WEG.length; i++) {
        const [x0, z0] = WEG[i - 1];
        const [x1, z1] = WEG[i];
        const l = hypot(x1 - x0, z1 - z0);
        const u = c7.clamp(((x - x0) * (x1 - x0) + (z - z0) * (z1 - z0)) / (l * l), 0, 1);
        const d = hypot(x - x0 - (x1 - x0) * u, z - z0 - (z1 - z0) * u);
        if (d < b) (b = d), (o.x = (x1 - x0) / l), (o.z = (z1 - z0) / l), (o.d = d), (o.i = i);
      }
      const k = [0, 1.7, 1.4, 1.2, 0.7][o.i];
      o.x *= k;
      o.z *= k;
      return o;
    },
    vaar(dt, S, t) {
      const Hd = G.held;
      const K = G.keys || {};
      const b = S.b;
      const k = S.boot;
      const st = (Hd.right || K.KeyD ? 1 : 0) - (Hd.left || K.KeyA ? 1 : 0);
      const v0 = k.v;
      k.v += ((Hd.up ? 4.6 * max(0, 1 - k.v / 9.5) : 0) - (Hd.down ? (k.v > 0 ? 5.5 : 2.6 * max(0, 1 + k.v / 2.6)) : 0) - k.v * 0.34) * dt;
      k.acc = (k.v - v0) / max(dt, 1e-3);
      k.steer = c7.ease(k.steer, st, 5, dt);
      k.w = c7.ease(k.w, k.steer * (0.55 + 0.75 * min(1, abs(k.v) / 5)) * (k.v < -0.4 ? -1 : 1), 5, dt);
      b.yaw -= k.w * dt;
      const s = this.stroom(S, b.x, b.z);
      S.zee.U.uF.value.set(s.x, s.z);
      b.x += (-sin(b.yaw) * k.v + s.x) * dt;
      b.z += (-cos(b.yaw) * k.v + s.z) * dt;
      this.stoot(dt, S);
      this.laagT(dt, S, t);
      this.redden(dt, S, t);
      if (k.v > 2 && R() < dt * 26) this.schuim(S, b.x - sin(b.yaw) * 3.6 + (R() - 0.5), VLOED + 0.1, b.z - cos(b.yaw) * 3.6, 1, 0.5, 0.35 + k.v * 0.05);
      this.bootZet(dt, S, t);
    },
    bootZet(dt, S, t) {
      const b = S.b;
      const W = S.zee;
      const fx = -sin(b.yaw);
      const fz = -cos(b.yaw);
      const a = W.y(b.x + fx * 2.2, b.z + fz * 2.2, t);
      const c = W.y(b.x - fx * 1.6, b.z - fz * 1.6, t);
      const y = max((a + c) / 2 + 0.27, land(b.x + fx * 2.5, b.z + fz * 2.5) + 0.35);
      b.y = b.y === undefined || !dt ? y : c7.ease(b.y, y, 7, dt);
      S.boot.pose(b.x, b.y, b.z, b.yaw, atan2(a - c, 3.8) * 1.5 + 0.010 * S.boot.v + 0.012 * sin(t * 1.9), 0.022 * sin(t * 1.35) - S.boot.w * 0.05);
      S.boot.view(dt, { rough: 0.6, look: 0 });
      S.boot.head.position.y -= S.duik * 0.86;
      S.boot.head.rotation.x += S.duik * 0.10;
    },
    // walls and things that float
    stoot(dt, S) {
      const b = S.b;
      const k = S.boot;
      for (const e of [2.7, 0.2, -1.2]) {
        const r = e > 2 ? 0.7 : 1.05;
        for (const q of S.box) {
          const x = b.x - sin(b.yaw) * e;
          const z = b.z - cos(b.yaw) * e;
          const cx = c7.clamp(x, q.x0, q.x1);
          const cz = c7.clamp(z, q.z0, q.z1);
          let nx = x - cx;
          let nz = z - cz;
          let l = hypot(nx, nz);
          if (l > r) continue;
          if (l < 1e-3) {
            const [d, a, c] = [[x - q.x0, -1, 0], [q.x1 - x, 1, 0], [z - q.z0, 0, -1], [q.z1 - z, 0, 1]].sort((m, n) => m[0] - n[0])[0];
            (nx = a), (nz = c), (l = -d);
          } else (nx /= l), (nz /= l);
          b.x += nx * (r - l);
          b.z += nz * (r - l);
          const fr = abs(nx * -sin(b.yaw) + nz * -cos(b.yaw));
          if (abs(k.v) * fr > 2.6) this.au(S, min(18, abs(k.v) * fr * 2.2), "De reddingsboot is lek", "BONK!", "Rustig bij de huizen"), (k.bump = 2);
          k.v *= 1 - fr * fr * min(1, dt * 9); // slide along the wall, do not stick to it
          b.yaw -= (nx * cos(b.yaw) - nz * sin(b.yaw)) * 1.5 * dt * (e > 1 ? 1 : e < 0 ? -0.5 : 0);
        }
        for (const q of S.ding) {
          const x = b.x - sin(b.yaw) * e - q.x;
          const z = b.z - cos(b.yaw) * e - q.z;
          const l = hypot(x, z) || 1;
          const m = r + q.r - l;
          if (m <= 0) continue;
          const zw = q.r > 1;
          q.x -= (x / l) * m * (zw ? 0.45 : 0.9);
          q.z -= (z / l) * m * (zw ? 0.45 : 0.9);
          b.x += (x / l) * m * (zw ? 0.55 : 0.1);
          b.z += (z / l) * m * (zw ? 0.55 : 0.1);
          const fr = abs((x / l) * -sin(b.yaw) + (z / l) * -cos(b.yaw));
          if (abs(k.v) * fr > 2.4 && !q.hit) {
            q.hit = 1.5;
            this.au(S, zw ? min(20, 5 + abs(k.v) * 1.9) : 5, "De reddingsboot is lek", zw ? (q.n[0] === "a" ? "EEN AUTO!" : "EEN BOOMSTAM!") : "Een kliko!", "");
            this.schuim(S, q.x, VLOED, q.z, 8, 0.9, 0.7);
            k.bump = 2.2;
            k.v *= zw ? 0.4 : 0.8;
          }
        }
      }
      if (b.z < -78) b.z = -78;
    },
    laagT(dt, S, t) {
      const b = S.b;
      this.bukken(dt, S);
      S.bukT = 0;
      for (const q of S.laag) {
        const d = q.k ? b.x - q.x : b.z - q.z;
        const e = q.k ? abs(b.z - q.z) : abs(b.x - q.x);
        const v = q.k ? -sin(b.yaw) : -cos(b.yaw);
        const a = -d * Math.sign(v || 1); // how far ahead
        if (e > 11) continue;
        if (abs(v) > 0.4 && a > -0.9 && a < 13) S.bukT = max(0.01, a);
        if (a > -0.2 && a < (q.n === "kabel" ? 0.5 : 1.1) && S.duik < 0.6) {
          if (q.n === "kabel") this.au(S, 24, "Stroomkabel geraakt", "BZZZZT!", "Bukken onder de kabel! (C of B)");
          else this.au(S, 20, "Hoofd gestoten aan de brug", "BONK! JE HOOFD!", "Bukken onder de brug! (C of B)");
          S.boot.bump = 2;
        }
      }
      void t;
    },
    // the next one who needs help
    redden(dt, S, t) {
      const b = S.b;
      const q = S.wie.find((e) => e.st === "wacht");
      const n = S.wie.filter((e) => e.st === "wacht").length;
      S.doel = q;
      S.kan = null;
      if (q) {
        S.tel -= dt;
        if (S.tel <= 0) return this.weg(S, q.n === "schaap" ? "Te laat! Wollie is weggezwommen. (Schapen kunnen best goed zwemmen.)" : `Te laat! ${q.naam} dreef weg. (Een andere boot vond ze gelukkig, maar jij was te traag.)`);
      }
      // anyone near can be helped, in any order
      let best = 1e9;
      for (const e of S.wie) {
        if (e.st !== "wacht") continue;
        const dx = e.f.x - b.x;
        const dz = e.f.z - b.z;
        const d = hypot(dx, dz);
        const h = (dx * -sin(b.yaw) + dz * -cos(b.yaw)) / d;
        if (d > best) continue;
        if (e.soort === "dak" && d < 6.4) (best = d), (S.kan = { e, d, ok: abs(S.boot.v) < 3.4, label: abs(S.boot.v) < 3.4 ? "SPRING MAAR!" : "Eerst langzamer…" });
        if (e.soort === "drijf" && d < 17 && h > 0.80) (best = d), (S.kan = { e, d, ok: !S.gooi, label: "GOOI DE REDDINGSBOEI!" });
      }
      const g = S.gooi;
      if (g) {
        g.t += dt;
        const hand = this.plek(S, 0.35, -1.0, 1.25);
        if (g.st === "vlieg") {
          const k = min(1, g.t / 0.75);
          S.boei.position.set(c7.lerp(hand.x, g.x, k), c7.lerp(hand.y, VLOED + 0.08, k) + 2.0 * sin(k * PI), c7.lerp(hand.z, g.z, k));
          S.boei.rotation.set(0.5 * sin(k * PI), k * 9, 0.4 * sin(k * PI));
          if (k >= 1) {
            this.schuim(S, g.x, VLOED, g.z, 5, 0.5, 0.5);
            g.st = "trek";
            g.t = 0;
            if (g.e) H.say("HEBBES!", "Trekken!", 900, "#a8ffb0");
            else H.say("MIS!", "Stuur de boot recht op ze af", 900, "#ff9a7a");
          }
        } else {
          const k = min(1, g.t / (g.e ? 1.5 : 0.8));
          const p = this.plek(S, 0.9, -1.3, 0.2);
          S.boei.position.set(c7.lerp(g.x, p.x, k), VLOED + 0.08, c7.lerp(g.z, p.z, k));
          if (g.e) Object.assign(g.e.f, { x: S.boei.position.x, z: S.boei.position.z });
          if (k >= 1) {
            if (g.e) this.binnen(S, g.e);
            S.gooi = null;
          }
        }
      }
      for (const e of S.wie) if (e.st === "spring") {
        e.k += dt / 0.8;
        const p = this.zit(S, e);
        const k = min(1, e.k);
        Object.assign(e.f, { x: c7.lerp(e.x, p.x, k), y: c7.lerp(e.y, p.y, k) + 0.9 * sin(k * PI), z: c7.lerp(e.z, p.z, k), pose: "hoera" });
        if (k >= 1) this.binnen(S, e);
      }
      // everybody in: to the church
      if (!n && !S.wie.some((e) => e.st === "spring") && b.x < 8 && b.z > 86) {
        H.say("ALLEMAAL GERED!", "Maar het water blijft komen. Het gat moet dicht… met een SCHIP!", 3600, "#a8ffb0");
        this.wissel(S, 2);
      } else if (b.x < 3 && b.z > 86 && n) {
        c7.once(S, "terug" + ((t / 6) | 0), "ER MIST NOG IEMAND!", "Keer om, volg de pijl", 1600, "#ffd98a");
        b.x = max(b.x, 1);
      }
    },
    binnen(S, e) {
      e.st = "boot";
      e.f.pose = "zit";
      S.boot.bump = 1.2;
      S.gered++;
      const q = S.wie.find((w) => w.st === "wacht");
      if (q) S.tel = max(q.t, min(S.tel, 12) + q.t * 0.75);
      H.say(`${e.naam} IS AAN BOORD!`, e.txt, 3000, "#a8ffb0");
    },
    doe(S) {
      const k = S.kan;
      if (S.gooi) return;
      if (k?.ok && k.e.soort === "dak") (k.e.st = "spring"), (k.e.k = 0);
      else {
        const b = S.b;
        const e = k?.e.soort === "drijf" ? k.e : null;
        S.gooi = { t: 0, st: "vlieg", e, x: e ? e.f.x : b.x - sin(b.yaw) * 12, z: e ? e.f.z : b.z - cos(b.yaw) * 12 };
        S.shake = 0.25;
      }
    },
    // a place in the boat, in the world
    plek(S, x, z, y) {
      const m = S.boot.tilt;
      S.boot.rig.updateMatrixWorld(true);
      return new c7.T.Vector3(x, y, z).applyMatrix4(m.matrixWorld);
    },
    zit(S, e) {
      const [x, z] = STOEL[S.wie.indexOf(e)];
      return this.plek(S, x, z, e.n === "schaap" ? 0.12 : -0.22 + (z < -3 ? 0.1 : 0));
    },

    // ------------------------------------------------ 3: the ship
    stuur(dt, S, t) {
      const s = S.s;
      const k = S.schip;
      const Hd = G.held;
      const K = G.keys || {};
      if (S.sluit) return this.sluiten(dt, S, t);
      const st = (Hd.right || K.KeyD ? 1 : 0) - (Hd.left || K.KeyA ? 1 : 0);
      const v0 = k.v;
      const wil = Hd.up ? 7.6 : Hd.down ? 3.4 : 5.6;
      k.v += c7.clamp(wil - k.v, -1.1, 0.9) * dt;
      k.acc = (k.v - v0) / max(dt, 1e-3);
      // heavy: it takes a while before she listens
      k.steer = c7.ease(k.steer, st, 2.6, dt);
      k.w = c7.ease(k.w, k.steer * 0.27, 1.3, dt);
      s.yaw -= k.w * dt;
      s.yaw = c7.clamp(s.yaw, -PI / 2 - 0.85, -PI / 2 + 0.85);
      const zuig = sm(75, 12, abs(GAT - 8 - s.x)) * sm(-160, -112, s.z);
      s.x += (-sin(s.yaw) * k.v + zuig * 0.6) * dt;
      s.z += (-cos(s.yaw) * k.v + 0.55 + zuig * 1.1) * dt;
      s.z = max(s.z, -178);
      // on the dike
      const boeg = s.z - cos(s.yaw) * 17;
      if (max(s.z, boeg) > DZ - 9.4 && s.x < GAT - 34) {
        this.au(S, 20, "Op de dijk gelopen", "WE LOPEN VAST!", "Naar links, weg van de dijk!");
        s.yaw -= dt * -0.35;
        s.z -= dt * 5;
      } else s.z = min(s.z, DZ - 11.5);
      for (const q of [...S.zooi, ...S.ton]) {
        if (q.hit) continue;
        for (const e of [18, 12, 6, 0]) {
          const x = s.x - sin(s.yaw) * e - q.x;
          const z = s.z - cos(s.yaw) * e - q.z;
          if (hypot(x, z) < q.r + (e > 15 ? 1.4 : 2.7)) {
            q.hit = 9;
            q.vx = -(x / hypot(x, z)) * 3;
            q.vz = -(z / hypot(x, z)) * 3;
            this.au(S, q.n === "container" ? 26 : q.n === "ton_r" || q.n === "ton_g" ? 8 : 16, "Het schip is lek gevaren", q.n === "container" ? "KRAAAK! EEN CONTAINER" : "BONK!", "Vaar eromheen");
            this.schuim(S, q.x, ZEE, q.z, 12, 1.6, 1);
            k.bump = 1.5;
            k.v *= 0.7;
            break;
          }
        }
      }
      // time to turn her in
      S.raak = s.x > GAT - 17 && s.x < GAT - 0.5;
      if (s.x > GAT - 48) c7.once(S, "bijna", "BIJNA BIJ HET GAT!", "Spatie = stuur om, als de meter groen is", 2400, "#ffd98a");
      if (s.x > -66) S.cp = max(S.cp, 3);
      if (s.x > GAT + 1) return this.weg(S, "Voorbij het gat gevaren! Het water stroomt verder.");
      if (k.v > 2 && R() < dt * 22) this.schuim(S, s.x - sin(s.yaw) * 21, ZEE + 0.3, s.z - cos(s.yaw) * 21, 2, 1.3, 0.7);
      this.schipZet(dt, S, t);
    },
    stuurOm(S) {
      if (S.sluit || S.fase !== 2) return;
      if (S.s.x < GAT - 48) return;
      if (S.raak && S.s.z > DZ - 34) {
        S.sluit = 0.001;
        S.s0 = { ...S.s };
        H.say("HOU JE VAST!!!", "", 1600, "#ffd98a");
      } else if (S.raak) c7.once(S, "ver" + ((S.t * 1) | 0), "TE VER VAN DE DIJK!", "Naar rechts, dichter bij het gat", 1200, "#ff9a7a");
      else c7.once(S, "vroeg" + ((S.t * 1) | 0), "NOG NIET!", "Wacht tot de meter groen is", 900, "#ff9a7a");
    },
    sluiten(dt, S, t) {
      const s = S.s;
      const o = S.s0;
      const k = S.schip;
      const was = S.sluit;
      S.sluit += dt;
      const u = S.sluit;
      const e = sm(0, 2.5, u) ** 1.6;
      s.x = c7.lerp(o.x, GAT - 7.6, sm(0, 2.0, u));
      s.z = c7.lerp(o.z, DZ - 0.6, e);
      s.yaw = c7.lerp(o.yaw, -PI / 2, sm(0, 1.8, u));
      k.v = 5 * (1 - sm(0, 2.4, u));
      k.steer = c7.ease(k.steer, u < 2.4 ? 1 : 0, 4, dt);
      k.w = 0.25 * (1 - sm(1.8, 2.5, u));
      s.rol = 0.20 * sm(0.4, 2.2, u) * (1 - 0.72 * sm(2.5, 4.4, u)) + (u > 2.4 ? 0.05 * sin((u - 2.4) * 9) * exp(-(u - 2.4) * 2) : 0);
      if (was < 2.45 && u >= 2.45) {
        S.shake = 2.2;
        k.bump = 3;
        c7.flash(0.9, 0.9, 0.9, 0.25);
        H.say("KRAAAAAAK!", "", 1400, "#ffd98a");
        for (let i = -3; i < 4; i++) this.schuim(S, GAT + i * 4, ZEE, DZ + 3, 14, 2.4, 1.8);
      }
      if (u > 2.4) S.zee.U.uK.value = 1 - sm(2.5, 4.6, u);
      if (u > 4.6) c7.once(S, "gat", "HET GAT IS DICHT!!!", "Henk: “En nu heb ik honger.”", 3200, "#a8ffb0");
      S.kijk = 0.95 * sm(3.4, 5.2, u);
      this.schipZet(dt, S, t);
      if (u > 8 && !S.over) this.wissel(S, 4);
    },
    schipZet(dt, S, t) {
      const s = S.s;
      const W = S.zee;
      const fx = -sin(s.yaw);
      const fz = -cos(s.yaw);
      const kalm = S.sluit ? 1 - sm(1.5, 2.5, S.sluit) : 1;
      const a = W.y(s.x + fx * 14, s.z + fz * 14, t) - ZEE;
      const b = W.y(s.x - fx * 4, s.z - fz * 4, t) - ZEE;
      S.schip.pose(s.x, ZEE - 0.35 + ((a + b) / 2) * 0.8 * kalm, s.z, s.yaw, (atan2(a - b, 18) * 1.6 + 0.018 * sin(t * 0.8)) * kalm, (0.035 * sin(t * 0.62) - S.schip.w * 0.12) * kalm - (s.rol || 0));
      S.schip.view(dt, { rough: 0.3, look: 0 });
      if (S.sluit) S.schip.head.rotation.y -= S.kijk || 0;
    },

    // ------------------------------------------------ 4: the cake
    naarFeest(S) {
      S.fase = 3;
      S.taartT = 0;
      S.camF.position.set(FEEST.x, 1.62, FEEST.z + 2.55);
      S.gast.forEach((p, i) => ((p.pose = i % 3 ? "staan" : "zwaai"), (p.on = true)));
      H.say("LANG ZAL JE LEVEN!", "80 kaarsjes. Diep ademhalen… spatie = blazen", 5000, "#ffd873");
    },
    taart(dt, S, t) {
      S.taartT += dt;
      const b0 = S.blaas;
      S.blaas = max(0, S.blaas - dt);
      const k = sm(0.3, 2.4, S.taartT);
      const b = sin((S.blaas / 0.9) * PI);
      const e = S.uit >= 80 ? sm(0.3, 2.6, S.taartT - S.uitT) : 0;
      S.camF.position.set(FEEST.x + 0.03 * sin(t * 0.7), 1.62 - 0.07 * k - 0.05 * b, FEEST.z + 2.55 - 0.85 * k - 0.16 * b + 0.75 * e);
      S.cam.rotation.set(-0.30 * k - 0.05 * b + 0.32 * e, 0.12 * e * sin((S.taartT - (S.uitT || 0)) * 0.5), 0);
      if (b0 > 0.55 && S.blaas <= 0.55 && !S.blies) {
        S.blies = 1;
        const n = min(80 - S.uit, 21 + ((R() * 8) | 0));
        const l = S.uitB.map((v, i) => [v, i]).filter((q) => !q[0]).sort((p, q) => S.kaars[q[1]][2] - S.kaars[p[1]][2]).slice(0, n);
        for (const [, i] of l) {
          S.uitB[i] = 1;
          const [x, y, z] = S.kaars[i];
          S.mist.add({ x: FEEST.x + x, y: 0.772 + y + 0.1, z: FEEST.z + 0.05 + z, vx: (R() - 0.5) * 0.1, vy: 0.22, vz: -0.25, drag: 0.8, life: 1.8, size: 0.02, grow: 0.10, col: [0.7, 0.7, 0.7], a: 0.35, cell: (R() * 4) | 0 });
        }
        S.uit += n;
        if (S.uit < 80) H.say(`Nog ${80 - S.uit} kaarsjes…`, S.uit < 40 ? "Pffff…" : "Henk: “Schiet op, de taart wordt koud!”", 1500, "#ffd873");
        else {
          S.uitT = S.taartT;
          S.klaar = 0.001;
          S.cp = 0;
          S.gast.forEach((p) => (p.pose = "hoera"));
          H.say("HOERA! 80 JAAR!", "Tien landen, tien rampen, en iedereen is er.", 4200, "#ffd873");
          L.win(8.6);
        }
      }
      if (S.klaar) {
        S.klaar += dt;
        if (S.klaar > 4.4) c7.once(S, "henk", "Henk: “Eindelijk. LEKKER ETEN.”", "Op naar de 90!", 4200, "#ffd873");
        if (R() < dt * 60) S.spat.add({ x: FEEST.x + (R() - 0.5) * 5, y: 3.4, z: FEEST.z + 0.6 - R() * 3, vx: (R() - 0.5) * 0.8, vy: -0.4, vz: (R() - 0.5) * 0.8, grav: 0.6, drag: 0.6, life: 3.4, size: 0.022 + R() * 0.02, col: [[0.9, 0.2, 0.25], [0.2, 0.5, 0.9], [0.95, 0.75, 0.15], [0.2, 0.7, 0.35]][(R() * 4) | 0], a: 1, cell: 8 + ((R() * 3) | 0), spin: 6 });
      }
    },

    // ------------------------------------------------ every picture
    update(dt, S, t) {
      S.tijd += dt;
      S.nat = max(0, S.nat - dt);
      const f = S.me;
      if (S.fase > 0) {
        f.hurtT = max(0, f.hurtT - dt * 1.6);
        S.rust = S.nat > 0 ? 0 : (S.rust || 0) + dt;
        if (S.rust > 5 && f.hp < 60) f.hp = min(60, f.hp + dt * 2.5);
      }
      if (S.over) this.overgang(dt, S);
      if (S.fase === 0) S.over ? this.breuk(dt, S, t) : this.dijk(dt, S, t);
      else if (S.fase === 1) S.over ? this.bootZet(dt, S, t) : this.vaar(dt, S, t);
      else if (S.fase === 2) S.over && !S.sluit ? this.schipZet(dt, S, t) : this.stuur(dt, S, t);
      else this.taart(dt, S, t);
      this.wereld(dt, S, t);
    },
    after(dt, S) {
      const t = S.t;
      const f = S.me;
      if (S.fase === 3) this.taart(dt, S, t);
      else if (S.fase === 0) f.dead ? f.update(dt, {}) : f.apply(dt, {});
      else if (S.fase === 1) (S.boot.v *= exp(-dt)), (S.boot.w *= exp(-dt * 2)), this.bootZet(dt, S, t);
      else (S.schip.w *= exp(-dt)), this.schipZet(dt, S, t);
      this.wereld(dt, S, t);
    },
    idle(t, S, dt) {
      if (S.fase === 0) S.me.apply(dt, {});
      else if (S.fase === 1) this.bootZet(dt, S, t);
      else if (S.fase === 2) this.schipZet(dt, S, t);
      else this.taart(0, S, t);
      this.wereld(dt, S, t);
    },
    wereld(dt, S, t) {
      const T = c7.T;
      const f = S.me;
      const c = S.cam.getWorldPosition(new T.Vector3());
      const W = S.zee;
      if (S.fase === 3) {
        // the hall
        const D = new T.Object3D();
        S.kaars.forEach(([x, y, z], i) => {
          const k = S.uitB[i] ? 0 : 1;
          D.position.set(x, y + 0.085, z);
          D.rotation.set(-0.7 * sin((S.blaas / 0.9) * PI), 0, 0.12 * sin(t * 5 + i));
          D.scale.setScalar(k ? 1 + 0.12 * sin(t * 6 + i * 2) : 0.0001);
          D.updateMatrix();
          S.vlam.setMatrixAt(i, D.matrix);
        });
        S.vlam.instanceMatrix.needsUpdate = true;
        S.kl.intensity = 3 + 4 * (1 - S.uit / 80);
        S.zf.draw(t);
        S.gast.forEach((p, i) => S.hoed[i].position.set(p.x, p.y + (p.n === "cowboy" ? 1.93 : 1.76), p.z));
        S.gast.forEach((p, i) => (S.hoed[i].visible = !["cowboy", "agent", "ranger", "regenv", "henk"].includes(p.n)));
        S.gast.forEach((p, i) => S.klaar && (p.y = 0.06 * max(0, sin(t * 6 + i))));
        S.mist.update(dt);
        S.spat.update(dt);
        c7.follow(S, new T.Vector3(FEEST.x, 0, FEEST.z));
        return;
      }
      W.update(t, c);
      S.wiek.rotation.z = t * 0.9;
      // bags
      S.zak.forEach((l, i) => l.forEach((m, j) => (m.visible = S.lek[i] > j)));
      const h = S.fase === 0 && S.draag && !f.dead;
      if (h && !S.zakH.parent) S.me.rig.add(S.zakH);
      if (!h && S.zakH.parent) S.zakH.parent.remove(S.zakH);
      if (h) S.zakH.position.set(0.012 * sin(f.bob || 0), -0.03 - 0.02 * abs(sin(f.bob || 0)), 0.02);
      S.help.forEach((p, i) => {
        if (!p.on || S.breek > 3) return;
        p.pose = "loop";
        p.arm = p.armL = 0.9;
        const v = 1.3 * Math.sign(sin(t * 0.32 + i * 2));
        p.x = p.x0 + 4 * sin(t * 0.32 + i * 2);
        p.yaw = v > 0 && cos(t * 0.32 + i * 2) ? 0 : 0;
        p.yaw = cos(t * 0.32 + i * 2) > 0 ? -PI / 2 : PI / 2;
        p.ph += dt * 6 * abs(cos(t * 0.32 + i * 2));
        p.y = TOP + 0.04;
      });
      // the street
      const nat = W.U.uL.value.y;
      const straat = S.fase > 0;
      S.ding.forEach((q) => {
        q.hit = max(0, q.hit - dt);
        q.m.visible = straat;
        if (!straat) return;
        const s = S.fase === 1 && dt ? { x: 0.35 * sin(t * 0.25 + q.ph), z: 0.35 * cos(t * 0.21 + q.ph) } : { x: 0, z: 0 };
        q.x += s.x * dt;
        q.z += s.z * dt;
        const y = W.y(q.x, q.z, t);
        q.m.position.set(q.x, y + (q.n[0] === "a" ? -0.95 : q.n === "kliko" ? -0.55 : 0), q.z);
        q.m.rotation.set((q.n[0] === "a" ? 0.16 : q.n === "kliko" ? 0.5 : 0.03) + 0.05 * sin(t * 1.1 + q.ph), q.yaw + 0.2 * sin(t * 0.3 + q.ph), 0.06 * sin(t * 1.3 + q.ph));
      });
      for (const q of [...S.zooi, ...S.ton]) {
        if (q.hit && dt) (q.x += (q.vx || 0) * dt), (q.z += (q.vz || 0) * dt), (q.vx *= exp(-dt)), (q.vz *= exp(-dt));
        const y = W.y(q.x, q.z, t);
        q.m.position.set(q.x, y + (q.n === "container" ? 0.35 : q.n === "schuurdak" ? 0.1 : 0.05), q.z);
        q.m.rotation.set(0.10 * sin(t * 0.9 + q.ph), q.yaw + 0.15 * sin(t * 0.2 + q.ph), 0.10 * sin(t * 1.1 + q.ph));
      }
      for (const q of S.laag) if (q.l) {
        // sparks, without a flickering lamp
        const aan = S.fase === 1 && hypot(q.x - c.x, q.z - c.z) < 40;
        q.l.intensity = aan ? 5 : 0;
        if (aan && R() < dt * 26) S.spat.add({ x: q.x, y: 3.54, z: q.z + (R() - 0.5) * 0.6, vx: (R() - 0.5) * 3, vy: R() * 2.4, vz: (R() - 0.5) * 3, grav: 8, life: 0.7, size: 0.03, col: [0.7, 0.9, 1.6], a: 1, cell: 8 + ((R() * 3) | 0), spin: 9 });
        q.m.visible = straat;
      }
      S.schaap.visible = false;
      S.wie.forEach((e, i) => {
        const g = e.f;
        if (e.m) e.m.visible = e.op ? e.op !== "schuurdak" || straat : straat && (e.st === "wacht");
        if (!straat || S.fase > 1) return void (g.on = false);
        g.on = true;
        if (e.op === "schuurdak") e.m.position.y = nat + 0.02 + 0.05 * sin(t + i);
        if (e.st === "wacht") {
          const w = atan2(-(S.b.x - g.x), -(S.b.z - g.z));
          g.yaw = w;
          if (e.soort === "dak") (g.y = e.y + (e.op === "schuurdak" ? 0.05 * sin(t + i) : 0)), (g.pose = "zwaai");
          else {
            // in the water, arms on the wheelie bin
            const y = W.y(g.x, g.z, t);
            Object.assign(g, { y: y - 1.22, pose: "zwaai", armL: 1.3 });
            e.m.position.set(g.x - sin(w) * 0.42 + cos(w) * -0.25, y - 0.55, g.z - cos(w) * 0.42 + sin(w) * 0.25);
            e.m.rotation.set(0.12 * sin(t * 1.4), w + 0.5, 0.35);
          }
        } else if (e.st === "boot") {
          const p = this.zit(S, e);
          Object.assign(g, { x: p.x, y: p.y, z: p.z, yaw: S.b.yaw + 0.12 * sin(t * 0.4 + i), armL: undefined, pose: "zit" });
        }
        if (g.schaap) {
          S.schaap.visible = true;
          S.schaap.position.set(g.x, g.y, g.z);
          S.schaap.rotation.set(0, g.yaw + (e.st === "boot" ? PI / 2 : PI / 2 + 0.3 * sin(t)), 0);
        }
      });
      S.wie.forEach((e) => e.f.schaap || (e.f.lean = 0));
      const g = S.gooi;
      S.boei.visible = S.lijn.visible = S.fase === 1;
      if (S.fase === 1 && !g) {
        const p = this.plek(S, 0.62, -0.95, 0.62);
        S.boei.position.copy(p);
        S.boei.rotation.set(0.9, S.b.yaw, 0, "YXZ");
      }
      S.lijn.visible = !!g && S.fase === 1;
      if (g) {
        const a = this.plek(S, 0.5, -0.9, 0.9);
        const b = S.boei.position;
        const p = S.lijn.geometry.attributes.position;
        for (let i = 0; i < 14; i++) {
          const k = i / 13;
          p.setXYZ(i, c7.lerp(a.x, b.x, k), c7.lerp(a.y, b.y, k) - 0.5 * sin(k * PI) * (g.st === "vlieg" ? 0.4 : 1), c7.lerp(a.z, b.z, k));
        }
        p.needsUpdate = true;
      }
      // the gap roars
      if (W.U.uK.value > 0.3 && S.fase !== 0 && R() < dt * 26 && hypot(GAT - c.x, DZ - c.z) < 130) this.schuim(S, GAT + (R() - 0.5) * 18, 3.4 + R(), DZ + (R() - 0.3) * 14, 2, 2.4, 1.1);
      const p0 = S.camP || c;
      const cv = { x: 0, y: 0, z: 0 };
      if (dt > 0 && c.distanceTo(p0) < 3) (cv.x = (c.x - p0.x) / dt), (cv.z = (c.z - p0.z) / dt);
      S.camP = c;
      S.regen.update(dt, { x: 2, y: -13, z: 7 }, cv);
      c7.follow(S, new T.Vector3(c.x, 0, c.z));
      S.lods.forEach((l) => l.lod(c));
      S.mist.update(dt);
      S.spat.update(dt);
      S.folk.draw(t);
    },
    pointer(S) {
      if (S.fase === 0 && !S.me.locked && !window.C7_TEST) S.me.click();
      else this.action(S);
    },
    hud: { arm: false, cross: false },
    over(ctx, S) {
      const W = G.W;
      const f = S.me;
      if (f.dead || S.ended || S.over) return;
      const kop = (s, col, k) => {
        H.panel(ctx, W / 2 - 150, G.H * 0.37, 300, 40, 0.62);
        H.text(ctx, s, W / 2, G.H * 0.37 + 19, 15, col, "center", 800);
        ctx.fillStyle = "rgba(255,255,255,0.2)";
        ctx.fillRect(W / 2 - 130, G.H * 0.37 + 28, 260, 5);
        ctx.fillStyle = col;
        ctx.fillRect(W / 2 - 130, G.H * 0.37 + 28, 260 * c7.clamp(k, 0, 1), 5);
      };
      const pijl = (dx, dz, yaw, x, y, col) => {
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(atan2(dx, -dz) + yaw);
        ctx.fillStyle = col;
        ctx.beginPath();
        ctx.moveTo(0, -15);
        ctx.lineTo(10, 10);
        ctx.lineTo(0, 5);
        ctx.lineTo(-10, 10);
        ctx.fill();
        ctx.restore();
      };
      if (S.fase === 0 && !S.breek) {
        H.bar(ctx, W / 2 - 100, 30, 200, "WATERDRUK", S.druk, S.druk > 0.75 ? "#ff6a55" : S.druk > 0.5 ? "#ffd05a" : "#7fc8ff");
        H.text(ctx, `GATEN DICHT ${S.dicht}/3`, W / 2, 62, 11, "#fff", "center", 600);
        const i = S.lek.findIndex((q) => q < 2);
        const d = S.draag ? { x: LEK.map((x, j) => [S.lek[j] < 2 ? abs(x - f.x) : 1e9, x]).sort((a, b) => a[0] - b[0])[0][1], z: DZ - 2 } : { x: 0, z: DZ + 1.7 };
        if (i >= 0 && !f.act) pijl(d.x - f.x, d.z - f.z, f.yaw, W / 2, 88, "#ffd98a");
        if (S.golfS && S.golfS < 1.5) kop("GOLF! BUKKEN  (houd C of B vast)", "#ff8a5a", 1 - S.golfS / 1.5);
      } else if (S.fase === 1) {
        const q = S.doel;
        const b = S.b;
        const d = q ? { x: q.f.x, z: q.f.z, n: q.naam } : { x: 0, z: 98, n: "NAAR DE KERK" };
        const r = hypot(d.x - b.x, d.z - b.z);
        // around the corner: point along the street
        const s = this.wijs(S, d);
        H.panel(ctx, W / 2 - 140, 10, 280, 46, 0.62);
        H.text(ctx, d.n, W / 2 + 16, 29, 14, q ? "#ffd98a" : "#a8ffb0", "center", 800);
        H.text(ctx, q ? `${Math.round(r)} m  ·  houdt het nog ${Math.ceil(S.tel)} s vol` : `${Math.round(r)} m`, W / 2 + 16, 47, 11, q && S.tel < 10 ? "#ff7a5a" : "#fff", "center", 600);
        pijl(s.x - b.x, s.z - b.z, b.yaw, W / 2 - 112, 34, q ? "#ffd98a" : "#a8ffb0");
        H.text(ctx, `GERED ${S.gered}/6`, W / 2, 72, 11, "#fff", "center", 600);
        if (S.bukT) kop("BUKKEN!  (houd C of B vast)", "#ff8a5a", 1 - S.bukT / 13);
        else if (S.kan && !S.gooi) {
          H.panel(ctx, W / 2 - 130, G.H * 0.62, 260, 28, 0.62);
          H.text(ctx, "SPATIE", W / 2 - 98, G.H * 0.62 + 18, 10, S.kan.ok ? "#ffd98a" : "#888", "center", 800);
          H.text(ctx, S.kan.label, W / 2 - 66, G.H * 0.62 + 18.5, 12, S.kan.ok ? "#fff" : "#ffb09a", "left", 600);
        }
      } else if (S.fase === 2 && !S.sluit) {
        const s = S.s;
        const n = TON.find((q) => q[0] > s.x + 14) || [GAT - 10, DZ - 14];
        const r = GAT - 8 - s.x;
        H.panel(ctx, W / 2 - 140, 10, 280, 46, 0.62);
        H.text(ctx, "HET GAT IN DE DIJK", W / 2 + 16, 29, 14, "#ffd98a", "center", 800);
        H.text(ctx, `${max(0, Math.round(r))} m`, W / 2 + 16, 47, 11, "#fff", "center", 600);
        pijl(n[0] - s.x, n[1] - s.z, s.yaw, W / 2 - 112, 34, "#ffd98a");
        if (s.x > GAT - 48) {
          const x0 = W / 2 - 150;
          const k = (x) => 300 * c7.clamp((x - (GAT - 48)) / 50, 0, 1);
          H.panel(ctx, x0 - 10, G.H * 0.37, 320, 46, 0.62);
          H.text(ctx, S.raak ? "NU!  SPATIE!" : "WACHT…", W / 2, G.H * 0.37 + 18, 15, S.raak ? "#9dffa8" : "#ffd98a", "center", 800);
          ctx.fillStyle = "rgba(255,255,255,0.2)";
          ctx.fillRect(x0, G.H * 0.37 + 28, 300, 8);
          ctx.fillStyle = "#4fd86a";
          ctx.fillRect(x0 + k(GAT - 17), G.H * 0.37 + 28, k(GAT - 0.5) - k(GAT - 17), 8);
          ctx.fillStyle = "#fff";
          ctx.fillRect(x0 + k(s.x) - 2, G.H * 0.37 + 24, 4, 16);
        }
      } else if (S.fase === 3 && S.uit < 80 && S.taartT > 1.4 && S.blaas <= 0) H.hint(ctx, "SPATIE = blazen");
    },
    // the next corner on the way to d
    wijs(S, d) {
      const at = (x, z) => {
        const o = this.stroom(S, x, z);
        const [x0, z0] = WEG[o.i - 1];
        return { i: o.i, u: hypot(x - x0, z - z0) };
      };
      const a = at(S.b.x, S.b.z);
      const b = at(d.x, d.z);
      if (a.i === b.i) return d;
      const [x, z] = b.i > a.i ? WEG[a.i] : WEG[a.i - 1];
      if (hypot(x - S.b.x, z - S.b.z) < 9) {
        const [x2, z2] = b.i > a.i ? WEG[min(WEG.length - 1, a.i + 1)] : WEG[max(0, a.i - 2)];
        return b.i === a.i + 1 || b.i === a.i - 1 ? d : { x: x2, z: z2 };
      }
      return { x, z };
    },
    status: (S) => (S.klaar ? "80 jaar!" : ["De dijk", "Red je straat", "Het schip in het gat", "🎂 Taart!"][S.fase || 0]),
    stop() {
      c7.post.u.fade.value = 0;
    },
  }));
  // distance to the streets
  const w4 = (x, z) => min(...WEG.slice(1).map(([x1, z1], i) => hypot(x - c7.clamp(x, min(WEG[i][0], x1), max(WEG[i][0], x1)), z - c7.clamp(z, min(WEG[i][1], z1), max(WEG[i][1], z1)))));
})();
