// Chapter 9, level 3 (73 years): locked in the pyramid. Spears, fires, scorpions, a stone ball, a deep hole and a grave full of sand.
(() => {
  const c7 = G.c7;
  const H = c7.hud;
  const R = Math.random;
  const { sin, cos, PI, abs, max, min } = Math;
  const SPEER = [-20.6, -24.6, -27.4, -32.4, -35.2, -39.4];
  const GAP = [[100, 102], [114, 116], [126, 128.2], [138, 140.2], [150, 152.4]];
  const PUIN = [[107, -1], [121, 1], [133, -1], [145, 1]];
  const T0 = -59.5; // first row of tiles
  const TN = ["zon", "oog", "vogel", "slang", "ankh", "kever"];
  const DEEP = 166.6;
  const CPS = [[0, 15, 0], [0, -43.4, 0], [0, -58.6, 0], [0, -77.2, 0], [0, -168, -8], [0, -198.4, -8]];
  // the floor of the deep hall: # is there, o is loose already (falls at once)
  const VLOER = ["########", "##.##.##", ".###.##.", "##.###.#", "#.##..##", "..##.##.", ".##.###.", "##..##..", ".##..###", "..##.##.", "#.###.#.", "##.##.##", "########", "########"];
  const slope = (y) => -8 * c7.clamp((y - 78) / 84, 0, 1);

  G.c9level3 = c7.walkLevel({
    title: "Level 3: Opgesloten in de piramide (73 jaar)",
    intro: `<b>Egypte.</b> Henk drukt op een steen waar je níet op mag drukken, en de deur valt achter jullie dicht. Zoek een andere uitgang.<br>
      <b>↑ ↓</b> lopen · <b>← →</b> draaien (of de <b>muis</b>) · <b>A D</b> opzij · <b>Shift</b> rennen · <b>spatie</b> = <b>springen</b> of iets doen.<br>
      Kijk goed: de speren hebben een ritme, op <b>schorpioenen</b> mag je niet staan, en ren als je gerommel hoort.`,
    next: "c9level4",
    needs: { tex: ["r_steen", "r_hiero", "r_blok", "sand", "sandstone", "wood", "fabric"], packs: ["r_tempel", "r_egypte", "r_mens_a", "r_mens_b", "r_mens_c", "r_groen", "z_bloed", "z_wapens"], sky: "woestijn" },
    fov: 70,
    near: 0.05,
    far: 4000,

    build(S) {
      const T = c7.T;
      c7.light(S, { sky: "woestijn", horizon: true, haze: 6, rot: 0.09, density: 0.0006, sunI: 3.4, envI: 1, expo: 1, shadowSize: 34, ground: [0.42, 0.33, 0.2], glow: [0.1, 0.07, 0.04] });
      S.fogC = S.scene.fog.color.clone();
      S.envI = 1;
      // desert
      const dune = (x, z) => {
        const d = max(0, Math.hypot(max(0, abs(x) - 124), max(0, abs(z + 118) - 124)) - 6);
        return -0.05 + c7.smooth(0, 90, d) * (5 * sin(x / 41 + 1.3 * sin(z / 67)) + 3 * sin(z / 29 + x / 90) + 3) + c7.smooth(200, 900, d) * 16 * (0.5 + 0.5 * sin(x / 190) * sin(z / 230 + 1));
      };
      S.dune = dune;
      const mat = c7.terrainMat({ layers: [{ tex: "sand", uv: 0.4, far: 0.13, tint: [1.15, 0.98, 0.72] }, { tex: "sandstone", uv: 0.3, far: 0.1, tint: [1.0, 0.86, 0.62] }], sv: false, bump: 1 });
      c7.ground(S, { x0: -150, z0: -390, x1: 150, z1: 150, step: 5, block: 30, mat, h: (x, z) => (abs(x) < 114 && z < -4 && z > -232 ? -30 : dune(x, z)) });
      c7.ground(S, { x0: -2400, z0: -2700, x1: 2400, z1: 2400, step: 60, block: 40, mat, h: (x, z) => (abs(x) < 140 && z < 130 && z > -380 ? -40 : dune(x, z) - 1) });
      const put = (pack, name, x, y, z, ry = 0, cast = true) => {
        const m = c7.model(pack, name);
        m.position.set(x, y, z);
        m.rotation.y = ry;
        m.traverse((o) => o.isMesh && ((o.castShadow = cast), (o.receiveShadow = true)));
        S.scene.add(m);
        return m;
      };
      S.put = put;
      const E = "r_egypte";
      S.out = [put(E, "piramide", 0, 0, 0), put(E, "poort", 0, 0, 0), put(E, "poort", 0, 0, -236, PI)];
      for (const [x, z, s] of [[-520, -260, 105], [-840, -520, 130], [610, 300, 70], [480, -760, 118]]) {
        const p = put(E, "piramide_ver", x, 0, z, 0, false);
        p.scale.setScalar(s);
        S.out.push(p);
      }
      for (const s of [-1, 1]) {
        S.out.push(put(E, "farao", s * 7.2, 0, 7, PI), put(E, "farao", s * 7.2, 0, -243, 0), put(E, "anubis", s * 5.8, 0, 13, PI));
        for (let i = 0; i < 5; i++) {
          const x = s * (13 + i * 7 + R() * 4);
          const z = i % 2 ? 16 + R() * 14 : -254 - R() * 18;
          const p = put("r_groen", i % 2 ? "palm1" : "palm2", x, dune(x, z) - 0.1, z, R() * 6);
          p.scale.setScalar(0.9 + R() * 0.4);
          S.out.push(p);
        }
      }
      // the camel waits on the other side (and one at the start)
      S.kamelen = [[3.4, -249, 2.4], [-3.8, 11.5, -0.6], [7, -252, 1.9]].map(([x, z, ry]) => {
        const m = put(E, "kameel", x, dune(x, z), z, ry);
        S.out.push(m);
        return m;
      });
      // the temple
      S.deel = {};
      for (const n of ["a", "b", "c", "d0", "d1", "d2", "nis", "e", "f", "g"]) S.deel[n] = put("r_tempel", "deel_" + n, 0, 0, 0);
      // light: the torch, and lamps that go to the closest fire
      S.toorts = new T.PointLight(0xffc48c, 0, 30, 1.25);
      S.toorts.position.set(0.16, 0.30, -0.35);
      S.toorts.castShadow = true;
      S.toorts.shadow.mapSize.set(512, 512);
      S.toorts.shadow.camera.near = 0.35;
      S.toorts.shadow.camera.far = 24;
      S.toorts.shadow.bias = -0.004;
      S.toorts.shadow.normalBias = 0.03;
      S.fires = new c7.Fires(S, 3, 0xffb070, 15, 16);
      S.zonlicht = new T.PointLight(0xffe2a8, 0, 22, 1.2);
      S.scene.add(S.zonlicht);

      const ground = (x, z, py = 0) => {
        const y = -z;
        if (z > 1) return max(0, dune(x, z));
        if (y > 236) return max(0, dune(x, z));
        if (y > 60.0 - 0.5 && y < 74.5) {
          const t = this.tile(S, x, z);
          return t && t.down > 0 ? -0.1 : 0;
        }
        if (y < 78) return 0;
        if (y < 165.9) {
          for (const [a, b] of GAP) if (y > a - 0.05 && y < b + 0.05) return -1e9;
          return slope(y);
        }
        if (y < 169.65 || y > 193.55) {
          if (y < 197.5) return -8;
          if (y < 215.5) return -8 + max(0, (S.zandY || 0) * 0.55);
          return min(0, -8 + 8 * c7.clamp((y - 215.3) / 18, 0, 1));
        }
        const t = this.brok(S, x, z);
        return t && t.st < 2 ? -8 : -1e9;
      };
      S.me = new c7.Avon(S, { x: 0, z: 15, ground, speed: 3.0, jump: 4.6, soft: 1, heal: 5, sneak: false, mouseK: () => 1 });
      S.cam.add(S.toorts);
      const f = c7.model(E, "fakkel");
      f.traverse((o) => {
        if (!o.isMesh) return;
        o.frustumCulled = false;
        o.castShadow = false;
        o.material = o.material.clone();
        o.material.color.multiplyScalar(0.10);
        o.material.envMapIntensity = 6;
      });
      S.fakkel = f;
      S.cam.add(f);
      S.vlam = new c7.Flame(S, 0.13, 0.24, 0.8);
      S.scene.remove(S.vlam.m);
      S.vlam.m.position.set(0.190, 0.125, -0.452);
      S.cam.add(S.vlam.m);
      const r = (x0, z0, x1, z1, k = {}) => {
        const q = { x0, z0, x1, z1, on: true, ...k };
        S.rects.push(q);
        return q;
      };
      r(-16, 4.6, 16, 34);
      S.rIn = r(-1.5, -17, 1.5, 6);
      r(-1.3, -43, 1.3, -15);
      S.solid.push({ x0: -4.6, x1: -1.5, z0: -4, z1: 5.2 }, { x0: 1.5, x1: 4.6, z0: -4, z1: 5.2 }, { x: -7.2, z: 7, r: 1.2 }, { x: 7.2, z: 7, r: 1.2 }, { x: -3.8, z: 11.5, r: 1.1 }, { x0: -6.4, x1: -5.2, z0: -14.8, z1: -11.4 }, { x0: -6.4, x1: -5.2, z0: 11.4, z1: 14.8 }, { x0: 5.2, x1: 6.4, z0: 11.4, z1: 14.8 });
      r(-7, -58, 7, -42);
      for (const s of [-1, 1]) for (const z of [-46, -54]) S.solid.push({ x: s * 3.9, z, r: 0.95 });
      S.rD1 = r(-1.4, -59.2, 1.4, -57);
      r(-2.3, -79, 2.3, -58.1);
      r(-2.4, -166.4, 2.4, -77);
      r(1.6, -165.3, 5.5, -162.1);
      S.rMuur = r(-2.4, -168, 2.4, -165);
      r(-7, -197, 7, -166.6);
      S.rGraf = r(-1.4, -198.5, 1.4, -196);
      r(-9, -214, 9, -197);
      for (const s of [-1, 1]) for (const z of [-202.5, -208.5]) S.solid.push({ x: s * 7.4, z, r: 1.05 });
      S.solid.push({ x0: -0.8, x1: 0.8, z0: -207.1, z1: -203.9, top: -6.4 });
      S.rUit = r(-1.4, -216, 1.4, -213);
      r(-1.5, -240, 1.5, -214.5);
      r(-16, -262, 16, -239);
      S.solid.push({ x0: -4.6, x1: -1.5, z0: -241.2, z1: -232 }, { x0: 1.5, x1: 4.6, z0: -241.2, z1: -232 }, { x: -7.2, z: -243, r: 1.2 }, { x: 7.2, z: -243, r: 1.2 });

      // spears
      S.speren = SPEER.map((z, i) => {
        put(E, "gaten", 0, 0, z);
        return { z, m: put(E, "speren", 0, -2.4, z), k: i * 0.9, h: 0 };
      });
      // bowls of fire and the message above the door
      S.schalen = [[-5.4, -46.6], [5.4, -46.6], [-5.4, -53.4], [5.4, -53.4]].map(([x, z], i) => {
        put(E, "schaal", x, 0, z);
        S.solid.push({ x, z, r: 0.5 });
        const q = { x, z, y: 1.2, i, on: 0, lit: false, vl: new c7.Flame(S, 0.75, 1.15) };
        q.vl.m.position.set(x, 1.12, z);
        q.tk = Object.fromEntries(TN.map((n) => [n, put(E, "teken_" + n, x, 0.72, z + 0.40)]));
        S.fires.l.push(q);
        S.acts.push({ x, z, r: 1.75, label: "Vuur aansteken", on: () => !q.lit && S.sec === 1, do: () => this.steek(S, q) });
        return q;
      });
      S.rij = Array.from({ length: 4 }, (_, i) => Object.fromEntries(TN.map((n) => [n, put(E, "teken_" + n, -2.1 + i * 1.4, 4.25, -57.78)])));
      S.rij.forEach((o) => Object.values(o).forEach((m) => m.scale.setScalar(1.35)));
      S.deur1 = put(E, "deur", 0, 0, -58);
      // other fires: always burning
      for (const [x, y, z] of [[-5.6, -8, -168.4], [5.6, -8, -168.4], [-5.6, -8, -195.3], [5.6, -8, -195.3], [-6.4, -8, -199], [6.4, -8, -199], [-6.8, -8, -212.4], [6.8, -8, -212.4], [-1.9, 0, -77.2], [1.9, 0, -77.2]]) {
        put(E, "schaal", x, y, z).scale.setScalar(y ? 1 : 0.55);
        const v = new c7.Flame(S, y ? 0.75 : 0.42, y ? 1.15 : 0.62);
        v.m.position.set(x, y + (y ? 1.12 : 0.62), z);
        S.fires.l.push({ x, y: y + (y ? 1.2 : 0.7), z, on: y ? 1 : 0.5 });
        S.solid.push({ x, z, r: y ? 0.5 : 0.28 });
      }
      // tiles
      S.tegels = [];
      for (let j = 0; j < 10; j++)
        for (let i = 0; i < 3; i++) {
          const x = (i - 1) * 1.53;
          const z = T0 - 0.75 - j * 1.5;
          S.tegels.push({ i, j, x, z, bad: false, down: 0, a: put(E, "tegel", x, 0, z, 0, false), b: put(E, "tegel_s", x, 0, z, ((i * 7 + j * 3) % 4) * (PI / 2), false) });
        }
      for (let i = -1; i <= 1; i++) put(E, "tegel", i * 1.53, 0, T0 - 0.75 - 15, 0, false);
      S.pijlen = Array.from({ length: 8 }, () => ({ m: put(E, "pijl", 0, -50, 0), on: false }));
      // the ball
      S.bol = put(E, "bol", 0, 6.3, -82.4);
      S.eind = put(E, "eindmuur", 0, -8, -DEEP);
      S.brokken = Array.from({ length: 16 }, (_, i) => put(E, "puin" + (i % 3), 0, -60, 0, R() * 6));
      for (const [y, s] of PUIN) {
        const z = -y;
        const b = put(E, "puin0", s * 1.55, slope(y) + 0.45, z, R() * 6);
        b.scale.set(1.15, 1.2, 1);
        put(E, "puin1", s * 0.62, slope(y) + 0.25, z + 0.5, R() * 6).scale.setScalar(0.9);
        put(E, "puin2", s * 0.2, slope(y) + 0.12, z - 0.5, R() * 6);
        S.solid.push({ x0: s > 0 ? 0.55 : -2.4, x1: s > 0 ? 2.4 : -0.55, z0: z - 0.75, z1: z + 0.75, top: slope(y) + 1.5 });
      }
      for (const [x, z] of [[4.6, -164.6], [5.0, -164.2]]) put(E, "kruik", x, -8, z, R() * 6);
      // the floor of the deep hall
      S.vloer = [];
      VLOER.forEach((row, j) => [...row].forEach((c, i) => c === "#" && S.vloer.push({ i, j, x: (i - 3.5) * 1.72, z: -169.6 - 0.86 - j * 1.715, st: 0, t: 0, v: 0, y: -8, m: put(E, "brok", 0, 0, 0, ((i + j) % 4) * (PI / 2)) })));
      const mist = new T.Mesh(S.track(new T.PlaneGeometry(14, 24).rotateX(-PI / 2)), new T.MeshBasicMaterial({ color: 0x050403, fog: false }));
      mist.position.set(0, -20.6, -181.6);
      S.scene.add(mist);
      // the tomb
      put(E, "sarcofaag", 0, -8, -205.5);
      S.deksel = put(E, "deksel", 0, -8, -205.5, PI);
      put(E, "anubis", -3.6, -8, -204.6, PI).scale.setScalar(0.72);
      put(E, "anubis", 3.4, -8, -205.8, PI).scale.setScalar(0.72);
      S.solid.push({ x0: -4.1, x1: -3.1, z0: -206.0, z1: -203.4, top: -5.5 }, { x0: 2.9, x1: 3.9, z0: -207.0, z1: -204.4, top: -5.5 });
      for (const [x, z, s] of [[-7.6, -205.6, 1], [7.7, -205.6, 1.1], [-8.0, -211, 0.8], [7.9, -198.4, 0.7]]) put(E, "schat", x, -8.02, z, R() * 6).scale.setScalar(s);
      for (let i = 0; i < 7; i++) put(E, "kruik", (i % 2 ? 1 : -1) * (3.0 + (i >> 1) * 0.5), -8, -213.4 + (i % 3) * 0.12, R() * 6);
      S.kever = put(E, "scarabee", 0, -6.45, -205.2);
      S.spiegels = [[5.5, -200, 2], [5.5, -210, 6], [-4, -210, 5]].map(([x, z, ok], i) => {
        put(E, "spiegelvoet", x, -8, z);
        const q = { x, z, ok, k: 0, a: 0, m: put(E, "spiegel", x, -8, z) };
        S.solid.push({ x, z, r: 0.42 });
        S.acts.push({ x, z, r: 1.7, label: "Spiegel draaien", on: () => S.sec === 5 && !S.klaar && S.zandT > 0, do: () => ((q.k = (q.k + 1) % 8), H.say("", "", 1)) });
        return q;
      });
      S.schijf = put(E, "zonschijf", 0, -4.35, -213.72);
      S.deur2 = put(E, "deur", 0, -8, -214);
      S.deur0 = put(E, "deur", 0, -8, -197);
      S.steen = put(E, "steendeur", 0, 4, -1.2);
      const bm = new T.MeshBasicMaterial({ color: new T.Color(2.6, 2.0, 1.05), transparent: true, opacity: 0.55, blending: T.AdditiveBlending, depthWrite: false, fog: false });
      S.straal = Array.from({ length: 4 }, () => {
        const m = new T.Mesh(S.track(new T.CylinderGeometry(0.028, 0.028, 1, 10, 1, true).rotateX(PI / 2)), bm);
        const h = new T.Mesh(S.track(new T.CylinderGeometry(0.085, 0.085, 1, 12, 1, true).rotateX(PI / 2)), S.bm2 || (S.bm2 = Object.assign(bm.clone(), { opacity: 0.08 })));
        m.add(h);
        m.visible = false;
        S.scene.add(m);
        return m;
      });
      // sand
      const sg = S.track(new T.PlaneGeometry(18, 17, 40, 38).rotateX(-PI / 2));
      const sp = sg.attributes.position;
      const hoek = [[-6, -199.5], [6, -199.5], [-6, -211.5], [6, -211.5]];
      S.hoek = hoek;
      for (let i = 0; i < sp.count; i++) {
        const x = sp.getX(i);
        const z = sp.getZ(i) - 205.5;
        let h = 0.05 * sin(x * 1.7) * sin(z * 1.3);
        for (const [a, b] of hoek) h += 0.95 * Math.exp(-(((x - a) / 1.5) ** 2 + ((z - b) / 1.5) ** 2) * 0.8);
        sp.setY(i, h);
      }
      sg.computeVertexNormals();
      const su = sg.attributes.uv;
      for (let i = 0; i < su.count; i++) su.setXY(i, sp.getX(i), sp.getZ(i));
      const zm = c7.mat({ tex: "sand", uvs: 0.4, color: 0xffe2b0 });
      S.zand = new T.Mesh(sg, zm);
      S.zand.receiveShadow = true;
      S.scene.add(S.zand);
      const wt = c7.tex("sand").c.clone();
      wt.wrapS = wt.wrapT = T.RepeatWrapping;
      wt.repeat.set(1, 2.4);
      wt.needsUpdate = true;
      S.zt = S.track(wt);
      S.stromen = hoek.map(([x, z]) => {
        const m = new T.Mesh(S.track(new T.CylinderGeometry(0.20, 0.34, 7, 16, 1, true)), new T.MeshStandardMaterial({ map: wt, color: 0xffd8a0, roughness: 1, transparent: true, opacity: 0.93 }));
        m.position.set(x, -4.5, z);
        S.scene.add(m);
        const g = new T.Mesh(S.track(new T.CircleGeometry(0.45, 18).rotateX(PI / 2)), new T.MeshBasicMaterial({ color: 0x020201 }));
        g.position.set(x, -1.07, z);
        S.scene.add(g);
        return m;
      });
      const im = c7.pack("common").img.sprites;
      S.dust = new c7.Particles(S, { max: 220, img: im, grid: 4, near: 0.6 });
      S.vonk = new c7.Particles(S, { max: 120, img: im, grid: 4, near: 0.3, add: true });
      S.folk = new c7.Folk(S, ["henk", "man"], 4);
      S.henk = new c7.Maat(S, S.folk.add({ n: "henk", sc: 1 }));
      S.gids = S.folk.add({ n: "man", x: -5.2, z: 15.5, yaw: -1.8, pose: "zwaai" });
      S.gids2 = S.folk.add({ n: "man", x: 5.6, z: -248.4, yaw: 0.3, pose: "zwaai" });
      this.reset(S);
      this.idle(0, S, 0);
    },
    tile(S, x, z) {
      const j = Math.floor((T0 - z) / 1.5);
      const i = c7.clamp(Math.round(x / 1.53) + 1, 0, 2);
      return S.tegels[j * 3 + i];
    },
    brok(S, x, z) {
      const i = Math.round(x / 1.72 + 3.5);
      const j = Math.floor((-169.6 - z) / 1.715);
      if (j < 0) return { st: 0 };
      if (abs(x) > 6.95) return null;
      return S.vloer.find((t) => t.j === j && t.i === c7.clamp(i, 0, 7) && abs(x - t.x) < 1.0) || (j > 13 ? { st: 0 } : null);
    },

    reset(S) {
      const c = (S.cpI = S.cpI || 0);
      S.sec = c;
      const [x, z, y] = CPS[c];
      S.me.put(x, z, 0, y);
      S.henk.put(x + 0.4, z + 0.4, y, 0);
      Object.assign(S, { said: c ? S.said || {} : {}, log: S.log || {}, dicht: c ? 1 : 0, vast: 0, steenV: 0, rol: null, zandT: 0, zandY: -1.2, klaar: 0, zon: 0, uit: 0, pijlT: 0, rommel: 0, weg: 0, hold: 0, shotT: 0, donker: c ? 1 : 0, eindT: 0 });
      S.steen.position.y = c ? 0 : 4.4;
      S.rIn.z1 = c ? -1.5 : 6;
      S.toorts.shadow.autoUpdate = true;
      // bowls
      const n = [...TN].sort(() => R() - 0.5).slice(0, 4);
      const o = [0, 1, 2, 3].sort(() => R() - 0.5);
      S.orde = o;
      S.beurt = 0;
      S.schalen.forEach((q, i) => {
        q.lit = c > 1;
        q.on = c > 1 ? 1 : 0;
        for (const k of TN) q.tk[k].visible = k === n[i];
      });
      S.rij.forEach((q, i) => TN.forEach((k) => (q[k].visible = k === n[o[i]])));
      S.d1 = c > 1 ? 1 : 0;
      S.d1w = S.d1;
      // a safe way over the tiles
      let w = 1;
      for (let j = 0; j < 10; j++) {
        const old = w;
        if (j) w = c7.clamp(w + [-1, 0, 1, 1, -1][(R() * 5) | 0], 0, 2);
        for (let i = 0; i < 3; i++) {
          const t = S.tegels[j * 3 + i];
          t.bad = i !== w && (R() < 0.82 || i !== old);
          t.down = 0;
          t.a.visible = !t.bad;
          t.b.visible = t.bad;
          t.a.position.y = t.b.position.y = 0;
        }
      }
      S.pijlen.forEach((p) => ((p.on = false), (p.m.position.y = -50)));
      S.bol.position.set(0, 6.5, -82.4);
      S.bol.quaternion.identity();
      S.bol.visible = c <= 3;
      S.eind.visible = c <= 3;
      S.rMuur.on = c > 3;
      S.brokken.forEach((b, i) => {
        b.userData.v = null;
        b.position.set((i % 2 ? 1 : -1) * (1.5 + R() * 0.7), c > 3 ? -7.9 : -60, -167.2 + R() * 0.8);
      });
      this.heel(S);
      S.d0 = S.d0w = c === 5 ? 0 : 1;
      S.d2 = S.d2w = 0;
      S.rGraf.on = c < 5;
      S.rUit.on = false;
      S.kever.visible = true;
      S.spiegels.forEach((q) => ((q.k = (q.ok + 2 + ((R() * 5) | 0)) % 8), (q.a = q.k)));
      S.dust.clear();
      S.vonk.clear();
      S.onDead = (f) => L.lose(`${S.why || "De piramide wint"}.`, 1.8);
      if (c === 5) S.d0 = 1;
    },
    heel(S) {
      for (const t of S.vloer) {
        Object.assign(t, { st: 0, t: 0, v: 0, y: -8 });
        t.m.position.set(t.x, -8, t.z);
        t.m.rotation.x = t.m.rotation.z = 0;
        t.m.visible = true;
      }
    },
    au(S, n, why, txt) {
      if (S.me.dead || S.safe > 0) return false;
      S.why = why;
      (S.log ||= {})[why] = (S.log[why] || 0) + n * 1.3;
      S.me.hurt(n);
      S.safe = 0.9;
      c7.flash(0.7, 0.05, 0.02, 0.3);
      if (txt) H.say(txt, "", 900, "#ff9a7a");
      return true;
    },
    cp(S, i, a, b) {
      if (S.sec >= i) return;
      S.sec = S.cpI = i;
      if (a) H.say(a, b, 2600, "#ffe0a8");
    },
    begin(S) {
      if (!S.cpI) H.say("De grote piramide", "Henk: “Wat doet dit steentje?” – loop naar binnen", 3600, "#ffe0a8");
      else H.say("Nog een keer!", ["", "", "", "Henk: “RENNEN!”", "Spring van steen naar steen", "Henk: “Ik leg hem wel terug…”"][S.cpI], 2200, "#ffe0a8");
    },
    steek(S, q) {
      q.lit = true;
      for (let i = 0; i < 12; i++) S.vonk.add({ x: q.x, y: 1.3, z: q.z, vx: (R() - 0.5) * 1.6, vy: 1.4 + R() * 1.8, vz: (R() - 0.5) * 1.6, life: 0.7 + R() * 0.5, size: 0.03, col: [3, 1.2, 0.3], cell: 1 });
      if (q.i === S.orde[S.beurt]) {
        S.beurt++;
        if (S.beurt === 4) {
          S.d1w = 1;
          S.shake = 0.8;
          H.say("De deur gaat open!", "Henk: “Dat wist ik ook wel.”", 2200, "#9fe8a8");
        } else H.say("Goed!", `${S.beurt} van de 4`, 900, "#9fe8a8");
      } else {
        S.beurt = 0;
        S.uitT = 0.5;
        S.pijlT = 0.4;
        H.say("FOUT!", "Kijk naar de rij tekens boven de deur", 2000, "#ff8a5a");
      }
    },
    schiet(S, x, z, y, dx, dz) {
      const p = S.pijlen.find((q) => !q.on);
      if (!p) return;
      Object.assign(p, { on: true, x, y, z, vx: dx * 15, vz: dz * 15, t: 0, hit: false });
      p.m.rotation.y = Math.atan2(-dx, -dz);
    },

    // ------------------------------------------------------------------ what every room does
    kamers(dt, S, t) {
      const f = S.me;
      const y = -f.z;
      // the slab
      if (!S.dicht && f.z < -3.4) {
        S.dicht = 1;
        S.rIn.z1 = -1.5;
        H.say("BOEM!", "Henk: “Ik zei toch dat ik hem NIET aanraakte!”", 3200, "#ffb070");
      }
      if (S.dicht && S.steen.position.y > 0) {
        S.steenV += 22 * dt;
        S.steen.position.y = max(0, S.steen.position.y - S.steenV * dt);
        if (S.steen.position.y === 0) {
          S.shake = 2.4;
          for (let i = 0; i < 26; i++) S.dust.add({ x: (R() - 0.5) * 2.8, y: 0.2 + R() * 0.4, z: -1.6, vx: (R() - 0.5) * 2, vy: R(), vz: -1 - R() * 2.4, drag: 1.4, life: 2.6, size: 0.5, grow: 0.8, col: [0.32, 0.26, 0.18], a: 0.4, cell: 0 });
        }
      }
      // spears
      for (const q of S.speren) {
        const T = 2.75;
        const p = (t + q.k) % T;
        const h = p < 1.25 ? -2.4 : p < 1.65 ? -2.12 : p < 1.75 ? c7.lerp(-2.12, 0, (p - 1.65) / 0.1) : p < 2.4 ? 0 : c7.lerp(0, -2.4, (p - 2.4) / 0.35);
        if (h > -1.9 && q.h <= -1.9 && abs(f.z - q.z) < 9) S.shake = max(S.shake, 0.15);
        q.h = h;
        q.m.position.y = h;
        if (h > -1.5 && abs(f.z - q.z) < 0.42 && y > 16 && y < 43 && this.au(S, 24, "Door de speren geprikt", "AU!")) {
          f.z += f.z > q.z ? 0.7 : -0.7;
          f.lz = f.z;
        }
      }
      if (y > 15) c7.once(S, "speer", "Speren!", "Wacht tot ze zakken, dan snel erlangs", 2600);
      if (y > 43) this.cp(S, 1, "De zaal van de vier vuren", "Steek ze aan in de volgorde die boven de deur staat");
      // bowls
      if (S.uitT > 0 && (S.uitT -= dt) <= 0) S.schalen.forEach((q) => (q.lit = false));
      for (const q of S.schalen) {
        q.on = c7.ease(q.on, q.lit ? 1 : 0, 5, dt);
        q.vl.m.visible = q.on > 0.03;
        q.vl.m.scale.set(0.75 * q.on, 1.15 * q.on, 1);
      }
      if (S.pijlT > 0) {
        S.pijlT -= dt;
        if (S.pijlT <= 0) for (const [s, d] of [[-1, 0], [1, 0.5], [-1, -0.6]]) this.schiet(S, s * 6.9, f.z + d, 1.3, -s, 0);
      }
      if (y > 58.8) this.cp(S, 2, "Schorpioenen!", "Stap NIET op een tegel met een schorpioen");
      // tiles
      for (const q of S.tegels) {
        q.down = max(0, q.down - dt);
        const m = q.bad ? q.b : q.a;
        m.position.y = c7.ease(m.position.y, q.down > 0 ? -0.1 : 0, 14, dt);
      }
      if (y > 59.6 && y < 74.4 && !f.air) {
        const q = this.tile(S, f.x, f.z);
        if (q && q.bad && q.down <= 0) {
          q.down = 1.6;
          S.shake = max(S.shake, 0.4);
          for (const s of [-1, 1]) for (const d of [0.2, -0.25]) this.schiet(S, s * 2.2, q.z + d, 0.9 + R() * 0.5, -s, 0);
        }
      }
      for (const p of S.pijlen) {
        if (!p.on) continue;
        p.t += dt;
        p.x += p.vx * dt;
        p.z += p.vz * dt;
        p.m.position.set(p.x, p.y, p.z);
        if (!p.hit && Math.hypot(p.x - f.x, p.z - f.z) < 0.42) {
          p.hit = true;
          this.au(S, 19, "Vol pijlen geschoten", "AU!");
          p.on = false;
          p.m.position.y = -50;
        } else if (p.t > 1.1 || abs(p.x) > (y < 58.5 ? 6.95 : 2.3)) {
          p.on = false;
          p.m.position.y = -50;
        }
      }
      if (y > 76) this.cp(S, 3, "Gerommel…", "Henk: “Hoor jij dat ook?”");
      this.bal(dt, S, t);
      if (y > 167.4) this.cp(S, 4, "De vloer is niet te vertrouwen", "Elke steen valt als je erop staat. Blijf bewegen, spring!");
      // stones that fall
      if (y > 169.6 && y < 193.6 && !f.air) {
        const q = this.brok(S, f.x, f.z);
        if (q && q.m && q.st === 0) {
          q.st = 1;
          q.t = 0.95;
        }
      }
      for (const q of S.vloer) {
        if (q.st === 0 || q.st === 3) continue;
        if (q.st === 1) {
          q.t -= dt;
          q.m.position.set(q.x + (R() - 0.5) * 0.04, -8 - 0.03 * R(), q.z + (R() - 0.5) * 0.04);
          if (q.t <= 0) {
            q.st = 2;
            for (let i = 0; i < 5; i++) S.dust.add({ x: q.x + (R() - 0.5) * 1.6, y: -8, z: q.z + (R() - 0.5) * 1.6, vy: -0.6 + R(), vx: (R() - 0.5), vz: (R() - 0.5), drag: 1, life: 1.6, size: 0.35, grow: 0.7, col: [0.3, 0.24, 0.17], a: 0.35, cell: 0 });
          }
        } else {
          q.v += 12 * dt;
          q.y -= q.v * dt;
          q.m.position.y = q.y;
          q.m.rotation.x += dt * (0.5 - (q.i % 3) * 0.4);
          q.m.rotation.z += dt * (0.4 - (q.j % 3) * 0.4);
          if (q.y < -21) (q.st = 3), (q.m.visible = false);
        }
      }
      // into the hole
      const hol = (y > 98 && y < 153) || (y > 169 && y < 194);
      if (hol && f.py < (y > 165 ? -8 : slope(y)) - 3.0 && !f.dead) {
        const diep = y > 165;
        S.safe = 0;
        this.au(S, diep ? 27 : 60, diep ? "In het diepe gat gevallen" : "In de kuil met punten gevallen", "AAAH!");
        if (diep && !f.dead) {
          const hp = f.hp;
          this.heel(S);
          f.put(0, -168.4, 0, -8);
          f.hp = hp;
          S.henk.put(0.6, -167.9, -8);
          c7.flash(0, 0, 0, 1);
        } else if (!f.dead) {
          f.hp = 0;
          f.dead = 0.001;
          S.onDead();
        }
      }
      if (y > 198.2 && S.sec < 5) {
        this.cp(S, 5, "Het graf van de farao", "Henk: “Kijk! Een gouden kever! Voor op de schoorsteen!”");
        S.d0w = 0;
        S.rGraf.on = false;
      }
      this.graf(dt, S, t);
      // doors
      for (const [k, m, y0] of [["d1", S.deur1, 0], ["d0", S.deur0, -8], ["d2", S.deur2, -8]]) {
        const w = S[k + "w"];
        if (S[k] !== w) {
          S[k] = w > S[k] ? min(w, S[k] + dt * 0.55) : max(w, S[k] - dt * 3);
          if (S[k] === 0 && w === 0) S.shake = 1.6;
        }
        m.position.y = y0 + S[k] * 2.86;
      }
      S.rD1.on = S.d1 > 0.75;
      S.rUit.on = S.d2 > 0.75;
      if (y > 216) c7.once(S, "trap", "Daglicht!", "Naar buiten!", 1800, "#fff0c0");
      if (y > 242.5 && !S.ended) {
        S.cpI = 0;
        H.say("VRIJ!", "Henk: “Een kameel! Zou die pannenkoeken lusten?”", 4200, "#9fe8a8");
        L.win(4.6);
      }
    },
    bal(dt, S, t) {
      const f = S.me;
      const y = -f.z;
      const b = S.bol;
      f.o.speed = S.sec === 3 && S.rol && !S.rol.weg ? 4.5 : S.sec === 5 && S.zandT > 0 ? 3.2 - 0.9 * c7.clamp(S.zandY / 1.5, 0, 1) : 3.0;
      if (S.sec === 3 && !S.rol && y > 87.5) {
        S.rol = { y: 82.4, v: 0, h: 6.5, vy: 0, a: 0 };
        S.shake = 1.4;
        H.say("RENNEN!!!", "Spring over de gaten (spatie)", 2600, "#ff7a4a");
      }
      const o = S.rol;
      if (!o || o.weg) return;
      const rad = 1.85;
      const fl = slope(o.y) + rad;
      if (o.h > fl && !o.op) {
        o.vy -= 14 * dt;
        o.h += o.vy * dt;
        if (o.h <= fl) (o.op = 1), (S.shake = 2.2), this.stof(S, 0, slope(o.y), -o.y, 20);
      } else if (!o.muur) {
        const gap = y - o.y;
        const want = y > 161 ? 7.5 : c7.lerp(3.3, 5.5, c7.smooth(5, 17, gap));
        o.v = c7.ease(o.v, want, 1.2, dt);
        o.y += o.v * dt;
        o.h = o.y > 169.6 ? o.h : slope(o.y) + rad;
        S.shake = max(S.shake, c7.clamp(0.75 - gap / 40, 0.08, 0.6));
        if (R() < 0.6) S.dust.add({ x: (R() - 0.5) * 3, y: o.h - 1.7, z: -o.y + 1, vx: (R() - 0.5), vy: 0.6 + R(), vz: (R() - 0.5), life: 1.4, size: 0.4, grow: 0.8, col: [0.3, 0.24, 0.17], a: 0.3, cell: 0 });
        if (abs(gap) < 1.95 && f.x < 2.75 && !f.dead) {
          S.safe = 0;
          this.au(S, 200, "Platgerold door de stenen bal", "SPLAT!");
        }
        if (o.y > DEEP - 1.9 && !o.brak) {
          o.brak = 1;
          S.eind.visible = false;
          S.shake = 3;
          S.brokken.forEach((q, i) => {
            q.position.set((R() - 0.5) * 3.6, -7.6 + R() * 3.4, -DEEP - 0.3);
            q.userData.v = [(R() - 0.5) * 5, R() * 4, -2 - R() * 7];
          });
          this.stof(S, 0, -7, -DEEP, 34);
          H.say("KRAAAK!", "De bal maakt een nieuwe uitgang", 2200, "#9fe8a8");
        }
        if (o.y > 170.4) o.muur = 1;
      } else {
        o.vy -= 14 * dt;
        o.y += o.v * 0.7 * dt;
        o.h += o.vy * dt;
        if (o.h < -20) {
          o.weg = 1;
          b.visible = false;
          S.shake = 1.5;
          S.rMuur.on = true;
        }
      }
      b.position.set(0, o.h, -o.y);
      b.rotation.x = -o.y / rad;
      if (y > 150) c7.once(S, "nis", "RECHTS de nis in!", "Aan het eind is een gat in de muur", 2600, "#ffd98a");
    },
    stof(S, x, y, z, n) {
      for (let i = 0; i < n; i++) S.dust.add({ x: x + (R() - 0.5) * 3.4, y: y + R() * 2, z: z + (R() - 0.5) * 2, vx: (R() - 0.5) * 3, vy: R() * 1.6, vz: (R() - 0.5) * 3, drag: 1.2, life: 2 + R(), size: 0.6, grow: 1, col: [0.32, 0.26, 0.18], a: 0.38, cell: 0 });
    },
    graf(dt, S, t) {
      const f = S.me;
      if (S.sec === 5 && !S.zandT) {
        S.hold += dt;
        if (S.hold > (S.said.graf ? 0.6 : 2.6)) {
          S.said.graf = 1;
          S.zandT = 0.001;
          S.kever.visible = false;
          S.shake = 2;
          H.say("ZAND!", "Draai de spiegels: breng het zonlicht naar de zon boven de deur", 4600, "#ff9a5a");
        }
      }
      const loopt = S.zandT > 0 && !S.klaar;
      if (loopt) {
        S.zandT += dt;
        S.zandY = min(1.85, S.zandY < -0.6 ? S.zandY + dt * 0.4 : S.zandY + dt * (2.45 / 88));
        if (S.zandY > 1.25) c7.once(S, "nek" + Math.floor(t / 6), "Het zand komt tot je nek!", "", 1200, "#ff7a4a");
        if (S.zandY >= 1.8 && !f.dead) {
          S.safe = 0;
          this.au(S, 200, "Onder het zand bedolven", "");
        }
      }
      if (S.klaar) S.klaar += dt;
      S.zand.position.set(0, -8 + S.zandY, -205.5);
      S.zand.visible = S.sec === 5;
      S.zt.offset.y = t * 1.6;
      S.stromen.forEach((m, i) => {
        m.visible = S.zandT > 0 && (!S.klaar || S.klaar < 1.2);
        m.scale.x = m.scale.z = S.klaar ? max(0.05, 1 - S.klaar) : min(1, S.zandT * 2);
        if (m.visible && R() < 0.35) S.dust.add({ x: S.hoek[i][0] + (R() - 0.5), y: -7.6 + max(0, S.zandY), z: S.hoek[i][1] + (R() - 0.5), vx: (R() - 0.5) * 1.4, vy: 0.5 + R() * 0.7, vz: (R() - 0.5) * 1.4, drag: 1, life: 1.5, size: 0.35, grow: 0.8, col: [0.36, 0.29, 0.19], a: 0.25, cell: 0 });
      });
      // the beam
      const aan = S.sec === 5 && S.zandT > 0.5;
      const Y = -6.3;
      let x = -8.9;
      let z = -200;
      let dx = 1;
      let dz = 0;
      let raak = 0;
      const gone = new Set();
      for (let i = 0; i < 4; i++) {
        const m = S.straal[i];
        m.visible = aan && raak === i;
        if (!m.visible) continue;
        // first mirror or wall
        let best = 1e9;
        let q = null;
        for (const s of S.spiegels) {
          if (gone.has(s)) continue;
          const a = (s.x - x) * dx + (s.z - z) * dz;
          const d = abs((s.x - x) * dz - (s.z - z) * dx);
          if (a > 0.3 && d < 0.3 && a < best) (best = a), (q = s);
        }
        const muur = min(dx > 0.01 ? (8.95 - x) / dx : dx < -0.01 ? (-8.95 - x) / dx : 1e9, dz > 0.01 ? (-197.1 - z) / dz : dz < -0.01 ? (-213.9 - z) / dz : 1e9);
        const l = min(best, muur);
        m.position.set(x + (dx * l) / 2, Y, z + (dz * l) / 2);
        m.rotation.y = Math.atan2(dx, dz);
        m.scale.z = l;
        const ex = x + dx * l;
        const ez = z + dz * l;
        S.zonlicht.position.set(ex - dx * 0.5, Y + 0.3, ez - dz * 0.5);
        if (R() < 0.4) {
          const u = R() * l;
          S.vonk.add({ x: x + dx * u + (R() - 0.5) * 0.12, y: Y + (R() - 0.5) * 0.12, z: z + dz * u + (R() - 0.5) * 0.12, vy: -0.05, life: 1.4, size: 0.012, col: [1.6, 1.2, 0.7], cell: 1, a: 0.7 });
        }
        if (q && best < muur) {
          gone.add(q);
          const n = [sin(q.a * (PI / 8)), cos(q.a * (PI / 8))];
          const k = dx * n[0] + dz * n[1];
          x = q.x;
          z = q.z;
          dx -= 2 * k * n[0];
          dz -= 2 * k * n[1];
          if (abs(q.a - Math.round(q.a)) < 0.12) raak = i + 1;
        } else if (gone.size === 3 && abs(ex) < 0.5 && ez < -213.5) {
          S.hit_ = (S.hit_ || 0) + dt;
          if (S.hit_ > 0.4 && !S.klaar) {
            S.klaar = 0.001;
            S.d2w = 1;
            S.shake = 1.2;
            H.say("DE DEUR GAAT OPEN!", "Henk: “Nu snel! Mag ik de kever houden?”", 3000, "#9fe8a8");
          }
        }
      }
      if (raak < 3 && !S.klaar) S.hit_ = 0;
      S.zonlicht.intensity = aan ? 5 : 0;
      for (const q of S.spiegels) {
        let d = q.k - q.a;
        while (d > 4) d -= 8;
        while (d < -4) d += 8;
        q.a += d * Math.min(1, dt * 9);
        if (abs(d) < 0.01) q.a = q.k;
        q.m.rotation.y = q.a * (PI / 8);
      }
    },

    sfeer(dt, S, t) {
      const f = S.me;
      const y = -f.z;
      // from daylight into the dark and back
      const d = S.dicht ? (S.steen.position.y > 0 ? 0.6 : 1) : c7.smooth(1, -8, f.z);
      const o = 1 - c7.smooth(219, 233, y);
      S.donker = c7.ease(S.donker, min(d, o) * (f.z < 2 ? 1 : 0), 2.4, dt);
      const k = S.donker;
      const D = 1 - k;
      S.scene.environmentIntensity = 0.02 + D * D;
      S.scene.fog.density = c7.lerp(0.0006, 0.018, k);
      S.scene.fog.color.copy(S.fogC).multiplyScalar(c7.lerp(1, 0.012, k));
      c7.post.u.expo.value = c7.lerp(1, 1.25, k);
      S.sun.intensity = 3.4 * c7.smooth(0, 0.4, D);
      S.sun.shadow.autoUpdate = D > 0.02;
      S.toorts.shadow.autoUpdate = k > 0.3;
      S.sky.visible = D > 0.01 || y < 5 || y > 214;
      const buiten = y < 20 || y > 212;
      S.out.forEach((m) => (m.visible = buiten));
      S.toorts.intensity = 17 * k * (1 + 0.03 * sin(t * 2.3) + 0.02 * sin(t * 3.7));
      const on = k > 0.05;
      S.fakkel.visible = S.vlam.m.visible = on;
      const up = c7.smooth(0.05, 0.6, k);
      const b = f.bob;
      const w = min(1, f.v / 2.6);
      const px = -f.sway * 0.12 + cos(b) * 0.006 * w;
      const py = -0.4 * (1 - up) - abs(sin(b)) * 0.008 * w - (f.air ? 0.02 : 0);
      S.fakkel.position.set(px + 0.05, py - 0.05, 0);
      S.vlam.m.position.set(0.240 + px, 0.075 + py, -0.452);
      S.deel.a.visible = y < 60;
      S.deel.b.visible = y > 14 && y < 80;
      S.deel.c.visible = y > 40 && y < 112;
      S.deel.d0.visible = y > 55 && y < 172;
      S.deel.d1.visible = y > 70 && y < 175;
      S.deel.d2.visible = S.deel.nis.visible = y > 76 && y < 200;
      S.deel.e.visible = y > 130 && y < 216;
      S.deel.f.visible = y > 165;
      S.deel.g.visible = y > 194;
      S.fires.update(dt, f, t);
      S.dust.update(dt);
      S.vonk.update(dt);
      if (S.bm2 && R() < 0.2 && k > 0.5) S.vonk.add({ x: f.x - sin(f.yaw) * 0.5 + cos(f.yaw) * 0.2, y: f.y + 1.85, z: f.z - cos(f.yaw) * 0.5 - sin(f.yaw) * 0.2, vx: (R() - 0.5) * 0.3, vy: 0.5 + R() * 0.4, vz: (R() - 0.5) * 0.3, life: 0.8, size: 0.006, col: [3, 1.1, 0.25], cell: 1 });
      for (const m of S.kamelen) m.position.y = S.dune(m.position.x, m.position.z) + 0.012 * sin(t * 1.4 + m.position.x);
      S.gids.on = y < 6;
      S.gids2.on = y > 214;
      S.folk.draw(t);
    },
    idle(t, S, dt) {
      S.me.apply(0);
      this.sfeer(dt, S, t);
    },
    update(dt, S, t) {
      const f = S.me;
      S.safe = max(0, (S.safe || 0) - dt);
      const gx = S.sec === 5 && S.zandT > 0 && S.zandY > 0.2 ? 1 - 0.35 * c7.clamp(S.zandY / 1.6, 0, 1) : 1;
      f.update(dt, { slow: gx });
      this.kamers(dt, S, t);
      const bang = (S.rol && !S.rol.weg) || S.zandT > 0;
      S.henk.update(dt, f, { gap: S.rol && !S.rol.weg ? -0.2 : 1.9, max: 5.5, pose: S.zandT > 0 && !S.klaar && S.henk.p.v < 0.3 ? "bang" : undefined });
      if (S.rol && !S.rol.weg) (S.henk.p.pose = "bang"), (S.henk.p.on = -S.henk.p.z > -f.z - 30);
      this.sfeer(dt, S, t);
    },
    after(dt, S, over) {
      const f = S.me;
      f.update(dt, { freeze: !S.ended.win });
      const t = c7.U.time.value;
      if (!S.ended.win) {
        this.bal(dt, S, t);
        c7.post.u.fade.value = c7.smooth(0.7, 1.7, over) * 0.9;
      } else {
        S.henk.p.pose = "hoera";
        S.henk.p.on = true;
      }
      if (S.ended.win) S.henk.update(dt, f, { gap: 1.4 });
      this.sfeer(dt, S, t);
    },
    over(ctx, S, t) {
      const y = -S.me.z;
      if (S.sec === 5 && S.zandT > 0 && !S.klaar) H.bar(ctx, G.W / 2 - 90, 24, 180, "ZAND", c7.clamp(S.zandY / 1.8, 0, 1), "#e0b060", S.zandY > 1.1);
      if (S.rol && !S.rol.weg && S.sec === 3) H.bar(ctx, G.W / 2 - 90, 24, 180, `BAL ${max(0, Math.round(y - S.rol.y - 1.8))} m ACHTER JE`, c7.clamp(1 - (y - S.rol.y) / 20, 0, 1), "#ff7a4a", y - S.rol.y < 5);
      if (S.sec === 1 && S.d1w < 1) H.hint(ctx, "Kijk boven de deur: van links naar rechts aansteken");
      else H.hint(ctx, "↑ ↓ lopen · ← → draaien · A D opzij · Shift rennen · spatie springen");
    },
    status: (S) => `🔺 ${["Naar binnen", "De vier vuren", "Schorpioenen", "De bal", "De diepe zaal", "Het graf"][S.sec]}`,
  });
  const L = G.c9level3;
})();
