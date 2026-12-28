// Chapter 9, shared: people, roads through towns, the walking stick, birds.
(() => {
  const c7 = G.c7;
  const R = Math.random;
  const { sin, cos, PI, abs } = Math;

  // ------------------------------------------------------------------ people
  // Every kind of person is five instanced meshes (body, arms, legs), however many there are.
  c7.Folk = class {
    constructor(S, names, max = 40, o = {}) {
      const T = c7.T;
      this.S = S;
      this.all = [];
      this.kind = {};
      this.g = new T.Group();
      for (const n of names) {
        const pack = ["r_mens_a", "r_mens_b", "r_mens_c", "r_mens_d", "r_mens_e", "r_mens_f", "b_mens_g", "b_mens_h"].find((p) => c7.pack(p)?.obj[n]);
        const src = c7.pack(pack).obj[n];
        src.updateMatrixWorld(true);
        const parts = [];
        src.traverse((o) => {
          if (!o.isMesh) return;
          const m = o.material;
          m.vertexColors = true;
          const im = new T.InstancedMesh(o.geometry, m, max);
          im.name = "folk";
          im.castShadow = im.receiveShadow = true;
          im.frustumCulled = false;
          im.count = 0;
          const limb = (o.name.match(/_(arm|leg)([LR])/) || (o.parent?.name || "").match(/_(arm|leg)([LR])/) || [""])[0];
          const piv = limb ? new T.Vector3().setFromMatrixPosition(o.matrixWorld).sub(new T.Vector3().setFromMatrixPosition(src.matrixWorld)) : new T.Vector3();
          parts.push({ im, limb, piv });
          this.g.add(im);
        });
        this.kind[n] = parts;
      }
      this.M = [new T.Matrix4(), new T.Matrix4(), new T.Matrix4()];
      this.e = new T.Euler(0, 0, 0, "YXZ");
      this.q = new T.Quaternion();
      this.v = new T.Vector3();
      this.one = new T.Vector3(1, 1, 1);
      (o.parent || S.scene).add(this.g);
    }
    // pose: loop (walk), ren (run), staan, zwaai (wave), hoera, bang (hands on the head), zit, val (on the ground)
    add(o) {
      const p = { n: Object.keys(this.kind)[0], x: 0, y: 0, z: 0, yaw: 0, ph: R() * 6, pose: "staan", sc: 0.95 + R() * 0.1, v: 0, on: true, lean: 0, roll: 0, ...o };
      this.all.push(p);
      return p;
    }
    draw(t) {
      const { e, q, v, one } = this;
      const [A, B, C] = this.M;
      const T = c7.T;
      for (const k in this.kind) for (const p of this.kind[k]) p.n = 0;
      for (const p of this.all) {
        if (!p.on) continue;
        const run = p.pose === "ren" || p.pose === "bang";
        const go = run || p.pose === "loop";
        const s = go ? sin(p.ph) : 0;
        const amp = run ? 0.85 : 0.48;
        e.set(p.lean + (run ? -0.12 : 0) + (p.pose === "val" ? -PI / 2 : 0), p.yaw, p.roll);
        q.setFromEuler(e);
        A.compose(v.set(p.x, p.y + (go ? abs(cos(p.ph)) * 0.035 : 0) + (p.pose === "val" ? 0.16 : 0), p.z), q, new T.Vector3(p.sc, p.sc, p.sc));
        for (const part of this.kind[p.n]) {
          if (part.n >= part.im.instanceMatrix.count) continue;
          if (part.limb) {
            const L = part.limb[4] === "L" ? 1 : -1;
            let rx = 0;
            let rz = 0;
            if (part.limb.startsWith("_leg")) rx = p.pose === "zit" ? 1.42 + 0.06 * sin(t * 1.7 + p.ph + L) : s * amp * L;
            else {
              rx = -s * amp * 0.8 * L;
              if (p.pose === "zwaai" && L < 0) (rx = 2.7), (rz = 0.35 + 0.35 * sin(t * 7 + p.ph));
              if (p.pose === "hoera") (rx = 2.75 + 0.25 * sin(t * 9 + p.ph)), (rz = -L * 0.3);
              if (p.pose === "bang") (rx = 2.3 + 0.15 * s * L), (rz = L * 0.45);
              if (p.pose === "staan") rx = 0.04 * sin(t * 1.3 + p.ph);
              if (p.pose === "zit") (rx = 0.75), (rz = L * 0.1);
              if (p.arm !== undefined && L < 0) (rx = p.arm), (rz = p.armZ || 0);
              if (p.armL !== undefined && L > 0) (rx = p.armL), (rz = p.armLZ || 0);
            }
            e.set(rx, 0, rz);
            B.compose(part.piv, q.setFromEuler(e), one);
            C.multiplyMatrices(A, B);
            part.im.setMatrixAt(part.n++, C);
          } else part.im.setMatrixAt(part.n++, A);
        }
      }
      for (const k in this.kind)
        for (const p of this.kind[k]) {
          p.im.count = p.n;
          p.im.visible = p.n > 0;
          p.im.instanceMatrix.needsUpdate = true;
        }
    }
  };

  // ------------------------------------------------------------------ roads
  // bits: [length, turn in degrees (right is positive)]; the road is moved so that it lies straight at x = 0,
  // heading for -z, at distance `zero`. hill(s) gives the height.
  c7.route = (bits, o = {}) => {
    const st = 4;
    const hs = [];
    let h = 0;
    for (const [len, deg] of bits) {
      const n = Math.max(1, Math.round(len / st));
      for (let i = 0; i < n; i++) {
        const a = i / n;
        const b = (i + 1) / n;
        const f = (t) => t * t * (3 - 2 * t);
        h += ((deg * PI) / 180) * (f(b) - f(a));
        hs.push(h);
      }
    }
    const k = Math.round((o.zero || 0) / st);
    const h0 = hs[Math.min(k, hs.length - 1)];
    const p = [0, 0];
    hs.forEach((a, i) => p.push(p[i * 2] + sin(a - h0) * st, p[i * 2 + 1] - cos(a - h0) * st));
    const X = p[k * 2];
    const Z = p[k * 2 + 1];
    const out = [];
    for (let i = 0; i < p.length; i += 2) out.push(p[i] - X, o.hill ? o.hill((i / 2) * st) : 0, p[i + 1] - Z);
    return new c7.Path({ step: st, p: out });
  };
  // a row of houses along a road: list of { n, w } kinds; off(s) = distance of the fronts from the middle
  c7.houses = (path, side, s0, s1, off, kinds, rnd, o = {}) => {
    const out = [];
    const q = {};
    const a = {};
    const taken = (o.taken ||= []);
    let s = s0;
    while (s < s1) {
      const k = kinds[(rnd() * kinds.length) | 0];
      // walk on until the front is as wide as the house
      let e = s;
      path.at(s, side * off(s), a);
      const ax = a.x;
      const az = a.z;
      do {
        e += 0.5;
        path.at(e, side * off(e), a);
      } while (Math.hypot(a.x - ax, a.z - az) < k.w && e < s + 60);
      const m = (s + e) / 2;
      path.at(m, side * (off(m) + 5.5), q);
      let ok = e <= s1 + 6 && !(o.skip && o.skip(m));
      for (let t = 0; ok && t < path.len; t += 8)
        if (abs(t - m) > 34) {
          const b = path.at(t, 0, a);
          if (Math.hypot(b.x - q.x, b.z - q.z) < (o.clear || 17)) ok = false;
        }
      if (ok) for (const [x, z, r] of taken) if (Math.hypot(x - q.x, z - q.z) < (r + k.w / 2) * 0.86) ok = false;
      if (ok) {
        taken.push([q.x, q.z, k.w / 2]);
        const f = path.at(m, side * off(m), {});
        const p2 = path.at(e, side * off(e), a);
        // the front follows the line between its two corners
        const yaw = Math.atan2(-(p2.x - ax), -(p2.z - az));
        out.push({ n: k.n, s: m, w: k.w, m: c7.mtx((ax + p2.x) / 2, f.y + (o.y || 0), (az + p2.z) / 2, yaw - (side * PI) / 2) });
      }
      s = e + (o.gap ? o.gap(rnd) : 0);
    }
    return out;
  };
  // blows to the left and right with the walking stick, hanging on the camera
  c7.stick = (S) => {
    S.swing = 0;
    S.side = 1;
    S.stick = [1, -1].map((sd) => {
      const o = new c7.T.Group();
      const m = c7.model("z_wapens", "stok");
      m.traverse((x) => x.isMesh && (x.frustumCulled = false));
      o.add(m);
      o.scale.x = sd;
      o.visible = false;
      S.cam.add(o);
      return o;
    });
    S.stick.show = (dt) => {
      S.swing = Math.max(0, S.swing - dt);
      const k = 1 - S.swing / 0.42;
      S.stick.forEach((o, i) => {
        o.visible = (i ? -1 : 1) === S.side && S.swing > 0;
        if (!o.visible) return;
        const sd = i ? -1 : 1;
        const a = c7.smooth(0.05, 0.6, k);
        const up = c7.smooth(0, 0.22, k) * (1 - c7.smooth(0.72, 1, k));
        o.position.set(sd * (0.05 + 0.09 * a), -0.42 + 0.36 * up, -0.04);
        o.rotation.set(-0.12 + 0.1 * a, sd * (0.55 - 1.12 * a), sd * (-0.1 - 0.62 * a), "YXZ");
      });
    };
  };
  // birds that sit on the ground and fly up when you come close
  c7.Birds = class {
    constructor(S, pack, body, wing, max) {
      const T = c7.T;
      const get = (n) => {
        let g = null;
        c7.model(pack, n).traverse((o) => o.isMesh && !g && (g = o));
        const im = new T.InstancedMesh(g.geometry, g.material, max);
        im.frustumCulled = false;
        im.castShadow = true;
        S.scene.add(im);
        return im;
      };
      this.im = [get(body), get(wing), get(wing)];
      this.all = [];
      this.M = [new T.Matrix4(), new T.Matrix4(), new T.Matrix4()];
    }
    flock(x, y, z, n, r) {
      for (let i = 0; i < n; i++) {
        const a = R() * 6.28;
        const d = r * Math.sqrt(R());
        const b = { x0: x + cos(a) * d, y0: y, z0: z + sin(a) * d, yaw0: R() * 6.28, k: R() };
        this.all.push(b);
      }
      this.reset();
    }
    reset() {
      for (const b of this.all) Object.assign(b, { x: b.x0, y: b.y0, z: b.z0, yaw: b.yaw0, fly: 0, vx: 0, vy: 0, vz: 0 });
    }
    update(dt, p, t, vx = 0, vz = 0) {
      const [A, B, C] = this.M;
      let n = 0;
      for (const b of this.all) {
        const d = Math.hypot(b.x - p.x, b.z - p.z);
        if (!b.fly && d < 13 + b.k * 7) {
          const l = d || 1;
          const v = 5 + b.k * 4;
          Object.assign(b, { fly: 0.001, vx: ((b.x - p.x) / l) * v + vx * 0.55, vz: ((b.z - p.z) / l) * v + vz * 0.55, vy: 3.5 + b.k * 3 });
          b.yaw = Math.atan2(-b.vx, -b.vz);
        }
        if (b.fly) {
          b.fly += dt;
          b.x += b.vx * dt;
          b.y += b.vy * dt;
          b.z += b.vz * dt;
        }
        if (d > 170 || b.fly > 9 || n >= this.im[0].instanceMatrix.count) continue;
        const w = b.fly ? sin(b.fly * 34 + b.k * 9) * 0.95 : -1.25;
        const s = 1.25;
        A.copy(c7.mtx(b.x, b.y + 0.07 * s, b.z, b.yaw + (b.fly ? 0 : 0.3 * sin(t * 0.7 + b.k * 20)), s, b.fly ? 0.25 : 0.12 * Math.max(0, sin(t * 3 + b.k * 40))));
        this.im[0].setMatrixAt(n, A);
        B.copy(c7.mtx(0.03, 0.02, 0, 0, 1, 0, w));
        this.im[1].setMatrixAt(n, C.multiplyMatrices(A, B));
        B.copy(c7.mtx(-0.03, 0.02, 0, 0, new c7.T.Vector3(-1, 1, 1), 0, -w));
        this.im[2].setMatrixAt(n, C.multiplyMatrices(A, B));
        n++;
      }
      for (const m of this.im) {
        m.count = n;
        m.instanceMatrix.needsUpdate = true;
        m.material.side = c7.T.DoubleSide;
      }
    }
  };
  // health with the same rules everywhere: hurt, a short pause, and slowly back to half
  c7.heal = (dt, S, to = 50, rate = 2.5) => {
    S.calm = (S.calm || 0) + dt;
    S.blowT = Math.max(0, (S.blowT || 0) - dt);
    if (S.calm > 4 && S.hp < to) S.hp = Math.min(to, S.hp + dt * rate);
  };
  c7.ouch = (S, n, why, txt) => {
    if (S.safe > 0) return;
    S.hp -= n;
    S.calm = 0;
    (S.log ||= {})[why] = (S.log[why] || 0) + n;
    S.why = why;
    S.blowT = 1;
    c7.flash(0.7, 0.05, 0.02, 0.3);
    if (txt) c7.hud.say(txt, "", 900, "#ff9a7a");
  };
  c7.once = (S, k, a, b, ms, col = "#ffd98a") => {
    if ((S.said ||= {})[k]) return false;
    S.said[k] = 1;
    c7.hud.say(a, b, ms, col);
    return true;
  };
  c7.lifeBar = (ctx, S, label = "GEZONDHEID", y = 30) => {
    const me = (S.fake ||= { v: 0, ammo: {} });
    me.hp = S.hp;
    me.hurtT = (S.blowT || 0) * 0.6;
    c7.fpsHud(ctx, { me }, { bare: true });
    c7.hud.bar(ctx, 20, y, 120, label, S.hp / 100, S.hp > 35 ? "#7ad08a" : "#ff6a55", S.hp < 35);
  };
})();
