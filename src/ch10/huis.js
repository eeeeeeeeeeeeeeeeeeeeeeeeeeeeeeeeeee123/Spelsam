// Chapter 10, shared: Huize Avondrood itself. The rooms (day and night), the doors, the places to hide,
// and the grounds around it: car park, garden, fence, the road with the village behind it.
(() => {
  const c7 = G.c7;
  const { sin, cos, PI, abs, min, max, hypot } = Math;
  const sm = (a, b, x) => c7.smooth(a, b, x);

  const KAMER = { 12: 0.3, 14: 4.65, 16: 21.65, 11: 0.3, 13: 4.65, 15: 9.0, 17: 13.35 };
  // the doorways: x, z, width, walking through along
  const DEUR = {
    d12: [1.3, 2.47, 1.0], d14: [5.65, 2.47, 1.0], d16: [22.65, 2.47, 1.0], bad: [27.0, 2.47, 1.0],
    d11: [3.5, -0.07, 1.0], d13: [7.85, -0.07, 1.0], d15: [12.2, -0.07, 1.0], d17: [16.55, -0.07, 1.0],
    linnen: [20.4, -0.07, 1.2], personeel: [24.6, -0.07, 1.0], berging: [28.8, -0.07, 1.2],
    zaal1: [10.6, 2.47, 1.8], zaal2: [19.6, 2.47, 1.8], tuin: [15.2, 11.4, 2.2], gang: [30.07, 1.2, 1.9, "x"], dienst: [30.07, -10.9, 1.6, "x"],
    keuken: [24.5, -12.17, 1.8], was: [14.0, -12.17, 1.8], laad: [6.0, -12.17, 1.8], laaduit: [6.0, -18.0, 2.8],
    post: [32.67, -1.5, 1.0, "x"], kantoor: [32.67, -9.4, 1.0, "x"], behandel: [32.67, -11.7, 1.0, "x"], wacht: [32.67, -16.7, 1.0, "x"],
    hal: [31.35, -23.97, 1.9], uit: [31.35, -33.0, 2.4],
  };
  c7.HUIS = { KAMER, DEUR };
  c7.HUISTEX = ["z_lino", "z_behang", "z_stuc", "z_tegel", "z_plafond", "fabric", "wood", "leather", "concrete", "z_baksteen", "gravel"];
  c7.HUISPAK = ["b_huis", "b_buiten", "b_spul", "z_los", "z_wapens", "z_bloed", "b_mens_directeur"];

  // o: { nacht, bounds, binnen: false for only the outside, cols: more boxes }
  c7.avondrood = (S, o = {}) => {
    const T = c7.T;
    S.nacht = !!o.nacht;
    if (o.binnen !== false) {
      c7.house(S, "b_huis", { light: o.nacht ? (o.maan ?? 0.03) : (o.licht ?? 1), light2: o.nacht ? (o.licht ?? 1) : 0, cast: o.cast });
      const b = S.nav.boxes.flatMap((q) => [q.x0, q.z0, q.x1, q.z1, q.h]);
      if (o.bounds) S.nav = new c7.Nav([...b, ...(o.cols || [])], o.bounds);
      S.deur = {};
    } else S.nav = new c7.Nav(o.cols || [], o.bounds);
    if (o.buiten !== false) {
      const g = (S.gevel = new T.Group());
      for (const n of ["gevel", "luifel"]) {
        const m = c7.model("b_buiten", n);
        m.traverse((x) => {
          if (!x.isMesh) return;
          x.castShadow = x.receiveShadow = true;
          if (o.nacht && x.material.name === "raam_nacht") {
            x.material = x.material.clone();
            x.material.emissive = new T.Color(1.0, 0.62, 0.28);
            x.material.emissiveIntensity = 1.5;
            x.material.emissiveMap = null;
          }
        });
        g.add(m);
      }
      S.scene.add(g);
    }
  };
  // a door in one of the openings. o: { open, model, slot (closed for good), ang }
  c7.deur = (S, n, o = {}) => {
    const [x, z, w, ax] = DEUR[n];
    const D = (S.deur[n] = new c7.Door(S, { x, z, w, ax: ax || "z", ang: 1.75, double: w > 1.25, model: w > 1.25 ? "deur_glas" : "deur", speed: 1.6, ...o }));
    D.set(o.open ? 1 : 0);
    return D;
  };
  // ordinary doors: the open rooms ajar, the others shut. open: list of names
  c7.deuren = (S, open, shut) => {
    for (const n of open) c7.deur(S, n, { open: true, ang: n === "d12" || n === "d14" || n === "d16" || n === "bad" || n.startsWith("zaal") ? -1.8 : 1.8 });
    for (const n of shut) c7.deur(S, n);
  };

  // places to hide: every one becomes something to do with the space bar
  c7.schuilplekken = (S, l) => {
    for (const h of l) {
      S.acts.push({
        x: h.ax ?? h.x, z: h.az ?? h.z, px: h.x - sin(h.yaw) * 0.75, pz: h.z - cos(h.yaw) * 0.75, r: h.r || 1.35, diep: 1.4, label: h.label || (h.soort === "kast" ? "IN DE KAST" : h.soort === "bed" ? "ERONDER" : "ACHTER HET GORDIJN"),
        on: () => !S.film && !(h.uit?.()),
        do: () => S.me.verstop({ y: h.soort === "bed" ? 0.42 : 1.42, wijd: h.soort === "bed" ? 1.0 : 0.7, ...h, ...(h.soort === "kast" ? { x: h.x - sin(h.yaw) * 0.42, z: h.z - cos(h.yaw) * 0.42 } : {}) }),
      });
    }
  };
  // the standard ones in the building
  c7.KASTEN = {
    k12: { x: 0.80, z: 6.0, yaw: -PI / 2, soort: "kast" },
    k14: { x: 5.15, z: 6.0, yaw: -PI / 2, soort: "kast" },
    k16: { x: 22.15, z: 6.0, yaw: -PI / 2, soort: "kast" },
    k11: { x: 4.15, z: -3.6, yaw: PI / 2, soort: "kast" },
    k13: { x: 8.5, z: -3.6, yaw: PI / 2, soort: "kast" },
    linnen: { x: 18.6, z: -4.2, yaw: PI, soort: "gordijn", label: "TUSSEN DE LAKENS", wijd: 0.9 },
    gord1: { x: 11.5, z: 11.15, yaw: 0, soort: "gordijn", wijd: 1.0 },
    gord2: { x: 18.9, z: 11.15, yaw: 0, soort: "gordijn", wijd: 1.0 },
    tafel: { x: 15.2, z: 5.0, yaw: 0, soort: "bed", label: "ONDER DE TAFEL", r: 1.7, wijd: 3 },
    lok: { x: 25.5, z: -2.4, yaw: PI / 2, soort: "kast" },
    berg: { x: 27.0, z: -3.6, yaw: -PI * 0.75, soort: "gordijn", label: "ACHTER DE DOZEN IN HET HOK", r: 1.6, wijd: 0.9 },
    postk: { x: 35.75, z: -0.85, yaw: 0, soort: "kast" },
    bureau: { x: 35.6, z: -8.1, yaw: PI / 2, soort: "bed", label: "ONDER HET BUREAU", r: 1.6 },
    behand: { x: 37.2, z: -14.8, yaw: PI / 2, soort: "kast" },
    was: { x: 9.6, z: -13.2, yaw: -PI / 2, soort: "gordijn", label: "TUSSEN DE LAKENS" },
    hal: { x: 25.8, z: -32.3, yaw: -PI * 0.75, soort: "gordijn", label: "ACHTER DE PLANT", wijd: 1.0 },
  };

  // ------------------------------------------------------------------ the grounds
  // y = 0 everywhere near the house. o: { sneeuw, tuin: true, straat: true, hek: true, seed }
  const HEK = (c7.HEK = { x0: -30, x1: 62, z0: -66, z1: 52, poort: 31.35 });
  c7.terrein = (S, o = {}) => {
    const T = c7.T;
    const rnd = c7.rng(o.seed || 81);
    const put = (pack, n, x, y, z, ry = 0, s = 1) => {
      const m = c7.model(pack, n);
      m.position.set(x, y, z);
      m.rotation.y = ry;
      if (s !== 1) m.scale.setScalar(s);
      m.traverse((q) => q.isMesh && (q.castShadow = q.receiveShadow = true));
      S.scene.add(m);
      return m;
    };
    S.put ||= put;
    const wit = o.sneeuw;
    const mat = c7.terrainMat({
      layers: wit
        ? [{ tex: "snow", uv: 0.3, far: 0.12 }, { tex: "asphalt", uv: 0.35, far: 0.15, tint: [0.75, 0.78, 0.85] }, { tex: "gravel", uv: 0.4, far: 0.2 }, { tex: o.ijs ? "ice" : "snow", uv: o.ijs ? 0.18 : 0.6, far: o.ijs ? 0.07 : 0.2 }]
        : [{ tex: "grass", uv: 0.35, far: 0.13, tint: [0.9, 1.0, 0.7] }, { tex: "asphalt", uv: 0.35, far: 0.15 }, { tex: "gravel", uv: 0.5, far: 0.2 }, { tex: "dirt", uv: 0.35, far: 0.15 }],
      sv: 0.2,
    });
    const pad = o.paden || [];
    const lijn = (x, z, [x0, z0, x1, z1, r]) => {
      const l = hypot(x1 - x0, z1 - z0) || 1;
      const k = c7.clamp(((x - x0) * (x1 - x0) + (z - z0) * (z1 - z0)) / (l * l), 0, 1);
      return sm(r + 0.3, r - 0.2, hypot(x - x0 - (x1 - x0) * k, z - z0 - (z1 - z0) * k));
    };
    const w = (x, z, Q) => {
      const park = sm(22.5, 21.5, max(abs(x - 34), 0)) * sm(12.5, 11.8, abs(z + 48.5)) || 0;
      const oprit = sm(3.4, 2.8, abs(x - HEK.poort)) * sm(-76, -74, z) * sm(-34, -36, z);
      const weg = sm(4.4, 3.8, abs(z + 76));
      const stoep = sm(2.2, 1.8, abs(z + 70)) * (wit ? 0.6 : 1);
      Q[1] = min(1, max(park, oprit, weg));
      for (const q of o.wegen || []) Q[1] = max(Q[1], lijn(x, z, q));
      let p = stoep;
      for (const q of pad) p = max(p, lijn(x, z, q));
      Q[3] = o.ijs ? o.ijs(x, z) : 0;
      Q[1] *= 1 - Q[3];
      Q[2] = p * (1 - Q[1]) * (1 - Q[3]);
      Q[0] = 1 - Q[1] - Q[2] - Q[3];
    };
    const wy = o.h || (() => 0);
    const V = o.veld || { x0: -60, z0: -100, x1: 100, z1: 80 };
    c7.ground(S, { ...V, step: 1.25, block: 40, mat, w, h: (x, z) => -0.02 + wy(x, z) });
    c7.ground(S, { x0: -900, z0: -900, x1: 900, z1: 900, step: 30, block: 30, mat, w: (x, z, Q) => ((Q[0] = 1), (Q[1] = Q[2] = Q[3] = 0)), h: (x, z) => (x > V.x0 + 1 && x < V.x1 - 1 && z > V.z0 + 1 && z < V.z1 - 1 ? -6 : -0.12) });
    // fence
    if (o.hek !== false) {
      const it = [];
      const n = 2.5;
      for (let x = HEK.x0; x < HEK.x1 - 0.1; x += n) {
        it.push(c7.mtx(x, 0, HEK.z1, 0, 1));
        if (x + n < HEK.poort - 2.4 || x > HEK.poort + 2.2) it.push(c7.mtx(x, 0, HEK.z0, 0, 1));
      }
      for (let z = HEK.z0; z < HEK.z1 - 0.1; z += n) it.push(c7.mtx(HEK.x0, 0, z, -PI / 2, 1), c7.mtx(HEK.x1, 0, z, -PI / 2, 1));
      S.scene.add(c7.instances(c7.model("b_spul", "hek"), it, { cast: true }));
      put("b_spul", "poortzuilen", HEK.poort, 0, HEK.z0);
      S.poort = [put("b_spul", "poortdeur", HEK.poort - 2.42, 0, HEK.z0), put("b_spul", "poortdeur", HEK.poort + 2.42, 0, HEK.z0, PI)];
      put("b_spul", "bord_avond", HEK.poort + 6, 0, HEK.z0 - 1.5, PI);
    }
    // houses across the road
    if (o.straat !== false && c7.pack("z_stad")) {
      const per = {};
      for (const [n, x, k] of o.rijen || [["rij1", -44, 0], ["rij2", -4, 0], ["rij3", 36, 0], ["rij1", 76, 0]]) (per[n] ||= []).push(c7.mtx(x, 0, -92, k, 1));
      for (const n in per) S.scene.add(c7.instances(c7.model("z_stad", n), per[n]));
      const lt = [];
      for (let x = -48; x < 100; x += 22) lt.push(c7.mtx(x, 0, -71.2, 0, 1));
      S.scene.add(c7.instances(c7.model("z_stad", "lantaarn"), lt));
    }
    // trees: behind the fence and in the garden
    if (c7.pack("flora")) {
      const near = [];
      for (let i = 0; i < 90; i++) {
        const x = -90 + rnd() * 220;
        const z = -66 + rnd() * 190;
        if (x > HEK.x0 - 4 && x < HEK.x1 + 4 && z < HEK.z1 + 4) continue;
        near.push(c7.mtx(x, -0.1, z, rnd() * 6, 0.8 + rnd() * 0.6));
      }
      for (const [x, z, s] of o.bomen || []) near.push(c7.mtx(x, -0.1, z, rnd() * 6, s || 1));
      const k = wit ? "den1" : "loof1";
      const s = c7.scatter({ near: c7.model("flora", k), far: c7.model("flora", wit ? "den_ver" : "loof_ver"), items: near, cell: 50, lod: 80, max: 400 });
      (S.lods ||= []).push(s);
      S.scene.add(s);
    }
    // cars on the car park
    if (c7.pack("cars")) for (const [n, x, z, r] of o.autos || [["auto1", 19, -57, 0], ["auto3", 22.5, -57.2, PI], ["auto2", 43, -57, 0], ["auto1", 50, -57, PI], ["auto3", 47, -41, 0]]) put("cars", n, x, 0, z, r);
    return put;
  };
})();
