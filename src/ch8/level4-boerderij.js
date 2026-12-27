// Chapter 8, level 4 (64 years): defending the farm with a combine harvester.
(() => {
  const c7 = G.c7;
  const H = c7.hud;
  const R = Math.random;
  const { sin, cos, PI, abs } = Math;
  const HALF = 3.85; // half the width of the header
  const F0 = 2.55; // the header, in front of the driver
  const F1 = 4.55;
  const FARM = { x: 0, z: 27 };
  const WAVES = [
    { n: 12, sides: [0], t: "Golf 1: ze komen uit het bos in het noorden!" },
    { n: 16, sides: [1, 0], t: "Golf 2: nu ook van links!" },
    { n: 20, sides: [2, 1, 0], t: "Laatste golf: van alle kanten!" },
  ];
  const KIND = ["boer", "arbeider", "arbeider", "boer", "zakenman", "loopster", "dikke"];

  G.c8level4 = c7.level({
    title: "Level 4: De boerderij (64 jaar)",
    intro: `Boer Gerrit geeft jullie onderdak, maar de zombies ruiken eten. Gelukkig heeft Gerrit een <b>maaidorser</b>.<br>
      <b>↑</b> gas · <b>↓</b> remmen en achteruit · <b>← →</b> sturen · <b>spatie</b> = toeteren: dan komen ze op <b>jou</b> af in plaats van op de boerderij.<br>
      Maaibord <b>verstopt</b>? Rij een stukje <b>achteruit</b>. Laat ze niet bij het huis komen!`,
    next: "c8level5",
    needs: { tex: ["z_stoppel", "z_staal", "z_golf", "z_baksteen", "dirt", "grass", "wood", "fabric", "leather", "bark", "concrete"], packs: ["z_level4", "z_bloed", "z_boer", "z_arbeider", "z_zakenman", "z_loopster", "z_dikke", "z_mens_boer", "z_henk", "flora"], sky: "z_oogst" },
    fov: 72,
    near: 0.08,
    far: 1500,

    build(S) {
      const T = c7.T;
      c7.light(S, { sky: "z_oogst", horizon: true, haze: 2.4, rot: -1.307, density: 0.0018, sunI: 3.4, envI: 1.05, expo: 0.95, shadowSize: 48, ground: [0.2, 0.15, 0.07] });
      const P = (n) => c7.model("z_level4", n);
      // a slightly rolling field; dirt round the farm, grass beyond
      const hf = (S.hf = (x, z) => 0.25 * sin(x * 0.045) * cos(z * 0.05) * c7.smooth(8, 40, Math.hypot(x, z - 8)) + c7.smooth(105, 190, Math.hypot(x, z + 20)) * 3 * (0.5 + 0.5 * sin(x * 0.02 + z * 0.013)));
      const mat = c7.terrainMat({ layers: [{ tex: "z_stoppel", uv: 0.42, far: 0.16, tint: [0.92, 0.8, 0.58] }, { tex: "dirt", uv: 0.3, far: 0.17, tint: [1.0, 0.86, 0.68] }, { tex: "grass", uv: 0.36, far: 0.12, tint: [1.0, 0.92, 0.6] }], sv: false });
      const nz = (x, z) => 0.5 + 0.5 * sin(x * 0.31 + 2 * sin(z * 0.17)) * cos(z * 0.27 + 1.3 * sin(x * 0.21));
      const inField = (x, z) => abs(x) < 78 && z > -92 && z < 9;
      c7.ground(S, {
        x0: -260, x1: 260, z0: -260, z1: 180, step: 2.6, block: 40, mat, h: hf,
        w: (x, z, W) => {
          const yard = 1 - c7.smooth(9, 16, Math.max(abs(x) - 14, abs(z - 24) - 8) + nz(x, z) * 6);
          const fld = inField(x, z) ? 1 : 0;
          W[1] = yard;
          W[0] = fld * (1 - yard);
          W[2] = (1 - fld) * (1 - yard) * (0.7 + 0.3 * nz(x, z));
          if (!fld) W[1] += (1 - yard) * 0.25 * nz(z, x);
        },
      });
      // standing wheat, in squares that disappear when you drive through them
      const cell = 0.86;
      S.crop = { cell, x0: -76, z0: -90, nx: Math.floor(152 / cell), nz: Math.floor(94 / cell) };
      const C = S.crop;
      C.b = 20;
      C.up = new Uint8Array(C.nx * C.nz);
      C.at = new Int32Array(C.nx * C.nz).fill(-1);
      C.blocks = [];
      const rnd = c7.rng(5);
      const proto = P("tarwe");
      const stub = P("stoppels");
      let geo, mt, g2, m2;
      proto.traverse((o) => o.isMesh && ((geo = o.geometry), (mt = o.material)));
      stub.traverse((o) => o.isMesh && ((g2 = o.geometry), (m2 = o.material)));
      const wind = mt.clone();
      wind.vertexColors = true;
      c7.hook(wind, "wuif", (s) => {
        s.uniforms.uT = c7.U.time;
        s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nuniform float uT;").replace("#include <begin_vertex>", "vec3 transformed = position; vec2 ip = instanceMatrix[3].xz; float sw = max(position.y - 0.3, 0.0); transformed.x += (sin(uT * 1.7 + ip.x * 0.22 + ip.y * 0.13) * 0.16 + sin(uT * 4.1 + ip.x * 1.7 + position.z * 9.0) * 0.05) * sw; transformed.z += cos(uT * 1.3 + ip.y * 0.3) * 0.10 * sw;");
        s.fragmentShader = s.fragmentShader.replace("#include <normal_fragment_begin>", "#include <normal_fragment_begin>\n normal = normalize(mix(normal, normalize((viewMatrix * vec4(0.0, 1.0, 0.0, 0.0)).xyz), 0.72));");
      });
      S.crop0 = [];
      for (let bj = 0; bj < C.nz; bj += C.b)
        for (let bi = 0; bi < C.nx; bi += C.b) {
          const l = [];
          for (let j = bj; j < Math.min(C.nz, bj + C.b); j++)
            for (let i = bi; i < Math.min(C.nx, bi + C.b); i++) {
              const x = C.x0 + (i + 0.5) * cell;
              const z = C.z0 + (j + 0.5) * cell;
              // half of the field has been done: long lanes, and room round the farm
              const lane = abs(((x + 200) % 30) - 15) > 9.2;
              if (lane || z > -14 || Math.hypot(x, z) < 14) continue;
              l.push([x, z, j * C.nx + i]);
            }
          if (!l.length) continue;
          const im = new T.InstancedMesh(geo, wind, l.length);
          l.forEach(([x, z, k], n) => {
            C.at[k] = C.blocks.length * 1000 + n;
            im.setMatrixAt(n, c7.mtx(x, hf(x, z) - 0.02, z, ((rnd() * 4) | 0) * (PI / 2), 0.96 + rnd() * 0.12));
          });
          im.receiveShadow = true;
          im.computeBoundingSphere();
          S.scene.add(im);
          C.blocks.push({ im, l, m0: im.instanceMatrix.array.slice() });
        }
      // stubble under it and in the lanes that are done, close by only
      const st = [];
      for (let i = 0; i < 5200; i++) {
        const x = -76 + rnd() * 152;
        const z = -90 + rnd() * 96;
        st.push(c7.mtx(x, hf(x, z), z, rnd() * 6, 1));
      }
      m2.vertexColors = true;
      S.stub = c7.scatter({ near: stub, items: st, cell: 24, lod: 40, max: 40, cast: false });
      S.scene.add(S.stub);

      // the farm
      S.solid = [];
      const put = (n, x, z, ry = 0, r = 0, s = 1) => {
        const m = P(n);
        m.position.set(x, hf(x, z), z);
        m.rotation.y = ry;
        m.scale.setScalar(s);
        m.traverse((o) => o.isMesh && (o.castShadow = o.receiveShadow = true));
        S.scene.add(m);
        if (r) S.solid.push({ x, z, r });
        return m;
      };
      put("boerderij", 9, 30, PI);
      put("schuur", -12, 31, PI);
      put("silo", -25.5, 32, 0.4, 2.3);
      put("tractor", 20.5, 23, -2.2, 1.4);
      for (const [x, z] of [[5, 30], [9, 30], [13, 30], [-17, 31], [-12, 31], [-7, 31]]) S.solid.push({ x, z, r: 5 });
      for (const [x, z, a] of [[-22, 17, 0.3], [-19.6, 18.2, 1.2], [24, 12, 0.7], [-46, -20, 0.2], [30, -36, 1.4], [-15.5, -55, 0.9], [46, -62, 0.1], [15.2, -30, 0.5], [-61, -48, 1.1]]) put("baal", x, z, a, 0.95);
      const hek = [];
      for (let i = 0; i < 9; i++) for (const s of [-1, 1]) hek.push(c7.mtx(s > 0 ? 8 + i * 3 : -8 - (i + 1) * 3, hf(0, 12), 13, 0));
      for (let i = 0; i < 9; i++) hek.push(c7.mtx(35, 0, 13 + i * 3, -PI / 2), c7.mtx(-35, 0, 13 + i * 3, -PI / 2));
      S.scene.add(c7.instances(P("hek"), hek));
      const tr = [];
      const far = [];
      for (let i = 0; i < 620; i++) {
        const a = rnd() * 6.283;
        const d = 118 + Math.pow(rnd(), 1.5) * 130;
        const x = cos(a) * d * 1.05;
        const z = sin(a) * d - 10;
        far.push(c7.mtx(x, hf(x, z) - 0.2, z, rnd() * 6, 0.85 + rnd() * 0.7));
      }
      for (const [x, z] of [[27, 38], [-34, 41], [1, 43], [19, 41], [-27, 21]]) (tr.push(c7.mtx(x, 0, z, x, 1.05)), S.solid.push({ x, z, r: 0.6 }));
      S.trees = c7.scatter({ near: c7.model("flora", "loof1"), far: c7.model("flora", "loof_ver"), items: far.concat(tr), cell: 60, lod: 75, max: 900, cast: true });
      S.scene.add(S.trees);

      // the machine: everything hangs on `rig`, which stands on the ground under the driver
      S.rig = new T.Group();
      S.rig.rotation.order = "YXZ";
      S.scene.add(S.rig);
      S.sus = new T.Group();
      S.rig.add(S.sus);
      const part = (n, par, y = 0, z = 0, x = 0) => {
        const m = P(n);
        m.traverse((o) => o.isMesh && ((o.castShadow = o.receiveShadow = true), (o.frustumCulled = false)));
        const g = new T.Group();
        g.add(m);
        g.position.set(x, y, z);
        par.add(g);
        return g;
      };
      part("cabine", S.sus);
      const col = new T.Group();
      col.position.set(0, 1.55 + 0.93, -0.47);
      col.rotation.x = 0.55;
      S.sus.add(col);
      S.wheel = part("stuur", col);
      S.wheel.rotation.order = "YXZ";
      S.head = new T.Group();
      S.head.position.set(0, 0.05, -2.75);
      S.rig.add(S.head);
      part("maaibord", S.head);
      S.auger = part("vijzel", S.head, 0.50, -0.42);
      S.reel = part("haspel", S.head, 1.12, -1.12);
      S.eye = new T.Group();
      S.eye.position.set(0, 3.02, 0.02);
      S.sus.add(S.eye);
      S.eye.add(S.cam);
      S.cam.position.set(0, 0, 0);
      S.cam.rotation.set(0, 0, 0);
      S.glass = new c7.Glass(S, { par: S.sus, w: 1.9, h: 1.55, x: 0, y: 2.78, z: -1.0, rx: -0.06, px: 0.52, py: 1.05, len: 0.98, a0: -1.15, a1: 1.0, a: 0.85 });
      const arm = new T.Mesh(S.track(new T.BoxGeometry(0.018, 1.45, 0.012).translate(0, 0.72, 0)), c7.mat({ color: 0x0c0c0d, rough: 0.5 }));
      S.arm = new T.Group();
      S.arm.position.set((0.52 - 0.5) * 1.9, -0.55 * 1.55, -0.02);
      S.arm.add(arm);
      S.glass.m.add(S.arm);
      S.gore = new c7.Gore(S, { floor: hf });
      S.horde = new c7.Horde(S, { floor: hf, bodies: 18 });
      S.dust = new c7.Particles(S, { max: 420, img: c7.pack("common").img.sprites, grid: 4, near: 1.5 });
      S.chaff = new c7.Particles(S, { max: 500, img: c7.pack("z_bloed").img.spat, grid: 4, near: 0.6 });
      S.fire = new c7.Particles(S, { max: 30, img: c7.pack("z_bloed").img.spat, grid: 4, add: true, near: 0.5 });
      S.people = [new c7.Person(S, "mens_boer", { x: 2.2, z: 23.6, yaw: 0, state: "mens", hp: 1e9 }), new c7.Person(S, "henk", { x: -11.8, z: 25.3, y: 4.25, yaw: 0, state: "mens", hp: 1e9 })];
      S.people[1].aim = true;
      this.reset(S);
    },

    reset(S) {
      S.horde.clear();
      S.gore.clear();
      S.dust.clear();
      S.chaff.clear();
      S.glass.clear();
      Object.assign(S, { x: 0, z: 2, yaw: 0, v: 0, st: 0, w: 0, hp: 100, farm: 100, jam: 0, stuck: 0, horn: 0, hornT: 0, wave: -1, left: 0, pause: 2.5, sp: 0, bob: 0, tilt: 0, kills: 0, henkT: 3, over: 0, look: 0, side: 0, spin: 1 });
      for (const b of S.crop.blocks) {
        b.im.instanceMatrix.array.set(b.m0);
        b.im.instanceMatrix.needsUpdate = true;
      }
      S.crop.up.fill(1);
      this.pose(S, 0);
    },
    begin() {
      H.say("Starten maar!", "Zet je maaibord recht voor de zombies", 2600);
    },
    action(S) {
      if (S.hornT > 0) return;
      S.hornT = 5;
      S.horn = 1.1;
      let n = 0;
      for (const q of S.horde.all) if (Math.hypot(q.x - S.x, q.z - S.z) < 48) ((q.me = 13), n++);
      H.say("TOET TOOOET!", n ? `${n} zombies komen op jou af` : "Niemand in de buurt", 1300, "#ffd98a");
    },
    mow(S, x, z) {
      const C = S.crop;
      const i = Math.floor((x - C.x0) / C.cell);
      const j = Math.floor((z - C.z0) / C.cell);
      if (i < 0 || j < 0 || i >= C.nx || j >= C.nz) return;
      const k = j * C.nx + i;
      if (!C.up[k] || C.at[k] < 0) return;
      C.up[k] = 0;
      const b = C.blocks[(C.at[k] / 1000) | 0];
      const n = C.at[k] % 1000;
      const a = b.im.instanceMatrix.array;
      for (let q = 0; q < 12; q++) a[n * 16 + q] = 0;
      b.im.instanceMatrix.needsUpdate = true;
      if (R() < 0.8)
        for (let q = 0; q < 2; q++) S.chaff.add({ x, y: 0.8 + R() * 0.5, z, vx: (R() - 0.5) * 2, vy: 1.2 + R() * 1.8, vz: (R() - 0.5) * 2, grav: 4, drag: 1.6, life: 0.8 + R() * 0.8, size: 0.03 + R() * 0.05, spin: (R() - 0.5) * 12, col: [0.85, 0.62, 0.26], a: 0.9, cell: 4 + ((R() * 4) | 0) });
    },
    spawn(S, W) {
      const side = W.sides[(R() * W.sides.length) | 0];
      const n = KIND[(R() * KIND.length) | 0];
      const u = (R() - 0.5) * 2;
      const [x, z] = side === 0 ? [u * 42, -84 + R() * 8] : side === 1 ? [-74 + R() * 6, -40 + u * 32] : [74 - R() * 6, -34 + u * 32];
      S.horde.add(n, {
        x, z, awake: true, hp: 90, speed: n === "dikke" ? 1.25 : 1.6 + R() * 0.6, turn: 2.4, r: n === "dikke" ? 0.42 : 0.3, me: 0, tx: FARM.x + (R() - 0.5) * 30, tz: 24 + R() * 2,
        ai: (q, dt) => this.brain(S, q, dt),
      });
    },
    brain(S, q, dt) {
      q.me -= dt;
      const dx = S.x - q.x;
      const dz = S.z - q.z;
      const l = Math.hypot(dx, dz);
      if (l < 9 && q.me < 0 && q.z < 20) q.me = 3;
      q.state = q.crawl ? "kruip" : "loop";
      if (q.me > 0) {
        if (l < 2.7) {
          // hammering on the side of the cab
          q.state = "bons";
          q.yaw = Math.atan2(-dx, -dz);
          q.vx = q.vz = 0;
          S.hp -= dt * 1.5;
          S.bang = 0.3;
          return;
        }
        c7.walkTo(S, q, S.x, S.z, dt);
        return;
      }
      const d = c7.walkTo(S, q, q.tx, q.tz, dt);
      if (d < 1.1) {
        q.state = "bons";
        q.yaw = Math.atan2(-(FARM.x - q.x) * 0.2, -4);
        q.vx = q.vz = 0;
        S.farm -= dt * 1.4;
        S.farmHit = 0.4;
      }
    },

    drive(dt, S, on) {
      const gas = on && G.held.up ? 1 : 0;
      const br = on && (G.held.down || G.held.block) ? 1 : 0;
      const st = on ? (G.held.right ? 1 : 0) - (G.held.left ? 1 : 0) : 0;
      const crop = S.cropLoad || 0;
      const top = (S.stuck > 0 ? 2.5 : 8.2) * (1 - 0.22 * crop);
      if (gas) S.v += (S.v < 0 ? 7 : 3.4) * dt * (S.v < top ? 1 : 0);
      if (br) S.v -= (S.v > 0 ? 8 : 3) * dt;
      if (!gas && !br) S.v = c7.ease(S.v, 0, 0.7, dt);
      S.v = c7.clamp(S.v, -3.4, 8.4);
      if (S.v > top) S.v = c7.ease(S.v, top, 3, dt);
      S.st = c7.ease(S.st, st, 4.5, dt);
      // steers with the rear wheels: turns on the spot, nearly
      const w = S.st * c7.clamp(abs(S.v) / 2.4, 0, 1) * (S.v < 0 ? -1 : 1) * (0.95 - abs(S.v) * 0.035);
      S.w = c7.ease(S.w, w, 6, dt);
      S.yaw -= S.w * dt;
      const ox = S.x;
      const oz = S.z;
      S.x += -sin(S.yaw) * S.v * dt;
      S.z += -cos(S.yaw) * S.v * dt;
      S.x = c7.clamp(S.x, -92, 92);
      S.z = c7.clamp(S.z, -104, 19.5);
      // things that do not move aside
      const fx = -sin(S.yaw);
      const fz = -cos(S.yaw);
      for (const q of S.solid) {
        for (const [f, r, side] of [[0, 1.9, 0], [3.5, 1.2, 0], [3.5, 1.2, -2.7], [3.5, 1.2, 2.7]]) {
          const px = S.x + fx * f - fz * side;
          const pz = S.z + fz * f + fx * side;
          const d = Math.hypot(px - q.x, pz - q.z);
          if (d < q.r + r) {
            if (abs(S.v) > 2.5) {
              S.hp -= abs(S.v) * 0.9;
              S.shake = 1.3;
              H.say("BENG!", "Pas op waar je rijdt", 900, "#ff9a7a");
            }
            const k = (q.r + r - d) / (d || 1);
            S.x = ox + (px - q.x) * k * 0.6;
            S.z = oz + (pz - q.z) * k * 0.6;
            S.v *= -0.25;
          }
        }
      }
    },
    // what goes into the header
    cut(dt, S) {
      const fx = -sin(S.yaw);
      const fz = -cos(S.yaw);
      let load = 0;
      if (S.v > 0.3)
        for (let s = -HALF; s <= HALF; s += 0.6)
          for (const f of [F1 - 0.4, F1 - 0.9]) {
            const x = S.x + fx * f - fz * s;
            const z = S.z + fz * f + fx * s;
            const C = S.crop;
            const k = Math.floor((z - C.z0) / C.cell) * C.nx + Math.floor((x - C.x0) / C.cell);
            if (x > C.x0 && x < C.x0 + C.nx * C.cell && C.up[k] && C.at[k] >= 0) load += 1 / 13;
            this.mow(S, x, z);
          }
      S.cropLoad = c7.ease(S.cropLoad || 0, Math.min(1, load * 2), 4, dt);
      S.stuck -= dt;
      S.jam = Math.max(0, S.jam - dt * 0.085);
      if (S.stuck > 0 && S.v < -0.8) S.stuck -= dt * 2.5;
      for (const q of [...S.horde.all]) {
        const dx = q.x - S.x;
        const dz = q.z - S.z;
        const f = dx * fx + dz * fz;
        const s = dx * -fz + dz * fx;
        if (abs(s) < HALF && f > F0 && f < F1 && S.stuck <= 0 && (S.v > 0.5 || f < F1 - 0.4)) {
          // in it goes
          const y = q.y + 0.9;
          S.gore.hit(q.x, y, q.z, fx, 0.9, fz, 1.6);
          S.gore.burst(q.x, y, q.z, fx * 0.5, fz * 0.5, 7);
          for (let i = 0; i < 3; i++) S.glass.hit(1, 0.5 + (s / HALF) * 0.3 + (R() - 0.5) * 0.45, 0.25 + R() * 0.6);
          S.wipeT = 1.6;
          S.horde.kill(q, fx, fz, 1.4);
          q.mown = 0.16;
          S.jam += q.name === "dikke" ? 0.42 : 0.21;
          S.shake = Math.max(S.shake, 0.6);
          S.kills++;
          S.v *= 0.93;
          if (S.jam > 1) {
            S.jam = 0;
            S.stuck = 4;
            H.say("Maaibord verstopt!", "Rij een stukje achteruit (↓)", 2200, "#ff9a7a");
          }
        } else if (abs(s) < (f > F0 - 0.3 ? HALF + 0.3 : 1.95) && f > -5.6 && f < F1) {
          // against the side: pushed away, or run over
          const out = Math.sign(s) * ((f > F0 - 0.3 ? HALF + 0.35 : 2.0) - abs(s));
          q.x += -fz * out;
          q.z += fx * out;
          if (abs(S.v) > 2.2 && R() < dt * 5) S.horde.hurt(q, 60, { part: "beenL", dx: -fz * Math.sign(s), dz: fx * Math.sign(s), push: 3, big: true });
        }
      }
      S.wipeT = (S.wipeT || 0) - dt;
      if (S.glass.n > 9 || (S.glass.n > 0 && S.wipeT < 0)) S.glass.wipe();
      // what has been mown is gone behind the reel
      for (const q of S.horde.dead)
        if (q.mown > 0) {
          q.x = c7.ease(q.x, S.x + fx * 2.9, 9, dt);
          q.z = c7.ease(q.z, S.z + fz * 2.9, 9, dt);
          if ((q.mown -= dt) <= 0) {
            q.root.visible = false;
            q.pool = true;
          }
        }
      const turn = (S.stuck > 0 ? 0.6 * sin(performance.now() / 60) : 5.2) * dt;
      S.spin = c7.ease(S.spin, S.stuck > 0 ? 0 : 1, 3, dt);
      S.reel.rotation.x -= turn * S.spin;
      S.auger.rotation.x -= turn * 1.6 * S.spin;
    },
    pose(S, dt) {
      const e = 1.6;
      const h = S.hf;
      const fx = -sin(S.yaw);
      const fz = -cos(S.yaw);
      const y = h(S.x, S.z);
      const p = Math.atan2(h(S.x + fx * e, S.z + fz * e) - h(S.x - fx * e, S.z - fz * e), 2 * e);
      const r = Math.atan2(h(S.x + fz * -e, S.z + fx * e) - h(S.x - fz * -e, S.z - fx * e), 2 * e);
      S.rig.position.set(S.x, y, S.z);
      S.rig.rotation.set(p, S.yaw, r);
      S.bob += dt * (2 + abs(S.v) * 1.3);
      const v = abs(S.v) / 8;
      S.sus.position.y = sin(S.bob * 2.3) * 0.012 * v + sin(S.bob * 17) * 0.0015;
      S.tilt = c7.ease(S.tilt, S.w * 0.05, 4, dt);
      S.sus.rotation.set(sin(S.bob * 1.7) * 0.006 * v, 0, S.tilt + sin(S.bob * 1.1) * 0.007 * v);
      S.wheel.rotation.y = -S.st * 1.25;
      S.look = c7.ease(S.look, S.w * 0.38, 3, dt);
      S.eye.rotation.set(-0.235 + (S.nod || 0), -S.look, 0, "YXZ");
      c7.follow(S, S.rig.position);
      S.trees.lod(S.rig.position);
      S.stub.lod(S.rig.position);
    },
    helpers(dt, S) {
      // Henk in the hay loft and Gerrit at the door have a gun too, but they are no champions
      S.henkT -= dt;
      const h = S.people[1];
      let best = null;
      let bd = 40;
      for (const q of S.horde.all) {
        const d = Math.hypot(q.x - h.x, q.z - h.z);
        if (d < bd) ((bd = d), (best = q));
      }
      if (best) h.yaw += Math.atan2(sin(Math.atan2(-(best.x - h.x), -(best.z - h.z)) - h.yaw), cos(Math.atan2(-(best.x - h.x), -(best.z - h.z)) - h.yaw)) * Math.min(1, dt * 3);
      if (S.henkT < 0 && best) {
        S.henkT = 3.4;
        const l = bd || 1;
        for (let i = 0; i < 4; i++) S.fire.add({ x: h.x - sin(h.yaw) * 1.0, y: h.y + 1.35, z: h.z - cos(h.yaw) * 1.0, life: 0.08, size: 0.3, col: [3, 1.8, 0.7], a: 1, cell: 8, fadeIn: 0.01 });
        if (R() < 0.75) S.horde.hurt(best, 70, { part: "romp", dx: (best.x - h.x) / l, dz: (best.z - h.z) / l, push: 2 });
      }
      for (const p of S.people) {
        p.pose(dt);
        p.place();
      }
      S.fire.update(dt);
    },

    update(dt, S, t) {
      S.hornT -= dt;
      S.horn -= dt;
      S.farmHit = (S.farmHit || 0) - dt;
      S.bang = (S.bang || 0) - dt;
      if (S.bang > 0) S.shake = Math.max(S.shake, 0.25);
      this.drive(dt, S, true);
      this.cut(dt, S);
      this.pose(S, dt);
      S.horde.update(dt, null);
      S.gore.update(dt);
      this.helpers(dt, S);
      this.dusty(dt, S);
      this.wipe(dt, S);
      // the waves
      const W = WAVES[S.wave];
      if (!W || (S.left <= 0 && S.horde.all.length === 0)) {
        S.pause -= dt;
        if (S.pause <= 0) {
          if (S.wave === WAVES.length - 1) {
            H.say("De boerderij is gered!", "Boer Gerrit: “En mijn tarwe is ook gelijk van het land.”", 3400, "#9fe8a8");
            for (const p of S.people) p.state = "juich";
            S.wave = 9;
            return void L.win(3.2);
          }
          S.wave++;
          S.left = WAVES[S.wave].n;
          S.pause = 3.2;
          S.farm = Math.min(100, S.farm + 12);
          S.hp = Math.min(100, S.hp + 20);
          H.say(WAVES[S.wave].t, S.wave ? "Boerderij en maaidorser zijn een beetje opgelapt" : "Spatie = toeteren", 3000, "#ffd98a");
        }
      } else if (S.left > 0 && (S.sp -= dt) < 0 && S.horde.all.length < 22) {
        S.sp = 0.5 + R() * 1.1;
        S.left--;
        this.spawn(S, W);
      }
      if (S.farm <= 0) {
        S.farm = 0;
        L.lose("Ze zijn het huis binnen. Gerrits appeltaart is op.", 1.6);
      } else if (S.hp <= 0) {
        S.hp = 0;
        L.lose("De maaidorser is gesloopt. En die was nog niet afbetaald.", 1.6);
      }
    },
    wipe(dt, S) {
      const o = S.glass.o;
      S.arm.rotation.z = -(o.a0 + (o.a1 - o.a0) * S.glass.update(dt));
    },
    dusty(dt, S) {
      const fx = -sin(S.yaw);
      const fz = -cos(S.yaw);
      const n = abs(S.v) * dt * 5 + S.cropLoad * dt * 40;
      for (let i = 0; i < n || R() < n - i; i++) {
        const s = (R() - 0.5) * 7;
        const f = 3 + R() * 1.5;
        S.dust.add({ x: S.x + fx * f - fz * s, y: S.hf(S.x, S.z) + 0.5, z: S.z + fz * f + fx * s, vx: (R() - 0.5) + 0.6, vy: 0.6 + R() * 0.6, vz: (R() - 0.5), life: 1.6 + R() * 1.6, size: 0.5, grow: 1.1, drag: 0.8, col: [0.8, 0.62, 0.4], a: 0.10 + 0.08 * S.cropLoad, cell: (R() * 4) | 0 });
        if (i > 6) break;
      }
      S.dust.update(dt);
      S.chaff.update(dt);
    },
    after(dt, S) {
      if (!S.ended?.win) S.v = c7.ease(S.v, 0, 1.5, dt);
      this.drive(dt, S, false);
      this.cut(dt, S);
      this.pose(S, dt);
      S.horde.update(dt * 0.6, null);
      S.gore.update(dt);
      this.helpers(dt, S);
      this.dusty(dt, S);
      this.wipe(dt, S);
    },
    idle(t, S, dt) {
      S.yaw = 0;
      this.pose(S, dt);
      S.eye.rotation.set(-0.2, sin(t * 0.25) * 0.5, 0, "YXZ");
      S.reel.rotation.x -= dt * 2;
      S.auger.rotation.x -= dt * 3;
      for (const p of S.people) (p.pose(dt), p.place());
    },
    draw(ctx, S) {
      H.bar(ctx, 20, 30, 120, "BOERDERIJ", S.farm / 100, S.farm > 40 ? "#7ad08a" : "#ff6a55", S.farm < 35 || S.farmHit > 0);
      H.bar(ctx, 20, 66, 120, "MAAIDORSER", S.hp / 100, S.hp > 40 ? "#8ac8ff" : "#ff6a55", S.hp < 35);
      H.bar(ctx, 20, 102, 120, "MAAIBORD", S.stuck > 0 ? 1 : S.jam, S.stuck > 0 || S.jam > 0.7 ? "#ff5a48" : "#ffd98a", S.stuck > 0);
      const W = WAVES[S.wave];
      const n = S.horde.all.length + S.left;
      H.panel(ctx, G.W / 2 - 90, 12, 180, 26, 0.5);
      H.text(ctx, W ? `Golf ${S.wave + 1} van ${WAVES.length} · nog ${n}` : "Klaar maken…", G.W / 2, 30, 13);
      // small map: the farm below, you in the middle of the field
      const cx = G.W - 74;
      const cy = 72;
      const k = 0.55;
      H.panel(ctx, cx - 60, cy - 60, 120, 126, 0.5);
      const P = (x, z) => [cx + x * k * 0.72, cy + (z + 34) * k];
      ctx.fillStyle = "rgba(216,166,78,0.35)";
      ctx.fillRect(cx - 55, cy - 31, 110, 52);
      ctx.fillStyle = S.farmHit > 0 && sin(performance.now() / 70) > 0 ? "#ff5a48" : "#7ad08a";
      const [ax, ay] = P(-18, 25);
      ctx.fillRect(ax, ay, 26, 7);
      for (const q of S.horde.all) {
        const [x, y] = P(q.x, q.z);
        ctx.fillStyle = q.me > 0 ? "#ffd98a" : "#ff5a48";
        ctx.fillRect(x - 1.7, y - 1.7, 3.4, 3.4);
      }
      ctx.save();
      ctx.translate(...P(S.x, S.z));
      ctx.rotate(-S.yaw);
      ctx.fillStyle = "#bfe0ff";
      ctx.beginPath();
      ctx.moveTo(0, -7);
      ctx.lineTo(5, 5);
      ctx.lineTo(-5, 5);
      ctx.fill();
      ctx.restore();
      if (S.horn > 0) H.text(ctx, "📯", G.W / 2, G.H - 60, 34);
      H.hint(ctx, S.stuck > 0 ? "↓ achteruit om het maaibord vrij te maken" : S.hornT > 0 ? "toeter laadt op…" : "spatie = toeteren (lokt ze naar jou)");
    },
    status: (S) => `🌾 Overreden: ${S.kills}`,
  });
  const L = G.c8level4;
})();
