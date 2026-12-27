// Chapter 8: hundreds of zombies at once. Light bodies, drawn in one go per kind; the graphics
// card lets them walk by moving between two poses.
(() => {
  const c7 = G.c7;
  const PAR = [-1, 0, 1, 1, 3, 1, 5, 0, 7, 0, 9];
  const { sin, cos } = Math;

  // the light body of `name` in a pose: angles per joint [x, y, z]
  function posed(name, ang) {
    const T = c7.T;
    const J = c7.pack("z_" + name).json.J;
    const g = c7.pack("z_massa").obj["lo_" + name].geometry;
    const E = new T.Euler();
    const M = [];
    for (let i = 0; i < 11; i++) {
      const q = PAR[i] < 0 ? [0, 0, 0] : J[PAR[i]];
      const a = ang[i] || [0, 0, 0];
      const m = new T.Matrix4().makeRotationFromEuler(E.set(a[0], a[1], a[2], "YXZ")).setPosition(J[i][0] - q[0], J[i][1] - q[1], J[i][2] - q[2]);
      M.push(PAR[i] < 0 ? m : m.premultiply(M[PAR[i]]));
    }
    const A = M.map((m, i) => m.clone().multiply(new T.Matrix4().makeTranslation(-J[i][0], -J[i][1], -J[i][2])));
    const p = g.attributes.position;
    const n = g.attributes.normal;
    const u = g.attributes.uv1;
    const P = new Float32Array(p.count * 3);
    const N = new Float32Array(p.count * 3);
    const a = new T.Vector3();
    const b = new T.Vector3();
    let low = 9;
    for (let i = 0; i < p.count; i++) {
      const k = Math.round(u.getX(i));
      const w = c7.clamp(1 - u.getY(i), 0, 1);
      const h = Math.max(0, PAR[k]);
      a.fromBufferAttribute(p, i).applyMatrix4(A[k]).multiplyScalar(w);
      a.add(b.fromBufferAttribute(p, i).applyMatrix4(A[h]).multiplyScalar(1 - w));
      a.toArray(P, i * 3);
      low = Math.min(low, a.y);
      a.fromBufferAttribute(n, i).transformDirection(A[k]).toArray(N, i * 3);
    }
    for (let i = 0; i < p.count; i++) P[i * 3 + 1] -= low;
    return { P, N, uv: g.attributes.uv, index: g.index };
  }
  // two ends of a step; k makes every kind a bit different
  const step = (s, k, human) => {
    const a = human ? 0.42 : 0.34;
    const arm = human ? [[-a * s, 0, 0.12], [0.35, 0, 0], [a * s, 0, -0.12], [0.35, 0, 0]] : [[1.15 + 0.35 * sin(k), 0.1, 0.15], [0.35, 0, 0], [0.75 + 0.5 * cos(k * 2), -0.1, -0.15], [0.55, 0, 0]];
    return [
      [0, 0.12 * s, 0.05 * s],
      [human ? -0.04 : -0.24 - 0.08 * sin(k * 3), -0.16 * s, 0.06 * s + (human ? 0 : 0.1 * cos(k))],
      [human ? 0 : 0.18, 0.05 * s, human ? 0 : 0.25 * sin(k * 5)],
      ...arm,
      [a * s + 0.04, 0, 0],
      [s < 0 ? -0.5 : -0.08, 0, 0],
      [-a * s + 0.04, 0, 0],
      [s > 0 ? -0.5 : -0.08, 0, 0],
    ];
  };

  c7.Crowd = class {
    // o: { names, max (per kind), cast, human, pace }
    constructor(S, o) {
      const T = c7.T;
      this.S = S;
      this.kind = o.names.map((name, i) => {
        const A = posed(name, step(1, i + 1, o.human));
        const B = posed(name, step(-1, i + 1, o.human));
        const g = S.track(new T.BufferGeometry());
        g.setAttribute("position", new T.BufferAttribute(A.P, 3));
        g.setAttribute("normal", new T.BufferAttribute(A.N, 3));
        g.setAttribute("pB", new T.BufferAttribute(B.P, 3));
        g.setAttribute("nB", new T.BufferAttribute(B.N, 3));
        g.setAttribute("uv", A.uv);
        g.setIndex(A.index);
        const seed = new T.InstancedBufferAttribute(new Float32Array(o.max * 2), 2);
        for (let k = 0; k < o.max; k++) seed.setXY(k, Math.random() * 6.28, o.still ? 0.12 : 0.8 + Math.random() * 0.4);
        g.setAttribute("sd", seed);
        const im = c7.cast(S, name) && c7.pack("z_" + name).img;
        const m = new T.MeshStandardMaterial({ map: im.c, roughness: 0.95, side: T.DoubleSide });
        c7.hook(m, "massa", (s) => {
          s.uniforms.uT = c7.U.time;
          s.vertexShader = s.vertexShader
            .replace("#include <common>", "#include <common>\nuniform float uT; attribute vec3 pB; attribute vec3 nB; attribute vec2 sd; float mk_;")
            .replace("#include <beginnormal_vertex>", `mk_ = 0.5 + 0.5 * sin(uT * ${(o.pace || 5).toFixed(2)} * sd.y + sd.x); vec3 objectNormal = mix(normal, nB, mk_);`)
            .replace("#include <begin_vertex>", `mk_ = 0.5 + 0.5 * sin(uT * ${(o.pace || 5).toFixed(2)} * sd.y + sd.x); vec3 transformed = mix(position, pB, mk_); transformed.x += sin(uT * 1.3 + sd.x * 3.0) * 0.05 * position.y; transformed.y += 0.03 * abs(mk_ * 2.0 - 1.0);`);
        });
        const mesh = new T.InstancedMesh(g, m, o.max);
        mesh.frustumCulled = false;
        mesh.castShadow = !!o.cast;
        mesh.count = 0;
        S.scene.add(mesh);
        return mesh;
      });
      this.max = o.max;
      this.m = new T.Matrix4();
    }
    begin() {
      for (const k of this.kind) k.count = 0;
    }
    put(i, x, y, z, yaw, s = 1, rx = 0) {
      const k = this.kind[i % this.kind.length];
      if (k.count >= this.max) return;
      k.setMatrixAt(k.count++, c7.mtx(x, y, z, yaw, s, rx));
    }
    end() {
      for (const k of this.kind) k.instanceMatrix.needsUpdate = true;
    }
  };
})();
