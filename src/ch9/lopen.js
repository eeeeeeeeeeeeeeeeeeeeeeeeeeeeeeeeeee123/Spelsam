// Chapter 9, shared: walking, running and jumping on foot, things to do with the space bar, a friend on your heels, fire.
(() => {
  const c7 = G.c7;
  const H = c7.hud;
  const R = Math.random;
  const { sin, cos, PI, abs } = Math;

  // S.rects: where you can walk { x0, z0, x1, z1, on }, S.solid: what stands in the way { x0, z0, x1, z1, top, on } or { x, z, r, top, on }
  // o.ground(x, z): height of the floor there (-Infinity: nothing), S.acts: { x, z, r, y, label, on(), do() }
  c7.Avon = class extends c7.Fps {
    constructor(S, o) {
      super(S, { arms: [], heal: 5, ...o });
      this.floor = () => this.py;
      S.rects ||= [];
      S.solid ||= [];
      S.acts ||= [];
      S.nav = { slide: (p, r) => p === this && this.collide(r), clear: () => true, ray: () => null };
      this.act = null;
    }
    put(x, z, yaw = 0, y) {
      const g = this.o.ground ? this.o.ground(x, z, 1e9) : 0;
      this.py = y ?? (g > -1e8 ? g : 0);
      this.floor = () => this.py;
      super.put(x, z, yaw);
      Object.assign(this, { y: this.py, lx: x, lz: z, vy: 0, air: 0, land: 0, act: null, safeX: x, safeZ: z });
    }
    ok(x, z, r) {
      const S = this.S;
      if (S.rects.length && !S.rects.some((q) => q.on !== false && x > q.x0 + r && x < q.x1 - r && z > q.z0 + r && z < q.z1 - r)) return false;
      for (const b of S.solid) {
        if (b.on === false || this.py > (b.top ?? 99) - 0.35 || this.py + 1.5 - this.crouch * 1.25 < (b.low ?? -99)) continue;
        if (b.r !== undefined) {
          const d = Math.hypot(x - b.x, z - b.z);
          if (d < b.r + r && d < Math.hypot(this.lx - b.x, this.lz - b.z)) return false;
        } else if (x > b.x0 - r && x < b.x1 + r && z > b.z0 - r && z < b.z1 + r && !(this.lx > b.x0 - r && this.lx < b.x1 + r && this.lz > b.z0 - r && this.lz < b.z1 + r)) return false;
      }
      return this.g(x, z) <= this.py + (this.air ? 0.35 : 0.5);
    }
    g(x, z) {
      return this.o.ground ? this.o.ground(x, z, this.py) : 0;
    }
    collide(r) {
      if (this.ok(this.x, this.z, r)) {
        this.lx = this.x;
        this.lz = this.z;
        return;
      }
      if (this.ok(this.x, this.lz, r)) this.z = this.lz;
      else if (this.ok(this.lx, this.z, r)) this.x = this.lx;
      else {
        // corners: a little to the side often works
        const dx = this.x - this.lx;
        const dz = this.z - this.lz;
        let done = false;
        for (const a of [0.8, -0.8, 1.3, -1.3]) {
          const x = this.lx + (dx * cos(a) - dz * sin(a)) * 0.6;
          const z = this.lz + (dx * sin(a) + dz * cos(a)) * 0.6;
          if (this.ok(x, z, r)) {
            this.x = x;
            this.z = z;
            done = true;
            break;
          }
        }
        if (!done) (this.x = this.lx), (this.z = this.lz);
      }
      this.lx = this.x;
      this.lz = this.z;
    }
    jump(v = this.o.jump || 4.7) {
      if (this.air || this.dead || this.vy > 0) return false;
      this.vy = v;
      this.air = 0.001;
      return true;
    }
    // space: do what is on the screen, otherwise jump
    space() {
      if (this.dead) return;
      if (this.act) return void this.act.do(this.act);
      if (this.o.jump !== 0) this.jump();
    }
    update(dt, inp = {}) {
      const S = this.S;
      this.land = Math.max(0, this.land - dt * 3.5);
      super.update(dt, { ...inp, oy: (inp.oy || 0) - this.land * 0.14 });
      if (this.dead) return;
      const g = this.g(this.x, this.z);
      if (this.air || this.py > g + 0.4) {
        if (!this.air) this.air = 0.001;
        this.air += dt;
        this.vy -= (this.o.grav || 13) * dt;
        this.py += this.vy * dt;
        if (this.py <= g && this.vy <= 0) {
          this.land = Math.min(1, -this.vy / 7);
          this.fell = -this.vy;
          this.py = g;
          this.vy = this.air = 0;
        }
      } else this.py = abs(g - this.py) < 0.02 ? g : c7.ease(this.py, g, 16, dt);
      this.y = this.py;
      let best = null;
      let bd = 1e9;
      for (const a of S.acts) {
        if (a.on && !a.on(a)) continue;
        const d = Math.hypot(a.x - this.x, a.z - this.z);
        if (d > (a.r || 1.6) || abs((a.y ?? this.py) - this.py) > 1.6) continue;
        const k = ((a.x - this.x) * -sin(this.yaw) + (a.z - this.z) * -cos(this.yaw)) / (d || 1);
        if (d > 0.5 && k < 0.2) continue;
        if (d < bd) (bd = d), (best = a);
      }
      this.act = best;
    }
  };
  c7.actHud = (ctx, S) => {
    const a = S.me.act;
    if (!a || S.me.dead) return;
    const s = typeof a.label === "function" ? a.label(a) : a.label;
    const w = Math.max(120, s.length * 7 + 76);
    H.panel(ctx, G.W / 2 - w / 2, G.H * 0.62, w, 28, 0.62);
    H.text(ctx, "SPATIE", G.W / 2 - w / 2 + 32, G.H * 0.62 + 18, 10, "#ffd98a", "center", 800);
    H.text(ctx, s, G.W / 2 - w / 2 + 60, G.H * 0.62 + 18.5, 12, "#fff", "left", 600);
  };
  // the same keys for every level on foot
  c7.walkLevel = (d) =>
    c7.fpsLevel({
      hud: { arm: false, cross: false },
      action(S) {
        S.me.space();
      },
      pointer(S) {
        if (S.me.locked || window.C7_TEST) S.me.space();
        else S.me.click();
      },
      ...d,
      over(ctx, S, t) {
        c7.actHud(ctx, S);
        d.over?.call(d, ctx, S, t);
      },
    });

  // somebody who walks where you walked. p: a person from c7.Folk
  c7.Maat = class {
    constructor(S, p, o = {}) {
      Object.assign(this, { S, p, gap: 1.9, max: 4.2, l: [], side: 0.35 }, o);
    }
    put(x, z, y, yaw = 0) {
      this.l = [{ x: x + sin(yaw) * this.gap, y, z: z + cos(yaw) * this.gap }, { x, y, z }];
      this.len = this.gap;
      Object.assign(this.p, { x: this.l[0].x, y, z: this.l[0].z, yaw, pose: "staan" });
    }
    update(dt, f, o = {}) {
      const { p, l } = this;
      const e = l[l.length - 1];
      const d = Math.hypot(f.x - e.x, f.z - e.z);
      if (d > 0.14 || abs(f.py - e.y) > 0.2) l.push({ x: f.x, y: f.py, z: f.z });
      // how far behind along the trail
      let s = Math.hypot(l[0].x - p.x, l[0].z - p.z);
      for (let i = 1; i < l.length; i++) s += Math.hypot(l[i].x - l[i - 1].x, l[i].z - l[i - 1].z);
      const gap = o.gap ?? this.gap;
      let go = c7.clamp((s - gap) * 2.6, 0, o.max ?? this.max) * dt;
      const v = go / Math.max(dt, 1e-4);
      let dx = 0;
      let dz = 0;
      while (go > 0 && l.length > 1) {
        const q = l[0];
        const k = Math.hypot(q.x - p.x, q.z - p.z);
        dx = q.x - p.x;
        dz = q.z - p.z;
        if (k <= go) {
          p.x = q.x;
          p.z = q.z;
          p.y = q.y;
          go -= k;
          l.shift();
        } else {
          p.x += (dx / k) * go;
          p.z += (dz / k) * go;
          p.y += (q.y - p.y) * Math.min(1, go / k);
          go = 0;
        }
      }
      p.v = c7.ease(p.v || 0, v, 8, dt);
      const run = p.v > 2.9;
      p.pose = o.pose || (p.v > 0.25 ? (run ? "ren" : "loop") : "staan");
      p.ph += (p.v / (run ? 0.85 : 0.62)) * PI * dt * 0.75;
      const want = p.v > 0.3 && (dx || dz) ? Math.atan2(-dx, -dz) : Math.atan2(-(f.x - p.x), -(f.z - p.z));
      p.yaw += Math.atan2(sin(want - p.yaw), cos(want - p.yaw)) * Math.min(1, dt * 7);
    }
  };

  // ------------------------------------------------------------------ fire that always looks at you, without flicker
  let fm = null;
  c7.Flame = class {
    constructor(S, w = 0.5, h = 0.9, k = 1) {
      const T = c7.T;
      if (!fm)
        fm = new T.ShaderMaterial({
          transparent: true,
          depthWrite: false,
          side: T.DoubleSide,
          blending: T.AdditiveBlending,
          uniforms: { t: c7.U.time, k: { value: 1 } },
          vertexShader: `varying vec2 v; varying float s; void main(){ v = uv; vec3 c = (modelMatrix * vec4(0.0, 0.0, 0.0, 1.0)).xyz; float sx = length(modelMatrix[0].xyz), sy = length(modelMatrix[1].xyz); s = fract(c.x * 0.37 + c.z * 0.61) * 9.0;
            vec3 n = normalize(cameraPosition - c); vec3 r = normalize(cross(vec3(0.0, 1.0, 0.0), n)); vec3 u = normalize(mix(vec3(0.0, 1.0, 0.0), cross(n, r), 0.35)); gl_Position = projectionMatrix * viewMatrix * vec4(c + r * position.x * sx + u * position.y * sy, 1.0); }`,
          fragmentShader: `uniform float t, k; varying vec2 v; varying float s;
            float h(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5); }
            float n(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h(i), h(i + vec2(1, 0)), f.x), mix(h(i + vec2(0, 1)), h(i + vec2(1, 1)), f.x), f.y); }
            void main(){ vec2 p = vec2(v.x * 2.0 - 1.0, v.y); float q = n(vec2(p.x * 2.2 + s, p.y * 2.4 - t * 1.7)) * 0.6 + n(vec2(p.x * 5.0 - s, p.y * 5.0 - t * 2.9)) * 0.4;
              p.x += (q - 0.5) * 0.75 * p.y; float w = 0.62 * pow(1.0 - p.y, 0.75) * smoothstep(-0.02, 0.16, p.y) + 0.03; float d = 1.0 - smoothstep(0.0, w, abs(p.x)); d *= smoothstep(1.0, 0.35, p.y + (q - 0.5) * 0.8);
              vec3 c = mix(vec3(1.0, 0.16, 0.015), vec3(1.0, 0.62, 0.18), smoothstep(0.15, 0.75, d)); c = mix(c, vec3(1.0, 0.92, 0.62), smoothstep(0.7, 1.0, d) * (1.0 - p.y)); gl_FragColor = vec4(c * d * 2.6 * k, 1.0); }`,
        });
      const g = S.track(new T.PlaneGeometry(1, 1).translate(0, 0.5, 0));
      this.m = new T.Mesh(g, k === 1 ? fm : fm.clone());
      if (k !== 1) (this.m.material.uniforms.t = c7.U.time), (this.m.material.uniforms.k.value = k);
      this.m.scale.set(w, h, 1);
      this.m.renderOrder = 7;
      this.m.frustumCulled = false;
      S.scene.add(this.m);
    }
  };
  // three lamps that always hang by the fires closest to you
  c7.Fires = class {
    constructor(S, n = 3, col = 0xff9440, I = 26, dist = 17) {
      this.L = Array.from({ length: n }, () => {
        const l = new c7.T.PointLight(col, 0, dist, 1.5);
        S.scene.add(l);
        return l;
      });
      this.I = I;
      this.l = [];
    }
    update(dt, p, t) {
      const a = this.l.filter((q) => q.on > 0).sort((x, y) => Math.hypot(x.x - p.x, x.z - p.z) - Math.hypot(y.x - p.x, y.z - p.z));
      this.L.forEach((l, i) => {
        const q = a[i];
        const far = q ? c7.smooth(24, 15, Math.hypot(q.x - p.x, q.z - p.z)) : 0;
        if (q) l.position.set(q.x, q.y + 0.75, q.z);
        l.intensity = q ? this.I * q.on * far * (1 + 0.04 * sin(t * 2.1 + i)) : 0;
      });
    }
  };
})();
