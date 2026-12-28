// Chapter 8, level 9 (69 years): the laboratory. Power on, the flame thrower, a sample, and then
// patient zero: fire hardly hurts him, unless the ultraviolet lamps have burnt his skin open first.
(() => {
  const c7 = G.c7;
  const H = c7.hud;
  const R = Math.random;
  const { sin, cos, abs, PI } = Math;
  const HP = 1200;
  const UVR = 3.4; // how wide a lamp shines
  const UVT = 4.6; // seconds it burns
  const COOL = 9; // seconds before it can burn again

  G.c8level9 = c7.fpsLevel({
    title: "Level 9: Het laboratorium (69 jaar)",
    intro: `Hier is het allemaal begonnen. Ergens onder dit eiland staat de machine die een <b>geneesmiddel</b> kan maken.<br>
      Zet de <b>stroom</b> aan, haal de <b>vlammenwerper</b> en pak het <b>monster</b> uit de kweekkamer. Daarna moet je langs <b>Patiënt Nul</b>.<br>
      <b>spatie</b> = slaan of vuur · <b>1 2 3</b> = ander wapen · <b>G</b> = hendel van een uv-lamp · <b>F</b> = zaklamp · <b>Shift</b> = rennen.`,
    next: "c8level10",
    needs: { tex: ["z_lino", "z_stuc", "z_plafond", "z_tegel", "z_staal", "z_dek", "concrete", "fabric", "wood", "leather"], packs: ["z_level9", "z_lab", "z_los", "z_wapens", "z_bloed", "z_nul", "z_henk", "z_dokter", "z_broeder", "z_zuster", "z_arbeider", "z_zakenman", "z_dikke"] },
    far: 90,

    build(S) {
      const T = c7.T;
      c7.indoor(S, { density: 0.011, fog: [0.006, 0.011, 0.010], expo: 1.9, sat: 0.98 });
      c7.house(S, "z_level9", { light: 0, light2: 1 });
      const P = S.spots;
      S.nav.boxes.push({ x0: -1.75, x1: 1.75, z0: -26.8, z1: -25.7, h: 1.0, on: true });
      S.gore = new c7.Gore(S);
      S.horde = new c7.Horde(S, { blob: true, dmg: 11, maxAttack: 2, reach: 1.45 });
      S.me = new c7.Fps(S, { arms: ["stok", "geweer", "vlam"], extra: ["lamp"], lamp: 32, lampOff: true, heal: 6 });
      const door = (x, z, ax, w, o) => new c7.Door(S, { x, z, ax, w, ...o });
      S.doors = {
        sluis: door(0, 26.07, "z", 1.6, { double: true, model: "staaldeur", ang: 1.65 }),
        werk: door(-1.57, 12.6, "x", 1.4, { model: "staaldeur", ang: 1.7 }),
        hal: door(0, 8.07, "z", 2.4, { double: true, model: "staaldeur", ang: 1.65, speed: 1.6 }),
        kern: door(0, -18.07, "z", 1.8, { double: true, model: "staaldeur", ang: 1.65, speed: 1.6 }),
        cel0: door(-7.07, P.cel[0][1], "x", 1.2, { model: "staaldeur", ang: -1.7, speed: 1.4 }),
        cel1: door(-7.07, P.cel[1][1], "x", 1.2, { model: "staaldeur", ang: -1.7, speed: 1.1 }),
        cel2: door(-7.07, P.cel[2][1], "x", 1.2, { model: "staaldeur", ang: -1.7, speed: 1.8 }),
      };
      const f = S.me;
      const A = (S.loot = new c7.Loot(S));
      S.L = {
        vlam: A.add({ pack: "z_wapens", model: "vlam", x: P.vlam[0], z: P.vlam[1] + 0.35, up: 1.15, scale: 1.0, r: 1.6, got: () => this.got(S, "vlam") }),
        monster: A.add({ model: "ampul", x: P.monster[0], z: P.monster[1], up: 1.15, scale: 3.0, r: 1.35, col: [0.2, 0.75, 0.35], got: () => this.got(S, "monster") }),
      };
      const gas = (q) => ((f.ammo.vlam = Math.min(100, (f.ammo.vlam || 0) + 60)), (q.back = 20), H.say("Gasfles", "+60 brandstof", 1000, "#ffb070"));
      S.gas = P.gas.map(([x, z]) => A.add({ pack: "z_lab", model: "gasfles", x, z, up: 0.35, scale: 0.8, r: 1.2, col: [0.6, 0.25, 0.1], if: () => (f.ammo.vlam || 0) < 99 && f.arms.includes("vlam"), got: gas }));
      const kit = (q) => ((f.hp = Math.min(100, f.hp + 50)), (q.back = 40), H.say("EHBO-koffer", "+50 gezondheid", 1100, "#9fe8a8"));
      S.kit = P.ehbo.map(([x, z]) => A.add({ model: "ehbo", x, z, up: 0.6, r: 1.25, col: [0.5, 0.2, 0.18], if: () => f.hp < 96, got: kit }));
      for (const [x, z] of P.hagel) A.add({ model: "patronen", x, z, up: 1.0, scale: 1.4, r: 1.5, got: () => ((f.stock.geweer += 8), H.say("+8 patronen", "", 1000, "#ffd98a")) });

      // glass and green water
      const glass = (r, h, a) => {
        const g = S.track(new T.CylinderGeometry(r, r, h, 40, 1, true));
        const m = S.track(new T.MeshStandardMaterial({ color: 0xbfe8d8, roughness: 0.04, metalness: 0, transparent: true, opacity: a, depthWrite: false, side: T.DoubleSide, envMapIntensity: 1.6 }));
        return new T.Mesh(g, m);
      };
      const water = (r, h) => {
        const g = S.track(new T.CylinderGeometry(r, r, h, 32, 1));
        const m = S.track(new T.MeshBasicMaterial({ color: new T.Color(0.015, 0.16, 0.06), transparent: true, opacity: 0.5, depthWrite: false }));
        return new T.Mesh(g, m);
      };
      S.tanks = P.tanks.map(([x, z]) => {
        const g = new T.Group();
        const a = glass(0.575, 2.16, 0.22);
        const b = water(0.55, 2.0);
        a.renderOrder = 5;
        b.renderOrder = 4;
        b.position.y = -0.06;
        g.add(b, a);
        g.position.set(x, 1.55, z);
        S.scene.add(g);
        return { g, x, z };
      });
      const [tx, tz] = P.tank;
      c7.thing(S, "z_lab", "tankvoet", tx, 0, tz);
      S.shards = c7.thing(S, "z_lab", "scherven", tx, 0, tz);
      S.big = new T.Group();
      const a = glass(1.62, 3.62, 0.24);
      const b = water(1.58, 3.4);
      a.renderOrder = 5;
      b.renderOrder = 4;
      b.position.y = -0.08;
      S.big.add(b, a);
      S.big.position.set(tx, 2.38, tz);
      S.scene.add(S.big);
      c7.thing(S, "z_lab", "machine", P.machine[0], 0, P.machine[1]);

      // the ultraviolet lamps: a frame high up, a cone of light, a ring on the floor and a lever
      const cv = (w, h, fn) => {
        const c = document.createElement("canvas");
        c.width = w;
        c.height = h;
        fn(c.getContext("2d"), w, h);
        return S.track(new T.CanvasTexture(c));
      };
      const ring = cv(256, 256, (x) => {
        const g = x.createRadialGradient(128, 128, 20, 128, 128, 126);
        g.addColorStop(0, "rgba(120,60,255,0.30)");
        g.addColorStop(0.80, "rgba(120,60,255,0.22)");
        g.addColorStop(0.90, "rgba(190,140,255,0.95)");
        g.addColorStop(1, "rgba(120,60,255,0)");
        x.fillStyle = g;
        x.fillRect(0, 0, 256, 256);
      });
      const beam = cv(8, 128, (x) => {
        const g = x.createLinearGradient(0, 0, 0, 128);
        g.addColorStop(0, "rgba(150,90,255,0.75)");
        g.addColorStop(1, "rgba(110,50,255,0.02)");
        x.fillStyle = g;
        x.fillRect(0, 0, 8, 128);
      });
      const add = (map, side) => new T.MeshBasicMaterial({ map, transparent: true, depthWrite: false, blending: T.AdditiveBlending, side: side || T.FrontSide, opacity: 0, fog: false });
      const rg = S.track(new T.PlaneGeometry(UVR * 2, UVR * 2).rotateX(-PI / 2));
      const bg = S.track(new T.CylinderGeometry(0.75, UVR * 0.92, 4.9, 36, 1, true));
      S.uv = P.uv.map(([ux, z], i) => {
        const x = Math.sign(ux) * 10.4;
        const [hx, hz, hr] = P.hendel[i];
        const lamp = c7.thing(S, "z_lab", "uvlamp", x, 4.95, z);
        const box = c7.thing(S, "z_lab", "kastje", hx, 0, hz, hr);
        const h = c7.thing(S, "z_lab", "hendel", 0, 1.25, 0.12);
        box.add(h);
        const own = [];
        for (const g of [lamp, box]) g.traverse((o) => {
          if (o.isMesh && /^uv/.test(o.material.name)) {
            o.material = o.material.clone();
            own.push(o.material);
          }
        });
        const r = new T.Mesh(rg, S.track(add(ring)));
        r.position.set(x, 0.02 + i * 0.001, z);
        const c = new T.Mesh(bg, S.track(add(beam, T.DoubleSide)));
        c.position.set(x, 2.45, z);
        r.renderOrder = c.renderOrder = 7;
        S.scene.add(r, c);
        // where you stand to pull it
        return { x, z, hx, hz, sx: hx - Math.sign(hx) * 0.75, sz: hz, h, r, c, own, on: 0, cool: 0 };
      });
      S.pl = new T.PointLight(new T.Color(0.42, 0.16, 1.0), 0, 13, 1.4);
      S.pl.position.set(0, 3.4, 0);
      S.scene.add(S.pl);

      S.henk = new c7.Friend(S, "henk", {});
      const bl = c7.pack("z_bloed").img.spat;
      S.drops = new c7.Particles(S, { max: 700, img: bl, grid: 4, near: 0.35, order: 7 });
      S.lite = new c7.Particles(S, { max: 260, img: bl, grid: 4, add: true, near: 0.3, order: 8 });
      this.reset(S);
      c7.roomEnv(S, 0, 1.5, 14, 1);
    },

    reset(S) {
      const P = S.spots;
      const Z = S.horde;
      const f = S.me;
      Z.clear();
      S.gore.clear();
      S.drops.clear();
      S.lite.clear();
      S.loot.reset();
      f.arms = ["stok", "geweer"];
      f.put(...P.start);
      f.stock = { geweer: 12 };
      f.ammo.vlam = 100;
      f.gas = false;
      for (const d of Object.values(S.doors)) d.set(0);
      Object.assign(S.henk, { x: -0.95, z: 27.0, y: 0, yaw: PI, state: "mens", vx: 0, vz: 0 });
      Object.assign(S, { step: 0, hold: 0, have: {}, lamps: 0, said: 0, boss: null, bossT: 0, wave: 0, done: 0, pull: null, alarm: 0 });
      S.lk.value = 0.012;
      S.lk2.value = 1;
      for (const k of S.tanks) (k.g.visible = true), (k.q = null);
      S.big.visible = true;
      S.shards.visible = false;
      for (const u of S.uv) Object.assign(u, { on: 0, cool: 0 });
      const add = (n, x, z, o = {}) => Z.add(n, { x, z, hp: 82, speed: 0.75 + R() * 0.3, yaw: R() * 6.28, see: 6, ...o });
      add("dokter", 0.5, 16.2, { see: 6.5, yaw: PI });
      add("broeder", 5.4, 19.6, { see: 5 });
      add("dokter", 9.4, 23.2, { see: 5.5 });
      add("arbeider", -4.2, 21.2, { see: 5 });
      // the cells: awake as soon as the locks open
      add("zakenman", -10.4, 18.9, { cel: 0, see: 0 });
      add("dikke", -10.2, 21.2, { cel: 1, see: 0, hp: 190, r: 0.42, speed: 0.6, dmg: 15 });
      add("broeder", -10.0, 24.6, { cel: 2, see: 0 });
      add("arbeider", -9.6, 13.2, { werk: true, see: 5 });
      add("arbeider", -4.6, 10.6, { werk: true, see: 5 });
      add("dokter", 9.2, 15.0, { kweek: true, see: 5 });
      // the ones in the growing tanks
      const N = ["zuster", "zakenman", "broeder", "dokter", "arbeider", "zuster"];
      S.tanks.forEach((k, i) => {
        k.q = add(N[i], k.x, k.z, { tank: i, state: "idle", y: 0.52, fly: true, ghost: true, see: 0, yaw: k.z < 10 ? PI : PI / 2, ai: (q) => (q.y = 0.60 + 0.05 * sin(c7.U.time.value * 0.9 + i)) });
        k.q.y = 0.6;
        k.q.place();
      });
      // patient zero, asleep
      const [tx, tz] = P.tank;
      S.boss = add("nul", tx, tz, { boss: true, hp: HP, armor: 0.06, fireK: 0.07, scale: 1.46, r: 0.42, aimY: 1.2, see: 0, fly: true, ghost: true, yaw: PI, mode: "tank", T: 0, chT: 6, speed: 1.7, lean: 0.24, turn: 2.6, ai: (q, dt, p) => this.nul(S, q, dt, p) });
      S.boss.y = 0.62;
      S.boss.place();
      this.doel(S);
      S.goalFor = null;
      S.onDead = c7.bitten(L, S.step >= 0 ? ["Je bent nu proefpersoon nummer 1 tot en met 6.", "Patiënt Nul heeft één patiënt erbij.", "Het lab zoekt nieuwe stagiairs. En nieuwe opa’s."] : []);
    },
    begin(S) {
      S.me.light(true);
      H.say("Henk: “Ik bewaak de uitgang. En mijn rug.”", "Het is donker. Zoek de stroomkast in de controlekamer!", 4200, "#bfe0ff");
    },

    doel(S) {
      const P = S.spots;
      const f = S.me;
      const D = S.doors;
      S.goal =
        S.step === 0
          ? D.sluis.want < 0.5 ? { x: 0, z: 26.9, label: "Naar binnen" } : { x: P.stroom[0], z: P.stroom[1], label: "Stroomkast" }
          : S.step === 1
            ? { x: P.vlam[0], z: P.vlam[1] + 0.9, label: "Vlammenwerper (werkplaats)" }
            : S.step === 2
              ? { x: P.monster[0], z: P.monster[1], label: "Het monster (kweekkamer)" }
              : S.step === 3
                ? { x: 0, z: 5.6, label: "Hal 0. Rustig aan…" }
                : S.step === 5
                  ? { x: P.machine[0], z: P.machine[1] + 1.15, label: "De machine!" }
                  : null;
      if (S.step === 4) {
        // the lever that is ready, away from him and with him on the far side of the lamp
        const b = S.boss;
        let best = null;
        let bs = 1e9;
        for (const u of S.uv) {
          const s = Math.hypot(u.sx - f.x, u.sz - f.z) + u.cool * 2.2 + (Math.hypot(u.sx - b.x, u.sz - b.z) < Math.hypot(u.sx - f.x, u.sz - f.z) + 1 ? 8 : 0) + (u === S.uvGo ? -4 : 0);
          if (s < bs) ((bs = s), (best = u));
        }
        S.uvGo = best;
        S.goal = b.mode === "uv" ? { x: b.x, z: b.z, label: "NU! Vuur!", direct: true } : { x: best.sx, z: best.sz, label: "Hendel van een uv-lamp" };
      }
    },
    got(S, n) {
      const f = S.me;
      S.have[n] = true;
      if (n === "vlam") {
        f.arms.push("vlam");
        f.pick("vlam");
        f.ammo.vlam = 100;
        S.step = 2;
        H.say("DE VLAMMENWERPER!", "Houd spatie ingedrukt. Gasflessen vullen hem bij", 3200, "#ffb070");
        for (const [k, x, z] of [["arbeider", 0.3, 9.6], ["dokter", -0.4, 10.6]]) S.horde.add(k, { x, z, hp: 82, speed: 0.95, awake: true });
      } else {
        S.step = 3;
        S.alarm = 1;
        S.shake = 1.2;
        H.say("Het monster!", "Achter je springen de tanks! Daarna: naar de grote hal", 3600, "#9fe8a8");
        [0, 2, 4, 5].forEach((i, j) => ((S.tanks[i].burst = 0.5 + j * 0.8)));
        S.doors.hal.go(1);
      }
      this.doel(S);
    },
    // glass and green water all over the place
    splash(S, x, z, r, h, n) {
      for (let i = 0; i < n; i++) {
        const a = R() * 6.28;
        const c = cos(a);
        const s = sin(a);
        const v = 1.5 + R() * 3.5;
        S.drops.add({ x: x + c * r, y: 0.5 + R() * h, z: z + s * r, vx: c * v, vy: R() * 2.4, vz: s * v, grav: 9, life: 0.6 + R() * 0.7, size: 0.05 + R() * 0.10, grow: 0.25, st: 0.03, col: [0.16, 0.50, 0.26], a: 0.8, cell: 4 + ((R() * 4) | 0) });
        if (i % 3 === 0) S.drops.add({ x: x + c * r, y: 0.5 + R() * h, z: z + s * r, vx: c * v * 1.4, vy: 1 + R() * 3, vz: s * v * 1.4, grav: 9, life: 0.7 + R() * 0.5, size: 0.02 + R() * 0.03, st: 0.02, col: [0.8, 1.1, 1.0], a: 0.95, cell: 10 });
      }
    },

    // ---------------------------------------------------------------- patient zero
    nul(S, q, dt, p) {
      q.T += dt;
      const go = (m) => ((q.mode = m), (q.T = 0));
      q.kx = q.kz = 0;
      const [tx, tz] = S.spots.tank;
      if (q.mode === "tank") {
        q.vx = q.vz = 0;
        q.y = 0.62 + 0.06 * sin(c7.U.time.value * 0.7);
        return;
      }
      const f = p || { x: tx, z: tz + 6 };
      const dx = f.x - q.x;
      const dz = f.z - q.z;
      const l = Math.hypot(dx, dz) || 1;
      const face = (k) => {
        const w = Math.atan2(-dx, -dz) - q.yaw;
        q.yaw += c7.clamp(Math.atan2(sin(w), cos(w)), -k * dt, k * dt);
      };
      const stop = (k = 8) => ((q.vx *= Math.exp(-dt * k)), (q.vz *= Math.exp(-dt * k)));
      if (q.mode === "uit") {
        // out of the tank, onto the floor in front of you
        const k = Math.min(1, q.T / 0.55);
        q.state = "loop";
        const d = Math.hypot(f.x - tx, f.z - tz) || 1;
        const r = 2.85 * k;
        q.x = tx + ((f.x - tx) / d) * r;
        q.z = tz + ((f.z - tz) / d) * r;
        q.y = 0.62 * (1 - k) + sin(k * PI) * 0.5;
        q.vx = q.vz = 0;
        if (k >= 1) {
          q.y = 0;
          q.fly = q.ghost = false;
          q.awake = true;
          S.shake = 2;
          go("brul");
          H.say("PATIËNT NUL IS WAKKER", "Vuur doet hem bijna niets. Ga bij een hendel aan de muur staan en trek eraan (G) als hij onder de lamp loopt!", 5200, "#c9a0ff");
        }
        return;
      }
      if (q.mode === "brul") {
        q.state = "brul";
        stop();
        face(3);
        if (q.T < 1.4) S.shake = Math.max(S.shake, 0.45);
        if (q.T > 1.6) go("loop");
        return;
      }
      if (q.mode === "uv") {
        q.state = "pijn";
        stop();
        q.armor = 0.6;
        q.fireK = 0.85;
        q.hp -= 27 * dt;
        if (q.hp <= 0) return S.horde.kill(q, 0, 0, 1);
        const u = q.lamp;
        if (u.on <= 0) {
          q.armor = 0.06;
          q.fireK = 0.07;
          q.chT = 4;
          go("brul");
          q.T = 0.7;
        }
        return;
      }
      if (q.mode === "duizel") {
        q.state = "pijn";
        stop();
        if (q.T > 1.5) go("loop");
        return;
      }
      if (q.mode === "aanloop") {
        q.state = "brul";
        stop();
        face(4);
        if (q.T > 0.95) {
          go("storm");
          q.cx = -sin(q.yaw);
          q.cz = -cos(q.yaw);
          q.hitP = false;
        }
        return;
      }
      if (q.mode === "storm") {
        q.state = "loop";
        q.runner = true;
        q.vx = q.cx * 7.0;
        q.vz = q.cz * 7.0;
        const w = S.nav.ray(q.x, q.z, q.cx, q.cz, 1.0, true);
        if (!q.hitP && l < 1.5) {
          q.hitP = true;
          p?.hurt?.(17, q);
          S.shake = 1.6;
        }
        if (w || q.T > 1.7) {
          q.runner = false;
          q.vx = q.vz = 0;
          q.chT = 7 + R() * 3;
          if (w) {
            S.shake = 1.8;
            for (let i = 0; i < 16; i++) S.me.smoke.add({ x: w.x, y: 0.4 + R() * 2, z: w.z, vx: (R() - 0.5) * 2, vy: R() * 1.2, vz: (R() - 0.5) * 2, life: 0.9, size: 0.2, grow: 0.8, spin: R(), col: [0.35, 0.34, 0.32], a: 0.4, cell: i % 4 });
            H.say("BAM! Hij is even duizelig", "", 1100, "#ffd98a");
            go("duizel");
          } else go("loop");
        }
        return;
      }
      if (q.mode === "sla") {
        q.state = "pak";
        q.atk = q.T * 0.85;
        stop(5);
        face(q.T < 0.6 ? 3 : 0.6);
        if (!q.done && q.atk > 0.62) {
          q.done = true;
          S.shake = Math.max(S.shake, 0.5);
          if (l < 2.35) p?.hurt?.(12, q);
        }
        if (q.atk > 1.25) {
          q.cool = 1.3;
          go("loop");
        }
        return;
      }
      // walking after you
      q.state = "loop";
      q.chT -= dt;
      let gx = dx / l;
      let gz = dz / l;
      const see = S.nav.clear(q.x, q.z, f.x, f.z);
      if (!see) {
        const n = S.nav.dir(q.x, q.z, (q.f ||= {}), S.nav.d);
        if (n.ok) ((gx = n.x), (gz = n.z));
      }
      const w = Math.atan2(-gx, -gz) - q.yaw;
      q.yaw += c7.clamp(Math.atan2(sin(w), cos(w)), -q.turn * dt, q.turn * dt);
      const v = l < 1.6 ? 0 : q.speed * (1 + 0.25 * (1 - q.hp / HP));
      q.vx = c7.ease(q.vx, gx * v, 5, dt);
      q.vz = c7.ease(q.vz, gz * v, 5, dt);
      if (l < 1.95 && q.cool <= 0) {
        q.done = false;
        go("sla");
      } else if (q.chT < 0 && see && l > 4.2 && l < 13) {
        go("aanloop");
        H.say("Hij gaat aanvallen!", "Spring opzij!", 1000, "#ff7a5a");
      }
    },
    // the lamps: burning, cooling down, and the light they give
    lamp(S, dt, t) {
      const b = S.boss;
      const alive = S.step === 4;
      let hot = null;
      for (const u of S.uv) {
        u.on = Math.max(0, u.on - dt);
        if (u.on <= 0) u.cool = Math.max(0, u.cool - dt);
        const under = b && Math.hypot(b.x - u.x, b.z - u.z) < UVR + 0.25;
        if (u.on > 0) {
          hot = u;
          if (alive && under && b.mode !== "uv" && b.mode !== "uit" && b.mode !== "tank") {
            b.mode = "uv";
            b.T = 0;
            b.lamp = u;
            b.runner = false;
            u.on = UVT;
            S.shake = 1;
            H.say("RAAK! Zijn huid verbrandt!", S.me.arms.includes("vlam") ? "Nu de vlammenwerper erop!" : "", 2200, "#c9a0ff");
            this.doel(S);
          }
          for (const q of [...S.horde.all]) if (!q.boss && !q.fly && Math.hypot(q.x - u.x, q.z - u.z) < UVR) ((q.hp -= 60 * dt), (q.awake = true), q.hp <= 0 && S.horde.kill(q, 0, 0, 0.6));
          if (alive && under && R() < dt * 40) {
            const y = 0.6 + R() * 1.9;
            S.me.smoke.add({ x: b.x + (R() - 0.5) * 0.7, y, z: b.z + (R() - 0.5) * 0.7, vx: 0, vy: 0.8, vz: 0, life: 1.0, size: 0.14, grow: 0.5, spin: R(), col: [0.4, 0.34, 0.46], a: 0.35, cell: (R() * 4) | 0 });
            S.lite.add({ x: b.x + (R() - 0.5) * 0.8, y, z: b.z + (R() - 0.5) * 0.8, vx: (R() - 0.5) * 2, vy: 1 + R() * 2, vz: (R() - 0.5) * 2, grav: 5, life: 0.5, size: 0.02, st: 0.02, col: [1.8, 1.0, 3], cell: 10 });
          }
        }
        const fl = u.on > 0 ? (sin(t * 60) > -0.7 ? 1 : 0.55) : 0;
        const ready = S.lamps && u.cool <= 0 && S.step >= 3;
        const e = u.on > 0 ? 5 * fl : ready ? 0.45 : 0.02;
        for (const m of u.own) m.emissiveIntensity = e;
        u.r.material.opacity = u.on > 0 ? fl : ready && S.step === 4 ? 0.22 + 0.10 * sin(t * 3) + (under ? 0.4 : 0) : 0;
        u.c.material.opacity = u.on > 0 ? 0.42 * fl : ready && S.step === 4 ? 0.05 : 0;
        u.r.visible = u.r.material.opacity > 0.001;
        u.c.visible = u.c.material.opacity > 0.001;
        const w = u.on > 0 ? 0.85 : -0.75 + 1.6 * c7.clamp(u.cool / COOL, 0, 1);
        u.h.rotation.x = c7.ease(u.h.rotation.x, w, 12, dt);
      }
      if (hot) S.pl.position.set(hot.x, 3.2, hot.z);
      S.pl.intensity = c7.ease(S.pl.intensity, hot ? 42 * (sin(t * 60) > -0.7 ? 1 : 0.6) : 0, 20, dt);
    },
    // G: pull the lever next to you
    gadget(S) {
      const f = S.me;
      const u = S.uv.find((u) => Math.hypot(u.sx - f.x, u.sz - f.z) < 1.45);
      if (!u || f.dead) return;
      if (S.step !== 4) return void H.say("De uv-lamp", S.lamps ? "Bewaar die maar even…" : "Er is nog geen stroom", 1200, "#c9a0ff");
      if (u.on > 0) return;
      if (u.cool > 0) return void H.say("Nog aan het opladen", `${Math.ceil(u.cool)} seconden`, 900, "#c9a0ff");
      u.on = UVT;
      u.cool = COOL;
      c7.flash(0.25, 0.1, 0.6, 0.35);
      const b = S.boss;
      if (Math.hypot(b.x - u.x, b.z - u.z) > UVR + 0.25) H.say("KLAK! De lamp brandt", "Lok hem eronder, snel!", 1500, "#c9a0ff");
    },

    update(dt, S, t) {
      const f = S.me;
      const Z = S.horde;
      const P = S.spots;
      const D = S.doors;
      const by = (x, z, r) => Math.hypot(f.x - x, f.z - z) < r;
      // the light: nothing but green, then all lamps stutter on
      S.lamps = S.step > 0 ? Math.min(1, S.lamps + dt * 0.45) : 0;
      const on = c7.smooth(0, 1, S.lamps) * (S.lamps < 1 ? (sin(t * 47) * sin(t * 13) > -0.2 ? 1 : 0.15) : 1);
      const hum = sin(t * 43) * sin(t * 12.1) > 0.9 ? 0.7 : 1;
      const uvd = S.step === 4 ? 0.62 : 1;
      S.lk.value = Math.max(0.012, on * hum * uvd * (S.step === 4 && S.boss.mode === "tank" ? 0.4 : 1));
      S.lk2.value = S.alarm > 0 && S.step < 5 ? 0.55 + 0.9 * Math.pow(0.5 + 0.5 * sin(t * 5), 2) : 1;
      f.update(dt);
      Z.update(dt, f);
      c7.burning(S, dt);
      S.gore.update(dt);
      S.drops.update(dt);
      S.lite.update(dt);
      S.loot.update(dt, t);
      for (const q of [...S.gas, ...S.kit]) if (!q.on && (q.back -= dt) < 0) S.loot.show(q, true);
      for (const d of Object.values(D)) d.update(dt);
      this.lamp(S, dt, t);
      this.friend(S, dt);
      S.said = Math.max(0, S.said - dt);
      if (f.arm === "vlam" && f.ammo.vlam <= 0) {
        f.gas = false;
        f.pick(f.ammo.geweer + f.stock.geweer > 0 ? "geweer" : "stok");
        H.say("Gas op!", "Zoek een rode gasfles", 1600, "#ffb070");
      }

      if (D.sluis.want < 0.5 && by(0, 26.07, 1.7)) {
        D.sluis.go(1);
        this.doel(S);
      }
      for (const [d, m] of [[D.werk, S.step < 1 && "Eerst de stroom aanzetten"], [D.hal, S.step < 3 && "Eerst het monster uit de kweekkamer"]])
        if (m && d.want < 0.5 && !S.said && by(d.x, d.z, 1.5)) {
          S.said = 4;
          d.shake = 0.3;
          H.say("Op slot", m, 1700, "#ff9a7a");
        }
      if (S.step === 0) {
        if (by(P.stroom[0], P.stroom[1], 1.35)) {
          S.hold = Math.min(1, S.hold + dt / 2.2);
          if (S.hold >= 1) {
            S.step = 1;
            S.shake = 0.8;
            f.light(false);
            D.werk.go(1);
            for (const k of ["cel0", "cel1", "cel2"]) D[k].go(1);
            for (const q of Z.all) if (q.cel !== undefined) q.awake = true;
            this.doel(S);
            H.say("De stroom is aan!", "Oeps. De cellen zijn ook opengegaan…", 3600, "#ffd98a");
          }
        } else S.hold = Math.max(0, S.hold - dt);
      }
      if (S.step === 1) for (const q of Z.all) if (q.werk && by(q.x, q.z, 7)) q.awake = true;
      // tanks that burst
      for (const k of S.tanks)
        if (k.burst > 0 && (k.burst -= dt) <= 0) {
          k.burst = 0;
          k.g.visible = false;
          this.splash(S, k.x, k.z, 0.55, 1.9, 90);
          S.shake = Math.max(S.shake, 0.9);
          const q = k.q;
          if (q && q.state !== "dood") {
            Object.assign(q, { ai: null, fly: false, ghost: false, awake: true, see: 20, state: "loop", y: 0.4, speed: 0.95 });
            const d = Math.hypot(6 - k.x, 12.5 - k.z);
            q.x += ((6 - k.x) / d) * 0.95;
            q.z += ((12.5 - k.z) / d) * 0.95;
          }
        }
      if (S.step === 3 && f.z < 6.2 && abs(f.x) < 13) {
        S.step = 4;
        D.hal.go(0);
        S.goal = null;
        S.bossT = 0;
        H.say("De deur valt achter je dicht", "In de tank beweegt iets…", 2400, "#ff9a7a");
      }
      if (S.step === 4) this.fight(dt, S, t);
      if (S.step === 5) {
        if (D.kern.want < 0.5 && by(0, -18.07, 3)) D.kern.go(1);
        if (by(P.machine[0], P.machine[1] + 1.15, 1.3)) {
          S.done = Math.min(1, S.done + dt / 4);
          if (R() < dt * 30) S.lite.add({ x: P.machine[0] + (R() - 0.5) * 1.6, y: 1.2 + R() * 0.5, z: P.machine[1] + 0.3, vy: 0.5, life: 0.8, size: 0.03, col: [0.4, 2.0, 0.9], cell: 11, a: 0.6 });
          if (S.done >= 1) {
            S.step = 6;
            S.goal = null;
            c7.flash(0.5, 1, 0.7, 0.6);
            H.say("HET GENEESMIDDEL!", "Henk: “Eén flesje? Voor de hele stad?! …Ik ken iemand met een vliegtuig.”", 5200, "#9fe8a8");
            L.win(5);
          }
        } else S.done = Math.max(0, S.done - dt * 0.4);
      }
    },
    fight(dt, S, t) {
      const Z = S.horde;
      const f = S.me;
      const b = S.boss;
      S.bossT += dt;
      if (b.mode === "tank") {
        S.shake = Math.max(S.shake, 0.25);
        if (R() < dt * 5) this.splash(S, b.x, b.z, 1.62, 3, 3);
        if (S.bossT > 2.6) {
          b.mode = "uit";
          b.T = 0;
          S.big.visible = false;
          S.shards.visible = true;
          S.shake = 2.6;
          this.splash(S, b.x, b.z, 1.6, 3.4, 260);
          c7.flash(0.2, 0.6, 0.3, 0.5);
        }
        return;
      }
      if (b.state === "dood" || b.hp <= 0) {
        S.step = 5;
        S.shake = 2;
        S.alarm = 0;
        for (const q of [...Z.all]) if (!q.fly) Z.kill(q, 0, 0, 0.5);
        for (const u of S.uv) u.on = 0;
        S.doors.kern.go(1);
        f.hp = Math.min(100, f.hp + 40);
        this.doel(S);
        H.say("PATIËNT NUL IS VERSLAGEN!", "De deur achterin gaat open. Naar de machine!", 4200, "#9fe8a8");
        return;
      }
      if (Math.floor(t * 2) !== S.sec) ((S.sec = Math.floor(t * 2)), this.doel(S));
      // friends of his, twice
      const want = b.hp < HP * 0.35 ? 2 : b.hp < HP * 0.7 ? 1 : 0;
      if (S.wave < want) {
        S.wave++;
        H.say("Hij roept de anderen!", "", 1500, "#ff9a7a");
        const C = [[-11.6, -14.2], [11.6, -14.2], [-11.6, 5.4], [11.6, 5.4]].sort((a, b) => Math.hypot(b[0] - f.x, b[1] - f.z) - Math.hypot(a[0] - f.x, a[1] - f.z));
        ["arbeider", "dokter", "broeder"].slice(0, 1 + S.wave).forEach((n, i) => Z.add(n, { x: C[i % 2][0] + i * 0.4, z: C[i % 2][1] + i * 0.3, hp: 70, speed: 0.95, state: "op", up: -0.4 * i, awake: true }));
      }
    },
    friend(S, dt) {
      const h = S.henk;
      const f = S.me;
      if (S.step >= 5) {
        if (h.z > 8) Object.assign(h, { x: 0.5, z: 5.6 }), S.doors.hal.go(1);
        h.follow(dt, f, { dist: 1.9, fight: false });
        return;
      }
      const w = Math.atan2(-(f.x - h.x), -(f.z - h.z)) - h.yaw;
      h.yaw += Math.atan2(sin(w), cos(w)) * Math.min(1, dt * 3);
      h.pose(dt);
      h.place();
    },
    after(dt, S) {
      const t = c7.U.time.value;
      const f = S.me;
      f.update(dt, { freeze: true });
      S.horde.update(dt * 0.6, f.dead || S.step === 6 ? null : f);
      c7.burning(S, dt);
      S.gore.update(dt);
      S.drops.update(dt);
      S.lite.update(dt);
      this.lamp(S, dt, t);
      this.friend(S, dt);
    },
    idle(t, S, dt) {
      const f = S.me;
      f.v = 0;
      f.yaw = S.spots.start[2] + sin(t * 0.25) * 0.25;
      f.apply(dt);
      for (const q of S.horde.all) (q.pose(dt), q.place());
      this.lamp(S, dt, t);
      this.friend(S, dt);
    },
    over(ctx, S) {
      const W = G.W;
      const h = G.H;
      const f = S.me;
      if (S.step === 0 && S.hold > 0) H.bar(ctx, W / 2 - 90, h - 96, 180, "STROOM AANZETTEN…", S.hold, "#ffd98a");
      if (S.step === 5 && S.done > 0) H.bar(ctx, W / 2 - 90, h - 96, 180, "GENEESMIDDEL MAKEN…", S.done, "#7af0b0");
      if (S.step === 4 && S.boss.mode !== "tank") {
        H.panel(ctx, W / 2 - 150, 62, 300, 30, 0.5);
        H.bar(ctx, W / 2 - 140, 80, 280, "PATIËNT NUL", c7.clamp(S.boss.hp / HP, 0, 1), S.boss.mode === "uv" ? "#c080ff" : "#ff5a48");
        const u = S.uv.find((u) => Math.hypot(u.sx - f.x, u.sz - f.z) < 1.45);
        if (u) {
          const b = S.boss;
          const under = Math.hypot(b.x - u.x, b.z - u.z) < UVR;
          const m = u.on > 0 ? "" : u.cool > 0 ? `opladen… ${Math.ceil(u.cool)}` : under ? "NU! G = LAMP AAN" : "G = lamp aan (wacht tot hij eronder loopt)";
          if (m) H.text(ctx, m, W / 2, h - 84, under && !u.cool ? 20 : 14, under && !u.cool ? "#e0b0ff" : "#d8c8ff", "center", 800);
        }
      }
    },
    hud: {},
    status: (S) => ["🔦 Zoek de stroomkast", "🔥 Haal de vlammenwerper", "🧪 Pak het monster", "🚪 Naar hal 0", "☣️ Versla Patiënt Nul", "🧪 Maak het geneesmiddel", "Gelukt!"][S.step],
  });
  const L = G.c8level9;
})();
