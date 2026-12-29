// Chapter 10, level 5 (85 years): away on a tuned mobility scooter, the nurse on a bike and the director in a car behind you.
(() => {
  const c7 = G.c7;
  const H = c7.hud;
  const R = Math.random;
  const { sin, cos, PI, abs, min, max, hypot, atan2 } = Math;
  const sm = c7.smooth;
  const PAAL = 430; // the bollards: no cars from here
  const DORP = 1090;
  const KRUIS = 1225; // where the director turns up again
  const PIEP = 1470; // the battery gives up
  const END = 1560;
  const BITS = [[60, 0], [130, 0], [110, -32], [110, 22], [90, 8], [60, 0], [120, 30], [110, -36], [110, 24], [110, -28], [100, 10], [140, 0], [90, -14], [260, 0], [120, 0]];
  const zone = (s) => (s < PAAL ? 0 : s < DORP ? 1 : 2);
  const mix = (s, a) => c7.lerp(c7.lerp(a[0], a[1], sm(PAAL - 8, PAAL + 8, s)), a[2], sm(DORP - 14, DORP + 14, s));
  const HW = (s) => mix(s, [3.3, 1.75, 3.5]);
  const RAND = (s) => mix(s, [5.6, 2.5, 6.6]); // as far as you can go
  const NAAM = { ria: "ZUSTER RIA", dir: "DE DIRECTEUR" };

  const L = (G.c10level5 = c7.level({
    title: "Level 5: De opgevoerde scootmobiel (85 jaar)",
    intro: `Na de bus krijgt niemand meer een buskaart. Maar Henk is vroeger monteur geweest, en hij heeft drie weken aan de <b>scootmobiel van meneer Mulder</b> gesleuteld. Hij mag 15. Hij doet er <b>36</b>.<br>
      <b>↑</b> gas · <b>↓</b> rem en achteruit · <b>← →</b> sturen · <b>spatie</b> (vasthouden) = <b>turbo</b>, maar dat vreet de accu leeg.<br>
      Blijf de directeur in haar auto voor tot de <b>paaltjes</b>, en schud daarna zuster Ria op de fiets af. Pak onderweg de <b>reserve-accu's</b> die Henk heeft neergezet.`,
    next: "c10level6",
    needs: { tex: ["asphalt", "concrete", "grass", "dirt", "wood", "water", "leather", "fabric", "bark", "z_stuc", "z_baksteen", "z_golf", "r_kassei", "gravel"], packs: ["b_spul", "b_mens_g", "b_mens_directeur", "b_mens_broeder", "z_stad", "r_holland", "r_mens_c", "flora", "cars", "z_bloed", "z_wapens", "z_los", "b_buiten"], sky: "z_lente" },
    fov: 70,
    near: 0.05,
    far: 1500,

    build(S) {
      const T = c7.T;
      c7.light(S, { sky: "z_lente", horizon: true, haze: 5, rot: 1.2, density: 0.0011, sunI: 3.2, envI: 0.95, expo: 1.0, shadowSize: 40, ground: [0.17, 0.2, 0.12] });
      S.tint = [1.03, 1.0, 0.95];
      const path = (S.path = c7.route(BITS, { hill: (s) => 1.5 * sm(752, 778, s) * (1 - sm(794, 820, s)) }));
      const rnd = c7.rng(85);
      const q = {};
      const at = (s, d, dy = 0, ry = 0, sc = 1) => {
        path.at(s, d, q);
        return c7.mtx(q.x, q.y + dy, q.z, q.yaw + ry, sc);
      };
      const put = (S.zet = (pack, name, s, d, ry = 0, dy = 0, sc = 1) => {
        const m = c7.model(pack, name);
        path.at(s, d, q);
        m.position.set(q.x, q.y + dy, q.z);
        m.rotation.y = q.yaw + ry;
        m.scale.setScalar(sc);
        m.traverse((o) => o.isMesh && (o.castShadow = o.receiveShadow = true));
        S.scene.add(m);
        return m;
      });
      // the land: road, pavement or verge, a ditch on the left in the polder
      const mat = c7.terrainMat({ layers: [{ tex: "grass", uv: 0.35, far: 0.13, tint: [0.9, 1.0, 0.7] }, { tex: "asphalt", uv: 0.4, far: 0.17 }, { tex: "concrete", uv: 0.42, far: 0.2, tint: [1.0, 0.98, 0.95] }, { tex: "r_kassei", uv: 0.5, far: 0.23, tint: [1.1, 1.0, 0.92] }], sv: 0.2 });
      const Gr = [1, 0, 0, 0], As = [0, 1, 0, 0], St = [0, 0, 1, 0], Ka = [0, 0, 0, 1];
      const strook = (s0, s1, weg, naast) =>
        c7.ribbon(S, path, {
          mat, s0, s1, block: 120, step: 4,
          cols: [
            { d: -90, y: -0.1, w: Gr }, { d: (s) => (naast ? -13.5 : -16), y: naast ? 0.12 : -0.04, w: Gr },
            ...(naast ? [] : [{ d: -14.6, y: -1.3, w: Gr }, { d: -6.0, y: -1.3, w: Gr }, { d: -4.4, y: -0.05, w: Gr }]),
            { d: (s) => -HW(s) - (naast ? 3.6 : 0.5), y: naast ? 0.12 : 0.0, w: naast ? St : Gr }, { d: (s) => -HW(s) - 0.02, y: naast ? 0.12 : 0.02, w: naast ? St : Gr }, { d: (s) => -HW(s), y: naast ? 0 : 0.02, w: naast ? St : Gr }, { d: (s) => -HW(s) + 0.02, y: 0.02, w: weg },
            { d: 0, y: 0.05, w: weg },
            { d: (s) => HW(s) - 0.02, y: 0.02, w: weg }, { d: (s) => HW(s), y: naast ? 0 : 0.02, w: naast ? St : Gr }, { d: (s) => HW(s) + 0.02, y: naast ? 0.12 : 0.02, w: naast ? St : Gr }, { d: (s) => HW(s) + (naast ? 3.6 : 0.5), y: naast ? 0.12 : 0, w: naast ? St : Gr },
            { d: 13.5, y: naast ? 0.12 : 0, w: Gr }, { d: 90, y: -0.1, w: Gr },
          ],
        });
      strook(0, PAAL + 6, As, true);
      strook(PAAL + 6, DORP - 6, As, false);
      strook(DORP - 6, path.len, Ka, true);
      const gras = c7.mat({ tex: "grass", uvs: 1, color: 0x9aa878 });
      gras.map.repeat.set(260, 260);
      gras.normalMap.repeat.set(260, 260);
      const vl = new T.Mesh(S.track(new T.PlaneGeometry(5000, 5000)), gras);
      vl.rotation.x = -PI / 2;
      vl.position.set(0, -1.7, -700);
      vl.receiveShadow = true;
      S.scene.add(vl);
      const wt = (S.wt = S.track(c7.tex("water").n.clone()));
      wt.repeat.set(1, 1);
      wt.needsUpdate = true;
      const wm = new T.MeshStandardMaterial({ color: 0x2f3a30, roughness: 0.1, normalMap: wt, normalScale: new T.Vector2(0.3, 0.3) });
      c7.ribbon(S, path, { mat: wm, s0: PAAL + 10, s1: DORP - 10, step: 4, uvd: 0.2, uvs: 0.2, cols: [{ d: -15.4, y: -0.62 }, { d: -5.2, y: -0.62 }] });
      const wit = c7.paintMat([0.55, 0.55, 0.53], 0.6);
      c7.line(S, path, 0, 0.1, wit, { s0: 6, s1: PAAL - 20, y: 0.058, step: 4, dash: [4, 8] });
      c7.line(S, path, 0, 0.08, wit, { s0: PAAL + 20, s1: DORP - 20, y: 0.058, step: 4, dash: [4, 8] });
      for (const s of [150, 330, 1200, 1420]) for (let d = -HW(s) + 0.4; d < HW(s) - 0.2; d += 1.0) c7.line(S, path, d, 0.5, wit, { s0: s, s1: s + 3.2, y: 0.063 });

      // houses
      S.lods = [];
      const per = {};
      const huis = (n, s, sd, off) => (per[n] ||= []).push(at(s, sd * off, 0.05, -sd * PI / 2));
      for (let s = 24, i = 0; s < PAAL - 26; s += 39.5, i++) for (const sd of [-1, 1]) huis(["rij1", "rij2", "rij3"][(i + (sd > 0 ? 1 : 0)) % 3], s, sd, 13.4);
      for (let s = DORP + 26, i = 0; s < END + 60; s += 40, i++)
        for (const sd of [-1, 1]) {
          if (sd < 0 && abs(s - 1496) < 34) continue; // the church square
          if (abs(s - KRUIS) < 22) continue;
          huis(i % 2 === (sd > 0 ? 0 : 1) ? "rij2" : ["pand1", "winkels", "pand2"][i % 3], s, sd, i % 2 === (sd > 0 ? 0 : 1) ? 13.0 : 16.8);
        }
      huis("stadhuis", END + 78, 1, 6);
      for (const n in per) {
        const g = c7.instances(c7.model("z_stad", n), per[n], { cast: true });
        S.scene.add(g);
      }
      put("z_stad", "kerk", 1500, -30, PI / 2);
      put("z_stad", "fontein", 1482, -12.6, 0, 0.1, 0.8);
      put("r_holland", "molen", 880, 46, 0.6);
      const wk = (S.wieken = c7.model("r_holland", "wieken"));
      path.at(880, 46, q);
      const mo = [q.x, q.z, q.yaw + 0.6];
      wk.position.set(mo[0] - sin(mo[2]) * -6.2, 14.2, mo[1] - cos(mo[2]) * -6.2);
      wk.rotation.order = "YXZ";
      wk.rotation.y = mo[2];
      S.scene.add(wk);
      put("z_stad", "brug", 786, 0, 0, -0.06);

      // street things
      const F = { lantaarn: [], loof: [], struik: [], bloem: [], gras: [] };
      const cars = { auto1: [], auto2: [], auto3: [] };
      S.obst = [];
      for (let s = 14; s < path.len - 10; s += 4) {
        const z = zone(s);
        for (const sd of [-1, 1]) {
          if (z !== 1 && s % 28 === (sd > 0 ? 2 : 14)) F.lantaarn.push(at(s, sd * (HW(s) + 0.9), 0.1, (-sd * PI) / 2));
          if (z === 0 && s % 40 === 14 && sd > 0) F.loof.push(at(s, HW(s) + 3.0, 0, rnd() * 6, 0.55 + rnd() * 0.15));
          if (z === 1 && rnd() < 0.16 && sd > 0) F.loof.push(at(s, 8 + rnd() * 50, -0.1, rnd() * 6, 0.7 + rnd() * 0.6));
          if (z === 1 && rnd() < 0.2 && sd < 0) F.loof.push(at(s, -24 - rnd() * 50, -0.1, rnd() * 6, 0.7 + rnd() * 0.6));
          if (z === 1 && rnd() < 0.6) F.struik.push(at(s + rnd() * 3, sd > 0 ? 5 + rnd() * 30 : -17 - rnd() * 8, 0, rnd() * 6, 0.5 + rnd() * 0.5));
        }
        if (z === 1) for (let i = 0; i < 9; i++) (rnd() < 0.12 ? F.bloem : F.gras).push(at(s + rnd() * 4, rnd() < 0.5 ? 2.5 + rnd() * 6 : -2.4 - rnd() * 1.9, 0, rnd() * 6, 0.7 + rnd() * 0.6));
      }
      const sc = (pack, n, far, items, lod, mx, cast = true) => items.length && S.lods.push(c7.scatter({ near: c7.model(pack, n), far: far ? c7.model(pack, far) : undefined, items, cell: 50, lod, max: mx, cast }));
      sc("z_stad", "lantaarn", null, F.lantaarn, 200, 200);
      sc("flora", "loof1", "loof_ver", F.loof, 60, 500);
      sc("flora", "struik", null, F.struik, 90, 90, false);
      sc("flora", "gras1", null, F.gras, 32, 32, false);
      sc("flora", "bloem1", null, F.bloem, 40, 40, false);
      S.lods.forEach((l) => S.scene.add(l));
      // things in your way: [s, d, pack, name, turn, half width, half length, words]
      const W = [
        [92, -2.6, "cars", "auto1", 0, 0.95, 2.1, "Tegen een geparkeerde auto"], [118, 1.0, "r_holland", "kliko", 0.4, 0.4, 0.45, "Tegen een kliko"], [122, 1.9, "r_holland", "kliko", -0.3, 0.4, 0.45, "Tegen een kliko"],
        [168, 2.6, "cars", "auto3", PI, 0.95, 2.1, "Tegen een geparkeerde auto"], [196, -0.9, "r_holland", "kliko", 1.2, 0.4, 0.45, "Tegen een kliko"], [238, -2.4, "r_holland", "busje", 0, 1.0, 2.7, "Tegen een bestelbusje"], [262, 1.6, "r_holland", "stapel", 0.2, 1.8, 0.7, "Tegen een stapel planken"],
        [300, -1.4, "r_holland", "kliko", 0.4, 0.4, 0.45, "Tegen een kliko"], [306, 0.6, "r_holland", "kliko", 0.9, 0.4, 0.45, "Tegen een kliko"], [352, 2.5, "cars", "auto2", 0, 0.95, 2.1, "Tegen een geparkeerde auto"], [380, -2.5, "cars", "auto3", 0, 0.95, 2.1, "Tegen een geparkeerde auto"],
        [610, 1.3, "r_holland", "stapel", PI / 2, 0.7, 1.8, "Tegen een stapel planken"], [700, -1.4, "b_spul", "fiets", 0.2, 0.35, 0.9, "Tegen een fiets"],
        [1130, 2.5, "b_spul", "kraam_kaas", -PI / 2, 1.1, 1.8, "Tegen de kaaskraam"], [1150, -2.6, "b_spul", "kraam_bloem", PI / 2, 1.1, 1.8, "Tegen de bloemenkraam"], [1176, 2.2, "b_spul", "kraam_vis", -PI / 2, 1.1, 1.8, "Tegen de viskraam"],
        [1290, -2.5, "b_spul", "kraam_kleding", PI / 2, 1.1, 1.8, "Tegen de kledingkraam"], [1316, 2.6, "b_spul", "kraam_bloem", -PI / 2, 1.1, 1.8, "Tegen de bloemenkraam"], [1384, 0.4, "r_holland", "kliko", 0.3, 0.4, 0.45, "Tegen een kliko"],
      ];
      for (const [s, d, p, n, r, w, l, why] of W) put(p, n, s, d, r, 0.04), S.obst.push({ s, d, w, l, why });
      // bollards: exactly one scooter wide
      const pm = c7.paintMat([0.62, 0.05, 0.03], 0.5);
      const pg = S.track(new T.CylinderGeometry(0.07, 0.08, 0.95, 14));
      for (const d of [-2.75, -1.05, 1.05, 2.75]) {
        const b = new T.Mesh(pg, pm);
        path.at(PAAL, d, q);
        b.position.set(q.x, q.y + 0.47, q.z);
        b.castShadow = true;
        S.scene.add(b);
        S.obst.push({ s: PAAL, d, w: 0.09, l: 0.09, why: "Tegen een paaltje" });
      }
      // spare batteries, put there by Henk
      const am = new T.MeshStandardMaterial({ color: 0x2a3a2c, roughness: 0.5 });
      const gm = new T.MeshStandardMaterial({ color: 0x3aa34a, emissive: 0x2a9a3a, emissiveIntensity: 0.9, roughness: 0.5 });
      S.accus = [[404, 1.6], [655, -0.9], [968, 0.9], [1262, 1.5]].map(([s, d]) => {
        const g = new T.Group();
        const a = new T.Mesh(S.track(new T.BoxGeometry(0.46, 0.34, 0.26)), am);
        const b = new T.Mesh(S.track(new T.BoxGeometry(0.47, 0.09, 0.27)), gm);
        a.position.y = 0.17;
        b.position.y = 0.24;
        a.castShadow = true;
        g.add(a, b);
        path.at(s, d, q);
        g.position.set(q.x, q.y + 0.05, q.z);
        g.rotation.y = q.yaw + 0.3;
        S.scene.add(g);
        return { s, d, g, on: true };
      });

      // people: on the pavement, on bikes, and sheep on the cycle path
      const f = (S.volk = new c7.Folk(S, ["verkoper", "jongen", "meisje", "winterv", "oma1", "opa1", "zusterw"], 26));
      S.loop = [];
      for (let i = 0; i < 34; i++) S.loop.push(Object.assign(f.add({ n: ["verkoper", "winterv", "oma1", "opa1", "winterv", "verkoper"][i % 6], pose: "loop" }), { side: i % 2 ? 1 : -1, k: R(), dir: R() < 0.5 ? 1 : -1, vv: 0.8 + R() * 0.6 }));
      const fiets = () => {
        const g = c7.model("b_spul", "fiets");
        g.traverse((o) => o.isMesh && (o.castShadow = true));
        S.scene.add(g);
        return g;
      };
      S.fietsers = [[560, 0.9, -1], [735, -0.9, 1], [840, 0.9, -1], [905, 0.85, -1], [1040, -0.8, 1], [1350, 1.6, -1]].map(([s, d, dir], i) => ({ s0: s, d, dir, g: fiets(), p: f.add({ n: ["winterv", "verkoper", "opa1"][i % 3], pose: "zit" }), v: dir > 0 ? 3.4 : 4.2 }));
      S.schapen = Array.from({ length: 9 }, (_, i) => ({ m: put("r_holland", "schaap", 0, 0), i, ph: R() * 6 }));
      S.riaF = fiets();
      S.ria = f.add({ n: "zusterw", pose: "zit" });
      S.karim = new c7.Person(S, "mens_broeder", { state: "mens" });
      S.karim.armL = S.karim.armR = 1.35;
      // the director's car
      S.auto = put("cars", "auto2", 0, 0);
      S.verkeer = [[1, 7.5, 60], [-1, 8, 150], [-1, 8, 290]].map(([dir, v, s], i) => Object.assign(new c7.Traffic(S, path, ["auto1", "auto3", "auto1"][i], { dir, v }), { s0: s }));

      S.dust = new c7.Particles(S, { max: 120, img: c7.pack("z_bloed").img.spat, grid: 4, near: 0.4 });
      S.acts = [];
      S.me = new c7.Opa(S, { eye: 1.36, floor: (x, z) => 0.05, waas: 0.12, speed: 1.5 });
      S.bike = new c7.Kar(S, { pack: "b_spul", name: "scoot", eye: [0, 1.36, 0.16], look: -0.14, wmax: 0.62 });
      S.r = new c7.RoadRider(S.bike, path, 24, 1.2);
      // a mirror on the left handlebar
      const sp = new T.Group();
      const zw = new T.MeshStandardMaterial({ color: 0x15171a, roughness: 0.45 });
      const kap = new T.Mesh(S.track(new T.SphereGeometry(0.5, 24, 16)), zw);
      kap.scale.set(0.245, 0.155, 0.05);
      kap.position.z = -0.018;
      const st = new T.Mesh(S.track(new T.CylinderGeometry(0.006, 0.007, 0.26, 10)), zw);
      st.position.set(0.055, -0.155, -0.02);
      st.rotation.z = 0.42;
      const gg = S.track(new T.CircleGeometry(0.5, 40));
      const uv = gg.attributes.uv;
      for (let i = 0; i < uv.count; i++) uv.setX(i, 1 - uv.getX(i));
      const gl = new T.Mesh(gg, zw);
      gl.scale.set(0.225, 0.136, 1);
      gl.position.z = 0.0085;
      sp.add(kap, st, gl);
      sp.position.set(-0.40, 1.19, -0.60);
      sp.rotation.set(-0.12, 0.42, 0, "YXZ");
      sp.traverse((o) => (o.frustumCulled = false));
      S.bike.sus.add(sp);
      c7.mirror(S, gl, S.bike.rig, { w: 400, h: 240, fov: 21, at: [-0.2, 1.3, 0.9], tilt: -0.05, hide: [S.bike.sus], dim: 0.95 });
      this.reset(S);
    },

    reset(S) {
      const cp = S.cp || 46;
      Object.assign(S, { hp: 100, accu: S.cpA || 100, safe: 0, blowT: 0, calm: 9, stopT: 0, slide: null, film: null, dicht: 0, veilig: false, vast: 0, vastT: 0, wig: 0, ls: 0, turbo: 0, uit: 0, auto2: 0, why: "", ended: null, weg: 0, toet: 0 });
      c7.post.u.fade.value = 0;
      Object.assign(S.r, { s: cp, d: 1.2, psi: 0 });
      Object.assign(S.bike, { v: 0, steer: 0, yawRate: 0, look: 0, w: 0 });
      S.bike.head.add(S.cam);
      S.cam.position.set(0, 0, 0);
      S.cam.rotation.set(0, 0, 0);
      if (S.dir) S.dir.root.visible = false;
      S.auto.visible = true;
      Object.assign(S, { as: cp < PAAL ? cp - 40 : -99, ad: 1.2, av: 0, rs: cp > PAAL - 60 ? cp - 32 : -999, rd: 0.4, rv: 0, moe: 0 });
      S.accus.forEach((a) => ((a.on = a.s > cp + 5), (a.g.visible = a.on)));
      S.fietsers.forEach((b) => ((b.s = b.s0 + (b.dir < 0 ? 40 : 0)), (b.on = b.s0 > cp - 20)));
      S.verkeer.forEach((c, i) => ((c.s = cp + c.s0), (c.wait = 0), (c.now_ = c.v), (c.g.visible = cp < PAAL)));
      S.loop.forEach((p) => this.plek(S, p, R() * 130 - 10));
      S.schapen.forEach((q, i) => ((q.s = 512 + (i % 3) * 1.5 + R()), (q.d = 6 + i * 1.5), (q.v = 0)));
      S.kd = -1.2;
      S.kp = 0;
    },
    begin(S) {
      if (S.r.s < 60) H.say("HENK", "“Hou je pet vast. En kijk uit met de turbo!”", 3200, "#a8d8ff");
      else H.say("Verder!", "", 1200, "#a8d8ff");
    },
    plek(S, p, ds) {
      p.s = c7.clamp(S.r.s + ds, 6, S.path.len - 6);
      if (zone(p.s) === 1) p.s = R() < 0.5 ? c7.clamp(PAAL - 10 - R() * 80, 6, PAAL) : DORP + 10 + R() * 90;
      p.k = R();
    },
    lane: (s, dir) => dir * 1.7,

    // ------------------------------------------------ who else is on the road
    straat(dt, S, t) {
      const r = S.r;
      const q = (S.wq ||= {});
      for (const p of S.loop) {
        if ((p.s < r.s - 14 || p.s > r.s + 150) && R() < 0.2) this.plek(S, p, p.s < r.s ? 60 + R() * 80 : R() * 110);
        p.on = zone(p.s) !== 1 && p.s > r.s - 12 && p.s < r.s + 120;
        p.s += p.vv * p.dir * dt;
        p.ph += p.vv * 4.7 * dt;
        const bang = abs(p.s - r.s) < 7 && Math.sign(r.d) === p.side && abs(r.d) > HW(r.s) - 0.6;
        p.b = c7.ease(p.b || 0, bang ? 1 : 0, 5, dt);
        S.path.at(p.s, p.side * c7.lerp(HW(p.s) + 1.6, HW(p.s) + 3.4, max(p.k, p.b)), q);
        p.x = q.x;
        p.y = q.y + 0.12;
        p.z = q.z;
        p.yaw = q.yaw + (p.dir > 0 ? 0 : PI);
      }
      for (const b of S.fietsers) {
        const near = b.s < r.s + 110 && b.s > r.s - 20;
        b.g.visible = b.p.on = b.on && near;
        if (!b.on || !near) continue;
        b.s += b.v * b.dir * dt;
        this.fiets(S, b.g, b.p, b.s, b.d, b.dir, t);
      }
      // the flock crosses when you come near
      if (r.s > 440) S.ls += dt;
      for (const m of S.schapen) {
        const on = r.s > 380 && r.s < 640;
        m.m.visible = on;
        if (!on) continue;
        const doel = r.s > 505 - 62 ? -3.4 - (m.i % 4) * 0.3 : 6 + m.i * 1.5;
        const dicht = abs(r.s - m.s) < 4 && abs(r.d - m.d) < 1.6;
        const v = c7.clamp(doel - m.d, -1, 1) * (dicht ? 2.6 : 0.95);
        m.v = c7.ease(m.v, v, 4, dt);
        m.d += m.v * dt;
        if (dicht) m.s += Math.sign(m.s - r.s || 1) * dt * 1.6;
        m.ph += abs(m.v) * 7 * dt;
        S.path.at(m.s, m.d, q);
        m.m.position.set(q.x, q.y + 0.03 + abs(sin(m.ph)) * 0.045, q.z);
        m.m.rotation.set(sin(m.ph) * 0.05, q.yaw + (abs(m.v) > 0.1 ? (m.v < 0 ? PI / 2 : -PI / 2) : 0.6 + m.i), 0, "YXZ");
      }
      S.wieken.rotation.z = t * 0.55;
      S.wt.offset.set(t * 0.01, t * 0.02);
    },
    fiets(S, g, p, s, d, dir, t) {
      const q = S.path.at(s, d, (S.fq ||= {}));
      const yaw = q.yaw + (dir > 0 ? 0 : PI);
      const w = sin(t * 3 + s) * 0.02;
      g.position.set(q.x, q.y + 0.04, q.z);
      g.rotation.set(0, yaw, w, "YXZ");
      Object.assign(p, { x: q.x + sin(yaw) * 0.22, y: q.y + 0.08, z: q.z + cos(yaw) * 0.22, yaw, lean: -0.12, roll: w, arm: 1.05, armL: 1.05 });
    },
    verkeerd(dt, S) {
      const r = S.r;
      for (const c of S.verkeer) {
        c.g.visible = c.s > 8 && c.s < PAAL - 14 && r.s < PAAL + 40;
        let v = c.v;
        const gap = (r.s - c.s) * c.dir;
        if (gap > 0 && gap < 10 && abs(r.d - this.lane(c.s, c.dir)) < 1.6) v = 0;
        if (c.dir > 0 && c.s > PAAL - 40) v = 0;
        c.now_ = c7.ease(c.now_ ?? v, v, 2.5, dt);
        c.s += c.now_ * c.dir * dt;
        if (c.dir < 0 && c.s < r.s - 30) c.s = r.s + 150 + R() * 80;
        if (c.dir > 0 && c.s < r.s - 25) c.s = r.s + 120 + R() * 60;
        if (c.dir > 0 && c.s > PAAL - 16) c.s = r.s + 90;
        if (c.g.visible) c.place((s) => this.lane(s, c.dir) + (this.dicht(S, s) || 0));
      }
    },
    dicht: () => 0,
    block(S, s, d) {
      for (const o of S.obst) if (abs(s - o.s) < o.l + 0.62 && abs(d - o.d) < o.w + 0.33) return { ...o, v: 0 };
      for (const c of S.verkeer) if (c.g.visible && c.hit(s, d, 1.5, 0.66)) return { car: c, s: (c.front + c.back) / 2, d: c.now, l: c.len / 2, w: c.w / 2, v: c.now_ * c.dir, why: c.dir > 0 ? "Achterop een auto gereden" : "Tegen een tegenligger" };
      for (const b of S.fietsers) if (b.on && b.g.visible && abs(s - b.s) < 1.3 && abs(d - b.d) < 0.62) return { bf: b, s: b.s, d: b.d, l: 0.9, w: 0.3, v: b.v * b.dir, why: "Tegen een fietser" };
      if (s > 480 && s < 540) for (const m of S.schapen) if (abs(s - m.s) < 1.1 && abs(d - m.d) < 0.62) return { zacht: 1, s: m.s, d: m.d, l: 0.6, w: 0.3, v: 0, why: "Tegen een schaap" };
      if (S.kp > 0 && S.kp < 2 && abs(s - S.ks) < 0.9 && abs(d - S.kd) < 0.75) return { karim: 1, s: S.ks, d: S.kd, l: 0.4, w: 0.4, v: 0, why: "Karim houdt je tegen" };
      if (S.auto2 && abs(s - KRUIS) < 1.6 && abs(d - S.adx) < 2.6) return { s: KRUIS, d: S.adx, l: 1, w: 2.3, v: 0, why: "Tegen de auto van de directeur" };
      return null;
    },
    rijden(dt, S) {
      const r = S.r;
      const b = S.bike;
      const inp = c7.ride();
      if (S.stopT > 0) (S.stopT -= dt), (inp.gas = 0);
      const turbo = G.held.action && inp.gas && S.accu > 3 && !S.vast;
      S.turbo = c7.ease(S.turbo, turbo ? 1 : 0, 4, dt);
      const laag = S.uit > 0;
      if (!laag) S.accu -= dt * (abs(b.v) > 0.5 ? 0.34 + 2.5 * (turbo ? 1 : 0) : 0.05);
      const od = r.d;
      let vm = 9.9 + 3.4 * S.turbo;
      if (S.vast) vm = 5.2;
      if (S.accu <= 0) (S.accu = 0), (vm = 2.0);
      if (laag) vm = max(0, 8 * (1 - S.uit / 6.5));
      const g = zone(r.s) === 1 && abs(r.d) > HW(r.s) + 0.1;
      if (g) vm *= 0.62;
      r.step(dt, inp, { vmax: vm, acc: turbo ? 4.6 : 3.3, stop: 8, back: 1.6, base: 1.15, lock: 0.5, lat: 5.2, quick: 5, assist: 1, settle: 1.4, maxPsi: 0.42, slope: (S.path.at(r.s + 2, 0, (S.sq ||= {})).y - S.path.at(r.s - 2, 0, (S.sr ||= {})).y) / 4 });
      r.s = max(6, r.s);
      const lim = RAND(r.s);
      if (abs(r.d) > HW(r.s) && abs(od) <= HW(r.s) && zone(r.s) !== 1) b.bump = 1.4;
      if (abs(r.d) > lim) {
        r.d = Math.sign(r.d) * lim;
        r.psi *= -0.2;
        b.v *= 1 - dt * 1.4;
        if (zone(r.s) === 1 && r.d < 0) c7.once(S, "sloot", "Pas op: de sloot!", "", 1400, "#ffb08a");
      }
      const o = S.slide || S.safe > 0 ? null : this.block(S, r.s, r.d);
      if (o) {
        if (o.karim) {
          S.kp = 3;
          b.v = 0;
          S.stopT = 1.6;
          S.rs = max(S.rs, r.s - 16);
          S.shake = 0.6;
          H.say("BROEDER KARIM", "“Ho ho, meneer Jansen!” Je rukt je los.", 2200, "#ffb08a");
        } else {
          const side = abs(od - o.d) > o.w + 0.31 && !o.zacht;
          if (side) {
            r.d = od + Math.sign(od - o.d) * 0.06;
            r.psi = Math.sign(od - o.d) * 0.08;
            b.v *= 1 - dt * 2.5;
            S.shake = max(S.shake, 0.35);
          } else {
            const hit = max(0, b.v - (o.v || 0));
            if (o.zacht) {
              if (hit > 2) H.say("BÈÈÈH!", "Schapen gaan voor niemand opzij", 1300, "#fff"), (S.stopT = 0.5);
              b.v = min(b.v, 0.5);
              S.safe = 1.2;
            } else {
              if (hit > 2.5) c7.ouch(S, 7 + hit * 1.5, o.why, "BOEM!");
              S.shake = 1.4;
              b.bump = 1.5;
              b.v = max(0, min(b.v, o.v > 0 ? o.v * 0.5 : 0));
              S.stopT = 0.4;
              S.safe = 1.3;
              if (o.bf) o.bf.dir > 0 ? (o.bf.s += 2) : (o.bf.on = o.bf.g.visible = o.bf.p.on = false);
            }
            const Q0 = o.d - o.w - 0.85, Q1 = o.d + o.w + 0.85, h = lim - 0.2;
            S.slide = { d: Q1 > h ? Q0 : Q0 < -h ? Q1 : abs(r.d - Q0) < abs(r.d - Q1) ? Q0 : Q1, t: 0.6 };
            r.psi = 0;
            if (o.car && o.car.dir < 0) o.car.s = r.s - 6;
          }
        }
      }
      if (S.slide) {
        S.slide.t -= dt;
        r.d = c7.ease(r.d, S.slide.d, 6, dt);
        if (S.slide.t <= 0) S.slide = null;
      }
      for (const a of S.accus)
        if (a.on && abs(r.s - a.s) < 1.1 && abs(r.d - a.d) < 1.0) {
          a.on = a.g.visible = false;
          S.accu = min(100, S.accu + 30);
          H.say("Reserve-accu!", c7.pickOne(["“Met liefs, Henk” staat erop.", "+30%"]), 1700, "#9fe8a8");
        }
    },

    // ------------------------------------------------ the ones behind you
    achter(dt, S, t) {
      const r = S.r;
      const v = S.bike.v;
      // the car: until the bollards, and again in the village
      if (r.s < PAAL + 30 && S.as > -50) {
        const gap = r.s - S.as;
        const vol = S.r.s < PAAL && S.r.s > 75;
        let w = vol ? (gap > 55 ? 13 : gap > 26 ? 10.4 : 9.7) : 0;
        if (S.as > PAAL - 6.5) w = 0;
        S.av = c7.ease(S.av, w, 1.4, dt);
        S.as = min(S.as + S.av * dt, PAAL - 4);
        S.ad = c7.ease(S.ad, c7.clamp(r.d * 0.6, -1.4, 1.4), 1, dt);
        if (vol && gap < 24 && (S.toet -= dt) < 0) (S.toet = 5), H.say("TOET TOET!", "“Meneer Jansen! Aan de kant!”", 1500, "#ff9a7a");
        if (gap < 4.6 && r.s < PAAL - 2 && !S.ended) return this.mis(S, "De directeur heeft je klemgereden. Ze heeft niet eens haar richting aangegeven.");
        if (S.as > PAAL - 7 && r.s > PAAL + 3) c7.once(S, "paal", "PAALTJES!", "“Verdorie! Ria! Pak de fiets!”", 2800, "#9fe8a8");
        const p = S.path.at(S.as, S.ad, (S.aq ||= {}));
        S.auto.position.set(p.x, p.y + 0.02, p.z);
        S.auto.rotation.set(0, p.yaw, 0);
      }
      // the nurse on the bike: sprints, and then she is out of breath
      if (r.s > PAAL + 12 && S.rs < -500) (S.rs = r.s - 34), (S.rv = 6);
      if (S.rs > -500 && !S.uit) {
        const gap = r.s - S.rs;
        S.moe = (S.moe + dt) % 15;
        const fel = S.moe < 8.5;
        let w = fel ? 11.0 : 8.3;
        if (gap > 42) w = 13;
        if (S.vast) w = v;
        S.rv = c7.ease(S.rv, w, 1.6, dt);
        S.rs += S.rv * dt;
        S.rd = c7.ease(S.rd, c7.clamp(r.d + 0.5, -HW(r.s), HW(r.s)), 1.1, dt);
        if (fel && gap < 16 && S.moe < 1) c7.once(S, "ria", "ZUSTER RIA", "“Ik fiets élke dag tegen de wind in, meneer!”", 2600, "#ff9a7a");
        if (!S.vast && gap < 2.0 && S.weg <= 0) {
          S.vast = 1;
          S.vastT = 0;
          S.wig = 0;
          S.ld = 0;
          S.shake = 0.5;
          H.say("ZE HEEFT JE MANDJE VAST!", "Slinger: ← → ← → om haar af te schudden", 2600, "#ff9a7a");
        }
        S.weg -= dt;
        if (S.vast) {
          S.rs = r.s - 1.75;
          S.rd = c7.ease(S.rd, r.d + 0.55, 6, dt);
          S.vastT += dt;
          const d = (G.held.right ? 1 : 0) - (G.held.left ? 1 : 0);
          if (d && d !== S.ld) (S.ld = d), S.wig++;
          if (S.wig >= 5) {
            S.vast = 0;
            S.weg = 4;
            S.moe = 8.6;
            S.rv = 3.5;
            S.rs -= 1.5;
            H.say("LOS!", "Gas!", 1200, "#9fe8a8");
          } else if (S.vastT > 6 && !S.ended) return this.mis(S, "Ria heeft je tot stilstand getrokken. Ze is sterker dan ze eruitziet.");
        }
        this.fiets(S, S.riaF, S.ria, S.rs, S.rd, 1, t);
      }
      S.riaF.visible = S.ria.on = S.rs > -500 && !S.uit;
      // the village: the director stands across the road
      S.adx = -1.2;
      if (r.s > KRUIS - 120 && r.s < KRUIS + 60 && !S.uit) {
        S.auto2 = 1;
        const k = sm(KRUIS - 100, KRUIS - 52, r.s);
        const p = S.path.at(KRUIS, c7.lerp(-15, S.adx, k), (S.aq ||= {}));
        S.auto.position.set(p.x, p.y + 0.03, p.z);
        S.auto.rotation.set(0, p.yaw - PI / 2, 0);
        if (k > 0.05) c7.once(S, "kruis", "DE DIRECTEUR!", "Ze zet haar auto dwars. Rechts over de stoep!", 2600, "#ff9a7a");
      } else S.auto2 = 0;
      // Karim, on foot, arms wide
      S.ks = 1352;
      const K = S.karim;
      const op = r.s > S.ks - 90 && r.s < S.ks + 30;
      K.root.visible = op;
      if (op) {
        if (!S.kp) S.kp = 1;
        const gap = S.ks - r.s;
        if (S.kp === 1 && gap < 55) c7.once(S, "karim", "BROEDER KARIM", "“Stop! In naam van de zorg!”", 2200, "#ff9a7a");
        if (S.kp === 1 && gap < 60 && gap > 9) S.kv = c7.ease(S.kv || 0, c7.clamp(r.d - S.kd, -1, 1) * 1.15, 4, dt);
        else S.kv = c7.ease(S.kv || 0, 0, 3, dt);
        S.kd = c7.clamp(S.kd + S.kv * dt, -2.6, 2.6);
        const p = S.path.at(S.ks, S.kd, (S.kq ||= {}));
        Object.assign(K, { x: p.x, z: p.z, y: 0.05, yaw: p.yaw + PI, vx: p.tz * -S.kv, vz: p.tx * S.kv, vel: abs(S.kv) });
        K.ph += abs(S.kv) * 4.4 * dt;
        K.pose(dt);
        K.place();
      }
    },
    mis(S, txt) {
      if (S.ended || S.film) return;
      this.punt(S);
      (S.L || L).lose(txt, 1.8);
    },
    punt(S) {
      const s = S.r.s;
      const c = [1235, DORP + 6, 790, PAAL + 14].find((x) => s > x + 25);
      S.cp = c || 0;
      S.cpA = c ? max(S.accu, 45) : 100;
    },
    // ------------------------------------------------ the battery is flat
    einde(S) {
      const r = S.r;
      const f = S.me;
      const p = S.path.at(r.s, r.d, {});
      f.put(p.x + sin(p.yaw) * 0.16, p.z + cos(p.yaw) * 0.16, p.yaw - r.psi);
      f.rig.add(S.cam);
      S.cam.position.set(0, 0, 0);
      S.cam.rotation.set(0, 0, 0);
      const a = S.path.at(r.s + 6.5, c7.clamp(r.d - 1.6, -3, 3), {});
      const b = S.path.at(r.s + 10, c7.clamp(r.d - 3.4, -4.5, 3), {});
      S.auto.visible = true;
      S.auto.position.set(b.x, 0.05, b.z);
      S.auto.rotation.set(0, b.yaw + 0.5, 0);
      c7.opgepakt(S, {
        L: S.L || L, x: a.x, z: a.z, t0: 1.2, dicht: 1.9,
        zin: [["“Zesendertig kilometer per uur.”", 2.6], ["“Mijn vader reed ook altijd te hard. Op een motor.”", 3.2], ["“…Eh. Laat maar. Kunt u afstappen, of zal ik duwen?”", 3.2], ["“Ik duw wel.”", 2.0]],
        extra: () => S.volk.draw(S.t),
      });
    },
    zicht(dt, S, t) {
      const r = S.r;
      const p = r.pose(0.04);
      S.bike.view(dt, { rough: zone(r.s) === 2 ? 2.4 : 1.1 });
      c7.follow(S, S.bike.rig.position);
      S.lods.forEach((l) => l.lod(S.bike.rig.position));
      this.straat(dt, S, t);
      S.volk.draw(t);
      S.dust.update(dt);
      c7.post.u.rush.value = c7.clamp(S.turbo * 0.12 * (S.bike.v / 12), 0, 0.2);
      return p;
    },
    idle(t, S, dt) {
      this.verkeerd(dt, S);
      this.zicht(dt, S, t);
    },
    update(dt, S, t) {
      c7.oogDicht(dt, S);
      if (c7.filmLoop(dt, S)) return;
      const r = S.r;
      S.safe -= dt;
      c7.heal(dt, S, 60, 2);
      this.rijden(dt, S);
      this.verkeerd(dt, S);
      this.achter(dt, S, t);
      this.zicht(dt, S, t);
      c7.post.u.waas.value = c7.ease(c7.post.u.waas.value, 0.1, 2, dt);
      if (S.ended) return;
      if (r.s > 78) c7.once(S, "dir", "Daar is de directeur!", "Snel, naar de paaltjes. Daar kan ze niet door.", 2800, "#ff9a7a");
      if (r.s > PAAL - 45) c7.once(S, "mik", "Mik tussen de paaltjes", "", 1500, "#ffd98a");
      if (r.s > 470) c7.once(S, "schaap", "Schapen op het fietspad", "Rem even af, of zoek een gaatje", 2300, "#ffd98a");
      if (r.s > 745) c7.once(S, "brug", "De brug op", "Turbo helpt", 1500, "#ffd98a");
      if (r.s > DORP - 20) c7.once(S, "dorp", "Het dorp!", "Marktdag. Kijk uit voor de kramen.", 2300, "#ffd98a");
      if (S.accu < 20) c7.once(S, "leeg", "De accu is bijna leeg", "Zuinig met de turbo", 2200, "#ffb08a");
      if (r.s > PIEP && !S.uit) {
        S.uit = 0.001;
        H.say("PIEP. PIEP. PIEP.", "De accu. Henk: “O ja. Ik zou hem nog opladen.”", 4200, "#ffb08a");
        S.cp = 0;
        S.cpA = 0;
      }
      if (S.uit) {
        S.uit += dt;
        S.accu = max(0, min(S.accu, 9 - S.uit * 1.6));
        if (S.uit > 6.2 && abs(S.bike.v) < 0.25) return this.einde(S);
      }
      if (S.accu <= 0 && !S.uit && (S.leeg = (S.leeg || 0) + dt) > 3.5) return this.mis(S, "De accu is leeg, midden op de weg. Volgende keer minder turbo.");
      if (S.accu > 0) S.leeg = 0;
      if (S.hp <= 0) (S.hp = 0), this.mis(S, `${S.why}. De scootmobiel doet het niet meer.`);
    },
    action() {},
    after(dt, S, over) {
      c7.oogDicht(dt, S);
      if (S.film || S.ended?.win) return;
      S.bike.v *= Math.exp(-dt * 2.5);
      S.r.step(dt, { gas: 0, brake: 0, steer: 0 }, { vmax: 5 });
      this.zicht(dt, S, c7.U.time.value);
      if (over > 0.9) S.dicht = 1;
    },
    draw(ctx, S, t) {
      if (S.film) return;
      c7.lifeBar(ctx, S, "SCOOTMOBIEL");
      H.bar(ctx, 20, 62, 120, `ACCU ${Math.ceil(S.accu)}%`, S.accu / 100, S.accu > 25 ? "#8ac8ff" : "#ff8a55", S.accu < 25);
      const r = S.r;
      let g = null;
      if (r.s < PAAL && S.as > -50) g = [NAAM.dir, r.s - S.as, 45];
      else if (S.rs > -500 && !S.uit) g = [NAAM.ria, r.s - S.rs, 40];
      if (g) H.bar(ctx, G.W / 2 - 80, 24, 160, S.vast ? "SLINGER! ← → ← →" : `${g[0]}: ${max(0, Math.round(g[1]))} m`, c7.clamp(1 - g[1] / g[2], 0, 1), g[1] < 12 ? "#ff6a55" : "#ffd98a", g[1] < 9);
      H.bar(ctx, G.W - 150, 24, 130, "NAAR HET DORP", c7.clamp(r.s / PIEP, 0, 1), "#9fe8a8");
      if (S.vast) {
        H.panel(ctx, G.W / 2 - 62, 52, 124, 18, 0.5);
        for (let i = 0; i < 5; i++) {
          ctx.fillStyle = i < S.wig ? "#9fe8a8" : "rgba(255,255,255,0.2)";
          ctx.fillRect(G.W / 2 - 56 + i * 23, 56, 20, 10);
        }
      }
      for (const a of S.accus)
        if (a.on && a.s > r.s && a.s < r.s + 45) {
          const p = c7.opBeeld(S, a.g.position.x, a.g.position.y + 0.8, a.g.position.z, {});
          if (p.f) H.text(ctx, "ACCU", p.x, p.y, 11, "#9fe8a8");
        }
      c7.speedo(ctx, abs(S.bike.v));
      H.hint(ctx, "↑ gas · ← → sturen · spatie = turbo");
    },
    status: () => "",
    stop(S) {
      if (S) S.bike.v = 0;
      const u = c7.post.u;
      if (u) u.waas.value = u.rush.value = 0; // nothing there yet when the level is skipped before it has loaded
    },
  }));
})();
