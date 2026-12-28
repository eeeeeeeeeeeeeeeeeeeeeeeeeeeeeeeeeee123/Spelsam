// Chapter 10, level 10: the five things you still remember. Every one is a small world of its own:
// { jaar, bouw(S), begin(S), update(dt, S, t), over(ctx, S), action(S), key(S, code) }; S.klaar(…) ends it.
(() => {
  const c7 = G.c7;
  const H = c7.hud;
  const R = Math.random;
  const { sin, cos, PI, abs, min, max, hypot, atan2 } = Math;
  const sm = c7.smooth;
  const pick = c7.pickOne;
  const zeg = (w, z, s = 2.6, c = "#ffd98a") => H.say(w, z, s * 1000, c);
  const GOUD = "#ffe2a0";

  // ------------------------------------------------------------------ small tools
  const hulp = (S) => {
    const T = c7.T;
    const put = (pack, n, x, y, z, ry = 0, s = 1) => {
      const m = c7.model(pack, n);
      m.position.set(x, y, z);
      m.rotation.y = ry;
      Array.isArray(s) ? m.scale.set(...s) : m.scale.setScalar(s);
      m.traverse((q) => q.isMesh && (q.castShadow = q.receiveShadow = true));
      S.scene.add(m);
      return m;
    };
    const veel = (pack, n, l, cast = true) => {
      const g = c7.instances(c7.model(pack, n), l.map((q) => c7.mtx(q[0], q[1], q[2], q[3] || 0, q[4] || 1)), { cast });
      S.scene.add(g);
      return g;
    };
    const doek = (w, h) => {
      const c = document.createElement("canvas");
      c.width = w;
      c.height = h;
      const t = S.track(new T.CanvasTexture(c));
      t.colorSpace = T.SRGBColorSpace;
      t.anisotropy = 4;
      return { c, g: c.getContext("2d"), t };
    };
    return { T, put, veel, doek };
  };
  c7.toenHulp = hulp;
  // somebody young: no stick, no fog, no pain
  const jong = (S, o) => {
    const f = (S.me = new c7.Opa(S, { waas: 0, tired: 0, rest: 1, ...o }));
    return f;
  };
  const rij = (n, f) => Array.from({ length: n }, (_, i) => f(i));

  // ================================================================== 1946: tag
  const school = {
    jaar: 1946,
    titel: "HET SCHOOLPLEIN",
    ding: "schooltas",
    bouw(S) {
      const { T, put, veel, doek } = hulp(S);
      const rnd = c7.rng(46);
      c7.light(S, { sky: "z_lente", horizon: true, haze: 5, rot: 4.4, density: 0.0012, sunI: 3.5, envI: 1.0, expo: 1.02, shadowSize: 34, ground: [0.2, 0.17, 0.12] });
      S.tint = [1.07, 1.0, 0.88];
      S.sat = 1.0;
      const mat = c7.terrainMat({ layers: [{ tex: "grass", uv: 0.35, far: 0.13, tint: [0.9, 1.0, 0.7] }, { tex: "r_kassei", uv: 0.42, far: 0.2, tint: [1.15, 1.0, 0.86] }, { tex: "dirt", uv: 0.35, far: 0.15 }, { tex: "gravel", uv: 0.4, far: 0.2 }], sv: 0.2 });
      c7.ground(S, { x0: -90, z0: -70, x1: 90, z1: 90, step: 2, block: 45, mat, w: (x, z, Q) => { const p = sm(15.8, 15.2, abs(x)) * sm(13.4, 12.8, z) * sm(-14, -13, z); const w = (1 - p) * sm(5.4, 4.6, abs(z - 22)); Q[1] = p; Q[2] = w; Q[3] = 0; Q[0] = 1 - p - w; }, h: () => 0 });
      const far = new T.Mesh(S.track(new T.PlaneGeometry(3000, 3000)), new T.MeshStandardMaterial({ color: new T.Color(0.10, 0.14, 0.035), roughness: 1 }));
      far.rotation.x = -PI / 2;
      far.position.y = -0.4;
      S.scene.add(far);
      put("b_school", "school", 0, 0, -12.4);
      const cols = [-9, -21, 9, -12.2, 3];
      const mu = [];
      for (let x = -13.5; x < 15; x += 3) mu.push([x, 0, 13.2]);
      for (let z = -11.4; z < 13; z += 3) mu.push([-15.4, 0, z, PI / 2], [15.4, 0, z, PI / 2]);
      for (const x of [-13.9, -10.9, 10.9, 13.9]) mu.push([x, 0, -12.6]);
      veel("b_school", "muurtje", mu);
      put("b_school", "klimrek", -8.5, 0, 3.5, 0.2);
      put("b_school", "bel", 5.2, 0, -10.4);
      cols.push(-9.9, 2.5, -7.1, 4.5, 2.2, 5.0, -10.6, 5.4, -10.2, 2);
      const bomen = [[8.6, 5.2], [-4.5, -5.6]];
      for (const [x, z] of bomen) put("flora", "loof1", x, 0, z, rnd() * 6, 0.85), cols.push(x - 0.35, z - 0.35, x + 0.35, z + 0.35, 3);
      const lo = [];
      for (let i = 0; i < 60; i++) {
        const a = rnd() * 6.28, r = 32 + rnd() * 50;
        lo.push(c7.mtx(cos(a) * r, -0.1, sin(a) * r, rnd() * 6, 0.8 + rnd() * 0.5));
      }
      S.lod = c7.scatter({ near: c7.model("flora", "loof1"), far: c7.model("flora", "loof_ver"), items: lo, cell: 40, lod: 40, max: 400 });
      S.scene.add(S.lod);
      put("z_stad", "rij1", -20, 0, 36, PI);
      put("z_stad", "rij2", 22, 0, 36, PI);
      put("z_stad", "kerk", 38, 0, -44, 0.4);
      // hopscotch, drawn with chalk
      const q = doek(256, 768);
      q.g.strokeStyle = "rgba(255,255,255,0.8)";
      q.g.fillStyle = "rgba(255,255,255,0.8)";
      q.g.lineWidth = 6;
      q.g.font = "bold 62px Georgia";
      q.g.textAlign = "center";
      let n = 1;
      [1, 1, 2, 1, 2, 1].forEach((k, i) => rij(k, (j) => {
        const x = k === 1 ? 78 : 24 + j * 104, y = 640 - i * 112;
        q.g.strokeRect(x, y, 100, 106);
        q.g.fillText(n++, x + 50, y + 75);
      }));
      const hk = new T.Mesh(S.track(new T.PlaneGeometry(1.5, 4.5)), new T.MeshStandardMaterial({ map: q.t, transparent: true, depthWrite: false, roughness: 1, polygonOffset: true, polygonOffsetFactor: -2 }));
      hk.rotation.set(-PI / 2, 0, 0.12);
      hk.position.set(3.2, 0.012, 7.4);
      hk.receiveShadow = true;
      S.scene.add(hk);
      S.nav = new c7.Nav(cols, [-15, -12, 15, 12.9]);
      jong(S, { x: 0, z: 10.5, yaw: 0, eye: 1.18, speed: 4.5, floor: () => 0 });
      S.volk = new c7.Folk(S, ["kind1", "kind2", "kind3", "marietje"], 20);
      S.kids = [["kind1", -6, -2, 3.1], ["kind3", 6, -4, 3.0], ["kind2", 9, 0, 3.2], ["kind3", -10, 8, 3.0], ["marietje", 1, -7, 3.5]].map(([n, x, z, v]) => ({ f: S.volk.add({ n, x, z, sc: 0.72, pose: "ren" }), x, z, v, yaw: 0, a: R() * 6, t: 0, af: 0 }));
    },
    begin(S) {
      zeg("1946", "Tien jaar. En jij bent hem!", 3, GOUD);
      S.doel = "Tikkertje! Tik ze allemaal";
      S.n = 0;
      S.eind = 0;
    },
    update(dt, S, t) {
      const f = S.me;
      f.update(dt, { tk: 1.25 });
      S.lod.lod(f.rig.position);
      for (const k of S.kids) {
        const g = k.f;
        const dx = k.x - f.x, dz = k.z - f.z;
        const d = hypot(dx, dz) || 1;
        if (k.af) {
          g.pose = S.eind ? "hoera" : "zwaai";
          g.yaw += c7.turnTo(g.yaw, atan2(dx, dz)) * min(1, dt * 5);
          continue;
        }
        // away from you, away from the walls, and a bit in all directions
        k.t -= dt;
        if (k.t < 0) (k.t = 0.4 + R() * 0.8), (k.a += (R() - 0.5) * 2.2);
        const bang = d < 6.5;
        let ux = cos(k.a) * 0.7 + (bang ? (dx / d) * 1.5 : 0);
        let uz = sin(k.a) * 0.7 + (bang ? (dz / d) * 1.5 : 0);
        const w = (v, a, b) => (v < a + 3 ? (a + 3 - v) / 1.6 : v > b - 3 ? (b - 3 - v) / 1.6 : 0);
        ux += w(k.x, -15, 15);
        uz += w(k.z, -11.5, 12.6);
        const l = hypot(ux, uz) || 1;
        // whoever is chased gets out of breath
        k.moe = c7.clamp((k.moe || 0) + (bang ? dt / 9 : -dt / 5), 0, 1);
        const v = bang ? k.v * (1 - 0.38 * k.moe) : 1.6;
        k.vx = c7.ease(k.vx || 0, (ux / l) * v, 5, dt);
        k.vz = c7.ease(k.vz || 0, (uz / l) * v, 5, dt);
        k.x += k.vx * dt;
        k.z += k.vz * dt;
        S.nav.slide(k, 0.3);
        const vv = hypot(k.vx, k.vz);
        g.yaw += c7.turnTo(g.yaw, atan2(-k.vx, -k.vz)) * min(1, dt * 9);
        g.ph += vv * 3.4 * dt;
        g.pose = vv > 2 ? "ren" : "loop";
        g.x = k.x;
        g.z = k.z;
        if (d < 1.3 && !S.eind) {
          k.af = 1;
          S.n++;
          if (g.n === "marietje") S.n < 5 ? zeg("Een meisje met een vlecht", "“Jij bent snel,” zegt ze. “Ik ben Marie.”", 3) : 0;
          else zeg("TIK!", pick(["“Niet eerlijk!”", "“Mijn veter zat los!”", "“Nog een keer!”"]), 1.3, "#ffffff");
          if (S.n >= 5) {
            S.eind = 1;
            S.klaar([[0.2, () => zeg(g.n === "marietje" ? "Een meisje met een vlecht" : "Ze komen allemaal om je heen staan", "“Jij bent snel. Ik ben Marie.”", 3.4)], [1.4, () => (S.foto = c7.kiek(S, "school", "Klas 4, 1946"))], [3.8, () => zeg("De bel gaat.", "Je was nog lang niet moe.", 2.6, GOUD)], [6.0]]);
          }
        }
      }
      S.volk.draw(t);
    },
    over(ctx, S) {
      H.panel(ctx, 12, 12, 104, 30, 0.45);
      H.text(ctx, "GETIKT", 22, 31, 10, "#c9c5bd", "left", 700);
      H.text(ctx, `${S.n} / 5`, 106, 32, 15, "#ffe2a0", "right", 800);
    },
  };

  // ================================================================== 1956: the assault course
  const LX = -2.2; // your lane; Henk has the other
  const MUUR = [19, 58];
  const NET = [28, 37];
  const SLOOT = [43.5, 50.5];
  const BEL = 68;
  const leger = {
    jaar: 1956,
    titel: "DE STORMBAAN",
    ding: "kisten",
    bouw(S) {
      const { T, put, veel } = hulp(S);
      const rnd = c7.rng(56);
      c7.light(S, { sky: "z_mist", horizon: true, haze: 7, rot: 3.6, density: 0.0042, sunI: 3.4, envI: 1.6, expo: 2.1, shadowSize: 34, ground: [0.2, 0.18, 0.12] });
      S.tint = [1.04, 1.0, 0.9];
      S.sat = 0.82;
      const mat = c7.terrainMat({ layers: [{ tex: "grass", uv: 0.35, far: 0.13, tint: [0.85, 0.9, 0.62] }, { tex: "mud", uv: 0.35, far: 0.15 }, { tex: "dirt", uv: 0.35, far: 0.15 }, { tex: "sand", uv: 0.35, far: 0.15, tint: [0.8, 0.8, 0.8] }], sv: 0.25 });
      const sl = (S.sl = (z) => sm(SLOOT[0], SLOOT[0] + 0.8, -z) * sm(SLOOT[1], SLOOT[1] - 0.8, -z));
      c7.ground(S, {
        x0: -60, z0: -120, x1: 60, z1: 40, step: 0.8, block: 40, mat,
        w: (x, z, Q) => {
          const p = sm(5.6, 4.4, abs(x)) * sm(-76, -73, z) * sm(8, 5, z);
          const m = p * max(sl(z), 0.65 * sm(0.1, 0.7, sin(x * 0.9 + z * 0.35) * sin(z * 0.6)));
          Q[1] = m;
          Q[2] = p - m;
          Q[3] = 0;
          Q[0] = 1 - p;
        },
        h: (x, z) => -1.25 * sl(z) * sm(16, 12, abs(x)) + (abs(x) > 6 ? 0.12 * sin(x * 0.4) * sin(z * 0.33) : 0),
      });
      const far = new T.Mesh(S.track(new T.PlaneGeometry(3000, 3000)), new T.MeshStandardMaterial({ color: new T.Color(0.09, 0.11, 0.04), roughness: 1 }));
      far.rotation.x = -PI / 2;
      far.position.y = -1.6;
      S.scene.add(far);
      const wa = new T.Mesh(S.track(new T.PlaneGeometry(26, 6.6)), new T.MeshStandardMaterial({ color: 0x3a3426, roughness: 0.12 }));
      wa.rotation.x = -PI / 2;
      wa.position.set(0, -0.86, -47);
      wa.receiveShadow = true;
      S.scene.add(wa);
      const cols = [];
      const net = [];
      for (const x of [LX, -LX]) {
        put("b_school", "banden", x, 0, -10);
        for (const m of MUUR) put("b_school", "klimmuur", x, 0, -m);
        for (let d = NET[0] + 1; d < NET[1]; d += 2) net.push([x, 0, -d]);
        put("b_school", "balk", x, 0.06, -47);
      }
      veel("b_school", "kruipnet", net);
      put("b_school", "bel", -0.2, 0, -BEL, 0);
      for (const [x, z, r] of [[-15, -8, PI / 2], [-15, -24, PI / 2], [15, -14, -PI / 2], [15, -34, -PI / 2]]) put("b_school", "barak", x + (x < 0 ? -8 : 8), 0, z, r);
      const lo = [];
      for (let i = 0; i < 130; i++) {
        const x = (rnd() < 0.5 ? -1 : 1) * (26 + rnd() * 50), z = 30 - rnd() * 150;
        lo.push(c7.mtx(x, -0.2, z, rnd() * 6, 0.8 + rnd() * 0.5));
      }
      for (let x = -40; x < 42; x += 5) lo.push(c7.mtx(x + rnd() * 3, -0.2, -88 - rnd() * 14, rnd() * 6, 0.9 + rnd() * 0.4));
      S.lod = c7.scatter({ near: c7.model("flora", "den1"), far: c7.model("flora", "den_ver"), items: lo, cell: 40, lod: 45, max: 400 });
      S.scene.add(S.lod);
      S.nav = new c7.Nav(cols, [-6, -74, 6, 6]);
      jong(S, { x: LX, z: 2, yaw: 0, eye: 1.62, speed: 3.6, duck: 1.5, floor: (x, z) => -1.25 * S.sl(z) * (S.val ? 1 : 0) });
      S.volk = new c7.Folk(S, ["soldaat"], 12);
      S.hk = S.volk.add({ n: "soldaat", x: -LX, z: 1.2, yaw: 0, pose: "staan", sc: 1 });
      S.rest = [[-5.2, -6, -1.4], [-5.4, -30, -1.6], [5.3, -20, 1.5], [5.2, -52, 1.6], [2.6, -70, 0.6]].map(([x, z, y]) => S.volk.add({ n: "soldaat", x, z, yaw: y, pose: "zwaai" }));
      S.acts = [
        ...MUUR.map((m) => ({ x: LX, z: -m + 0.6, r: 1.6, muur: false, label: "OVER DE MUUR", on: () => !S.klim && S.me.z > -m, do: () => (S.klim = { t: 0, z: -m }) })),
        { x: -LX, z: -MUUR[1] - 0.5, r: 3.2, k: -2, voor: 0.4, muur: false, label: "HELP HENK", on: () => S.vast && S.me.z < -MUUR[1], do: () => this.help(S) },
        { x: -0.2, z: -BEL, r: 1.9, muur: false, label: "LUID DE BEL", on: () => !S.eind, do: () => this.bel(S) },
      ];
    },
    begin(S) {
      zeg("1956", "In dienst. Een dikke jongen naast je steekt zijn hand op: “Henk.”", 3.6, GOUD);
      Object.assign(S, { tel: 3.4, klim: null, hz: 1.2, hw: 0, vast: 0, eind: 0, val: 0, zij: 0, geholpen: 0 });
      S.doel = "Eerder bij de bel dan Henk";
    },
    help(S) {
      S.geholpen = 1;
      zeg("Je grijpt zijn hand", "“Trek! …TREK!”", 1.8, "#ffffff");
      S.klaarT = 1.4;
    },
    bel(S) {
      S.eind = 1;
      const s = S.geholpen;
      S.klaar([[0.1, () => zeg("DING! DING!", s ? "Samen. Precies gelijk." : "Je wint.", 2, "#ffffff")], [1.2, () => (S.foto = c7.kiek(S, "leger", "Met Henk, 1956"))], [2.4, () => zeg("HENK", s ? "“Als jij mij blijft helpen, help ik jou. Afgesproken?”" : "“Dit ga je dus nog jaren van mij horen.”", 3.6)], [6.2, () => zeg("Dat werden er zeventig.", "", 2.2, GOUD)], [8.0]]);
    },
    update(dt, S, t) {
      const f = S.me;
      const start = (S.tel -= dt) < 0;
      if (S.tel < 0 && S.tel > -dt * 1.5) zeg("RENNEN!", "", 1.2, "#ffffff");
      const d = -f.z;
      const k = S.klim;
      const opbalk = d > SLOOT[0] - 0.2 && d < SLOOT[1] + 0.2;
      const net = d > NET[0] - 0.15 && d < NET[1] + 0.15;
      if (k) {
        // up, over and down
        k.t += dt / 1.25;
        const a = k.t;
        f.z = k.z + 0.75 - 1.6 * sm(0.45, 0.85, a);
        f.update(dt, { freeze: true, oy: 1.55 * sm(0, 0.5, a) * sm(1, 0.72, a) });
        S.cam.rotation.x += 0.35 * sin(min(1, a) * PI) * (a < 0.5 ? 1 : -0.6);
        if (a >= 1) S.klim = null;
      } else {
        const z0 = f.z;
        const band = d > 7.8 && d < 12.2;
        f.update(dt, { freeze: !start, tk: 1.1, slow: band ? 0.7 : opbalk ? 0.72 : 1, oy: band ? 0.05 * abs(sin(f.bob * 2)) : 0 });
        // walls stop you, nets stop everybody who stands up
        for (const m of MUUR) if (z0 > -m + 0.55 && f.z <= -m + 0.55 && abs(f.x) < 4.2) f.z = -m + 0.55;
        for (const m of MUUR) if (z0 < -m - 0.4 && f.z >= -m - 0.4) f.z = -m - 0.4;
        if (net && f.crouch < 0.42) {
          if (z0 > -NET[0] - 0.4) f.z = max(f.z, -NET[0] + 0.1);
          else f.z = c7.lerp(z0, f.z, 0.08);
          c7.once(S, "net", "Prikkeldraad!", "Hou B ingedrukt om te tijgeren", 2600, "#ffd98a");
        }
        f.x = c7.clamp(f.x, -5.2, net || opbalk || S.val ? -0.4 : 5.2);
        if (opbalk && !S.val) {
          S.zij = c7.ease(S.zij, sin(t * 1.3) * 0.30 + sin(t * 2.1 + 1) * 0.16, 3, dt);
          if (f.v > 0.4) f.x += S.zij * dt;
          c7.once(S, "balk", "De balk", "Rustig rechtdoor. Niet naar beneden kijken.", 2200, "#ffd98a");
          if (abs(f.x - LX) > 0.42 && d > SLOOT[0] + 0.4 && d < SLOOT[1] - 0.4) (S.val = 0.01), (f.vx = f.vz = 0), zeg("PLONS!", "Henk: “Lekker water?”", 1.6, "#9ac8e8");
        }
        if (S.val && (S.val += dt) > 1.3) (S.val = 0), f.put(LX, -SLOOT[0] + 1.6, 0), (S.zij = 0);
      }
      S.cam.rotation.z = opbalk && !S.val ? c7.clamp((f.x - LX) * -0.35, -0.2, 0.2) : 0;
      S.lod.lod(f.rig.position);
      // Henk: about as fast as you are, until the last wall
      const h = S.hk;
      if (start && !S.eind) {
        const hd = -S.hz;
        const voor = hd - d;
        let v = 2.9 * c7.clamp(1 - (voor - 1.5) * 0.12, 0.45, 1.35);
        const muur = MUUR.find((m) => abs(hd - m) < 0.7);
        const hn = hd > NET[0] && hd < NET[1];
        if (muur || hn) v *= 0.5;
        if (hd > MUUR[1] - 0.8 && !S.geholpen) (v = 0), (S.vast = 1);
        if (S.geholpen) (S.klaarT -= dt), (v = S.klaarT > 0 ? 0.6 : 3.4), (S.vast = 0);
        if (hd > BEL - 1.2) v = 0;
        S.hz -= v * dt;
        const op = muur ? 1.35 * sm(0.75, 0.1, abs(hd - muur)) : S.vast ? 0.95 : 0;
        Object.assign(h, { z: S.hz, y: op, pose: v === 0 ? (S.vast ? "hoera" : "zwaai") : hn ? "loop" : "ren", sc: 1, x: -LX + (S.geholpen ? -1.2 * sm(60, 66, hd) : 0) });
        h.ph += v * 3.3 * dt;
        h.lean = hn ? -1.1 : 0;
        if (hn) h.y = -0.55;
        if (S.vast) c7.once(S, "vast", "HENK", "“Ik kom er niet overheen! Ga maar! …Of kun je me even…?”", 3.4);
      }
      for (const r of S.rest) (r.yaw += c7.turnTo(r.yaw, atan2(r.x - f.x, r.z - f.z)) * min(1, dt * 3)), (r.pose = S.eind ? "hoera" : "zwaai");
      S.volk.draw(t);
    },
    over(ctx, S) {
      const x = G.W / 2;
      H.panel(ctx, x - 110, 12, 220, 26, 0.45);
      ctx.strokeStyle = "rgba(255,255,255,.35)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(x - 92, 25), ctx.lineTo(x + 92, 25), ctx.stroke();
      const p = (z) => x - 92 + 184 * c7.clamp(-z / BEL, 0, 1);
      ctx.fillStyle = "#b8a888";
      ctx.beginPath(), ctx.arc(p(S.hz), 25, 5, 0, 7), ctx.fill();
      ctx.fillStyle = "#ffd23a";
      ctx.beginPath(), ctx.arc(p(S.me.z), 25, 6, 0, 7), ctx.fill();
      if (S.tel > 0 && S.tel < 3) H.text(ctx, Math.ceil(S.tel), x, 200, 60, "#ffffff", "center", 900);
    },
  };

  // ================================================================== 1962: dancing in the snow
  const PIJL = [["ArrowLeft", "◀"], ["ArrowUp", "▲"], ["ArrowDown", "▼"], ["ArrowRight", "▶"]];
  const DANS = 10;
  const trouwen = {
    jaar: 1962,
    titel: "DE BRUILOFT",
    ding: "roos",
    bouw(S) {
      const { T, put, veel } = hulp(S);
      const rnd = c7.rng(62);
      c7.light(S, { sky: "z_nacht", horizon: true, haze: 2.2, density: 0.007, sunI: 0.9, envI: 1.5, expo: 1.7, disc: 0, shadowSize: 26, rot: 1.0, glow: [0.012, 0.018, 0.03] });
      S.tint = [1.06, 1.0, 0.94];
      S.sat = 1.05;
      const mat = c7.terrainMat({ layers: [{ tex: "snow", uv: 0.3, far: 0.12 }, { tex: "r_kassei", uv: 0.42, far: 0.2, tint: [0.75, 0.75, 0.8] }, { tex: "snow", uv: 0.5, far: 0.2 }, { tex: "snow", uv: 0.3, far: 0.1 }], sv: 0.25 });
      c7.ground(S, { x0: -80, z0: -80, x1: 80, z1: 60, step: 1, block: 40, mat, w: (x, z, Q) => { const r = hypot(x, z); const k = sm(5.4, 4.0, r + 0.7 * sin(x * 2.1) * sin(z * 1.7)); Q[1] = k; Q[0] = 1 - k; Q[2] = Q[3] = 0; }, h: (x, z) => 0.10 * sm(5, 8, hypot(x, z)) + 0.05 * sin(x * 0.7) * sin(z * 0.6) * sm(6, 9, hypot(x, z)) });
      put("z_stad", "kerk", 0, 0, -26, 0);
      put("z_stad", "rij1", -34, 0, -6, PI / 2);
      put("z_stad", "rij2", 34, 0, -6, -PI / 2);
      const la = [];
      for (let i = 0; i < 6; i++) la.push([cos((i / 6) * 6.283 + 0.5) * 9.2, 0.05, sin((i / 6) * 6.283 + 0.5) * 9.2, -(i / 6) * 6.283 - 0.5 - PI / 2]);
      veel("z_stad", "lantaarn", la);
      for (const [x, , z] of la) {
        const l = new T.PointLight(0xffd2a0, 15, 17, 1.5);
        l.position.set(x * 0.9, 3.9, z * 0.9);
        S.scene.add(l);
      }
      S.zacht = new T.PointLight(0xffe2c4, 0, 5, 1.6);
      S.scene.add(S.zacht);
      const lo = [];
      for (let i = 0; i < 50; i++) {
        const a = rnd() * 6.28, r = 17 + rnd() * 40;
        if (abs(cos(a) * r) < 12 && sin(a) < 0) continue;
        lo.push([cos(a) * r, -0.1, sin(a) * r, rnd() * 6, 0.7 + rnd() * 0.5]);
      }
      veel("flora", "den2", lo.slice(0, 26));
      S.sneeuw = c7.weather(S, { n: 1500, box: 26, snow: true, sz: 0.03, col: [0.9, 0.93, 1.0], a: 0.85 });
      S.nav = new c7.Nav([], [-8, -8, 8, 8]);
      jong(S, { x: 0, z: 4.6, yaw: 0, eye: 1.68, speed: 1.6, sneak: false, floor: () => 0 });
      const f = (S.volk = new c7.Folk(S, ["winterv", "verkoper", "opa1", "oma2", "kind1", "kind3", "soldaat"], 30));
      S.gast = rij(16, (i) => {
        const a = (i / 16) * 6.283 + 0.1;
        if (abs(c7.turnTo(a, PI / 2)) < 0.3) return null;
        const n = ["winterv", "verkoper", "oma2", "winterv", "opa1", "kind1", "verkoper", "kind3"][i % 8];
        return f.add({ n: i === 3 ? "soldaat" : n, x: cos(a) * 6.6, z: sin(a) * 6.6, yaw: atan2(cos(a), sin(a)), pose: "staan", sc: /kind/.test(n) && i !== 3 ? 0.72 : 1 });
      }).filter(Boolean);
      S.marie = Object.assign(new c7.Person(S, "mens_marie", { state: "mens" }), { x: 0, z: 0, yaw: PI });
    },
    begin(S) {
      zeg("1962", "Het sneeuwde. En daar stond ze.", 3.6, GOUD);
      Object.assign(S, { fase: 0, n: 0, mis: 0, noot: null, wacht: 1.2, hoek: PI / 2, eind: 0, goed: 0, af: 2.4, tik: 0 });
      S.doel = "Vraag haar ten dans";
    },
    update(dt, S, t) {
      const f = S.me;
      const m = S.marie;
      S.sneeuw.update(dt, { x: 0.3, y: -1.1, z: 0.1 }, S.cam);
      for (const [i, g] of S.gast.entries()) g.pose = S.eind ? "hoera" : S.fase && (t * 0.45 + i * 0.13) % 1 < 0.3 ? "zwaai" : "staan";
      if (!S.fase) {
        f.update(dt, { tk: 1, slow: 0.8 });
        m.yaw = atan2(-(f.x - m.x), -(f.z - m.z));
        m.armR = 2.2 + 0.25 * sin(t * 5);
        m.vel = 0;
        m.pose(dt);
        m.place();
        if (hypot(f.x - m.x, f.z - m.z) < 1.9) {
          S.fase = 1;
          S.hoek = atan2(f.z - m.z, f.x - m.x);
          zeg("MARIE", "“Eindelijk. Ik dacht al: hij durft niet.”", 2.6);
          S.doel = "Dans: druk op de pijl die je ziet";
        }
        S.volk.draw(t);
        return;
      }
      // the waltz: the two of you turn round the middle of the square
      const sp = 0.16 + 0.05 * S.goed;
      S.hoek += sp * dt * (1 + 0.35 * sin(t * 3.4));
      S.af = c7.ease(S.af, 0.98 - 0.02 * S.goed, 1.5, dt);
      const cx = 0.9 * sin(t * 0.21), cz = 0.9 * cos(t * 0.17) - 0.9;
      const r = S.af / 2;
      f.x = c7.ease(f.x, cx + cos(S.hoek) * r, 3, dt);
      f.z = c7.ease(f.z, cz + sin(S.hoek) * r, 3, dt);
      m.x = c7.ease(m.x, cx - cos(S.hoek) * r, 3, dt);
      m.z = c7.ease(m.z, cz - sin(S.hoek) * r, 3, dt);
      m.y = 0.012 * abs(sin(t * 3.4));
      m.yaw = atan2(-(f.x - m.x), -(f.z - m.z));
      m.vel = 0.5;
      m.ph += dt * 3.4;
      m.armR = undefined;
      m.dans = c7.ease(m.dans || 0, 1 + 0.03 * sin(t * 3.4), 4, dt);
      m.pose(dt);
      m.place();
      m.root.rotation.z = 0.05 * sin(t * 1.7);
      f.kijk(m.x, 1.50, m.z, dt, 6);
      S.zacht.intensity = c7.ease(S.zacht.intensity, 1.5, 2, dt);
      S.zacht.position.set(f.x + (m.z - f.z) * 0.5, 1.95, f.z - (m.x - f.x) * 0.5);
      f.update(dt, { freeze: true, oy: 0.018 * abs(sin(t * 3.4)), roll: 0 });
      S.cam.rotation.z = 0.03 * sin(t * 1.7);
      if (!S.eind) {
        if (S.noot) {
          S.noot.t += dt;
          if (S.noot.t > 2.4) this.fout(S);
        } else if ((S.wacht -= dt) < 0) {
          let k;
          do k = Math.floor(R() * 4);
          while (k === S.vorig);
          S.vorig = k;
          S.noot = { k, t: 0 };
        }
      }
      S.tik = max(0, S.tik - dt * 2.5);
      S.volk.draw(t);
    },
    fout(S) {
      S.noot = null;
      S.wacht = 0.5;
      S.mis++;
      zeg("MARIE", pick(["“Au! Mijn teen!” Ze lacht.", "“Andere kant, lieverd.”", "“Tel nou gewoon mee. Eén, twee, drie…”"]), 1.7);
    },
    key(S, code) {
      const i = PIJL.findIndex((q) => q[0] === code);
      if (!S.fase || i < 0) return false;
      if (S.eind || !S.noot || S.noot.t < 0.12) return true;
      if (i !== S.noot.k) return this.fout(S), true;
      S.noot = null;
      S.wacht = 0.45;
      S.goed++;
      S.tik = 1;
      if (S.goed === 4) zeg("MARIE", "“Weet je nog, het schoolplein? Ik liet me expres tikken.”", 3);
      if (S.goed === 8) zeg("MARIE", "“Als wij ooit een dochter krijgen, heet ze Roos.”", 3);
      if (S.goed >= DANS) {
        S.eind = 1;
        S.klaar([[1.6, () => zeg("MARIE", "“Niet loslaten, hè?”", 3)], [2.2, () => (S.foto = c7.kiek(S, "marie", "Marie, 1962"))], [5.0, () => zeg("", "Dat heb je ook nooit gedaan.", 2.6, GOUD)], [7.4]]);
      }
      return true;
    },
    over(ctx, S) {
      if (!S.fase || S.eind) return;
      const x = G.W / 2, y = G.H - 92;
      const n = S.noot;
      H.panel(ctx, x - 92, y - 34, 184, 68, 0.4);
      PIJL.forEach(([, s], i) => {
        const on = n && n.k === i;
        const px = x - 63 + i * 42;
        ctx.fillStyle = on ? "#ffd98a" : "rgba(255,255,255,0.12)";
        ctx.beginPath();
        ctx.arc(px, y, on ? 19 : 14, 0, 7);
        ctx.fill();
        if (on) {
          ctx.strokeStyle = "#ffffff";
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.arc(px, y, 23, -PI / 2, -PI / 2 + 6.283 * max(0, 1 - n.t / 2.4));
          ctx.stroke();
        }
        H.text(ctx, s, px, y + 6, on ? 17 : 13, on ? "#3a2410" : "#d8d4cc", "center", 900);
      });
      for (let i = 0; i < DANS; i++) {
        ctx.fillStyle = i < S.goed ? "#ffd98a" : "rgba(255,255,255,0.22)";
        ctx.beginPath();
        ctx.arc(x - 72 + i * 16, y - 48, 3.6, 0, 7);
        ctx.fill();
      }
    },
  };

  // ================================================================== 1975: the motorbike
  const EIND = 1503;
  const VOLG = [[60, "ROOSJE, 8 JAAR, ACHTEROP", "“Harder, papa!”"], [330, "ROOSJE", "“Kijk! Een molen!”"], [560, "ROOSJE", "“Als ik knijp, moet je harder!” Ze knijpt."], [860, "ROOSJE", "“Ga je later ook nog motorrijden? Als je oud bent?”"], [1110, "ROOSJE", "“Ik ruik de zee al!”"]];
  const motor = {
    jaar: 1975,
    titel: "NAAR ZEE",
    ding: "helmpje",
    bouw(S) {
      const { T, put, veel } = hulp(S);
      const rnd = c7.rng(75);
      c7.light(S, { sky: "z_oogst", horizon: true, til: 3, haze: 2.6, rot: -1.0, density: 0.0014, sunI: 3.4, envI: 1.05, expo: 0.98, shadowSize: 42, ground: [0.2, 0.17, 0.08] });
      S.tint = [1.10, 1.0, 0.82];
      S.sat = 0.98;
      const path = (S.path = c7.route([[140, 0], [150, 26], [120, -10], [170, -44], [140, 12], [170, 40], [110, 0], [150, -30], [160, 10], [205, 0]], { hill: (s) => 5.5 * sm(1150, 1330, s) }));
      const q = {};
      const at = (s, d, dy = 0, ry = 0, sc = 1) => (path.at(s, d, q), c7.mtx(q.x, q.y + dy, q.z, q.yaw + ry, sc));
      const zet = (pack, n, s, d, ry = 0, dy = 0, sc = 1) => {
        path.at(s, d, q);
        return put(pack, n, q.x, q.y + dy, q.z, q.yaw + ry, sc);
      };
      const mat = c7.terrainMat({ layers: [{ tex: "grass", uv: 0.35, far: 0.13, tint: [1.0, 1.0, 0.62] }, { tex: "asphalt", uv: 0.4, far: 0.17 }, { tex: "sand", uv: 0.35, far: 0.13, tint: [0.92, 1.12, 1.62] }, { tex: "z_stoppel", uv: 0.3, far: 0.12 }], sv: 0.2 });
      const Gr = [1, 0, 0, 0], As = [0, 1, 0, 0], Za = [0, 0, 1, 0], St = [0, 0, 0, 1];
      const strook = (s0, s1, a, b, h) => c7.ribbon(S, path, { mat, s0, s1, block: 120, step: 4, cols: [{ d: -160, y: -0.3, w: b }, { d: -26, y: h, w: b }, { d: -9, y: h * 0.4, w: a }, { d: -4.1, y: 0, w: a }, { d: -3.75, y: 0.02, w: a }, { d: -3.7, y: 0.03, w: As }, { d: 0, y: 0.07, w: As }, { d: 3.7, y: 0.03, w: As }, { d: 3.75, y: 0.02, w: a }, { d: 4.1, y: 0, w: a }, { d: 9, y: h * 0.4, w: a }, { d: 26, y: h, w: b }, { d: 160, y: -0.3, w: b }] });
      strook(0, 420, Gr, St, -0.1);
      strook(420, 1130, Gr, Gr, -0.1);
      strook(1130, 1390, Gr, Za, 3.2);
      strook(1390, path.len, Za, Za, 0.5);
      const far = new T.Mesh(S.track(new T.PlaneGeometry(6000, 6000)), new T.MeshStandardMaterial({ color: new T.Color(0.17, 0.15, 0.05), roughness: 1 }));
      far.rotation.x = -PI / 2;
      far.position.set(0, -0.9, -700);
      S.scene.add(far);
      const wit = c7.paintMat([0.6, 0.6, 0.56], 0.6);
      c7.line(S, path, 0, 0.11, wit, { s0: 4, s1: path.len - 6, y: 0.078, step: 4, dash: [4, 8] });
      for (const d of [-3.45, 3.45]) c7.line(S, path, d, 0.09, wit, { s0: 0, s1: path.len - 6, y: 0.045, step: 4 });
      const lo = [], st = [], gr = [], hm = [];
      for (let s = 10; s < 1150; s += 12) for (const d of [-1, 1]) if (rnd() < 0.86) lo.push(at(s, d * 7.6, -0.1, rnd() * 6, 0.8 + rnd() * 0.18));
      for (let i = 0; i < 240; i++) lo.push(at(rnd() * 1200, (rnd() < 0.5 ? -1 : 1) * (45 + rnd() * 110), -0.3, rnd() * 6, 0.8 + rnd() * 0.5));
      for (let s = 0; s < 1400; s += 1.6) for (let i = 0; i < 3; i++) (s > 1130 ? hm : gr).push(at(s + rnd(), (rnd() < 0.5 ? -1 : 1) * (4.4 + rnd() ** 1.5 * (s > 1130 ? 26 : 6)), -0.05 + (s > 1130 ? 1.6 : 0) * 0, rnd() * 6, 0.8 + rnd() * 0.6));
      for (let i = 0; i < 170; i++) {
        const d = (rnd() - 0.5) * 90;
        if (abs(d) > 4.6 && abs(d - 15) > 5) hm.push(at(path.len - 3.5 + rnd() * 3.4, d, 0.05, rnd() * 6, 0.7 + rnd() * 0.6));
      }
      S.lods = [
        c7.scatter({ near: c7.model("flora", "loof1"), far: c7.model("flora", "loof_ver"), items: lo, cell: 50, lod: 60, max: 700 }),
        c7.scatter({ near: c7.model("flora", "gras1"), items: gr, cell: 24, lod: 38, max: 38, cast: false }),
        c7.scatter({ near: c7.model("b_trein", "helmgras"), items: hm, cell: 24, lod: 80, max: 80, cast: false }),
      ];
      S.lods.forEach((l) => S.scene.add(l));
      zet("r_holland", "molen", 420, 44, 0.7);
      zet("r_holland", "molen", 1010, -60, 2.4);
      zet("z_level4", "boerderij", 250, -46, 1.2);
      zet("z_level4", "schuur", 700, 48, 0.3);
      for (const [s, d] of [[610, 22], [622, 28], [634, 19], [790, -22], [806, -27]]) zet("r_holland", "schaap", s, d, rnd() * 6);
      // the end of the road: the beach, the sea and the ice cream
      const wt = (S.wt = S.track(c7.tex("water").n.clone()));
      wt.repeat.set(170, 120);
      wt.needsUpdate = true;
      path.at(path.len, 0, q);
      const vlak = (w, d, ver, y, helling, m) => {
        const g = S.track(new T.PlaneGeometry(w, d));
        const o = new T.Mesh(g, m);
        o.rotation.set(-PI / 2 - helling, q.yaw, 0, "YXZ");
        o.position.set(q.x - sin(q.yaw) * ver, y, q.z - cos(q.yaw) * ver);
        o.receiveShadow = true;
        S.scene.add(o);
        return o;
      };
      vlak(4200, 2600, 1372, 0.02, 0, new T.MeshStandardMaterial({ color: 0x2f6480, roughness: 0.22, normalMap: wt, normalScale: new T.Vector2(0.5, 0.5), fog: false }));
      const zm = c7.mat({ tex: "sand", uvs: 1, color: 0xe6e6f4 });
      zm.map.repeat.set(150, 16);
      zm.normalMap?.repeat.set(150, 16);
      const lang = 52;
      vlak(560, lang + 3, lang / 2 - 1.4, (q.y - 0.2) / 2 - 0.05, Math.atan2(q.y - 0.2, lang), zm);
      const br = vlak(620, 2.2, 73, 0.05, 0, new T.MeshStandardMaterial({ color: 0xe8f0f2, roughness: 0.8, transparent: true, opacity: 0.75 }));
      vlak(620, 1.4, 78, 0.05, 0, br.material);
      vlak(560, 26, 63, -0.03, 0, zm);
      zet("b_school", "ijscokar", EIND + 7.4, 4.3, -0.6);
      zet("b_spul", "strandhuisje", EIND + 5, 13, PI + 0.3);
      zet("b_spul", "strandhuisje", EIND + 5, 17.4, PI + 0.2);
      zet("b_spul", "strandhuisje", EIND + 5, -15, PI - 0.2);
      S.volk = new c7.Folk(S, ["roosje", "verkoper"], 6);
      path.at(EIND + 9, 4.9, q);
      S.volk.add({ n: "verkoper", x: q.x, y: q.y, z: q.z, yaw: q.yaw + PI - 0.75, pose: "staan" });
      path.at(EIND + 5.2, 1.4, q);
      S.roos = S.volk.add({ n: "roosje", x: q.x, y: q.y + 0.04, z: q.z, yaw: q.yaw + PI + 0.2, pose: "zwaai", sc: 0.72, on: false });
      const kn = new T.Group();
      const ho = new T.Mesh(S.track(new T.ConeGeometry(0.03, 0.12, 14)), c7.paintMat([0.52, 0.27, 0.09], 0.8));
      ho.rotation.x = PI;
      const bo = new T.Mesh(S.track(new T.SphereGeometry(0.043, 16, 12)), c7.paintMat([0.85, 0.32, 0.38], 0.5));
      bo.position.y = 0.075;
      kn.add(ho, bo);
      S.scene.add((S.hoorn = kn));
      kn.visible = false;
      // you
      S.bike = new c7.Moto(S, { model: "bike" });
      S.kop = S.bike.head;
      S.me = { o: {}, x: 0, y: 0, z: 0, yaw: 0, v: 0, hk: 0, hid: null, act: null, crouch: 0, rig: S.bike.rig, update() {}, space() {}, kijk() {}, eruit() {}, put() {} };
      S.r = new c7.RoadRider(S.bike, path, 8, 1.7);
      S.auto = [[150, 1.75, 12, 1], [300, -1.75, 17, -1], [380, 1.75, 13, 1], [560, -1.75, 16, -1], [640, 1.75, 12, 1], [800, -1.75, 18, -1], [880, 1.75, 13, 1], [1040, -1.75, 16, -1], [1080, 1.75, 11, 1]].map(([s, d, v, dir], i) => new c7.Traffic(S, path, ["auto1", "auto3", "auto2"][i % 3], { s, d, v, dir, s0: s }));
    },
    begin(S) {
      zeg("1975", "Zaterdag. Je dochter achterop, twee armen om je middel.", 3.4, GOUD);
      Object.assign(S, { i: 0, bots: 0, eind: 0, dag: 0 });
      Object.assign(S.r, { s: 8, d: 1.7, psi: 0 });
      S.bike.v = 6;
      for (const a of S.auto) a.s = a.s0;
      S.doel = "Rij naar zee. Voorzichtig inhalen";
    },
    update(dt, S, t) {
      if (S.mis_) return S.volk.draw(t);
      const r = S.r, b = S.bike;
      const rem = r.s > EIND - 46;
      const inp = c7.ride();
      if (S.dag) (inp.gas = 0), (inp.brake = 0);
      else if (rem) (inp.gas = b.v < 5 && r.s < EIND - 3 ? 0.5 : 0), (inp.brake = r.s > EIND - 4 ? 1 : b.v > 2 + (EIND - r.s) * 0.42 ? 0.7 : 0), (inp.steer = c7.clamp((-0.6 - r.d) * 0.25, -0.5, 0.5));
      else if (!inp.brake) inp.gas = max(inp.gas, b.v < 13 ? 0.55 : 0);
      r.step(dt, inp, { vmax: 28, acc: 6, assist: 1, settle: 1.6, maxPsi: 0.35, maxLean: 0.62, lane: 1.75, keep: 0.05 });
      r.d = c7.clamp(r.d, -3.2, 3.3);
      const q = r.pose(0.05);
      b.view(dt, {});
      Object.assign(S.me, { x: q.x, y: q.y, z: q.z, yaw: q.yaw });
      c7.post.u.waas.value = 0;
      S.waas = 0;
      c7.post.u.rush.value = c7.clamp((b.v - 18) / 40, 0, 0.2);
      for (const a of S.auto) {
        a.s += a.v * a.dir * dt;
        if (a.dir < 0 && a.s < r.s - 60) a.s += 620;
        a.on = a.s > 5 && a.s < 1270;
        a.g.visible = a.on;
        if (!a.on) continue;
        // a car behind another one keeps its distance to you as well
        a.place();
        if (!S.dag && !rem && a.hit(r.s, r.d, 2.0, 0.7)) this.mis(S);
      }
      while (S.i < VOLG.length && r.s > VOLG[S.i][0]) zeg(VOLG[S.i][1], VOLG[S.i++][2], 3, "#ffc8d8");
      if (r.s > EIND - 6 && b.v < 0.4 && !S.dag) this.strand(S);
      S.lods.forEach((l) => l.lod(S.me));
      S.wt.offset.set(t * 0.004, t * 0.011);
      const g = S.roos;
      if (g.on) {
        g.armL = 1.9 + 0.05 * sin(t * 2);
        g.armLZ = -0.1;
        // the ice cream in her left hand
        const a = g.yaw;
        S.hoorn.position.set(g.x + (-0.19 * cos(a) - 0.36 * sin(a)) * 0.9, g.y + 1.03, g.z + (0.19 * sin(a) - 0.36 * cos(a)) * 0.9);
      }
      S.volk.draw(t);
    },
    // it never went like that
    mis(S) {
      if (S.mis_) return;
      S.mis_ = 1;
      c7.film(S, [[0, () => ((S.dicht = 1), zeg("Nee.", "Zo ging het niet. Met haar achterop maakte je nooit een brokken.", 3, "#c8d0e0"))], [1.6, () => {
        S.r.s = max(10, S.r.s - 45);
        S.r.d = 1.7;
        S.r.psi = 0;
        S.bike.v = 9;
        for (const a of S.auto) if (a.dir > 0 && abs(a.s - S.r.s) < 45) a.s = S.r.s + 46;
          else if (a.dir < 0 && a.s > S.r.s - 10 && a.s < S.r.s + 110) a.s = S.r.s - 30;
        S.r.pose(0.05);
        S.bike.view(0.016, {});
        S.dicht = 0;
      }], [2.2, () => (S.mis_ = 0)]]);
    },
    strand(S) {
      S.dag = 1;
      S.klaar([
        [0.3, () => ((S.dicht = 1), zeg("Je zet de motor uit", "", 1.4, GOUD))],
        [1.5, () => {
          const q = S.path.at(S.r.s + 3.7, S.r.d + 0.75, {});
          Object.assign(S.roos, { x: q.x, y: q.y + 0.04, z: q.z, yaw: q.yaw + PI + 0.15 });
        }],
        [1.6, () => ((S.roos.on = true), (S.hoorn.visible = true), (S.dicht = 0))],
        [2.8, () => zeg("ROOSJE", "“Aardbei! Wil je een hapje?”", 2.6, "#ffc8d8")],
        [5.6, () => zeg("ROOSJE", "“Later word ik directeur.” “Waarvan?” “Van alles.”", 3.4, "#ffc8d8")],
        [9.3, () => zeg("KLIK", "Je maakt een foto. Voor altijd.", 2.4, GOUD)],
        [9.5, () => ((S.foto = c7.kiek(S, "motor", "Zomer ’75. Met papa naar zee.", 0.62, true)))],
        [12.2],
      ]);
    },
    over(ctx, S) {
      if (S.dag) return;
      H.panel(ctx, G.W - 112, G.H - 58, 98, 44, 0.45);
      H.text(ctx, Math.round(S.bike.v * 3.6), G.W - 52, G.H - 28, 26, "#ffffff", "right", 800);
      H.text(ctx, "km/u", G.W - 46, G.H - 29, 11, "#c9c5bd", "left", 600);
      H.bar(ctx, 18, 30, 114, "NAAR ZEE", c7.clamp(S.r.s / EIND, 0, 1), "#8ec8e8");
    },
  };

  // ================================================================== 2010: round the world with a camera
  const DOEL = [
    { n: "PARIJS", k: 0.92, x: -52, y: 40, z: -150, h: 60, m: 175, zin: "“Weet je nog, die scooter?”", hx: -7, hz: -44 },
    { n: "KENIA", k: 0.55, x: 17, y: 2.0, z: -36, h: 2.4, m: 36, zin: "“Die olifant heeft mijn broodje opgegeten.”", hx: 11, hz: -29 },
    { n: "JAPAN", k: 0.6, x: -20, y: 5.2, z: -66, h: 6, m: 52, zin: "“Ik zweer je dat de grond nog steeds beweegt.”", hx: -15, hz: -60 },
    { n: "EGYPTE", k: 0.6, x: 120, y: 34, z: -270, h: 50, m: 275, zin: "“Drie dagen zand in mijn onderbroek.”", hx: 13, hz: -74 },
  ];
  const reis = {
    jaar: 2010,
    titel: "DE WERELD ROND",
    ding: "koffer",
    bouw(S) {
      const { T, put, veel } = hulp(S);
      const rnd = c7.rng(10);
      c7.light(S, { sky: "z_dageraad", horizon: true, haze: 6, til: 4, warm: [1.3, 1.0, 0.75], rot: 4.9, density: 0.0016, sunI: 3.0, envI: 1.1, expo: 1.12, shadowSize: 44, ground: [0.24, 0.19, 0.12] });
      S.tint = [1.09, 1.0, 0.87];
      const mat = c7.terrainMat({ layers: [{ tex: "sand", uv: 0.35, far: 0.13, tint: [1.05, 1.1, 1.15] }, { tex: "grass", uv: 0.35, far: 0.13, tint: [1.2, 1.0, 0.55] }, { tex: "r_kassei", uv: 0.42, far: 0.2 }, { tex: "gravel", uv: 0.4, far: 0.2 }], sv: 0.25 });
      const pad = (z) => 5 * sin(z * 0.045);
      const h = (S.hh = (x, z) => sm(16, 60, abs(x - pad(z))) * (2.2 + 2 * sin(x * 0.05 + z * 0.03) + 1.4 * sin(x * 0.031 - z * 0.052)));
      const W = (x, z, Q) => {
        const p = sm(2.6, 1.8, abs(x - pad(z)));
        const g = sm(20, -8, hypot(x - 17, z + 36) - 20) * 0.9 + 0.5 * sm(0.3, 0.8, sin(x * 0.13) * sin(z * 0.11));
        Q[2] = p;
        Q[1] = (1 - p) * min(1, g) * sm(-120, -90, z);
        Q[3] = 0;
        Q[0] = 1 - Q[1] - Q[2];
      };
      c7.ground(S, { x0: -100, z0: -160, x1: 100, z1: 40, step: 2, block: 50, mat, w: W, h });
      c7.ground(S, { x0: -1200, z0: -1400, x1: 1200, z1: 600, step: 40, block: 30, mat, w: (x, z, Q) => ((Q[0] = 1), (Q[1] = Q[2] = Q[3] = 0)), h: (x, z) => (abs(x) < 95 && z > -155 && z < 35 ? -9 : 1.2 + 2 * sin(x * 0.02) * sin(z * 0.017)) });
      put("r_parijs", "eiffel", -52, 0, -190, 0.3, 0.42);
      put("r_japan", "torii", -20, h(-20, -66), -66, 0.5);
      put("r_egypte", "piramide", 120, 0, -240, 0.2, 0.5);
      put("r_egypte", "kameel", 24, h(24, -82), -82, 1.1);
      put("r_egypte", "kameel", 28.5, h(28.5, -86), -86, 0.7);
      S.oli = [[17, -36, 1.1, 1], [22.5, -41, 0.7, 0.9], [14.5, -41.5, 1.6, 0.52]].map(([x, z, r, s]) => put("r_kenia", "olifant", x, h(x, z), z, r, s));
      put("r_kenia", "giraf", 30, h(30, -48), -48, 1.9);
      put("r_groen", "acacia", 26, h(26, -36) - 0.1, -36, 0.4);
      put("r_groen", "acacia", 38, h(38, -54) - 0.1, -54, 2.2, 1.2);
      for (const [x, z] of [[-27, -60], [-26, -74], [-14, -74]]) put("r_groen", "bloesem", x, h(x, z), z, rnd() * 6);
      for (const [x, z] of [[-26, -8], [-33, -17], [-38, -30], [-36, -44]]) put("r_groen", "cipres", x, h(x, z), z, rnd() * 6);
      for (const [x, z] of [[14, -92], [20, -98], [8, -100]]) put("r_groen", "palm1", x, h(x, z), z, rnd() * 6);
      for (const [x, z] of [[-6.5, -5], [6, -14], [7.5, -58]]) put("r_parijs", "lamp", x, 0, z, PI / 2);
      S.nav = new c7.Nav([14, -40, 20, -32, 3], [-40, -104, 40, 8]);
      jong(S, { x: pad(4), z: 4, yaw: 0, eye: 1.62, speed: 3.0, floor: h });
      S.pad = pad;
      S.volk = new c7.Folk(S, ["henk"], 3);
      S.hk = S.volk.add({ n: "henk", x: 1.2, z: -3, yaw: 0, pose: "loop", sc: 1 });
      S.v3 = new T.Vector3();
    },
    begin(S) {
      zeg("2010", "Met Henk de hele wereld over. Alles staat door elkaar.", 3.6, GOUD);
      Object.assign(S, { n: 0, eind: 0, flits: 0, laat: null, laatT: 0, vrij: 0 });
      S.had = DOEL.map(() => 0);
      S.doel = "Spatie = foto maken (0 van 4)";
    },
    // what is in the picture
    zie(S) {
      const f = S.me;
      let best = -1;
      let bs = 1e9;
      S.ver = -1;
      DOEL.forEach((q, i) => {
        if (S.had[i]) return;
        const v = S.v3.set(q.x, q.y, q.z);
        const l = hypot(q.x - f.x, q.z - f.z);
        v.project(S.cam);
        if (v.z > 1 || abs(v.x) > 0.24 || abs(v.y) > 0.75) return;
        if (l > q.m) return void (S.ver = i);
        if (abs(v.x) < bs) (bs = abs(v.x)), (best = i);
      });
      return best;
    },
    update(dt, S, t) {
      const f = S.me;
      f.update(dt, { tk: 1 });
      S.kan = this.zie(S);
      S.vrij -= dt;
      S.laatT -= dt;
      // Henk walks to the next thing and stands in front of it
      const i = S.had.findIndex((q) => !q);
      const o = [0, 1, 2, 3].filter((j) => !S.had[j]).sort((a, b) => hypot(DOEL[a].hx - f.x, DOEL[a].hz - f.z) - hypot(DOEL[b].hx - f.x, DOEL[b].hz - f.z))[0];
      const h = S.hk;
      const g = S.eind || i < 0 ? { hx: f.x - sin(f.yaw) * 2.6 + cos(f.yaw) * 0.7, hz: f.z - cos(f.yaw) * 2.6 - sin(f.yaw) * 0.7 } : DOEL[o];
      const l = hypot(g.hx - h.x, g.hz - h.z);
      const v = l > 0.5 ? min(3.1, l * 2) : 0;
      if (v) (h.x += ((g.hx - h.x) / l) * v * dt), (h.z += ((g.hz - h.z) / l) * v * dt), (h.yaw += c7.turnTo(h.yaw, atan2(-(g.hx - h.x), -(g.hz - h.z))) * min(1, dt * 6));
      else h.yaw += c7.turnTo(h.yaw, atan2(-(f.x - h.x), -(f.z - h.z))) * min(1, dt * 5);
      h.pose = v > 0.4 ? (v > 2.4 ? "ren" : "loop") : "zwaai";
      h.ph += v * 3.4 * dt;
      h.y = S.hh(h.x, h.z);
      S.volk.draw(t);
    },
    action(S) {
      if (S.vrij > 0 || S.eind) return true;
      S.vrij = 0.8;
      const i = S.kan;
      if (i < 0) return c7.flash(1, 1, 0.95, 0.55), zeg("KLIK", pick(["Een foto van je eigen duim.", "Vooral lucht.", "Henk staat er half op."]), 1.4, "#c8d0e0"), true;
      const q = DOEL[i];
      S.had[i] = 1;
      S.n++;
      S.laat = q.n;
      S.laatT = 4;
      S.foto = c7.kiek(S, q.n, q.n[0] + q.n.slice(1).toLowerCase(), q.k, true);
      zeg("HENK", q.zin, 3);
      S.doel = `Spatie = foto maken (${S.n} van 4)`;
      if (S.n >= 4) {
        S.eind = 1;
        S.klaar([[3.4, () => zeg("Je telefoon gaat", "“Pap? Gaat het goed daar? Eet je wel genoeg?”", 3.4, "#ffc8d8")], [7.0, () => zeg("JIJ", "“Jaja, Roosje. Ik kom altijd weer thuis. Dat weet je toch?”", 3.6, "#ffffff")], [10.8]]);
      }
      return true;
    },
    over(ctx, S) {
      const W = G.W, Ht = G.H;
      if (!S.eind) {
        const on = S.kan >= 0;
        ctx.strokeStyle = on ? "#a8f0a8" : "rgba(255,255,255,0.75)";
        ctx.lineWidth = on ? 3 : 2;
        const x0 = W * 0.26, y0 = Ht * 0.17, x1 = W * 0.74, y1 = Ht * 0.83, k = 26;
        for (const [x, y, a, b] of [[x0, y0, 1, 1], [x1, y0, -1, 1], [x0, y1, 1, -1], [x1, y1, -1, -1]]) {
          ctx.beginPath();
          ctx.moveTo(x + a * k, y), ctx.lineTo(x, y), ctx.lineTo(x, y + b * k), ctx.stroke();
        }
        if (on) H.text(ctx, `${DOEL[S.kan].n} · SPATIE`, W / 2, y1 + 18, 13, "#a8f0a8", "center", 800);
        else if (S.ver >= 0) H.text(ctx, `${DOEL[S.ver].n} · ga dichterbij`, W / 2, y1 + 18, 13, "#ffe2a0", "center", 800);
        H.panel(ctx, 12, 12, 118, 72, 0.45);
        DOEL.forEach((q, i) => H.text(ctx, (S.had[i] ? "✓ " : "· ") + q.n, 22, 30 + i * 15, 11, S.had[i] ? "#a8f0a8" : "#e8e4dc", "left", 700));
      }
      if (S.laat && S.laatT > 0) c7.polaroid(ctx, S.fotos?.[S.laat], W - 178, Ht - 190 + 200 * sm(0.5, 0, S.laatT), 150, 0.06, sm(4, 2.6, S.laatT));
    },
  };

  // ------------------------------------------------------------------ photographs: S.fotos[name] = { c, txt }
  c7.kiek = (S, n, txt, k = 0.8, flits = false) => (gl) => {
    const c = document.createElement("canvas");
    c.width = 480;
    c.height = 360;
    const g = c.getContext("2d");
    const w = gl.width, h = gl.height;
    const sh = h * k, sw = (sh * 4) / 3;
    g.filter = "sepia(0.25) saturate(0.95) contrast(1.02)";
    try {
      g.drawImage(gl, (w - sw) / 2, (h - sh) / 2, sw, sh, 0, 0, 480, 360);
    } catch (e) {}
    (S.fotos ||= {})[n] = { c, txt };
    if (flits) c7.flash(1, 1, 0.95, 0.6); // only after the picture has been taken
  };
  c7.polaroid = (ctx, f, x, y, w, rot = 0, licht = 1) => {
    if (!f) return;
    const h = w * 0.75;
    ctx.save();
    ctx.translate(x + w / 2, y + h / 2);
    ctx.rotate(rot);
    ctx.fillStyle = "rgba(0,0,0,0.35)";
    ctx.fillRect(-w * 0.56 + 4, -h * 0.58 + 5, w * 1.12, h * 1.36);
    ctx.fillStyle = "#f4f0e6";
    ctx.fillRect(-w * 0.56, -h * 0.58, w * 1.12, h * 1.36);
    ctx.fillStyle = "#1a1712";
    ctx.fillRect(-w / 2, -h / 2, w, h);
    ctx.globalAlpha = licht;
    ctx.drawImage(f.c, -w / 2, -h / 2, w, h);
    ctx.globalAlpha = 1;
    ctx.fillStyle = "#3a3630";
    ctx.textAlign = "center";
    ctx.font = `italic ${Math.round(w * 0.085)}px Georgia, serif`;
    ctx.fillText(f.txt, 0, h * 0.68);
    ctx.restore();
  };
  c7.TOEN = [school, leger, trouwen, motor, reis];
})();
