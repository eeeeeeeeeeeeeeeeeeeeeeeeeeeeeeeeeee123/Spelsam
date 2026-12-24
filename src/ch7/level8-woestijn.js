// Chapter 7, level 8 (58 years): a road trip through the desert with your wife and too little petrol.
(() => {
  const c7 = G.c7;
  const LIVES = 3;
  const CANS = [[430, 2.0], [860, -2.4], [1290, 2.2], [1880, -1.6], [2360, 1.9], [2840, -2.2], [3230, 2.2]];
  const PECH = 1470;
  const STORM = [1980, 2900];
  const ROUNDS = 3;
  const KEYS = ["←", "→", "↑", "↓"];

  G.c7level8 = c7.level({
    title: "Level 8: Roadtrip door de woestijn (58 jaar)",
    intro: `Een oude terreinwagen, een wegenkaart uit 1987 en je vrouw naast je. Wat kan er misgaan?<br>
      <b>↑</b> gas · <b>↓</b> remmen · <b>← →</b> sturen · <b>spatie</b> = toeteren.<br>
      Rijd door de rode <b>jerrycans</b> om niet zonder benzine te staan. Pas op voor kamelen, een <b>zandstorm</b> en… wat is dat voor stoom?`,
    next: "c7level9",
    needs: { tex: ["asphalt", "sand", "sandstone", "cracked", "leather", "fabric", "bark", "wood", "concrete"], packs: ["level8", "cars"], sky: "woestijn" },
    fov: 68,
    near: 0.05,
    far: 9000,

    build(S) {
      const T = c7.T;
      c7.light(S, { sky: "woestijn", density: 0.00016, sunI: 4.6, envI: 1.0, expo: 0.98, shadowSize: 38, ground: [0.36, 0.25, 0.15] });
      S.fog0 = S.scene.fog.color.clone();
      const J = c7.pack("level8").json;
      const path = (S.path = new c7.Path(J.road));
      S.end = path.len - 190;
      const mat = c7.terrainMat({ layers: [{ tex: "sand", uv: 0.24, far: 0.16 }, { tex: "sandstone", uv: 0.09, far: 0.35, side: true }, { tex: "cracked", uv: 0.32, far: 0.2 }], bump: 1.1 });
      S.land = c7.terrain(S, J.h, { mat, block: 48, shadow: true });
      const H = S.land.H;
      const big = new T.PlaneGeometry(26000, 26000, 40, 40);
      big.rotateX(-Math.PI / 2);
      big.translate(0, -9, -1900);
      S.scene.add(new T.Mesh(S.track(big), c7.terrainMat({ vc: false, layers: [{ tex: "sand", uv: 0.24, far: 0.1 }], weights: "W = vec4(1.0, 0.0, 0.0, 0.0);" })));
      const tar = c7.terrainMat({ layers: [{ tex: "asphalt", uv: 0.45, far: 0.2, tint: [1.75, 1.6, 1.42] }, { tex: "sand", uv: 0.3, far: 0.2 }], sv: false });
      const A = [1, 0, 0, 0];
      const Z = [0, 1, 0, 0];
      const drift = (s, e) => c7.smooth(0.3, 0.95, Math.sin(s * 0.021 + e * 2) * Math.sin(s * 0.0083 + e)) * 1.5;
      c7.ribbon(S, path, {
        mat: tar,
        step: 4,
        block: 160,
        cols: [
          { d: -13, y: -0.9, w: Z }, { d: -7, y: -0.12, w: Z }, { d: (s) => -4.1 + drift(s, 1), y: 0.03, w: Z }, { d: (s) => -3.55 + drift(s, 1), y: 0.01, w: A }, { d: 0, y: 0.05, w: A }, { d: (s) => 3.55 - drift(s, 4), y: 0.01, w: A }, { d: (s) => 4.1 - drift(s, 4), y: 0.03, w: Z }, { d: 7, y: -0.12, w: Z }, { d: 13, y: -0.9, w: Z },
        ],
      });
      c7.line(S, path, 0, 0.13, c7.paintMat([0.72, 0.52, 0.12]), { y: 0.07, dash: [4, 7], step: 1 });
      const q = {};
      const at = (s, d, dy = 0, ry = 0, sc = 1) => {
        path.at(s, d, q);
        return c7.mtx(q.x, q.y + dy, q.z, q.yaw + ry, sc);
      };
      const poles = [];
      const posts = [];
      for (let s = 0; s < path.len - 60; s += 48) {
        // the wires run to the next pole, so point the pole at it
        const a = path.at(s, 17, {});
        const b = path.at(s + 48, 17, {});
        poles.push(c7.mtx(a.x, H.at(a.x, a.z), a.z, Math.atan2(-(b.x - a.x), -(b.z - a.z)), 1, 0));
      }
      for (let s = STORM[0] - 120; s < STORM[1] + 60; s += 24) posts.push(at(s, 5.2, -0.1), at(s, -5.2, -0.1));
      S.lods = [];
      const inst = (n, l, o) => {
        const g = c7.scatter({ near: c7.model("level8", n), items: l, cell: 90, lod: 500, max: 500, ...o });
        S.lods.push(g);
        S.scene.add(g);
      };
      inst("telefoonpaal", poles, { lod: 900, max: 900 });
      inst("bermpaal", posts, { lod: 260, max: 260 });
      const o = (l, cast) => ({ pack: "level8", lod: l, max: l, cell: 70, cast });
      c7.dressLand(S, J.items, { cactus1: o(520), cactus2: o(520), dorstruik: o(150), rotsz1: o(420), rotsz2: o(420), schedel: o(90) });
      const put = (n, s, d, ry = 0, dy = null) => {
        const m = c7.model("level8", n);
        path.at(s, d, q);
        m.position.set(q.x, dy === null ? H.at(q.x, q.z) : q.y + dy, q.z);
        m.rotation.y = q.yaw + ry;
        m.traverse((x) => x.isMesh && (x.castShadow = x.receiveShadow = true));
        S.scene.add(m);
        return m;
      };
      put("rotsboog", 1130, 0, 0.2, -1);
      put("rotsboog", 3080, 0, -0.15, -1);
      put("bord_benzine", 250, 8, -0.1);
      put("bord_kameel", 640, 7.4, -0.1);
      put("bord_kameel", 3290, 7.4, -0.1);
      put("bord_motel", S.end - 620, 7.6, -0.1);
      put("motel", S.end + 14, 30, -Math.PI / 2, -0.35);
      for (const [s, d] of [[-32, 13], [-20, 40], [34, 14], [46, 32], [4, 52], [18, -14], [-26, -16]]) put("palm", S.end + s, d, s);

      S.cans = CANS.map(([s, d]) => ({ s, d, m: put("jerrycan", s, d, 0.5, 0.06), got: 0 }));
      S.cans.forEach((c) => c.m.scale.setScalar(2.1));
      // camels
      S.camels = [];
      for (const [s, n, dir] of [[790, 3, 1], [3420, 3, -1]])
        for (let i = 0; i < n; i++) {
          const m = put("kameel1", s + i * 1.5, 0);
          const legs = [0, 1, 2, 3].map((k) => m.getObjectByName("kameel1_poot" + k));
          S.camels.push({ m, legs, s: s + (i - 1) * 2.4, d0: -dir * (9 + i * 4.2), d: 0, dir, v: 0, group: s, ph: i * 1.7 });
        }
      S.tum = Array.from({ length: 7 }, (_, i) => {
        const m = put("tuimelkruid", 100, 0);
        return { m, s: 0, d: 99, v: 5 + i, r: 0 };
      });

      // the car and everything in it
      const car = (S.car = new T.Group());
      const inn = (S.inn = new T.Group());
      car.add(inn);
      const get = (n) => {
        const m = c7.model("level8", n);
        m.traverse((x) => x.isMesh && ((x.castShadow = x.receiveShadow = true), (x.frustumCulled = false)));
        inn.add(m);
        return m;
      };
      get("cockpit");
      S.wheel = get("stuur");
      S.wq = S.wheel.quaternion.clone();
      S.dice = get("dobbelstenen");
      get("hond_lijf");
      S.dog = get("hond_kop");
      S.wife = get("bijrijder");
      S.nd = ["n_snel", "n_benzine", "n_temp"].map((n) => {
        const m = get(n);
        return { m, q: m.quaternion.clone() };
      });
      S.head = new T.Group();
      S.head.position.set(-0.38, 1.43, 0.12);
      inn.add(S.head);
      S.head.add(S.cam);
      S.scene.add(car);
      // under the bonnet
      S.bay = new T.Group();
      S.bay.add(c7.model("level8", "motorruimte"));
      S.hose = c7.model("level8", "slang");
      S.bay.add(S.hose);
      S.wr = c7.model("level8", "sleutel");
      S.bay.add(S.wr);
      S.bay.position.set(0, 0.98, -1.55);
      S.bay.visible = false;
      S.bay.traverse((x) => x.isMesh && ((x.castShadow = x.receiveShadow = true), (x.frustumCulled = false)));
      car.add(S.bay);

      const spr = c7.pack("common").img.sprites;
      S.fx = new c7.Particles(S, { max: 700, img: spr, grid: 4, near: 0.5 });
      S.wall = new c7.Particles(S, { max: 340, img: spr, grid: 4, near: 14, order: 4 });
      const R = (S.R = c7.rng(8));
      for (let i = 0; i < 330; i++) {
        const k = i / 330;
        path.at(STORM[0] + 40 + R() * 90, (R() - 0.5) * 1100, q);
        const h = Math.pow(R(), 1.5) * 120;
        S.wall.add({ x: q.x, y: q.y + h - 6, z: q.z, life: 1e9, size: 26 + R() * 30, a: 0.75, col: [0.95 + h * 0.003, 0.66 + h * 0.0025, 0.40 + h * 0.002], cell: k < 0.3 ? 13 : (R() * 4) | 0, fadeIn: 1e-9 });
      }
      S.sand = c7.weather(S, { n: 3600, box: 30, size: 0.011, a: 0.5, streak: 0.035, col: [0.95, 0.70, 0.44] });
      S.sand.mesh.visible = false;
      S.cars = [["truck2", 1050], ["auto2", 700], ["truck1", 2560], ["auto1", 3000]].map(([k, s]) => new c7.Traffic(S, path, k, { s, dir: -1, v: 17, d: -1.9 }));
      this.reset(S);
      this.idle(0, S, 0);
    },

    reset(S) {
      Object.assign(S, { s: 20, d: 1.8, psi: 0, v: 0, st: 0, fuel: 0.72, temp: 0.42, lives: LIVES, phase: "drive", back: 0, safe: 0, talk: "", talkT: 0, said: {}, storm: 0, bump: 0, roll: 0, dive: 0, swing: 0, sv: 0, nod: 0, nv: 0, seq: [], round: 0, at: 0, heat: 0, horn: 0, turn: 0, hoodT: 0, fixed: false, wt: 0, lookX: 0, lookA: 0 });
      S.head.add(S.cam);
      S.cam.position.set(0, 0, 0);
      S.cam.rotation.set(0, 0, 0);
      [1050, 700, 2560, 3000].forEach((s, i) => (S.cars[i].s = s));
      S.cans.forEach((c) => ((c.got = 0), (c.m.visible = true)));
      S.camels.forEach((c) => ((c.d = c.d0), (c.v = 0), (c.go = false)));
      S.bay.visible = false;
      S.inn.visible = true;
      S.fx.clear();
    },

    begin(S) {
      this.reset(S);
      this.say(S, "Weet je zeker dat dit de goede weg is?");
      c7.hud.say("Nog 3,6 km tot het Oase Motel", "Houd je benzine in de gaten", 2800);
    },

    say(S, t, ms = 4) {
      S.talk = t;
      S.talkT = ms;
    },
    once(S, k, t) {
      if (S.said[k]) return false;
      S.said[k] = 1;
      if (t) this.say(S, t);
      return true;
    },

    // puts the car on the road and moves everything inside it
    cabin(dt, S, t) {
      const q = S.path.at(S.s, S.d, (S.q ||= {}));
      const off = Math.abs(S.d) > 3.8;
      const r = (off ? 0.028 : 0.006) * Math.min(1, S.v / 10);
      S.bump *= Math.exp(-dt * 5);
      const y = Math.sin(t * 21) * r * 0.35 + Math.sin(t * 13.7) * r * 0.5 + S.bump * 0.07 * Math.sin(t * 18);
      S.car.position.set(q.x, q.y + 0.05 + y, q.z);
      S.car.rotation.set(q.pitch, q.yaw - S.psi, 0, "YXZ");
      const lat = S.turn * S.v;
      S.roll = c7.ease(S.roll, c7.clamp(lat * 0.008, -0.06, 0.06), 4, dt);
      S.dive = c7.ease(S.dive, c7.clamp(-(S.acc || 0) * 0.006, -0.04, 0.05), 5, dt);
      S.inn.rotation.set(-S.dive + Math.sin(t * 17) * r * 0.3, 0, S.roll + Math.sin(t * 11) * r * 0.5);
      S.wheel.quaternion.copy(S.wq).multiply(new c7.T.Quaternion().setFromAxisAngle(new c7.T.Vector3(0, 1, 0), -S.st * 0.85));
      // dice and dog swing along
      S.sv += (-S.swing * 38 + lat * 1.7 + (S.acc || 0) * 0.3) * dt;
      S.sv *= Math.exp(-dt * 1.3);
      S.swing = c7.clamp(S.swing + S.sv * dt, -0.8, 0.8);
      S.dice.rotation.set((S.acc || 0) * 0.03, 0, S.swing);
      S.nv += (-S.nod * 160 + (Math.random() - 0.5) * 420 * r * 8 + (S.acc || 0) * 2) * dt;
      S.nv *= Math.exp(-dt * 2.2);
      S.nod = c7.clamp(S.nod + S.nv * dt, -0.4, 0.4);
      S.dog.rotation.set(S.nod, S.nod * 0.5, 0);
      const set = (i, v) => S.nd[i].m.quaternion.copy(S.nd[i].q).multiply(new c7.T.Quaternion().setFromAxisAngle(new c7.T.Vector3(0, 1, 0), ((220 - 260 * c7.clamp(v, 0, 1.02)) * Math.PI) / 180));
      set(0, (S.v * 3.6) / 160);
      set(1, S.fuel);
      set(2, S.temp);
      S.lookA = c7.ease(S.lookA || 0, -S.path.curv(S.s + 14) * 7 + S.st * -0.10 + (S.lookX || 0) - 0.05, 3, dt);
      S.head.rotation.set(-0.045 + S.dive * 0.4, S.lookA, -S.roll * 0.5 + 0, "YXZ");
      S.wife.rotation.y = Math.sin(t * 0.35) * 0.05;
      return q;
    },

    desert(dt, S, t) {
      // camels cross when you come near
      for (const c of S.camels) {
        if (!c.go && c.group - S.s < 105 && S.s < c.group + 20) c.go = true;
        const v = c.go ? (S.horn > 0 && Math.abs(c.s - S.s) < 45 ? 3.4 : 1.25) : 0;
        c.v = c7.ease(c.v, Math.abs(c.d) > 26 ? 0 : v, 1.5, dt);
        c.d += c.dir * c.v * dt;
        const q = S.path.at(c.s, c.d, (c.q ||= {}));
        const g = Math.abs(c.d) < 6 ? q.y + 0.03 : S.land.H.at(q.x, q.z);
        c.m.position.set(q.x, g, q.z);
        c.m.rotation.y = q.yaw - (c.dir * Math.PI) / 2;
        c.ph += c.v * dt * 2.3;
        c.legs.forEach((l, i) => l && (l.rotation.x = Math.sin(c.ph + (i === 0 || i === 3 ? 0 : Math.PI)) * 0.42 * Math.min(1, c.v)));
        c.m.visible = Math.abs(c.s - S.s) < 420;
      }
      for (const w of S.tum) {
        w.d += w.v * dt * (1 + S.storm);
        if (w.d > 45 || w.s < S.s - 15) {
          w.d = -40 - S.R() * 40;
          w.s = S.s + 30 + S.R() * 130;
        }
        const q = S.path.at(w.s, w.d, {});
        w.r += dt * w.v * 2;
        w.m.position.set(q.x, Math.max(q.y - 0.3, S.land.H.at(q.x, q.z)) + 0.4 + Math.abs(Math.sin(w.r * 0.7)) * 0.5, q.z);
        w.m.rotation.set(w.r * 0.3, q.yaw, -w.r, "YXZ");
      }
      for (const c of S.cars) {
        c.s -= c.v * dt;
        if (c.s < S.s - 120) c.s = S.s + 900 + S.R() * 500;
        c.g.visible = c.s - S.s < 700 && c.s < S.end - 40;
        if (c.g.visible) c.place();
      }
      for (const c of S.cans) if (!c.got) c.m.rotation.y += dt * 1.2;
      // storm
      const a = c7.smooth(STORM[0] - 10, STORM[0] + 90, S.s) * (1 - c7.smooth(STORM[1] - 120, STORM[1], S.s));
      S.storm = c7.ease(S.storm, a, 1.2, dt);
      const f = S.scene.fog;
      f.density = 0.00016 + S.storm * S.storm * 0.040;
      f.color.copy(S.fog0).lerp(new c7.T.Color(0.62, 0.40, 0.22), Math.min(1, S.storm * 1.6));
      S.sky.material.uniforms.over.value.set(0.36, 0.23, 0.125, Math.min(1, S.storm * 1.3));
      S.sun.intensity = 4.6 * (1 - S.storm * 0.8);
      S.scene.environmentIntensity = 1 - S.storm * 0.35;
      S.wall.mesh.visible = S.s < STORM[0] + 160 && S.s > STORM[0] - 1400;
      S.sand.mesh.visible = S.storm > 0.05;
      S.sand.U.amt.value = S.storm;
      S.sand.U.a.value = 0.5 * S.storm;
      const p = S.path.at(S.s, 0, {});
      S.sand.update(dt, { x: -p.tz * 17, y: -0.6, z: p.tx * 17 }, { x: p.tx * S.v, y: 0, z: p.tz * S.v });
      S.wall.update(dt);
      S.fx.update(dt);
      S.lods.forEach((g) => g.lod(S.car.position));
    },

    idle(t, S, dt) {
      S.acc = 0;
      this.cabin(dt, S, t);
      this.desert(dt, S, t);
      S.head.rotation.y = Math.sin(t * 0.3) * 0.28 - 0.1;
    },

    action(S) {
      if (S.phase === "drive") {
        S.horn = 1.2;
        c7.hud.say("TUUUT!", "", 700, "#ffd873");
      }
    },

    dir(S, dx, dy, repeat) {
      if (S.phase !== "fix" || repeat || S.hoodT > 0) return;
      const k = dx < 0 ? 0 : dx > 0 ? 1 : dy < 0 ? 2 : 3;
      if (k === S.seq[S.at]) {
        S.at++;
        S.wt = 1;
        S.shake = 0.15;
        if (S.at >= S.seq.length) {
          S.round++;
          S.heat = Math.max(0, S.heat - 0.08);
          if (S.round >= ROUNDS) {
            S.hoodT = 1.8;
            S.fixed = true;
            c7.hud.say("Gemaakt!", "Met een elastiekje en gevloek", 2200, "#a9e59a");
          } else {
            this.seq(S);
            c7.hud.say(["Slang vast", "Klem erop"][S.round - 1] + "!", `Stap ${S.round + 1} van ${ROUNDS}`, 900, "#a9e59a");
          }
        }
      } else {
        S.at = 0;
        S.shake = 0.7;
        S.heat = Math.min(1, S.heat + 0.05);
        c7.hud.say("Au, heet!", "Opnieuw", 700, "#ff8a7a");
        this.steam(S, 14, 2);
      }
    },

    seq(S) {
      S.seq = Array.from({ length: 4 + S.round }, () => (Math.random() * 4) | 0);
      S.at = 0;
    },

    steam(S, n, k = 1) {
      const p = S.car.localToWorld(new c7.T.Vector3(0.1, S.phase === "fix" ? 1.05 : 1.12, S.phase === "fix" ? -1.9 : -1.95));
      for (let i = 0; i < n; i++) S.fx.add({ x: p.x + (Math.random() - 0.5) * 0.3, y: p.y, z: p.z + (Math.random() - 0.5) * 0.3, vx: (Math.random() - 0.5) * 0.5 * k, vy: 0.8 + Math.random() * 1.0 * k, vz: (Math.random() - 0.5) * 0.5 * k, life: 1.2 + Math.random(), size: 0.10, grow: 0.55, a: S.phase === "fix" ? 0.22 : 0.4, col: [1.3, 1.3, 1.3], cell: (Math.random() * 4) | 0 });
    },

    crash(S, why) {
      if (S.back > 0 || S.safe > 0) return;
      S.lives--;
      S.why = why;
      S.back = 1.6;
      S.shake = 1.8;
      S.bump = 2;
      c7.flash(0.9, 0.12, 0.05, 0.45);
      c7.hud.say("BOEM!", why, 1500, "#ff8a7a");
      this.say(S, ["Ik zei het toch!", "Zal IK rijden?", "Mijn moeder had gelijk."][S.lives] || "");
    },

    update(dt, S, t) {
      const inp = c7.ride();
      const u = c7.post.u;
      S.talkT -= dt;
      S.horn -= dt;
      S.safe -= dt;
      if (S.phase !== "drive") return this.repair(dt, S, t);
      this.desert(dt, S, t);
      if (S.back > 0) {
        S.back -= dt;
        S.v *= Math.exp(-dt * 3.5);
        S.acc = -4;
        u.fade.value = c7.smooth(0.9, 0.35, S.back);
        this.cabin(dt, S, t);
        if (S.back <= 0) {
          if (S.lives <= 0) return G.c7level8.lose(`${S.why}. De auto is total loss en je vrouw belt haar moeder.`, 0.3);
          S.s = Math.max(20, S.s - 22);
          S.d = 1.8;
          S.psi = S.st = 0;
          S.v = 5;
          S.safe = 3;
          for (const c of S.cars) if (Math.abs(c.s - S.s) < 60) c.s += 200;
          c7.hud.say(`Nog ${S.lives} ${S.lives === 1 ? "kans" : "kansen"}`, S.why, 1600, "#ffd873");
        }
        return;
      }
      u.fade.value = Math.max(0, u.fade.value - dt * 1.8);
      const off = Math.abs(S.d) > 3.8;
      const empty = S.fuel <= 0;
      const hot = S.said.hot && !S.fixed;
      const vmax = hot ? c7.lerp(22, 0, c7.smooth(PECH - 40, PECH, S.s)) : off ? 11 : 27;
      const v0 = S.v;
      let a = empty || hot ? 0 : inp.gas * 5.2 * Math.max(0, 1 - (S.v / vmax) ** 2);
      a -= inp.brake * 9 + (inp.gas ? 0 : 0.5 + S.v * 0.03) + (S.v > vmax ? (S.v - vmax) * 1.2 : 0) + (empty ? 1.2 : 0);
      S.v = Math.max(0, S.v + a * dt);
      S.acc = (S.v - v0) / Math.max(dt, 1e-3);
      S.st = c7.ease(S.st, inp.steer, inp.steer ? 3.6 : 6, dt);
      const k = S.path.curv(S.s + S.v * 0.2);
      const w = c7.clamp((S.v * Math.tan(S.st * (0.55 / (1 + S.v * 0.13)))) / 2.5, -6.5 / Math.max(S.v, 3), 6.5 / Math.max(S.v, 3)) + k * S.v * 0.72;
      S.turn = w;
      const ds = (S.v * Math.cos(S.psi)) / Math.max(0.4, 1 - k * S.d);
      S.s += ds * dt;
      S.d += S.v * Math.sin(S.psi) * dt + S.storm * (0.9 + Math.sin(t * 0.8) * 1.1) * dt * Math.min(1, S.v / 8);
      S.psi += (w - S.path.curv(S.s) * ds) * dt;
      S.psi *= Math.exp(-dt * (inp.steer ? 0.15 : 1.4));
      if (!inp.steer && S.v > 2) S.psi = c7.ease(S.psi, c7.clamp((1.8 - S.d) * 0.05, -0.1, 0.1), 1.6, dt);
      S.psi = c7.clamp(S.psi, -0.7, 0.7);
      if (Math.abs(S.d) > 9) {
        S.d = Math.sign(S.d) * 9;
        S.psi *= -0.4;
        S.v *= Math.exp(-dt * 4);
        S.bump = 1;
      }
      const q = this.cabin(dt, S, t);

      // petrol
      const gone = S.fuel;
      S.fuel = Math.max(0, S.fuel - (ds * dt * (1 + (S.v / 25) ** 2 * 0.55) * (off ? 1.35 : 1)) / 2300 - dt * 0.0004);
      if (gone > 0.2 && S.fuel <= 0.2) this.say(S, "Het lampje brandt. HET LAMPJE BRANDT.");
      if (empty && S.v < 0.15) G.c7level8.lose("De tank is leeg, midden in de woestijn. Je vrouw kijkt je aan. Je had de rode jerrycans moeten pakken.", 1);
      for (const c of S.cans)
        if (!c.got && Math.abs(c.s - S.s - 1) < 2.6 && Math.abs(c.d - S.d) < 2.5) {
          c.got = 1;
          c.m.visible = false;
          S.fuel = Math.min(1, S.fuel + 0.45);
          c7.flash(1, 0.8, 0.3, 0.2);
          c7.hud.say("+ Benzine!", "", 1000, "#a9e59a");
        }
      // dust behind and beside the car
      if (S.v > 4 && Math.random() < dt * (off ? 40 : 6)) {
        const p = S.path.at(S.s - 1, S.d + (Math.random() < 0.5 ? -1.1 : 1.1), {});
        S.fx.add({ x: p.x, y: p.y + 0.2, z: p.z, vy: 0.7, life: 1.4, size: 0.35, grow: 1.6, a: 0.3, col: [1.1, 0.82, 0.55], cell: 13 });
      }
      // others
      for (const c of S.camels) if (Math.abs(c.s - S.s - 1.4) < 2.4 && Math.abs(c.d - S.d) < 1.9 && S.v > 1.2) {
        this.crash(S, "Tegen een kameel. Hij spuugt op je voorruit");
        c.d += c.dir * 3;
      }
      for (const c of S.cars) if (c.hit(S.s + 0.5, S.d, 4.2, 1.8)) this.crash(S, "Frontaal op een tegenligger");

      // the story along the way
      if (S.s > 330) this.once(S, "a", "Volgens de kaart is hier een meer.");
      if (S.s > 690 && this.once(S, "k", "Kijk! Kamelen! Wat LIEF!")) c7.hud.say("Kamelen op de weg!", "Remmen · spatie = toeteren", 2600, "#ffd873");
      if (S.s > 1080) this.once(S, "b", "Mooi hè, die boog. Rij eens wat zachter.");
      S.temp = c7.ease(S.temp, hot || (S.s > 1240 && !S.fixed) ? 1.02 : 0.42, 0.25, dt);
      if (S.s > PECH - 170 && !S.fixed && this.once(S, "hot", "Schat… hoort er stoom uit de motor te komen?")) c7.hud.say("De motor kookt!", "", 2400, "#ff5a48");
      if (S.said.hot && !S.fixed && Math.random() < dt * 40) this.steam(S, 1);
      if (S.said.hot && !S.fixed && S.v < 0.3) {
        S.phase = "stop";
        S.hoodT = 1.6;
        S.acc = 0;
      }
      if (S.s > STORM[0] - 330 && this.once(S, "s", "Wat is dat bruine daar in de verte?")) c7.hud.say("ZANDSTORM!", "Volg de witte paaltjes met rode lampjes", 3400, "#ffc070");
      if (S.s > STORM[0] + 260) this.once(S, "s2", "Ik zie niks. ZIE JIJ IETS?");
      if (S.s > STORM[1] + 10) this.once(S, "s3", "Er zit zand in mijn koffie.");
      if (S.s > S.end - 640) this.once(S, "m", "Een motel! Met een zwembad!");
      u.rush.value = c7.clamp((S.v - 18) / 30, 0, 0.25);
      if (S.s > S.end) {
        c7.hud.say("Oase Motel!", "“Volgend jaar gaan we gewoon naar Zeeland.”", 3600, "#ffd873");
        G.c7level8.win(3.8);
      }
      return q;
    },

    repair(dt, S, t) {
      const u = c7.post.u;
      this.desert(dt, S, t);
      S.v = 0;
      S.acc = 0;
      if (S.phase === "stop") {
        S.hoodT -= dt;
        this.cabin(dt, S, t);
        if (Math.random() < dt * 40) this.steam(S, 1);
        u.fade.value = c7.smooth(0.6, 0.0, S.hoodT);
        if (S.hoodT <= 0) {
          S.phase = "fix";
          S.hoodT = 0;
          S.round = 0;
          this.seq(S);
          S.inn.visible = false;
          S.bay.visible = true;
          S.car.add(S.cam);
          this.say(S, "Weet jij hoe dat moet, een motor maken?");
          c7.hud.say("Repareren!", "Druk de pijltjes in de goede volgorde", 2400, "#ffd873");
        }
        return;
      }
      u.fade.value = Math.max(0, u.fade.value - dt * 1.6);
      // bent over the engine
      S.wt = Math.max(0, (S.wt || 0) - dt * 3.2);
      const k = Math.sin(Math.min(1, S.wt) * Math.PI);
      S.cam.position.set(Math.sin(t * 0.7) * 0.012, 1.80 + Math.sin(t * 0.9) * 0.008, -2.50);
      S.cam.rotation.set(-0.98, Math.PI, 0, "YXZ");
      // the camera looks back over the car, so the hand comes from this side
      S.wr.position.set(-0.02, 0.17 + (1 - k) * 0.06, -0.62 + k * 0.05);
      S.wr.rotation.set(0.42, Math.PI - 0.25 + k * 0.55, 0, "YXZ");
      S.hose.rotation.x = S.fixed ? 0 : 0.08 + Math.sin(t * 25) * 0.012 * (ROUNDS - S.round);
      S.heat = Math.min(1, S.heat + dt / 55);
      if (Math.random() < dt * (S.fixed ? 2 : 24 - S.round * 7)) this.steam(S, 1);
      if (S.heat >= 1) G.c7level8.lose("Je stond te lang in de brandende zon te klungelen. Zonnesteek.", 0.6);
      if (S.fixed) {
        S.hoodT -= dt;
        u.fade.value = c7.smooth(0.5, 0.0, S.hoodT);
        if (S.hoodT <= 0) {
          S.phase = "drive";
          S.bay.visible = false;
          S.inn.visible = true;
          S.head.add(S.cam);
          S.cam.position.set(0, 0, 0);
          S.cam.rotation.set(0, 0, 0);
          S.temp = 0.5;
          this.say(S, "Oké, ik ben onder de indruk. Een beetje.");
          c7.hud.say("Rijden maar!", "", 1500, "#a9e59a");
        }
      }
    },

    after(dt, S, over) {
      if (!S.ended.win) return;
      const t = c7.U.time.value;
      S.v = Math.max(0, S.v - 7 * dt);
      S.s += S.v * dt;
      S.d = c7.ease(S.d, 4.4, 1, dt);
      S.psi = c7.ease(S.psi, 0, 3, dt);
      S.st = c7.ease(S.st, 0.1, 3, dt);
      S.acc = S.v > 0 ? -5 : 0;
      S.lookX = -0.75 * c7.smooth(0.4, 1.8, over);
      this.cabin(dt, S, t);
      this.desert(dt, S, t);
    },

    draw(ctx, S) {
      const H = c7.hud;
      if (S.talkT > 0) {
        ctx.globalAlpha = Math.min(1, S.talkT * 2);
        const s = `Je vrouw: “${S.talk}”`;
        ctx.font = "italic 600 13px 'Segoe UI', Roboto, sans-serif";
        const w = ctx.measureText(s).width;
        H.panel(ctx, G.W / 2 - w / 2 - 12, G.H - 66, w + 24, 26, 0.62);
        ctx.fillStyle = "#ffe9b0";
        ctx.textAlign = "center";
        ctx.fillText(s, G.W / 2, G.H - 49);
        ctx.globalAlpha = 1;
      }
      if (S.phase === "fix") {
        H.bar(ctx, G.W / 2 - 90, 32, 180, "ZONNESTEEK", S.heat, S.heat > 0.7 ? "#ff5a48" : "#ffb040", S.heat > 0.8);
        if (S.fixed) return;
        const n = S.seq.length;
        H.panel(ctx, G.W / 2 - n * 27 - 10, 162, n * 54 + 20, 62, 0.6);
        S.seq.forEach((k, i) => {
          const x = G.W / 2 - n * 27 + 27 + i * 54;
          ctx.fillStyle = i < S.at ? "rgba(110,200,120,0.55)" : i === S.at ? "rgba(255,216,115,0.35)" : "rgba(255,255,255,0.10)";
          ctx.beginPath();
          ctx.roundRect(x - 23, 170, 46, 46, 8);
          ctx.fill();
          H.text(ctx, KEYS[k], x, 203, 28, i < S.at ? "#c9f0c0" : "#fff");
        });
        H.text(ctx, `Stap ${S.round + 1} van ${ROUNDS}`, G.W / 2, 242, 13, "#e8e4dc");
        return;
      }
      H.bar(ctx, 24, 28, 130, `BENZINE ${Math.round(S.fuel * 100)}%`, S.fuel, S.fuel > 0.3 ? "#7fd18a" : "#ffb040", S.fuel < 0.2);
      H.panel(ctx, 16, 50, 146, 26);
      for (let i = 0; i < LIVES; i++) {
        ctx.globalAlpha = i < S.lives ? 1 : 0.25;
        H.text(ctx, "🚙", 40 + i * 32, 69, 15);
      }
      ctx.globalAlpha = 1;
      H.bar(ctx, G.W - 168, 28, 148, `MOTEL nog ${Math.max(0, (S.end - S.s) / 1000).toFixed(1)} km`, S.s / S.end, "#c9a46a");
      const c = S.cans.find((x) => !x.got && x.s > S.s && x.s - S.s < 170);
      if (c) H.text(ctx, `⛽ ${Math.round(c.s - S.s)} m · ${c.d > 0 ? "rechts" : "links"} op de weg`, G.W / 2, 34, 14, "#ffb0a0");
      if (S.t < 8) H.hint(ctx, "↑ gas  ·  ↓ remmen  ·  ← → sturen  ·  spatie = toeteren");
    },
    status: (S) => `Woestijn · benzine ${Math.round(S.fuel * 100)}%`,
  });
})();
