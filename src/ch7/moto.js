// Chapter 7: riding a motorbike in first person. Shared by the exam, the mountain pass,
// the motorway and the motocross track.
(() => {
  const c7 = G.c7;
  const GEARS = [0, 34, 62, 92, 126, 165, 240];
  c7.Moto = class {
    // o: { model: "bike"|"cross", eye: [x,y,z], look }
    constructor(S, o = {}) {
      const T = c7.T;
      this.S = S;
      this.o = o;
      const k = o.model || "bike";
      this.rig = new T.Group();
      this.tilt = new T.Group();
      this.lean = new T.Group();
      this.sus = new T.Group();
      this.rig.add(this.tilt);
      this.tilt.add(this.lean);
      this.lean.add(this.sus);
      this.body = c7.model(k, "bike");
      this.bars = c7.model(k, "bars");
      this.legs = c7.model(k, "legs");
      this.sus.add(this.body, this.bars, this.legs);
      this.barQ = this.bars.quaternion.clone();
      this.nd = [];
      if (k !== "cross")
        for (const n of ["needle_speed", "needle_rpm"]) {
          if (!c7.pack(k).obj[n]) continue;
          const m = c7.model(k, n);
          this.sus.add(m);
          this.nd.push({ m, q: m.quaternion.clone() });
        }
      for (const g of [this.body, this.bars, this.legs])
        g.traverse((x) => {
          if (x.isMesh) {
            x.castShadow = x.receiveShadow = true;
            x.frustumCulled = false;
          }
        });
      this.eye = o.eye || [0, 1.52, 0.12];
      this.head = new T.Group();
      this.head.position.set(...this.eye);
      this.lean.add(this.head);
      this.head.add(S.cam);
      S.cam.position.set(0, 0, 0);
      S.cam.rotation.set(0, 0, 0);
      S.scene.add(this.rig);
      this.axis = new T.Vector3(0, 0.98, 0.2).normalize();
      this.v = 0; // m/s
      this.phi = 0; // lean, right is positive
      this.steer = 0;
      this.yawRate = 0;
      this.dive = 0;
      this.look = 0;
      this.rpm = 1.2;
      this.bump = 0;
      this.slip = 0;
      this.bob = 0;
      this.pit = 0;
      this.t = 0;
    }
    // inp: gas, brake 0..1, steer -1..1; env: grip, curv, assist, slope, vmax, acc, stop, maxLean
    // returns the yaw rate (right is positive)
    step(dt, inp, env = {}) {
      const g = 9.81;
      const grip = env.grip ?? 1;
      const vmax = env.vmax ?? 40;
      const v0 = this.v;
      let a = inp.gas * (env.acc ?? 6.5) * Math.max(0, 1 - Math.pow(this.v / vmax, 2)) - inp.brake * (env.stop ?? 8.5) * Math.min(1, grip * 1.1);
      if (this.v > vmax) a -= (this.v - vmax) * 1.4;
      if (!inp.gas) a -= 0.6 + this.v * 0.035;
      a -= (env.slope || 0) * g * 0.5;
      this.v = Math.max(0, this.v + a * dt);
      if (this.v < 0.15 && !inp.gas) this.v = 0;
      this.acc = (this.v - v0) / Math.max(dt, 1e-3);
      this.steer = c7.ease(this.steer, inp.steer, 9, dt);
      const maxLean = env.maxLean ?? 0.75;
      const help = Math.atan((this.v * this.v * (env.curv || 0)) / g) * (env.assist ?? 0);
      // slow: turning the bars; fast: leaning the bike
      const want = c7.clamp(this.steer * maxLean * c7.clamp(0.35 + this.v / 16, 0.4, 1) + help, -maxLean * 1.25, maxLean * 1.25);
      this.phi = c7.ease(this.phi, this.v < 0.4 ? 0 : want, env.quick ?? 5.5, dt);
      let w = (g * Math.tan(this.phi)) / Math.max(this.v, 3.2);
      const wm = this.v / (env.minR ?? 3.4);
      w = c7.clamp(w, -wm, wm);
      const side = Math.abs(w * this.v) / (g * grip);
      this.slip = side > 1 ? Math.min(1, (side - 1) * 1.4) : 0;
      if (side > 1) w /= 1 + (side - 1) * 0.8;
      this.yawRate = w;
      return w;
    }
    // where the bike is; pitch > 0 is uphill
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
      const kmh = v * 3.6;
      this.lean.rotation.z = -this.phi * 0.82;
      this.dive = c7.ease(this.dive, c7.clamp(-(this.acc || 0) * 0.0045, -0.05, 0.05), 7, dt);
      this.bump *= Math.exp(-dt * 7);
      const rough = (env.rough ?? 1) * Math.min(1, v / 12);
      const vib = Math.sin(this.t * 61) * 0.0006 + (Math.sin(this.t * 23.1) + Math.sin(this.t * 37.7)) * 0.0011 * rough;
      this.sus.position.y = vib - this.bump * 0.05 + (env.sus || 0);
      this.sus.rotation.x = -this.dive * 0.55 + (env.susPitch || 0);
      const bar = v > 0.2 ? Math.atan((1.45 * this.yawRate) / Math.max(v, 2.2)) : this.steer * 0.3;
      const q = new T.Quaternion().setFromAxisAngle(this.axis, -c7.clamp(bar * 1.5, -0.55, 0.55));
      this.bars.quaternion.copy(this.barQ).premultiply(q);
      // the head stays more upright than the bike and looks into the bend
      this.look = c7.ease(this.look, c7.clamp(c7.clamp(this.yawRate * 0.26, -0.24, 0.24) + (env.look || 0), -0.38, 0.38), 3.5, dt);
      this.bob = c7.ease(this.bob, this.bump, 18, dt);
      this.head.position.set(this.eye[0] + this.phi * 0.05, this.eye[1] - this.bob * 0.09 - this.dive * 0.4 + vib * 0.4 + (env.up || 0), this.eye[2] + this.dive * 0.5 + (env.back || 0));
      this.pit = c7.ease(this.pit, env.pitch || 0, 8, dt);
      this.head.rotation.set((this.o.look ?? -0.155) - this.dive * 0.7 + this.pit - this.bob * 0.05, -this.look, this.phi * 0.46, "YXZ");
      let gear = 1;
      while (gear < 6 && kmh > GEARS[gear]) gear++;
      this.gear = kmh < 1 ? 0 : gear;
      const f = (kmh - GEARS[gear - 1] * 0.62) / (GEARS[gear] - GEARS[gear - 1] * 0.62);
      this.rpm = c7.ease(this.rpm, kmh < 3 ? 1.2 : 1.6 + 7.2 * c7.clamp(f, 0, 1.15), 9, dt);
      const set = (i, val, max) => {
        const n = this.nd[i];
        if (n) n.m.quaternion.copy(n.q).multiply(new T.Quaternion().setFromAxisAngle(new T.Vector3(0, 1, 0), ((220 - 260 * c7.clamp(val / max, 0, 1.02)) * Math.PI) / 180));
      };
      set(0, kmh, this.o.dial || 240);
      set(1, this.rpm + (v > 1 ? Math.sin(this.t * 50) * 0.04 : 0), 12);
    }
  };
  // arrow keys as gas, brake and steering
  c7.ride = () => ({ gas: G.held.up ? 1 : 0, brake: G.held.down || G.held.block ? 1 : 0, steer: (G.held.right ? 1 : 0) - (G.held.left ? 1 : 0) });
  c7.speedo = (ctx, v, x = 0, y = 0) => {
    const H = c7.hud;
    H.panel(ctx, G.W - 118 + x, G.H - 62 + y, 106, 48, 0.5);
    H.text(ctx, String(Math.round(v * 3.6)), G.W - 58 + x, G.H - 28 + y, 28, "#fff", "right", 800);
    H.text(ctx, "km/u", G.W - 52 + x, G.H - 28 + y, 11, "#c9c5bd", "left", 600);
  };
})();
