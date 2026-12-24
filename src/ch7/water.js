// Chapter 7: running water. The same waves are worked out on the graphics card (to draw them)
// and here (so that the raft really rides on them).
(() => {
  const c7 = G.c7;
  // s along the river, d to the right, R roughness 0..1
  const wave = (s, d, t, R) => R * (0.40 * Math.sin(s * 0.52 - t * 1.3 + Math.sin(d * 0.45) * 1.2) + 0.22 * Math.sin(s * 1.05 + d * 0.62 - t * 2.7) + 0.13 * Math.sin(d * 1.25 - s * 0.45 + t * 2.3)) + 0.03 * Math.sin(s * 0.9 - t * 1.9 + d);

  c7.river = (S, path, rap) => {
    const T = c7.T;
    S.boatU ||= { value: new T.Vector4(0, 0, 0, 0) }; // where the raft lies: the water is pressed down there
    const N = 27;
    const step = 1.25;
    const at = (a, s) => {
      const f = c7.clamp(s / path.h, 0, a.length - 1.001);
      const i = Math.floor(f);
      return a[i] + (a[i + 1] - a[i]) * (f - i);
    };
    const m = new T.MeshStandardMaterial({ color: 0xffffff, roughness: 0.08, metalness: 0 });
    const tex = c7.tex("water");
    c7.hook(m, "river", (sh) => {
      Object.assign(sh.uniforms, { uB: S.boatU, uT: c7.U.time, wc: { value: tex.c }, wn: { value: tex.n } });
      sh.vertexShader = sh.vertexShader
        .replace("#include <common>", `#include <common>
attribute vec4 aW; attribute vec3 aT; uniform float uT; uniform vec4 uB; varying vec4 vW; varying vec3 vTn;
float wv(float s, float d, float R){ return R * (0.40 * sin(s * 0.52 - uT * 1.3 + sin(d * 0.45) * 1.2) + 0.22 * sin(s * 1.05 + d * 0.62 - uT * 2.7) + 0.13 * sin(d * 1.25 - s * 0.45 + uT * 2.3)) + 0.03 * sin(s * 0.9 - uT * 1.9 + d); }`)
        .replace("#include <beginnormal_vertex>", `float w0 = wv(aW.x, aW.y, aW.z); float ds = (wv(aW.x + 0.3, aW.y, aW.z) - w0) / 0.3; float dd = (wv(aW.x, aW.y + 0.3, aW.z) - w0) / 0.3;
vec3 rt = vec3(-aT.z, 0.0, aT.x); vec3 objectNormal = normalize(normal - aT * ds - rt * dd);`)
        .replace("#include <begin_vertex>", "vec3 transformed = position + vec3(0.0, w0, 0.0); { vec2 bq = aW.xy - uB.xy; float bc = cos(uB.z), bs = sin(uB.z); bq = vec2(bc * bq.x + bs * bq.y, -bs * bq.x + bc * bq.y); transformed.y -= uB.w * (1.0 - smoothstep(1.7, 2.5, abs(bq.x))) * (1.0 - smoothstep(0.75, 1.7, abs(bq.y))); } vW = vec4(aW.xyz, w0); vTn = aT; vW.w = aW.w;");
      sh.fragmentShader = sh.fragmentShader
        .replace("#include <common>", "#include <common>\nuniform sampler2D wc, wn; uniform float uT; varying vec4 vW; varying vec3 vTn; float gF;")
        .replace("#include <map_fragment>", `vec2 fu = vec2(vW.y, vW.x) * 0.16; float fl = 1.0 + vW.z * 1.6; float ph = uT * 0.19 * fl;
 float f1 = texture2D(wc, fu + vec2(0.0, -fract(ph))).r; float f2 = texture2D(wc, fu * 0.53 + vec2(0.37, -fract(ph * 0.61))).r; float f3 = texture2D(wc, fu * 2.3 + vec2(0.1, -fract(ph * 1.7))).r;
 float am = clamp(vW.z * 0.85 + vW.w, 0.0, 1.0); gF = smoothstep(1.0 - am * 0.92, 1.25 - am * 0.75, f1 * 0.6 + f2 * 0.5 + f3 * 0.2) ; gF = clamp(gF, 0.0, 0.94);
 diffuseColor.rgb = mix(mix(vec3(0.010, 0.050, 0.045), vec3(0.030, 0.105, 0.085), clamp(vW.z, 0.0, 1.0)), vec3(0.80, 0.86, 0.88), gF);`)
        .replace("#include <roughnessmap_fragment>", "float roughnessFactor = mix(0.07, 0.75, gF);")
        .replace("#include <normal_fragment_maps>", `{ vec2 a = texture2D(wn, fu * 1.4 + vec2(0.0, -fract(ph * 1.1))).rg - 0.5; vec2 b = texture2D(wn, fu * 3.1 + vec2(0.5, -fract(ph * 2.3))).rg - 0.5; vec2 q = (a + b * 0.8) * (1.0 + vW.z * 1.2);
 vec3 rt = vec3(-vTn.z, 0.0, vTn.x); normal = normalize(normal + mat3(viewMatrix) * (rt * q.x + vTn * q.y) * 1.1 / (1.0 + length(vViewPosition) * 0.035)); }`);
    });
    const g = new T.Group();
    const q = {};
    const B = 90;
    for (let a = 0; a < path.len - 1; a += B) {
      const n = Math.round(Math.min(B, path.len - a) / step);
      const pos = [];
      const aW = [];
      const aT = [];
      const nor = [];
      const idx = [];
      for (let i = 0; i <= n; i++) {
        const s = Math.min(path.len, a + i * step);
        const w = path.width(s) + 1.6;
        const R = at(rap, s);
        for (let j = 0; j < N; j++) {
          const u = (j / (N - 1)) * 2 - 1;
          const d = u * w;
          path.at(s, d, q);
          pos.push(q.x, q.y, q.z);
          const e = c7.smooth(0.72, 0.98, Math.abs(u));
          let f = e * 0.42;
          for (const k of S.rocks || []) {
            const dx = s - k.s;
            if (dx > -4 && dx < 14) f = Math.max(f, c7.smooth(k.r + 2.2 - Math.max(0, dx) * 0.05, k.r * 0.6, Math.abs(d - k.d)) * (dx > 0 ? c7.smooth(14, 1, dx) : c7.smooth(-4, -k.r, dx)) * 1.0);
          }
          aW.push(s, d, R * (1 - e * 0.55), f);
          const l = Math.hypot(q.tx, q.tz) || 1;
          aT.push(q.tx / l, 0, q.tz / l);
          nor.push((-q.tx * q.ty) / l, l, (-q.tz * q.ty) / l);
          if (i < n && j < N - 1) {
            const k = i * N + j;
            idx.push(k, k + 1, k + N, k + 1, k + N + 1, k + N);
          }
        }
      }
      const geo = S.track(new T.BufferGeometry());
      geo.setAttribute("position", new T.Float32BufferAttribute(pos, 3));
      geo.setAttribute("normal", new T.Float32BufferAttribute(nor, 3));
      geo.setAttribute("aW", new T.Float32BufferAttribute(aW, 4));
      geo.setAttribute("aT", new T.Float32BufferAttribute(aT, 3));
      geo.setIndex(idx);
      const me = new T.Mesh(geo, m);
      me.receiveShadow = true;
      g.add(me);
    }
    S.scene.add(g);
    return {
      mesh: g,
      rap: (s) => at(rap, s),
      // height of the water in the world
      y: (s, d, t) => path.at(s, 0, q).y + wave(s, d, t, at(rap, s)),
    };
  };
})();
