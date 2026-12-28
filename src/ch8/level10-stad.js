// Chapter 8, level 10 (70 years): with an old crop duster over the town, spraying the cure on the hordes,
// and then a cake with seventy candles on the market square.
(() => {
  const c7 = G.c7;
  const H = c7.hud;
  const R = Math.random;
  const { sin, cos, abs, PI, hypot } = Math;
  const PITCH = 80; // from street to street
  const N = 12;
  const HALF = 480;
  const at = (i) => (i - 5.5) * PITCH;
  // h houses, g old houses, f flat, k office, w shops, p park; the capitals are places full of zombies
  const MAP = [
    "hhfhphhfhqhh",
    "hphhhhfhhqhf",
    "fhhShhhkhqhh",
    "hhhhgghhPqhh",
    "hphggCgkhqhh",
    "hhggMMgwhqhh",
    "fhwgTggwRqhp",
    "hhhwwghhhqhh",
    "hOhhhhBhhqfh",
    "phhfhhhhhQhh",
    "hhhhhhhfhqhh",
    "hfhhphhhhqhh",
  ];
  const ZONES = [
    { n: "De Markt", x: -80, z: -40, rx: 58, rz: 27 },
    { n: "Het sportveld", x: at(3), z: at(2), rx: 29, rz: 27 },
    { n: "Het parkeerterrein", x: at(8), z: at(3), rx: 28, rz: 28 },
    { n: "Het stadspark", x: at(8), z: at(6), rx: 29, rz: 29 },
    { n: "Het stationsplein", x: at(1), z: at(8), rx: 28, rz: 28 },
    { n: "De bouwplaats", x: at(6), z: at(8), rx: 27, rz: 27 },
    { n: "De haven", x: 254, z: at(9), rx: 9, rz: 38 },
  ];
  const EACH = 84;
  const BIG = 1.45; // people are drawn a little larger, so you can see them from the air
  const DEAD = ["boer", "zakenman", "loopster", "zuster", "arbeider", "kassa"];
  const ALIVE = ["mens_boer", "mens_zakenman", "mens_loopster", "mens_zuster", "mens_opa", "mens_oma"];
  const FEEST = { x: -66, z: -34 };
  // where the candles stand on the cake (from Blender)
  const KAARS = [[-0.1985,0.225,-0.251],[-0.2413,0.225,-0.2102],[-0.2758,0.225,-0.1623],[-0.3009,0.225,-0.1089],[-0.3158,0.225,-0.0517],[-0.3199,0.225,0.0072],[-0.3132,0.225,0.0658],[-0.2957,0.225,0.1223],[-0.2682,0.225,0.1745],[-0.2316,0.225,0.2208],[-0.1871,0.225,0.2596],[-0.1362,0.225,0.2896],[-0.0807,0.225,0.3097],[-0.0224,0.225,0.3192],[0.0367,0.225,0.3179],[0.0944,0.225,0.3057],[0.149,0.225,0.2832],[0.1985,0.225,0.251],[0.2413,0.225,0.2102],[0.2758,0.225,0.1623],[0.3009,0.225,0.1089],[0.3158,0.225,0.0517],[0.3199,0.225,-0.0072],[0.3132,0.225,-0.0658],[0.2957,0.225,-0.1223],[0.2682,0.225,-0.1745],[0.2316,0.225,-0.2208],[0.1871,0.225,-0.2596],[0.1362,0.225,-0.2896],[0.0807,0.225,-0.3097],[0.0224,0.225,-0.3192],[-0.0367,0.225,-0.3179],[-0.0944,0.225,-0.3057],[-0.149,0.225,-0.2832],[-0.0174,0.345,-0.2344],[-0.0827,0.345,-0.22],[-0.1414,0.345,-0.1877],[-0.1885,0.345,-0.1403],[-0.2204,0.345,-0.0815],[-0.2344,0.345,-0.0161],[-0.2295,0.345,0.0506],[-0.2059,0.345,0.1132],[-0.1657,0.345,0.1666],[-0.112,0.345,0.2066],[-0.0493,0.345,0.2298],[0.0174,0.345,0.2344],[0.0827,0.345,0.22],[0.1414,0.345,0.1877],[0.1885,0.345,0.1403],[0.2204,0.345,0.0815],[0.2344,0.345,0.0161],[0.2295,0.345,-0.0506],[0.2059,0.345,-0.1132],[0.1657,0.345,-0.1666],[0.112,0.345,-0.2066],[0.0493,0.345,-0.2298],[0.0746,0.455,-0.1301],[0.0108,0.455,-0.1496],[-0.0552,0.455,-0.1395],[-0.1102,0.455,-0.1017],[-0.1435,0.455,-0.0438],[-0.1483,0.455,0.0228],[-0.1237,0.455,0.0848],[-0.0746,0.455,0.1301],[-0.0108,0.455,0.1496],[0.0552,0.455,0.1395],[0.1102,0.455,0.1017],[0.1435,0.455,0.0438],[0.1483,0.455,-0.0228],[0.1237,0.455,-0.0848]];

  // doors, frames, gutters: everything without a picture on it becomes one mesh (and one for the glass)
  function bundle(S, root) {
    const T = c7.T;
    root.updateMatrixWorld(true);
    const inv = root.matrixWorld.clone().invert();
    const out = new T.Group();
    const G2 = [[], []];
    root.traverse((o) => {
      if (!o.isMesh) return;
      const m = o.material;
      if (m.map || m.transparent) {
        const q = new T.Mesh(o.geometry, m);
        inv.clone().multiply(o.matrixWorld).decompose(q.position, q.quaternion, q.scale);
        out.add(q);
      } else G2[m.roughness < 0.3 ? 1 : 0].push(o);
    });
    G2.forEach((l, k) => {
      if (!l.length) return;
      const P = [];
      const N2 = [];
      const C = [];
      const I = [];
      const v = new T.Vector3();
      const nm = new T.Matrix3();
      for (const o of l) {
        const w = inv.clone().multiply(o.matrixWorld);
        nm.getNormalMatrix(w);
        const { position: p, normal: n, color: c } = o.geometry.attributes;
        const b = P.length / 3;
        const { r, g, b: bl } = o.material.color;
        for (let i = 0; i < p.count; i++) {
          v.fromBufferAttribute(p, i).applyMatrix4(w);
          P.push(v.x, v.y, v.z);
          v.fromBufferAttribute(n, i).applyMatrix3(nm).normalize();
          N2.push(v.x, v.y, v.z);
          C.push(r * (c ? c.getX(i) : 1), g * (c ? c.getY(i) : 1), bl * (c ? c.getZ(i) : 1));
        }
        const ix = o.geometry.index;
        for (let i = 0; i < (ix ? ix.count : p.count); i++) I.push(b + (ix ? ix.getX(i) : i));
      }
      const g = S.track(new T.BufferGeometry());
      g.setAttribute("position", new T.Float32BufferAttribute(P, 3));
      g.setAttribute("normal", new T.Float32BufferAttribute(N2, 3));
      g.setAttribute("color", new T.Float32BufferAttribute(C, 3));
      g.setIndex(I);
      out.add(new T.Mesh(g, S.track(new T.MeshStandardMaterial({ vertexColors: true, roughness: k ? 0.12 : 0.6, metalness: k ? 0.2 : 0 }))));
    });
    return out;
  }

  // the ground, painted once: streets, gardens, squares, grass
  function plan(S) {
    const P = 4096;
    const k = P / (HALF * 2);
    const c = document.createElement("canvas");
    c.width = c.height = P;
    const x = c.getContext("2d");
    const rnd = c7.rng(5);
    const X = (v) => (v + HALF) * k;
    const rect = (col, a, b, w, h) => ((x.fillStyle = col), x.fillRect(X(a), X(b), w * k, h * k));
    const spot = (col, a, b, r, al) => {
      const g = x.createRadialGradient(X(a), X(b), 0, X(a), X(b), r * k);
      g.addColorStop(0, col);
      g.addColorStop(1, "rgba(0,0,0,0)");
      x.globalAlpha = al;
      x.fillStyle = g;
      x.fillRect(X(a - r), X(b - r), 2 * r * k, 2 * r * k);
      x.globalAlpha = 1;
    };
    rect("#4c4d50", -HALF, -HALF, HALF * 2, HALF * 2);
    for (let i = 0; i < 1500; i++) spot(rnd() < 0.5 ? "#2e2f31" : "#66676a", (rnd() * 2 - 1) * HALF, (rnd() * 2 - 1) * HALF, 3 + rnd() * 9, 0.22);
    // lines on the road and zebra crossings
    x.fillStyle = "#d8d6cc";
    for (let i = 0; i <= N; i++) {
      const s = -HALF + i * PITCH;
      for (let q = -HALF; q < HALF; q += 6) {
        if (((q + HALF) % PITCH) + 3 > 8 && ((q + HALF) % PITCH) < PITCH - 8) {
          x.fillRect(X(s) - 0.08 * k, X(q), 0.16 * k, 2.6 * k);
          x.fillRect(X(q), X(s) - 0.08 * k, 2.6 * k, 0.16 * k);
        }
      }
      for (let j = 0; j <= N; j++) {
        const t = -HALF + j * PITCH;
        for (let e = -3; e <= 3; e++)
          for (const sg of [-1, 1]) {
            x.fillRect(X(s + e * 0.95) - 0.25 * k, X(t + sg * 8.2) - 1.3 * k, 0.5 * k, 2.6 * k);
            x.fillRect(X(t + sg * 8.2) - 1.3 * k, X(s + e * 0.95) - 0.25 * k, 2.6 * k, 0.5 * k);
          }
      }
    }
    const lawn = (a, b, w, h, col = "#6f8a3e") => {
      rect(col, a, b, w, h);
      for (let i = 0; i < (w * h) / 22; i++) spot(rnd() < 0.5 ? "#86a04c" : "#52702e", a + rnd() * w, b + rnd() * h, 1 + rnd() * 3, 0.35);
    };
    const tiles = (a, b, w, h, col, line, st = 2) => {
      rect(col, a, b, w, h);
      x.fillStyle = line;
      for (let q = 0; q < w; q += st) x.fillRect(X(a + q), X(b), 1, h * k);
      for (let q = 0; q < h; q += st) x.fillRect(X(a), X(b + q), w * k, 1);
      for (let i = 0; i < (w * h) / 60; i++) spot(rnd() < 0.5 ? "#3a3632" : "#d8d0c0", a + rnd() * w, b + rnd() * h, 1 + rnd() * 4, 0.12);
    };
    for (let j = 0; j < N; j++)
      for (let i = 0; i < N; i++) {
        const t = MAP[j][i];
        const cx = at(i);
        const cz = at(j);
        const a = cx - 34;
        const b = cz - 34;
        // the pavement round every block
        tiles(a, b, 68, 68, "#a8a49a", "rgba(60,56,50,0.35)", 1.6);
        if (t === "h") {
          lawn(a + 3, b + 3, 62, 62);
          for (let q = 0; q < 46; q++) rect(["#8a8478", "#7a5a40", "#5a7a34", "#93a854", "#b0aaa0", "#4a662c"][(rnd() * 6) | 0], a + 6 + rnd() * 52, b + 6 + rnd() * 52, 1.5 + rnd() * 4.5, 1.5 + rnd() * 5);
          rect("#8d887c", a + 4, cz - 1, 60, 2);
        } else if (t === "g") {
          lawn(a + 14, b + 14, 40, 40, "#64803a");
          tiles(cx - 7, cz - 7, 14, 14, "#a08c78", "rgba(60,40,30,0.4)", 1);
        } else if (t === "f") {
          lawn(a + 2, b + 2, 64, 64);
          rect("#55565a", a + 6, cz + 14, 56, 15);
          x.fillStyle = "#d8d6cc";
          for (let q = 0; q <= 22; q++) x.fillRect(X(a + 6 + q * 2.5), X(cz + 14), 2, 5 * k), x.fillRect(X(a + 6 + q * 2.5), X(cz + 24), 2, 5 * k);
        } else if (t === "p" || t === "R") {
          lawn(a, b, 68, 68, "#6c8a3a");
          x.strokeStyle = "#c4b48e";
          x.lineWidth = 2.6 * k;
          x.beginPath();
          x.arc(X(cx), X(cz), 21 * k, 0, 7);
          x.moveTo(X(a), X(b));
          x.quadraticCurveTo(X(cx), X(cz - 14), X(a + 68), X(b + 68));
          x.moveTo(X(a), X(b + 68));
          x.quadraticCurveTo(X(cx + 10), X(cz), X(a + 68), X(b));
          x.stroke();
          x.fillStyle = "#3f6470";
          x.beginPath();
          x.ellipse(X(cx + 4), X(cz + 3), 11 * k, 7 * k, 0.4, 0, 7);
          x.fill();
          x.lineWidth = 0.8 * k;
          x.strokeStyle = "#8a7a5a";
          x.stroke();
        } else if (t === "S") {
          lawn(a, b, 68, 68, "#5f8a38");
          for (let q = 0; q < 12; q++) if (q % 2) (x.globalAlpha = 0.18), rect("#a8d060", a + 4 + q * 5, b + 9, 5, 50), (x.globalAlpha = 1);
          x.strokeStyle = "#f0f0e8";
          x.lineWidth = 0.35 * k;
          x.strokeRect(X(a + 4), X(b + 9), 60 * k, 50 * k);
          x.beginPath();
          x.moveTo(X(cx), X(b + 9));
          x.lineTo(X(cx), X(b + 59));
          x.moveTo(X(cx + 7), X(cz));
          x.arc(X(cx), X(cz), 7 * k, 0, 7);
          x.stroke();
          for (const s of [-1, 1]) x.strokeRect(X(s < 0 ? a + 4 : a + 54), X(cz - 13), 10 * k, 26 * k);
        } else if (t === "P" || t === "O") {
          rect(t === "P" ? "#505155" : "#8f8a80", a, b, 68, 68);
          if (t === "O") tiles(a, b, 68, 68, "#9a9488", "rgba(50,46,40,0.4)", 2.2);
          x.fillStyle = "#e4e2d8";
          for (let r = 0; r < 4; r++) for (let q = 0; q <= 22; q++) if (t === "P" || r === 0) x.fillRect(X(a + 5 + q * 2.6), X(b + 6 + r * 16), 2, 5 * k);
          if (t === "O") for (let q = 0; q < 4; q++) (rect("#5a5b60", a + 6, cz + 2 + q * 8, 56, 4.2), rect("#e0dcd0", a + 6, cz + 6.3 + q * 8, 56, 0.5));
        } else if (t === "B") {
          rect("#9a8260", a, b, 68, 68);
          for (let q = 0; q < 130; q++) spot(rnd() < 0.5 ? "#6a5438" : "#c0a880", a + rnd() * 68, b + rnd() * 68, 2 + rnd() * 6, 0.5);
          rect("#b0aca2", a + 8, b + 8, 24, 18);
        } else if (t === "M" || t === "C" || t === "T") {
          tiles(a - (t === "M" && MAP[j][i - 1] === "M" ? 12 : 0), b, 68 + (t === "M" && MAP[j][i - 1] === "M" ? 12 : 0), 68, "#a08874", "rgba(70,46,34,0.55)", 1);
          if (t === "C") lawn(a + 40, b + 6, 22, 56), lawn(a + 6, b + 6, 20, 56);
        } else if (t === "w" || t === "k") tiles(a, b, 68, 68, "#b0a898", "rgba(60,56,50,0.4)", 2);
        else if (t === "q" || t === "Q") tiles(a, b - 6, 68, 80, "#8f8578", "rgba(50,40,30,0.5)", 1.2);
      }
    // soft shade against the walls
    const map = S.track(new c7.T.CanvasTexture(c));
    map.colorSpace = c7.T.SRGBColorSpace;
    map.anisotropy = 8;
    return { map, x, X, k, c, done: () => (map.needsUpdate = true) };
  }

  G.c8level10 = c7.level({
    title: "Level 10: Het geneesmiddel (70 jaar)",
    intro: `Henk heeft een oud <b>sproeivliegtuig</b> gevonden. De tank zit vol geneesmiddel. Vlieg laag over de <b>7 plekken</b> met rode rook en maak van de zombies weer mensen!<br>
      <b>← →</b> = draaien · <b>↑ ↓</b> = omhoog en omlaag · <b>spatie</b> ingedrukt = <b>sproeien</b> · <b>Shift</b> = sneller · <b>C</b> = van buiten kijken.<br>
      Vlieg <b>lager dan 45 meter</b> als je sproeit, en kijk uit voor de kerktoren. Vanavond is er taart.`,
    needs: { tex: ["z_baksteen", "z_golf", "z_stuc", "z_staal", "concrete", "asphalt", "wood", "fabric", "leather", "bark", "water"], packs: ["z_stad", "z_vlieg", "flora", "z_massa", "z_bloed", "z_henk", ...DEAD.map((n) => "z_" + n), ...ALIVE.map((n) => "z_" + n)], sky: "z_lente" },
    fov: 68,
    near: 0.05,
    far: 2600,

    build(S) {
      const T = c7.T;
      c7.light(S, { sky: "z_lente", horizon: true, haze: 3, density: 0.00058, sunI: 3.3, envI: 1.0, expo: 1.0, shadowSize: 150, ground: [0.13, 0.15, 0.07] });
      const rnd = c7.rng(12);
      const g = plan(S);
      const gm = new T.MeshStandardMaterial({ map: g.map, roughness: 0.96 });
      // town and canal: the ground has a gap for the water
      const piece = (x0, x1, mat = gm, y = 0) => {
        const q = new T.PlaneGeometry(x1 - x0, HALF * 2).rotateX(-PI / 2).translate((x0 + x1) / 2, y, 0);
        const p = q.attributes.position;
        const u = q.attributes.uv;
        for (let i = 0; i < p.count; i++) u.setXY(i, (p.getX(i) + HALF) / (HALF * 2), 1 - (p.getZ(i) + HALF) / (HALF * 2));
        const m = new T.Mesh(S.track(q), mat);
        m.receiveShadow = true;
        S.scene.add(m);
        return m;
      };
      S.track(gm);
      piece(-HALF, 265);
      piece(295, HALF);
      const field = S.track(new T.MeshStandardMaterial({ color: new T.Color(0.13, 0.17, 0.055), roughness: 1 }));
      const far = new T.Mesh(S.track(new T.CircleGeometry(2500, 48).rotateX(-PI / 2).translate(0, -2.6, 0)), field);
      S.scene.add(far);
      const wm = S.track(new T.MeshStandardMaterial({ color: new T.Color(0.02, 0.05, 0.055), roughness: 0.12, metalness: 0.1, envMapIntensity: 1.3 }));
      const wat = new T.Mesh(S.track(new T.PlaneGeometry(31, 2400).rotateX(-PI / 2).translate(280, -1.7, 0)), wm);
      S.scene.add(wat);
      const wall = S.track(new T.MeshStandardMaterial({ color: new T.Color(0.16, 0.10, 0.08), roughness: 0.95 }));
      for (const s of [265, 295]) {
        const w = new T.Mesh(S.track(new T.BoxGeometry(0.8, 3, HALF * 2).translate(s, -1.45, 0)), wall);
        w.receiveShadow = true;
        S.scene.add(w);
      }
      // the farm land around
      const cols = [[0.30, 0.27, 0.09], [0.16, 0.22, 0.06], [0.10, 0.16, 0.045], [0.24, 0.19, 0.09], [0.42, 0.10, 0.12], [0.45, 0.36, 0.06]];
      const fm = cols.map((q) => S.track(new T.MeshStandardMaterial({ color: new T.Color(...q), roughness: 1 })));
      const fg = S.track(new T.PlaneGeometry(1, 1).rotateX(-PI / 2));
      const fl = cols.map(() => []);
      for (let i = -9; i < 9; i++)
        for (let j = -9; j < 9; j++) {
          const x = (i + 0.5) * 190;
          const z = (j + 0.5) * 190;
          if (abs(x) < HALF + 60 && abs(z) < HALF + 60) continue;
          if (abs(x - 280) < 110) continue;
          fl[(rnd() * fm.length) | 0].push(c7.mtx(x, -2.2, z, 0, new T.Vector3(168 + rnd() * 14, 1, 168 + rnd() * 14)));
        }
      fl.forEach((l, i) => l.length && S.scene.add(c7.instances(new T.Mesh(fg, fm[i]), l, { cast: false, receive: false })));

      // ------------------------------------------------ buildings
      const B = {};
      const add = (n, x, z, ry = 0) => (B[n] ||= []).push(c7.mtx(x, 0, z, ry));
      S.obst = [];
      const block = (x, z, hx, hz, h) => S.obst.push({ x, z, hx, hz, h });
      const shade = (x, z, w, d) => {
        g.x.save();
        g.x.shadowColor = "rgba(0,0,0,0.75)";
        g.x.shadowBlur = 3.2 * g.k;
        g.x.fillStyle = "rgba(20,18,16,0.9)";
        g.x.fillRect(g.X(x - w / 2), g.X(z - d / 2), w * g.k, d * g.k);
        g.x.restore();
      };
      const house = (n, x, z, ry, L, D, h) => {
        add(n, x, z, ry);
        const t = abs(sin(ry)) > 0.5;
        block(x, z, (t ? D : L) / 2, (t ? L : D) / 2, h);
        shade(x, z, t ? D : L, t ? L : D);
      };
      const trees = [];
      const tree = (x, z, s = 1) => trees.push(c7.mtx(x, 0, z, rnd() * 6.28, (0.75 + rnd() * 0.5) * s));
      const cars = [];
      const car = (x, z, ry) => cars.push(c7.mtx(x, 0, z, ry + (rnd() - 0.5) * 0.08));
      const lamps = [];
      const pick = (a) => a[(rnd() * a.length) | 0];
      for (let j = 0; j < N; j++)
        for (let i = 0; i < N; i++) {
          const t = MAP[j][i];
          const x = at(i);
          const z = at(j);
          if (t === "h") {
            const a = ["rij1", "rij2", "rij3"];
            const n = pick(a);
            house(n, x, z + 27.2, 0, 37.8, 8.4, 9.4);
            house(n, x, z - 27.2, PI, 37.8, 8.4, 9.4);
            if (rnd() < 0.85) house(pick(a), x + 27.2, z, PI / 2, 37.8, 8.4, 9.4);
            if (rnd() < 0.85) house(pick(a), x - 27.2, z, -PI / 2, 37.8, 8.4, 9.4);
            for (let q = 0; q < 4; q++) tree(x + (rnd() - 0.5) * 22, z + (rnd() - 0.5) * 22, 0.7);
          } else if (t === "g") {
            for (const [dx, dz, ry] of [[0, 27, 0], [0, -27, PI], [27, 0, PI / 2], [-27, 0, -PI / 2]]) house(pick(["pand1", "pand2"]), x + dx, z + dz, ry, 38, 11, 16.5);
            for (let q = 0; q < 3; q++) tree(x + (rnd() - 0.5) * 24, z + (rnd() - 0.5) * 24, 0.9);
          } else if (t === "f") {
            house("flat", x, z - 8, 0, 61, 13, 33.5);
            for (let q = 0; q < 7; q++) tree(x + (rnd() - 0.5) * 60, z - 24 - rnd() * 7);
            for (let q = 0; q < 15; q++) rnd() < 0.6 && car(x - 27 + q * 3.75, z + 16.5 + (q % 2) * 9.8, 0);
          } else if (t === "k") {
            house("kantoor", x, z, 0, 22, 22, 47);
            for (let q = 0; q < 10; q++) tree(x + (q % 2 ? 1 : -1) * 26, z - 28 + q * 6);
          } else if (t === "w") {
            house("winkels", x, z + 23, 0, 45, 16, 8.5);
            house("winkels", x, z - 23, PI, 45, 16, 8.5);
          } else if (t === "p" || t === "R") {
            for (let q = 0; q < (t === "R" ? 24 : 34); q++) {
              const a = rnd() * 6.28;
              const r = t === "R" ? 27 + rnd() * 8 : 8 + rnd() * 26;
              tree(x + cos(a) * r, z + sin(a) * r, 1.1);
            }
          } else if (t === "S") {
            add("doel", x - 30, z, PI / 2);
            add("doel", x + 30, z, -PI / 2);
            add("tribune", x, z - 28, PI);
            block(x, z - 31, 21, 5, 9);
          } else if (t === "P") {
            for (let r = 0; r < 4; r++) for (let q = 0; q < 22; q++) if (rnd() < 0.24) car(x - 28 + q * 2.6, z - 25.5 + r * 16, rnd() < 0.5 ? 0 : PI);
          } else if (t === "O") {
            house("winkels", x, z - 24, 0, 45, 16, 8.5);
          } else if (t === "B") {
            add("kraan", x - 18, z - 14, -0.5);
            S.crane = { x: x - 18, z: z - 14 };
            block(x - 18, z - 14, 1.6, 1.6, 51);
            for (let q = 0; q < 5; q++) block(x - 18 + cos(0.5) * (4 + q * 7.4), z - 14 + sin(0.5) * (4 + q * 7.4), 3.4, 3.4, 47);
          } else if (t === "C") {
            add("kerk", x, z + 2, 0);
            block(x, z + 12, 4.8, 4.8, 33);
            block(x, z + 12, 1.8, 1.8, 54);
            block(x, z - 6, 6.6, 15, 18);
            shade(x, z - 6, 13, 30);
            shade(x, z + 12, 9, 9);
            for (let q = 0; q < 8; q++) tree(x + (q % 2 ? 1 : -1) * 25, z - 28 + q * 7);
          } else if (t === "T") {
            house("stadhuis", x, z - 22, PI, 35, 16, 26);
            for (let q = 0; q < 8; q++) tree(x - 28 + q * 8, z + 22);
          } else if (t === "q" || t === "Q") {
            for (let q = 0; q < 8; q++) (t === "q" || abs(q - 3.5) > 9) && (tree(x - 29, z - 30 + q * 9.5, 0.8), tree(x + 29, z - 30 + q * 9.5, 0.8));
          }
          // cars and lanterns along the streets
          if (t !== "q" && t !== "Q")
            for (let q = -26; q <= 26; q += 6.5) {
              if (rnd() < 0.34) car(x + q, z + 36.4, PI / 2);
              if (rnd() < 0.34) car(x + 36.4, z + q, 0);
            }
          for (const q of [-18, 18]) (lamps.push(c7.mtx(x + q, 0, z + 34.6, PI)), lamps.push(c7.mtx(x + 34.6, 0, z + q, -PI / 2)));
        }
      for (const j of [2, 5, 8, 11]) add("brug", 280, -HALF + j * PITCH, PI / 2);
      add("fontein", -106, -40);
      g.done();
      gm.needsUpdate = true;
      const own = (m, cast = true) => m.traverse((o) => o.isMesh && ((o.castShadow = cast), (o.receiveShadow = true)));
      const lod = [];
      for (const n of Object.keys(B)) {
        const m = bundle(S, c7.model("z_stad", n));
        const s = c7.scatter({ near: m, items: B[n], cell: 320, lod: 1100, max: 1400, cast: true });
        S.scene.add(s);
        lod.push(s);
      }
      const cm = c7.model("z_stad", "autolaag"); // the paint keeps its own material, for the colours
      own(cm);
      const paint = [[0.5, 0.5, 0.52], [0.02, 0.02, 0.024], [0.35, 0.03, 0.02], [0.03, 0.08, 0.25], [0.6, 0.6, 0.58], [0.10, 0.12, 0.13], [0.05, 0.16, 0.09], [0.55, 0.32, 0.05]];
      const cells = new Map();
      for (const m of cars) {
        const q = Math.floor(m.elements[12] / 160) + "," + Math.floor(m.elements[14] / 160);
        (cells.get(q) || cells.set(q, []).get(q)).push(m);
      }
      for (const l of cells.values()) S.scene.add(c7.instances(cm, l, { colors: l.map(() => new T.Color(...pick(paint))), cast: false }));
      lod.push(c7.scatter({ near: bundle(S, c7.model("z_stad", "lantaarn")), items: lamps, cell: 160, lod: 240, max: 240, cast: false }));
      lod.push(c7.scatter({ near: c7.model("flora", "loof2"), far: c7.model("flora", "loof_ver"), items: trees, cell: 160, lod: 190, max: 1300, cast: true }));
      for (const q of lod.slice(-2)) S.scene.add(q);
      // woods in the distance
      const wood = [];
      for (let i = 0; i < 900; i++) {
        const a = rnd() * 6.28;
        const r = 620 + rnd() * 800;
        if (abs(cos(a) * r - 280) > 40) wood.push(c7.mtx(cos(a) * r, -2.4, sin(a) * r, rnd() * 6, 1.4 + rnd() * 0.8));
      }
      S.scene.add(c7.instances(c7.model("flora", "loof_ver"), wood, { cast: false }));
      S.lod = lod;

      // ------------------------------------------------ people
      S.dead = new c7.Crowd(S, { names: DEAD, max: 110, pace: 4.2, cast: false });
      S.live = new c7.Crowd(S, { names: ALIVE, max: 130, pace: 7, human: true, cast: false });
      // a ring of light on the ground shows how far each place goes
      S.ring = ZONES.map((z) => {
        const n = 64;
        const v = [];
        const ix = [];
        for (let i = 0; i <= n; i++) {
          const a = (i / n) * PI * 2;
          const box = z.n === "De Markt" || z.n === "De haven";
          const e = (q) => (box ? Math.sign(q) * Math.pow(abs(q), 0.35) : q);
          for (const w of [2, 4.4]) v.push(z.x + e(cos(a)) * (z.rx + w), 0.35, z.z + e(sin(a)) * (z.rz + w));
          if (i < n) ix.push(i * 2, i * 2 + 2, i * 2 + 1, i * 2 + 1, i * 2 + 2, i * 2 + 3);
        }
        const q = S.track(new T.BufferGeometry());
        q.setAttribute("position", new T.Float32BufferAttribute(v, 3));
        q.setIndex(ix);
        const m = new T.Mesh(q, S.track(new T.MeshBasicMaterial({ color: 0xff2010, transparent: true, opacity: 0.6, depthWrite: false, side: T.DoubleSide })));
        m.renderOrder = 2;
        S.scene.add(m);
        return m;
      });
      // smoke, mist and sparks
      const img = c7.pack("z_bloed").img.spat;
      S.smoke = new c7.Particles(S, { max: 420, img, grid: 4, near: 2, order: 5 });
      S.mist = new c7.Particles(S, { max: 1500, img, grid: 4, near: 1.0, order: 6 });
      S.fx = new c7.Particles(S, { max: 700, img, grid: 4, near: 0.2, order: 8 });
      S.vuur = new c7.Particles(S, { max: 160, img, grid: 4, add: true, near: 0.05, order: 9 });

      // ------------------------------------------------ the aeroplane
      S.me = new T.Group();
      S.me.rotation.order = "YXZ";
      S.scene.add(S.me);
      S.me.add(S.cam);
      S.pit = new T.Group();
      const body = c7.model("z_vlieg", "vliegtuig");
      own(body, false);
      S.pit.add(body);
      S.stick = c7.model("z_vlieg", "knuppel");
      own(S.stick, false);
      S.stick.position.set(0.07, -0.85, -0.37);
      S.gas = c7.model("z_vlieg", "gashendel");
      own(S.gas, false);
      S.gas.position.set(-0.355, -0.56, -0.34);
      S.pit.add(S.stick, S.gas);
      // the propeller: a blur with two darker blades
      const pc = document.createElement("canvas");
      pc.width = pc.height = 256;
      const px = pc.getContext("2d");
      const gr = px.createRadialGradient(128, 128, 10, 128, 128, 127);
      gr.addColorStop(0, "rgba(60,48,36,0.32)");
      gr.addColorStop(0.86, "rgba(70,60,50,0.16)");
      gr.addColorStop(0.93, "rgba(220,180,60,0.26)");
      gr.addColorStop(1, "rgba(0,0,0,0)");
      px.fillStyle = gr;
      px.fillRect(0, 0, 256, 256);
      px.translate(128, 128);
      for (let i = 0; i < 26; i++) {
        px.fillStyle = `rgba(50,36,24,${0.035 * (1 - i / 26)})`;
        for (const s of [1, -1]) (px.save(), px.rotate(s * i * 0.03 + (s < 0 ? PI : 0)), px.fillRect(-7, 0, 14, 118), px.restore());
      }
      S.prop = new T.Mesh(S.track(new T.PlaneGeometry(2.7, 2.7)), S.track(new T.MeshBasicMaterial({ map: S.track(new T.CanvasTexture(pc)), transparent: true, depthWrite: false, side: T.DoubleSide, opacity: 0.8 })));
      S.prop.position.set(0, -0.66, -2.98);
      S.prop.renderOrder = 4;
      S.pit.add(S.prop);
      S.me.add(S.pit);
      S.buiten = c7.model("z_vlieg", "toestel");
      own(S.buiten);
      S.buiten.position.set(0, -0.62, 0);
      S.buiten.visible = false;
      S.me.add(S.buiten);

      // ------------------------------------------------ the party
      const F = (S.party = new T.Group());
      F.position.set(FEEST.x, 0, FEEST.z);
      S.scene.add(F);
      const put = (n, x, y, z, ry = 0) => {
        const m = c7.model("z_vlieg", n);
        own(m);
        m.position.set(x, y, z);
        m.rotation.y = ry;
        F.add(m);
        return m;
      };
      put("feesttafel", 0, 0, 0);
      S.taart = put("taart", 0, 0.76, 0.06);
      put("ballonnen", -2.75, 0, -0.5);
      put("ballonnen", 2.8, 0, -0.3, 2);
      put("toestel", 9.5, 1.62, -13, 0.9);
      const pole = S.track(new T.CylinderGeometry(0.035, 0.045, 3.4, 8).translate(0, 1.7, 0));
      const pm = S.track(new T.MeshStandardMaterial({ color: 0xe8e2d4, roughness: 0.6 }));
      const PO = [[-6.8, -4], [0, -5.4], [6.8, -4], [-6.8, 3], [6.8, 3]];
      for (const [x, z] of PO) {
        const m = new T.Mesh(pole, pm);
        m.position.set(x, 0, z);
        m.castShadow = true;
        F.add(m);
      }
      for (const [a, b] of [[0, 1], [1, 2], [0, 3], [2, 4]]) {
        const [x0, z0] = PO[a];
        const [x1, z1] = PO[b];
        const m = put("slinger", (x0 + x1) / 2, 3.32, (z0 + z1) / 2, -Math.atan2(z1 - z0, x1 - x0));
        m.scale.x = hypot(x1 - x0, z1 - z0) / 7;
      }
      const who = (n, x, z, o = {}) => new c7.Person(S, n, { x: FEEST.x + x, z: FEEST.z + z, yaw: Math.atan2(x, z - 1.4), state: "mens", ...o });
      S.gasten = [who("henk", -1.35, -0.95), who("mens_oma", -0.72, -1.15), who("mens_loopster", 0.02, -1.25), who("mens_opa", 0.75, -1.12), who("mens_zuster", 1.4, -0.95), who("mens_zakenman", -2.1, -1.35), who("mens_boer", 2.15, -1.3)];
      this.reset(S);
    },

    reset(S) {
      const rnd = c7.rng(77);
      S.zones = ZONES.map((z, k) => {
        const l = [];
        for (let i = 0; i < EACH; i++) {
          let x, y;
          do {
            x = (rnd() * 2 - 1) * z.rx;
            y = (rnd() * 2 - 1) * z.rz;
          } while (k !== 0 && k !== 6 && hypot(x / z.rx, y / z.rz) > 1);
          if (k === 0 && hypot(z.x + x + 106, z.z + y + 40) < 6) x += 14;
          l.push({ x: z.x + x, z: z.z + y, yaw: rnd() * 6.28, v: 0.35 + rnd() * 0.4, i: (rnd() * 6) | 0, ok: 0, t: 0, turn: rnd() * 5 });
        }
        return { ...z, k, l, done: false, n: 0, R: Math.max(z.rx, z.rz) };
      });
      S.extra = [];
      this.home(S);
      S.v = 34;
      S.hull = 100;
      S.med = 100;
      S.inv = 0;
      S.bump = 0;
      S.puffs = [];
      S.phase = "vlieg";
      S.fadeT = 0;
      S.view = 0;
      S.cakeT = S.puff = S.out = S.end = 0;
      S.lucht = [];
      S.smoke.clear();
      S.mist.clear();
      S.fx.clear();
      S.vuur.clear();
      S.party.visible = false;
      for (const q of S.gasten) ((q.root.visible = false), (q.state = "mens"));
      S.pit.visible = true;
      S.buiten.visible = false;
      S.cam.position.set(0, 0, 0);
      S.cam.rotation.set(0, 0, 0);
      c7.post.u.fade.value = 0;
      this.place(S, 0);
    },
    // where you come in: from the fields, with the harbour ahead of you
    home(S) {
      S.p = { x: 215, y: 58, z: 470 };
      S.yaw = 0.22;
      S.roll = S.pitch = 0;
    },
    begin(S) {
      this.home(S);
      H.say("Henk (achterin): “Ik word nu al misselijk…”", "Vlieg naar de rode rook en houd spatie ingedrukt", 4200, "#bfe0ff");
    },
    key(S, code, rep) {
      if (!rep && code === "KeyC" && S.phase === "vlieg") S.view = 1 - S.view;
    },
    action(S) {
      if (S.phase === "feest" && S.puff <= 0 && S.cakeT > 1.2) S.puff = 0.9;
    },

    place(S, dt) {
      const p = S.p;
      S.me.position.set(p.x, p.y, p.z);
      S.me.rotation.set(S.pitch, S.yaw, S.roll);
      S.stick.rotation.set(-S.pitch * 0.35 + 0.03, 0, S.roll * 0.35);
      S.prop.rotation.z += dt * 41;
      const u = S.view;
      S.pit.visible = !u;
      S.buiten.visible = !!u;
      const t = c7.U.time.value;
      if (u) {
        S.cam.position.set(0, 3.4, 12.5);
        S.cam.rotation.set(-0.14, 0, -S.roll * 0.6, "YXZ");
      } else {
        S.cam.position.set(sin(t * 31) * 0.0012, 0.17 + sin(t * 37) * 0.0016, 0.34);
        S.cam.rotation.set(-0.14 + S.pitch * 0.1, -S.roll * 0.18, -S.roll * 0.25, "YXZ");
      }
    },

    // the town lives: zombies stagger about, cured people jump for joy
    crowd(dt, S, t) {
      const c = S.phase === "feest" ? { x: FEEST.x, z: FEEST.z } : S.p;
      S.dead.begin();
      S.live.begin();
      for (const z of S.zones) {
        const far = hypot(z.x - c.x, z.z - c.z);
        if (far > 460) continue;
        for (const q of z.l) {
          if (q.ok) q.t += dt;
          else {
            q.turn -= dt;
            if (q.turn < 0) ((q.turn = 2 + R() * 5), (q.to = R() < 0.4 || hypot((q.x - z.x) / z.rx, (q.z - z.z) / z.rz) > 0.9 ? Math.atan2(-(z.x - q.x), -(z.z - q.z)) : R() * 6.28));
            if (q.to !== undefined) q.yaw += Math.atan2(sin(q.to - q.yaw), cos(q.to - q.yaw)) * Math.min(1, dt * 1.2);
            q.x -= sin(q.yaw) * q.v * dt;
            q.z -= cos(q.yaw) * q.v * dt;
          }
          if (q.ok) S.live.put(q.i, q.x, q.t < 14 ? abs(sin(q.t * 6 + q.turn)) * 0.45 : 0, q.z, q.yaw + (q.t < 14 ? q.t * 0.8 : 0), BIG);
          else S.dead.put(q.i, q.x, 0, q.z, q.yaw, BIG);
        }
      }
      for (const q of S.extra) S.live.put(q.i, q.x, S.end ? abs(sin(t * 7 + q.s)) * 0.22 : 0, q.z, q.yaw, 1);
      S.dead.end();
      S.live.end();
      S.zones.forEach((z, k) => {
        const m = S.ring[k];
        m.visible = S.phase !== "feest";
        m.material.color.setRGB(...(z.done ? [0.1, 1.1, 0.25] : [1.6, 0.10, 0.05]));
        m.material.opacity = z.done ? 0.35 : 0.5 + 0.22 * sin(t * 3 + k);
      });
      // red smoke over the places that still need you
      S.sm = (S.sm || 0) + dt;
      if (S.sm > 0.09 && S.phase !== "feest") {
        S.sm = 0;
        for (const z of S.zones) {
          if (z.done && R() < 0.5) continue;
          if (hypot(z.x - c.x, z.z - c.z) > 900) continue;
          if (R() < 0.45) S.smoke.add({ x: z.x + (R() - 0.5) * 3, y: 2, z: z.z + (R() - 0.5) * 3, vx: 1.6 + R() * 0.6, vy: 8.5, vz: 0.6, life: 9.5, size: 2.4, grow: 1.7, spin: (R() - 0.5) * 0.5, col: z.done ? [0.10, 0.62, 0.16] : [0.85, 0.05, 0.03], a: 0.72, cell: (R() * 4) | 0, drag: 0.07 });
        }
      }
    },
    heal(S, z, q) {
      q.ok = 1;
      q.t = 0;
      z.n++;
      if (hypot(q.x - S.p.x, q.z - S.p.z) < 160) for (let i = 0; i < 2; i++) S.mist.add({ x: q.x, y: 1.5, z: q.z, vx: (R() - 0.5) * 2, vy: 2 + R() * 2, vz: (R() - 0.5) * 2, life: 1.3, size: 0.35, grow: 0.7, col: [0.5, 1.5, 0.6], a: 0.6, cell: 11 });
      if (!z.done && z.n >= z.l.length * 0.72) {
        z.done = true;
        S.med = Math.min(100, S.med + 30);
        const left = S.zones.filter((k) => !k.done).length;
        H.say(`${ZONES[z.k].n} is genezen!`, left ? `Nog ${left} ${left > 1 ? "plekken" : "plek"}. +30 geneesmiddel` : "", 2600, "#9fe8a8");
        if (!left) {
          S.phase = "klaar";
          S.fadeT = 0;
          H.say("DE HELE STAD IS GENEZEN!", "Henk: “En nu snel naar beneden. Er is taart.”", 4600, "#9fe8a8");
        }
      }
    },
    spray(dt, S) {
      const p = S.p;
      const on = S.phase === "vlieg" && (G.held.action || G.mouseDown) && S.med > 0;
      S.on = on;
      if (!on) {
        S.med = Math.min(100, S.med + dt * 2.4);
        if (S.med > 12) S.leeg = false;
      } else {
        S.med = Math.max(0, S.med - dt * 5.5);
        if (S.med <= 0 && !S.leeg) ((S.leeg = true), H.say("De tank is leeg!", "Henk mengt nieuw geneesmiddel. Even wachten", 1800, "#ffb070"));
        S.em = (S.em || 0) + dt;
        const m = S.me.matrixWorld;
        const v = (S.tv ||= new c7.T.Vector3());
        while (S.em > 0.012) {
          S.em -= 0.012;
          const sd = R() < 0.5 ? -1 : 1;
          const x = sd * (0.7 + R() * 3.7);
          v.set(x, -1.15, 1.2 + R() * 0.6).applyMatrix4(m);
          S.mist.add({ x: v.x, y: v.y, z: v.z, vx: -sin(S.yaw) * S.v * 0.25, vy: -2.5, vz: -cos(S.yaw) * S.v * 0.25, drag: 0.9, grav: 0.35, floor: 0.2, life: 3.4 + R(), size: 0.5, grow: 1.9, spin: (R() - 0.5) * 0.8, col: [0.72, 1.0, 0.76], a: 0.26, cell: (R() * 4) | 0 });
          // the fine drops you see beside you
          if (!S.view) {
            v.set(sd * (1.5 + R() * 2.9), -1.10 + R() * 0.05, -2.1 - R() * 0.8).applyMatrix4(m);
            S.fx.add({ x: v.x, y: v.y, z: v.z, vx: -sin(S.yaw) * (S.v - 13), vy: S.v * sin(S.pitch) - 2.2, vz: -cos(S.yaw) * (S.v - 13), life: 0.14, size: 0.012 + R() * 0.02, grow: 0.25, st: 0.0, col: [0.8, 1.1, 0.85], a: 0.55, cell: (R() * 4) | 0 });
          }
        }
        S.pt = (S.pt || 0) + dt;
        if (S.pt > 0.08) {
          S.pt = 0;
          const h = Math.max(0, p.y - 2);
          S.puffs.push({ x: p.x - sin(S.yaw) * 6, z: p.z - cos(S.yaw) * 6, t: c7.clamp(h / 17, 0.15, 3), r: 9 + h * 0.26, k: h < 45 ? 0.6 : h < 62 ? 0.2 : 0.03 });
          if (h > 50) S.hoog = 0.5;
        }
      }
      for (const q of S.puffs) {
        q.t -= dt;
        if (q.t > 0) continue;
        q.dead = 1;
        for (const z of S.zones) {
          if (abs(q.x - z.x) > z.rx + q.r + 4 || abs(q.z - z.z) > z.rz + q.r + 4) continue;
          for (const h of z.l) if (!h.ok && hypot(h.x - q.x, h.z - q.z) < q.r && R() < q.k) this.heal(S, z, h);
        }
      }
      S.puffs = S.puffs.filter((q) => !q.dead);
      // the last ones are helped by their neighbours
      for (const z of S.zones) if (z.done && z.n < z.l.length && R() < dt * 3) this.heal(S, z, z.l.find((h) => !h.ok));
    },

    fly(dt, S, t) {
      const p = S.p;
      const h = G.held;
      const auto = S.phase !== "vlieg";
      const lr = auto ? 0 : (h.left ? 1 : 0) - (h.right ? 1 : 0);
      const ud = auto ? 0.5 : (h.up ? 1 : 0) - (h.down ? 1 : 0);
      S.roll = c7.ease(S.roll, lr * 0.86, 2.7, dt);
      let want = ud > 0 ? 0.36 : ud < 0 ? -0.36 : 0;
      // the ground and the clouds push back a little
      if (p.y < 20) want = Math.max(want, -0.36 * c7.clamp((p.y - 8) / 12, 0, 1));
      if (p.y < 9) want = Math.max(want, 0.12);
      if (p.y > 105) want = Math.min(want, 0.36 * c7.clamp((125 - p.y) / 20, -0.4, 1));
      // out of town: turn back by itself
      const out = hypot(p.x, p.z) > 640;
      if (out) {
        const w = Math.atan2(p.x, p.z) - S.yaw;
        S.roll = c7.ease(S.roll, Math.sign(Math.atan2(sin(w), cos(w))) * 0.8, 3, dt);
        if (!S.uit) H.say("Terug naar de stad!", "", 1500, "#ffd98a");
      }
      S.uit = out;
      // a building ahead: warn, and help a little
      const fx = -sin(S.yaw);
      const fz = -cos(S.yaw);
      S.warn = false;
      if (!auto)
        for (const b of S.obst) {
          if (p.y > b.h + 3) continue;
          const dx = b.x - p.x;
          const dz = b.z - p.z;
          const a = dx * fx + dz * fz;
          if (a < 0 || a > 78 + S.v * 0.3) continue;
          const s = abs(dx * fz - dz * fx);
          if (s < Math.max(b.hx, b.hz) * 0.9 + 3) {
            S.warn = true;
            if (ud >= 0 && b.h < 20) want = Math.max(want, 0.24);
          }
        }
      S.pitch = c7.ease(S.pitch, S.bump > 0 ? 0.42 : want, S.bump > 0 ? 6 : 2.4, dt);
      S.bump = Math.max(0, S.bump - dt);
      S.inv = Math.max(0, S.inv - dt);
      const fast = !auto && (G.keys.ShiftLeft || G.keys.ShiftRight);
      S.v = c7.ease(S.v, (fast ? 50 : 34) - S.pitch * 9, 1.2, dt);
      S.gas.rotation.x = c7.ease(S.gas.rotation.x, fast ? -0.5 : 0, 5, dt);
      S.yaw += ((9.81 * Math.tan(S.roll)) / S.v) * 2.1 * dt;
      p.x += fx * cos(S.pitch) * S.v * dt;
      p.z += fz * cos(S.pitch) * S.v * dt;
      p.y += (sin(S.pitch) * S.v + (S.bump > 0 ? 10 : 0)) * dt;
      p.y = Math.max(5, p.y);
      if (S.inv <= 0 && !auto)
        for (const b of S.obst) {
          if (p.y > b.h + 1.2 || abs(p.x - b.x) > b.hx + 2.2 || abs(p.z - b.z) > b.hz + 2.2) continue;
          S.hull -= 20;
          S.inv = 2.6;
          S.bump = c7.clamp((b.h + 9 - p.y) / 22, 0.5, 2.6);
          S.shake = 2.4;
          c7.flash(0.5, 0.2, 0.05, 0.5);
          for (let i = 0; i < 30; i++) S.fx.add({ x: p.x + fx * 4 + (R() - 0.5) * 3, y: p.y - 1, z: p.z + fz * 4 + (R() - 0.5) * 3, vx: fx * 20 + (R() - 0.5) * 12, vy: 3 + R() * 7, vz: fz * 20 + (R() - 0.5) * 12, grav: 9, life: 1.1, size: 0.09, spin: 8, col: [0.45, 0.2, 0.13], a: 1, cell: 5 });
          if (S.hull <= 0) {
            c7.post.u.tunnel.value = 0.4;
            return void L.lose(["Vliegen is moeilijker dan bingo.", "Henk had zijn ogen al dicht.", "Het vliegtuig staat nu op het dak. Dat hoort niet."][(R() * 3) | 0], 2);
          }
          H.say("KRAK! Een gebouw!", `Vliegtuig: ${Math.max(0, Math.round(S.hull))}%`, 1500, "#ff7a5a");
          break;
        }
      S.shake = Math.max(S.shake, 0.012 + (S.v - 30) * 0.002);
    },

    update(dt, S, t) {
      S.hoog = Math.max(0, (S.hoog || 0) - dt);
      if (S.phase === "vlieg" || S.phase === "klaar") {
        this.fly(dt, S, t);
        this.place(S, dt);
        S.me.updateMatrixWorld(true);
        this.spray(dt, S);
        if (S.phase === "klaar") {
          S.fadeT += dt;
          c7.post.u.fade.value = c7.smooth(3.4, 4.6, S.fadeT);
          if (S.fadeT > 4.7) this.toParty(S);
        }
      } else this.feest(dt, S, t);
      this.world(dt, S, t);
    },
    world(dt, S, t) {
      this.crowd(dt, S, t);
      for (const k of ["smoke", "mist", "fx"]) S[k].update(dt);
      const p = S.cam.getWorldPosition((S.cp ||= new c7.T.Vector3()));
      for (const q of S.lod) q.lod(p);
    },
    toParty(S) {
      S.phase = "feest";
      S.cakeT = 0;
      S.view = 0;
      S.pit.visible = S.buiten.visible = false;
      S.party.visible = true;
      for (const z of S.zones) for (const q of z.l) ((q.ok = 1), (q.t = 99));
      S.zones[0].l = [];
      const rnd = c7.rng(3);
      S.extra = [];
      for (let i = 0; i < 130; i++) {
        const a = PI + (rnd() - 0.5) * 3.7;
        const r = 5.6 + Math.pow(rnd(), 0.8) * 13;
        const x = sin(a) * r;
        const z = cos(a) * r;
        if (hypot(x - 9.5, z + 13) < 6) continue;
        S.extra.push({ x: FEEST.x + x, z: FEEST.z + z, yaw: Math.atan2(x, z - 1.4) + (rnd() - 0.5) * 0.4, i: (rnd() * 6) | 0, s: rnd() * 6 });
      }
      for (const q of S.gasten) q.root.visible = true;
      S.smoke.clear();
      S.mist.clear();
      S.me.position.set(FEEST.x, 1.62, FEEST.z + 2.6);
      S.me.rotation.set(0, 0, 0);
      S.cam.position.set(0, 0, 0);
      c7.post.u.fade.value = 1;
      H.say("Lang zal je leven!", "70 kaarsjes. Diep ademhalen… spatie = blazen", 5200, "#ffd873");
    },
    feest(dt, S, t) {
      S.cakeT += dt;
      S.puff = Math.max(0, S.puff - dt);
      c7.post.u.fade.value = 1 - c7.smooth(0, 1.2, S.cakeT);
      const k = c7.smooth(0.3, 2.2, S.cakeT);
      const b = sin((S.puff / 0.9) * PI);
      const e = S.end ? c7.smooth(0.5, 3, S.cakeT - S.endT) : 0;
      S.me.position.set(FEEST.x + sin(t * 0.4) * 0.03, 1.62 - k * 0.06 - b * 0.05, FEEST.z + 2.6 - k * 1.25 - b * 0.14 + e * 0.7);
      S.cam.rotation.set(-0.36 * k - b * 0.06 + e * 0.30, sin(t * 0.5) * 0.03 + e * sin((S.cakeT - (S.endT || 0)) * 0.6) * 0.32, 0, "YXZ");
      for (const q of S.gasten) {
        q.vel = 0;
        q.pose(dt);
        q.place();
      }
      // seventy little flames
      const F = S.vuur;
      F.clear();
      const cx = FEEST.x;
      const cz = FEEST.z + 0.06;
      if (!S.volg) S.volg = KAARS.map((_, i) => i).sort((a, b) => KAARS[b][2] * 1.4 - KAARS[b][1] - KAARS[a][2] * 1.4 + KAARS[a][1]);
      if (S.puff > 0 && S.puff < 0.6 && !S.blew && S.out < 70) {
        S.blew = 1;
        for (let i = 0; i < 14 && S.out < 70; i++) {
          const q = KAARS[S.volg[S.out++]];
          for (let n = 0; n < 2; n++) S.fx.add({ x: cx + q[0], y: 0.77 + q[1], z: cz + q[2], vx: (R() - 0.5) * 0.05, vy: 0.14 + R() * 0.12, vz: -0.12, life: 1.7, size: 0.006, grow: 0.025, a: 0.35, col: [0.8, 0.8, 0.82], cell: (R() * 4) | 0 });
        }
        if (S.out < 70) H.say(`Nog ${70 - S.out} kaarsjes…`, S.out < 30 ? "Henk: “Mooi, je longen doen het nog!”" : "Pffff… nog een keer!", 1400, "#ffd873");
      }
      if (S.puff <= 0) S.blew = 0;
      for (let i = S.out; i < 70; i++) {
        const q = KAARS[S.volg[i]];
        const f = 0.8 + 0.2 * sin(t * 17 + i * 2.3) * sin(t * 7.3 + i);
        const l = -b * 0.010;
        F.add({ x: cx + q[0], y: 0.768 + q[1] + 0.006, z: cz + q[2] + l, life: 1, size: 0.013 * f, col: [3.4, 1.8, 0.6], a: 0.95, cell: 11, fadeIn: 0.0001 }).life = 0.9;
        F.add({ x: cx + q[0], y: 0.768 + q[1] + 0.014 * f, z: cz + q[2] + l * 2, vy: 0.4, st: 0.03, life: 1, size: 0.0065 * f, col: [4.2, 2.4, 0.8], a: 0.9, cell: 11, fadeIn: 0.0001 }).life = 0.9;
      }
      F.update(0.0001);
      if (S.out >= 70 && !S.end) {
        S.end = 1;
        S.endT = S.cakeT;
        for (const q of S.gasten) q.state = "juich";
        H.say("HIEP HIEP HOERA! 70 JAAR!", "De stad leeft weer. En jij hoeft nooit meer terug naar Avondrood.", 7000, "#ffd873");
        L.win(8);
      }
      if (S.end) for (let i = 0; i < 2; i++) if (R() < dt * 60) S.fx.add({ x: S.me.position.x + (R() - 0.5) * 7, y: 3.6 + R(), z: S.me.position.z - 0.6 - R() * 4.5, vx: (R() - 0.5) * 0.8, vy: -0.6, vz: (R() - 0.5) * 0.8, life: 4.5, size: 0.022 + R() * 0.02, spin: 7, col: [[1.4, 0.15, 0.12], [1.4, 1.0, 0.1], [0.15, 0.6, 1.4], [0.2, 1.1, 0.3], [1.2, 0.3, 1.1]][(R() * 5) | 0], cell: 5 });
    },
    after(dt, S, over) {
      const t = c7.U.time.value;
      if (S.phase === "feest") this.feest(dt, S, t);
      else {
        // spinning down onto a roof
        S.pitch = c7.ease(S.pitch, -0.3, 1, dt);
        S.roll += dt * 0.7;
        S.p.y = Math.max(5, S.p.y - dt * 12);
        S.p.x -= sin(S.yaw) * S.v * 0.6 * dt;
        S.p.z -= cos(S.yaw) * S.v * 0.6 * dt;
        c7.post.u.fade.value = c7.smooth(0.8, 1.9, over);
        this.place(S, dt);
      }
      this.world(dt, S, t);
    },
    // before you start: a round over the market
    idle(t, S, dt) {
      const a = t * 0.085;
      S.p.x = -60 + cos(a) * 230;
      S.p.z = -20 + sin(a) * 230;
      S.p.y = 66 + sin(t * 0.3) * 6;
      S.yaw = -a + PI;
      S.roll = -0.32;
      S.pitch = 0;
      this.place(S, dt);
      this.world(dt, S, t);
    },
    draw(ctx, S, t) {
      const W = G.W;
      const Ht = G.H;
      if (S.phase === "feest") {
        if (S.out < 70 && S.cakeT > 1.4) H.hint(ctx, "SPATIE = blazen");
        return;
      }
      if (S.phase !== "vlieg") return;
      const p = S.p;
      H.bar(ctx, 20, 28, 120, "VLIEGTUIG", S.hull / 100, S.hull > 40 ? "#7ad08a" : "#ff6a55", S.hull < 30);
      H.bar(ctx, 20, 56, 120, "GENEESMIDDEL", S.med / 100, "#8af0a8", S.med < 15);
      H.panel(ctx, 12, 74, 136, 38, 0.5);
      const hi = p.y > 47;
      H.text(ctx, `${Math.round(p.y)} m`, 24, 100, 20, hi ? "#ffb070" : "#9fe8a8", "left", 800);
      H.text(ctx, hi ? "te hoog" : "goed zo", 86, 99, 11, "#d8d4ca", "left", 600);
      const ok = S.zones.filter((z) => z.done).length;
      H.panel(ctx, W - 120, 14, 106, 28, 0.5);
      H.text(ctx, `💚 ${ok} / ${S.zones.length} plekken`, W - 67, 33, 12);
      // little map
      const M = 104;
      const mx = W - 14 - M;
      const my = 50;
      H.panel(ctx, mx - 2, my - 2, M + 4, M + 4, 0.6);
      const s = M / 1000;
      const X = (v) => mx + M / 2 + v * s;
      const Y = (v) => my + M / 2 + v * s;
      ctx.save();
      ctx.beginPath();
      ctx.rect(mx, my, M, M);
      ctx.clip();
      ctx.fillStyle = "rgba(120,130,120,0.35)";
      for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) if (i !== 9) ctx.fillRect(X(at(i) - 33), Y(at(j) - 33), 66 * s, 66 * s);
      ctx.fillStyle = "rgba(80,150,190,0.8)";
      ctx.fillRect(X(265), my, 30 * s, M);
      for (const z of S.zones) {
        ctx.fillStyle = z.done ? "#5ad07a" : `rgba(255,70,50,${0.65 + 0.35 * sin(t * 5)})`;
        ctx.beginPath();
        ctx.arc(X(z.x), Y(z.z), 4.2, 0, 7);
        ctx.fill();
      }
      ctx.translate(X(p.x), Y(p.z));
      ctx.rotate(-S.yaw);
      ctx.fillStyle = "#ffd98a";
      ctx.beginPath();
      ctx.moveTo(0, -7);
      ctx.lineTo(4.5, 5);
      ctx.lineTo(-4.5, 5);
      ctx.fill();
      ctx.restore();
      // the nearest place to go to
      let z = null;
      let bd = 1e9;
      for (const q of S.zones) {
        if (q.done) continue;
        const w = Math.atan2(-(q.x - p.x), -(q.z - p.z)) - S.yaw;
        const d = hypot(q.x - p.x, q.z - p.z) + abs(Math.atan2(sin(w), cos(w))) * 30 - (q === S.near8 ? 150 : 0);
        if (d < bd) ((bd = d), (z = q));
      }
      S.near8 = z;
      if (z) {
        const d = hypot(z.x - p.x, z.z - p.z);
        const w = Math.atan2(-(z.x - p.x), -(z.z - p.z)) - S.yaw;
        const a = Math.atan2(sin(w), cos(w));
        const over = d < z.R + 14;
        H.panel(ctx, W / 2 - 92, 14, 184, 42, 0.5);
        ctx.save();
        ctx.translate(W / 2 - 70, 35);
        ctx.rotate(-a);
        ctx.fillStyle = "#ffd98a";
        ctx.beginPath();
        ctx.moveTo(0, -13);
        ctx.lineTo(9, 10);
        ctx.lineTo(0, 5);
        ctx.lineTo(-9, 10);
        ctx.fill();
        ctx.restore();
        H.text(ctx, ZONES[z.k].n, W / 2 - 50, 31, 12, "#fff", "left", 700);
        const pc = Math.round((z.l.filter((q) => q.ok).length / z.l.length / 0.72) * 100);
        H.text(ctx, `${Math.round(d)} m · ${Math.min(100, pc)}% genezen`, W / 2 - 50, 47, 11, "#cfcabf", "left", 600);
        if (over && !S.on && !hi && S.med > 5) H.text(ctx, "SPATIE = SPROEIEN!", W / 2, 84, 19, "#9fffb0", "center", 800);
        else if (over && hi) H.text(ctx, "LAGER! ↓", W / 2, 84, 19, "#ffb070", "center", 800);
      }
      if (S.warn && sin(t * 20) > -0.3) H.text(ctx, "↑ OMHOOG!", W / 2, 150, 26, "#ff5a48", "center", 800);
    },
    status: (S) => (S.phase === "feest" ? "🎂 Blaas de kaarsjes uit" : `💚 ${S.zones ? S.zones.filter((z) => z.done).length : 0} / 7 plekken genezen`),
  });
  const L = G.c8level10;
})();
