// Chapter 9: driving a car from the driver's seat, roads that lie in a landscape, lava, herds of animals.
(() => {
  const c7 = G.c7;
  const { sin, cos, PI, abs, hypot } = Math;

  // the same handles as c7.Moto (step, pose, view), so it can ride along a path as well
  c7.Kar = class {
    // o: { pack, name, eye, wheel: [x,y,z,tilt], henk: [x,y,z] or null, dial, mirror }
    constructor(S, o) {
      const T = c7.T;
      this.S = S;
      this.o = o;
      this.rig = new T.Group();
      this.tilt = new T.Group();
      this.sus = new T.Group();
      this.rig.add(this.tilt);
      this.tilt.add(this.sus);
      this.body = c7.model(o.pack, o.name);
      this.wheel = c7.model(o.pack, o.name + "_stuur");
      this.wq = this.wheel.quaternion.clone();
      this.sus.add(this.body, this.wheel);
      if (c7.pack(o.pack).obj.needle_speed) {
        this.nd = c7.model(o.pack, "needle_speed");
        this.nq = this.nd.quaternion.clone();
        this.sus.add(this.nd);
      }
      if (o.henk) {
        this.henk = c7.model("r_mens_c", "henkzit");
        this.henk.position.set(...o.henk);
        this.henk.traverse((x) => x.isMesh && (x.material.vertexColors = true));
        this.sus.add(this.henk);
      }
      this.sus.traverse((x) => {
        if (!x.isMesh) return;
        x.castShadow = x.receiveShadow = true;
        x.frustumCulled = false;
      });
      if (c7.pack(o.pack).obj[o.name + "_spiegel"]) {
        const g = c7.model(o.pack, o.name + "_spiegel");
        this.sus.add(g);
        let m = g;
        g.traverse((x) => x.isMesh && (m = x));
        m.frustumCulled = false;
        c7.mirror(S, m, this.rig, { hide: [this.sus], ...(o.mirror || {}) });
      }
      this.head = new T.Group();
      this.head.position.set(...o.eye);
      this.sus.add(this.head);
      this.head.add(S.cam);
      S.cam.position.set(0, 0, 0);
      S.cam.rotation.set(0, 0, 0);
      S.scene.add(this.rig);
      Object.assign(this, { v: 0, steer: 0, yawRate: 0, phi: 0, roll: 0, dive: 0, bump: 0, bob: 0, look: 0, t: 0, acc: 0, w: 0 });
    }
    // env: vmax, acc, stop, grip, curv, assist, slope, back (highest speed in reverse)
    step(dt, inp, env = {}) {
      const g = 9.81;
      const vmax = env.vmax ?? 30;
      const v0 = this.v;
      let a = 0;
      if (this.v >= 0) {
        a = inp.gas * (env.acc ?? 5) * Math.max(0, 1 - Math.pow(this.v / vmax, 2)) - inp.brake * (this.v > 0.3 ? (env.stop ?? 9) : 0);
        if (this.v > vmax) a -= (this.v - vmax) * 1.2;
        if (!inp.gas) a -= this.v > 0.2 ? 0.5 + this.v * 0.05 : 0;
      }
      a -= (env.slope || 0) * g * 0.35 * Math.min(1, abs(this.v) / 2);
      // standing still with the brake on: reverse
      if (inp.brake && !inp.gas && this.v <= 0.3) {
        this.back = (this.back || 0) + dt;
        if (this.back > 0.22) a = -(env.acc ?? 5) * 0.6 * Math.max(0, 1 + this.v / (env.back ?? 4.5));
      } else this.back = 0;
      if (this.v < 0 && !inp.brake) a = inp.gas ? 9 : Math.min(6, -this.v / dt);
      this.v += a * dt;
      if (abs(this.v) < 0.12 && !inp.gas && !this.back) this.v = 0;
      this.acc = (this.v - v0) / Math.max(dt, 1e-3);
      this.steer = c7.ease(this.steer, inp.steer, env.quick ?? 6, dt);
      // the wheel turns less the faster you go
      const L = env.base ?? 2.0;
      const lat = (env.grip ?? 1) * (env.lat ?? 7.5);
      const sp = Math.max(abs(this.v), 0.1);
      const mx = Math.min(env.lock ?? 0.55, Math.atan((L * lat) / (sp * sp)));
      const help = (env.curv || 0) * this.v * (env.assist ?? 0);
      this.w = (this.v / L) * Math.tan(this.steer * mx) + help;
      const wm = lat / sp;
      this.slip = abs(this.w) > wm * 1.02 ? 1 : 0;
      this.w = c7.clamp(this.w, -wm, wm);
      this.yawRate = this.w;
      return this.w;
    }
    pose(x, y, z, yaw, pitch = 0, roll = 0) {
      this.rig.position.set(x, y, z);
      this.rig.rotation.y = yaw;
      this.tilt.rotation.x = pitch;
      this.tilt.rotation.z = roll;
    }
    view(dt, env = {}) {
      const T = c7.T;
      this.t += dt;
      const v = this.v;
      this.roll = c7.ease(this.roll, c7.clamp(this.w * v * 0.0085, -0.09, 0.09), 5, dt);
      this.dive = c7.ease(this.dive, c7.clamp(-this.acc * 0.0055, -0.045, 0.045), 6, dt);
      this.bump *= Math.exp(-dt * 6);
      const rough = (env.rough ?? 1) * Math.min(1, abs(v) / 11);
      const vib = sin(this.t * 71) * 0.0005 + (sin(this.t * 19.3) + sin(this.t * 31.7)) * 0.0022 * rough;
      this.sus.position.y = vib - this.bump * 0.045;
      this.sus.rotation.set(-this.dive, 0, this.roll + sin(this.t * 13.1) * 0.0022 * rough);
      const turn = c7.clamp((abs(v) > 0.5 ? Math.atan((2.0 * this.w) / Math.max(abs(v), 2)) * Math.sign(v || 1) * 5 : this.steer * 1.2) + this.steer * 0.35, -(this.o.wmax || 1.9), this.o.wmax || 1.9);
      this.wt = c7.ease(this.wt || 0, turn, 10, dt);
      this.wheel.quaternion.copy(this.wq).multiply(new T.Quaternion().setFromAxisAngle(new T.Vector3(0, 1, 0), -this.wt));
      if (this.nd) this.nd.quaternion.copy(this.nq).multiply(new T.Quaternion().setFromAxisAngle(new T.Vector3(0, 1, 0), ((220 - 260 * c7.clamp((abs(v) * 3.6) / (this.o.dial || 120), 0, 1.02)) * PI) / 180));
      this.look = c7.ease(this.look, c7.clamp(this.w * 0.42 + (env.look || 0), -0.5, 0.5), 3.5, dt);
      this.bob = c7.ease(this.bob, this.bump, 14, dt);
      const e = this.o.eye;
      this.head.position.set(e[0] - this.roll * 0.25, e[1] - this.bob * 0.035 + vib * 0.5, e[2] + this.dive * 0.4);
      this.head.rotation.set((this.o.look ?? -0.1) - this.dive * 0.4 + (env.pitch || 0), (this.o.turn || 0) - this.look, -this.roll * 0.55, "YXZ");
      if (this.henk) {
        this.henk.rotation.set(-this.dive * 1.4 + this.bob * 0.03, 0, -this.roll * 1.2 + sin(this.t * 1.7) * 0.012);
        this.henk.position.y = this.o.henk[1] + vib * 2 + this.bob * 0.02;
      }
    }
  };

  // Ground that joins a road to the hills around it: near the road it has the height of the road, further away
  // that of base(x, z). Worked out once on a grid. o: { x0,z0,x1,z1,step, base, flat, reach, skip(s) }
  c7.roadLand = (path, o) => {
    const cell = o.reach || 60;
    const map = new Map();
    const q = {};
    for (let s = 0; s <= path.len; s += 4) {
      if (o.skip?.(s)) continue;
      path.at(s, 0, q);
      const k = Math.floor(q.x / cell) + "," + Math.floor(q.z / cell);
      if (!map.has(k)) map.set(k, []);
      map.get(k).push([q.x, q.y, q.z, s]);
    }
    const nx = Math.round((o.x1 - o.x0) / o.step) + 1;
    const nz = Math.round((o.z1 - o.z0) / o.step) + 1;
    const H = new Float32Array(nx * nz);
    const D = new Float32Array(nx * nz);
    const SS = new Float32Array(nx * nz);
    const flat = o.flat || 8;
    for (let j = 0; j < nz; j++)
      for (let i = 0; i < nx; i++) {
        const x = o.x0 + i * o.step;
        const z = o.z0 + j * o.step;
        const b = o.base(x, z);
        const ci = Math.floor(x / cell);
        const cj = Math.floor(z / cell);
        let best = 1e9;
        let bs = -1;
        let sum = 0;
        let w = 0;
        for (let a = ci - 1; a <= ci + 1; a++)
          for (let c = cj - 1; c <= cj + 1; c++)
            for (const p of map.get(a + "," + c) || []) {
              const d2 = (p[0] - x) ** 2 + (p[2] - z) ** 2;
              if (d2 < best) (best = d2), (bs = p[3]);
              const k = 1 / (d2 * d2 + 40);
              sum += p[1] * k;
              w += k;
            }
        const d = Math.sqrt(best);
        const n = j * nx + i;
        D[n] = d;
        SS[n] = bs;
        H[n] = w ? c7.lerp(sum / w - (o.sink ?? 0.35), b, c7.smooth(flat, cell * 0.92, d)) : b;
      }
    const get = (A) => (x, z) => {
      const fx = c7.clamp((x - o.x0) / o.step, 0, nx - 1.001);
      const fz = c7.clamp((z - o.z0) / o.step, 0, nz - 1.001);
      const i = Math.floor(fx);
      const j = Math.floor(fz);
      const u = fx - i;
      const v = fz - j;
      const k = j * nx + i;
      return (A[k] * (1 - u) + A[k + 1] * u) * (1 - v) + (A[k + nx] * (1 - u) + A[k + nx + 1] * u) * v;
    };
    return { h: get(H), d: get(D), s: get(SS), nx, nz };
  };

  // crust with glowing cracks; uv in metres. U.flow moves it
  c7.lavaMat = (S, o = {}) => {
    const T = c7.T;
    const m = new T.MeshStandardMaterial({ color: 0xffffff, roughness: 0.9, side: T.DoubleSide });
    m.map = c7.tex("r_lava").c;
    const flow = { value: 0 };
    c7.hook(m, "lava" + (o.k || 1), (s) => {
      s.uniforms.uT = c7.U.time;
      s.uniforms.uFlow = flow;
      s.fragmentShader = s.fragmentShader
        .replace("#include <common>", "#include <common>\nuniform float uT, uFlow;")
        .replace("#include <map_fragment>", `vec2 lu = vMapUv * 0.16 + vec2(0.0, uFlow * 0.16); vec3 l1 = texture2D(map, lu).rgb; vec3 l2 = texture2D(map, lu * 0.37 + vec2(0.31, uT * 0.004)).rgb;
          float h1 = smoothstep(0.05, 0.42, l1.r - l1.g * 1.6); float h2 = smoothstep(0.02, 0.30, l2.r - l2.g * 1.6); float hot = clamp(h1 * 0.9 + h2 * ${(0.8 * (o.k || 1)).toFixed(2)} * (0.6 + 0.4 * sin(uT * 1.3 + vMapUv.y * 0.4)), 0.0, 1.3); diffuseColor.rgb = l1 * 0.6;`)
        .replace("#include <emissivemap_fragment>", "totalEmissiveRadiance += (vec3(2.6, 0.36, 0.022) * hot + vec3(1.6, 0.9, 0.16) * smoothstep(0.75, 1.3, hot) * 1.6 + vec3(0.16, 0.018, 0.0));");
    });
    m.flow = flow;
    return m;
  };

  // animals: one body and loose parts, drawn by instancing. pose(p, part, e, t) sets the angles of a part
  c7.Herd = class {
    constructor(S, pack, name, max, pose) {
      const T = c7.T;
      const src = c7.pack(pack).obj[name];
      src.updateMatrixWorld(true);
      this.all = [];
      this.pose = pose;
      this.parts = [];
      const o0 = new T.Vector3().setFromMatrixPosition(src.matrixWorld);
      src.traverse((o) => {
        if (!o.isMesh) return;
        o.material.vertexColors = true;
        const im = new T.InstancedMesh(o.geometry, o.material, max);
        im.name = name;
        im.frustumCulled = false;
        im.castShadow = im.receiveShadow = true;
        im.count = 0;
        const t = (o.name.match(/_p_([A-Za-z]+)/) || (o.parent?.name || "").match(/_p_([A-Za-z]+)/) || [])[1] || "";
        this.parts.push({ im, t, piv: t ? new T.Vector3().setFromMatrixPosition(o.matrixWorld).sub(o0) : new T.Vector3() });
        S.scene.add(im);
      });
      this.max = max;
      this.M = [new T.Matrix4(), new T.Matrix4(), new T.Matrix4()];
      this.e = new T.Euler(0, 0, 0, "YXZ");
      this.q = new T.Quaternion();
      this.v = new T.Vector3();
      this.one = new T.Vector3(1, 1, 1);
      this.sv = new T.Vector3();
    }
    add(o) {
      const p = { x: 0, y: 0, z: 0, yaw: 0, pit: 0, rol: 0, sc: 1, ph: Math.random() * 6.28, run: 0, on: true, ...o };
      this.all.push(p);
      return p;
    }
    draw(t) {
      const { e, q, v, one, sv } = this;
      const [A, B, C] = this.M;
      let n = 0;
      for (const p of this.all) {
        if (!p.on || n >= this.max) continue;
        A.compose(v.set(p.x, p.y, p.z), q.setFromEuler(e.set(p.pit, p.yaw, p.rol)), sv.setScalar(p.sc));
        for (const k of this.parts) {
          if (!k.t) {
            k.im.setMatrixAt(n, A);
            continue;
          }
          e.set(0, 0, 0);
          this.pose(p, k.t, e, t);
          B.compose(k.piv, q.setFromEuler(e), one);
          k.im.setMatrixAt(n, C.multiplyMatrices(A, B));
        }
        n++;
      }
      for (const k of this.parts) {
        k.im.count = n;
        k.im.visible = n > 0;
        k.im.instanceMatrix.needsUpdate = true;
      }
    }
  };
  // four legs that walk: LV RV LA RA (left/right, front/back)
  c7.gait = (p, t, e, amp = 0.6) => {
    const a = p.run * amp;
    const o = { LV: 0, RA: 0.4, RV: PI, LA: PI + 0.4 }[t];
    if (o !== undefined) e.x = sin(p.ph + o) * a;
  };
  void hypot;
  void cos;
})();
