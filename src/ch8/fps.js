// Chapter 8: walking and fighting in first person, rooms with baked light, and the pictures on
// top (health, ammunition, the way to go).
(() => {
  const c7 = G.c7;
  const R = Math.random;
  const { sin, cos, abs, PI } = Math;
  const H = c7.hud;

  c7.ARMS = {
    stok: { model: "stok", type: "slag", name: "Wandelstok", dmg: 42, reach: 1.95, time: 0.6, cone: 0.75, push: 3.2 },
    bijl: { model: "bijl", type: "slag", name: "Brandbijl", dmg: 105, reach: 2.0, time: 0.8, cone: 0.7, push: 3.5, big: true },
    geweer: { model: "geweer", type: "vuur", name: "Jachtgeweer", clip: 2, pellets: 9, dmg: 17, spread: 0.045, range: 26, rate: 0.42, load: 1.7, big: true, push: 2.2, kick: 1 },
    buks: { model: "buks", type: "vuur", name: "Buks", clip: 5, pellets: 1, dmg: 85, spread: 0.002, range: 90, rate: 0.75, load: 1.9, big: true, push: 1.6, kick: 0.7 },
    scherp: { model: "buks", type: "vuur", name: "Scherpschuttersbuks", clip: 5, pellets: 1, dmg: 105, spread: 0.0008, range: 260, rate: 0.85, load: 2.0, big: true, push: 1.0, kick: 0.6 },
    vlam: { model: "vlam", type: "gas", name: "Vlammenwerper", clip: 100, dmg: 70, range: 8 },
  };

  // ------------------------------------------------------------------ rooms
  // the building of a level: walls and furniture with the light already on them, and the walls you bump into
  c7.house = (S, name, o = {}) => {
    const T = c7.T;
    const p = c7.pack(name);
    const J = p.json;
    S.lk = { value: o.light ?? 1 };
    // a second set of lamps (a fire, an alarm) with its own brightness
    S.lk2 = { value: o.light2 ?? 1 };
    const m2 = J.col2 ? (J.col2[0] + J.col2[1] + J.col2[2]) / 3 : 1;
    const C2 = (S.col2 = { value: new T.Vector3(...(J.col2 || [0, 0, 0])).multiplyScalar(1 / m2) });
    const pr = J.probe;
    if (pr) {
      const b = Uint8Array.from(atob(pr.data), (c) => c.charCodeAt(0));
      const f = new Float32Array(new Float32Array(b.buffer, 0, b.length / 4));
      const n = pr.nx * pr.nz;
      const g2 = pr.g2 && new Float32Array(Uint8Array.from(atob(pr.g2), (c) => c.charCodeAt(0)).buffer);
      const rgba = new Float32Array(n * 4);
      for (let i = 0; i < n; i++) {
        for (let k = 0; k < 3; k++) rgba[i * 4 + k] = f[i * 3 + k] * PI;
        rgba[i * 4 + 3] = g2 ? g2[i] * PI : 0;
      }
      const t = S.track(new T.DataTexture(rgba, pr.nx, pr.nz, T.RGBAFormat, T.FloatType));
      t.minFilter = t.magFilter = T.LinearFilter;
      t.needsUpdate = true;
      S.probe = { tPr: { value: t }, uPr: { value: new T.Vector4(pr.x0 - pr.d / 2, pr.z0 - pr.d / 2, 1 / (pr.d * pr.nx), 1 / (pr.d * pr.nz)) }, uPk: S.lk, uPk2: S.lk2, uC2: C2 };
      S.amb = (x, z) => {
        const i = c7.clamp(Math.round((x - pr.x0) / pr.d), 0, pr.nx - 1);
        const j = c7.clamp(Math.round((z - pr.z0) / pr.d), 0, pr.nz - 1);
        const k = (j * pr.nx + i) * 4;
        return ((rgba[k] + rgba[k + 1] + rgba[k + 2]) / 3) * S.lk.value + rgba[k + 3] * S.lk2.value;
      };
    }
    const mats = new Map();
    const g = new T.Group();
    for (const n of o.objects || ["statisch", "spullen"]) {
      const src = p.obj[n];
      if (!src) continue;
      const ob = src.clone(true);
      ob.visible = true;
      ob.traverse((x) => {
        if (!x.isMesh) return;
        const lm = !!x.geometry.attributes.uv1 && n.startsWith("statisch");
        const key = x.material.uuid + lm;
        if (!mats.has(key)) {
          const m = x.material.clone();
          m.hooks = null;
          m.needsTex = x.material.needsTex;
          m.vertexColors = false;
          m.envMapIntensity = 1;
          if (lm) {
            const t = p.img.lm;
            for (const x2 of [t, p.img.lm2])
              if (x2?.flipY) {
                x2.flipY = false;
                x2.colorSpace = T.NoColorSpace;
                x2.generateMipmaps = false;
                x2.minFilter = T.LinearFilter;
                x2.needsUpdate = true;
              }
            const two = !!p.img.lm2;
            c7.hook(m, "lmap" + two, (s) => {
              s.uniforms.tLm = { value: t };
              if (two) Object.assign(s.uniforms, { tLm2: { value: p.img.lm2 }, uLk2: S.lk2, uC2: C2 });
              s.uniforms.uLk = S.lk;
              s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nattribute vec2 uv1; varying vec2 vLm;").replace("#include <uv_vertex>", "#include <uv_vertex>\n vLm = uv1;");
              s.fragmentShader = s.fragmentShader
                .replace("#include <common>", "#include <common>\nuniform sampler2D tLm; uniform float uLk; varying vec2 vLm;" + (two ? "\nuniform sampler2D tLm2; uniform float uLk2; uniform vec3 uC2;" : ""))
                .replace("#include <lights_fragment_maps>", `vec3 irr0_ = irradiance;\n#include <lights_fragment_maps>\n irradiance = irr0_; vec3 lmE = pow(texture2D(tLm, vLm).rgb, vec3(2.4)) * ${(J.lm * PI).toFixed(4)} * uLk + vec3(0.030, 0.032, 0.036) * uLk; ${two ? `lmE += pow(texture2D(tLm2, vLm).r, 2.4) * ${(J.lm * PI).toFixed(4)} * uC2 * uLk2;` : ""} irradiance += lmE; radiance *= clamp(dot(lmE, vec3(0.45)), 0.0, 1.2);`);
            });
          } else {
            const two = !!J.col2;
            c7.hook(m, "vlit" + two, (s) => {
              Object.assign(s.uniforms, { uLk: S.lk, uLk2: S.lk2, uC2: C2 });
              s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nattribute vec4 color; varying vec4 vLi;").replace("#include <uv_vertex>", "#include <uv_vertex>\n vLi = color;");
              s.fragmentShader = s.fragmentShader
                .replace("#include <common>", "#include <common>\nuniform float uLk, uLk2; uniform vec3 uC2; varying vec4 vLi;")
                .replace("#include <lights_fragment_maps>", `vec3 irr0_ = irradiance;\n#include <lights_fragment_maps>\n irradiance = irr0_; vec3 lmE = pow(vLi.rgb, vec3(2.4)) * ${(J.lm * PI).toFixed(4)} * uLk + vec3(0.030, 0.032, 0.036) * uLk; ${two ? `lmE += pow(vLi.a, 2.4) * ${(J.lm * PI).toFixed(4)} * uC2 * uLk2;` : ""} irradiance += lmE; radiance *= clamp(dot(lmE, vec3(0.45)), 0.0, 1.2);`);
            });
          }
          // the lamps themselves go out with the light
          if (/^tl_|^lamp|^scherm|^sneeuw/.test(m.name)) c7.hook(m, "uit", (s) => (s.fragmentShader = s.fragmentShader.replace("#include <emissivemap_fragment>", "#include <emissivemap_fragment>\n totalEmissiveRadiance *= uLk * uLk;")));
          if (/^alarm/.test(m.name)) c7.hook(m, "alarm", (s) => ((s.uniforms.uLk2 = S.lk2), (s.fragmentShader = s.fragmentShader.replace("#include <emissivemap_fragment>", "#include <emissivemap_fragment>\n totalEmissiveRadiance *= uLk2;"))));
          mats.set(key, m);
        }
        x.material = mats.get(key);
        x.castShadow = o.cast !== false;
        x.receiveShadow = true;
      });
      c7.dress(ob);
      g.add(ob);
    }
    S.scene.add(g);
    S.house = g;
    S.nav = new c7.Nav(J.cols || [], J.bounds, o.nav);
    S.spots = J.spots || {};
    if (o.env) c7.roomEnv(S, ...o.env);
    return g;
  };
  // something loose in a room (a door, a box): takes its light from the light map of the place
  c7.thing = (S, pack, name, x, y, z, ry = 0) => {
    const m = c7.model(pack, name);
    const mats = (S.thingM ||= new Map());
    m.traverse((o) => {
      if (!o.isMesh) return;
      if (!mats.has(o.material)) {
        const c = o.material.clone();
        c.hooks = null;
        c.vertexColors = o.material.vertexColors;
        if (o.material.normalMap && o.material.needsTex) c7.packedNormal(c);
        c7.probeHook(S, c);
        mats.set(o.material, c);
      }
      o.material = mats.get(o.material);
      o.castShadow = o.receiveShadow = true;
    });
    m.position.set(x, y, z);
    m.rotation.y = ry;
    S.scene.add(m);
    return m;
  };

  // ------------------------------------------------------------------ the player
  const REST = 50; // as far as you get by resting
  const HARD = 1.3; // how hard everything hits you
  c7.Fps = class {
    // o: { x, z, yaw, arms: ["stok"], eye, floor, speed, lamp }
    constructor(S, o = {}) {
      const T = c7.T;
      this.S = S;
      this.o = o;
      this.floor = o.floor || (() => 0);
      this.rig = new T.Group();
      this.rig.rotation.order = "YXZ";
      S.scene.add(this.rig);
      this.rig.add(S.cam);
      S.cam.position.set(0, 0, 0);
      S.cam.rotation.set(0, 0, 0);
      this.hold = new T.Group(); // everything in your hands, small and close so that it never sticks into a wall
      this.hold.scale.setScalar(0.42);
      S.cam.add(this.hold);
      this.views = {};
      this.arms = o.arms || ["stok"];
      for (const n of [...this.arms, ...(o.extra || [])]) this.view(n);
      this.flash = new T.PointLight(0xffc070, 0, 14, 1.6);
      this.flash.position.set(0.05, -0.05, -0.6);
      S.cam.add(this.flash);
      if (o.lamp) {
        const L = (this.lamp = new T.SpotLight(0xfff0d6, o.lamp, 34, 0.52, 0.9, 1.35));
        L.castShadow = true;
        L.shadow.mapSize.set(1024, 1024);
        L.shadow.camera.near = 0.15;
        L.shadow.camera.far = 30;
        L.shadow.bias = -0.0006;
        L.shadow.normalBias = 0.02;
        L.position.set(-0.16, -0.12, 0);
        L.target.position.set(0, -0.10, -6);
        S.cam.add(L, L.target);
        this.glow = new T.PointLight(0xfff0d6, 0, 1.3, 1.5); // a bit of it falls on your own hands
        this.glow.position.set(0.02, 0.16, -0.12);
        S.cam.add(this.glow);
        this.lampI = o.lamp;
        this.lampOn = true;
      }
      const sp = c7.pack("z_bloed").img.spat;
      this.fire = new c7.Particles(S, { max: 260, img: sp, grid: 4, add: true, near: 0.2, order: 8 });
      this.smoke = new c7.Particles(S, { max: 90, img: c7.pack("common").img.sprites, grid: 4, near: 0.5, order: 6 });
      if (o.mouse !== false) this.mouse();
      this.put(o.x || 0, o.z || 0, o.yaw || 0);
    }
    view(n) {
      const w = c7.ARMS[n];
      const g = c7.thing(this.S, "z_wapens", w ? w.model : n, 0, 0, 0);
      this.S.scene.remove(g);
      const h = new c7.T.Group();
      h.add(g);
      g.traverse((x) => {
        x.frustumCulled = false;
        if (x.isMesh) x.castShadow = false;
      });
      h.visible = false;
      this.hold.add(h);
      return (this.views[n] = h);
    }
    put(x, z, yaw = 0) {
      Object.assign(this, { x, z, y: this.floor(x, z), yaw, pitch: 0, vx: 0, vz: 0, r: 0.3, hp: 100, hurtT: 0, safe: 9, bob: 0, turn: 0, recoil: 0, rise: 0, swing: 0, cool: 0, load: 0, sway: 0, crouch: 0, dead: 0, quiet: false, shots: 0, hits: 0, });
      this.lampOn = !!this.lamp && !this.o.lampOff;
      this.ammo = {};
      for (const n of Object.keys(this.views)) this.ammo[n] = c7.ARMS[n]?.clip || 0;
      this.pick(this.arms[0]);
      this.apply(0);
    }
    light(on) {
      if (!this.lamp) return;
      this.lampOn = on;
      this.pick(this.arm);
    }
    pick(n) {
      this.arm = n;
      for (const k of Object.keys(this.views)) this.views[k].visible = k === n || (k === "lamp" && !!this.lampOn && c7.ARMS[n]?.type === "slag" && n === "stok");
      this.raise = 0;
    }
    get w() {
      return c7.ARMS[this.arm];
    }
    // look around with the mouse: click in the picture first
    mouse() {
      const cv = document.getElementById("gameCanvas");
      const mv = (e) => {
        if (document.pointerLockElement !== cv || c7.S !== this.S || this.S.ended) return;
        const k = 0.0022 * (this.o.mouseK?.() ?? 1);
        this.yaw -= e.movementX * k;
        this.pitch = c7.clamp(this.pitch - e.movementY * k, -1.2, 1.2);
        this.sway = c7.clamp(this.sway + e.movementX * 0.0006, -0.08, 0.08);
      };
      document.addEventListener("mousemove", mv);
      this.S.own.push(() => {
        document.removeEventListener("mousemove", mv);
        if (document.pointerLockElement) document.exitPointerLock?.();
      });
    }
    get locked() {
      return document.pointerLockElement === document.getElementById("gameCanvas");
    }
    click() {
      if (!this.locked && !window.C7_TEST) {
        try {
          document.getElementById("gameCanvas").requestPointerLock?.()?.catch?.(() => {});
        } catch (e) {}
      }
      this.S.trigger = 0.15;
    }
    // the zombie closest to where you look
    target(max, cone) {
      const fx = -sin(this.yaw);
      const fz = -cos(this.yaw);
      let best = null;
      let bs = 1e9;
      // S.marks: other things worth shooting at { x, y (minus eye height), z, scale: 1 }
      for (const q of this.S.marks ? this.S.horde.all.concat(this.S.marks) : this.S.horde.all) {
        const dx = q.x - this.x;
        const dz = q.z - this.z;
        const l = Math.hypot(dx, dz);
        if (l > max || l < 0.01 || q.hide) continue;
        const a = Math.atan2(dx * -fz + dz * fx, dx * fx + dz * fz);
        if (abs(a) > cone + 0.35 / l) continue;
        const s = abs(a) * 3 + l * 0.12;
        if (s < bs && (!this.S.nav || this.S.nav.clear(this.x, this.z, q.x, q.z))) {
          bs = s;
          best = { q, l, a };
        }
      }
      return best;
    }
    update(dt, inp = {}) {
      const S = this.S;
      const K = G.keys || {};
      const can = !this.dead && !inp.freeze;
      let f = can ? (G.held.up ? 1 : 0) - (G.held.down ? 1 : 0) : 0;
      let st = can ? (K.KeyD ? 1 : 0) - (K.KeyA ? 1 : 0) : 0;
      let tr = can ? (G.held.right && !K.KeyD ? 1 : 0) - (G.held.left && !K.KeyA ? 1 : 0) : 0;
      if (inp.f !== undefined) f = inp.f;
      const sneak = (this.sneak = !!(G.held.block || K.KeyC) && this.o.sneak !== false && can);
      this.crouch = c7.ease(this.crouch, sneak ? 0.55 : 0, 8, dt);
      const run = !sneak && (K.ShiftLeft || K.ShiftRight);
      this.run = !!run && f > 0;
      const sp = (this.o.speed || 2.7) * (this.run ? 1.45 : 1) * (inp.slow ?? 1) * (sneak ? 0.55 : 1) * (f < 0 ? 0.7 : 1);
      // the keys turn slowly at first, so that you can aim with them
      this.turn = tr ? c7.ease(this.turn, tr * 2.25 * (inp.tk ?? 1), tr * this.turn < 0 ? 20 : 4.2, dt) : c7.ease(this.turn, 0, 22, dt);
      this.yaw -= this.turn * dt;
      this.sway = c7.ease(this.sway, this.turn * 0.018, 6, dt);
      const n = Math.hypot(f, st) || 1;
      const s = sin(this.yaw);
      const c = cos(this.yaw);
      const wx = ((-s * f + c * st) / n) * sp;
      const wz = ((-c * f - s * st) / n) * sp;
      this.vx = c7.ease(this.vx, wx, inp.slip ? 1.6 : 11, dt);
      this.vz = c7.ease(this.vz, wz, inp.slip ? 1.6 : 11, dt);
      this.x += (this.vx + (inp.dx || 0)) * dt;
      this.z += (this.vz + (inp.dz || 0)) * dt;
      S.nav?.slide(this, this.r);
      if (S.horde)
        for (const q of S.horde.all) {
          const dx = this.x - q.x;
          const dz = this.z - q.z;
          const l = Math.hypot(dx, dz);
          const m = q.state === "kruip" ? 0.45 : 0.62;
          if (l > m || l < 0.001) continue;
          this.x += (dx / l) * (m - l) * 0.5;
          this.z += (dz / l) * (m - l) * 0.5;
          q.x -= (dx / l) * (m - l) * 0.5;
          q.z -= (dz / l) * (m - l) * 0.5;
        }
      S.nav?.slide(this, this.r);
      this.v = Math.hypot(this.vx, this.vz);
      this.bob += this.v * dt * 2.35;
      this.quiet = (this.v < 1.6 && !this.run) || sneak;
      this.y = c7.ease(this.y, this.floor(this.x, this.z), 14, dt);
      // out of breath you get a little better, but never above half: the rest has to come out of a first-aid kit
      this.safe += dt;
      if (this.safe > 5 && !this.dead && this.hp < REST) this.hp = Math.min(REST, this.hp + dt * (this.o.heal ?? 7) * 0.5);
      this.hurtT = Math.max(0, this.hurtT - dt);
      this.cool -= dt;
      this.raise = Math.min(1, (this.raise || 0) + dt * 3.2);
      this.recoil = c7.ease(this.recoil, 0, 7, dt);
      this.rise = c7.ease(this.rise, 0, 5, dt);
      S.trigger = Math.max(0, (S.trigger || 0) - dt);
      const w = this.w;
      // help with aiming: up and down goes by itself with the keys, left and right a little
      if (w && w.type !== "geen" && !this.locked && can) {
        const t = this.target(w.type === "slag" ? 3 : this.o.aim || 16, w.type === "slag" ? 0.6 : (inp.cone ?? 0.16));
        const eye = this.y + this.eye();
        let want = this.o.pitch || 0;
        if (t) {
          const hy = t.q.y + (t.q.state === "kruip" ? 0.25 : w.type === "slag" ? 1.45 : (t.q.aimY ?? 1.38)) * t.q.scale;
          want = Math.atan2(hy - eye, t.l);
          if (!tr || abs(t.a) < 0.05) this.yaw -= t.a * Math.min(1, dt * (w.type === "slag" ? 5 : 3.2));
        }
        if (!inp.look || t) this.pitch = c7.ease(this.pitch, want, t ? 8 : 2.5, dt);
      }
      if (inp.look && can) this.pitch = c7.clamp(this.pitch + ((G.held.up ? 1 : 0) - (G.held.down ? 1 : 0)) * inp.look * dt, -1.2, 1.2);
      if (can && (G.held.action || (G.mouseDown && this.locked) || S.trigger > 0)) this.attack(dt);
      else this.gas = false;
      this.weapon(dt);
      if (this.lamp) {
        const k = this.lampOn ? this.lampI * (inp.lamp ?? 1) : 0;
        this.lamp.intensity = c7.ease(this.lamp.intensity, k, 18, dt);
        this.glow.intensity = this.lamp.intensity * 0.004;
      }
      this.fire.update(dt);
      this.smoke.update(dt);
      this.flash.intensity *= Math.exp(-dt * 26);
      if (this.dead) this.dead += dt;
      this.apply(dt, inp);
    }
    eye() {
      return (this.o.eye || 1.6) - this.crouch * (this.o.duck || 0.6);
    }
    apply(dt, inp = {}) {
      const b = Math.min(1, (this.v || 0) / 2.6);
      const cam = this.S.cam;
      const fall = Math.min(1, this.dead * 1.4);
      this.rig.position.set(this.x + (inp.ox || 0), this.y + this.eye() + sin(this.bob * 2) * 0.028 * b - fall * fall * 1.25 + (inp.oy || 0), this.z + (inp.oz || 0));
      this.rig.rotation.set(0, this.yaw, 0);
      const h = this.hurtT;
      cam.rotation.set(this.pitch + this.rise * 0.12 + h * 0.05, sin(this.bob) * 0.004 * b, sin(this.bob) * 0.006 * b + h * (this.hurtS || 0) * 0.12 + fall * 0.9 + (inp.roll || 0), "YXZ");
      this.S.cam.updateMatrixWorld();
      const k = this.hold;
      const u = 1 - c7.smooth(0, 1, this.raise ?? 1);
      k.position.set((cos(this.bob) * 0.012 * b - this.sway * 0.35) * 0.42, (-abs(sin(this.bob)) * 0.014 * b - 0.01 * b - u * 0.35 + this.pitch * 0.02) * 0.42, this.recoil * 0.10 * 0.42);
      k.rotation.set(-this.recoil * -0.16 - u * 0.5 + this.pitch * 0.04, this.sway * 1.4, sin(this.bob) * 0.012 * b);
    }
    attack(dt) {
      const w = this.w;
      const S = this.S;
      if (!w) return;
      if (w.type === "slag") {
        if (this.swing > 0 || this.cool > 0) return;
        this.swing = 0.0001;
        this.struck = false;
        this.side = -(this.side || -1);
        return;
      }
      if (w.type === "vuur") {
        if (this.cool > 0 || this.load > 0 || this.raise < 0.8) return;
        if (this.ammo[this.arm] <= 0) return void this.reload();
        this.shoot();
      }
      if (w.type === "gas") {
        if (this.ammo[this.arm] <= 0) return void (this.gas = false);
        this.gas = true;
        this.ammo[this.arm] = Math.max(0, this.ammo[this.arm] - dt * (w.use || 9));
        this.burn(dt);
      }
    }
    reload() {
      const w = this.w;
      if (this.load > 0 || w.type !== "vuur" || this.ammo[this.arm] >= w.clip) return;
      if (S_empty(this)) return void H.say("Geen kogels meer!", "", 900, "#ff9a7a");
      this.load = w.load;
    }
    ray(spread = 0) {
      const T = c7.T;
      const d = new T.Vector3(0, 0, -1).applyQuaternion(this.S.cam.getWorldQuaternion(new T.Quaternion()));
      d.x += (R() - 0.5) * 2 * spread;
      d.y += (R() - 0.5) * 2 * spread;
      d.z += (R() - 0.5) * 2 * spread;
      return { o: this.S.cam.getWorldPosition(new T.Vector3()), d: d.normalize() };
    }
    shoot() {
      const w = this.w;
      const S = this.S;
      this.ammo[this.arm]--;
      this.shots++;
      this.cool = w.rate;
      this.recoil = 1.1 * w.kick;
      this.rise = 0.5 * w.kick;
      S.shake = Math.max(S.shake, 0.6 * w.kick);
      this.flash.intensity = 34;
      const got = new Map();
      let any = false;
      for (let i = 0; i < w.pellets; i++) {
        const { o, d } = this.ray(w.spread * (0.3 + R()));
        const wall = S.nav?.ray(o.x, o.z, d.x, d.z, w.range);
        const cosP = Math.hypot(d.x, d.z) || 1;
        let far = wall ? wall.t / cosP : w.range;
        const bl = S.block?.(o, d); // cover out in the open
        if (bl && bl < far) far = bl;
        const h = S.horde?.ray(o, d, far, this.locked ? 1 : 1.35);
        if (h) {
          any = true;
          const k = got.get(h.q) || { n: 0, h, parts: {} };
          k.n++;
          k.parts[h.part] = (k.parts[h.part] || 0) + 1;
          got.set(h.q, k);
        } else if (wall && i < 5) {
          const y = o.y + d.y * far;
          this.spark(wall.x, y, wall.z, wall.nx, wall.nz);
        } else if (bl && bl === far) {
          this.spark(o.x + d.x * far, o.y + d.y * far, o.z + d.z * far, -d.x, -d.z);
        } else if (d.y < 0 && i < 5) {
          const t = (o.y - (this.o.low ?? this.floor(this.x, this.z))) / -d.y;
          if (t < w.range) this.spark(o.x + d.x * t, o.y + d.y * t, o.z + d.z * t, 0, 0);
        }
        S.onRay?.(o, d, far, h);
      }
      for (const [q, k] of got) {
        const l = Math.hypot(q.x - this.x, q.z - this.z) || 1;
        const part = Object.entries(k.parts).sort((a, b) => b[1] - a[1])[0][0];
        const head = k.parts.kop ? "kop" : part;
        S.horde.hurt(q, w.dmg * k.n * c7.clamp(1.4 - l / w.range, 0.45, 1), { part: head, dx: (q.x - this.x) / l, dz: (q.z - this.z) / l, p: k.h.p, big: w.big && (k.n > 3 || w.pellets === 1), push: w.push, force: w.pellets > 1 && l < 6 ? 1.8 : 1 });
      }
      if (any) this.hits++;
      const m = this.muzzle();
      for (let i = 0; i < 4; i++) this.fire.add({ x: m.x, y: m.y, z: m.z, life: 0.05 + R() * 0.04, size: 0.10 + R() * 0.12, grow: 1.5, col: [3.0, 1.7, 0.7], a: 0.9, cell: 8 + (i % 2), fadeIn: 0.01 });
      for (let i = 0; i < 6; i++) this.smoke.add({ x: m.x, y: m.y, z: m.z, vx: m.dx * (1 + R() * 2) + (R() - 0.5) * 0.4, vy: 0.2 + R() * 0.3, vz: m.dz * (1 + R() * 2) + (R() - 0.5) * 0.4, life: 0.7 + R() * 0.6, size: 0.05, grow: 0.45, drag: 3, col: S.probe ? [0.2, 0.19, 0.18] : [0.5, 0.5, 0.5], a: 0.28, cell: i % 4 });
      S.horde?.wake(this.x, this.z, this.o.noise || 14);
      S.onShot?.();
      if (this.ammo[this.arm] <= 0) this.wantLoad = 0.35;
    }
    muzzle() {
      const T = c7.T;
      const l = 0.44 + 0.0;
      const p = new T.Vector3(0.035, -0.045, -l).applyMatrix4(this.S.cam.matrixWorld);
      const d = new T.Vector3(0, 0, -1).applyQuaternion(this.S.cam.getWorldQuaternion(new T.Quaternion()));
      return { x: p.x, y: p.y, z: p.z, dx: d.x, dy: d.y, dz: d.z };
    }
    spark(x, y, z, nx, nz) {
      for (let i = 0; i < 4; i++) this.fire.add({ x: x + nx * 0.02, y, z: z + nz * 0.02, vx: nx * 2 + (R() - 0.5) * 3, vy: R() * 2.5, vz: nz * 2 + (R() - 0.5) * 3, life: 0.18 + R() * 0.2, size: 0.008, grav: 9, st: 0.02, col: [3, 1.8, 0.8], cell: 10 });
      this.smoke.add({ x: x + nx * 0.05, y, z: z + nz * 0.05, vx: nx * 0.5, vy: 0.2, vz: nz * 0.5, life: 0.6, size: 0.05, grow: 0.35, col: [0.4, 0.38, 0.35], a: 0.35, cell: (R() * 4) | 0 });
    }
    burn(dt) {
      const S = this.S;
      const w = this.w;
      this.flash.intensity = 30;
      const m = this.muzzle();
      this.bt = (this.bt || 0) + dt;
      while (this.bt > 0.011) {
        this.bt -= 0.011;
        const sp = 9 + R() * 3;
        this.fire.add({ x: m.x + (R() - 0.5) * 0.04, y: m.y, z: m.z + (R() - 0.5) * 0.04, vx: m.dx * sp + (R() - 0.5) * 1.6, vy: m.dy * sp + 0.6 + (R() - 0.5) * 1.4, vz: m.dz * sp + (R() - 0.5) * 1.6, drag: 1.5, grav: -1.6, life: 0.45 + R() * 0.35, size: 0.05, grow: 1.35, spin: (R() - 0.5) * 5, col: [1.5, 0.62 + R() * 0.2, 0.18], a: 0.5, cell: 12 + ((R() * 4) | 0), fadeIn: 0.05 });
      }
      for (const q of [...S.horde.all]) {
        const dx = q.x - this.x;
        const dz = q.z - this.z;
        const l = Math.hypot(dx, dz) || 1;
        if (l > w.range) continue;
        const a = (dx * m.dx + dz * m.dz) / (l * Math.hypot(m.dx, m.dz));
        if (a < cos(0.22 + 0.5 / l) || !S.nav?.clear(this.x, this.z, q.x, q.z)) continue;
        q.fireT = 3.5;
        q.hp -= w.dmg * dt * (q.fireK ?? 1);
        q.awake = true;
        if (q.hp <= 0) S.horde.kill(q, dx / l, dz / l, 1);
      }
    }
    weapon(dt) {
      const S = this.S;
      const w = this.w;
      if (!w) return;
      const v = this.views[this.arm];
      if (this.wantLoad > 0 && (this.wantLoad -= dt) <= 0) this.reload();
      if (w.type === "slag") {
        let q = 0;
        if (this.swing > 0) {
          this.swing += dt;
          q = this.swing / w.time;
          if (!this.struck && q > 0.42) {
            this.struck = true;
            this.strike(w);
          }
          if (q >= 1) {
            this.swing = q = 0;
            this.cool = 0.05;
          }
        }
        // back, a fast blow across the picture, and slowly home
        const back = c7.smooth(0, 0.26, q) - c7.smooth(0.26, 0.46, q);
        const go = c7.smooth(0.26, 0.46, q) - c7.smooth(0.55, 1, q);
        const s = this.side || 1;
        if (w.big) {
          v.rotation.set(back * 0.75 - go * 1.05, go * 0.18, back * -0.25 + go * 0.3);
          v.position.set(-go * 0.10, back * 0.18 - go * 0.05, -go * 0.20);
        } else {
          v.rotation.set(back * 0.55 - go * 0.85, -back * 0.45 + go * (s > 0 ? 0.75 : 0.35), back * -0.35 + go * (s > 0 ? 0.9 : 0.25));
          v.position.set(back * 0.05 - go * 0.16, back * 0.12 + go * 0.02, -go * 0.24);
        }
      } else if (w.type === "vuur") {
        if (this.load > 0) {
          const a = this.load;
          this.load -= dt;
          const q = 1 - Math.max(0, this.load) / w.load;
          const dip = c7.smooth(0, 0.18, q) - c7.smooth(0.8, 1, q);
          v.rotation.set(-dip * 0.35, dip * 0.25, dip * -0.55);
          v.position.set(-dip * 0.03, -dip * 0.10 - (q > 0.35 && q < 0.7 ? sin((q - 0.35) * 36) * 0.012 : 0), dip * 0.04);
          const br = v.getObjectByName(w.model + "_loop");
          if (br) br.rotation.x = -(c7.smooth(0.12, 0.28, q) - c7.smooth(0.72, 0.84, q)) * 0.62;
          if (a > 0 && this.load <= 0) {
            const n = Math.min(w.clip - this.ammo[this.arm], this.stock ? (this.stock[this.arm] ?? 1e9) : 1e9);
            this.ammo[this.arm] += n;
            if (this.stock && this.stock[this.arm] !== undefined) this.stock[this.arm] -= n;
          }
        } else {
          v.rotation.set(0, 0, 0);
          v.position.set(0, 0, 0);
        }
      }
    }
    strike(w) {
      const S = this.S;
      const fx = -sin(this.yaw);
      const fz = -cos(this.yaw);
      let n = 0;
      const list = S.horde.near(this.x, this.z, w.reach + 0.3).map((q) => ({ q, l: Math.hypot(q.x - this.x, q.z - this.z) || 0.01 })).sort((a, b) => a.l - b.l);
      for (const { q, l } of list) {
        const dx = (q.x - this.x) / l;
        const dz = (q.z - this.z) / l;
        if (l > w.reach + (q.r - 0.3) || dx * fx + dz * fz < cos(w.cone + 0.25 / l) || n >= 2) continue;
        n++;
        const T = c7.T;
        const low = q.state === "kruip";
        const part = low ? "kop" : R() < 0.45 ? "kop" : R() < 0.6 ? "romp" : R() < 0.5 ? "armL" : "armR";
        const p = new T.Vector3(q.x - dx * 0.15, q.y + (low ? 0.3 : part === "kop" ? 1.6 : 1.25) * q.scale, q.z - dz * 0.15);
        const sx = (this.side || 1) * 0.6;
        S.horde.hurt(q, (w.dmg * (n > 1 ? 0.6 : 1) * (0.9 + R() * 0.2)) / (part === "kop" ? 1.9 : 1), { part, dx: dx * 0.8 - dz * sx, dz: dz * 0.8 + dx * sx, p, push: w.push, big: w.big, force: 1.1 });
      }
      if (n) {
        S.shake = Math.max(S.shake, 0.5);
        this.hits++;
      } else S.onStrike?.(this.x + fx * 1.2, this.z + fz * 1.2);
      S.horde.wake(this.x, this.z, 3.5);
    }
    hurt(d, from) {
      if (this.dead || this.S.ended) return;
      this.hp -= d * HARD * (this.o.soft ?? 1);
      this.safe = 0;
      this.hurtT = 0.5;
      this.hurtS = R() < 0.5 ? 1 : -1;
      this.S.shake = Math.max(this.S.shake, 1.1);
      if (from) {
        const a = Math.atan2(from.x - this.x, from.z - this.z);
        this.hitDir = a;
      }
      if (this.hp <= 0) {
        this.hp = 0;
        this.dead = 0.001;
        this.S.onDead?.(from);
      }
    }
  };
  function S_empty(f) {
    return f.stock && f.stock[f.arm] !== undefined && f.stock[f.arm] <= 0;
  }

  // ------------------------------------------------------------------ on top of the picture
  let spat = null;
  c7.fpsHud = (ctx, S, o = {}) => {
    const f = S.me;
    const W = G.W;
    const Ht = G.H;
    // blood at the edges when you are hurt
    const k = c7.clamp((1 - f.hp / 100) * 0.9 + f.hurtT * 0.7, 0, 1);
    if (k > 0.02) {
      const g = ctx.createRadialGradient(W / 2, Ht / 2, Ht * 0.42, W / 2, Ht / 2, W * 0.60);
      g.addColorStop(0, "rgba(120,0,0,0)");
      g.addColorStop(1, `rgba(${G.gore ? "105,2,2" : "20,20,24"},${0.75 * k})`);
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, W, Ht);
      if (G.gore && c7.pack("z_bloed")) {
        spat ||= [[40, 60, 190, 0], [W - 70, 90, 210, 5], [90, Ht - 60, 230, 8], [W - 90, Ht - 40, 240, 3], [W * 0.55, 10, 150, 6]];
        const im = c7.pack("z_bloed").img.vlek.image;
        const c = im.width / 4;
        ctx.globalAlpha = c7.clamp(k * 1.1 - 0.15, 0, 0.8);
        for (const [x, y, s, n] of spat) ctx.drawImage(im, (n % 4) * c, ((n / 4) | 0) * c, c, c, x - s / 2, y - s / 2, s, s);
        ctx.globalAlpha = 1;
      }
    }
    if (o.bare) return;
    H.bar(ctx, 20, 30, 110, "GEZONDHEID", f.hp / 100, f.hp > 35 ? "#7ad08a" : "#ff6a55", f.hp < 35);
    const w = f.w;
    if (w && o.arm !== false) {
      H.panel(ctx, W - 150, Ht - 52, 138, 38, 0.5);
      H.text(ctx, w.name, W - 140, Ht - 38, 9, "#c9c5bd", "left", 600);
      if (w.type === "vuur") {
        for (let i = 0; i < w.clip; i++) {
          ctx.fillStyle = i < f.ammo[f.arm] ? "#e0b25a" : "rgba(255,255,255,0.18)";
          ctx.fillRect(W - 139 + i * 11, Ht - 32, 7, 13);
        }
        const st = f.stock?.[f.arm];
        if (f.load > 0) H.text(ctx, "laden…", W - 24, Ht - 21, 11, "#ffd98a", "right", 700);
        else H.text(ctx, st === undefined ? "∞" : String(st), W - 24, Ht - 20, 15, st === 0 ? "#ff8a6a" : "#fff", "right", 800);
      } else if (w.type === "gas") {
        ctx.fillStyle = "rgba(255,255,255,0.18)";
        ctx.fillRect(W - 139, Ht - 30, 116, 8);
        ctx.fillStyle = "#ff9a4a";
        ctx.fillRect(W - 139, Ht - 30, 1.16 * f.ammo[f.arm], 8);
      } else H.text(ctx, "spatie = slaan", W - 140, Ht - 22, 11, "#fff", "left", 600);
    }
    if (w && w.type !== "slag" && o.cross !== false) {
      ctx.strokeStyle = "rgba(255,255,255,0.75)";
      ctx.lineWidth = 1.4;
      const g = 5 + f.recoil * 10 + f.v * 1.2;
      ctx.beginPath();
      for (const [x, y] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        ctx.moveTo(W / 2 + x * g, Ht / 2 + y * g);
        ctx.lineTo(W / 2 + x * (g + 6), Ht / 2 + y * (g + 6));
      }
      ctx.stroke();
    }
    // somebody behind you or beside you
    if (S.horde)
      for (const q of S.horde.all) {
        const dx = q.x - f.x;
        const dz = q.z - f.z;
        const l = Math.hypot(dx, dz);
        if (l > 3.2 || !q.awake) continue;
        const a = Math.atan2(sin(Math.atan2(-dx, -dz) - f.yaw), cos(Math.atan2(-dx, -dz) - f.yaw));
        if (abs(a) < 0.75) continue;
        ctx.save();
        ctx.translate(W / 2, Ht / 2);
        ctx.rotate(-a);
        ctx.fillStyle = `rgba(255,70,50,${c7.clamp(1.3 - l / 3.2, 0.2, 0.85)})`;
        ctx.beginPath();
        ctx.moveTo(0, -150);
        ctx.lineTo(17, -132);
        ctx.lineTo(-17, -132);
        ctx.fill();
        ctx.restore();
      }
    const g = S.goal;
    if (g && o.goal !== false) {
      let dx = g.x - f.x;
      let dz = g.z - f.z;
      let l = Math.hypot(dx, dz);
      if (S.nav && !g.direct) {
        // the way round the walls, not straight through them
        if (S.goalFor !== g) {
          S.goalFor = g;
          S.goalD = new Uint16Array(S.nav.nx * S.nav.nz);
          S.nav.field(g.x, g.z, S.goalD);
        }
        const n = {};
        let x = f.x;
        let z = f.z;
        for (let i = 0; i < 9; i++) {
          S.nav.dir(x, z, n, S.goalD);
          if (!n.ok) break;
          if (i === 0 && n.d < 60000) l = Math.max(Math.min(l, 2), n.d * S.nav.c * 0.85);
          x += n.x * S.nav.c;
          z += n.z * S.nav.c;
        }
        if (Math.hypot(x - f.x, z - f.z) > 0.5) {
          dx = x - f.x;
          dz = z - f.z;
        }
      }
      const a = Math.atan2(-dx, -dz) - f.yaw;
      H.panel(ctx, W / 2 - 78, 14, 156, 40, 0.5);
      ctx.save();
      ctx.translate(W / 2 - 56, 34);
      ctx.rotate(-a);
      ctx.fillStyle = "#ffd98a";
      ctx.beginPath();
      ctx.moveTo(0, -13);
      ctx.lineTo(9, 10);
      ctx.lineTo(0, 5);
      ctx.lineTo(-9, 10);
      ctx.fill();
      ctx.restore();
      H.text(ctx, g.label, W / 2 - 36, 31, 12, "#fff", "left", 700);
      H.text(ctx, `${Math.max(1, Math.round(l))} m`, W / 2 - 36, 46, 11, "#cfcabf", "left", 600);
    }
  };
  // a level in the first person: the keys, the mouse and the picture are always the same
  c7.fpsLevel = (d) => {
    const L = c7.level({
      fov: 68,
      near: 0.04,
      far: 300,
      action(S) {
        S.trigger = 0.15;
      },
      pointer(S) {
        S.me.click();
      },
      key(S, code, rep) {
        if (rep) return;
        const f = S.me;
        if (code === "KeyR") f.reload();
        if (code === "KeyF" && f.lamp && S.hasLamp !== false) f.light(!f.lampOn);
        const n = "Digit1Digit2Digit3".indexOf(code) / 6;
        if (code.startsWith("Digit") && n >= 0 && f.arms[n] && f.arms[n] !== f.arm) {
          f.load = f.swing = 0;
          f.pick(f.arms[n]);
        }
      },
      draw(ctx, S, t) {
        c7.fpsHud(ctx, S, d.hud || {});
        d.over?.(ctx, S, t);
      },
      ...d,
    });
    return L;
  };
  // loose doors: box in the way as long as they are closed. ax = the way you walk through
  c7.Door = class {
    constructor(S, o) {
      Object.assign(this, { w: 1.0, ax: "z", ang: -1.7, open: 0, want: 0, shake: 0, speed: 3 }, o);
      this.S = S;
      this.leaves = (o.double ? [-1, 1] : [-1]).map((s) => {
        const m = c7.thing(S, o.pack || "z_los", o.model || "deur", 0, 0, 0);
        const p = new c7.T.Group();
        p.add(m);
        const w = o.double ? this.w / 2 : this.w;
        m.scale.x = (s * -1 * (w - 0.015)) / 0.98;
        if (this.ax === "z") p.position.set(this.x + (s * this.w) / 2, this.y || 0, this.z);
        else p.position.set(this.x, this.y || 0, this.z + (s * this.w) / 2);
        p.userData = { s, base: this.ax === "z" ? 0 : -PI / 2 };
        S.scene.add(p);
        return p;
      });
      const a = this.w / 2;
      this.box = this.ax === "z" ? { x0: this.x - a, x1: this.x + a, z0: this.z - 0.1, z1: this.z + 0.1, h: 2.2, on: true } : { x0: this.x - 0.1, x1: this.x + 0.1, z0: this.z - a, z1: this.z + a, h: 2.2, on: true };
      S.nav.boxes.push(this.box);
      S.nav.fill();
      this.set(0);
    }
    set(v) {
      this.open = this.want = v;
      this.box.on = v < 0.5;
      this.S.nav.fill();
      this.show();
    }
    go(v) {
      if (this.want === v) return;
      this.want = v;
      this.box.on = v < 0.5;
      this.S.nav.fill();
      this.S.goalFor = null;
    }
    show() {
      const j = this.shake > 0 ? Math.sin(this.shake * 70) * 0.012 * Math.min(1, this.shake * 4) : 0;
      for (const p of this.leaves) p.rotation.y = p.userData.base + this.ang * -p.userData.s * c7.smooth(0, 1, this.open) + j;
    }
    update(dt) {
      this.shake = Math.max(0, this.shake - dt);
      if (this.open !== this.want) this.open = this.want > this.open ? Math.min(this.want, this.open + dt * this.speed) : Math.max(this.want, this.open - dt * this.speed);
      this.show();
    }
  };
  // somebody alive who walks with you
  c7.Friend = class extends c7.Person {
    constructor(S, name, o = {}) {
      super(S, name, { state: "mens", dist: 1.5, max: 2.9, hitT_: 0, ...o });
      this.fl = new Uint16Array(S.nav ? S.nav.nx * S.nav.nz : 0);
      this.ft = 0;
    }
    follow(dt, p, o = {}) {
      const { S } = this;
      const dx = p.x - this.x;
      const dz = p.z - this.z;
      const l = Math.hypot(dx, dz) || 1;
      let gx = dx / l;
      let gz = dz / l;
      this.ft -= dt;
      if (S.nav && !S.nav.clear(this.x, this.z, p.x, p.z)) {
        if (this.ft <= 0) {
          this.ft = 0.4;
          S.nav.field(p.x, p.z, this.fl);
        }
        const f = S.nav.dir(this.x, this.z, (this.fd ||= {}), this.fl);
        if (f.ok) {
          gx = f.x;
          gz = f.z;
        }
      } else this.ft = 0;
      const d = o.dist ?? this.dist;
      const v = l > d ? Math.min(this.max, (l - d) * 2.4) : 0;
      this.vx = c7.ease(this.vx, gx * v, 7, dt);
      this.vz = c7.ease(this.vz, gz * v, 7, dt);
      this.x += this.vx * dt;
      this.z += this.vz * dt;
      const m = Math.hypot(this.x - S.me.x, this.z - S.me.z);
      if (m < 0.6 && m > 0.01) {
        this.x += ((this.x - S.me.x) / m) * (0.6 - m);
        this.z += ((this.z - S.me.z) / m) * (0.6 - m);
      }
      S.nav?.slide(this, 0.28);
      this.vel = Math.hypot(this.vx, this.vz);
      const want = this.vel > 0.25 ? Math.atan2(-this.vx, -this.vz) : Math.atan2(-(S.me.x - this.x), -(S.me.z - this.z));
      this.yaw += Math.atan2(sin(want - this.yaw), cos(want - this.yaw)) * Math.min(1, dt * 6);
      this.ph += (this.vel / 0.75) * PI * dt;
      this.y = c7.ease(this.y, S.me.floor(this.x, this.z), 12, dt);
      this.pose(dt);
      this.place();
      // helps out now and then
      this.hitT_ -= dt;
      if (S.horde && this.hitT_ <= 0 && o.fight !== false) {
        const q = S.horde.near(this.x, this.z, 1.7)[0];
        if (q) {
          this.hitT_ = 1.6;
          const l2 = Math.hypot(q.x - this.x, q.z - this.z) || 1;
          S.horde.hurt(q, o.dmg || 34, { part: "romp", dx: (q.x - this.x) / l2, dz: (q.z - this.z) / l2, push: 3 });
        }
      }
    }
  };
  // things to pick up: they turn, glow and disappear when you touch them
  c7.Loot = class {
    constructor(S) {
      this.S = S;
      this.l = [];
      this.halo = new c7.Particles(S, { max: 40, img: c7.pack("z_bloed").img.spat, grid: 4, add: true, near: 0.3, order: 6 });
    }
    // o: { model, x, z, y, got(), scale, r }
    add(o) {
      const m = c7.thing(this.S, o.pack || "z_los", o.model, o.x, (o.y ?? 0) + (o.up ?? 0.55), o.z);
      m.scale.setScalar(o.scale || 1);
      const q = { r: 1.15, ...o, m, on: o.on !== false };
      m.visible = q.on;
      this.l.push(q);
      return q;
    }
    reset() {
      for (const q of this.l) {
        q.on = q.on0 ?? true;
        q.m.visible = q.on;
      }
    }
    show(q, on) {
      q.on = on;
      q.m.visible = on;
    }
    update(dt, t) {
      const f = this.S.me;
      this.halo.clear();
      for (const q of this.l) {
        if (!q.on) continue;
        q.m.rotation.y = t * 1.4 + q.x;
        q.m.position.y = (q.y ?? 0) + (q.up ?? 0.55) + sin(t * 2.4 + q.z) * 0.04;
        const p = this.halo.add({ x: q.x, y: q.m.position.y + 0.08, z: q.z, life: 1, size: 0.34, col: q.col || [0.55, 0.42, 0.18], a: 0.26 + 0.08 * sin(t * 3), cell: 11, fadeIn: 0.0001 });
        p.life = 0.9;
        if (Math.hypot(q.x - f.x, q.z - f.z) < q.r && abs((q.y ?? 0) - f.y) < 1.6 && (!q.if || q.if())) {
          q.on = false;
          q.m.visible = false;
          q.got?.(q);
        }
      }
      this.halo.update(0.0001);
    }
  };
  // standard answer to dying
  c7.bitten = (L, msgs) => () => {
    c7.flash(0.4, 0, 0, 0.5);
    c7.post.u.tunnel.value = 0.4;
    L.lose(msgs[(R() * msgs.length) | 0], 2.0);
  };
})();
