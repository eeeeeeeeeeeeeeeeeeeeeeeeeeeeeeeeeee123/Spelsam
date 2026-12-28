// Chapter 9, level 6 (76 years): an earthquake, forty floors up. Restaurant, office, window cleaner's cradle, and then run.
(() => {
  const c7 = G.c7;
  const H = c7.hud;
  const R = Math.random;
  const { sin, cos, PI, abs, min, max, hypot } = Math;
  const YA = 160;
  const YB = 156;
  const BX = -10; // the cradle hangs here
  const BZ = 22.95;
  const PARK = 204;
  const SCHEUR = [[50, 1.9, 0.0], [71, 2.1, 1.3], [92, 2.0, 2.2], [113, 2.3, 4.0], [133, 2.1, 5.1], [153, 2.3, 0.7], [172, 2.2, 3.1]];
  const LANE = [-2.4, -1.2, 0, 1.2, 2.4];
  const gat = (x, y, cx, cy, rx, ry, sd) => ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 < 1 + 0.35 * sin(5 * Math.atan2(y - cy, x - cx) + sd);
  const spleet = (x, y, y0, w, sd) => x < -4.9 && abs(y - y0 - 0.35 * sin(x * 1.7 + sd)) < w / 2;
  const kier = (x, z) => {
    for (const [z0, w, sd] of SCHEUR) {
      const h = (w * (0.55 + 0.45 * cos((x / 15) * PI * 0.5))) / 2;
      if (abs(z - z0 - 0.5 * sin(x * 0.5 + sd) - 0.22 * sin(x * 1.9 + sd * 2)) < h) return z0;
    }
    return 0;
  };
  // furniture on wheels in the office: name, middle x, z, how far, speed, phase, half width, half depth
  const ROL = [["kast", -10.4, -9.6, 3.9, 1.05, 0, 0.52, 0.27], ["kopieer", -10.2, -0.7, 4.2, 1.05, 0.5, 0.42, 0.38], ["bureau", -10.6, 2.3, 3.6, 1.05, 2.6, 0.86, 0.44], ["kast", -10, 10.4, 4.3, 1.05, 0.9, 0.52, 0.27], ["kopieer", -10.6, 13.0, 4.0, 1.05, 3.6, 0.42, 0.38], ["stoel9", -9, -7.4, 4.0, 1.05, 1.1, 0.3, 0.3], ["stoel9", -10, 11.6, 4.4, 1.05, 4.0, 0.3, 0.3], ["koeler", -10.4, 17.6, 3.6, 1.05, 1.8, 0.2, 0.2]];

  // walls of a whole city from plain boxes: windows are drawn by the shader, each building in its own way
  c7.gevelMat = () => {
    const T = c7.T;
    const m = new T.MeshStandardMaterial({ color: 0xffffff, roughness: 0.85 });
    c7.hook(m, "gevel", (s) => {
      s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nvarying vec3 vLp, vSc, vNo; varying float vSd;").replace(
        "#include <begin_vertex>",
        `#include <begin_vertex>
 mat4 gm = modelMatrix;
#ifdef USE_INSTANCING
 gm = modelMatrix * instanceMatrix;
#endif
 vSc = vec3(length(gm[0].xyz), length(gm[1].xyz), length(gm[2].xyz)); vLp = position * vSc; vNo = normal; vSd = fract(sin(dot(vSc.xz + vSc.yy, vec2(12.9898, 78.233))) * 43758.5);`,
      );
      s.fragmentShader = s.fragmentShader
        .replace("#include <common>", `#include <common>
 varying vec3 vLp, vSc, vNo; varying float vSd; float gGlas = 0.0; float gRnd = 0.0;
 float gh(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5); }
 float gb(float x, float a, float b, float w){ return smoothstep(a - w, a + w, x) * (1.0 - smoothstep(b - w, b + w, x)); }`)
        .replace("#include <color_fragment>", `#include <color_fragment>
 vec3 gn = abs(vNo);
 if (gn.y < 0.5) {
   float W = gn.x > gn.z ? vSc.z : vSc.x; float u = (gn.x > gn.z ? vLp.z : vLp.x) + W * 0.5;
   float cw = vSd < 0.35 ? 3.4 : vSd < 0.7 ? 2.4 : 1.8; float ch = 3.8;
   float n = max(1.0, floor(W / cw + 0.5)); vec2 g = vec2(u / W * n, vLp.y / ch); vec2 f = fract(g); vec2 id = floor(g) + floor(vSd * 91.0) + gn.x * 37.0;
   vec2 fw = clamp(fwidth(g) * 0.7, 0.001, 0.5);
   float a = vSd < 0.35 ? gb(f.x, 0.04, 0.96, fw.x) * gb(f.y, 0.30, 0.86, fw.y) : vSd < 0.7 ? gb(f.x, 0.20, 0.80, fw.x) * gb(f.y, 0.28, 0.82, fw.y) : gb(f.x, 0.04, 0.96, fw.x) * gb(f.y, 0.10, 0.95, fw.y);
   gRnd = gh(id); gGlas = a * step(0.6, vLp.y);
   vec3 gc = mix(vec3(0.022, 0.032, 0.042), vec3(0.30, 0.29, 0.26), step(0.80, gRnd) * 0.8);
   diffuseColor.rgb *= 0.86 + 0.14 * smoothstep(0.0, 0.06, f.y);
   diffuseColor.rgb = mix(diffuseColor.rgb, gc, gGlas);
 } else diffuseColor.rgb *= 0.62;
 diffuseColor.rgb *= 0.45 + 0.55 * smoothstep(0.0, 16.0, vLp.y);`)
        .replace("#include <roughnessmap_fragment>", "#include <roughnessmap_fragment>\n roughnessFactor = mix(roughnessFactor, 0.10, gGlas);")
        .replace("#include <emissivemap_fragment>", "#include <emissivemap_fragment>\n totalEmissiveRadiance += vec3(1.0, 0.74, 0.42) * 0.55 * gGlas * step(0.90, fract(gRnd * 7.31));");
    });
    return m;
  };

  const L = (G.c9level6 = c7.walkLevel({
    title: "Level 6: Aardbeving in Tokio (76 jaar)",
    intro: `<b>Japan.</b> Jullie eten sushi op de 40e verdieping, en dan begint alles te schudden. Naar beneden, voordat de toren instort!<br>
      <b>↑ ↓</b> lopen · <b>← →</b> draaien · <b>A D</b> opzij · <b>Shift</b> = rennen · <b>spatie</b> = springen of iets doen.<br>
      Bij een <b>NASCHOK</b>: houd <b>C of B</b> vast (bukken), anders val je om. Kijk uit voor de <b>rode cirkels</b>: daar valt iets!`,
    next: "c9level7",
    needs: { tex: ["asphalt", "concrete", "dirt", "wood", "fabric", "gravel", "meadow", "grass", "bark", "z_plafond", "z_stuc", "r_blok"], packs: ["r_japan", "r_groen", "flora", "cars", "r_mens_a", "r_mens_b", "r_mens_e", "z_wapens", "z_bloed"], sky: "z_dageraad" },
    fov: 72,
    near: 0.05,
    far: 6000,

    build(S) {
      const T = c7.T;
      c7.light(S, { sky: "z_dageraad", horizon: true, haze: 7, rot: 2.2, density: 0.00042, sunI: 3.0, envI: 1.0, expo: 1.05, shadowSize: 42, ground: [0.2, 0.2, 0.2] });
      S.hemi = new T.HemisphereLight(0xfff0e0, 0xf6ece0, 1.6); // light that bounces around indoors
      S.scene.add(S.hemi);
      const rnd = c7.rng(76);
      const J = "r_japan";
      const put = (name, x, y, z, ry = 0, pack = J, par = S.scene) => {
        const m = c7.model(pack, name);
        m.position.set(x, y, z);
        m.rotation.y = ry;
        m.traverse((o) => o.isMesh && ((o.castShadow = !o.material.transparent), (o.receiveShadow = true)));
        par.add(m);
        return m;
      };
      S.lods = [];
      const P_ = {};
      const M = (n) => (P_[n] ||= []);
      const spread = (pack, name, o = {}) => P_[name]?.length && S.lods.push(c7.scatter({ near: c7.model(pack, name), items: P_[name], cell: o.cell || 90, lod: o.lod || 200, max: o.max || 200, cast: o.cast }));

      // ------------------------------------------------ the city
      const gm = c7.gevelMat();
      const box = S.track(new T.BoxGeometry(1, 1, 1).translate(0, 0.5, 0));
      const B = [];
      const KL = [0xb8b0a4, 0x9a9488, 0xc8c4bc, 0x8a8e94, 0xa87a62, 0x6a7078, 0xd8d2c4, 0x7a6a5e, 0xa8a8a4];
      const huis = (x, z, w, d, h) => B.push([x, z, w, d, h, KL[(rnd() * KL.length) | 0]]);
      const vrij = (x, z, w, d) => !(abs(x) < 17 + w / 2 && z > -40 - d / 2 && z < 200) && !(abs(x) < 30 + w / 2 && abs(z) < 36 + d / 2) && !(abs(x) < 74 + w / 2 && z > 190 - d / 2 && z < 372 + d / 2);
      for (let i = -19; i <= 19; i++)
        for (let j = -17; j <= 27; j++) {
          const cx = i * 48 + (i % 3) * 2;
          const cz = j * 50;
          const far = hypot(cx, cz);
          for (const [a, b] of [[-8.6, -9], [8.6, -9], [-8.6, 9], [8.6, 9]]) {
            const w = 12 + rnd() * 5;
            const d = 12 + rnd() * 5;
            const tall = far > 190 && rnd() < 0.13;
            if (rnd() < 0.05 || !vrij(cx + a, cz + b, w, d)) continue;
            huis(cx + a, cz + b, w, d, tall ? 70 + rnd() * 90 : 12 + rnd() * rnd() * 52 + (far > 500 ? 10 : 0));
          }
        }
      // both sides of the street we will run through
      const SH = ["winkel1", "winkel2", "winkel3", "winkel4"];
      const BO = ["bord1", "bord2", "bord3", "bord4", "bord5"];
      S.borden = [];
      for (const s of [-1, 1])
        for (let z = 32, k = s > 0 ? 2 : 0; z < 192; z += 10.6, k++) {
          const h = 16 + rnd() * 26;
          huis(s * 23.6, z, 15, 10.5, h);
          M(SH[k % 4]).push(c7.mtx(s * 15.9, 0.1, z, -s * PI * 0.5));
          const n = BO[(k * 3 + (s > 0 ? 1 : 0)) % 5];
          S.borden.push(put(n, s * 15.0, 7.4 + rnd() * 2.5, z + 3.6, 0));
          if (k % 3 === 1) M("automaat").push(c7.mtx(s * 14.4, 0.14, z - 4.6, -s * PI * 0.5));
          if (rnd() < 0.7) M(BO[(k + 2) % 5]).push(c7.mtx(s * 15.0, 13 + rnd() * 5, z - 3, 0));
        }
      const im = new T.InstancedMesh(box, gm, B.length);
      const mm = new T.Matrix4();
      B.forEach(([x, z, w, d, h, c], i) => {
        im.setMatrixAt(i, mm.makeScale(w, h, d).setPosition(x, 0, z));
        im.setColorAt(i, new T.Color(c));
      });
      im.castShadow = im.receiveShadow = true;
      im.frustumCulled = false;
      S.scene.add(im);
      // boxes and tanks on the roofs
      const rm = new T.InstancedMesh(box, S.track(new T.MeshStandardMaterial({ color: 0xffffff, roughness: 0.8 })), B.length * 2);
      let n = 0;
      for (const [x, z, w, d, h] of B)
        for (let k = 0; k < 2; k++) {
          const a = 1.5 + rnd() * 3.4;
          rm.setMatrixAt(n, mm.makeScale(a, 1 + rnd() * 2.4, 1.5 + rnd() * 3).setPosition(x + (rnd() - 0.5) * (w - 5), h, z + (rnd() - 0.5) * (d - 5)));
          rm.setColorAt(n++, new T.Color([0x9a9a98, 0xc8c8c4, 0x5a6a6a, 0xb0a898][(rnd() * 4) | 0]));
        }
      rm.frustumCulled = false;
      rm.castShadow = true;
      S.scene.add(rm);
      // cars in the other streets, only seen from high up
      const cm = new T.InstancedMesh(box, rm.material, 900);
      n = 0;
      for (let i = 0; i < 900; i++) {
        const along = rnd() < 0.5;
        const g = Math.floor(rnd() * 24) - 12;
        const x = along ? g * 48 + (g % 3) * 2 + 24 + (rnd() < 0.5 ? 3 : -3) : (rnd() - 0.5) * 1100;
        const z = along ? (rnd() - 0.3) * 1100 : g * 50 + 25 + (rnd() < 0.5 ? 3 : -3);
        if ((abs(x) < 26 && z > -40 && z < 380) || (abs(x) < 80 && z > 180 && z < 380)) continue;
        cm.setMatrixAt(n, mm.makeScale(along ? 1.8 : 4.4, 1.45, along ? 4.4 : 1.8).setPosition(x, 0.02, z));
        cm.setColorAt(n++, new T.Color([0xf0f0ec, 0x1a1a1c, 0xb82a22, 0x3a5a8a, 0xd8b030, 0x8a8c90][(rnd() * 6) | 0]));
      }
      cm.count = n;
      cm.frustumCulled = false;
      S.scene.add(cm);
      // ground around the street with the cracks
      const as = c7.model(J, "straat");
      let am = null;
      as.traverse((o) => o.isMesh && /asfalt/.test(o.material.name) && (am = o.material));
      am.color.setRGB(1.9, 1.9, 1.95);
      const vlak = (x0, z0, x1, z1, y, mat, uv = 0.4) => {
        const g = S.track(new T.PlaneGeometry(x1 - x0, z1 - z0).rotateX(-PI / 2));
        const u = g.attributes.uv;
        const p = g.attributes.position;
        for (let i = 0; i < u.count; i++) u.setXY(i, p.getX(i) * uv, p.getZ(i) * uv);
        g.setAttribute("color", new T.BufferAttribute(new Float32Array(p.count * 3).fill(1), 3));
        const q = new T.Mesh(g, mat);
        q.position.set((x0 + x1) / 2, y, (z0 + z1) / 2);
        q.receiveShadow = true;
        S.scene.add(q);
        return q;
      };
      vlak(-3000, -3000, -15, 3000, -0.02, am);
      vlak(15, -3000, 3000, 3000, -0.02, am);
      vlak(-15, -3000, 15, 24, -0.02, am);
      vlak(-15, 196, 15, 3000, -0.02, am);
      const gr = c7.terrainMat({ layers: [{ tex: "meadow", uv: 0.3, far: 0.12, tint: [0.9, 1.05, 0.7] }, { tex: "gravel", uv: 0.5, far: 0.2, tint: [1.25, 1.18, 1.05] }], sv: false, bump: 1 });
      S.h = (x, z) => 0.1 + c7.smooth(5, 30, abs(x)) * 1.1 * (0.6 + 0.4 * sin(x / 11 + z / 17)) + c7.smooth(300, 360, z) * 5;
      c7.ground(S, { x0: -66, z0: 199, x1: 66, z1: 367, step: 2, block: 33, mat: gr, h: (x, z) => S.h(x, z), w: (x, z, W) => ((W[1] = c7.smooth(4.4, 3.4, abs(x + 0.8 * sin(z / 14)))), (W[0] = 1 - W[1])) });
      S.scene.add(as);
      as.traverse((o) => o.isMesh && ((o.receiveShadow = true), (o.material.side = T.DoubleSide)));
      put("torii", 0, 0.05, 210, PI);
      put("torii", 0, 0.05, 246, PI);
      for (let z = 206; z < 300; z += 9) for (const s of [-1, 1]) put("toro", s * 5.6, S.h(5.6, z), z, 0);
      for (let i = 0; i < 90; i++) {
        const x = (rnd() < 0.5 ? -1 : 1) * (7.5 + rnd() * 55);
        const z = 203 + rnd() * 155;
        M("bloesem").push(c7.mtx(x, S.h(x, z) - 0.08, z, rnd() * 6, 0.9 + rnd() * 0.6));
      }
      for (let i = 0; i < 2600; i++) {
        const x = (rnd() < 0.5 ? -1 : 1) * (4.4 + rnd() ** 1.4 * 50);
        const z = 201 + rnd() * 110;
        M("gras2").push(c7.mtx(x, S.h(x, z) - 0.03, z, rnd() * 6, 0.7 + rnd() * 0.6));
      }
      for (const s of [-1, 1]) for (let z = 40; z < 190; z += 27) M("paal").push(c7.mtx(s * 8.6, 0.12, z + (s > 0 ? 9 : 0), PI / 2));
      put("stoplicht", 8.4, 0.14, 36, PI);
      put("stoplicht", -8.4, 0.14, 118, 0);
      for (const k of SH) spread(J, k, { cell: 200, lod: 330, max: 330 });
      for (const k of BO) spread(J, k, { cell: 200, lod: 330, max: 330 });
      spread(J, "automaat", { cell: 200, lod: 150, max: 150 });
      spread(J, "paal", { cell: 300, lod: 300, max: 300 });
      spread("r_groen", "bloesem", { cell: 60, lod: 400, max: 400 });
      spread("flora", "gras2", { cell: 30, lod: 46, max: 46, cast: false });
      S.lods.forEach((l) => S.scene.add(l));
      // cables between the poles
      for (const s of [-1, 1]) for (const [dx, y] of [[-1, 9.5], [1, 9.5], [0.4, 10.3]]) for (let z = 40; z < 180; z += 27) c7.line && S.scene.add(this.draad(S, s * 8.6 + dx * 0.0, y, z + (s > 0 ? 9 : 0), 27, dx));
      const tt = put("tokiotoren", -230, 0, 560, 0.3);
      tt.traverse((o) => o.isMesh && ((o.castShadow = false), (o.frustumCulled = false)));
      this.fuji(S);

      // ------------------------------------------------ the tower; everything in one group, because it will come down
      const to = (S.toren = new T.Group());
      S.scene.add(to);
      const sh = new T.Mesh(box, gm.clone());
      sh.material.onBeforeCompile = gm.onBeforeCompile;
      sh.material.customProgramCacheKey = gm.customProgramCacheKey;
      sh.material.color.set(0xb0b4b8);
      sh.scale.set(32.3, YB - 4.55, 44.3);
      sh.castShadow = sh.receiveShadow = true;
      to.add(sh);
      put("verd_a", 0, YA, 0, 0, J, to);
      put("verd_b", 0, YB, 0, 0, J, to);
      put("verd_c", 0, YB - 4, 0, 0, J, to);
      put("dak", 0, YA + 3.6, 0, 0, J, to);

      // furniture: restaurant
      S.solid = [{ x0: -5, x1: 5, z0: -8, z1: 8, top: 170, low: 150 }, { x0: -3.4, x1: 3.4, z0: 7.9, z1: 21.6, top: 163, low: YA }];
      const vast = (x, z, w, d, y, h) => S.solid.push({ x0: x - w, x1: x + w, z0: z - d, z1: z + d, top: y + h, low: y });
      for (const [x, z, r] of [[8, 14.6, 0], [13, 10.5, 0.2], [7.6, 6.2, -0.1], [13.2, 4.2, 0], [8.2, -5.4, 0.1], [13, -9.6, 0], [-1.2, -18.8, 0.1], [12.6, 17.4, 0], [-12.8, 1, 0], [-8, 5, 0], [-12, 12, 0]]) {
        put("eettafel", x, YA, z, r, J, to);
        vast(x, z, 0.95, 0.6, YA, 0.45);
      }
      put("toog", 0.4, YA, -13.4, 0, J, to);
      vast(0.4, -13.4, 3.3, 0.6, YA, 1.0);
      for (const [x, z, r, sx] of [[10.4, 12.4, 0, 0], [8, -8.6, 0, 0], [-6.4, -11, PI / 2, 0], [7.2, 1.8, 0, 0]]) {
        const q = put("scherm", x, YA, z, r, J, to);
        void sx;
        S.scherm ||= [];
        S.scherm.push(q);
        q.x9 = x;
        q.z9 = z;
      }
      for (const [x, z, k] of [[2.4, 10.5, 1.5], [-0.8, 13.6, 1.7], [1.4, 17, 1.6], [-2, 9.4, 1.2], [-1.6, 19.4, 1.5], [2.5, 20, 1.2]]) put("puinhoop", x, YA - 0.1, z, k * 4, J, to).scale.set(k, k * 1.4, k);
      S.lamp = [];
      for (const [x, z] of [[8, 14.6], [13, 10.5], [7.6, 6.2], [13.2, 4.2], [8.2, -5.4], [13, -9.6], [-1.2, -18.8], [-2.4, -12.2], [0.4, -12.2], [3.2, -12.2], [-12.8, 1], [6, -17], [-6, -17]]) S.lamp.push(put("lampion", x, YA + 3.4, z, 0, J, to));
      // a beam in the way: duck
      const balk = (x, z, y) => {
        put("balk", x, y + 1.32, z, 0, J, to).rotation.z = 0.03;
        S.solid.push({ x0: x - 5.7, x1: x + 5.7, z0: z - 0.18, z1: z + 0.18, top: y + 9, low: y + 1.02 });
      };
      balk(10.6, 0.8, YA);
      balk(-10.6, 15.2, YB);
      // office
      for (const [nm, x, z, r] of [["bureau", 8, 14, 0], ["bureau", 11, 14, 0], ["bureau", 8, 18, PI], ["bureau", 13, 18, PI], ["kast", 3, 21, PI], ["bureau", 1, 14, 0.4], ["bureau", -2, 17, 2], ["kast", -14.7, -18, PI / 2], ["kast", -14.7, -16.7, PI / 2], ["bureau", -3, -13, 0.5], ["bureau", 2, -16, 3], ["kopieer", 5, -12, 1], ["koeler", -5.4, -9.4, 0], ["bureau", -13.8, 4.6, PI / 2], ["bureau", -14, -1.6, PI / 2]]) {
        put(nm, x, YB, z, r, J, to);
        const [w, d] = { bureau: [0.86, 0.45], kast: [0.5, 0.3], kopieer: [0.42, 0.38], koeler: [0.2, 0.2] }[nm];
        const k = abs(sin(r)) > 0.7;
        vast(x, z, k ? d : w, k ? w : d, YB, 1.4);
      }
      put("puinhoop", -10.4, YB, -15.4, 1, J, to).scale.set(0.8, 0.35, 0.8);
      S.solid.push({ x0: -5, x1: 15.6, z0: -22, z1: -9.9, top: 157.6, low: YB, on: false });
      S.rol = ROL.map((r) => {
        const m = put(r[0], r[1], YB, r[2], 0, J, to);
        const b = { x0: 0, x1: 0, z0: r[2] - r[7], z1: r[2] + r[7], top: YB + 1.3, low: YB };
        return { r, m, b, x: r[1], vx: 0 };
      });

      // ------------------------------------------------ the cradle
      S.bak = { g: put("bak", BX, YB, BZ), y: YB, v: 0, roll: 0 };
      S.kabel = [-2.7, 2.7].map((x) => {
        const c = new T.Mesh(S.track(new T.CylinderGeometry(0.018, 0.018, 1, 5).translate(0, 0.5, 0)), S.track(new T.MeshStandardMaterial({ color: 0x2a2a2a, roughness: 0.5, metalness: 0.6 })));
        c.frustumCulled = false;
        S.scene.add(c);
        c.x9 = x;
        return c;
      });
      const mk = S.track(new T.MeshBasicMaterial({ color: 0xff2a10, transparent: true, opacity: 0.55, depthWrite: false, toneMapped: false, fog: false }));
      S.baan = LANE.map((x) => {
        const p = new T.Mesh(S.track(new T.PlaneGeometry(1.05, 1.05).rotateX(-PI / 2)), mk);
        p.position.set(x, 0.02, 0);
        p.visible = false;
        S.bak.g.add(p);
        return p;
      });
      // things that fall: a pool, with a red circle where they will land
      const ring = S.track(new T.RingGeometry(0.8, 1.0, 36).rotateX(-PI / 2));
      const disc = S.track(new T.CircleGeometry(1, 36).rotateX(-PI / 2));
      const dm = S.track(new T.MeshBasicMaterial({ color: 0x3a0600, transparent: true, opacity: 0.4, depthWrite: false }));
      const val = (nm, k = 1) => {
        const m = put(nm, 0, -50, 0);
        m.scale.setScalar(k);
        const g = new T.Group();
        g.add(new T.Mesh(ring, mk), new T.Mesh(disc, dm));
        g.visible = false;
        S.scene.add(g);
        return { m, g, on: 0, n: nm };
      };
      S.val = { in: Array.from({ length: 7 }, () => val("plafondstuk")), uit: [...Array.from({ length: 4 }, () => val("kozijn", 1.2)), ...Array.from({ length: 4 }, () => val("airco", 1.2)), ...Array.from({ length: 4 }, () => val("puinhoop", 0.55)), val("bord1", 0.8), val("bord3", 0.8)] };
      S.los = ["kozijn", "airco", "kozijn", "airco", "puinhoop", "kozijn", "airco", "bord3", "kozijn", "puinhoop"].map((nm) => ({ m: put(nm, 0, -60, 0), on: 0 }));

      // ------------------------------------------------ the street: cars, falling poles, people
      const cars = Object.keys(c7.pack("cars").obj).filter((k) => /^(auto|car|wagen|sedan|hatch|suv|bus|busje|taxi|kombi|stadsauto|bestel)/.test(k));
      S.carNames = Object.keys(c7.pack("cars").obj);
      [[-3.8, 44, 0.1], [3.6, 60, 2.9], [-2.6, 82, 0.9], [4.4, 100, 0.2], [-4.6, 106, 3.3], [2.0, 126, -0.8], [-3.6, 143, 0.2], [4, 163, 3], [-1.6, 181, 1.2]].forEach(([x, z, r], i) => {
        if (!cars.length) return;
        put(cars[i % cars.length], x, 0, z, r, "cars");
        const k = abs(sin(r));
        const w = 0.95 + k * 1.2;
        const d = 2.15 - k * 1.2;
        S.solid.push({ x0: x - w, x1: x + w, z0: z - d, z1: z + d, top: 1.5, low: 0 });
      });
      S.pol = [[1, 58], [-1, 86], [1, 105], [-1, 139], [1, 158]].map(([s, z]) => {
        const g = new T.Group();
        g.position.set(s * 8.2, 0.1, z);
        put("paal", 0, 0, 0, PI / 2, J, g);
        S.scene.add(g);
        return { g, s, z, t: 0, b: { x0: s > 0 ? -2.6 : -8.2, x1: s > 0 ? 8.2 : 2.6, z0: z - 0.25, z1: z + 0.25, top: 0.5, low: 0, on: false } };
      });
      S.solid.push(...S.pol.map((p) => p.b), ...S.rol.map((r) => r.b));

      S.folk = new c7.Folk(S, ["henk", "kantoor", "kantoor2", "kantoorv", "ober"], 26);
      S.henk = S.folk.add({ n: "henk" });
      S.maat = new c7.Maat(S, S.henk, { gap: 1.8 });
      const K3 = ["kantoor", "kantoorv", "kantoor2"];
      S.bangen = [[12.6, YA, 17.9, "ober"], [14.4, YA, -14, "kantoor"], [3.4, YA, -18.6, "kantoorv"], [-14.2, YB, -11.5, "kantoor2"], [-14.4, YB, 11, "kantoorv"], [-5.8, YB, 18.5, "kantoor"]].map(([x, y, z, nm]) => S.folk.add({ n: nm, x, y, z, yaw: rnd() * 6, pose: "bang" }));
      S.ren = Array.from({ length: 13 }, (_, i) => S.folk.add({ n: K3[i % 3], x: 0, y: 0, z: 0, yaw: PI, pose: "ren" }));
      const img = c7.pack("common").img.sprites;
      S.stof = new c7.Particles(S, { max: 260, img, grid: 4, near: 1.2 });
      S.wolk = new c7.Particles(S, { max: 220, img, grid: 4, near: 5 });
      S.gruis = new c7.Particles(S, { max: 260, img: c7.pack("z_bloed").img.spat, grid: 4, near: 0.2 });
      S.blad = new c7.Particles(S, { max: 200, img: c7.pack("z_bloed").img.spat, grid: 4, near: 0.4 });

      S.me = new c7.Avon(S, { eye: 1.6, duck: 1.25, speed: 2.9, jump: 4.7, grav: 13, heal: 4, ground: (x, z, py) => this.grond(S, x, z, py) });
      S.acts = [
        { x: BX, z: 21.2, r: 2.2, y: YB, label: "In de glazenwassersbak stappen", on: () => S.fase === 1, do: () => this.instap(S) },
        { x: 0, z: BZ, r: 7, y: 0, label: () => `SCHOP TEGEN DE MOTOR!  ${6 - S.schop}x`, on: () => S.fase === 2 && S.vastT > 0 && S.schop < 6, do: () => this.trap(S) },
      ];
      S.onDead = () => L.lose((S.why || "Bedolven onder het puin") + ".", 1.6);
      this.reset(S);
      this.wereld(0, S, 0);
    },
    draad(S, x, y, z, len, dx) {
      const T = c7.T;
      const p = Array.from({ length: 9 }, (_, i) => new T.Vector3(x + dx, y - 0.9 * (1 - ((i - 4) / 4) ** 2), z + (len * i) / 8));
      return new T.Line(S.track(new T.BufferGeometry().setFromPoints(p)), (S.dm ||= S.track(new T.LineBasicMaterial({ color: 0x0c0c0c }))));
    },
    fuji(S) {
      const T = c7.T;
      const pr = [];
      for (let i = 0; i <= 26; i++) {
        const k = i / 26;
        pr.push(new T.Vector2(90 + 2100 * (1 - k) ** 1.9, k * 760));
      }
      pr.push(new T.Vector2(0, 735));
      const g = S.track(new T.LatheGeometry(pr, 90));
      const p = g.attributes.position;
      const c = new Float32Array(p.count * 3);
      for (let i = 0; i < p.count; i++) {
        const a = Math.atan2(p.getZ(i), p.getX(i));
        const y = p.getY(i);
        const rib = sin(a * 9) * 0.5 + sin(a * 23 + 1) * 0.3 + sin(a * 41) * 0.2;
        p.setX(i, p.getX(i) * (1 + 0.03 * rib));
        p.setZ(i, p.getZ(i) * (1 + 0.03 * rib));
        const s = c7.smooth(430, 520, y + rib * 95);
        const q = [0.10, 0.14, 0.20];
        for (let k = 0; k < 3; k++) c[i * 3 + k] = c7.lerp(q[k], [0.86, 0.9, 0.98][k], s);
      }
      g.setAttribute("color", new T.BufferAttribute(c, 3));
      g.computeVertexNormals();
      const m = new T.Mesh(g, S.track(new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.95, side: T.DoubleSide })));
      m.position.set(1100, -30, 3300);
      m.frustumCulled = false;
      S.scene.add(m);
    },
    grond(S, x, z, py) {
      if (S.fase === 2) return S.bak.y;
      if (S.fase === 3) {
        if (z > 198) return S.h(x, z);
        if (z > 24.2 && kier(x, z)) return -1e9;
        return abs(x) > 7.5 ? 0.14 : 0;
      }
      if (py > YB + 2.6) return gat(x, -z, -10.4, 15.2, 3.2, 3.0, 0) ? YB : YA;
      return spleet(x, -z, 4.2, 1.75, 1) || spleet(x, -z, -6.6, 1.75, 4) || gat(x, -z, 9, 6, 4, 3.4, 2) ? YB - 4 : YB;
    },
    reset(S) {
      const c = S.cp || 0;
      Object.assign(S, { fase: c, tijd: 0, schokT: c === 0 ? 5.4 : 8, schok: 0, valT: c === 0 ? 7 : 2.5, bakT: 0, vastT: 0, schop: 0, los1: 0, nat: 0, golf: 4, eind: 0, stort: 0, why: "", sway: c ? 1 : 0, said: c ? S.said || {} : {}, log: S.log || {}, knal: 0, wit: 0, storm: 0, reeks: 0 });
      Object.assign(S.bak, { y: YB, v: 0, roll: 0, on: 1 });
      S.toren.position.set(0, 0, 0);
      S.toren.rotation.set(0, 0, 0);
      S.toren.visible = true;
      for (const q of [...S.val.in, ...S.val.uit]) (q.on = 0), (q.m.visible = q.g.visible = false);
      for (const q of S.los) (q.on = 0), (q.m.visible = false);
      for (const p of S.pol) (p.t = 0), (p.b.on = false), (p.g.rotation.z = 0);
      for (const q of S.scherm) q.rotation.x = 0;
      S.rects = c < 2 ? [{ x0: -15.4, x1: 15.4, z0: -21.4, z1: 21.6 }] : c === 2 ? [{ x0: BX - 3.1, x1: BX + 3.1, z0: 22.1, z1: 23.75 }] : [{ x0: -14.7, x1: 14.7, z0: 23.4, z1: 340 }];
      const [x, z, y, yaw] = [[10.6, 16.2, YA, 0], [-10.4, -13.2, YB, PI], [BX, BZ, YB, PI], [-2, 26.5, 0, PI]][c];
      S.me.put(x, z, yaw, y);
      S.maat.put(x, z, y, yaw);
      S.vast = [x, z, yaw];
      S.ren.forEach((p, i) => Object.assign(p, { x: ((i * 5.3) % 12) - 6, z: 33 + (i * 7) % 40, pose: "ren", on: c === 3, sp: 3.9 + (i % 5) * 0.16, wait: 0 }));
      if (c === 2) Object.assign(S.henk, { x: BX + 2.5, z: BZ, pose: "staan" });
      S.stof.clear();
      S.wolk.clear();
      S.gruis.clear();
    },
    begin(S) {
      if (!S.cp) H.say("40e verdieping", "Henk: “Deze vis is niet eens gebakken! Ober!”", 3200, "#ffe0a8");
      else H.say(["", "Verder!", "Terug in de bak!", "RENNEN!"][S.cp], "", 1400, "#ffe0a8");
    },
    au(S, n, why, txt, sub) {
      const f = S.me;
      if (S.nat > 0 || f.dead || S.eind) return;
      S.nat = 1.1;
      S.why = why;
      (S.log ||= {})[why] = (S.log[why] || 0) + n;
      f.hurt(n / 1.35, null);
      S.shake = 1.5;
      c7.flash(0.7, 0.05, 0.02, 0.3);
      if (!f.dead) H.say(txt, sub || "", 1200, "#ff9a7a");
    },
    puf(S, x, y, z, n, k = 1, sp = 1) {
      for (let i = 0; i < n; i++) S.stof.add({ x: x + (R() - 0.5) * k, y: y + R() * 0.3 * k, z: z + (R() - 0.5) * k, vx: (R() - 0.5) * 2.4 * sp, vy: (0.3 + R() * 0.9) * sp, vz: (R() - 0.5) * 2.4 * sp, drag: 1.3, life: 1 + R() * 1.2, size: 0.3 * k, grow: 0.9 * k, col: [0.52, 0.5, 0.47], a: 0.34, cell: (R() * 4) | 0 });
      for (let i = 0; i < n * 2; i++) S.gruis.add({ x, y: y + 0.1, z, vx: (R() - 0.5) * 6, vy: 1 + R() * 3.4, vz: (R() - 0.5) * 6, grav: 9.5, life: 0.7 + R() * 0.4, size: 0.03 + R() * 0.05, col: [0.34, 0.32, 0.3], a: 1, cell: 10 });
    },
    // something comes down at x, z
    val(S, x, z, y, o = {}) {
      const l = o.uit ? S.val.uit : S.val.in;
      const q = l.filter((a) => !a.on || a.on > 5)[(R() * 3) | 0] || l.find((a) => !a.on);
      if (!q) return;
      Object.assign(q, { on: 0.001, x, z, y, h: o.uit ? 34 : 3.35, w: o.w || 1.5, r: o.r || 1.0, dmg: o.dmg || 13, uit: o.uit, hit: 0, spin: (R() - 0.5) * 6, ry: R() * 6 });
      q.g.position.set(x, y + 0.03, z);
      q.g.scale.setScalar(0.3);
      q.g.visible = q.m.visible = true;
    },
    vallen(dt, S) {
      const f = S.me;
      for (const q of [...S.val.in, ...S.val.uit]) {
        if (!q.on) continue;
        q.on += dt;
        const k = min(1, q.on / q.w);
        if (!q.hit) {
          q.g.scale.setScalar(q.r * (0.35 + 0.65 * k));
          const fall = q.uit ? k * k : c7.clamp((q.on - (q.w - 0.55)) / 0.55, 0, 1) ** 2;
          q.m.position.set(q.x + (fall ? 0 : 0.03 * sin(q.on * 47)), q.y + 0.12 + q.h * (1 - fall), q.z);
          q.m.rotation.set(q.uit ? q.spin * (1 - k) : 0, q.ry, q.uit ? q.spin * 0.7 * (1 - k) : 0.14 * fall);
          if (q.uit && q.n !== "airco" && q.n !== "puinhoop") q.m.rotation.x += PI / 2;
          if (!q.uit && R() < dt * 24) S.stof.add({ x: q.x + (R() - 0.5) * 1.4, y: q.y + 3.3, z: q.z + (R() - 0.5) * 1.2, vx: 0, vy: -0.8, vz: 0, drag: 0.4, life: 1, size: 0.12, grow: 0.3, col: [0.6, 0.58, 0.55], a: 0.4, cell: (R() * 4) | 0 });
          if (k >= 1) {
            q.hit = 1;
            q.g.visible = false;
            this.puf(S, q.x, q.y + 0.1, q.z, 7, 1.1);
            const d = hypot(f.x - q.x, f.z - q.z);
            S.shake = max(S.shake, 0.9 * c7.smooth(9, 2, d));
            if (d < q.r + 0.05 && abs(f.py - q.y) < 1.5) this.au(S, q.dmg, "Geraakt door vallend puin", "AU!", "Let op de rode cirkels");
          }
        } else if (q.on > q.w + 14) (q.on = 0), (q.m.visible = false);
      }
    },
    naschok(dt, S, t) {
      const f = S.me;
      S.schokT -= dt;
      if (S.schokT < 0 && !S.schok) S.schok = 0.001;
      if (!S.schok) return;
      S.schok += dt;
      const k = S.schok;
      const W = 1.7; // time to react
      if (k > W && k < W + 1.5) {
        S.shake = max(S.shake, 1.15);
        if (k > W + 0.2 && f.crouch < 0.28 && !f.air) this.au(S, 20, "Omgevallen bij een naschok", "OMGEVALLEN!", "Bij een naschok: C of B vasthouden!");
        if (R() < dt * 26) this.puf(S, f.x + (R() - 0.5) * 12, (S.fase ? YB : YA) + 3.2, f.z + (R() - 0.5) * 12, 1, 0.7, 0.4);
        for (const q of S.scherm) if (hypot(q.x9 - f.x, q.z9 - f.z) < 9) q.rotation.x = c7.ease(q.rotation.x, -PI / 2 + 0.03, 3.4, dt);
      }
      if (k > W + 1.5) {
        S.schok = 0;
        S.schokT = 8 + R() * 3.5;
        if (S.n9 === undefined) S.n9 = 0;
      }
      void t;
    },
    instap(S) {
      S.fase = 2;
      S.cp = 2;
      S.schok = 0;
      S.bakT = 0;
      S.rects = [{ x0: BX - 3.1, x1: BX + 3.1, z0: 22.1, z1: 23.75 }];
      S.me.put9 = 1;
      const hp = S.me.hp;
      S.me.put(BX - 0.4, BZ, PI, S.bak.y);
      S.me.hp = hp;
      Object.assign(S.henk, { x: BX + 2.5, z: BZ, y: S.bak.y, pose: "staan", yaw: 2.4 });
      H.say("Henk aan de knoppen", "“Welke is omlaag? Deze?”", 2300, "#ffe0a8");
    },
    trap(S) {
      S.schop++;
      S.shake = max(S.shake, 0.7);
      S.bak.klap = 1;
      if (S.schop >= 6) (S.vastT = 0), H.say("HIJ DOET HET WEER!", "Henk: “Dat deed ik vroeger ook met de tv.”", 1800, "#a8ffb0");
    },
    update(dt, S, t) {
      const f = S.me;
      S.tijd += dt;
      S.nat = max(0, S.nat - dt);
      const inp = {};
      S.sway = c7.ease(S.sway, S.fase < 2 && S.tijd > 3.6 ? 1 : S.fase < 2 ? 0 : 0.3, 1.2, dt);
      S.golfT = 1.05 * S.tijd;
      const zw = sin(t * 1.05);
      inp.roll = 0.042 * zw * S.sway + (S.fase === 2 ? S.bak.roll * 0.55 : 0);
      inp.oy = 0.014 * sin(t * 31) * S.sway * (S.schok > 1.7 ? 2.5 : 1);

      if (S.fase < 2) {
        if (S.tijd > 3.6 && S.fase === 0) c7.once(S, "schud", "AARDBEVING!", "Naar beneden! Loop om de liften heen", 2600, "#ff9a6a");
        this.naschok(dt, S, t);
        // the ceiling comes down where you are heading
        S.valT -= dt;
        if (S.valT < 0) {
          S.valT = 1.9 + R() * 1.3;
          const y = f.py > YB + 2.6 ? YA : YB;
          for (let k = 0; k < (R() < 0.4 ? 2 : 1); k++) this.val(S, c7.clamp(f.x + f.vx * 1.3 + (R() - 0.5) * (1.6 + k * 5), -14.6, 14.6), c7.clamp(f.z + f.vz * 1.3 + (R() - 0.5) * (1.6 + k * 5), -20.6, 20.6), y, { w: 1.45 });
        }
        if (S.fase === 0 && f.py < YB + 0.3) {
          S.fase = S.cp = 1;
          this.puf(S, f.x, YB + 0.1, f.z, 10, 1.4);
          S.shake = 1.2;
          f.hp = min(100, f.hp + 12);
          H.say("39e verdieping: kantoor", "De meubels rollen heen en weer! Zoek een kapot raam", 2600, "#ffe0a8");
        }
        if (S.fase === 0 && f.x < 2 && f.z < -9) c7.once(S, "gat", "Een gat in de vloer!", "Spring er maar in", 2000, "#ffe0a8");
        if (S.fase === 1 && f.py < YB - 2.6) {
          this.au(S, 24, "Door een gat in de vloer gevallen", "GEVALLEN!", "Henk hijst je weer omhoog");
          if (!f.dead) {
            const hp = f.hp;
            const sf = f.safe;
            f.put(S.vast[0], S.vast[1], S.vast[2], YB);
            Object.assign(f, { hp, safe: sf });
          }
        } else if (!f.air && f.py > YB - 0.3) {
          if (!S.vastN || t - S.vastN > 0.5) {
            const ok = [[0, 1.2], [0, -1.2], [0.8, 0], [-0.8, 0]].every(([a, b]) => this.grond(S, f.x + a, f.z + b, f.py) > f.py - 1);
            if (ok) S.vast = [f.x, f.z, f.yaw];
            S.vastN = t;
          }
        }
        // rolling furniture
        for (const q of S.rol) {
          const [, cx, z, A, w, ph, hw, hd] = q.r;
          const x = cx + A * sin(t * w + ph);
          q.vx = A * w * cos(t * w + ph);
          q.x = x;
          q.b.x0 = x - hw;
          q.b.x1 = x + hw;
          if (S.fase === 1 && f.py < YB + 0.9 && abs(f.z - z) < hd + 0.28 && abs(f.x - x) < hw + 0.32) {
            const s = Math.sign(f.x - x) || 1;
            if (s * q.vx > 0.9) this.au(S, 11, "Overreden door kantoormeubels", "BOEM!", q.r[0] === "kopieer" ? "Henk: “Pas op, een kopieerapparaat!”" : "Wacht tot het voorbij rolt");
            f.x = f.lx = c7.clamp(x + s * (hw + 0.34), -15, -5.35);
          }
        }
      } else if (S.fase === 2) this.dalen(dt, S, t, inp);
      else this.straat(dt, S, t, inp);
      this.vallen(dt, S);
      if (S.eind) inp.freeze = true;
      f.update(dt, inp);
      if (S.fase === 2) f.py = f.y = S.bak.y;
      this.wereld(dt, S, t);
    },
    dalen(dt, S, t, inp) {
      const f = S.me;
      const b = S.bak;
      S.bakT += dt;
      const k = S.bakT;
      let v = k < 1.6 ? 0 : k < 3.4 ? 1.4 : -4.5;
      if (k > 3.4) c7.once(S, "om", "OMLAAG!", "Opzij (A en D) als er iets valt!", 1900, "#ffe0a8");
      if (b.y < 88 && S.schop < 6) {
        if (!S.vastT) (S.vastT = 0.001), H.say("DE BAK ZIT VAST!", "Schop tegen de motor: spatie!", 1900, "#ff9a6a"), (S.shake = 1);
        v = 0;
      }
      for (const a of S.acts) if (a.x === 0 || a.bak) (a.bak = 1), (a.x = f.x - sin(f.yaw) * 0.3), (a.z = f.z - cos(f.yaw) * 0.3), (a.y = b.y);
      if (b.y < 34) {
        // one cable goes
        if (!S.los1) {
          S.los1 = 0.001;
          S.shake = 1.8;
          H.say("EEN KABEL BREEKT!", "HOU JE VAST! (C of B)", 2300, "#ff6a4a");
        }
        S.los1 += dt;
        b.roll = c7.ease(b.roll, 0.30 + 0.06 * sin(t * 2.2), 3, dt);
        v = S.los1 > 1.5 ? -9 : -2;
        if (S.los1 > 1.5 && f.crouch < 0.28) this.au(S, 22, "Uit de bak geslingerd", "AU!", "Vasthouden met C of B!");
        inp.dx = -1.1;
      } else b.roll = c7.ease(b.roll, 0.012 * sin(t * 1.3), 2, dt);
      b.v = c7.ease(b.v, v, v ? 1.6 : 6, dt);
      b.y += b.v * dt;
      b.klap = max(0, (b.klap || 0) - dt * 5);
      if (b.y < 1.2) {
        // down
        S.fase = S.cp = 3;
        S.tijd = 0;
        S.wit = 1;
        S.shake = 2;
        b.y = 0.1;
        b.v = 0;
        S.rects = [{ x0: -14.7, x1: 14.7, z0: 23.4, z1: 340 }];
        const hp = f.hp;
        f.put(-3, 27, PI, 0);
        f.hp = min(100, hp + 12);
        S.maat.put(-3, 27, 0, PI);
        S.ren.forEach((p) => (p.on = true));
        this.puf(S, BX, 0.3, BZ, 24, 3, 2);
        S.schok = 0;
        for (const q of S.los) (q.on = 0), (q.m.visible = false);
        H.say("DE TOREN STORT IN!", "RENNEN naar het park! (Shift)", 2600, "#ff6a4a");
        return;
      }
      // things falling past: two or three lanes at a time, there is always room somewhere
      S.valT -= dt;
      if (k > 4 && S.valT < 0 && !S.los1) {
        S.valT = (S.vastT ? 2.3 : 2.05) - 0.4 * c7.smooth(150, 50, b.y);
        const me = c7.clamp(Math.round((f.x - BX) / 1.2) + 2, 0, 4);
        const l = [me];
        const n = R() < 0.45 ? 3 : 2;
        while (l.length < n) {
          const a = c7.clamp(me + (((R() * 5) | 0) - 2), 0, 4);
          if (!l.includes(a)) l.push(a);
        }
        for (const a of l) {
          const q = S.los.find((e) => !e.on);
          if (q) Object.assign(q, { on: 0.001, a, y: b.y + 42 + R() * 4, vy: -14, z: BZ, vz: 0, hit: 0, sx: (R() - 0.5) * 5, sz: (R() - 0.5) * 5 });
        }
      }
      for (const q of S.los) {
        if (!q.on) continue;
        q.on += dt;
        q.vy -= (q.hit ? 12 : 11) * dt;
        q.y += (q.vy + (q.hit ? 0 : b.v * 0.6)) * dt;
        q.z += q.vz * dt;
        if (!q.hit && q.y < b.y + 1.2) {
          q.hit = 1;
          q.vy = 3.4;
          q.vz = 5 + R() * 3;
          this.puf(S, BX + LANE[q.a], b.y + 0.6, BZ, 4, 0.6);
          S.shake = max(S.shake, 0.6);
          b.klap = 0.6;
          if (abs(f.x - BX - LANE[q.a]) < 0.78) this.au(S, 17, "In de bak geraakt door vallend puin", "AU!", "Ga opzij als de vloer rood wordt");
        }
        if (q.y < b.y - 70) q.on = 0;
      }
    },
    straat(dt, S, t, inp) {
      const f = S.me;
      if (S.eind) {
        S.eind += dt;
        const e = S.eind;
        f.yaw += Math.atan2(sin(0 - f.yaw), cos(0 - f.yaw)) * min(1, dt * 2.4);
        f.pitch = c7.ease(f.pitch, 0.24 - 0.12 * c7.smooth(3, 7, e), 2, dt);
        if (e > 1.7) S.stort += dt;
        if (e > 1.6) c7.once(S, "klaar", "GEHAALD!", "Henk: “En ik had nog niet eens betaald.”", 5200, "#a8ffb0");
        if (e > 2.2 && !S.gew) (S.gew = 1), L.win(5.2);
        return;
      }
      // the front of the collapse runs after you
      const v = S.tijd < 2.2 ? 1.5 : 3.35 + c7.clamp((f.z - S.golf - 15) * 0.16, 0, 3);
      S.golf += v * dt;
      if (S.golf > f.z - 1.2) {
        this.au(S, 26, "Ingehaald door de instorting", "SNELLER!", "Rennen: houd Shift vast");
        S.golf -= 4;
      }
      for (let i = 0; i < 3; i++)
        if (R() < dt * 26) {
          const x = (R() - 0.5) * 30;
          S.wolk.add({ x, y: R() * 7, z: S.golf - 3 - R() * 7, vx: (R() - 0.5) * 3, vy: 1 + R() * 2.6, vz: 3 + R() * 2.4, drag: 0.3, life: 3 + R() * 1.6, size: 3, grow: 2.2, col: [0.50, 0.46, 0.42], a: 0.5, cell: (R() * 4) | 0 });
        }
      S.shake = max(S.shake, 0.22);
      // down a crack
      if (f.py < -1.6) {
        const c = SCHEUR.reduce((a, b) => (abs(b[0] - f.z) < abs(a[0] - f.z) ? b : a));
        this.au(S, 24, "In een scheur gevallen", "IN DE SCHEUR!", "Henk trekt je eruit. Neem een aanloop!");
        if (!f.dead) {
          const hp = f.hp;
          const sf = f.safe;
          const x = c7.clamp(f.x, -6, 6);
          f.put(x, c[0] + 2.4, PI, 0);
          Object.assign(f, { hp, safe: sf });
        }
      }
      // things from above, always a little in front of you
      S.valT -= dt;
      if (S.valT < 0 && f.z < 190 && S.tijd > 1.4) {
        S.valT = 1.35 + R() * 0.8;
        for (let i = 0; i < 2; i++) {
          const x = i ? (R() - 0.5) * 24 : f.x + f.vx * 0.8 + (R() < 0.5 ? -1 : 1) * (0.3 + R() * 2.4);
          const z = f.z + (i ? 4 + R() * 16 : f.vz * 1.6 + (R() - 0.3) * 2.2);
          if (!kier(x, z)) this.val(S, c7.clamp(x, -13.5, 13.5), z, abs(x) > 7.5 ? 0.14 : 0, { uit: 1, w: 1.7, r: 1.05, dmg: 12 });
        }
      }
      for (const p of S.pol) {
        if (!p.t && f.z > p.z - 15) p.t = 0.001;
        if (!p.t) continue;
        p.t += dt;
        const k = min(1, p.t / 1.7);
        p.g.rotation.z = p.s * (PI / 2 - 0.02) * k ** 2.6;
        if (k >= 1 && !p.b.on) {
          p.b.on = true;
          S.shake = max(S.shake, 0.8);
          for (let i = 0; i < 6; i++) this.puf(S, p.s * (8 - i * 2), 0.1, p.z, 2, 0.8);
          if (abs(f.z - p.z) < 0.5 && f.x > p.b.x0 - 0.3 && f.x < p.b.x1 + 0.3) this.au(S, 22, "Onder een elektriciteitspaal gekomen", "DE PAAL!", "");
        }
        if (k > 0.55) c7.once(S, "paal", "Een paal valt om!", "Spring eroverheen", 1500, "#ffe0a8");
      }
      if (f.z > 40) c7.once(S, "scheur", "SCHEUREN IN DE WEG!", "Rennen en springen (Shift + spatie)", 1900, "#ff9a6a");
      if (f.z > PARK) {
        S.eind = 0.001;
        S.cp = 0;
        f.act = null;
      }
      void inp;
    },
    after(dt, S) {
      const f = S.me;
      if (S.eind) this.straat(dt, S, S.t, {});
      if (S.fase === 2 && f.dead) S.bak.y -= dt * 0.5;
      f.dead ? f.update(dt, {}) : f.apply(dt, {});
      this.wereld(dt, S, S.t);
    },
    idle(t, S, dt) {
      this.wereld(dt, S, t);
    },
    wereld(dt, S, t) {
      const T = c7.T;
      const f = S.me;
      const c = S.cam.getWorldPosition(new T.Vector3());
      const b = S.bak;
      // cradle
      const down = S.fase > 2;
      b.g.position.set(BX, b.y + (b.klap || 0) * 0.04 * sin(t * 60), BZ + (down ? 0.6 : 0.02 * sin(t * 1.1)));
      b.g.rotation.z = down ? 0.16 : -b.roll;
      S.kabel.forEach((k, i) => {
        k.visible = !down && !(i === 0 && S.los1);
        k.position.set(BX + k.x9, b.y + 2.3 - (i ? -1 : 1) * 0 * b.roll, BZ);
        k.scale.y = YA + 6.4 - b.y;
      });
      S.baan.forEach((p, i) => {
        const q = S.los.find((e) => e.on && !e.hit && e.a === i);
        p.visible = !!q && S.fase === 2 && !S.los1;
      });
      for (const q of S.los) {
        q.m.visible = !!q.on;
        if (q.on) q.m.position.set(BX + LANE[q.a], q.y, q.z), q.m.rotation.set(q.on * q.sx, q.on * 1.3, q.on * q.sz);
      }
      for (const q of S.rol) q.m.position.x = q.r[1] + q.r[3] * sin(t * q.r[4] + q.r[5]) * S.sway;
      for (const [i, l] of S.lamp.entries()) (l.rotation.z = 0.5 * S.sway * sin(t * 2.1 + i * 0.3)), (l.rotation.x = 0.2 * S.sway * sin(t * 2.6 + i));
      // people
      if (dt && !S.eind && S.fase !== 2 && !f.dead) S.maat.update(dt, f, { gap: 1.8, max: 4.7 });
      if (S.fase === 2) Object.assign(S.henk, { x: BX + 2.45, z: BZ, y: b.y + Math.tan(b.roll) * -2.4, pose: S.los1 ? "bang" : "staan", yaw: 2.2 });
      if (S.eind) S.henk.pose = S.eind > 2 ? "hoera" : "staan";
      S.henk.on = hypot(S.henk.x - f.x, S.henk.z - f.z) > 0.8;
      for (const p of S.bangen) p.on = S.fase < 2 && abs(p.y - f.py) < 2;
      for (const p of S.ren) {
        if (S.fase !== 3 || !dt) continue;
        if (p.z < 214 + (p.ph % 3) * 6) {
          p.z += p.sp * dt * (p.z < f.z - 4 ? 1.25 : p.z > f.z + 34 ? 0.72 : 1);
          p.ph += (p.sp / 0.85) * PI * dt * 0.75;
          const s = SCHEUR.find((q) => abs(q[0] - p.z) < 2.2);
          p.y = p.z > 198 ? S.h(p.x, p.z) : s ? 0.75 * cos(((p.z - s[0]) / 2.2) * PI * 0.5) : 0;
        } else (p.pose = "staan"), (p.yaw = 0), (p.y = S.h(p.x, p.z));
      }
      // the end of the tower
      const s = S.stort;
      if (s > 0) {
        S.toren.position.y = -min(190, 6.2 * s * s);
        S.toren.position.x = 0.4 * sin(s * 9);
        S.toren.rotation.x = -0.012 * s;
        S.toren.rotation.z = 0.02 * s;
        S.toren.visible = S.toren.position.y > -178;
        if (s < 5.5)
          for (let i = 0; i < 3; i++)
            if (R() < dt * 34) {
              const a = R() * 2 * PI;
              const r = 16 + R() * 14;
              S.wolk.add({ x: cos(a) * r, y: 4 + R() * 40 * c7.smooth(0, 2, s), z: sin(a) * r + 8, vx: cos(a) * (9 + R() * 9), vy: 4 + R() * 9, vz: sin(a) * 9 + 5, drag: 0.35, life: 6, size: 12, grow: 6, col: [0.56, 0.52, 0.47], a: 0.62, cell: (R() * 4) | 0 });
            }
        S.shake = max(S.shake || 0, 0.5 * c7.smooth(5, 1, s));
      }
      const fv = S.eind ? c7.lerp(72, 46, c7.smooth(0.4, 3.2, S.eind)) : 72;
      if (abs(S.cam.fov - fv) > 0.01) (S.cam.fov = fv), S.cam.updateProjectionMatrix();
      if (s > 1.2 && dt)
        for (let i = 0; i < 2; i++) if (R() < dt * 30) S.wolk.add({ x: (R() - 0.5) * 28, y: 1 + R() * 9, z: min(165, 20 + s * 34) - R() * 40, vx: 0, vy: 1 + R() * 3, vz: 12 + R() * 6, drag: 0.4, life: 4, size: 7, grow: 4, col: [0.56, 0.52, 0.47], a: 0.55, cell: (R() * 4) | 0 });
      // blossom in the wind
      if (dt && f.z > 150 && R() < dt * 34) S.blad.add({ x: f.x + (R() - 0.5) * 22, y: 3 + R() * 4, z: f.z + (R() - 0.4) * 24, vx: 0.8 + R(), vy: -0.5, vz: (R() - 0.5), drag: 0, life: 5, size: 0.04, col: [1.0, 0.62, 0.72], a: 1, cell: 10 });
      S.wit = max(0, S.wit - (dt || 0) * 1.1);
      c7.follow(S, new T.Vector3(c.x, c.y, c.z + (S.fase === 3 && !S.eind ? 14 : 0)));
      S.stof.update(dt);
      S.wolk.update(dt);
      S.gruis.update(dt);
      S.blad.update(dt);
      S.folk.draw(t);
      S.lods.forEach((l) => l.lod(c));
      S.scene.environmentIntensity = S.fase < 2 ? 0.8 : S.fase === 3 ? 1.35 : 1.1;
      S.hemi.intensity = S.fase < 2 ? 1.5 : 0;
    },
    over(ctx, S) {
      const W = G.W;
      const f = S.me;
      if (S.wit > 0) {
        ctx.fillStyle = `rgba(196,186,174,${min(1, S.wit)})`;
        ctx.fillRect(0, 0, W, G.H);
      }
      if (S.ended || S.eind) return;
      if (S.fase < 3) H.bar(ctx, W / 2 - 90, 30, 180, `NOG ${Math.max(0, Math.round(f.py))} m TOT DE STRAAT`, f.py / 160, "#ffd98a");
      else {
        H.bar(ctx, W / 2 - 100, 30, 200, `HET PARK: ${max(0, Math.round(PARK - f.z))} m`, 1 - (f.z - 26) / (PARK - 26), "#ffd98a");
        const d = f.z - S.golf;
        H.bar(ctx, W / 2 - 80, 62, 160, `INSTORTING: ${max(0, Math.round(d))} m ACHTER JE`, c7.clamp(1 - d / 26, 0, 1), d < 8 ? "#ff6a55" : "#e8a860", d < 6);
      }
      const y = G.H * 0.42;
      const sp = S.fase === 3 && !f.air ? SCHEUR.find((q) => q[0] - f.z > 0.6 && q[0] - f.z < 7) : null;
      const kop = (s, col, k) => {
        H.panel(ctx, W / 2 - 124, y - 20, 248, 38, 0.6);
        H.text(ctx, s, W / 2, y, 15, col, "center", 800);
        ctx.fillStyle = col;
        ctx.fillRect(W / 2 - 112, y + 8, 224 * c7.clamp(k, 0, 1), 4);
      };
      if (S.schok && S.schok < 3.2) kop("NASCHOK! BUKKEN  (C of B)", f.crouch > 0.28 ? "#9dffa8" : "#ff8a5a", S.schok < 1.7 ? 1 - S.schok / 1.7 : 1);
      if (sp) kop("SCHEUR! SPRING  (spatie)", sp[0] - f.z < 3 ? "#9dffa8" : "#ffd98a", (sp[0] - f.z - 1) / 6);
      if (S.los1 && S.fase === 2) kop("HOU JE VAST!  (C of B)", f.crouch > 0.28 ? "#9dffa8" : "#ff8a5a", 1);
      if (S.fase === 2 && !S.los1) {
        // small red arrows above the lanes that will be hit
        const v = new c7.T.Vector3();
        for (const q of S.los)
          if (q.on && !q.hit) {
            v.set(BX + LANE[q.a], S.bak.y + 1.5, BZ + 0.5).project(S.cam);
            if (v.z > 1 || abs(v.x) > 1.1) continue;
            const x = (v.x * 0.5 + 0.5) * W;
            const yy = max(96, min(G.H * 0.5, (0.5 - v.y * 0.5) * G.H));
            ctx.fillStyle = "rgba(255,60,30,.92)";
            ctx.beginPath();
            ctx.moveTo(x - 13, yy - 26);
            ctx.lineTo(x + 13, yy - 26);
            ctx.lineTo(x, yy - 4);
            ctx.fill();
          }
      }
    },
    status: (S) => (S.eind ? "In veiligheid!" : ["40e verdieping", "39e verdieping", "Langs de gevel", "Op straat"][S.fase]),
  }));
})();
