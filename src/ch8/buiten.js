// Chapter 8, outdoors: ground from a formula, a windscreen that gets dirty, and people that walk
// about in open country without walls.
(() => {
  const c7 = G.c7;
  const R = Math.random;
  const { sin, cos, PI } = Math;

  // o: { x0, z0, x1, z1, step, block, h(x,z), w(x,z,out,ny) four weights, c(x,z) shade, mat }
  c7.ground = (S, o) => {
    const T = c7.T;
    const g = new T.Group();
    const B = (o.block || 48) * o.step;
    const W = [0, 0, 0, 0];
    const h = o.h || (() => 0);
    for (let bz = o.z0; bz < o.z1 - 0.01; bz += B)
      for (let bx = o.x0; bx < o.x1 - 0.01; bx += B) {
        const nx = Math.round((Math.min(o.x1, bx + B) - bx) / o.step);
        const nz = Math.round((Math.min(o.z1, bz + B) - bz) / o.step);
        const n = (nx + 1) * (nz + 1);
        const pos = new Float32Array(n * 3);
        const nor = new Float32Array(n * 3);
        const col = new Uint8Array(n * 4);
        const spl = new Uint8Array(n * 4);
        const idx = [];
        for (let j = 0; j <= nz; j++)
          for (let i = 0; i <= nx; i++) {
            const k = j * (nx + 1) + i;
            const x = bx + i * o.step;
            const z = bz + j * o.step;
            const e = o.step * 0.5;
            const a = h(x - e, z) - h(x + e, z);
            const b = h(x, z - e) - h(x, z + e);
            const l = Math.hypot(a, 2 * e, b);
            pos.set([x, h(x, z), z], k * 3);
            nor.set([a / l, (2 * e) / l, b / l], k * 3);
            const c = 255 * c7.clamp(o.c ? o.c(x, z) : 1, 0, 1);
            col.set([c, c, c, 255], k * 4);
            W[0] = 1;
            W[1] = W[2] = W[3] = 0;
            o.w?.(x, z, W, (2 * e) / l);
            const t = W[0] + W[1] + W[2] + W[3] || 1;
            for (let q = 0; q < 4; q++) spl[k * 4 + q] = (W[q] / t) * 255;
            if (i < nx && j < nz) idx.push(k, k + nx + 1, k + 1, k + 1, k + nx + 1, k + nx + 2);
          }
        const geo = new T.BufferGeometry();
        geo.setAttribute("position", new T.BufferAttribute(pos, 3));
        geo.setAttribute("normal", new T.BufferAttribute(nor, 3));
        geo.setAttribute("color", new T.BufferAttribute(col, 4, true));
        geo.setAttribute("splat", new T.BufferAttribute(spl, 4, true));
        geo.setIndex(idx);
        const m = new T.Mesh(S.track(geo), o.mat);
        m.receiveShadow = true;
        g.add(m);
      }
    S.scene.add(g);
    return g;
  };

  // glass that catches blood, mud and rain; the wiper cleans an arc
  c7.Glass = class {
    // o: { w, h (metres), x, y, z, rx, par, px, py: hinge of the wiper 0..1, len, a0, a1 }
    constructor(S, o) {
      const T = c7.T;
      this.S = S;
      this.o = { px: 0.5, py: 1.02, len: 0.95, a0: -1.25, a1: 1.25, ...o };
      this.cv = document.createElement("canvas");
      this.cv.width = 640;
      this.cv.height = Math.round((640 * o.h) / o.w);
      this.ctx = this.cv.getContext("2d");
      this.tex = S.track(new T.CanvasTexture(this.cv));
      this.tex.colorSpace = T.SRGBColorSpace;
      this.m = new T.Mesh(S.track(new T.PlaneGeometry(o.w, o.h)), new T.MeshBasicMaterial({ map: this.tex, transparent: true, depthWrite: false, opacity: o.a ?? 0.9, side: T.DoubleSide, fog: false }));
      this.m.position.set(o.x || 0, o.y || 0, o.z || 0);
      this.m.rotation.x = o.rx || 0;
      this.m.renderOrder = 12;
      o.par.add(this.m);
      this.t = 0;
      this.n = 0;
    }
    hit(k = 1, x = R(), y = R()) {
      const c = this.ctx;
      const W = this.cv.width;
      const Hh = this.cv.height;
      const s = W * (0.05 + 0.13 * R()) * (0.7 + 0.5 * k);
      if (G.gore && c7.pack("z_bloed")) {
        const im = c7.pack("z_bloed").img.vlek.image;
        const q = im.width / 4;
        const n = (R() * 16) | 0;
        c.save();
        c.translate(x * W, y * Hh);
        c.rotate(R() * 6.28);
        c.globalAlpha = 0.75;
        c.drawImage(im, (n % 4) * q, ((n / 4) | 0) * q, q, q, -s / 2, -s / 2, s, s);
        c.restore();
      } else {
        c.fillStyle = "rgba(60,48,34,0.55)";
        for (let i = 0; i < 5; i++) {
          c.beginPath();
          c.arc(x * W + (R() - 0.5) * s, y * Hh + (R() - 0.5) * s, s * 0.12 * R(), 0, 7);
          c.fill();
        }
      }
      this.n += k;
      this.dirty = true;
    }
    wipe() {
      if (this.t <= 0) this.t = 0.0001;
    }
    clear() {
      this.ctx.clearRect(0, 0, this.cv.width, this.cv.height);
      this.dirty = true;
      this.n = 0;
      this.t = 0;
    }
    // angle of the wiper, -1..1
    update(dt) {
      const o = this.o;
      let a = 0;
      if (this.t > 0) {
        const t0 = this.t;
        this.t += dt / 0.75;
        const f = (t) => (t < 1 ? c7.smooth(0, 1, t) : 1 - c7.smooth(1, 2, t));
        a = f(this.t);
        const c = this.ctx;
        const W = this.cv.width;
        const Hh = this.cv.height;
        const A = (k) => o.a0 + (o.a1 - o.a0) * k - PI / 2;
        const p = Math.min(A(f(t0)), A(a)) - 0.03;
        const q = Math.max(A(f(t0)), A(a)) + 0.03;
        c.save();
        c.globalCompositeOperation = "destination-out";
        c.globalAlpha = 0.93;
        c.beginPath();
        c.moveTo(o.px * W, o.py * Hh);
        c.arc(o.px * W, o.py * Hh, o.len * Hh, p, q);
        c.fill();
        c.restore();
        this.dirty = true;
        if (this.t >= 2) {
          this.t = 0;
          this.n = 0;
        }
      }
      if (this.dirty) {
        this.tex.needsUpdate = true;
        this.dirty = false;
      }
      return a;
    }
  };

  // straight to a place in the open, round the things in `solid` [{x, z, r}]; returns the distance left
  c7.walkTo = (S, q, gx, gz, dt, v = q.speed) => {
    let dx = gx - q.x;
    let dz = gz - q.z;
    const l = Math.hypot(dx, dz) || 1;
    dx /= l;
    dz /= l;
    for (const s of S.solid || []) {
      const ax = q.x - s.x;
      const az = q.z - s.z;
      const d = Math.hypot(ax, az) - s.r - 0.4;
      if (d > 2.2 || l < s.r) continue;
      const k = 1 - c7.clamp(d / 2.2, 0, 1);
      const m = Math.hypot(ax, az) || 1;
      // sideways round it, on the side that is nearest
      const sd = Math.sign(ax * -dz + az * dx) || 1;
      dx += k * ((ax / m) * 0.9 + -dz * sd * 1.1);
      dz += k * ((az / m) * 0.9 + dx * sd * 1.1);
    }
    const n = Math.hypot(dx, dz) || 1;
    dx /= n;
    dz /= n;
    const want = Math.atan2(-dx, -dz);
    q.yaw += c7.clamp(Math.atan2(sin(want - q.yaw), cos(want - q.yaw)), -q.turn * dt, q.turn * dt);
    if (q.hitT > 0) v *= 0.2;
    q.vx = c7.ease(q.vx, -sin(q.yaw) * v, 5, dt);
    q.vz = c7.ease(q.vz, -cos(q.yaw) * v, 5, dt);
    return l;
  };

  // a car that has been standing in the rain for years
  c7.rust = (root, k = 1) =>
    c7.variant(root, "roest", (m) => {
      if (/glas/.test(m.name)) m.roughness = 0.6;
      m.emissiveIntensity = 0;
      m.emissive?.setRGB(0, 0, 0);
      c7.hook(m, "roest", (s) => {
        s.uniforms.tRo = { value: c7.tex("concrete").c };
        s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nvarying vec3 vRo;").replace("#include <begin_vertex>", "#include <begin_vertex>\nvRo = position;");
        s.fragmentShader = s.fragmentShader.replace("#include <common>", "#include <common>\nvarying vec3 vRo; uniform sampler2D tRo;").replace("#include <roughnessmap_fragment>", `#include <roughnessmap_fragment>
          float ro_ = texture2D(tRo, vRo.yz * 0.31 + vRo.x * 0.2).g * 0.55 + texture2D(tRo, vRo.xy * 0.9 + vRo.z * 0.5).g * 0.45; ro_ = smoothstep(0.44, 0.60, ro_ + 0.10 * (0.7 - vRo.y) * ${k.toFixed(2)});
          diffuseColor.rgb = mix(diffuseColor.rgb * 0.62 + 0.035, mix(vec3(0.16, 0.062, 0.025), vec3(0.075, 0.035, 0.02), texture2D(tRo, vRo.xy * 2.3).g), ro_ * ${k.toFixed(2)}); roughnessFactor = mix(max(roughnessFactor, 0.55), 0.95, ro_);`);
      });
    });
})();
