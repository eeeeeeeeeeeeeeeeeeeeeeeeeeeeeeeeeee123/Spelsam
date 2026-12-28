// Chapter 10, level 7 (87 years): an outing to the market, with your walking frame, and then on to your old house.
(() => {
  const c7 = G.c7;
  const H = c7.hud;
  const R = Math.random;
  const { sin, cos, PI, abs, min, max, hypot, atan2 } = Math;
  const sm = c7.smooth;
  const pick = c7.pickOne;
  // the village: a square, the lime tree lane east, left at the baker, over the bridge, first right
  const LAAN = -12, MOLEN = 87, STEEG = -112, KANAAL = [-86, -78];
  const HUIS = { x: 122, z: -121 };
  const STAL = [[-13, 6, "kaas", 0], [-6, 6, "bloem", 0], [1.5, 6, "vis", 0], [9, 6, "kleding", 0], [-13, -6, "bloem", PI], [-6, -6, "kleding", PI], [1.5, -6, "kaas", PI], [15.5, 2, "vis", -PI / 2]];
  const RONDE = [[-9.5, 2.2, 0], [-2.5, 2.2, 0], [5.0, 2.0, 0], [-2.0, -2.0, PI], [-9.0, -2.0, PI]]; // where the guide stops
  const TEL = 46;

  const L = (G.c10level7 = c7.sluipLevel({
    title: "Level 7: Het uitje (87 jaar)",
    intro: `Je loopt nu met een <b>rollator</b>, en de wereld is waziger geworden. Maar vandaag gaat de groep naar de <b>markt in het dorp</b>. Jóuw dorp. Je oude huis staat er nog, met de groene luiken.<br>
      Zuster Ria telt iedereen, met haar oranje paraplu. Zorg dat je erbij staat als ze telt, en knijp er dan tussenuit.<br>
      Weet je de weg nog? <b>De laan met de lindebomen in. Bij de bakker linksaf. De brug over. Dan de eerste rechts.</b><br>
      Moe? <b>Spatie</b> = even op je rollator zitten. <b>Shift</b> = haast.`,
    next: "c10level8",
    needs: { tex: ["grass", "asphalt", "concrete", "r_kassei", "dirt", "bark", "water", "wood", "fabric", "leather", "z_stuc", "z_baksteen", "z_golf", "z_behang", "gravel"], packs: ["b_spul", "b_oud", "b_tuin", "b_mens_g", "b_mens_directeur", "b_mens_broeder", "b_mens_bewaker", "z_mens_zuster", "z_henk", "z_stad", "r_holland", "flora", "cars", "z_bloed", "z_wapens", "z_los"], sky: "z_lente" },
    fov: 68,
    near: 0.05,
    far: 700,

    build(S) {
      const T = c7.T;
      c7.light(S, { sky: "z_lente", horizon: true, haze: 3.2, rot: 1.2, density: 0.0026, sunI: 3.0, envI: 1.0, expo: 1.0, shadowSize: 40, ground: [0.2, 0.18, 0.12] });
      S.tint = [1.05, 1.0, 0.92];
      const cols = [];
      const bx = new T.Box3();
      const put = (S.put = (pack, n, x, y, z, ry = 0, s = 1) => {
        const m = c7.model(pack, n);
        m.position.set(x, y, z);
        m.rotation.y = ry;
        Array.isArray(s) ? m.scale.set(...s) : m.scale.setScalar(s);
        m.traverse((q) => q.isMesh && (q.castShadow = q.receiveShadow = true));
        S.scene.add(m);
        return m;
      });
      // a thing you cannot walk through
      const vast = (pack, n, x, z, ry = 0, s = 1, h = 3, k = 0) => {
        const m = put(pack, n, x, 0, z, ry, s);
        m.updateMatrixWorld(true);
        bx.setFromObject(m);
        cols.push(bx.min.x + k, bx.min.z + k, bx.max.x - k, bx.max.z - k, h);
        return m;
      };
      const muur = (x0, z0, x1, z1, h = 1.2) => cols.push(x0, z0, x1, z1, h);

      // the ground
      const mat = c7.terrainMat({ layers: [{ tex: "grass", uv: 0.35, far: 0.13, tint: [1.0, 0.98, 0.62] }, { tex: "asphalt", uv: 0.4, far: 0.17 }, { tex: "concrete", uv: 0.42, far: 0.2, tint: [1.0, 0.97, 0.92] }, { tex: "r_kassei", uv: 0.5, far: 0.23, tint: [1.1, 1.0, 0.9] }], sv: 0.2 });
      const vak = (x, z, x0, z0, x1, z1, r = 0.3) => sm(-r, r, min(x - x0, x1 - x, z - z0, z1 - z));
      const w = (x, z, Q) => {
        const plein = vak(x, z, -27, -21, 27, 21);
        const weg = max(vak(x, z, 26, LAAN - 3.4, 150, LAAN + 3.4), vak(x, z, MOLEN - 3.2, -158, MOLEN + 3.2, LAAN), vak(x, z, -3.2, 18, 3.6, 72));
        const smal = max(vak(x, z, MOLEN, STEEG - 2.2, 150, STEEG + 2.2), vak(x, z, 44, STEEG - 2.2, MOLEN, STEEG + 2.2));
        const stoep = max(vak(x, z, 20, LAAN - 7.4, 150, LAAN + 7.4), vak(x, z, MOLEN - 6.8, -150, MOLEN + 6.8, LAAN), vak(x, z, -4.6, 18, 5.2, 72), vak(x, z, MOLEN, STEEG - 4.2, 150, STEEG + 4.2), vak(x, z, 44, STEEG - 4.2, MOLEN, STEEG + 4.2));
        Q[3] = max(plein, smal * (1 - weg));
        Q[1] = weg * (1 - plein);
        Q[2] = max(0, stoep - Q[1] - Q[3]);
        Q[0] = max(0, 1 - Q[1] - Q[2] - Q[3]);
      };
      const diep = (x, z) => (z > KANAAL[0] - 2 && z < KANAAL[1] + 2 && x > 20 ? -1.5 * sm(KANAAL[0] - 1.2, KANAAL[0], z) * sm(KANAAL[1] + 1.2, KANAAL[1], z) : 0);
      c7.ground(S, { x0: -60, z0: -170, x1: 180, z1: 90, step: 1.25, block: 40, mat, w, h: (x, z) => -0.02 + diep(x, z) });
      c7.ground(S, { x0: -900, z0: -1000, x1: 1000, z1: 900, step: 38, block: 25, mat, w: (x, z, Q) => ((Q[0] = 1), (Q[1] = Q[2] = Q[3] = 0)), h: (x, z) => (x > -59 && x < 179 && z > -169 && z < 89 ? -6 : -0.04) });
      const wt = (S.wt = S.track(c7.tex("water").n.clone()));
      wt.repeat.set(40, 2);
      wt.needsUpdate = true;
      const wm = new T.MeshStandardMaterial({ color: 0x2b3528, roughness: 0.08, normalMap: wt, normalScale: new T.Vector2(0.25, 0.25) });
      const wa = new T.Mesh(S.track(new T.PlaneGeometry(400, 11)), wm);
      wa.rotation.x = -PI / 2;
      wa.position.set(180, -0.72, (KANAAL[0] + KANAAL[1]) / 2);
      S.scene.add(wa);

      // the square: church, town hall, fountain
      vast("z_stad", "kerk", -6, -37.5, 0, 1, 9, 0.4);
      vast("z_stad", "stadhuis", -39.4, 0, PI / 2, 1, 9, 0.4);
      vast("z_stad", "pand1", 22.2, -27.0, 0, 1, 9);
      vast("z_stad", "pand1", -24, 27, PI, 1, 9);
      vast("z_stad", "pand2", 25, 27, PI, 1, 9);
      vast("z_stad", "fontein", 18, -11.5, 0, 0.8, 1.2, 0.5);
      // the lane
      const HZ = [["rij2", 59.6, -24.1, 0], ["rij1", 113.6, -24.1, 0], ["rij3", 152, -24.1, 0], ["pand2", 46.5, 1.6, PI], ["rij1", 133, 0.2, PI], ["rij1", 75.6, -56.4, PI / 2], ["rij3", 98.4, -56.4, -PI / 2], ["rij3", 118, -100.2, PI], ["rij1", 158, -100.2, PI], ["rij2", 156, -122.4, 0], ["rij3", -9.6, 52, PI / 2], ["rij1", 10.0, 52, -PI / 2], ["rij2", 62, -123.0, 0], ["rij1", 62, -100.2, PI]];
      for (const [n, x, z, r] of HZ) vast("z_stad", n, x, z, r, 1, 9, 0.2);
      vast("z_stad", "winkels", 89.5, 5.4, PI, 1, 9, 0.2);
      vast("r_holland", "molen", 87, -168, 0, 1, 9, 0.5);
      const wk = (S.wieken = c7.model("r_holland", "wieken"));
      wk.position.set(87, 14.2, -161.8);
      S.scene.add(wk);
      // signs
      const bord = (txt, x, y, z, ry, w2, h2, bg = "#6a2a1a", fg = "#ffe8b8") => {
        const c = document.createElement("canvas");
        c.width = 512;
        c.height = Math.round((512 * h2) / w2);
        const g = c.getContext("2d");
        g.fillStyle = bg;
        g.fillRect(0, 0, 512, c.height);
        g.strokeStyle = fg;
        g.lineWidth = 6;
        g.strokeRect(8, 8, 496, c.height - 16);
        g.fillStyle = fg;
        g.textAlign = "center";
        g.textBaseline = "middle";
        let px = c.height * 0.62;
        do g.font = `bold ${(px -= 2)}px Georgia, serif`;
        while (g.measureText(txt).width > 460);
        g.fillText(txt, 256, c.height / 2 + 2);
        const tx = S.track(new T.CanvasTexture(c));
        tx.colorSpace = T.SRGBColorSpace;
        const m = new T.Mesh(S.track(new T.BoxGeometry(w2, h2, 0.08)), new T.MeshStandardMaterial({ map: tx, roughness: 0.6 }));
        m.position.set(x, y, z);
        m.rotation.y = ry;
        S.scene.add(m);
        return m;
      };
      bord("WARME BAKKER", 87, 3.5, -4.55, PI, 6.4, 0.9);
      bord("Lindelaan", 28.6, 2.35, -19.3, 0, 1.3, 0.3, "#1c3a6a", "#f4f4f0");
      bord("Molenstraat", 79.6, 2.35, -19.3, 0, 1.4, 0.3, "#1c3a6a", "#f4f4f0");
      bord("Appelsteeg", 94.6, 2.35, -117.9, 0, 1.4, 0.3, "#1c3a6a", "#f4f4f0");
      for (const [x, z] of [[28.6, -19.32], [79.6, -19.32], [94.6, -117.95]]) {
        const p = new T.Mesh(S.track(new T.CylinderGeometry(0.03, 0.03, 2.5, 8)), c7.paintMat([0.3, 0.32, 0.34], 0.5));
        p.position.set(x, 1.25, z - 0.06);
        S.scene.add(p);
      }
      // your old house, the apple tree, the garden
      put("b_oud", "oudhuis", HUIS.x, 0, HUIS.z);
      cols.push(HUIS.x - 4.1, HUIS.z - 8, HUIS.x + 4.1, HUIS.z, 9);
      S.deurO = put("b_oud", "ouddeur", HUIS.x - 0.51, 0.19, HUIS.z - 0.12);
      put("b_oud", "tuinmuur", HUIS.x, 0, HUIS.z + 4.3);
      muur(HUIS.x - 4.1, HUIS.z + 4.1, HUIS.x - 0.8, HUIS.z + 4.5, 0.8);
      muur(HUIS.x + 0.8, HUIS.z + 4.1, HUIS.x + 4.1, HUIS.z + 4.5, 0.8);
      put("b_tuin", "appelboom", HUIS.x + 2.6, 0, HUIS.z + 2.2, 0.4, 1.15);
      muur(HUIS.x + 2.35, HUIS.z + 1.95, HUIS.x + 2.85, HUIS.z + 2.45, 3);
      put("b_tuin", "kabouter", HUIS.x - 2.4, 0, HUIS.z + 1.6, 0.4);
      const heg = [];
      const hg = (x, z, a) => (heg.push(c7.mtx(x, 0, z, a ? PI / 2 : 0, 1)), muur(x - (a ? 0.33 : 1.25), z - (a ? 1.25 : 0.33), x + (a ? 0.33 : 1.25), z + (a ? 1.25 : 0.33), 1.2));
      for (let z = HUIS.z + 3; z > HUIS.z - 9; z -= 2.5) hg(HUIS.x - 4.7, z, 1), hg(HUIS.x + 4.7, z, 1);
      for (let x = 95.5; x < HUIS.x - 5; x += 2.5) hg(x, HUIS.z + 3.6, 0);
      for (let x = HUIS.x + 6.2; x < 137; x += 2.5) hg(x, HUIS.z + 3.6, 0);
      for (const x of [35, 37.5, 40]) hg(x, -19.8, 0);
      S.scene.add(c7.instances(c7.model("b_tuin", "heg"), heg, { cast: true }));
      // the bridge, the banks, the ends of the wrong roads
      put("z_stad", "brug", MOLEN, -0.05, -82, 0, [0.62, 0.7, 0.5]);
      muur(20, KANAAL[0] - 0.6, MOLEN - 3.6, KANAAL[1] + 0.6, 0.4);
      muur(MOLEN + 3.6, KANAAL[0] - 0.6, 175, KANAAL[1] + 0.6, 0.4);
      const eind = [[-1.5, 66, 0], [1.5, 66, 0], [147, -12, PI / 2], [147, -8.8, PI / 2], [147, -15.2, PI / 2], [85.4, -152, 0], [88.6, -152, 0], [47, -112, PI / 2], [148, -112, PI / 2]];
      for (const [x, z, r] of eind) vast("r_holland", "werklamp", x, z, r, 1, 1.1);
      muur(-6, 66.5, 7, 67.5, 1); muur(147.5, -21, 148.5, -3, 1); muur(79, -153.5, 95, -152.5, 1); muur(45.5, -118, 46.5, -106, 1); muur(149, -118, 150, -106, 1);
      muur(-31, -21.5, -13.5, -20.5, 3); muur(1.5, -21.5, 4, -20.5, 3); muur(26.5, -5, 27.2, 21.5, 3); muur(-28, 17, -26, 21.5, 3); muur(-28, -21.5, -26.5, -16.5, 3);
      for (const [x, z] of [[-20, -21.6], [-15.5, -21.6], [2.6, -21.4]]) put("b_tuin", "heg", x, 0, z, 0, [1.3, 1.6, 1]);

      // the market
      for (const [x, z, n, r] of STAL) vast("b_spul", "kraam_" + n, x, z, r, 1, 1.3, 0.15);
      // the coach, parked cars, containers, benches
      const auto = [["bus1", -0.6, 34, 0], ["auto1", 42, -9.4, PI / 2], ["auto3", 52, -9.5, -PI / 2], ["auto2", 103, -9.4, PI / 2], ["auto1", 84.6, -45, 0], ["auto3", 84.7, -64, PI], ["auto2", 110, -16.2, PI / 2]];
      for (const [n, x, z, r] of auto) vast("cars", n, x, z, r, 1, 1.25);
      const KL = [[56, -18.6], [92.2, -26.5], [92.1, -40.4], [81.6, -95.4], [104, -108.6]];
      for (const [x, z] of KL) for (const k of [-0.72, 0, 0.72]) vast("r_holland", "kliko", x + (x > 80 && x < 95 ? 0 : k), z + (x > 80 && x < 95 ? k : 0), x > 80 && x < 95 ? (x > 87 ? -PI / 2 : PI / 2) : 0, 1, 1.15);
      for (const [x, z, r] of [[-22, 12, PI / 2], [22.5, 12, -PI / 2], [68, -18.7, 0], [92.6, -92.5, -PI / 2]]) vast("b_spul", "tuinbank", x, z, r, 1, 0.8);
      vast("r_holland", "bushokje", 72, -5.6, PI, 1, 2.4, 0.1);
      const lt = [];
      for (let x = 34; x < 146; x += 24) lt.push(c7.mtx(x, 0, LAAN + 6.6, PI, 1));
      for (let z = -30; z > -150; z -= 26) lt.push(c7.mtx(MOLEN + 6.2, 0, z, -PI / 2, 1));
      for (const [x, z] of [[-18, 0], [12.4, -0.5], [100, -116], [132, -108]]) lt.push(c7.mtx(x, 0, z, 0, 1));
      S.scene.add(c7.instances(c7.model("z_stad", "lantaarn"), lt, { cast: true }));

      // lime trees along the lane, others elsewhere
      const lb = [];
      const rnd = c7.rng(87);
      for (let x = 31; x < 78; x += 9) for (const z of [LAAN - 5.4, LAAN + 5.2]) if (!(z > -8 && x > 66)) lb.push(c7.mtx(x, 0, z, rnd() * 6, 0.72 + rnd() * 0.14)), muur(x - 0.2, z - 0.2, x + 0.2, z + 0.2, 3);
      for (let i = 0; i < 90; i++) {
        const x = -50 + rnd() * 220, z = -240 + rnd() * 330;
        if (z > -128 && z < 80 && x > -45 && x < 178) continue;
        lb.push(c7.mtx(x, -0.1, z, rnd() * 6, 0.8 + rnd() * 0.6));
      }
      for (const [x, z] of [[100, -124], [108, -127], [115.5, -124], [133, -126], [80, -91], [66, -89], [104, -91], [122, -90]]) lb.push(c7.mtx(x, 0, z, rnd() * 6, 0.7));
      S.lods = [c7.scatter({ near: c7.model("flora", "loof1"), far: c7.model("flora", "loof_ver"), items: lb, cell: 50, lod: 80, max: 500 })];
      S.scene.add(S.lods[0]);

      S.nav = new c7.Nav(cols, [-30, -160, 150, 70], { cell: 0.5 });

      // ------------------------------------------------ people
      S.acts = [
        { x: HUIS.x + 0.8, z: HUIS.z + 0.3, r: 1.9, diep: 1.4, muur: false, label: "AANBELLEN", on: () => S.fase === 3 && !S.praat && !S.film, do: () => this.bel(S) },
      ];
      c7.schuilplekken(S, [
        ...KL.map(([x, z]) => ({ x: x > 80 && x < 95 ? (x > 87 ? x + 0.95 : x - 0.95) : x, z: x > 80 && x < 95 ? z : z + (z > -100 ? -0.95 : 0.95), ux: x > 80 && x < 95 ? (x > 87 ? x - 1.1 : x + 1.1) : x, uz: x > 80 && x < 95 ? z : z + (z > -100 ? 1.1 : -1.1), y: 1.12, soort: "gordijn", label: "ACHTER DE KLIKO'S", wijd: 1.2, r: 2.2 })),
        { x: 72, z: -5.5, y: 1.2, yaw: 0, soort: "gordijn", label: "IN HET BUSHOKJE", wijd: 1.2, r: 2.2, ux: 72, uz: -7.4 },
      ].map((h) => ({ ...h, zin: "Je duikt weg, rollator en al", ax: h.ux, az: h.uz })));

      S.me = new c7.Opa(S, { x: 4, z: 14, yaw: 0.4, speed: 1.5, waas: 0.33, rollator: true, tired: 0.11, rest: 0.07, duck: 0.3 });
      S.ria = new c7.Wacht(S, "mens_zuster", [[RONDE[0][0], RONDE[0][1], 1]], { naam: "ZUSTER RIA", v: 0.85, zicht: 12 });
      S.karim = new c7.Wacht(S, "mens_broeder", [[MOLEN - 5, -146, 0.5], [MOLEN - 5.0, -100, 2, 0], [MOLEN - 2.5, -84, 0.2], [MOLEN - 5.2, -60, 1.5, PI], [MOLEN - 5.2, -21, 2.5, PI / 2], [MOLEN - 2.5, -84, 0.2]], { naam: "BROEDER KARIM", v: 1.15, zicht: 11, on: false });
      S.joop = new c7.Wacht(S, "mens_bewaker", [[2.2, 30.5, 1e9, 0]], { naam: "BEWAKER JOOP", v: 0.9, zicht: 9, on: true });
      S.betrapt = (w) => c7.vang(S, w, L, pick(["“Daar bent u! We waren zó ongerust.”", "“Meneer Jansen! De bus wacht.”"]));
      S.plu = put("b_oud", "paraplu", 0, 0, 0);
      const f = (S.volk = new c7.Folk(S, ["oma1", "oma2", "opa1", "opa2", "verkoper", "winterv", "jongen", "meisje"], 24));
      S.groep = ["oma1", "opa1", "oma2", "opa2"].map((n, i) => f.add({ n, x: -9 - i, z: 3.4, pose: "staan", i }));
      S.hk = new c7.Friend(S, "henk", { x: -7, z: 3, dist: 1.3, max: 1.3 });
      for (const [x, z, n, r] of STAL) {
        const sx = x + sin(r) * 0.35, sz = z + cos(r) * 0.35;
        f.add({ n: "verkoper", x: x - sin(r) * 0.35, z: z - cos(r) * 0.35, yaw: r + PI, pose: "staan", y: 0 });
        if (R() < 0.8) f.add({ n: pick(["winterv", "opa1", "oma1"]), x: x + sin(r) * 2.5 + cos(r) * (R() - 0.5) * 2, z: z + cos(r) * 2.5 + sin(r) * (R() - 0.5) * 2, yaw: r + PI, pose: "staan" });
      }
      // people on their way: a line there and back
      S.gaan = [[[28, -18], [79, -18]], [[34, -6.4], [66, -6.4]], [[81.6, -24], [81.6, -70]], [[92.4, -68], [92.4, -20]], [[96, -6.2], [140, -6.2]], [[-20, 13], [20, 13]], [[-19, 0], [12, 0.4]], [[92.4, -92], [92.4, -146]]].map((l, i) => ({ l, s: R() * 20, dir: 1, v: 0.9 + R() * 0.4, p: f.add({ n: ["winterv", "verkoper", "oma2", "winterv", "opa2", "meisje", "jongen", "verkoper"][i], pose: "loop" }) }));
      S.vrouw = f.add({ n: "winterv", x: HUIS.x, y: 0.19, z: HUIS.z - 1.4, yaw: PI, on: false, pose: "staan" });
      // cars in the lane
      S.verkeer = ["auto3", "auto2", "auto1"].map((n, i) => ({ m: put("cars", n, 0, 0, 0, i % 2 ? PI / 2 : -PI / 2), r: i % 2 ? -1 : 1, x: 30 + i * 45, v: 7, z: LAAN + (i % 2 ? -1.6 : 1.6) }));
      this.reset(S);
    },

    reset(S) {
      const f = S.me;
      c7.sluipReset(S);
      S.fase = S.cp || 0; // 0 join the group and be counted, 1 slip away, 2 find the way, 3 at the house
      Object.assign(S, { t0: 0, tel: 0, telT: 14, klok: 0, zoek: 0, zit: 0, zitk: 0, flits: 0, plek: S.fase >= 2 ? S.cpP || 1 : 0, af: 0, toet: 0, deurK: 0, streng: 0.8 });
      const p = [[4, 13.5, 0.5], [-3, 3.4, 0.2], [[33, -18.2, -PI / 2], [81.4, -26, 0], [MOLEN + 5, -94, 0]][(S.cpP || 1) - 1] || [33, -18.2, -PI / 2]][S.fase] || [99, -109.4, -PI / 2];
      f.put(...p);
      f.o.eye = 1.5;
      S.gi = 0;
      S.gt = 0;
      S.ria.route = [[RONDE[0][0], RONDE[0][1], 1e9, RONDE[0][2]]];
      S.ria.reset();
      S.ria.on = true;
      S.karim.toon(false);
      S.karim.reset();
      S.karim.toon(false);
      S.joop.reset();
      S.groep.forEach((g, i) => Object.assign(g, { x: -9.5 - (i % 2) * 1.1, z: 3.6 + i * 0.7, vv: 0 }));
      Object.assign(S.hk, { x: -8, z: 4, yaw: 0, vx: 0, vz: 0 });
      S.vrouw.on = false;
      S.deurO.rotation.y = 0;
      S.veilig = S.fase === 0;
      if (S.fase >= 2) this.alarm(S, true);
      if (S.fase === 1) (S.telT = TEL), (S.af = 0.01);
      this.doelen(S);
    },
    begin(S) {
      if (S.fase === 0) H.say("ZUSTER RIA", "“Iedereen bij de oranje paraplu blijven! Ik tel jullie elke keer.”", 3800, "#ff9a7a");
      else H.say("Verder", "Je weet de weg nog. Bijna.", 1600, "#ffd9a8");
    },
    doelen(S) {
      S.wijs = null;
      if (S.fase === 0) S.doel = "Blijf bij de oranje paraplu tot je geteld bent";
      else if (S.fase === 1) S.doel = "Glip weg: de laan met de lindebomen";
      else if (S.fase === 2) S.doel = ["De laan met de lindebomen in", "Bij de bakker linksaf", "De brug over", "Dan de eerste rechts"][S.plek] || "Dan de eerste rechts";
      else if (S.fase === 3) S.doel = "Het huis met de groene luiken";
    },
    // something you remember
    weet(S, k, a, b) {
      if (S.said?.[k]) return;
      c7.once(S, k, a, b, 5200, "#ffdca0");
      S.flits = 5;
    },

    // ------------------------------------------------ the group
    groep(dt, S, t) {
      const f = S.me;
      const w = S.ria;
      S.t0 += dt;
      if (!S.zoek) {
        // to the next stall, look, count
        S.gt += dt;
        const telt = S.tel > 0;
        if (S.fase < 2 && !telt && S.gt > 17 && S.telT > 7 && !S.af) {
          S.gt = 0;
          S.gi = (S.gi + 1) % RONDE.length;
          const q = RONDE[S.gi];
          w.route = [[q[0], q[1], 1e9, q[2]]];
          w.i = 0;
        }
        S.telT -= dt;
        if (S.telT < 6 && S.telT > 5.9 && S.fase === 0) H.say("ZUSTER RIA", "“Even tellen, mensen! Kom er allemaal bij!”", 3000, "#ff9a7a");
        if (S.telT <= 0 && !telt) (S.tel = 0.01), (w.p.vel = 0);
        if (telt) {
          S.tel += dt;
          const erbij = hypot(f.x - w.x, f.z - w.z) < 6.5;
          if (S.tel > 3.2) {
            S.tel = 0;
            S.telT = TEL;
            if (erbij && S.fase < 2) {
              if (S.fase === 0) {
                S.fase = S.cp = 1;
                S.veilig = false;
                S.af = 0.01;
                this.doelen(S);
                H.say("“…vijf, zes, zeven. Allemaal.”", "HENK: “Nu. Let op.”", 3000, "#a8e0b0");
              } else H.say("“…zes, zeven. Goed zo.”", "Weer geteld. Nieuwe kans.", 2200, "#a8e0b0"), (S.af = 0.01);
            } else if (S.fase === 0) H.say("“Vijf, zes… Meneer Jansen? Hier komen graag!”", "Ga bij de paraplu staan", 2800, "#ff9a7a"), (S.telT = 14);
            else this.alarm(S);
          }
        }
        // Henk makes a scene at the fish stall
        if (S.af > 0) {
          S.af += dt;
          if (S.af > 3 && S.af - dt <= 3) {
            H.say("HENK", "“DIE HARING KIJKT NAAR MIJ! ZUSTER! HIJ KNIPOOGDE!”", 4200, "#a8d8ff");
            w.route = [[2.4, 3.2, 1e9, 0]];
            w.i = 0;
          }
          if (S.af > 22) (S.af = 0), (S.gt = 4);
        }
        S.veilig = f.x < 24 || (S.af > 4 && S.af < 22);
      }
      if (S.fase === 1 && f.x > 29) {
        S.fase = S.cp = 2;
        S.plek = S.cpP = 1;
        this.doelen(S);
        this.weet(S, "laan", "De Lindelaan.", "Hier leerde je fietsen. Drie keer tegen dezelfde boom.");
      }
      // the others shuffle along behind her
      const ach = [...S.groep, S.hk];
      ach.forEach((g, i) => {
        const o = S.af > 3 || S.zoek ? { x: 1.6 + (i - 2) * 0.95, z: 2.4 - (i % 2) * 0.8 } : { x: w.x - sin(w.p.yaw + PI) * -1.5 + cos(i * 1.7) * (1.0 + 0.22 * i), z: w.z + 1.3 * (w.route[0][3] ? -1 : 1) * -0.9 + sin(i * 1.7) * 0.9 };
        const dx = o.x - g.x, dz = o.z - g.z, l = hypot(dx, dz);
        const v = l > 0.5 ? min(0.95, l) : 0;
        g.x += (dx / (l || 1)) * v * dt;
        g.z += (dz / (l || 1)) * v * dt;
        const y = v > 0.1 ? atan2(-dx, -dz) : S.af > 3 ? PI : atan2(-(w.x - g.x), -(w.z - g.z));
        g.yaw += c7.turnTo(g.yaw, y) * min(1, dt * 4);
        g.ph += v * 4.6 * dt;
        if (g === S.hk) {
          g.vel = v;
          g.vx = (dx / (l || 1)) * v;
          g.vz = (dz / (l || 1)) * v;
          if (S.af > 3) g.armL = 2.2;
          else g.armL = 0;
          g.pose(dt);
          g.place();
        } else g.pose = v > 0.1 ? "loop" : "staan";
      });
      const p = w.p;
      S.plu.position.set(p.x + cos(p.yaw) * 0.30 - sin(p.yaw) * 0.18, 2.02 + 0.03 * sin(t * 2), p.z - sin(p.yaw) * 0.30 - cos(p.yaw) * 0.18);
      S.plu.rotation.set(0.06 * sin(t * 1.4), t * 0.2, 0.05);
      p.armR = 2.3;
    },
    alarm(S, stil) {
      S.zoek = 1;
      S.af = 0;
      S.veilig = false;
      const w = S.ria;
      if (!stil) H.say("“Vijf… zes… WAAR IS MENEER JANSEN?”", "Ze gaan je zoeken. Kliko's en bushokjes zijn je vrienden.", 4200, "#ff9a7a");
      w.v = 1.3;
      w.zicht = 12;
      w.route = [[24, -14, 0.3], [44, -17.8, 2.5, -PI / 2], [66, -17.6, 1.5, -PI / 2], [81.5, -18, 3, 0], [81.6, -48, 2.5, 0], [81.6, -20, 1], [58, -7, 3, 0], [30, -7, 1.5]];
      w.i = 0;
      if (S.plek >= 2) (w.i = 6), w.reset(6);
      else if (stil) w.reset(0);
      S.karimT = stil ? 5 : 8;
      w.a = 0;
    },
    rijden(dt, S) {
      const f = S.me;
      S.toet = max(0, S.toet - dt);
      for (const a of S.verkeer) {
        const e = (f.x - a.x) * a.r;
        const op = !S.film && abs(f.z - a.z) < 1.9 && e > 0 && e < 15;
        a.v = c7.ease(a.v, op ? max(0, (e - 4.5) * 0.9) : 7, op ? 5 : 0.8, dt);
        if (op && !S.toet && e < 12) (S.toet = 6), H.say(pick(["“Neem de tijd, opa!”", "Toet."]), "", 1300, "#ffd9a8");
        a.x += a.r * a.v * dt;
        if (a.x * a.r > (a.r > 0 ? 144 : -29)) (a.x = a.r > 0 ? 29 : 144), (a.v = 7);
        a.m.position.set(a.x, 0, a.z);
        a.m.visible = a.x > 31 && a.x < 142;
      }
    },
    mensen(dt, S, t) {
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
      S.volk.draw(t);
      S.wieken.rotation.z = t * 0.4;
      S.wt.offset.set(t * 0.006, t * 0.01);
    },

    // ------------------------------------------------ the front door of number 14
    bel(S) {
      const f = S.me;
      S.veilig = true;
      H.say("Ding dong.", "Dezelfde bel.", 2200, "#ffdca0");
      const y = [HUIS.x, 1.55, HUIS.z - 0.5];
      S.vrouw.on = true;
      c7.film(S, [[2.4, () => H.say("EEN JONGE VROUW", "“Goedemiddag. …Gaat het, meneer?”", 2600, "#ffd9ec")], [4.6, () => {
        c7.praat(S, { wie: "DE VROUW", zin: "“Kan ik u ergens mee helpen?”", keuze: ["“Ik woon hier.”", "“Ik heb hier gewoond. Lang geleden.”", "“Ik kom de meter opnemen.”"], t: 0, op: (i) => this.verhaal(S, i) });
      }]], (dt, T) => this.deurFilm(dt, S, T > 1.2 ? 1 : 0, y));
    },
    deurFilm(dt, S, open, y) {
      const f = S.me;
      S.deurK = c7.ease(S.deurK, open, 2.6, dt);
      S.deurO.rotation.y = S.deurK * 1.75;
      S.vrouw.z = c7.ease(S.vrouw.z, open ? HUIS.z - 0.55 : HUIS.z - 1.6, 2, dt);
      f.kijk(...y, dt, 3);
      f.update(dt, { freeze: true });
    },
    verhaal(S, i) {
      const zeg = [["DE VROUW", "“Dat… denk ik niet, meneer. Of wacht. U bent toch niet J.?”"], ["DE VROUW", "“Echt waar? Wacht. Dan bent u misschien J.!”"], ["DE VROUW", "“Met een rollator?” Ze lacht. “Wacht eens. U bent toch niet J.?”"]][max(0, i)];
      const y = [HUIS.x, 1.55, HUIS.z - 0.5];
      const boom = [HUIS.x + 2.6, 1.7, HUIS.z + 2.2];
      const f = S.me;
      S.doel = "";
      c7.film(S, [
        [0.1, () => H.say(zeg[0], zeg[1], 3600, "#ffd9ec")],
        [3.8, () => H.say("DE VROUW", "“Het staat in de appelboom: J + M, 1962. Met een hartje eromheen.”", 3800, "#ffd9ec")],
        [7.8, () => ((S.flits = 8), H.say("De appelboom.", "Toen je hem plantte, kwam hij tot je knie.", 4000, "#ffdca0"))],
        [12.2, () => H.say("DE VROUW", "“Hij geeft nog elk jaar appels. Alstublieft.”", 3000, "#ffd9ec")],
        [15.4, () => this.einde(S)],
      ], (dt, T) => {
        if (T > 7.6 && T < 12) {
          f.kijk(...boom, dt, 2);
          f.update(dt, { freeze: true });
        } else this.deurFilm(dt, S, 1, y);
      });
    },
    einde(S) {
      const f = S.me;
      S.cp = 0;
      S.cpP = 0;
      c7.opgepakt(S, {
        L, x: HUIS.x + 0.2, z: HUIS.z + 7.5, t0: 1.4, dicht: 1.8,
        zin: [["“Pa—”", 1.6], ["“Páárdon. Meneer Jansen. Ik dacht al dat ik u hier zou vinden.”", 3.6], ["“Hoe wist jij waar ik woonde?”", 2.4, "JIJ", "#fff"], ["“Dat… staat in uw dossier.” Hij kijkt lang naar het raam linksboven.", 4.0], ["“Kom. Geef die appel maar even, dan duw ik.”", 2.8]],
      });
    },

    // ------------------------------------------------
    idle(t, S, dt) {
      S.me.st.visible = false;
      S.me.rig.position.set(-2 + 12 * sin(t * 0.05), 2.4, 15);
      S.me.rig.rotation.set(-0.05, 0.35 * sin(t * 0.07), 0);
      S.cam.rotation.set(0, 0, 0);
      S.ria.p.pose(dt);
      this.mensen(dt, S, t);
      this.rijden(dt, S);
      S.lods.forEach((l) => l.lod(S.me.rig.position));
      c7.follow(S, S.me.rig.position);
    },
    update(dt, S, t) {
      const f = S.me;
      f.st.visible = true;
      const kei = f.x < 27 || (f.z < -108 && abs(f.x - MOLEN) > 3.4);
      // sitting down on the seat of the frame
      S.zitk = c7.ease(S.zitk, S.zit ? 1 : 0, 4, dt);
      f.o.eye = 1.5 - 0.34 * S.zitk;
      if (S.zit && (S.zit += dt) > 1 && (G.held.up || G.held.down)) S.zit = 0;
      f.update(dt, { freeze: !!S.zit || !!S.praat, slow: kei ? 0.86 : 1, rust: f.v > 0.4 ? -0.19 : 1, adem: S.zit ? 0.12 : 0, tk: 0.8 });
      if (S.zitk > 0.02) (f.st.position.z -= 0.25 * S.zitk), (f.st.rotation.y += PI * 0);
      if (S.adem < 0.35) c7.once(S, "moe", "Je bent moe", "Spatie = even op je rollator zitten", 2600, "#ffb08a");
      c7.follow(S, f.rig.position);
      this.groep(dt, S, t);
      c7.wachters(dt, S, t);
      this.mensen(dt, S, t);
      this.rijden(dt, S);
      S.lods.forEach((l) => l.lod(f.rig.position));
      // memories are warm, and a bit sharper
      S.flits = max(0, S.flits - dt);
      const k = min(1, S.flits) * 0.9;
      S.tint = [1.05 + 0.13 * k, 1.0 + 0.01 * k, 0.92 - 0.24 * k];
      S.sat = 1 - 0.45 * k;
      f.o.waas = 0.33 - 0.2 * k;
      if (S.ended) return;
      if (S.zoek && S.karimT > 0 && f.z < -21 && (S.karimT -= dt) <= 0) {
        S.karim.reset(f.z < -78 ? 0 : 1);
        S.karim.toon(true);
        c7.once(S, "karim", "Voor je: broeder Karim", "Hij komt van de molen. Uit het zicht!", 2800, "#ffb08a");
      }
      if (S.fase === 2) {
        if (S.plek === 1 && f.z < -22 && abs(f.x - MOLEN) < 7.5) {
          S.plek = S.cpP = 2;
          this.weet(S, "bak", "Warm brood.", "Elke zaterdag. Een half wit en een praatje. Links. Ja, links.");
          this.doelen(S);
        }
        if (S.plek === 2 && f.z < -80) {
          S.plek = S.cpP = 3;
          this.weet(S, "brug", "De brug.", "Hier kuste je haar voor het eerst. Het regende. Jullie merkten het niet.");
          this.doelen(S);
        }
        if (S.plek === 3 && f.x > MOLEN + 9 && f.z < -104) {
          S.fase = S.cp = 3;
          this.weet(S, "steeg", "De Appelsteeg.", "Het huis met de groene luiken. Nummer 14.");
          this.doelen(S);
        }
        // the wrong way
        if (f.x > 101 && f.z > -30) c7.once(S, "f1", "Nee. Hier klopt iets niet.", "Je bent de bakker voorbij", 2800, "#c8c0b0");
        if (f.z < -124 && f.x < 95) c7.once(S, "f2", "De molen. Te ver.", "Het was de eerste straat na de brug", 2800, "#c8c0b0");
        if (f.x < 80 && f.z < -104) c7.once(S, "f3", "Dit was de kant van tante Jo.", "De andere kant op. Rechts.", 2800, "#c8c0b0");
      }
      if (S.fase < 2 && f.z > 24) c7.once(S, "f4", "De bus. En Joop.", "Hier wil je juist niet zijn", 2200, "#c8c0b0");
      if (S.fase === 3 && f.x > HUIS.x - 12) c7.once(S, "huis", "Daar.", "De luiken zijn nog groen.", 3400, "#ffdca0");
    },
    film(dt, S, t) {
      S.volk.draw(t);
      S.flits = max(0, S.flits - dt);
      const k = min(1, S.flits) * 0.9;
      S.tint = [1.05 + 0.13 * k, 1.0 + 0.01 * k, 0.92 - 0.24 * k];
      S.sat = 1 - 0.45 * k;
      S.me.o.waas = c7.ease(S.me.o.waas, 0.12, 1, dt);
      S.lods.forEach((l) => l.lod(S.me.rig.position));
    },
    action(S) {
      const f = S.me;
      if (S.zit) {
        if (S.zit > 0.5) S.zit = 0;
        return true;
      }
      if (f.hid || f.act) return false;
      if (f.v < 1.2 || S.adem < 0.6) {
        S.zit = 0.01;
        f.vx = f.vz = 0;
        c7.once(S, "zit", "Hè hè.", "Even zitten. Lopen of spatie = weer opstaan.", 2000, "#a8c8d8");
      }
      return true;
    },
    after(dt, S) {
      S.volk.draw(S.t);
    },
    over(ctx, S) {
      if (S.film) return;
      if (!S.zoek) {
        H.panel(ctx, 12, 52, 126, 28, 0.5);
        H.text(ctx, S.tel > 0 ? "RIA TELT…" : "RIA TELT OVER", 20, 70, 9, S.tel > 0 || S.telT < 8 ? "#ff9a7a" : "#c9c5bd", "left", 700);
        if (!S.tel) H.text(ctx, String(max(0, Math.ceil(S.telT))), 130, 71, 15, S.telT < 12 ? "#ff8a6a" : "#ffe2a0", "right", 800);
        const q = c7.opBeeld(S, S.plu.position.x, 2.75, S.plu.position.z, {});
        if (q.f && S.fase === 0) H.text(ctx, "▼", q.x, q.y, 16, "#ffa040");
      } else if (S.fase < 3 || S.zoek) {
        H.panel(ctx, 12, 52, 126, 24, 0.5);
        H.text(ctx, "ZE ZOEKEN JE", 20, 68, 10, "#ff8a6a", "left", 700);
      }
      if (S.zit) H.hint(ctx, "Even uitblazen…");
    },
    status: () => "",
  }));
})();
