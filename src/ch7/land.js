// Chapter 7: landscapes and roads. The shapes come from Blender (height maps, splines, scatter
// lists); here they become meshes, cut into blocks so that only what you see is drawn.
(() => {
  const c7 = G.c7;
  const bytes = (b64) => Uint8Array.from(atob(b64), (c) => c.charCodeAt(0));

  // o: { mat, weights(x,y,z,ny,out,extra), block, skirt, hole(x,z), shadow }
  c7.terrain = (S, d, o) => {
    const T = c7.T;
    const H = new c7.Height(d);
    const ao = d.ao ? bytes(d.ao) : null;
    const sv = d.sv ? bytes(d.sv) : null;
    const sp = d.splat ? bytes(d.splat) : null;
    const B = o.block || 64;
    const g = new T.Group();
    const nx = H.nx;
    const nz = H.nz;
    const st = H.step;
    const hv = (i, j) => H.lo + H.s * H.a[Math.min(nz - 1, Math.max(0, j)) * nx + Math.min(nx - 1, Math.max(0, i))];
    const W = [0, 0, 0, 0];
    for (let bj = 0; bj < nz - 1; bj += B)
      for (let bi = 0; bi < nx - 1; bi += B) {
        const w = Math.min(B, nx - 1 - bi) + 1;
        const h = Math.min(B, nz - 1 - bj) + 1;
        const n = w * h;
        const pos = new Float32Array(n * 3);
        const nor = new Float32Array(n * 3);
        const col = new Uint8Array(n * 4);
        const spl = new Uint8Array(n * 4);
        for (let j = 0; j < h; j++)
          for (let i = 0; i < w; i++) {
            const k = j * w + i;
            const gi = bi + i;
            const gj = bj + j;
            const x = H.x0 + gi * st;
            const z = H.z0 + gj * st;
            const y = hv(gi, gj);
            pos[k * 3] = x;
            pos[k * 3 + 1] = y;
            pos[k * 3 + 2] = z;
            const nX = hv(gi - 1, gj) - hv(gi + 1, gj);
            const nZ = hv(gi, gj - 1) - hv(gi, gj + 1);
            const l = Math.hypot(nX, 2 * st, nZ);
            nor[k * 3] = nX / l;
            nor[k * 3 + 1] = (2 * st) / l;
            nor[k * 3 + 2] = nZ / l;
            const q = gj * nx + gi;
            const a = ao ? ao[q] : 255;
            col[k * 4] = col[k * 4 + 1] = col[k * 4 + 2] = a;
            col[k * 4 + 3] = sv ? sv[q] : 255;
            if (sp) for (let c = 0; c < 4; c++) W[c] = sp[q * 4 + c] / 255;
            else W[0] = 1;
            o.weights?.(x, y, z, nor[k * 3 + 1], W, a / 255);
            const t = W[0] + W[1] + W[2] + W[3] || 1;
            for (let c = 0; c < 4; c++) spl[k * 4 + c] = (W[c] / t) * 255;
          }
        const idx = [];
        for (let j = 0; j < h - 1; j++)
          for (let i = 0; i < w - 1; i++) {
            if (o.hole?.(H.x0 + (bi + i + 0.5) * st, H.z0 + (bj + j + 0.5) * st)) continue;
            const a = j * w + i;
            // the diagonal follows the ridge
            if (Math.abs(pos[a * 3 + 1] - pos[(a + w + 1) * 3 + 1]) < Math.abs(pos[(a + 1) * 3 + 1] - pos[(a + w) * 3 + 1])) idx.push(a, a + w, a + w + 1, a, a + w + 1, a + 1);
            else idx.push(a, a + w, a + 1, a + 1, a + w, a + w + 1);
          }
        if (!idx.length) continue;
        const geo = new T.BufferGeometry();
        geo.setAttribute("position", new T.BufferAttribute(pos, 3));
        geo.setAttribute("normal", new T.BufferAttribute(nor, 3));
        geo.setAttribute("color", new T.BufferAttribute(col, 4, true));
        geo.setAttribute("splat", new T.BufferAttribute(spl, 4, true));
        geo.setIndex(idx);
        const m = new T.Mesh(S.track(geo), o.mat);
        m.receiveShadow = true;
        m.castShadow = !!o.shadow;
        g.add(m);
      }
    S.scene.add(g);
    g.H = H;
    return g;
  };

  // strips along a path. cols: [{d, y, w:[4 weights], c}] from left to right (d may be a function of s)
  c7.ribbon = (S, path, o) => {
    const T = c7.T;
    const step = o.step || path.h;
    const s0 = o.s0 || 0;
    const s1 = Math.min(o.s1 ?? path.len, path.len);
    const B = o.block || 120;
    const g = new T.Group();
    const q = {};
    const cols = o.cols;
    const m = cols.length;
    const val = (v, s) => (typeof v === "function" ? v(s) : v);
    for (let a = s0; a < s1 - 0.01; a += B) {
      const b = Math.min(s1, a + B);
      const n = Math.max(1, Math.round((b - a) / step));
      const pos = [];
      const spl = [];
      const col = [];
      const uv = [];
      const idx = [];
      for (let i = 0; i <= n; i++) {
        const s = a + ((b - a) * i) / n;
        cols.forEach((c, j) => {
          const d = val(c.d, s);
          path.at(s, d, q);
          pos.push(q.x, q.y + val(c.y || 0, s), q.z);
          const w = c.w || [1, 0, 0, 0];
          spl.push(...w.map((x) => x * 255));
          const cc = (c.c ?? 1) * 255;
          col.push(cc, cc, cc, 255);
          uv.push(o.uvd ? d * o.uvd : j / (m - 1), s * (o.uvs || 0.1));
          if (i < n && j < m - 1) {
            const k = i * m + j;
            if (!o.dash || (s % (o.dash[0] + o.dash[1])) < o.dash[0]) idx.push(k, k + 1, k + m, k + 1, k + m + 1, k + m);
          }
        });
      }
      const geo = new T.BufferGeometry();
      geo.setAttribute("position", new T.Float32BufferAttribute(pos, 3));
      geo.setAttribute("splat", new T.BufferAttribute(new Uint8Array(spl), 4, true));
      geo.setAttribute("color", new T.BufferAttribute(new Uint8Array(col), 4, true));
      geo.setAttribute("uv", new T.Float32BufferAttribute(uv, 2));
      geo.setIndex(idx);
      geo.computeVertexNormals();
      const me = new T.Mesh(S.track(geo), o.mat);
      me.receiveShadow = true;
      me.castShadow = !!o.cast;
      g.add(me);
    }
    S.scene.add(g);
    return g;
  };
  c7.paintMat = (rgb, rough = 0.6) => {
    const m = new c7.T.MeshStandardMaterial({ color: new c7.T.Color(...rgb), roughness: rough });
    m.polygonOffset = true;
    m.polygonOffsetFactor = -3;
    m.polygonOffsetUnits = -6;
    return m;
  };
  c7.line = (S, path, d, w, mat, o = {}) => c7.ribbon(S, path, { ...o, mat, step: o.step || 1, cols: [{ d: (s) => (typeof d === "function" ? d(s) : d) - w / 2, y: o.y ?? 0.012 }, { d: (s) => (typeof d === "function" ? d(s) : d) + w / 2, y: o.y ?? 0.012 }] });

  // scatter list from Blender: x, y, z, turn, size, ...
  c7.unpack = (a, k = 1) => {
    const out = [];
    for (let i = 0; i < a.length; i += 5) out.push(c7.mtx(a[i], a[i + 1], a[i + 2], a[i + 3], a[i + 4] * k));
    return out;
  };
  // plants and stones of a level: o = { name: {pack, far, cell, lod, max, k, cast} }
  c7.dressLand = (S, items, o) => {
    S.lods ||= [];
    for (const [name, list] of Object.entries(items)) {
      const c = o[name];
      if (!c || !list.length) continue;
      const g = c7.scatter({
        near: c7.model(c.pack || "flora", c.model || name),
        far: c.far ? c7.model("flora", c.far) : null,
        items: Array.isArray(list) && typeof list[0] === "number" ? c7.unpack(list, c.k || 1) : list,
        cell: c.cell || 60,
        lod: c.lod || 150,
        max: c.max,
        cast: c.cast,
      });
      S.lods.push(g);
      S.scene.add(g);
    }
  };

  // ------------------------------------------------------------------ traffic
  // a car or an articulated lorry that drives along a path; dir -1 = towards you
  c7.Traffic = class {
    constructor(S, path, kind, o) {
      Object.assign(this, { S, path, kind, s: 0, d: 0, v: 10, dir: 1, len: 4.2, w: 1.8 }, o);
      const T = c7.T;
      this.g = new T.Group();
      const get = (n) => {
        const m = c7.model(o.pack || "cars", n);
        m.traverse((x) => x.isMesh && (x.castShadow = x.receiveShadow = true));
        this.g.add(m);
        return m;
      };
      if (kind.startsWith("truck")) {
        this.a = get(kind + "_trekker");
        this.b = get(kind + "_oplegger");
        this.len = 13.6;
        this.w = 2.55;
      } else {
        this.a = get(kind);
        if (kind === "bus1") {
          this.len = 5.4;
          this.w = 2.0;
        }
        if (o.len) this.len = o.len;
        if (o.w) this.w = o.w;
      }
      S.scene.add(this.g);
    }
    // front end and rear end along the path
    get front() {
      return this.s + (this.b ? 1.35 : this.len / 2) * this.dir;
    }
    get back() {
      return this.front - this.len * this.dir;
    }
    put(o, sFront, sBack, dF, dB) {
      const p = this.path;
      const a = p.at(sFront, dF, {});
      const b = p.at(sBack, dB, {});
      const dx = a.x - b.x;
      const dy = a.y - b.y;
      const dz = a.z - b.z;
      const l = Math.hypot(dx, dz) || 1;
      o.rotation.set(Math.atan2(dy, l), Math.atan2(-dx, -dz), 0, "YXZ");
      return a;
    }
    place(dAt) {
      const D = dAt || (() => this.d);
      const e = this.dir;
      const s = this.s;
      if (this.b) {
        const p = this.put(this.a, s, s - 2.9 * e, D(s), D(s - 2.9 * e));
        this.a.position.set(p.x, p.y, p.z);
        const k = this.path.at(s - 2.6 * e, D(s - 2.6 * e), {});
        this.put(this.b, s - 2.6 * e, s - 9.9 * e, D(s - 2.6 * e), D(s - 9.9 * e));
        this.b.position.set(k.x, k.y, k.z);
      } else {
        const m = this.path.at(s, D(s), {});
        this.put(this.a, s + 1.3 * e, s - 1.3 * e, D(s + 1.3 * e), D(s - 1.3 * e));
        this.a.position.set(m.x, m.y, m.z);
      }
      this.now = D(s);
    }
    hit(s, d, len = 1.9, w = 0.75) {
      const a = Math.min(this.front, this.back) - len / 2;
      const b = Math.max(this.front, this.back) + len / 2;
      if (s < a || s > b) return false;
      const dd = this.dAt ? this.dAt(c7.clamp(s, a, b)) : this.now;
      return Math.abs(d - dd) < (this.w + w) / 2;
    }
  };

  // riding along a path: position s along the road, d to the right of the middle, psi = heading off the road
  c7.RoadRider = class {
    constructor(bike, path, s, d) {
      Object.assign(this, { bike, path, s, d, psi: 0, q: {} });
    }
    step(dt, inp, env) {
      const b = this.bike;
      const k = this.path.curv(this.s);
      const w = b.step(dt, inp, { ...env, curv: this.path.curv(this.s + b.v * 0.25) });
      const ds = (b.v * Math.cos(this.psi)) / Math.max(0.35, 1 - k * this.d);
      this.s += ds * dt;
      this.d += b.v * Math.sin(this.psi) * dt;
      this.psi += (w - k * ds) * dt;
      // a rider always wants to go along the road again
      this.psi *= Math.exp(-dt * (inp.steer ? 0.1 : env.settle ?? 0.9));
      // hands off the bars: drift back to your own lane
      if (!inp.steer && env.lane !== undefined && b.v > 2) this.psi = c7.ease(this.psi, c7.clamp((env.lane - this.d) * (env.keep ?? 0.05), -0.12, 0.12), 1.8, dt);
      const mp = env.maxPsi ?? 0.7;
      this.psi = c7.clamp(this.psi, -mp, mp);
      this.k = k;
      return this;
    }
    pose(dy = 0, extra = {}) {
      const q = this.path.at(this.s, this.d, this.q);
      this.bike.pose(q.x, q.y + dy, q.z, q.yaw - this.psi, q.pitch + (extra.pitch || 0), extra.roll || 0);
      return q;
    }
  };
})();
