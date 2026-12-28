// Chapter 8: zombies and people. One mesh with eleven joints per person; the walking, grabbing,
// stumbling and falling are worked out here, so no two of them move alike.
(() => {
  const c7 = G.c7;
  const HIP = 0, CHEST = 1, HEAD = 2, SHL = 3, ELL = 4, SHR = 5, ELR = 6, HPL = 7, KNL = 8, HPR = 9, KNR = 10;
  const PAR = [-1, 0, 1, 1, 3, 1, 5, 0, 7, 0, 9];
  const R = Math.random;
  const { sin, cos, abs, PI } = Math;

  // ------------------------------------------------------------------ baked light on things that move
  // a small map of the light in the room, looked up at the place where something stands
  c7.probeHook = (S, m) => {
    if (!S.probe) return m;
    c7.hook(m, "probe", (s) => {
      Object.assign(s.uniforms, S.probe);
      s.vertexShader = s.vertexShader
        .replace("#include <common>", "#include <common>\nuniform sampler2D tPr; uniform vec4 uPr; uniform float uPk, uPk2; uniform vec3 uC2; varying vec3 vAmb; varying vec3 vLd;\nfloat pl_(vec2 u) { vec4 c = texture2D(tPr, u); return dot(c.rgb, vec3(0.33)) * uPk + c.a * uPk2; }")
        .replace("#include <fog_vertex>", "#include <fog_vertex>\n vec3 pw_ = (modelMatrix * vec4(transformed, 1.0)).xyz;\n#ifdef USE_INSTANCING\n pw_ = (modelMatrix * instanceMatrix * vec4(transformed, 1.0)).xyz;\n#endif\n vec2 pu_ = (pw_.xz - uPr.xy) * uPr.zw; vec4 pc_ = texture2D(tPr, pu_); vAmb = pc_.rgb * uPk + pc_.a * uC2 * uPk2; vec2 pe_ = uPr.zw * 0.9;\n float l0_ = pl_(pu_) + 0.004; vec2 gr_ = vec2(pl_(pu_ + vec2(pe_.x, 0.0)) - pl_(pu_ - vec2(pe_.x, 0.0)), pl_(pu_ + vec2(0.0, pe_.y)) - pl_(pu_ - vec2(0.0, pe_.y))) / l0_;\n vLd = mat3(viewMatrix) * normalize(vec3(clamp(gr_ * 1.1, -1.6, 1.6), 0.85).xzy);");
      s.fragmentShader = s.fragmentShader
        .replace("#include <common>", "#include <common>\nvarying vec3 vAmb; varying vec3 vLd;")
        .replace("#include <lights_fragment_maps>", "vec3 irr0_ = irradiance;\n#include <lights_fragment_maps>\n irradiance = irr0_; vec3 ld_ = normalize(vLd); float nl_ = dot(normal, ld_); irradiance += vAmb * (0.46 + 0.16 * nl_ + 0.78 * max(nl_, 0.0)); { vec3 hv_ = normalize(ld_ + normalize(vViewPosition)); reflectedLight.directSpecular += vAmb * 0.05 * pow(max(dot(normal, hv_), 0.0), mix(60.0, 6.0, roughnessFactor)) * (1.0 - roughnessFactor); } radiance *= clamp(dot(vAmb, vec3(0.5)), 0.0, 1.0);");
    });
    return m;
  };

  // ------------------------------------------------------------------ the cast
  function cast(S, name) {
    const T = c7.T;
    S.cast ||= {};
    if (S.cast[name]) return S.cast[name];
    const p = c7.pack("z_" + name) || c7.pack("b_" + name); // b_: chapter 10
    if (!p) throw new Error("Persoon ontbreekt: " + name);
    const src = p.obj[name];
    const g = src.geometry;
    if (!g.attributes.skinIndex) {
      const q = g.attributes.uv1;
      const n = q.count;
      const si = new Uint16Array(n * 4);
      const sw = new Float32Array(n * 4);
      for (let i = 0; i < n; i++) {
        const b = Math.round(q.getX(i));
        const w = c7.clamp(1 - q.getY(i), 0, 1);
        si[i * 4] = b;
        si[i * 4 + 1] = Math.max(0, PAR[b]);
        sw[i * 4] = w;
        sw[i * 4 + 1] = 1 - w;
      }
      g.setAttribute("skinIndex", new T.Uint16BufferAttribute(si, 4));
      g.setAttribute("skinWeight", new T.Float32BufferAttribute(sw, 4));
      g.deleteAttribute("uv1");
      for (const k of ["c", "n"]) {
        p.img[k].flipY = false;
        p.img[k].needsUpdate = true;
      }
      p.img.n.colorSpace = T.NoColorSpace;
    }
    const m = new T.MeshStandardMaterial({ map: p.img.c, normalMap: p.img.n, roughness: 1, metalness: 0 });
    c7.packedNormal(m);
    c7.probeHook(S, m);
    return (S.cast[name] = { g, m, J: p.json.J });
  }
  c7.cast = cast;
  // the same person after the flame thrower
  c7.burnt = (S, name) => {
    const k = cast(S, name);
    if (!k.b) {
      k.b = new c7.T.MeshStandardMaterial({ map: k.m.map, normalMap: k.m.normalMap, roughness: 1, metalness: 0, color: 0x2c211c });
      c7.packedNormal(k.b);
      c7.probeHook(S, k.b);
    }
    return k.b;
  };
  // everybody who is on fire: flames, smoke, and it keeps hurting for a while
  c7.burning = (S, dt) => {
    const Z = S.horde;
    const fx = S.me.fire;
    const p = (S.bp ||= new c7.T.Vector3());
    for (const q of [...Z.all, ...Z.dead]) {
      if (!(q.fireT > 0)) continue;
      q.fireT -= dt;
      const live = q.state !== "dood";
      if (live && !q.boss) {
        q.hp -= dt * 14;
        if (q.hp <= 0) Z.kill(q, 0, 0, 0.6);
      }
      if (!live && q.mesh.material !== q.burn) q.mesh.material = q.burn = c7.burnt(S, q.name);
      const far = Math.hypot(q.x - S.me.x, q.z - S.me.z);
      if (far > 22) continue;
      q.fa = (q.fa || 0) + dt * (live ? 42 : 24) * Math.min(1, q.fireT);
      while (q.fa > 1) {
        q.fa--;
        q.at([HIP, CHEST, HEAD, ELL, ELR, KNL, KNR][(R() * 7) | 0], p);
        const g = q.scale;
        fx.add({ x: p.x + (R() - 0.5) * 0.24 * g, y: p.y + (R() - 0.3) * 0.2 * g, z: p.z + (R() - 0.5) * 0.24 * g, vx: q.vx * 0.5 + (R() - 0.5) * 0.3, vy: 0.7 + R() * 0.8, vz: q.vz * 0.5 + (R() - 0.5) * 0.3, life: 0.35 + R() * 0.35, size: (0.11 + R() * 0.10) * g, grow: 0.12, spin: (R() - 0.5) * 3, col: [1.5, 0.66 + R() * 0.2, 0.2], a: 0.42, cell: 12 + ((R() * 4) | 0), fadeIn: 0.06 });
        if (R() < 0.13) S.me.smoke.add({ x: p.x, y: p.y + 0.4 * g, z: p.z, vx: (R() - 0.5) * 0.3, vy: 0.9, vz: (R() - 0.5) * 0.3, life: 1.3, size: 0.2 * g, grow: 0.5, spin: (R() - 0.5) * 2, col: [0.05, 0.045, 0.04], a: 0.4, cell: (R() * 4) | 0 });
      }
    }
  };

  c7.Person = class {
    // o: { x, z, y, yaw, scale, state, speed, hp }
    constructor(S, name, o = {}) {
      const T = c7.T;
      const k = cast(S, name);
      this.S = S;
      this.name = name;
      this.mesh = new T.SkinnedMesh(k.g, k.m);
      this.root = new T.Group();
      const J = k.J;
      this.b = J.map((p, i) => {
        const b = new T.Bone();
        const q = PAR[i] < 0 ? [0, 0, 0] : J[PAR[i]];
        b.position.set(p[0] - q[0], p[1] - q[1], p[2] - q[2]);
        b.rotation.order = "YXZ";
        return b;
      });
      this.b.forEach((b, i) => PAR[i] >= 0 && this.b[PAR[i]].add(b));
      this.hipY = J[0][1];
      this.root.add(this.b[0], this.mesh);
      this.root.updateMatrixWorld(true);
      this.mesh.bind(new T.Skeleton(this.b), new T.Matrix4());
      this.mesh.castShadow = true;
      this.mesh.receiveShadow = true;
      this.mesh.boundingSphere = new T.Sphere(new T.Vector3(0, 0.9, 0), 1.7);
      this.mesh.boundingBox = new T.Box3(new T.Vector3(-1.7, -0.8, -1.7), new T.Vector3(1.7, 2.6, 1.7));
      this.root.rotation.order = "YXZ";
      S.scene.add(this.root);
      Object.assign(
        this,
        { x: 0, y: 0, z: 0, yaw: 0, vx: 0, vz: 0, state: "idle", t: 0, ph: R() * 6.28, hp: 100, speed: 0.8, turn: 2.6, lost: {}, sd: R() * 100, limp: 0.35 + R() * 0.5, lean: 0.1 + R() * 0.22, armL: 0.7 + R() * 0.8, armR: 0.7 + R() * 0.8, tilt: (R() - 0.5) * 0.5, scale: 0.95 + R() * 0.1, hitT: 0, hitA: 0, hitS: 1, r: 0.3, cool: 0, atk: 0, up: 0 },
        o,
      );
      this.cur = new Float32Array(33); // current joint angles (x, y, z per joint)
      this.dy = 0;
      this.root.scale.setScalar(this.scale);
      this.pose(0, 1);
      this.place();
    }
    place() {
      this.root.position.set(this.x, this.y + this.dy * this.scale, this.z);
      this.root.rotation.y = this.yaw;
    }
    // wanted joint angles for the state it is in; k = how fast to go there
    pose(dt, snap) {
      const t = (this.t += dt);
      const w = (this.want ||= new Float32Array(33));
      w.fill(0);
      const set = (b, x, y = 0, z = 0) => {
        w[b * 3] += x;
        w[b * 3 + 1] += y;
        w[b * 3 + 2] += z;
      };
      const s = this.sd;
      const v = this.vel || 0;
      const p = this.ph;
      let k = 9;
      let dy = 0;
      let rx = 0;
      let rz = 0;
      const st = this.state;
      const sway = sin(t * 1.1 + s) * 0.06 + sin(t * 0.63 + s * 2) * 0.05;
      if (st === "mens" || st === "juich") {
        // somebody alive
        const A = Math.min(0.55, v * 0.32);
        set(HPL, A * sin(p));
        set(HPR, -A * sin(p));
        set(KNL, -Math.max(0, sin(p - 1.9)) * A * 1.7 - 0.04);
        set(KNR, -Math.max(0, -sin(p - 1.9)) * A * 1.7 - 0.04);
        set(CHEST, -0.03 - v * 0.03, -A * 0.3 * sin(p), sway * 0.4);
        if (st === "juich") {
          const h = Math.max(0, sin(t * 7 + s));
          dy = h * 0.09;
          set(SHL, 2.7 + sin(t * 9 + s) * 0.25, 0, -0.35);
          set(SHR, 2.7 + sin(t * 9 + s + 1) * 0.25, 0, 0.35);
          set(ELL, 0.35);
          set(ELR, 0.35);
          set(HEAD, 0.15);
        } else {
          set(SHL, -A * 0.8 * sin(p) + (this.aim ? 1.25 : 0), this.aim ? -0.75 : 0, this.aim ? 0.35 : 0);
          set(SHR, A * 0.8 * sin(p) + (this.aim ? 1.15 : 0), this.aim ? 0.35 : 0, 0);
          set(ELL, 0.25 + (this.aim ? 0.35 : 0));
          set(ELR, 0.25 + (this.aim ? 0.6 : 0));
          set(HEAD, sway * 0.5, sin(t * 0.5 + s) * 0.2);
          // carrying something in both arms
          if (this.dans) set(SHL, 0.78 * this.dans, 0, 0.20), set(SHR, 0.74 * this.dans, 0, -0.20), set(ELL, 0.55, -0.1), set(ELR, 0.55, 0.1), set(HEAD, 0.05, 0);
          if (this.draag) set(SHL, 0.30 * this.draag, 0, 0.10), set(SHR, 0.36 * this.draag, 0, -0.10), set(ELL, 1.02 * this.draag, -0.95), set(ELR, 0.96 * this.draag, 0.95), set(HEAD, -0.30 * this.draag);
        }
        if (this.hurk) {
          const h = this.hurk;
          set(HPL, 1.75 * h);
          set(HPR, 1.15 * h);
          set(KNL, -2.0 * h);
          set(KNR, -2.05 * h);
          set(CHEST, -0.42 * h);
          set(HEAD, 0.25 * h);
          dy = -0.50 * h;
        }
        if (this.sit) {
          set(HPL, 1.5);
          set(HPR, 1.5);
          set(KNL, -1.45);
          set(KNR, -1.45);
          dy = -0.43;
        }
      } else if (st === "idle") {
        set(HIP, 0, 0, sway * 0.5);
        set(CHEST, -this.lean * 1.3, 0, sway);
        set(HEAD, -0.35 + sin(t * 0.8 + s) * 0.1, sin(t * 0.37 + s) * 0.3, this.tilt);
        set(SHL, 0.12 + sway);
        set(SHR, 0.10 - sway);
        set(ELL, 0.25);
        set(ELR, 0.35);
        set(HPL, 0.05);
        set(KNL, -0.12);
        k = 3;
      } else if (st === "loop" || st === "pak") {
        const run = this.runner ? 1 : 0;
        const A = run ? 0.72 : 0.34 + 0.08 * Math.min(1, v);
        const sn = sin(p);
        set(HPL, A * sn + run * 0.25);
        set(HPR, -A * (1 - this.limp * (1 - run)) * sn + run * 0.25);
        set(KNL, -Math.max(0, sin(p - 2.0)) * (0.75 + run * 0.9) - 0.06);
        set(KNR, -Math.max(0, -sin(p - 2.0)) * (0.75 + run * 0.9) * (1 - this.limp * 0.7 * (1 - run)) - 0.04);
        dy = -0.02 - abs(sn) * 0.03;
        set(HIP, 0, sn * 0.10, sn * 0.05 * (1 + this.limp));
        set(CHEST, -this.lean - run * 0.35, -sn * 0.14, sway - sn * 0.07);
        set(HEAD, this.lean * 0.8 + run * 0.25 + sin(t * 3 + s) * 0.06, sin(t * 0.9 + s) * 0.12, this.tilt + sin(t * 2.1 + s) * 0.06);
        if (run) {
          set(SHL, 0.55 - 0.9 * sn);
          set(SHR, 0.55 + 0.9 * sn);
          set(ELL, 1.0);
          set(ELR, 1.0);
        } else {
          set(SHL, this.armL + sin(t * 1.7 + s) * 0.10, -0.1);
          set(SHR, this.armR + sin(t * 1.5 + s * 3) * 0.10, 0.1);
          set(ELL, 0.25 + 0.15 * sin(t * 1.3 + s));
          set(ELR, 0.3 + 0.15 * sin(t * 1.9 + s));
        }
        if (st === "pak") {
          // wind up, then both arms and the head come forward
          const q = this.atk;
          const up = c7.smooth(0, 0.5, q) - c7.smooth(0.5, 0.68, q);
          const go = c7.smooth(0.5, 0.68, q) - c7.smooth(0.85, 1.2, q);
          for (const [a, e, sg] of [[SHL, ELL, 1], [SHR, ELR, -1]]) {
            w[a * 3] = 1.3 + up * 0.75 + go * 0.25;
            w[a * 3 + 1] = -sg * (0.25 * go - 0.30 * up);
            w[e * 3] = 0.5 + up * 0.7 - go * 0.35;
          }
          w[CHEST * 3] += up * 0.28 - go * 0.55;
          w[HEAD * 3] += up * 0.3 + go * 0.25;
          k = 16;
        }
      } else if (st === "pijn") {
        // shaking with pain, arms in front of the face
        const h = sin(t * 34 + s);
        const g = sin(t * 21 + s * 2);
        set(HIP, 0, g * 0.10, h * 0.05);
        set(CHEST, -0.55 + h * 0.10, g * 0.22, h * 0.08);
        set(HEAD, -0.35 + g * 0.25, h * 0.35, g * 0.2);
        set(SHL, 1.65 + h * 0.2, -0.6, 0);
        set(SHR, 1.55 - g * 0.2, 0.6, 0);
        set(ELL, 1.5 + g * 0.2);
        set(ELR, 1.3 + h * 0.2);
        set(HPL, 0.75);
        set(HPR, 0.35);
        set(KNL, -1.1 + h * 0.06);
        set(KNR, -0.9 - h * 0.06);
        dy = -0.13;
        k = 18;
      } else if (st === "brul") {
        // roaring: chest out, arms wide
        const h = sin(t * 27 + s) * 0.05;
        set(CHEST, 0.38 + h, 0, sway);
        set(HEAD, 0.42 + h * 2, h * 2, 0);
        set(SHL, 0.5, 0, -1.05 + h);
        set(SHR, 0.5, 0, 1.05 - h);
        set(ELL, 1.0 + h);
        set(ELR, 0.8 - h);
        set(HPL, 0.32);
        set(HPR, -0.18);
        set(KNL, -0.35);
        set(KNR, -0.2);
        k = 9;
      } else if (st === "bons") {
        // banging on a door, window or wall
        const h = t * 5.2 + s;
        set(CHEST, -0.18 + 0.05 * sin(h), 0, sway);
        set(SHL, 1.9 + 0.55 * sin(h), -0.1);
        set(SHR, 1.9 + 0.55 * sin(h + 2.6), 0.1);
        set(ELL, 0.9 - 0.5 * sin(h));
        set(ELR, 0.9 - 0.5 * sin(h + 2.6));
        set(HEAD, -0.05 + 0.08 * sin(h * 0.5), 0, this.tilt);
        set(HPL, 0.12);
        set(KNL, -0.2);
        k = 14;
      } else if (st === "kruip") {
        const q = p * 0.9;
        rx = -PI / 2 + 0.12;
        dy = 0.20;
        set(CHEST, 0.32, sin(q) * 0.22);
        set(HEAD, 0.75, 0, this.tilt);
        set(SHL, 2.55 + 0.5 * sin(q), 0, -0.2);
        set(SHR, 2.55 - 0.5 * sin(q), 0, 0.2);
        set(ELL, 0.4 - 0.4 * sin(q));
        set(ELR, 0.4 + 0.4 * sin(q));
        set(HPL, 0.05 + sin(q) * 0.1);
        set(HPR, -0.05);
        set(KNL, -0.15);
      } else if (st === "op") {
        // getting up from the floor
        const q = c7.clamp(this.up / 2.2, 0, 1);
        const a = 1 - c7.smooth(0.25, 1, q);
        rx = -(PI / 2 - 0.05) * a;
        dy = 0.14 * a + (1 - abs(q * 2 - 1)) * 0.06;
        set(CHEST, 0.5 * a * c7.smooth(0, 0.4, q) - this.lean);
        set(HEAD, 0.5 * a, 0, this.tilt);
        set(SHL, 1.9 * a + 0.4);
        set(SHR, 1.6 * a + 0.4);
        set(ELL, 0.8 * a);
        set(ELR, 0.8 * a);
        set(HPL, 0.9 * a * c7.smooth(0.2, 0.6, q));
        set(KNL, -1.5 * a * c7.smooth(0.2, 0.6, q));
      } else if (st === "lig") {
        // flat on the back in a bed; cramp = shaking all over, 0..1
        const c = this.cramp || 0;
        const h = sin(t * 31 + s) * c;
        const g = sin(t * 23 + s * 2) * c;
        rx = PI / 2 - 0.06;
        dy = 0.10 + abs(h) * 0.03;
        set(CHEST, 0.10 + sin(t * 1.6) * 0.03 - 0.35 * c * (0.6 + 0.4 * sin(t * 9)), 0, g * 0.08);
        set(HEAD, 0.28 - 0.5 * c, sin(t * 0.7 + s) * 0.25 + h * 0.35, 0);
        set(SHL, 0.02 + g * 0.35, 0, -0.10 - 0.3 * c);
        set(SHR, 0.02 - h * 0.35, 0, 0.10 + 0.3 * c);
        set(ELL, 0.10 + 1.0 * c + h * 0.2);
        set(ELR, 0.55 + 0.6 * c - g * 0.2);
        set(HPL, 0.06 + Math.max(0, g) * 0.35);
        set(HPR, 0.04 + Math.max(0, h) * 0.35);
        set(KNL, -0.10 - Math.max(0, g) * 0.6);
        set(KNR, -0.08 - Math.max(0, h) * 0.6);
        k = c > 0.05 ? 20 : 4;
      } else if (st === "dood") {
        // falling over, then lying still
        const f = this.fall;
        const q = Math.min(1, this.dead / f.T);
        const e = q * q * (1.7 - 0.7 * q);
        const bounce = q >= 1 ? Math.exp(-(this.dead - f.T) * 9) * sin((this.dead - f.T) * 22) * 0.05 : 0;
        rx = (f.back ? 1 : -1) * (PI / 2 - 0.04) * e - bounce * (f.back ? 1 : -1);
        rz = f.roll * e;
        dy = 0.13 * e + abs(bounce) * 0.6 - (f.knees ? 0.42 * sin(Math.min(1, q * 1.35) * PI) : 0);
        const l = Math.min(1, this.dead / (f.T * 0.7));
        for (const [b, a] of f.lim) set(b, a[0] * l, a[1] * l, a[2] * l);
        if (f.knees) {
          const n = sin(Math.min(1, q * 1.35) * PI);
          set(HPL, 0.8 * n);
          set(HPR, 0.7 * n);
          set(KNL, -1.6 * n);
          set(KNR, -1.5 * n);
        }
        k = 12;
      }
      if (this.hitT > 0 && st !== "dood") {
        this.hitT -= dt;
        const h = Math.min(1, this.hitT * 4) * this.hitA;
        w[CHEST * 3] += 0.55 * h;
        w[CHEST * 3 + 1] += this.hitS * 0.6 * h;
        w[HEAD * 3] += 0.6 * h;
        w[SHL * 3 + 2] -= 0.4 * h;
        w[SHR * 3 + 2] += 0.4 * h;
      }
      const e = snap ? 1 : 1 - Math.exp(-k * dt);
      const c = this.cur;
      for (let i = 0; i < 33; i++) c[i] += (w[i] - c[i]) * e;
      for (let i = 0; i < 11; i++) this.b[i].rotation.set(c[i * 3], c[i * 3 + 1], c[i * 3 + 2]);
      this.dy = this.stiff ? dy : c7.lerp(this.dy, dy, e);
      this.b[0].position.y = this.hipY;
      this.root.rotation.x = rx;
      this.root.rotation.z = rz;
    }
    // world position of a joint
    at(b, out) {
      return (out || new c7.T.Vector3()).setFromMatrixPosition(this.b[b].matrixWorld);
    }
    lose(part) {
      const b = { kop: HEAD, armL: SHL, armR: SHR, beenL: HPL, beenR: HPR, onderarmL: ELL, onderarmR: ELR }[part];
      this.lost[part] = true;
      this.b[b].scale.setScalar(0.001);
    }
    remove() {
      this.S.scene.remove(this.root);
      this.mesh.skeleton.dispose();
      this.gone = true;
    }
  };

  // ------------------------------------------------------------------ blood, splashes on the floor and pieces
  c7.Gore = class {
    constructor(S, o = {}) {
      const T = c7.T;
      this.S = S;
      const p = c7.pack("z_bloed");
      this.mist = new c7.Particles(S, { max: 420, img: p.img.spat, grid: 4, near: 0.35, order: 7 });
      const n = (this.n = o.decals || 170);
      const g = new T.PlaneGeometry(1, 1);
      g.setAttribute("cell", new T.InstancedBufferAttribute(new Float32Array(n), 1));
      const t = p.img.vlek;
      const m = new T.MeshStandardMaterial({ map: t, transparent: true, depthWrite: false, roughness: 0.22, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -8 });
      c7.hook(m, "vlek", (s) => {
        s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nattribute float cell; varying float vWet;").replace("#include <uv_vertex>", "#include <uv_vertex>\n vMapUv = (uv + vec2(mod(cell, 4.0), 3.0 - floor(cell / 4.0))) * 0.25; vWet = 1.0;");
      });
      c7.probeHook(S, m);
      this.dec = new T.InstancedMesh(S.track(g), m, n);
      this.dec.frustumCulled = false;
      this.dec.renderOrder = 2;
      this.dec.receiveShadow = true;
      this.di = 0;
      this.grow = [];
      const zero = new T.Matrix4().makeScale(0, 0, 0);
      for (let i = 0; i < n; i++) this.dec.setMatrixAt(i, zero);
      S.scene.add(this.dec);
      this.bits = [];
      this.kinds = ["brok1", "brok2", "brok3", "bot"].filter((k) => p.obj[k]);
      this.pool = this.kinds.map((k) => {
        const src = c7.model("z_bloed", k);
        let me = src;
        src.traverse((x) => x.isMesh && (me = x));
        const mm = me.material.clone();
        c7.probeHook(S, mm);
        const im = new T.InstancedMesh(me.geometry, mm, 40);
        im.count = 0;
        im.frustumCulled = false;
        im.castShadow = true;
        S.scene.add(im);
        return im;
      });
      this.floor = o.floor || (() => 0);
    }
    decal(x, y, z, size, nx = 0, ny = 1, nz = 0, grow = 0, cell = (R() * 12) | 0) {
      if (!G.gore) return;
      const T = c7.T;
      const i = this.di;
      this.di = (i + 1) % this.n;
      const q = new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 0, 1), new T.Vector3(nx, ny, nz)).multiply(new T.Quaternion().setFromAxisAngle(new T.Vector3(0, 0, 1), abs(ny) > 0.5 ? R() * 6.28 : (R() - 0.5) * 0.3));
      const d = { i, p: new T.Vector3(x + nx * 0.006, y + ny * (0.004 + (i % 9) * 0.0006), z + nz * 0.006), q, s: grow ? size * 0.15 : size, to: size, k: grow };
      this.grow = this.grow.filter((e) => e.i !== i);
      this.dec.geometry.attributes.cell.setX(i, cell);
      this.dec.geometry.attributes.cell.needsUpdate = true;
      this.setD(d);
      if (grow) this.grow.push(d);
    }
    setD(d) {
      this.dec.setMatrixAt(d.i, new c7.T.Matrix4().compose(d.p, d.q, new c7.T.Vector3(d.s, d.s, 1)));
      this.dec.instanceMatrix.needsUpdate = true;
    }
    // a hit: mist and drops flying along (dx,dy,dz)
    hit(x, y, z, dx, dy, dz, k = 1) {
      if (!G.gore) {
        for (let i = 0; i < 4; i++) this.mist.add({ x, y, z, vx: (R() - 0.5) * 2, vy: R() * 1.5, vz: (R() - 0.5) * 2, life: 0.35, size: 0.05, grow: 0.5, col: [0.5, 0.48, 0.42], a: 0.4, cell: i % 4 });
        return;
      }
      const l = this.lum(x, z);
      for (let i = 0; i < 6 * k; i++) this.mist.add({ x, y, z, vx: dx * R() * 2.4 + (R() - 0.5) * 1.6, vy: dy * 2 + (R() - 0.3) * 1.6, vz: dz * R() * 2.4 + (R() - 0.5) * 1.6, life: 0.25 + R() * 0.35, size: 0.04 + R() * 0.05 * k, grow: 0.45, drag: 4, col: [0.40 * l, 0.014 * l, 0.010 * l], a: 0.62, cell: (R() * 4) | 0 });
      for (let i = 0; i < 13 * k; i++) {
        const sp = 1.5 + R() * 4;
        this.mist.add({ x, y, z, vx: dx * sp + (R() - 0.5) * 3, vy: dy * sp + R() * 2.6, vz: dz * sp + (R() - 0.5) * 3, life: 0.9, size: 0.006 + R() * 0.015, grav: 9.8, col: [0.26 * l, 0.008 * l, 0.006 * l], a: 1, st: 0.018, cell: 4 + ((R() * 4) | 0), floor: this.floor(x, z), fadeIn: 0.01 });
      }
      for (let i = 0; i < 2 * k; i++) {
        const d = 0.2 + R() * 1.4;
        const X = x + dx * d + (R() - 0.5) * 0.8;
        const Z = z + dz * d + (R() - 0.5) * 0.8;
        this.decal(X, this.floor(X, Z), Z, 0.25 + R() * 0.55);
      }
      // against the wall behind
      const w = this.S.nav?.ray(x, z, dx, dz, 2.6);
      if (w && R() < 0.8) this.decal(w.x, Math.max(0.3, y + dy + (R() - 0.6) * 0.5), w.z, 0.5 + R() * 0.7 * k, w.nx, 0, w.nz);
    }
    // how light it is there: particles do not get any light by themselves
    lum(x, z) {
      const { S } = this;
      return S.amb ? c7.clamp(S.amb(x, z) * 0.55 + (S.me?.lampOn ? 0.16 : 0.03), 0.03, 0.8) : (S.lum ?? 0.7);
    }
    burst(x, y, z, dx, dz, n = 7) {
      if (!G.gore) return;
      for (let i = 0; i < n; i++) {
        const b = { k: (R() * this.kinds.length) | 0, x, y, z, vx: dx * (1 + R() * 2.5) + (R() - 0.5) * 3, vy: 1.5 + R() * 3.2, vz: dz * (1 + R() * 2.5) + (R() - 0.5) * 3, rx: R() * 6, ry: R() * 6, w: (R() - 0.5) * 18, s: 0.7 + R() * 0.8, t: 0, land: 0 };
        this.bits.push(b);
      }
      if (this.bits.length > 90) this.bits.splice(0, this.bits.length - 90);
    }
    update(dt) {
      this.mist.update(dt);
      for (const d of this.grow) {
        d.s = c7.ease(d.s, d.to, d.k, dt);
        this.setD(d);
      }
      this.grow = this.grow.filter((d) => d.to - d.s > 0.01);
      const cnt = this.pool.map(() => 0);
      const T = c7.T;
      const m = (this.mm ||= new T.Matrix4());
      const e = (this.me ||= new T.Euler());
      const q = (this.mq ||= new T.Quaternion());
      const v = (this.mv ||= new T.Vector3());
      const s = (this.ms ||= new T.Vector3());
      for (const b of this.bits) {
        const f = this.floor(b.x, b.z) + 0.03;
        if (b.land < 3) {
          b.vy -= 9.8 * dt;
          b.x += b.vx * dt;
          b.y += b.vy * dt;
          b.z += b.vz * dt;
          b.rx += b.w * dt;
          b.ry += b.w * 0.6 * dt;
          if (b.y < f) {
            b.y = f;
            if (!b.land) this.decal(b.x, f - 0.03, b.z, 0.2 + R() * 0.3);
            b.land++;
            b.vy = abs(b.vy) * 0.28;
            b.vx *= 0.45;
            b.vz *= 0.45;
            b.w *= 0.4;
          }
        }
        if (cnt[b.k] < 40) this.pool[b.k].setMatrixAt(cnt[b.k]++, m.compose(v.set(b.x, b.y, b.z), q.setFromEuler(e.set(b.rx, b.ry, 0)), s.setScalar(b.s)));
      }
      this.pool.forEach((p, i) => {
        p.count = cnt[i];
        p.instanceMatrix.needsUpdate = true;
      });
    }
    clear() {
      this.mist.clear();
      this.bits = [];
      this.grow = [];
      const zero = new c7.T.Matrix4().makeScale(0, 0, 0);
      for (let i = 0; i < this.n; i++) this.dec.setMatrixAt(i, zero);
      this.dec.instanceMatrix.needsUpdate = true;
      this.pool.forEach((p) => (p.count = 0));
    }
  };

  // ------------------------------------------------------------------ walls, and the way round them
  c7.Nav = class {
    // boxes: [x0, z0, x1, z1, h, ...] ; h < 1 = you can shoot over it
    constructor(b, bounds, o = {}) {
      this.boxes = [];
      for (let i = 0; i < b.length; i += 5) this.boxes.push({ x0: b[i], z0: b[i + 1], x1: b[i + 2], z1: b[i + 3], h: b[i + 4], on: true });
      this.c = o.cell || 0.4;
      [this.x0, this.z0, this.x1, this.z1] = bounds;
      this.nx = Math.ceil((this.x1 - this.x0) / this.c);
      this.nz = Math.ceil((this.z1 - this.z0) / this.c);
      this.block = new Uint8Array(this.nx * this.nz);
      this.d = new Uint16Array(this.nx * this.nz);
      this.fill();
    }
    fill() {
      this.block.fill(0);
      const r = 0.26;
      for (const b of this.boxes) {
        if (!b.on) continue;
        const i0 = Math.max(0, Math.floor((b.x0 - r - this.x0) / this.c + 0.5));
        const i1 = Math.min(this.nx - 1, Math.ceil((b.x1 + r - this.x0) / this.c - 0.5) - 1);
        const j0 = Math.max(0, Math.floor((b.z0 - r - this.z0) / this.c + 0.5));
        const j1 = Math.min(this.nz - 1, Math.ceil((b.z1 + r - this.z0) / this.c - 0.5) - 1);
        for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) this.block[j * this.nx + i] = 1;
      }
    }
    idx(x, z) {
      const i = c7.clamp(Math.floor((x - this.x0) / this.c), 0, this.nx - 1);
      const j = c7.clamp(Math.floor((z - this.z0) / this.c), 0, this.nz - 1);
      return j * this.nx + i;
    }
    // distances to a target, in steps (one call per third of a second is plenty)
    field(x, z, d = this.d) {
      const { nx, nz, block } = this;
      d.fill(65535);
      const q = (this.q ||= new Int32Array(nx * nz));
      let a = 0;
      let b = 0;
      let s = this.idx(x, z);
      // the target stands inside something (a cupboard, a table): start from the nearest free spot
      const dicht = (k) => k < 0 || k >= nx * nz || block[k];
      if (block[s] && dicht(s - 1) && dicht(s + 1) && dicht(s - nx) && dicht(s + nx)) {
        const i0 = s % nx;
        const j0 = (s / nx) | 0;
        let bd = 1e9;
        for (let j = Math.max(0, j0 - 7); j <= Math.min(nz - 1, j0 + 7); j++)
          for (let i = Math.max(0, i0 - 7); i <= Math.min(nx - 1, i0 + 7); i++) {
            const e = (i - i0) ** 2 + (j - j0) ** 2;
            if (!block[j * nx + i] && e < bd) (bd = e), (s = j * nx + i);
          }
      }
      d[s] = 0;
      q[b++] = s;
      while (a < b) {
        const k = q[a++];
        const i = k % nx;
        const v = d[k] + 1;
        for (const [n, ok] of [[k - 1, i > 0], [k + 1, i < nx - 1], [k - nx, k >= nx], [k + nx, k < nx * (nz - 1)]])
          if (ok && !block[n] && d[n] > v) {
            d[n] = v;
            q[b++] = n;
          }
      }
    }
    // which way to walk from here
    dir(x, z, out, d = this.d) {
      const { nx, block } = this;
      const k = this.idx(x, z);
      const i = k % nx;
      const j = (k / nx) | 0;
      let best = block[k] ? 65535 : d[k];
      let bi = 0;
      let bj = 0;
      for (let dj = -1; dj <= 1; dj++)
        for (let di = -1; di <= 1; di++) {
          if (!di && !dj) continue;
          const a = i + di;
          const b = j + dj;
          if (a < 0 || b < 0 || a >= nx || b >= this.nz) continue;
          const n = b * nx + a;
          if (block[n]) continue;
          if (di && dj && (block[j * nx + a] || block[b * nx + i])) continue;
          const v = d[n] + (di && dj ? 0.4 : 0);
          if (v < best) {
            best = v;
            bi = di;
            bj = dj;
          }
        }
      out.d = d[k];
      const cx = this.x0 + (i + bi + 0.5) * this.c - x;
      const cz = this.z0 + (j + bj + 0.5) * this.c - z;
      const l = Math.hypot(cx, cz) || 1;
      out.x = cx / l;
      out.z = cz / l;
      out.ok = best < 65535;
      return out;
    }
    // push a round thing out of the walls
    slide(p, r) {
      for (let n = 0; n < 2; n++)
        for (const b of this.boxes) {
          if (!b.on || p.x < b.x0 - r || p.x > b.x1 + r || p.z < b.z0 - r || p.z > b.z1 + r) continue;
          const cx = c7.clamp(p.x, b.x0, b.x1);
          const cz = c7.clamp(p.z, b.z0, b.z1);
          let dx = p.x - cx;
          let dz = p.z - cz;
          const l = Math.hypot(dx, dz);
          if (l > r) continue;
          if (l > 1e-5) {
            p.x = cx + (dx / l) * r;
            p.z = cz + (dz / l) * r;
          } else {
            const e = [p.x - b.x0, b.x1 - p.x, p.z - b.z0, b.z1 - p.z];
            const m = e.indexOf(Math.min(...e));
            if (m === 0) p.x = b.x0 - r;
            else if (m === 1) p.x = b.x1 + r;
            else if (m === 2) p.z = b.z0 - r;
            else p.z = b.z1 + r;
          }
        }
    }
    // first wall along a line; low = also count low things
    ray(x, z, dx, dz, max, low) {
      let best = max;
      let hit = null;
      for (const b of this.boxes) {
        if (!b.on || (!low && b.h < 1.3)) continue;
        let t0 = 0;
        let t1 = best;
        let nx = 0;
        let nz = 0;
        for (const [o, d, a, c, ax] of [[x, dx, b.x0, b.x1, 0], [z, dz, b.z0, b.z1, 1]]) {
          if (abs(d) < 1e-6) {
            if (o < a || o > c) t0 = 1e9;
            continue;
          }
          let u = (a - o) / d;
          let v = (c - o) / d;
          if (u > v) [u, v] = [v, u];
          if (u > t0) {
            t0 = u;
            nx = ax ? 0 : -Math.sign(d);
            nz = ax ? -Math.sign(d) : 0;
          }
          t1 = Math.min(t1, v);
        }
        if (t0 < t1 && t0 > 0 && t0 < best) {
          best = t0;
          hit = { t: t0, x: x + dx * t0, z: z + dz * t0, nx, nz, b };
        }
      }
      return hit;
    }
    clear(ax, az, bx, bz) {
      const l = Math.hypot(bx - ax, bz - az);
      return l < 0.01 || !this.ray(ax, az, (bx - ax) / l, (bz - az) / l, l);
    }
  };

  // ------------------------------------------------------------------ the horde
  c7.Horde = class {
    // o: { floor(x,z), reach, dmg, maxAttack, shadow: soft spots under them (indoors) }
    constructor(S, o = {}) {
      const T = c7.T;
      this.S = S;
      this.o = o;
      this.all = [];
      this.dead = [];
      this.kills = 0;
      this.navT = 0;
      this.f = {};
      this.floor = o.floor || (() => 0);
      if (o.blob) {
        const cv = document.createElement("canvas");
        cv.width = cv.height = 64;
        const x = cv.getContext("2d");
        const gr = x.createRadialGradient(32, 32, 2, 32, 32, 32);
        gr.addColorStop(0, "rgba(0,0,0,0.75)");
        gr.addColorStop(0.5, "rgba(0,0,0,0.42)");
        gr.addColorStop(1, "rgba(0,0,0,0)");
        x.fillStyle = gr;
        x.fillRect(0, 0, 64, 64);
        const t = S.track(new T.CanvasTexture(cv));
        const g = S.track(new T.PlaneGeometry(1.5, 1.5).rotateX(-PI / 2));
        this.blob = new T.InstancedMesh(g, new T.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4 }), 70);
        this.blob.frustumCulled = false;
        this.blob.renderOrder = 1;
        S.scene.add(this.blob);
      }
    }
    add(name, o) {
      const z = new c7.Person(this.S, name, { hp: 100, awake: false, see: 11, ...o });
      z.y = this.floor(z.x, z.z);
      z.place();
      this.all.push(z);
      return z;
    }
    near(x, z, r) {
      return this.all.filter((q) => Math.hypot(q.x - x, q.z - z) < r);
    }
    wake(x, z, r) {
      for (const q of this.all) if (!q.awake && q.state !== "bons" && Math.hypot(q.x - x, q.z - z) < r) q.awake = true;
    }
    // p: { x, z, r, hurt(dmg, from) , quiet }
    update(dt, p) {
      const { S, all } = this;
      const nav = S.nav;
      this.navT -= dt;
      if (nav && p && this.navT <= 0) {
        this.navT = 0.33;
        nav.field(p.x, p.z);
      }
      let busy = all.filter((q) => q.state === "pak").length;
      for (const q of all) {
        q.cool -= dt;
        if (q.ai) {
          q.ai(q, dt, p);
        } else if (p) {
          // something else may have drawn its attention: { x, z, t, d (field) }
          const lu = q.lure && q.lure.t > 0 ? q.lure : (q.lure = null);
          const g = lu || p;
          const dx = g.x - q.x;
          const dz = g.z - q.z;
          const l = Math.hypot(dx, dz);
          if (!q.awake && q.state !== "bons" && q.state !== "op") {
            const v = q.see * (p.quiet ? 0.45 : 1);
            if (l < v && (!nav || nav.clear(q.x, q.z, p.x, p.z))) {
              q.wait = (q.wait || 0) + dt;
              if (q.wait > 0.35) q.awake = true;
            }
          }
          let v = 0;
          let gx = 0;
          let gz = 0;
          if (q.state === "op") {
            q.up += dt;
            if (q.up > 2.2) {
              q.state = "loop";
              q.awake = true;
            }
          } else if (q.state === "pak") {
            q.atk += dt;
            if (!q.done && q.atk > 0.62) {
              q.done = true;
              if (l < (this.o.reach || 1.45) && (!nav || nav.clear(q.x, q.z, p.x, p.z))) p.hurt?.((q.dmg || this.o.dmg || 13) * (0.8 + R() * 0.4), q);
            }
            if (q.atk > 1.25) {
              q.state = q.crawl ? "kruip" : "loop";
              q.cool = 0.9 + R() * 0.8;
            }
            gx = dx / l;
            gz = dz / l;
            v = q.atk < 0.62 && l > 0.9 ? 0.5 : 0;
          } else if (q.awake && q.state !== "bons") {
            if (q.state === "idle") q.state = q.crawl ? "kruip" : "loop";
            gx = dx / (l || 1);
            gz = dz / (l || 1);
            if (nav && !(l < 6 && nav.clear(q.x, q.z, g.x, g.z) && nav.clear(q.x + gz * 0.25, q.z - gx * 0.25, g.x, g.z) && nav.clear(q.x - gz * 0.25, q.z + gx * 0.25, g.x, g.z))) {
              const f = nav.dir(q.x, q.z, this.f, lu ? lu.d : nav.d);
              if (f.ok) {
                gx = f.x;
                gz = f.z;
              }
            }
            v = q.speed * (q.hitT > 0 ? 0.15 : 1);
            if (lu && l < 1.3) v = 0;
            if (!lu && l < (this.o.near || 1.05)) {
              v = 0;
              if (q.cool <= 0 && busy < (this.o.maxAttack || 2) && q.hitT <= 0) {
                q.state = "pak";
                q.atk = 0;
                q.done = false;
                busy++;
              }
            }
          }
          if (gx || gz) {
            const want = Math.atan2(-gx, -gz);
            const d = Math.atan2(sin(want - q.yaw), cos(want - q.yaw));
            q.yaw += c7.clamp(d, -q.turn * dt, q.turn * dt) * (q.state === "pak" ? 0.6 : 1);
            const al = Math.max(0, cos(d));
            q.vx = c7.ease(q.vx, -sin(q.yaw) * v * al, 6, dt);
            q.vz = c7.ease(q.vz, -cos(q.yaw) * v * al, 6, dt);
          } else {
            q.vx *= Math.exp(-dt * 6);
            q.vz *= Math.exp(-dt * 6);
          }
        }
        // knocked back
        if (q.kx || q.kz) {
          q.x += q.kx * dt;
          q.z += q.kz * dt;
          const e = Math.exp(-dt * 5);
          q.kx *= e;
          q.kz *= e;
        }
        q.x += q.vx * dt;
        q.z += q.vz * dt;
      }
      // keep them apart
      for (let i = 0; i < all.length; i++)
        for (let j = i + 1; j < all.length; j++) {
          const a = all[i];
          const b = all[j];
          const dx = b.x - a.x;
          const dz = b.z - a.z;
          const m = a.r + b.r + 0.04;
          if (abs(dx) > m || abs(dz) > m) continue;
          const l = Math.hypot(dx, dz) || 0.01;
          if (l > m) continue;
          const k = ((m - l) / l) * 0.5 * Math.min(1, dt * 9);
          a.x -= dx * k;
          a.z -= dz * k;
          b.x += dx * k;
          b.z += dz * k;
        }
      const cam = S.cam.getWorldPosition((this.cp ||= new c7.T.Vector3()));
      for (const q of all) {
        if (nav && !q.ghost) nav.slide(q, q.r);
        q.vel = Math.hypot(q.vx, q.vz);
        q.ph += (q.vel / (q.runner ? 1.15 : 0.62)) * PI * dt;
        const y = this.floor(q.x, q.z);
        if (!q.fly) q.y = c7.ease(q.y, y, 12, dt);
        const far = Math.hypot(q.x - cam.x, q.z - cam.z);
        if (far < 45 || (S.fr = (S.fr || 0) + 1) % 3 === 0) q.pose(far < 45 ? dt : dt * 3);
        q.place();
      }
      for (const q of this.dead) {
        q.dead += dt;
        if (q.dead < 3) {
          if (q.dead < q.fall.T) {
            q.x += q.vx * dt;
            q.z += q.vz * dt;
            nav?.slide(q, 0.35);
          }
          q.y = this.floor(q.x, q.z);
          q.pose(dt);
          q.place();
        }
        if (!q.pool && q.dead > q.fall.T) {
          q.pool = true;
          S.gore?.decal(...this.mid(q), 0.9 + R() * 0.7, 0, 1, 0, 0.7);
        }
        if (q.sink) {
          q.y -= dt * 0.25;
          q.place();
        }
      }
      if (this.dead.length > (this.o.bodies || 26)) {
        const q = this.dead.shift();
        q.remove();
      }
      if (this.blob) {
        let k = 0;
        const m = (this.bm ||= new c7.T.Matrix4());
        const put = (x, y, z, s) => k < 70 && this.blob.setMatrixAt(k++, m.makeScale(s, 1, s).setPosition(x, y + 0.012, z));
        for (const q of all) put(q.x, this.floor(q.x, q.z), q.z, q.state === "kruip" ? 1.2 : 0.75);
        for (const q of this.dead) {
          const a = this.mid(q);
          put(a[0], a[1], a[2], 1.15);
        }
        this.blob.count = k;
        this.blob.instanceMatrix.needsUpdate = true;
      }
    }
    // middle of somebody lying down
    mid(q) {
      const s = q.fall ? (q.fall.back ? 1 : -1) * 0.95 * Math.min(1, q.dead / q.fall.T) : 0;
      const x = q.x + sin(q.yaw) * s;
      const z = q.z + cos(q.yaw) * s;
      return [x, this.floor(x, z), z];
    }
    // the first body a line goes through: { q, part, t, p }
    ray(o, d, max, fat = 1) {
      const T = c7.T;
      const A = (this.A ||= new T.Vector3());
      const B = (this.B ||= new T.Vector3());
      let best = null;
      const seg = (q, part, a, b, r) => {
        // closest distance between the ray and the limb
        const u = d;
        const v = B.copy(b).sub(a);
        const w = A.copy(o).sub(a);
        const b1 = u.dot(v);
        const c = v.dot(v);
        const e = u.dot(w);
        const f = v.dot(w);
        const D = c - b1 * b1;
        let s = D < 1e-6 ? 0 : (b1 * f - c * e) / D;
        s = Math.max(0, s);
        const t = c < 1e-6 ? 0 : c7.clamp((f + s * b1) / c, 0, 1);
        s = Math.max(0, -e + t * b1);
        const px = o.x + u.x * s - (a.x + v.x * t);
        const py = o.y + u.y * s - (a.y + v.y * t);
        const pz = o.z + u.z * s - (a.z + v.z * t);
        const l = Math.hypot(px, py, pz);
        if (l < r * fat && s < max) {
          const score = s - (part === "kop" ? 0.25 : 0);
          if (!best || score < best.score) best = { q, part, t: s, score, p: new T.Vector3(o.x + u.x * s, o.y + u.y * s, o.z + u.z * s) };
        }
      };
      const P = (this.P ||= Array.from({ length: 12 }, () => new T.Vector3()));
      for (const q of this.all) {
        const dx = q.x - o.x;
        const dz = q.z - o.z;
        const al = dx * d.x + dz * d.z;
        if (al < -1.5 || al > max + 1.5) continue;
        if (abs(dx * d.z - dz * d.x) > 2.2) continue;
        for (let i = 0; i < 11; i++) q.at(i, P[i]);
        if (!q.lost.kop) {
          const h = P[11].copy(P[HEAD]).sub(P[CHEST]).normalize().multiplyScalar(0.17).add(P[HEAD]);
          seg(q, "kop", P[HEAD], h, 0.125);
        }
        seg(q, "romp", P[HIP], P[HEAD], 0.20 * (q.name === "dikke" ? 1.3 : 1));
        const leg = (n, a, b) => {
          if (q.lost[n]) return;
          seg(q, n, P[a], P[b], 0.10);
          const ft = P[11].copy(P[b]).sub(P[a]).setLength(0.42).add(P[b]);
          seg(q, n, P[b], ft, 0.08);
        };
        leg("beenL", HPL, KNL);
        leg("beenR", HPR, KNR);
        const arm = (n, a, b) => {
          if (q.lost[n]) return;
          seg(q, n, P[a], P[b], 0.075);
          const ft = P[11].copy(P[b]).sub(P[a]).setLength(0.3).add(P[b]);
          seg(q, n, P[b], ft, 0.065);
        };
        arm("armL", SHL, ELL);
        arm("armR", SHR, ELR);
      }
      return best;
    }
    // o: { part, dx, dz, p (where), push, big (may tear pieces off) }
    hurt(q, dmg, o = {}) {
      if (q.state === "dood") return false;
      const S = this.S;
      const dx = o.dx || 0;
      const dz = o.dz || 0;
      q.awake = true;
      const pt = o.p || q.at(CHEST);
      S.gore?.hit(pt.x, pt.y, pt.z, dx, 0.15, dz, o.big ? 1.5 : 1);
      if (o.part === "kop") dmg *= 2.6;
      else if (o.part && o.part !== "romp") dmg *= 0.6;
      dmg *= q.armor ?? 1;
      q.hp -= dmg;
      if (q.boss && q.hp > 0) return true;
      q.hitT = 0.42;
      q.hitA = Math.min(1.2, 0.4 + dmg / 60);
      q.hitS = R() < 0.5 ? 1 : -1;
      q.kx = (q.kx || 0) + dx * (o.push ?? 1.2);
      q.kz = (q.kz || 0) + dz * (o.push ?? 1.2);
      if (q.state === "pak" && dmg > 14 && R() < (this.o.stun ?? 1)) q.state = q.crawl ? "kruip" : "loop";
      if (G.gore && o.big && o.part && o.part !== "romp" && !q.lost[o.part] && (o.part !== "kop" || q.hp <= 0) && (o.part === "kop" || R() < 0.7) && !q.human) {
        q.lose(o.part);
        S.gore.burst(pt.x, pt.y, pt.z, dx, dz, o.part === "kop" ? 11 : 6);
        S.gore.hit(pt.x, pt.y, pt.z, dx, 0.5, dz, 1.6);
        if (o.part.startsWith("been") && q.hp > 0) {
          q.crawl = true;
          q.state = "kruip";
          q.speed *= 0.55;
        }
      }
      if (q.hp <= 0) this.kill(q, dx, dz, o.force || 1);
      return true;
    }
    kill(q, dx = 0, dz = 0, force = 1) {
      if (q.state === "dood") return;
      const lying = q.state === "kruip";
      // away from the shot: backwards when it came from the front
      const fx = -sin(q.yaw);
      const fz = -cos(q.yaw);
      const back = dx * fx + dz * fz <= 0.1 ? R() < 0.85 : R() < 0.15;
      q.state = "dood";
      q.dead = 0;
      q.awake = false;
      const r = (a) => (R() - 0.5) * 2 * a;
      q.fall = {
        back: lying ? false : back,
        T: lying ? 0.05 : force > 1.5 ? 0.5 : 0.75 + R() * 0.3,
        roll: r(0.22),
        knees: !lying && force < 1.5 && R() < 0.55,
        lim: back
          ? [[SHL, [0.2 + R() * 1.4, r(0.3), -0.3 - R() * 1.0]], [SHR, [0.2 + R() * 1.4, r(0.3), 0.3 + R() * 1.0]], [ELL, [R() * 1.2, 0, 0]], [ELR, [R() * 1.2, 0, 0]], [HPL, [R() * 0.6, 0, -R() * 0.3]], [HPR, [R() * 0.4, 0, R() * 0.3]], [KNL, [-R() * 1.0, 0, 0]], [KNR, [-R() * 0.5, 0, 0]], [HEAD, [r(0.3), r(0.9), 0]], [CHEST, [0, r(0.2), r(0.15)]]]
          : [[SHL, [0.6 + R() * 2.0, 0, -0.2 - R() * 0.6]], [SHR, [0.6 + R() * 2.0, 0, 0.2 + R() * 0.6]], [ELL, [R() * 1.0, 0, 0]], [ELR, [R() * 1.0, 0, 0]], [HPL, [0, 0, -R() * 0.25]], [HPR, [0, 0, R() * 0.25]], [KNL, [-R() * 0.3, 0, 0]], [KNR, [-R() * 0.2, 0, 0]], [HEAD, [0.1, r(1.1), 0]], [CHEST, [0, r(0.2), 0]]],
      };
      q.vx = dx * 1.5 * force;
      q.vz = dz * 1.5 * force;
      this.all.splice(this.all.indexOf(q), 1);
      this.dead.push(q);
      this.kills++;
      this.onKill?.(q);
    }
    clear() {
      for (const q of [...this.all, ...this.dead]) q.remove();
      this.all = [];
      this.dead = [];
      this.kills = 0;
    }
  };
})();
