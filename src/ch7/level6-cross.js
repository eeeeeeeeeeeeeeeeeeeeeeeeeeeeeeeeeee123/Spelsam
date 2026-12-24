// Chapter 7, level 6 (56 years): motocross. One lap through the mud against four younger riders.
(() => {
  const c7 = G.c7;
  const HALF = 5.2;
  const NAMES = ["Kevin (24)", "Sander (31)", "Joey (19)", "Mike (27)"];

  G.c7level6 = c7.level({
    title: "Level 6: Motorcross (56 jaar)",
    intro: `Asfalt is saai geworden. Je schrijft je in voor de <b>Modderbeker</b>, tegen vier jongens die je zoon hadden kunnen zijn.<br>
      <b>↑</b> gas · <b>↓</b> remmen · <b>← →</b> sturen. In de lucht: <b>↑</b> neus omlaag, <b>↓</b> neus omhoog. Land evenwijdig aan de grond!<br>
      Modder op je bril? <b>Spatie</b> trekt een folie los. Eindig bij de <b>eerste drie</b>.`,
    next: "c7level7",
    needs: { tex: ["mud", "dirt", "grass", "meadow", "leather", "fabric", "bark", "wood"], packs: ["cross", "level6", "flora"], sky: "cross" },
    fov: 72,
    far: 6000,

    build(S) {
      const T = c7.T;
      c7.light(S, { sky: "cross", density: 0.00028, sunI: 4.4, envI: 0.95, expo: 1.04, shadowSize: 36, ground: [0.13, 0.13, 0.07] });
      const J = c7.pack("level6").json;
      const path = (S.path = new c7.Path(J.road));
      S.lap = J.lap;
      S.bankA = J.bank;
      S.bank = (s) => path.lerp(J.bank, s);
      S.Y = (s, d) => path.at(s, d, (S.yq ||= {})).y + S.bank(s) * c7.clamp(d, -6.5, 6.5);
      const mat = c7.terrainMat({ layers: [{ tex: "grass", uv: 0.42, far: 0.13 }, { tex: "meadow", uv: 0.36, far: 0.12 }, { tex: "dirt", uv: 0.42, far: 0.2 }], bump: 1.1 });
      const tr = c7.terrainMat({ layers: [{ tex: "mud", uv: 0.36, far: 0.3 }, { tex: "dirt", uv: 0.42, far: 0.2 }, { tex: "grass", uv: 0.42, far: 0.13 }], bump: 1.5, sv: false });
      S.land = c7.terrain(S, J.h, {
        mat,
        block: 64,
        shadow: true,
        weights: (x, y, z, ny, W) => {
          const n = Math.sin(x * 0.17 + Math.sin(z * 0.11) * 2) * Math.sin(z * 0.15 + 1);
          const st = c7.smooth(0.93, 0.80, ny);
          W[2] = st;
          W[1] = (1 - st) * c7.smooth(-0.2, 0.5, n);
          W[0] = Math.max(0, 1 - W[1] - W[2]);
        },
      });
      const H = S.land.H;
      const gg = new T.PlaneGeometry(2600, 2600, 90, 90);
      gg.rotateX(-Math.PI / 2);
      const cx = H.x0 + (H.nx * H.step) / 2;
      const cz = H.z0 + (H.nz * H.step) / 2;
      gg.translate(cx, 0, cz);
      const gp = gg.attributes.position;
      const hw = (H.nx * H.step) / 2;
      const hh = (H.nz * H.step) / 2;
      for (let i = 0; i < gp.count; i++) {
        const x = gp.getX(i);
        const z = gp.getZ(i);
        const out = Math.max(Math.abs(x - cx) - hw, Math.abs(z - cz) - hh);
        gp.setY(i, out < -20 ? -14 : H.at(x, z) * Math.exp(-Math.max(0, out) / 160) - 0.5 - Math.max(0, 1 - out / 30) * 0.6);
      }
      gg.computeVertexNormals();
      const big = new T.Mesh(S.track(gg), c7.terrainMat({ vc: false, layers: [{ tex: "meadow", uv: 0.36, far: 0.1 }], weights: "W = vec4(1.0, 0.0, 0.0, 0.0);" }));
      S.scene.add(big);

      const col = (d, w, dy = 0, c = 1) => ({ d, y: (s) => S.bank(s) * c7.clamp(d, -6.5, 6.5) + dy + (Math.abs(d) < 5 ? 0.05 * Math.sin(d * 2.1 + s * 0.05) + 0.03 * Math.sin(d * 5.3 + Math.sin(s * 0.13) * 2) : 0), w, c });
      const M = [1, 0, 0, 0];
      const D = [0, 1, 0, 0];
      const K = [0, 0, 1, 0];
      c7.ribbon(S, path, {
        mat: tr,
        s1: S.lap,
        block: 70,
        cols: [col(-10, K, -0.35), col(-7.2, [0, 0.5, 0.5, 0], 0.12), col(-6.1, D, 0.18), col(-5, M, 0, 0.9), col(-3.8, M), col(-2.6, M, 0, 0.92), col(-1.4, M), col(-0.5, M), col(0.4, M, 0, 0.92), col(1.4, M), col(2.6, M), col(3.8, M, 0, 0.92), col(5, M, 0, 0.9), col(6.1, D, 0.18), col(7.2, [0, 0.5, 0.5, 0], 0.12), col(10, K, -0.35)],
        cast: true,
      });

      const q = {};
      const at = (s, d, dy = 0, ry = 0, sc = 1) => {
        path.at(s, d, q);
        return c7.mtx(q.x, q.y + S.bank(s) * c7.clamp(d, -6.5, 6.5) + dy, q.z, q.yaw + ry, sc);
      };
      const R = (S.R = c7.rng(6));
      const tape = [];
      const tyres = [];
      const bales = [];
      const flags = [];
      const land = (m) => {
        const e = m.elements;
        e[13] = Math.max(H.at(e[12], e[14]), e[13] - 3) - 0.04;
        return m;
      };
      for (let s = 0; s < S.lap - 2; s += 4) {
        const k = path.curv(s);
        for (const e of [-1, 1]) {
          tape.push(land(at(s, e * 9.4)));
          if (Math.abs(k) > 0.03 && Math.sign(k) !== e && s % 8 === 0) tyres.push(land(at(s, e * 7.9, 0, R() * 0.3)));
        }
        if (s % 48 === 0) flags.push(land(at(s, 10.4)), land(at(s, -10.4)));
      }
      for (const [a, , L] of J.jumps) for (const e of [-1, 1]) for (let i = 0; i < 3; i++) bales.push(land(at(a + L * 0.2 + i * 1.5, e * 7.7, 0, Math.PI / 2 + R() * 0.2)));
      const inst = (n, l, o) => {
        const g = c7.scatter({ near: c7.model("level6", n), items: l, cell: 60, lod: 260, max: 260, ...o });
        (S.lods ||= []).push(g);
        S.scene.add(g);
      };
      inst("lint", tape, { cast: false });
      inst("banden", tyres);
      inst("baal", bales);
      inst("vlag", flags, { cast: false });
      for (const n of [1, 2, 3]) {
        const l = [];
        for (let i = 0; i < 13; i++) {
          const s = i < 5 ? 4 + i * 9 + n * 3 : (J.jumps[(i + n * 3) % J.jumps.length][0] + 6 + R() * 26 + S.lap) % S.lap;
          const e = R() < 0.5 ? -1 : 1;
          l.push(land(at(s, e * (10.8 + R() * 0.8), 0, e > 0 ? Math.PI / 2 : -Math.PI / 2)));
        }
        inst("publiek" + n, l, { cell: 40, lod: 150, max: 150 });
      }
      const put = (n, s, d, ry = 0) => {
        const m = c7.model("level6", n);
        path.at(s, d, q);
        m.position.set(q.x, d ? H.at(q.x, q.z) : q.y, q.z);
        m.rotation.y = q.yaw + ry;
        m.traverse((o) => o.isMesh && (o.castShadow = o.receiveShadow = true));
        S.scene.add(m);
        return m;
      };
      put("boog_finish", S.lap - 14, 0);
      put("boog_bocht", 330, 0);
      put("tent", 30, 17, -Math.PI / 2);
      put("tent", 780, -17, Math.PI / 2);
      c7.dressLand(S, J.items, {
        loof1: { far: "loof_ver", lod: 80, cell: 60 },
        loof2: { far: "loof_ver", lod: 80, cell: 60 },
        struik: { lod: 120, max: 120 },
        gras1: { lod: 42, max: 42, cell: 16, cast: false },
        gras2: { lod: 42, max: 42, cell: 16, cast: false },
      });
      // pools of mud
      S.mud = J.mud.map(([s, d]) => ({ s, d }));
      const wet = new T.MeshStandardMaterial({ color: 0x1a120b, roughness: 0.06, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4 });
      for (const m of S.mud) {
        const g = new T.CircleGeometry(1, 30);
        const p = g.attributes.position;
        for (let i = 1; i < p.count; i++) {
          const a = Math.atan2(p.getY(i), p.getX(i));
          const r = 1 + 0.25 * Math.sin(a * 3 + m.s) + 0.15 * Math.sin(a * 7 + m.d);
          const dd = m.d + Math.cos(a) * 1.5 * r;
          const ss = m.s + Math.sin(a) * 3.4 * r;
          path.at(ss, dd, q);
          p.setXYZ(i, q.x, S.Y(ss, dd) + 0.05, q.z);
        }
        path.at(m.s, m.d, q);
        p.setXYZ(0, q.x, S.Y(m.s, m.d) + 0.05, q.z);
        g.computeVertexNormals();
        wet.side = T.DoubleSide;
        const o = new T.Mesh(S.track(g), wet);
        o.receiveShadow = true;
        S.scene.add(o);
      }

      S.bike = new c7.Moto(S, { model: "cross", eye: [0, 1.58, 0.16], look: -0.20 });
      S.fx = new c7.Particles(S, { max: 700, img: c7.pack("common").img.sprites, grid: 4, near: 0.8 });
      S.r = new c7.RoadRider(S.bike, path, 4, 1.4);
      S.riv = [1, 2, 3, 4].map((i) => {
        const g = new T.Group();
        const l = new T.Group();
        const m = c7.model("level6", "rivaal" + i);
        m.traverse((o) => o.isMesh && (o.castShadow = o.receiveShadow = true));
        l.add(m);
        g.add(l);
        S.scene.add(g);
        return { g, l, i: i - 1 };
      });
      this.reset(S);
      this.idle(0, S, 0);
    },

    reset(S) {
      Object.assign(S.r, { s: 4, d: 1.4, psi: 0 });
      Object.assign(S, { y: S.Y(4, 1.4), vy: 0, air: 0, pit: 0, dirt: [], foil: 7, back: 0, pos: 5, count: 3.2, spin: 0, falls: 0, lastAir: 0 });
      S.bike.v = 0;
      S.riv.forEach((o, i) => Object.assign(o, { s: 6.5 + (i % 2) * 2.4 + i * 0.5, d: [-3.6, -1.2, 3.6, -2.4][i], v: 0, y: 0, vy: 0, air: 0, pit: 0, lane: [-1.6, 0.8, 1.9, -0.4][i], base: [14.6, 13.5, 12.5, 11.6][i], phi: 0, done: 0 }));
      S.riv.forEach((o) => (o.y = S.Y(o.s, o.d)));
      Object.assign(S, { said0: undefined, pull: 0, slope: 0 });
      Object.assign(S.bike, { phi: 0, steer: 0, yawRate: 0, look: 0 });
      S.fx.clear();
    },

    begin(S) {
      this.reset(S);
    },

    // height and jumping, the same for everybody
    hop(o, dt, S) {
      const g = 11.5;
      const gy = S.Y(o.s, o.d);
      const y1 = S.Y(o.s + 0.7, o.d);
      const y0 = S.Y(o.s - 0.7, o.d);
      const slope = (y1 - y0) / 1.4;
      const climb = (gy - y0) / 0.7; // what the wheels were doing until now
      const was = o.air;
      o.vy -= g * dt;
      const ny = o.y + o.vy * dt;
      // leaves the ground when the track drops away faster than you fall
      if (was ? ny > gy : o.vy > ((y1 - gy) / 0.7) * o.v + 0.35 && ny > gy - 0.01 && o.v > 5) {
        o.y = Math.max(ny, gy);
        o.air += dt;
        const want = Math.atan2(o.vy, Math.max(4, o.v)) * 0.8;
        o.pit = c7.ease(o.pit, want, 1.1, dt);
        return 0;
      }
      const hit = Math.max(0, slope * o.v - o.vy);
      o.y = gy;
      o.vy = climb * o.v;
      o.air = 0;
      o.slope = Math.atan(slope);
      if (!was) o.pit = c7.ease(o.pit, o.slope, 16, dt);
      return was > 0.12 ? hit : 0;
    },

    rivals(dt, S) {
      const go = S.count <= 0;
      for (const o of S.riv) {
        const k = S.path.curv(o.s + 7);
        const gap = S.r.s - o.s;
        let v = go ? o.base * (1 + c7.clamp(gap / 260, -0.24, 0.07)) : 0;
        v = Math.min(v, Math.abs(k) > 0.02 ? 5.5 + 0.16 / Math.abs(k) : 99);
        if (o.air) v = o.v;
        o.v = c7.ease(o.v, v, v > o.v ? 0.8 : 1.6, dt);
        o.s += o.v * dt;
        if (o.s > S.lap - 14 && !o.done) o.done = S.t;
        const inner = Math.sign(k) * Math.min(1.8, Math.abs(k) * 45);
        o.d = c7.ease(o.d, c7.clamp(o.lane + inner + Math.sin(o.s * 0.03 + o.i * 2) * 0.8, -4.4, 4.4), 1.1, dt);
        const hit = this.hop(o, dt, S);
        const q = S.path.at(o.s, o.d, (o.q ||= {}));
        o.phi = c7.ease(o.phi, Math.atan((o.v * o.v * S.path.curv(o.s)) / 9.8) * 0.8, 5, dt);
        if (o.air) o.pit = c7.ease(o.pit, o.vy > 0 ? 0.25 : -0.28, 1.6, dt);
        o.g.position.set(q.x, o.y, q.z);
        o.g.rotation.set(o.pit, q.yaw, -Math.atan(S.bank(o.s)) * (o.air ? 0 : -1), "YXZ");
        o.l.rotation.z = -o.phi;
        const near = Math.abs(gap) < 60;
        o.g.visible = Math.abs(gap) < 420;
        if (near && !o.air && o.v > 5 && Math.random() < dt * 34) this.roost(S, o.s - 0.9, o.d, o.y, o.v);
        if (hit > 5 && near) for (let i = 0; i < 6; i++) this.roost(S, o.s, o.d, o.y, o.v * 0.4);
      }
    },

    roost(S, s, d, y, v) {
      const q = S.path.at(s, d, (S.rq ||= {}));
      const c = Math.random();
      S.fx.add({ x: q.x, y: y + 0.15, z: q.z, vx: -q.tx * v * 0.28 + (Math.random() - 0.5) * 3, vy: 2.2 + Math.random() * 3.4, vz: -q.tz * v * 0.28 + (Math.random() - 0.5) * 3, life: 0.9, size: 0.03 + Math.random() * 0.07, grav: 10, spin: 6, col: [1, 1, 1], cell: c < 0.5 ? 8 : 9, fadeIn: 0.01 });
    },

    splat(S, n, big) {
      for (let i = 0; i < n; i++) S.dirt.push({ x: G.W * (0.12 + Math.random() * 0.76), y: G.H * (0.08 + Math.random() * 0.7), r: (big ? 60 : 34) + Math.random() * (big ? 60 : 34), a: (Math.random() - 0.5) * 0.9, k: (Math.random() * 4) | 0, v: 1 + Math.random() * 4, t: 0 });
      if (S.dirt.length > 14) S.dirt.splice(0, S.dirt.length - 14);
    },

    idle(t, S, dt) {
      const r = S.r;
      this.rivals(0, S);
      S.bike.acc = 0;
      const q = S.path.at(r.s, r.d, r.q);
      S.bike.pose(q.x, S.Y(r.s, r.d), q.z, q.yaw, 0);
      S.bike.view(dt, { look: Math.sin(t * 0.4) * 0.35 });
      S.lods.forEach((g) => g.lod(S.bike.rig.position));
    },

    action(S) {
      if (S.dirt.length < 2 || S.pull > 0) return;
      if (S.foil <= 0) return c7.hud.say("Folies op!", "Kijk maar tussen de modder door", 1100, "#ff8a7a");
      S.foil--;
      S.pull = 0.35;
    },

    update(dt, S, t) {
      const r = S.r;
      const b = S.bike;
      const u = c7.post.u;
      const inp = c7.ride();
      const was = S.count;
      S.count -= dt;
      if (S.count > 0) {
        if (Math.ceil(was) !== Math.ceil(S.count) || S.said0 === undefined) c7.hud.say(String(Math.ceil(S.count)), "", 900, "#ffd873");
        S.said0 = 1;
      } else if (was > 0) c7.hud.say("GO!", "", 900, "#a9e59a");
      this.rivals(dt, S);
      S.fx.update(dt);
      if (S.pull > 0) {
        S.pull -= dt;
        if (S.pull <= 0) S.dirt = [];
      }
      for (const d of S.dirt) {
        d.y += d.v * dt;
        d.t += dt;
      }
      S.dirt = S.dirt.filter((d) => d.t < 16);
      if (S.back > 0) {
        S.back -= dt;
        b.phi = c7.ease(b.phi, 1.35 * S.side, 4, dt);
        b.v *= Math.exp(-dt * 3);
        S.y = S.Y(r.s, r.d);
        const q = S.path.at(r.s, r.d, r.q);
        b.pose(q.x, S.y, q.z, q.yaw - r.psi, S.pit);
        b.view(dt, { up: -0.5 * c7.smooth(1.7, 1.2, S.back) });
        u.fade.value = c7.smooth(0.6, 0.2, S.back) * (S.back > 0.05 ? 1 : 0);
        if (S.back <= 0) {
          b.v = 6;
          b.phi = 0;
          r.psi = 0;
          r.d = c7.clamp(r.d, -2, 2);
          S.pit = S.slope || 0;
          S.vy = 0;
          u.fade.value = 0;
        }
        return;
      }
      const off = Math.abs(r.d) > HALF;
      const pool = S.mud.find((m) => Math.abs(((r.s - m.s) % S.lap)) < 3.2 && Math.abs(r.d - m.d) < 1.4);
      const fly = S.air > 0.05;
      const go = S.count <= 0;
      const bk = S.bank(r.s);
      if (!fly) {
        const vmax = pool ? 9 : off ? 8 : 19.5;
        r.step(dt, go ? inp : { gas: 0, brake: 1, steer: 0 }, { lane: 0, keep: 0.035, vmax, acc: 7.6, stop: 8.5, assist: 0.5 + Math.min(0.35, Math.abs(bk)), grip: off ? 0.7 : 0.95 + Math.abs(bk) * 0.8, slope: Math.sin(S.slope || 0) * 0.6, maxLean: 0.62, minR: 4, quick: 6, settle: 1.1 });
      } else {
        // in the air: the bike keeps its speed, you tip it with gas and brake
        r.s += b.v * Math.cos(r.psi) * dt;
        r.d += b.v * Math.sin(r.psi) * dt * 0.8;
        r.psi -= r.path.curv(r.s) * b.v * dt * 0.8;
        S.pit += (inp.brake - inp.gas * 0.9) * 1.7 * dt;
        b.phi = c7.ease(b.phi, inp.steer * 0.25, 3, dt);
        b.yawRate = 0;
        b.acc = 0;
      }
      if (Math.abs(r.d) > 7.1) {
        r.d = Math.sign(r.d) * 7.1;
        r.psi *= -0.3;
        b.v *= Math.exp(-dt * 5);
        S.shake = Math.max(S.shake, 0.4);
      }
      const o = { s: r.s, d: r.d, v: b.v, y: S.y, vy: S.vy, air: S.air, pit: S.pit };
      const flew = S.air;
      const hit = this.hop(o, dt, S);
      Object.assign(S, { y: o.y, vy: o.vy, air: o.air, pit: o.pit, slope: o.slope ?? S.slope });
      if (hit) {
        const rel = S.pit - S.slope;
        S.lastAir = flew;
        if (flew > 0.35 && Math.abs(rel) > 0.72) this.crash(S, rel < 0 ? "Over het stuur geslagen" : "Achterover gevallen");
        else {
          b.bump = Math.min(1.3, hit * 0.13);
          S.shake = Math.max(S.shake, hit * 0.07);
          if (Math.abs(rel) > 0.4) b.v *= 0.72;
          else if (flew > 0.55) {
            b.v += 0.8;
            c7.hud.say("Strak geland!", `${flew.toFixed(1)} s in de lucht`, 800, "#a9e59a");
          }
          for (let i = 0; i < 10; i++) this.roost(S, r.s + 0.5, r.d, S.y, b.v * 0.4);
          if (hit > 6) this.splat(S, 1);
        }
        S.pit = c7.ease(S.pit, S.slope, 14, dt);
      }
      if (pool && !fly) {
        if (Math.random() < dt * 4) this.splat(S, 1, true);
        for (let i = 0; i < 2; i++) this.roost(S, r.s + 0.8, r.d + (Math.random() - 0.5), S.y, -4);
      }
      // rivals: mud in your face, elbows
      let pos = 1;
      for (const x of S.riv) {
        const ds = x.s - r.s;
        if (ds > 0 || x.done) pos++;
        if (ds > 1.5 && ds < 11 && Math.abs(x.d - r.d) < 1.6 && !x.air && Math.random() < dt * 0.9) this.splat(S, 1);
        if (Math.abs(ds) < 1.9 && Math.abs(x.d - r.d) < 0.85 && Math.abs(x.y - S.y) < 1.2) {
          const e = Math.sign(r.d - x.d) || 1;
          r.d += e * dt * 4;
          x.d -= e * dt * 3;
          if (ds > 0) b.v = Math.min(b.v, x.v);
          S.shake = Math.max(S.shake, 0.25);
        }
      }
      S.pos = pos;
      const q = S.path.at(r.s, r.d, r.q);
      b.pose(q.x, S.y, q.z, q.yaw - r.psi, S.pit, fly ? 0 : Math.atan(bk));
      b.view(dt, { rough: fly ? 0 : off ? 6 : 3.2, up: fly ? 0.06 : 0, look: S.path.curv(r.s + 8) * 2.2, pitch: fly ? -S.pit * 0.35 : -S.pit * 0.25 });
      if (!fly && b.v > 4 && inp.gas && Math.random() < dt * 20) this.roost(S, r.s - 0.6, r.d, S.y, b.v);
      u.rush.value = c7.clamp((b.v - 12) / 18, 0, 0.4);
      S.lods.forEach((g) => g.lod(b.rig.position));
      if (r.s > S.lap - 14) {
        S.pos = pos;
        const txt = `${pos}e van de 5`;
        if (pos <= 3) {
          c7.hud.say(pos === 1 ? "GEWONNEN!" : "Op het podium!", `${txt} · en dat op je 56e`, 3400, "#ffd873");
          G.c7level6.win(3.4);
        } else {
          c7.hud.say("Finish", txt, 2200, "#ff8a7a");
          G.c7level6.lose(`Je werd ${txt}. Voor de beker moet je bij de eerste drie zitten. Land recht, dan verlies je geen snelheid.`, 2);
        }
      }
    },

    crash(S, why) {
      S.back = 1.7;
      S.side = Math.random() < 0.5 ? -1 : 1;
      S.falls++;
      S.shake = 1.8;
      S.air = 0;
      S.vy = 0;
      this.splat(S, 5, true);
      c7.flash(0.4, 0.25, 0.1, 0.4);
      c7.hud.say("Au!", why, 1500, "#ff8a7a");
    },

    after(dt, S) {
      const r = S.r;
      const b = S.bike;
      b.v = Math.max(3.5, b.v - 5 * dt);
      r.s += b.v * dt;
      r.d = c7.ease(r.d, 0, 1, dt);
      r.psi = c7.ease(r.psi, 0, 3, dt);
      b.phi = c7.ease(b.phi, 0, 4, dt);
      b.yawRate = 0;
      this.rivals(dt, S);
      const o = { s: r.s, d: r.d, v: b.v, y: S.y, vy: S.vy, air: S.air, pit: S.pit };
      this.hop(o, dt, S);
      Object.assign(S, { y: o.y, vy: o.vy, air: o.air, pit: o.pit });
      const q = S.path.at(r.s, r.d, r.q);
      b.pose(q.x, S.y, q.z, q.yaw, S.pit, Math.atan(S.bank(r.s)));
      b.view(dt, { look: 0.35 });
      S.fx.update(dt);
      S.lods.forEach((g) => g.lod(b.rig.position));
    },

    draw(ctx, S) {
      const H = c7.hud;
      const im = c7.pack("level6").img.modder.image;
      const c = im.width / 2;
      ctx.save();
      if (S.pull > 0) ctx.translate(-(0.35 - S.pull) * 2600, 0);
      for (const d of S.dirt) {
        ctx.save();
        ctx.translate(d.x, d.y);
        ctx.rotate(d.a);
        ctx.globalAlpha = Math.min(1, (16 - d.t) / 5);
        ctx.drawImage(im, (d.k % 2) * c, (d.k >> 1) * c, c, c, -d.r, -d.r, d.r * 2, d.r * 2);
        ctx.restore();
      }
      ctx.restore();
      c7.speedo(ctx, S.bike.v);
      H.panel(ctx, 12, 12, 112, 56);
      H.text(ctx, `${S.pos}e`, 48, 50, 30, S.pos <= 3 ? "#ffd873" : "#ff8a7a", "center", 800);
      H.text(ctx, "van 5", 94, 49, 12, "#c9c5bd");
      H.bar(ctx, G.W - 168, 28, 148, `RONDE nog ${Math.max(0, Math.round(S.lap - 14 - S.r.s))} m`, S.r.s / (S.lap - 14), "#c9a46a");
      H.panel(ctx, 12, 74, 112, 22);
      H.text(ctx, `Folies: ${S.foil}`, 68, 89, 11, "#e8e4dc");
      if (S.air > 0.16) {
        // artificial horizon: how you will come down
        const ahead = S.Y(S.r.s + 6, S.r.d) - S.Y(S.r.s + 5, S.r.d);
        const rel = S.pit - Math.atan(ahead);
        const ok = Math.abs(rel) < 0.4;
        H.text(ctx, ok ? "Goed zo" : rel < 0 ? "↓ neus omhoog!" : "↑ neus omlaag!", G.W / 2, 100, 17, ok ? "#a9e59a" : "#ffb040");
      } else if (S.dirt.length > 5 && S.foil > 0) H.hint(ctx, "SPATIE = folie van je bril trekken");
      else if (S.t < 9) H.hint(ctx, "↑ gas  ·  ↓ remmen  ·  ← → sturen  ·  in de lucht ↑ ↓ = balans");
    },
    status: (S) => `Motorcross · ${S.pos}e van 5`,
  });
})();
