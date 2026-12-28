// Chapter 8, level 8 (68 years): a ship full of zombies, and it is sinking. From the engine room to the bridge,
// over the deck in a storm, and then steer it between the rocks yourself.
(() => {
  const c7 = G.c7;
  const H = c7.hud;
  const R = Math.random;
  const { sin, cos, PI, abs } = Math;
  const SEA = 2.1; // height of the sea outside, in the axes of the ship
  const TRIP = 485; // metres to steer
  const GAP = 18.5; // half the width of a passage

  // the sea: waves on the graphics card, wide around the ship
  const seaWave = (x, z, t) => 1.15 * sin(x * 0.075 + t * 0.85 + 0.6 * sin(z * 0.03)) + 0.55 * sin(x * 0.12 - z * 0.14 + t * 1.25) + 0.28 * sin(z * 0.31 + x * 0.11 + t * 1.9);
  const sea = (S) => {
    const T = c7.T;
    const n = 170;
    const g = S.track(new T.PlaneGeometry(2, 2, n, n).rotateX(-PI / 2));
    const p = g.attributes.position;
    const f = (u) => Math.sign(u) * (abs(u) * 60 + Math.pow(abs(u), 3) * 780);
    for (let i = 0; i < p.count; i++) p.setXYZ(i, f(p.getX(i)), 0, f(p.getZ(i)));
    const tex = c7.tex("water");
    const m = S.track(new T.MeshStandardMaterial({ color: 0xffffff, roughness: 0.12, metalness: 0 }));
    const U = (S.seaU = { uOff: { value: new T.Vector2() }, uT: c7.U.time, wc: { value: tex.c }, wn: { value: tex.n } });
    c7.hook(m, "zee8", (s) => {
      Object.assign(s.uniforms, U);
      s.vertexShader = s.vertexShader
        .replace("#include <common>", `#include <common>
uniform float uT; uniform vec2 uOff; varying vec3 vS;
float sw(vec2 q){ return 1.15 * sin(q.x * 0.075 + uT * 0.85 + 0.6 * sin(q.y * 0.03)) + 0.55 * sin(q.x * 0.12 - q.y * 0.14 + uT * 1.25) + 0.28 * sin(q.y * 0.31 + q.x * 0.11 + uT * 1.9); }`)
        .replace("#include <beginnormal_vertex>", "vec2 sq = position.xz + uOff; float s0 = sw(sq); vec3 objectNormal = normalize(vec3((s0 - sw(sq + vec2(0.7, 0.0))) / 0.7, 1.0, (s0 - sw(sq + vec2(0.0, 0.7))) / 0.7));")
        .replace("#include <begin_vertex>", "vec3 transformed = position + vec3(0.0, s0, 0.0); vS = vec3(sq, s0);");
      s.fragmentShader = s.fragmentShader
        .replace("#include <common>", "#include <common>\nuniform sampler2D wc, wn; uniform float uT; varying vec3 vS; float gF;")
        .replace("#include <map_fragment>", `vec2 fu = vS.xy * 0.055; float f1 = texture2D(wc, fu + uT * vec2(0.012, 0.004)).r; float f2 = texture2D(wc, fu * 2.7 - uT * vec2(0.02, 0.013)).r;
 gF = smoothstep(0.55, 1.25, (vS.z - 0.75) * 0.75 + f1 * 0.5 + f2 * 0.3) * 0.8; diffuseColor.rgb = mix(mix(vec3(0.006, 0.016, 0.022), vec3(0.018, 0.050, 0.056), smoothstep(-1.2, 1.8, vS.z)), vec3(0.55, 0.62, 0.66), gF);`)
        .replace("#include <roughnessmap_fragment>", "float roughnessFactor = mix(0.12, 0.85, gF);")
        .replace("#include <normal_fragment_maps>", `{ vec2 a = texture2D(wn, fu * 1.6 + uT * vec2(0.02, 0.01)).rg - 0.5; vec2 b = texture2D(wn, fu * 5.0 - uT * vec2(0.03, 0.05)).rg - 0.5; vec2 q = a + b * 0.7;
 normal = normalize(normal + mat3(viewMatrix) * vec3(q.x, 0.0, q.y) * 0.9 / (1.0 + length(vViewPosition) * 0.012)); }`);
    });
    const me = new T.Mesh(g, m);
    me.frustumCulled = false;
    return me;
  };
  // the water that comes in: dark, dirty, lit by the lamps of the room (light probes)
  const bilge = (S) => {
    const T = c7.T;
    const g = S.track(new T.PlaneGeometry(58, 15, 58, 15).rotateX(-PI / 2));
    const tex = c7.tex("water");
    const m = S.track(new T.MeshStandardMaterial({ color: 0x0c1512, roughness: 0.06, metalness: 0, transparent: true, opacity: 0.93, envMapIntensity: 0.05 }));
    c7.hook(m, "lekwater", (s) => {
      Object.assign(s.uniforms, S.probe, { uT: c7.U.time, wc: { value: tex.c }, wn: { value: tex.n } });
      s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nvarying vec3 vWp;").replace("#include <fog_vertex>", "#include <fog_vertex>\n vWp = (modelMatrix * vec4(transformed, 1.0)).xyz;");
      s.fragmentShader = s.fragmentShader
        .replace("#include <common>", "#include <common>\nuniform sampler2D tPr, wc, wn; uniform vec4 uPr; uniform float uPk, uPk2, uT; uniform vec3 uC2; varying vec3 vWp;")
        .replace("#include <normal_fragment_maps>", "{ vec2 a = texture2D(wn, vWp.xz * 0.31 + uT * vec2(0.05, 0.02)).rg - 0.5; vec2 b = texture2D(wn, vWp.xz * 0.77 - uT * vec2(0.04, 0.07)).rg - 0.5; vec2 q = a + b; normal = normalize(normal + mat3(viewMatrix) * vec3(q.x, 0.0, q.y) * 0.75); }")
        .replace("#include <emissivemap_fragment>", `#include <emissivemap_fragment>
 { vec2 pu = (vWp.xz - uPr.xy) * uPr.zw; vec4 pc = texture2D(tPr, pu + normal.xy * 0.03); vec3 irr = pc.rgb * uPk + pc.a * uC2 * uPk2;
 float fr = pow(1.0 - clamp(dot(normal, normalize(vViewPosition)), 0.0, 1.0), 3.0); float sch = smoothstep(0.62, 0.95, texture2D(wc, vWp.xz * 0.21 + uT * 0.015).r);
 totalEmissiveRadiance += irr * (vec3(0.016, 0.024, 0.019) + fr * 0.16 + sch * 0.05); }`);
    });
    const me = new T.Mesh(g, m);
    me.position.set(28.5, 0, 0);
    me.receiveShadow = true;
    return me;
  };

  G.c8level8 = c7.fpsLevel({
    title: "Level 8: Het zinkende schip (68 jaar)",
    intro: `Op de kaart van de rovers staat een eiland met een <b>laboratorium</b>. Je hebt een schip nodig: de <b>Zeemeeuw</b>. Maar het zit vol zombies, en het <b>lekt</b>.<br>
      <b>pijltjes</b> = lopen en draaien · <b>muis</b> = rondkijken · <b>spatie</b> = slaan of schieten · <b>F</b> = zaklamp · <b>1 2 3</b> = wapen · <b>shift</b> = sneller.<br>
      Draai de <b>3 afsluiters</b> dicht (erbij gaan staan), en klim dan naar de <b>brug</b>. Op het dek: <b>B</b> = <b>vasthouden</b> als er een golf komt!`,
    next: "c8level9",
    needs: { tex: ["z_staal", "z_dek", "z_lino", "z_tegel", "z_golf", "z_stuc", "wood", "fabric", "concrete", "rock", "water"], packs: ["z_level8", "z_schip", "z_los", "z_wapens", "z_bloed", "z_henk", "z_arbeider", "z_dikke", "z_boer", "z_zakenman", "z_loopster", "z_kassa"], sky: "storm" },
    fov: 74,
    far: 900,

    build(S) {
      const T = c7.T;
      c7.light(S, { sky: "storm", horizon: true, haze: 5, density: 0.014, sunI: 0, envI: 0.35, expo: 1.8, disc: 0, shadow: false, fog: [0.007, 0.010, 0.011], glow: [0, 0, 0], ground: [0.03, 0.05, 0.06] });
      S.sat = 0.95;
      c7.house(S, "z_level8", { light2: 0 });
      const J = c7.pack("z_level8").json;
      const P = S.spots;
      const [Y1, Y2, Y3] = P.y;
      S.rooms = J.rooms;
      S.sky.material.uniforms.gain.value = 0.15;
      // which room, and how high its floor is
      S.room = (x, z) => {
        let q = null;
        for (const r of J.rooms) {
          const [a, b, c, d] = r.r;
          if (x >= a && x <= c && z >= b && z <= d) return r;
          if (!q && x >= a - 0.2 && x <= c + 0.2 && z >= b - 0.2 && z <= d + 0.2) q = r;
        }
        return q;
      };
      const fl = (S.fl = (x, z) => {
        const r = S.room(x, z);
        if (!r) return x > 57 ? (x > 78 ? Y3 : Y2) : x > 35 ? Y1 : 0;
        if (!r.ramp) return r.y;
        return r.ramp[1] + (r.ramp[2] - r.ramp[1]) * c7.clamp((x - r.r[0]) / (r.r[2] - r.r[0]), 0, 1);
      });
      // the water in the ship stays level while the ship rolls
      S.lvl = (x, z) => S.water + z * S.tilt.x - (x - 17) * S.tilt.z;
      S.depth = (x, z) => (x > 56 ? 0 : S.lvl(x, z) - fl(x, z));
      // when it is too deep to stand you float
      const float = (x, z) => {
        const y = fl(x, z);
        const r = S.room(x, z);
        return Math.max(y, Math.min(S.lvl(x, z) - 1.32, y + (r ? r.h : 2.4) - 1.72));
      };
      S.tilt = { x: 0, z: 0 };
      S.water = 0;
      S.bilge = bilge(S);
      S.scene.add(S.bilge);
      // everything outside hangs in one group that rolls the other way
      S.out = new T.Group();
      S.out.position.set(70, SEA, 0);
      S.seaM = sea(S);
      S.out.add(S.seaM);
      S.scene.add(S.out);
      const M = (n) => c7.model("z_schip", n);
      S.rocks = [];
      const rnd = c7.rng(21);
      const kinds = ["rots1", "rots2", "rots3"];
      const rk = { rots1: 7.6, rots2: 5.6, rots3: 9.6 };
      S.gates = [];
      let c = 0;
      for (let i = 0; i < 7; i++) {
        const s = 95 + i * 60;
        c = c7.clamp(c + (i % 2 ? 1 : -1) * (9 + rnd() * 8) * (i ? 1 : 0.7), -26, 26);
        S.gates.push({ s, c });
        for (const side of [-1, 1])
          for (let k = 0; k < 3; k++) {
            const n = kinds[(rnd() * 3) | 0];
            const r = rk[n];
            const z = c + side * (GAP + r + k * 21 + (k ? rnd() * 7 : 0));
            const m = M(n);
            const x = s + (k ? (rnd() - 0.5) * 26 : 0);
            m.position.set(x, -1.5 - rnd() * 1.2, z);
            m.rotation.y = rnd() * 6.28;
            S.rocks.push({ m, x, z, r });
          }
      }
      S.world = new T.Group(); // moves past the ship
      S.world.add(...S.rocks.map((k) => k.m));
      const vt = M("vuurtoren");
      vt.position.set(TRIP + 95, 1, -52);
      const vr = M("rots3");
      vr.position.set(TRIP + 95, -3, -52);
      vr.scale.set(1.5, 0.75, 1.5);
      const isl = M("eiland");
      isl.position.set(TRIP + 150, -1, 12);
      isl.rotation.y = -PI / 2;
      S.world.add(vt, vr, isl);
      S.world.traverse((o) => o.isMesh && (o.castShadow = false));
      S.out.add(S.world);
      S.beam = new T.Vector3(TRIP + 95, 23, -52);

      // valves with their wheels, the helm, doors
      S.kl = P.klep.map(([x, z], i) => {
        const ry = z > 0 ? PI : 0;
        const k = c7.thing(S, "z_schip", "klep", x, 0, z, ry);
        const w = c7.thing(S, "z_schip", "wiel", x, 1.2, z + (z > 0 ? -0.2 : 0.2), ry);
        w.rotation.order = "YXZ";
        const d = z > 0 ? -1 : 1;
        for (const m of [k, w]) S.scene.add(m);
        return { x, z: z + d * 0.75, wz: z + d * 0.2, d, w, k: 0, n: ["Machinekamer", "Laadruim", "Pompkamer"][i] };
      });
      S.helm = new T.Group();
      S.helm.add(M("stuur"));
      S.helm.position.set(P.stuur[0] + 0.12, Y3 + 1.08, P.stuur[1]);
      S.helm.rotation.set(0, -PI / 2, 0);
      S.scene.add(S.helm);
      S.doors = {
        water: new c7.Door(S, { x: P.deur[0], z: 0, y: Y1, ax: "x", w: 1.0, pack: "z_schip", model: "waterdeur", ang: 1.75, speed: 1.6 }),
        kap: new c7.Door(S, { x: 49.0, z: -1.17, y: Y1, w: 1.0, ang: 1.6 }),
        brug: new c7.Door(S, { x: P.brug[0], z: P.brug[1], y: Y3, ax: "x", w: 1.1, model: "staaldeur", ang: -1.7, speed: 2 }),
      };
      S.gore = new c7.Gore(S, { floor: fl });
      S.horde = new c7.Horde(S, { blob: true, dmg: 10, maxAttack: 2, reach: 1.4, floor: fl });
      S.horde.onKill = (q) => q.kap && S.dropKey(q);
      S.me = new c7.Fps(S, { arms: ["stok", "bijl", "geweer"], extra: ["lamp"], lamp: 26, heal: 8, floor: float });
      const f = S.me;
      const Lo = (S.loot = new c7.Loot(S));
      const arm = (n, txt) => () => {
        if (!f.arms.includes(n)) f.arms.push(n);
        f.pick(n);
        H.say(txt, `Wisselen met ${f.arms.map((_, i) => i + 1).join(" ")}`, 1900, "#ffd98a");
      };
      Lo.add({ pack: "z_wapens", model: "bijl", x: P.bijl[0], z: P.bijl[1], up: 1.35, scale: 0.9, r: 1.5, got: arm("bijl", "Een brandbijl!") });
      Lo.add({ pack: "z_wapens", model: "geweer", x: P.geweer[0], z: P.geweer[1] + 0.7, y: Y1, up: 1.1, r: 1.5, got: arm("geweer", "Een jachtgeweer!") });
      for (const [x, z] of P.hagel) Lo.add({ model: "hagel", x, z: z - Math.sign(z) * 0.4, y: x > 35 ? Y1 : 0, up: 1.05, scale: 1.5, r: 1.5, got: () => ((f.stock.geweer += 8), H.say("+8 hagelpatronen", "", 1100, "#ffd98a")) });
      for (const [x, z] of P.ehbo) Lo.add({ model: "ehbo", x, z, y: x > 57 ? Y2 : x > 35 ? Y1 : 0, up: 0.9, r: 1.4, col: [0.5, 0.2, 0.18], got: () => ((f.hp = Math.min(100, f.hp + 50)), H.say("EHBO-koffer", "+50 gezondheid", 1200, "#9fe8a8")) });
      S.key = Lo.add({ model: "sleutel", x: 0, z: 0, y: Y1, up: 0.7, scale: 2.4, r: 1.4, got: () => ((S.have = true), H.say("De sleutel van de brug!", "Naar boven, het dek op", 2400, "#ffd98a"), this.doel(S)) });
      S.key.on0 = false;
      S.dropKey = (q) => {
        const p = { x: q.x, z: q.z };
        S.nav.slide(p, 0.4);
        Object.assign(S.key, p);
        S.key.m.position.set(p.x, Y1 + 0.7, p.z);
        Lo.show(S.key, true);
        this.doel(S);
      };
      S.cap = M("pet");
      S.henk = new c7.Friend(S, "henk", {});
      const sp = c7.pack("common").img.sprites;
      S.fx = new c7.Particles(S, { max: 900, img: sp, grid: 4, near: 0.4, order: 7 });
      S.drops = new c7.Particles(S, { max: 1100, img: c7.pack("z_bloed").img.spat, grid: 4, near: 0.35, order: 7 });
      S.lite = new c7.Particles(S, { max: 80, img: c7.pack("z_bloed").img.spat, grid: 4, add: true, near: 0.5, order: 8 });
      S.rain = c7.weather(S, { n: 5200, box: 30, size: 0.006, a: 0.34, streak: 0.034, col: [0.55, 0.62, 0.7], clip: [78.1, -6.4, 86.0, 6.6, 10.6] });
      S.flood = this.wall(S);
      this.reset(S);
      c7.roomEnv(S, 60, Y2 + 2, 1.5, 1);
      S.scene.environmentIntensity = 0.5;
    },
    // the wave that comes over the deck
    wall(S) {
      const T = c7.T;
      const prof = [[-5.5, 0.0], [-4.2, 0.35], [-3.0, 0.9], [-1.9, 1.55], [-1.0, 2.05], [-0.3, 2.3], [0.35, 2.25], [0.75, 1.95], [0.8, 1.6], [0.55, 1.2], [0.45, 0.75], [0.7, 0.3], [1.3, 0.0]];
      const n = 48;
      const pos = [];
      const uv = [];
      const idx = [];
      for (let i = 0; i <= n; i++)
        prof.forEach(([z, y], j) => {
          const k = 0.82 + 0.18 * sin(i * 0.7) * sin(i * 0.31 + 1);
          pos.push(56.8 + (i / n) * 22, y * k, z + 0.35 * sin(i * 0.5));
          uv.push(i * 0.16, j * 0.16);
          if (i < n && j < prof.length - 1) {
            const a = i * prof.length + j;
            idx.push(a, a + 1, a + prof.length, a + 1, a + prof.length + 1, a + prof.length);
          }
        });
      const g = S.track(new T.BufferGeometry());
      g.setAttribute("position", new T.Float32BufferAttribute(pos, 3));
      g.setAttribute("uv", new T.Float32BufferAttribute(uv, 2));
      g.setIndex(idx);
      g.computeVertexNormals();
      const tex = c7.tex("water");
      const m = S.track(new T.MeshStandardMaterial({ color: 0x24454a, roughness: 0.15, transparent: true, opacity: 0.88, side: T.DoubleSide }));
      c7.hook(m, "golf8", (s) => {
        Object.assign(s.uniforms, { uT: c7.U.time, wc: { value: tex.c } });
        s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nvarying vec2 vQ; varying float vH;").replace("#include <begin_vertex>", "#include <begin_vertex>\n vQ = uv; vH = position.y;");
        s.fragmentShader = s.fragmentShader
          .replace("#include <common>", "#include <common>\nuniform sampler2D wc; uniform float uT; varying vec2 vQ; varying float vH;")
          .replace("#include <map_fragment>", "float q = texture2D(wc, vQ * 1.3 + vec2(0.0, -uT * 0.5)).r * 0.6 + texture2D(wc, vQ * 3.1 + vec2(0.1, -uT * 0.9)).r * 0.5; float fo = smoothstep(0.55, 1.05, q + vH * 0.22); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.75, 0.82, 0.85), fo); diffuseColor.a = mix(diffuseColor.a, 0.98, fo) * smoothstep(0.0, 0.25, vH + 0.03);")
          .replace("#include <emissivemap_fragment>", "#include <emissivemap_fragment>\n totalEmissiveRadiance += diffuseColor.rgb * 0.05;");
      });
      const me = new T.Mesh(g, m);
      me.visible = false;
      me.frustumCulled = false;
      S.scene.add(me);
      return me;
    },

    reset(S) {
      const P = S.spots;
      const Z = S.horde;
      const [Y1, Y2, Y3] = P.y;
      Z.clear();
      S.gore.clear();
      S.fx.clear();
      S.drops.clear();
      S.loot.reset();
      const f = S.me;
      Object.assign(S, { water: 0.12, step: 0, have: false, tear: 0, lamp8: 1, wave: null, waveT: 7, over_: 0, air: 1, trip: 0, lat: 0, latV: 0, hull: 100, hitT: 0, boltT: 4, bolt: 0, tilt: { x: 0, z: 0 }, said: 0, end: 0, swept: 0 });
      f.arms = ["stok"];
      f.stock = { geweer: 6 };
      f.put(P.start[0], P.start[1], P.start[2]);
      S.world.position.set(0, 0, 0);
      S.seaU.uOff.value.set(0, 0);
      S.flood.visible = false;
      for (const k of S.kl) ((k.k = 0), (k.w.rotation.z = 0));
      S.doors.water.set(1);
      S.doors.kap.set(0);
      S.doors.brug.set(0);
      Object.assign(S.henk, { x: P.henk[0], z: P.henk[1], y: Y3, yaw: PI / 2, state: "mens", vx: 0, vz: 0 });
      const add = (n, x, z, o = {}) => Z.add(n, { x, z, hp: 82, speed: 0.72 + R() * 0.3, yaw: R() * 6.28, see: 7, ...o });
      const dik = { hp: 190, r: 0.42, speed: 0.6, dmg: 14 };
      // engine room, corridor, hold, laundry, pumps
      add("arbeider", 9.0, 0.3, { yaw: PI / 2, see: 6 });
      add("arbeider", 6.6, 4.9, { see: 4.5 });
      add("boer", 12.4, -4.4, { see: 5 });
      add("kassa", 21.4, 0.2, { yaw: PI / 2, see: 6 });
      add("arbeider", 20.4, 4.6, { see: 7 });
      add("dikke", 24.6, 3.4, { ...dik, see: 7 });
      add("loopster", 18.4, -4.2, { see: 5 });
      add("boer", 25.8, -3.2, { see: 5 });
      // the deck with the cabins
      add("arbeider", 41.6, 0.2, { yaw: PI / 2, up8: true });
      add("kassa", 38.6, 4.9, { up8: true, see: 5 });
      for (const [n, x, z] of [["loopster", 47.6, 4.2], ["boer", 50.9, 4.3], ["arbeider", 44.2, 4.3]]) add(n, x, z, { up8: true, see: 5 });
      add("boer", 43.4, -3.6, { up8: true, see: 4 });
      S.kap = add("zakenman", 49.7, -4.1, { up8: true, kap: true, hp: 240, r: 0.4, speed: 0.95, dmg: 15, see: 5, yaw: PI });
      S.kap.b[2].add(S.cap);
      S.cap.position.set(0, 0.075, 0.012);
      S.cap.rotation.x = 0.1;
      S.cap.visible = true;
      this.doel(S);
      S.goalFor = null;
      S.onDead = c7.bitten(L, ["Man overboord. Nou ja, bejaarde overboord.", "De kapitein had liever geen verstekelingen.", "Je bent nu matroos. Een dooie, maar toch."]);
    },
    begin() {
      H.say("Het schip maakt water!", "Zoek de drie rode afsluiters en draai ze dicht", 4000, "#bfe0ff");
    },
    // zombies for the open deck come when you get there, so that they are not all busy at the start
    deck(S) {
      const Z = S.horde;
      const add = (n, x, z, o = {}) => Z.add(n, { x, z, hp: 82, speed: 0.75 + R() * 0.3, yaw: PI / 2, see: 11, deck: true, ...o });
      for (const [n, x, z] of [["arbeider", 63.4, 0.4], ["loopster", 66.8, 3.8], ["boer", 65.0, -0.6], ["kassa", 68.6, -3.2], ["arbeider", 71.8, -2.4], ["zakenman", 72.0, 3.6], ["boer", 75.6, -0.4], ["loopster", 76.6, 2.8]]) add(n, x, z);
      add("dikke", 74.6, 3.2, { hp: 190, r: 0.42, speed: 0.6, dmg: 14 });
    },

    doel(S) {
      const P = S.spots;
      const D = S.doors;
      const f = S.me;
      S.goalFor = null;
      if (S.step === 0) {
        let b = null;
        for (const k of S.kl) if (k.k < 1 && (!b || Math.hypot(k.x - f.x, k.z - f.z) < Math.hypot(b.x - f.x, b.z - f.z))) b = k;
        S.goal = b ? { x: b.x, z: b.z, label: `Afsluiter: ${b.n}` } : null;
      } else if (S.step === 1) S.goal = { x: 36.6, z: 0, label: "Naar boven, het water stijgt!" };
      else if (S.step === 2)
        S.goal = S.have ? { x: 58.6, z: 0, label: "Naar het dek" } : S.key.on ? { x: S.key.x, z: S.key.z, label: "De sleutel!" } : D.kap.want < 0.5 ? { x: 49.0, z: -0.35, label: "Hut van de kapitein" } : { x: S.kap.x, z: S.kap.z, label: "De kapitein" };
      else if (S.step === 3) S.goal = D.brug.want < 0.5 ? { x: 77.3, z: P.brug[1], label: "De brug" } : { x: P.stuur[0] - 0.55, z: P.stuur[1], label: "Pak het stuur!" };
      else S.goal = null;
    },

    // ---------------------------------------------------------------- water
    spray(S, x, y, z, vx, vy, vz, n, k = 1) {
      for (let i = 0; i < n; i++) {
        const q = { x: x + (R() - 0.5) * 0.1, y, z: z + (R() - 0.5) * 0.1, vx: vx + (R() - 0.5) * 0.9 * k, vy: vy + (R() - 0.5) * 0.9 * k, vz: vz + (R() - 0.5) * 0.9 * k, grav: 8, col: S.wet };
        for (let j = 0; j < 2; j++) S.drops.add({ ...q, vx: q.vx * (0.8 + R() * 0.4), vz: q.vz * (0.8 + R() * 0.4), life: 0.5 + R() * 0.35, size: 0.035 * k, grow: 0.12, st: 0.035, a: 0.8, cell: 4 + ((R() * 4) | 0) });
        if (R() < 0.3) S.drops.add({ ...q, life: 0.5, size: 0.05 * k, grow: 0.35 * k, spin: R() * 3, a: 0.16, cell: (R() * 4) | 0 });
      }
    },
    flow(dt, S, t) {
      const f = S.me;
      const lk = S.lk.value * 0.4 + S.lk2.value * 0.25;
      S.wet = f.x > 56 ? [0.42, 0.47, 0.5] : [0.10 + 0.3 * lk, 0.12 + 0.3 * S.lk.value * 0.4, 0.12 + 0.3 * S.lk.value * 0.4];
      // the ship rolls more the higher you get
      const A = 0.030 + 0.022 * c7.smooth(30, 60, f.x) + 0.02 * S.tear;
      S.roll = A * (sin(t * 0.62) + 0.35 * sin(t * 1.13 + 1));
      S.pit = A * 0.32 * sin(t * 0.47 + 2);
      S.tilt.x = Math.tan(S.roll) * 0.8;
      S.tilt.z = Math.tan(S.pit) * 0.6;
      S.bilge.position.y = S.water - (28.5 - 17) * S.tilt.z;
      S.bilge.rotation.set(Math.atan(-S.tilt.x), 0, Math.atan(-S.tilt.z));
      S.bilge.visible = f.x < 58;
      S.out.rotation.set(-S.roll, 0, -S.pit);
      S.out.visible = f.x > 55.5;
      const o = c7.smooth(56, 58, f.x);
      const fog = S.scene.fog;
      fog.density = c7.lerp(0.014, 0.0052, o);
      const fl = S.bolt * 0.12;
      fog.color.setRGB(c7.lerp(0.007, 0.026, o) + fl, c7.lerp(0.010, 0.036, o) + fl, c7.lerp(0.011, 0.045, o) + fl * 1.2, c7.T.LinearSRGBColorSpace);
      S.sky.material.uniforms.gain.value = 0.15 + S.bolt * 0.7;
      c7.post.u.expo.value = c7.lerp(1.8, 1.55, o);
      S.rain.U.amt.value = o;
      S.rain.mesh.visible = o > 0;
      S.rain.update(dt, { x: -3, y: -15, z: 6 }, { x: 0, y: 0, z: 0 });
      // lightning
      S.bolt *= Math.exp(-dt * 7);
      S.boltT -= dt;
      if (S.boltT < 0) ((S.boltT = S.boltT < -0.2 ? 5 + R() * 7 : S.boltT), S.boltT > 0 && (S.bolt = 1));
      if (o > 0 && S.bolt > 0.2) S.lk.value = Math.max(S.lk.value, 1 + S.bolt * 0.8);
      // jets out of the pipes that are not shut yet
      for (const k of S.kl) if (k.k < 1 && abs(k.x - f.x) < 16 && S.step === 0) this.spray(S, k.x + 0.05, 1.45, k.wz, 1.2 * sin(t * 3 + k.x), 1.6, k.d * 3.4, R() < dt * 60 * (1 - k.k * 0.8) ? 2 : 1);
      if (S.tear > 0.2 && S.step === 1 && f.x < 36) for (let i = 0; i < 2; i++) this.spray(S, c7.clamp(f.x - 6 + R() * 5, 14.4, 30), 1.9, (R() < 0.5 ? -1 : 1) * 1.0, 1, 0.5, (R() - 0.5) * 3, 1, 1.3);
      // you wade
      const d = S.depth(f.x, f.z);
      if (d > 0.08 && f.v > 0.4 && R() < dt * 26 * f.v) this.spray(S, f.x + (R() - 0.5) * 0.7 - sin(f.yaw) * 0.5, S.lvl(f.x, f.z) + 0.03, f.z - cos(f.yaw) * 0.5, f.vx * 0.5, 0.8 + R(), f.vz * 0.5, 1, 0.8);
      for (const q of S.horde.all) {
        const e = S.depth(q.x, q.z);
        q.wet8 = e;
        if (e > 0.25) {
          const k = Math.exp(-dt * c7.clamp(e, 0, 1) * 2.2);
          q.vx *= k;
          q.vz *= k;
          if (R() < dt * 5 && Math.hypot(q.vx, q.vz) > 0.2) this.spray(S, q.x, S.lvl(q.x, q.z) + 0.03, q.z, q.vx, 0.8, q.vz, 1, 0.8);
        }
      }
      return d;
    },

    // ---------------------------------------------------------------- waves over the deck
    shelter(S, x, z) {
      for (const b of S.nav.boxes) if (b.on && b.h >= 1.5 && x > b.x0 - 0.15 && x < b.x1 + 0.15 && b.z1 <= z + 0.15 && z - b.z1 < 3.4) return true;
      return false;
    },
    surf(dt, S, t) {
      const f = S.me;
      const W = S.wave;
      if (!W) {
        S.waveT -= dt;
        if (S.waveT < 0 && f.x > 58 && f.x < 77.5) {
          S.wave = { t: -2.4, hit: false };
          H.say("GOLF!", "Hou je vast: houd B ingedrukt! (of schuil achter een container)", 2300, "#8fd0ff");
        }
        return 0;
      }
      W.t += dt;
      const z = -13 + 9.5 * W.t; // the front of the wave
      S.flood.visible = W.t > 0 && z < 14;
      S.flood.position.set(0, S.spots.y[1] - 0.05 - c7.smooth(5, 13, z) * 1.6 - c7.smooth(-7, -13, z) * 1.5, z);
      if (W.t > 0 && z < 9) {
        S.shake = Math.max(S.shake, 0.5);
        for (let i = 0; i < 26; i++) S.drops.add({ x: c7.clamp(f.x + (R() - 0.5) * 18, 57.4, 77.6), y: S.spots.y[1] + 1.4 + R() * 1.2, z: z + 0.5 + R() * 0.7, vx: (R() - 0.5) * 3, vy: 1 + R() * 4.5, vz: 6 + R() * 7, grav: 9, life: 0.6 + R() * 0.6, size: 0.06 + R() * 0.10, grow: 0.25, st: 0.03, col: [0.5, 0.56, 0.6], a: 0.85, cell: 4 + ((R() * 4) | 0) });
        for (let i = 0; i < 5; i++) {
          const x = c7.clamp(f.x + (R() - 0.5) * 18, 57.4, 77.6);
          S.fx.add({ x, y: S.spots.y[1] + 1.2 + R() * 1.4, z: z + 0.6 + R() * 0.6, vx: (R() - 0.5) * 3, vy: 1 + R() * 3.5, vz: 5 + R() * 6, grav: 9, drag: 0.6, life: 0.7 + R() * 0.6, size: 0.10 + R() * 0.12, grow: 1.1, spin: R() * 3, col: [0.42, 0.47, 0.5], a: 0.45, cell: (R() * 4) | 0 });
        }
      }
      for (const q of [...S.horde.all]) {
        if (!q.deck) continue;
        if (!q.gone && abs(z - q.z) < 1.0 && W.t > 0 && !this.shelter(S, q.x, q.z)) {
          q.gone = 0.001;
          q.fly = q.ghost = true;
          q.awake = true;
          q.ai = (z_, dt2) => {
            z_.gone += dt2;
            z_.vx = z_.vz = 0;
            z_.z += dt2 * 7.5;
            z_.y += dt2 * (z_.z > 7 ? -8 * (z_.z - 6.4) : z_.gone < 0.3 ? 2.6 : -0.4);
            z_.yaw += dt2 * 5;
            z_.state = "pak";
            if (z_.z > 6.6 && z_.y > S.spots.y[1] + 0.9 === false && z_.gone < 1.2) z_.y = Math.max(z_.y, S.spots.y[1] + 0.8);
          };
          S.swept++;
        }
      }
      let push = 0;
      if (W.t > 0 && abs(z - f.z) < 1.3 && f.x > 57.3 && f.x < 77.9) {
        const safe = this.shelter(S, f.x, f.z);
        const hold = f.crouch > 0.25;
        if (!safe) c7.post.u.dizzy && (c7.post.u.dizzy.value = Math.max(c7.post.u.dizzy.value, 0.35));
        if (!W.hit) {
          W.hit = true;
          if (safe) H.say("Droog gebleven", "", 1100, "#9fe8a8");
          else if (hold) (H.say("Goed vastgehouden!", "", 1200, "#9fe8a8"), f.hurt(3, null));
          else (f.hurt(20, null), (W.push = 0.9), H.say("Meegesleurd!", "Volgende keer op tijd B indrukken", 1700, "#ff9a7a"));
          if (!safe) c7.flash(0.35, 0.45, 0.5, 0.35);
        }
      }
      if (W.push > 0) ((W.push -= dt), (push = 6.5));
      if (z > 16) {
        S.wave = null;
        S.waveT = 7 + R() * 3;
        for (const q of [...S.horde.all]) if (q.gone) S.horde.all.splice(S.horde.all.indexOf(q), 1), q.remove ? q.remove() : S.scene.remove(q.root || q.mesh);
        if (S.swept && !S.said) ((S.said = 1), H.say(`${S.swept} zombies overboord!`, "De zee helpt mee", 1800, "#ffd98a"));
      }
      return push;
    },

    // ---------------------------------------------------------------- steering
    steer(dt, S, t) {
      const f = S.me;
      const P = S.spots;
      const dir = (G.held.right || G.keys.KeyD ? 1 : 0) - (G.held.left || G.keys.KeyA ? 1 : 0);
      S.latV = c7.ease(S.latV, dir * 8.5, 1.5, dt);
      const v = 10.5 * c7.smooth(0, 2.5, S.stT) * (1 - 0.75 * c7.smooth(TRIP - 25, TRIP + 10, S.trip));
      S.stT += dt;
      S.trip += v * dt;
      S.lat = c7.clamp(S.lat + S.latV * dt, -52, 52);
      S.helm.rotation.z = c7.ease(S.helm.rotation.z, dir * 1.5, 3, dt);
      S.head = c7.ease(S.head || 0, S.latV * 0.018, 3, dt);
      f.x = c7.ease(f.x, P.stuur[0] - 0.62, 5, dt);
      f.z = c7.ease(f.z, P.stuur[1], 5, dt);
      f.vx = f.vz = 0;
      f.yaw += Math.atan2(sin(-PI / 2 - f.yaw), cos(-PI / 2 - f.yaw)) * Math.min(1, dt * 4);
      f.pitch = c7.ease(f.pitch, 0.0, 4, dt);
      S.hitT -= dt;
      for (const k of S.rocks) {
        const dx = k.x - S.trip - 14; // the bow lies ahead of the bridge
        const dz = k.z - S.lat;
        if (dx < 5 && dx > -13 && abs(dz) < k.r + 4.6 && S.hitT <= 0) {
          S.hitT = 2.2;
          S.hull -= 25;
          S.latV = -Math.sign(dz || 1) * 9;
          S.shake = 2.4;
          c7.flash(0.4, 0.3, 0.2, 0.35);
          for (let i = 0; i < 40; i++) S.fx.add({ x: 92 + R() * 5, y: 7 + R() * 2, z: Math.sign(dz) * 5 + (R() - 0.5) * 6, vx: -4 - R() * 6, vy: 3 + R() * 6, vz: (R() - 0.5) * 7, grav: 9, life: 1.3, size: 0.2, grow: 1.0, col: [0.30, 0.34, 0.37], a: 0.25, cell: i % 4 });
          for (let i = 0; i < 90; i++) S.drops.add({ x: 91 + R() * 6, y: 6.5 + R() * 2, z: Math.sign(dz) * 5 + (R() - 0.5) * 7, vx: -4 - R() * 8, vy: 4 + R() * 8, vz: (R() - 0.5) * 9, grav: 9, life: 1.4, size: 0.08 + R() * 0.12, grow: 0.3, st: 0.03, col: [0.5, 0.56, 0.6], a: 0.85, cell: 4 + (i % 4) });
          H.say("KRAAK! Een rots!", S.hull > 0 ? "Houd het midden tussen de groene en rode lichten" : "", 1800, "#ff7a5a");
        }
      }
      // lights that show the way: red on the left, green on the right
      S.lite.clear();
      const v3 = (S.v3 ||= new c7.T.Vector3());
      const lamp = (x, y, z, col, s, a) => {
        v3.set(x, y, z);
        S.world.localToWorld(v3);
        const p = S.lite.add({ x: v3.x, y: v3.y, z: v3.z, life: 1, size: s, col, a, cell: 11, fadeIn: 0.0001 });
        if (p) p.life = 0.9;
      };
      for (const g of S.gates) {
        if (g.s < S.trip + 4 || g.s > S.trip + 230) continue;
        for (const s of [-1, 1]) {
          const y = 3.4 + seaWave(g.s, g.c + s * (GAP - 3.5), t);
          const b = 0.65 + 0.35 * sin(t * 5 + g.s);
          lamp(g.s, y, g.c + s * (GAP - 3.5), s < 0 ? [2.4, 0.18, 0.10] : [0.15, 2.2, 0.4], 2.6, b);
          lamp(g.s, y, g.c + s * (GAP - 3.5), [1.6, 1.5, 1.4], 0.55, b);
        }
      }
      lamp(S.beam.x, S.beam.y, S.beam.z, [2.4, 2.0, 1.2], 10 + 14 * Math.pow(0.5 + 0.5 * sin(t * 1.6), 6), 0.9);
      S.lite.update(0.0001);
      if (S.hull <= 0) {
        S.hull = 0;
        return void L.lose("Het schip ligt nu op de rotsen. En jullie ook.", 2);
      }
      if (S.trip > TRIP && !S.end) {
        S.end = 0.01;
        H.say("LAND IN ZICHT!", "Henk: “Het laboratorium! Waar zit de rem van dit ding?”", 4200, "#bfe0ff");
      }
      if (S.end) {
        S.end += dt;
        if (S.end > 2.6) L.win(2.5);
      }
    },

    update(dt, S, t) {
      const f = S.me;
      const Z = S.horde;
      const P = S.spots;
      const D = S.doors;
      // light: flickers from the start, almost out when the hull tears, better behind the closed door
      const low = S.step === 1 ? 0.55 : S.step === 0 ? 1.9 : 1.5;
      S.lamp8 = c7.ease(S.lamp8, low, 3, dt);
      const hum = sin(t * 41) * sin(t * 11.3) > (S.step === 1 ? 0.55 : 0.88) ? 0.45 : 1;
      S.lk.value = c7.lerp(S.lamp8 * hum, 1.5, c7.smooth(56, 58, f.x));
      const red = S.step === 1 ? 1 : S.step === 2 ? 0.22 : S.step === 0 ? 0.12 : 0.35;
      S.lk2.value = red * (0.35 + 1.25 * Math.pow(0.5 + 0.5 * sin(t * 4.6), 2));
      const d = this.flow(dt, S, t);
      const push = this.surf(dt, S, t);
      if (S.step === 4) {
        this.steer(dt, S, t);
        f.update(dt, { freeze: true, roll: -S.roll * 0.35, tk: 0 });
      } else f.update(dt, { slow: 1 - 0.42 * c7.smooth(0.15, 1.0, d), roll: S.roll * 0.55, dz: push - S.roll * 5 * c7.smooth(56, 60, f.x), slip: push > 0 });
      if (S.end) f.hp = Math.max(f.hp, 40);
      Z.update(dt, f);
      S.gore.update(dt);
      S.loot.update(dt, t);
      for (const o of Object.values(D)) o.update(dt);
      this.world(dt, S, t);

      // the head under water
      const r = S.room(f.x, f.z);
      const under = d > 0 && r && f.y + f.eye() < S.lvl(f.x, f.z) + 0.05;
      S.air = c7.clamp(S.air + (under ? -dt / 11 : dt / 3), 0, 1);
      if (S.air <= 0) f.hurt(24 * dt, null);

      if (S.step === 0) {
        const open = S.kl.filter((k) => k.k < 1).length;
        S.water = Math.min(0.95, S.water + dt * 0.0052 * open);
        S.turning = null;
        for (const k of S.kl) {
          if (k.k >= 1 || Math.hypot(k.x - f.x, k.z - f.z) > 1.05) continue;
          k.k = Math.min(1, k.k + dt / 3);
          k.w.rotation.z -= dt * 3.4;
          S.turning = k;
          if (k.k >= 1) {
            const n = open - 1;
            this.doel(S);
            if (n) H.say("Dicht!", `Nog ${n} afsluiter${n > 1 ? "s" : ""}`, 1700, "#9fe8a8");
            else {
              // too late: the hull gives way
              S.step = 1;
              S.tear = 0.01;
              S.shake = 2.6;
              c7.flash(0.25, 0.05, 0.02, 0.6);
              this.doel(S);
              H.say("KRAAAK! DE ROMP SCHEURT!", "Rennen! De trap op en de waterdichte deur door!", 3800, "#ff7a5a");
              for (const q of Z.all) if (!q.up8) q.awake = true;
            }
          }
        }
        if (S.goal && Math.floor(t) !== S.sec) ((S.sec = Math.floor(t)), !S.turning && this.doel(S));
      }
      if (S.step === 1) {
        S.tear = Math.min(1, S.tear + dt);
        S.water = Math.min(3.0, S.water + dt * 0.044);
        if (R() < dt * 0.5) S.shake = Math.max(S.shake, 0.8);
        if (f.x > 35.75) {
          S.step = 2;
          D.water.go(0);
          this.doel(S);
          f.hp = Math.min(100, f.hp + 25);
          H.say("De waterdichte deur zit dicht!", "Henk op de brug: “De deur is op slot! De kapitein heeft de sleutel!”", 4200, "#9fe8a8");
        }
      }
      if (S.step >= 2) {
        S.tear = Math.max(0, S.tear - dt * 0.5);
        if (f.x < 45 && R() < dt * 0.9) D.water.shake = 0.35;
      }
      if (S.step === 2) {
        if (D.kap.want < 0.5 && Math.hypot(f.x - 49, f.z + 1.17) < 1.4) {
          D.kap.go(1);
          S.kap.awake = true;
          this.doel(S);
          H.say("“MIJN SCHIP!”", "De kapitein is niet blij met bezoek", 1800, "#ff9a7a");
        } else if (!S.have && !S.key.on && D.kap.want > 0.5 && S.goal && Math.hypot(S.goal.x - S.kap.x, S.goal.z - S.kap.z) > 1.2) this.doel(S);
        if (S.have && f.x > 57.3) {
          S.step = 3;
          S.waveT = 4.5;
          this.deck(S);
          this.doel(S);
          H.say("Het dek!", "Let op de golven. B = vasthouden", 2800, "#bfe0ff");
        }
      }
      if (S.step === 3) {
        if (D.brug.want < 0.5 && Math.hypot(f.x - P.brug[0], f.z - P.brug[1]) < 1.7) {
          D.brug.go(1);
          this.doel(S);
          H.say("Henk: “Eindelijk! Ik kan niet varen!”", "Pak het stuur", 2600, "#bfe0ff");
        }
        if (f.x > 79.5 && D.brug.want > 0.5) {
          D.brug.go(0);
          this.doel(S);
          S.goal = { x: P.stuur[0] - 0.55, z: P.stuur[1], label: "Pak het stuur!" };
        }
        if (f.x > 79 && Math.hypot(f.x - P.stuur[0] + 0.55, f.z - P.stuur[1]) < 0.9) {
          S.step = 4;
          S.stT = 0;
          S.goal = null;
          f.light(false);
          f.hold.visible = false;
          for (const q of [...Z.all]) q.awake = false;
          H.say("Vaar tussen de lichten door!", "← en → = sturen · rood links, groen rechts", 3800, "#ffd98a");
        }
      }
      f.hold.visible = S.step < 4;
      this.hud.arm = S.step < 4;
    },
    world(dt, S, t) {
      S.fx.update(dt);
      S.drops.update(dt);
      S.seaU.uOff.value.set(S.trip, S.lat);
      S.world.position.set(-S.trip, 0, -S.lat);
      const h = S.henk;
      if (h.state === "mens") {
        const f = S.me;
        const w = S.step === 4 ? -PI / 2 : Math.atan2(-(f.x - h.x), -(f.z - h.z));
        h.yaw += Math.atan2(sin(w - h.yaw), cos(w - h.yaw)) * Math.min(1, dt * 3);
      }
      h.y = S.spots.y[2];
      h.pose(dt);
      h.place();
    },
    after(dt, S, over) {
      const t = c7.U.time.value;
      this.flow(dt, S, t);
      if (S.step === 4 && over === "win") {
        S.trip += dt * 2.5;
      }
      S.me.update(dt, { freeze: true, roll: S.roll * 0.4 });
      S.me.hold.visible = S.step < 4;
      S.horde.update(dt, S.me);
      S.gore.update(dt);
      this.world(dt, S, t);
    },
    idle(t, S, dt) {
      const f = S.me;
      f.v = 0;
      f.yaw = S.spots.start[2] + sin(t * 0.2) * 0.3;
      this.flow(dt, S, t);
      f.apply(dt, { roll: S.roll * 0.5 });
      S.horde.update(dt, null);
      this.world(dt, S, t);
    },
    over(ctx, S) {
      const W = G.W;
      const h = G.H;
      if (S.step === 0) {
        H.panel(ctx, W - 148, 14, 134, 62, 0.5);
        S.kl.forEach((k, i) => H.text(ctx, `${k.k >= 1 ? "●" : "○"} ${k.n}`, W - 138, 32 + i * 18, 12, k.k >= 1 ? "#9fe8a8" : "#fff", "left", 700));
      }
      if (S.step < 2) H.bar(ctx, 20, 56, 110, "WATER", c7.clamp(S.water / 2.9, 0, 1), "#58a8e8", S.step === 1);
      if (S.turning && S.step === 0) H.bar(ctx, W / 2 - 90, h - 96, 180, "AFSLUITER DICHTDRAAIEN…", S.turning.k, "#ffd98a");
      if (S.air < 0.98) H.bar(ctx, W / 2 - 90, h - 60, 180, "LUCHT", S.air, "#8fd0ff", S.air < 0.4);
      if (S.wave && S.wave.t < 0.6) H.hint(ctx, "GOLF! Houd B ingedrukt");
      if (S.step === 4) {
        H.bar(ctx, 20, 56, 110, "ROMP", S.hull / 100, S.hull > 35 ? "#8ac8ff" : "#ff6a55", S.hull < 35);
        H.bar(ctx, W / 2 - 100, 18, 200, `NAAR HET EILAND  ${Math.max(0, Math.round(TRIP - S.trip))} m`, c7.clamp(S.trip / TRIP, 0, 1), "#ffd98a");
        const g = S.gates.find((g) => g.s > S.trip + 3);
        if (g && !S.end) {
          const e = g.c - S.lat;
          if (abs(e) > 6) H.text(ctx, e > 0 ? "sturen →" : "← sturen", W / 2 + (e > 0 ? 150 : -150), h - 60, 18, "#ffd98a", "center", 800);
        }
      }
    },
    hud: { arm: true },
    status: (S) => ["🚢 Draai de afsluiters dicht", "🌊 RENNEN! Naar boven!", "🔑 De sleutel van de brug", "⛈️ Over het dek naar de brug", "🧭 Vaar naar het eiland"][S.step],
  });
  const L = G.c8level8;
})();
