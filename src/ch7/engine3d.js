// Chapter 7: the 3D engine. Everything you see is modelled, textured and lit in Blender
// (sources in blender/ch7); this file loads those packs, renders them with three.js under the
// normal 2D canvas and gives the levels a small toolbox. All files are plain scripts, so the
// game also runs straight from disk.
(() => {
  const c7 = (G.c7 = { ready: false, U: { time: { value: 0 }, wet: { value: 0 } } });
  const VER = "?v=" + (document.currentScript?.src.split("v=")[1] || "1");
  const packs = {};
  // every asset file calls this: { img: {name: base64 webp}, glb: base64, json: {...} }
  window.C7PACK = (name, data) => (packs[name] = data);

  // ------------------------------------------------------------------ loading
  const scripts = {};
  function script(url) {
    if (!scripts[url])
      scripts[url] = new Promise((ok, bad) => {
        const s = document.createElement("script");
        s.src = url + VER;
        s.onload = ok;
        s.onerror = () => {
          delete scripts[url];
          s.remove();
          bad(new Error("Kan niet laden: " + url));
        };
        document.head.appendChild(s);
      });
    return scripts[url];
  }
  // an asset pack: the script tag is not kept, so a dropped pack can simply be loaded again
  const where = (name) => `assets/${/^(tex_|sky_)?b_/.test(name) ? "ch10" : /^(tex_|sky_)?z_/.test(name) ? "ch8" : /^(tex_|sky_)?r_/.test(name) ? "ch9" : "ch7"}/${name}.js`;
  async function asset(name) {
    const url = where(name);
    await script(url);
    delete scripts[url];
    document.head.querySelectorAll("script").forEach((x) => x.src.includes(url) && x.remove());
  }
  const bytes = (b64) => Uint8Array.from(atob(b64), (c) => c.charCodeAt(0));

  let T = null; // three.js
  let renderer = null;
  let glc = null;
  let pmrem = null;
  const post = {};
  const textures = {}; // tiling textures, shared by all levels
  const models = {}; // pack name -> { object name: Object3D }

  function initGL() {
    if (renderer) return;
    T = c7.T = window.THREE3D;
    glc = document.createElement("canvas");
    glc.id = "glCanvas";
    const gc = document.getElementById("gameCanvas");
    gc.parentNode.insertBefore(glc, gc);
    renderer = c7.renderer = new T.WebGLRenderer({ canvas: glc, antialias: false, powerPreference: "high-performance", stencil: false });
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = T.PCFShadowMap;
    renderer.toneMapping = T.NoToneMapping;
    renderer.outputColorSpace = T.LinearSRGBColorSpace;
    renderer.info.autoReset = false;
    c7.aniso = Math.min(8, renderer.capabilities.getMaxAnisotropy());
    pmrem = new T.PMREMGenerator(renderer);
    glc.addEventListener("webglcontextlost", (e) => e.preventDefault());
    buildPost();
  }

  // ------------------------------------------------------------------ picture: bloom, tone mapping, lens
  function buildPost() {
    const mkRT = (w, h, samples) =>
      new T.WebGLRenderTarget(w, h, { type: T.HalfFloatType, samples, depthBuffer: samples !== -1, colorSpace: T.LinearSRGBColorSpace });
    post.scene = mkRT(4, 4, 4);
    post.a = [0, 1, 2, 3].map(() => mkRT(4, 4, 0));
    post.quad = new T.Mesh(new T.PlaneGeometry(2, 2));
    post.quad.frustumCulled = false;
    post.cam = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    post.sc = new T.Scene();
    post.sc.add(post.quad);
    const vs = "varying vec2 v; void main(){ v = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }";
    const mk = (fs, u) => new T.ShaderMaterial({ vertexShader: vs, fragmentShader: "varying vec2 v;\n" + fs, uniforms: u, depthTest: false, depthWrite: false });
    post.down = mk(
      `uniform sampler2D t; uniform vec2 px; uniform float thr;
       void main(){ vec3 c = vec3(0.0); 
         c += texture2D(t, v + px*vec2(-1.0,-1.0)).rgb + texture2D(t, v + px*vec2(1.0,-1.0)).rgb + texture2D(t, v + px*vec2(-1.0,1.0)).rgb + texture2D(t, v + px*vec2(1.0,1.0)).rgb;
         c = min(c * 0.25, vec3(30.0)); float l = max(c.r, max(c.g, c.b)); c *= smoothstep(thr, thr + 1.2, l + 0.0001) ; gl_FragColor = vec4(c, 1.0); }`,
      { t: { value: null }, px: { value: new T.Vector2() }, thr: { value: 0 } },
    );
    post.up = mk(
      `uniform sampler2D t; uniform sampler2D b; uniform vec2 px; 
       void main(){ vec3 c = texture2D(t, v).rgb * 4.0; 
         c += (texture2D(t, v + px*vec2(1.0,0.0)).rgb + texture2D(t, v - px*vec2(1.0,0.0)).rgb + texture2D(t, v + px*vec2(0.0,1.0)).rgb + texture2D(t, v - px*vec2(0.0,1.0)).rgb) * 2.0;
         c += texture2D(t, v + px).rgb + texture2D(t, v - px).rgb + texture2D(t, v + px*vec2(1.0,-1.0)).rgb + texture2D(t, v + px*vec2(-1.0,1.0)).rgb;
         gl_FragColor = vec4(c / 16.0 + texture2D(b, v).rgb, 1.0); }`,
      { t: { value: null }, b: { value: null }, px: { value: new T.Vector2() } },
    );
    const F = (post.u = {
      t: { value: null },
      bl: { value: null },
      res: { value: new T.Vector2(1, 1) },
      time: c7.U.time,
      expo: { value: 1 },
      bloom: { value: 0.12 },
      sat: { value: 1 },
      contrast: { value: 1 },
      tint: { value: new T.Vector3(1, 1, 1) },
      vig: { value: 0.35 },
      rush: { value: 0 }, // speed blur towards the edges
      water: { value: 0 }, // under water wobble
      drops: { value: 0 }, // rain on the visor
      flash: { value: new T.Vector4(1, 1, 1, 0) },
      tunnel: { value: 0 }, // tunnel vision, 0..1
      dizzy: { value: 0 },
      waas: { value: 0 }, // old eyes: how unsharp everything is, 0..1
      fade: { value: 0 },
    });
    post.final = mk(
      `uniform sampler2D t, bl; uniform vec2 res; uniform float time, expo, bloom, sat, contrast, vig, rush, water, drops, tunnel, dizzy, waas, fade; uniform vec3 tint; uniform vec4 flash;
       float h2(vec2 p){ vec3 q = fract(vec3(p.xyx) * 0.1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
       // AgX style curve: keeps colours natural when they get bright
       vec3 agx(vec3 c){
         const mat3 m = mat3(0.856627153315983, 0.137318972929847, 0.11189821299995, 0.0951212405381588, 0.761241990602591, 0.0767994186031903, 0.0482516061458583, 0.101439036467562, 0.811302368396859);
         const mat3 mi = mat3(1.1271005818144368, -0.1413297634984383, -0.14132976349843826, -0.11060664309660323, 1.157823702216272, -0.11060664309660294, -0.016493938717834573, -0.016493938717834257, 1.2519364065950405);
         c = m * max(c, 1e-10); c = clamp((log2(c) + 12.47393) / 16.5, 0.0, 1.0);
         vec3 x2 = c * c, x4 = x2 * x2;
         c = 15.5 * x4 * x2 - 40.14 * x4 * c + 31.96 * x4 - 6.868 * x2 * c + 0.4298 * x2 + 0.1191 * c - 0.00232;
         float l = dot(c, vec3(0.2126, 0.7152, 0.0722)); c = l + (pow(max(c, 0.0), vec3(1.12)) - l) * 1.28;
         c = mi * c; return pow(max(c, 0.0), vec3(2.2)); }
       // rain drops running over the visor: returns an offset for looking through them
       vec2 dropLayer(vec2 uv, float s, float sp){
         vec2 g = uv * vec2(s * 1.9, s); g.y += time * sp; vec2 id = floor(g); float n = h2(id); g.y += time * sp * 0.6 * n; id = floor(g); n = h2(id + 3.1); vec2 f = fract(g) - 0.5;
         vec2 p = vec2((n - 0.5) * 0.7, (fract(n * 13.7) - 0.5) * 0.6); vec2 d = f - p; d.y *= 0.62; float r = 0.1 + 0.16 * fract(n * 7.3);
         float m = (1.0 - smoothstep(r * 0.35, r, length(d))) * step(n, drops * 0.55); return -d * m * 1.4; }
       void main(){
         vec2 uv = v; vec2 c = v - 0.5; float r2 = dot(c, c);
         if (water > 0.0) uv += water * 0.0035 * vec2(sin(uv.y * 21.0 + time * 1.7), cos(uv.x * 17.0 + time * 1.3));
         if (dizzy > 0.0) uv += dizzy * 0.012 * vec2(sin(time * 1.1 + uv.y * 4.0), cos(time * 0.9 + uv.x * 4.0));
         if (drops > 0.0) uv += dropLayer(v * vec2(res.x / res.y, 1.0), 5.0, 0.13) * 0.07 + dropLayer(v * vec2(res.x / res.y, 1.0) + 3.7, 10.0, 0.07) * 0.035;
         vec3 col = texture2D(t, uv).rgb;
         if (waas > 0.0) { float w = 1.0; vec2 a = vec2(res.y / res.x, 1.0) * waas * (0.0095 + 0.026 * r2); for (int i = 1; i <= 14; i++) { float f = float(i); float g = f * 2.39996; col += min(texture2D(t, uv + a * sqrt(f / 14.0) * vec2(cos(g), sin(g))).rgb, vec3(6.0)); w += 1.0; } col /= w; }
         float bm = rush * smoothstep(0.05, 0.42, r2) + dizzy * 0.35;
         if (bm > 0.01) { float j = h2(gl_FragCoord.xy + time) - 0.5; float w = 1.0; for (int i = 1; i <= 6; i++) { float k = (float(i) + j) / 6.0; col += texture2D(t, uv - c * bm * 0.11 * k).rgb; w += 1.0; } col /= w; }
         col += texture2D(bl, uv).rgb * bloom;
         col *= expo * tint;
         col *= 1.0 - vig * smoothstep(0.1, 0.62, r2);
         if (tunnel > 0.0) col *= mix(1.0, 1.0 - smoothstep(0.08 - 0.06 * tunnel, 0.42 - 0.34 * tunnel, r2), min(1.0, tunnel * 1.6));
         col = agx(col);
         float l = dot(col, vec3(0.2126, 0.7152, 0.0722)); col = mix(vec3(l), col, sat);
         col = pow(max(col, 0.0), vec3(1.0 / 2.2)); col = clamp((col - 0.5) * contrast + 0.5, 0.0, 1.0);
         col = mix(col, flash.rgb, flash.a); col *= 1.0 - fade;
         col += (h2(gl_FragCoord.xy + fract(time) * 91.0) - 0.5) * 0.022;
         gl_FragColor = vec4(col, 1.0); }`,
      F,
    );
  }
  c7.post = post;

  const Q = (c7.quality = { level: 3, avg: 16, n: 0 });
  // 3 = everything, 2 = fewer pixels, 1 = fewer still and no bloom, 0 = no shadows either
  const QS = [
    { px: 0.5, bloom: false, shadow: false, msaa: 0 },
    { px: 0.62, bloom: false, shadow: true, msaa: 2 },
    { px: 0.8, bloom: true, shadow: true, msaa: 4 },
    { px: 1.0, bloom: true, shadow: true, msaa: 4 },
  ];
  function adaptQuality(dt) {
    if (window.C7_TEST) return;
    Q.avg += (Math.min(dt, 80) - Q.avg) * 0.02;
    if (++Q.n < 150) return;
    if (Q.avg > 27 && Q.level > 0) {
      Q.level--;
      Q.n = 0;
      Q.avg = 18;
    }
  }

  function resize() {
    const r = glc.getBoundingClientRect();
    const q = QS[Q.level];
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    let w = Math.max(320, Math.round((window.C7_TEST?.w || Math.min(1920, r.width * dpr)) * q.px));
    let h = Math.round((w * 9) / 16);
    if (post.w === w && post.h === h && post.q === Q.level) return;
    post.w = w;
    post.h = h;
    post.q = Q.level;
    renderer.setPixelRatio(1);
    renderer.setSize(w, h, false);
    if (post.scene.samples !== q.msaa) {
      post.scene.dispose();
      post.scene.samples = window.C7_TEST ? 0 : q.msaa;
    }
    post.scene.setSize(w, h);
    post.a.forEach((rt, i) => rt.setSize(Math.max(2, w >> (i + 1)), Math.max(2, h >> (i + 1))));
    post.u.res.value.set(w, h);
    renderer.shadowMap.enabled = q.shadow;
  }

  function pass(mat, target) {
    post.quad.material = mat;
    renderer.setRenderTarget(target);
    renderer.render(post.sc, post.cam);
  }

  function draw(scene, camera) {
    resize();
    renderer.info.reset();
    // a driving mirror: the world to the rear, small, every other frame
    const mi = c7.S?.mirror;
    if (mi && mi.on !== false && (mi.n = (mi.n || 0) + 1) % 2) {
      renderer.shadowMap.autoUpdate = false;
      mi.hide.forEach((o) => (o.visible = false));
      renderer.setRenderTarget(mi.rt);
      renderer.clear();
      renderer.render(scene, mi.cam);
      mi.hide.forEach((o) => (o.visible = true));
      renderer.shadowMap.autoUpdate = true;
    }
    renderer.setRenderTarget(post.scene);
    renderer.clear();
    renderer.render(scene, camera);
    const u = post.u;
    u.t.value = post.scene.texture;
    if (QS[Q.level].bloom && u.bloom.value > 0) {
      let src = post.scene.texture;
      let w = post.w;
      let h = post.h;
      post.a.forEach((rt, i) => {
        post.down.uniforms.t.value = src;
        post.down.uniforms.px.value.set(1 / w, 1 / h);
        post.down.uniforms.thr.value = i === 0 ? 0.9 : -9;
        pass(post.down, rt);
        src = rt.texture;
        w >>= 1;
        h >>= 1;
      });
      // the bright parts, blurred wider and wider and added up again
      let up = post.a[3];
      if (!post.b) post.b = [0, 1, 2].map(() => post.a[0].clone());
      for (let i = 2; i >= 0; i--) {
        const rt = post.b[i];
        rt.setSize(post.a[i].width, post.a[i].height);
        post.up.uniforms.t.value = up.texture;
        post.up.uniforms.b.value = post.a[i].texture;
        post.up.uniforms.px.value.set(1 / up.width, 1 / up.height);
        pass(post.up, rt);
        up = rt;
      }
      u.bl.value = up.texture;
    } else u.bl.value = black();
    pass(post.final, null);
  }
  let _black = null;
  const black = () => {
    if (!_black) {
      _black = new T.DataTexture(new Uint8Array([0, 0, 0, 255]), 1, 1);
      _black.needsUpdate = true;
    }
    return _black;
  };

  // ------------------------------------------------------------------ assets
  async function image(b64) {
    const url = URL.createObjectURL(new Blob([bytes(b64)], { type: "image/webp" }));
    const im = new Image();
    im.src = url;
    await im.decode();
    URL.revokeObjectURL(url);
    return im;
  }
  async function loadTexture(name) {
    if (textures[name]) return;
    await asset(`tex_${name}`);
    const p = packs["tex_" + name];
    const out = {};
    for (const k of Object.keys(p.img)) {
      const t = new T.Texture(await image(p.img[k]));
      t.wrapS = t.wrapT = T.RepeatWrapping;
      t.anisotropy = c7.aniso;
      t.colorSpace = k === "c" ? T.SRGBColorSpace : T.NoColorSpace;
      t.needsUpdate = true;
      out[k] = t;
    }
    delete packs["tex_" + name];
    textures[name] = out;
  }
  async function loadModels(name) {
    if (models[name]) return;
    await asset(name);
    const p = packs[name];
    const out = { json: p.json || {}, img: {}, obj: {} };
    for (const k of Object.keys(p.img || {})) {
      const t = new T.Texture(await image(p.img[k]));
      t.colorSpace = T.SRGBColorSpace;
      t.anisotropy = c7.aniso;
      t.needsUpdate = true;
      out.img[k] = t;
    }
    if (p.glb) {
      const L = new T.GLTFLoader();
      L.setMeshoptDecoder(T.MeshoptDecoder);
      const g = await L.parseAsync(bytes(p.glb).buffer, "");
      g.scene.updateMatrixWorld(true);
      out.scene = g.scene;
      g.scene.traverse((o) => {
        if (o.userData.name || o.name) out.obj[o.userData.name || o.name] = o;
        if (o.isMesh) fixMaterial(o);
      });
    }
    delete packs[name];
    models[name] = out;
  }
  async function loadSky(name) {
    if (models["sky_" + name]) return;
    await loadModels("sky_" + name);
  }

  const seen = new Map();
  function fixMaterial(o) {
    let m = o.material;
    if (seen.has(m)) {
      o.material = seen.get(m);
      return;
    }
    const x = m.userData;
    m.vertexColors = !!o.geometry.attributes.color;
    if (x.tex) m.needsTex = x.tex;
    if (x.decal) {
      m.polygonOffset = true;
      m.polygonOffsetFactor = -2;
      m.polygonOffsetUnits = -4;
    }
    if (m.transparent) m.depthWrite = false;
    seen.set(m, m);
  }
  // attaches the shared tiling textures that a Blender material asks for
  function dress(root) {
    root.traverse((o) => {
      if (!o.isMesh) return;
      const m = o.material;
      if (m.userData.img_ && !m.map) {
        const im = Object.values(models).find((p) => p.img[m.userData.img_]).img[m.userData.img_];
        if (im.flipY) {
          im.flipY = false; // same way up as in Blender
          im.needsUpdate = true;
        }
        m.map = im;
        c7.foliageMat(m, m.userData.img_.endsWith("_ver") ? 0.0 : 1.0);
        m.needsUpdate = true;
      } else if (m.name === "spriet" && !m.hooks) c7.foliageMat(m, 9.0);
      if (m.needsTex && textures[m.needsTex] && !m.map) {
        const t = textures[m.needsTex];
        const s = m.userData.uvs || 1;
        const rep = (q) => {
          const c = q.clone();
          c.repeat.set(s, s);
          c.needsUpdate = true;
          return c;
        };
        m.map = rep(t.c);
        m.normalMap = rep(t.n);
        m.normalScale.setScalar(m.userData.bump ?? 1);
        packedNormal(m);
        m.needsUpdate = true;
      }
    });
    return root;
  }
  c7.dress = dress;

  // our normal maps carry x and y in red/green and the roughness in blue
  const PACK_ROUGH = `float roughnessFactor = roughness;
#ifdef USE_NORMALMAP
  roughnessFactor = clamp(roughnessFactor * texture2D(normalMap, vNormalMapUv).b * 1.25, 0.04, 1.0);
#endif`;
  const PACK_NORM = `#ifdef USE_NORMALMAP_TANGENTSPACE
  vec3 mapN = texture2D(normalMap, vNormalMapUv).xyz * 2.0 - 1.0;
  mapN.xy *= normalScale; mapN.z = sqrt(max(0.05, 1.0 - dot(mapN.xy, mapN.xy)));
  normal = normalize(tbn * mapN);
#endif`;
  function packedNormal(m) {
    hook(m, "pack", (s) => {
      s.fragmentShader = s.fragmentShader.replace("#include <roughnessmap_fragment>", PACK_ROUGH).replace("#include <normal_fragment_maps>", PACK_NORM);
    });
  }
  // several small shader changes on one material
  function hook(m, key, fn) {
    if (!m.hooks) {
      m.hooks = [];
      m.onBeforeCompile = (s) => m.hooks.forEach((h) => h.fn(s));
      m.customProgramCacheKey = () => m.hooks.map((h) => h.key).join("|") + c7.fogKey;
    }
    m.hooks.push({ key, fn });
  }
  c7.hook = hook;

  c7.tex = (name) => textures[name];
  c7.pack = (name) => models[name];
  // a model by name, as a fresh copy (geometry and materials shared)
  c7.model = (pack, name) => {
    const o = models[pack]?.obj[name];
    if (!o) throw new Error(`Model ${pack}/${name} ontbreekt`);
    const c = o.clone(true);
    c.visible = true;
    return dress(c);
  };

  // the same model with an extra piece of shader, without touching the shared materials
  c7.variant = (root, key, fn) => {
    const map = new Map();
    root.traverse((x) => {
      if (!x.isMesh) return;
      if (!map.has(x.material)) {
        const m = x.material.clone();
        const old = x.material.hooks || [];
        m.hooks = null;
        m.vertexColors = x.material.vertexColors;
        for (const h of old) hook(m, h.key, h.fn);
        fn(m, x);
        map.set(x.material, m);
      }
      x.material = map.get(x.material);
    });
    return root;
  };

  // plain PBR material with one of the tiling textures
  c7.mat = (o) => {
    const m = new T.MeshStandardMaterial({ color: o.color ?? 0xffffff, roughness: o.rough ?? 0.9, metalness: o.metal ?? 0, vertexColors: !!o.vc, side: o.double ? T.DoubleSide : T.FrontSide });
    if (o.tex) {
      m.needsTex = o.tex;
      m.userData.uvs = o.uvs || 1;
      m.userData.bump = o.bump ?? 1;
      const holder = new T.Mesh(new T.BufferGeometry(), m);
      dress(holder);
    }
    return m;
  };

  // ground made of up to four textures, mixed per vertex (attribute colour = shade, splat = weights).
  // Steep parts are projected from the side so that rock does not smear.
  c7.terrainMat = (o) => {
    const L = o.layers; // [{tex, uv, side}]
    const m = new T.MeshStandardMaterial({ roughness: 1, metalness: 0, vertexColors: o.vc !== false });
    m.defines = { ...(m.defines || {}) };
    hook(m, "terrain" + L.map((l) => l.tex + l.uv + (l.side ? "s" : "") + (l.far || "")).join() + (o.weights || "") + (o.extra || ""), (s) => {
      L.forEach((l, i) => {
        s.uniforms["tc" + i] = { value: textures[l.tex].c };
        s.uniforms["tn" + i] = { value: textures[l.tex].n };
      });
      s.uniforms.uWet = c7.U.wet;
      s.uniforms.uT = c7.U.time;
      s.vertexShader = s.vertexShader
        .replace("#include <common>", "#include <common>\nattribute vec4 splat; varying vec4 vSplat; varying vec3 vWp; varying vec3 vWn;")
        .replace("#include <fog_vertex>", "#include <fog_vertex>\nvSplat = splat; vec4 wp4 = modelMatrix * vec4(transformed, 1.0); vWp = wp4.xyz; vWn = normalize(mat3(modelMatrix) * objectNormal);");
      const samp = L.map((l, i) => {
        const f = (l.far || 0.19).toFixed(3);
        return `{ float w = W[${i}]; if (w > 0.004) { vec4 c; vec3 n; ${l.side ? "tri" : "top"}(tc${i}, tn${i}, ${l.uv.toFixed(4)}, ${f}, c, n); vec3 cc = c.rgb * vec3(${(l.tint || [1, 1, 1]).map((x) => x.toFixed(3)).join()}); float q = w * (0.35 + dot(cc, vec3(1.1))); A += cc * q; N += n * q; R += c.a * q * ${(l.rough || 1).toFixed(2)}; tot += q; } }`;
      }).join("\n");
      s.fragmentShader = s.fragmentShader
        .replace(
          "#include <common>",
          `#include <common>
varying vec4 vSplat; varying vec3 vWp; varying vec3 vWn; uniform float uWet, uT;
${L.map((_, i) => `uniform sampler2D tc${i}; uniform sampler2D tn${i};`).join("\n")}
vec3 gA; vec3 gN; float gR;
// c.rgb colour, c.a roughness, n world space normal offset; far away a larger scale takes over so tiles never show
void top(sampler2D a, sampler2D b, float s, float f, out vec4 c, out vec3 n){
  float d = smoothstep(12.0, 130.0, length(vWp - cameraPosition));
  vec2 u = vWp.xz * s; vec2 u2 = mat2(0.8, 0.6, -0.6, 0.8) * u * f;
  vec3 A1 = texture2D(a, u).rgb, A2 = texture2D(a, u2).rgb; vec3 B1 = texture2D(b, u).rgb, B2 = texture2D(b, u2).rgb;
  c = vec4(mix(A1, A2, 0.25 + 0.6 * d), mix(B1.b, B2.b, d)); vec2 k = mix((B1.rg - 0.5) * 2.0 + (B2.rg - 0.5), (B2.rg - 0.5) * 2.0, d); n = vec3(k.x, 0.0, -k.y); }
void tri(sampler2D a, sampler2D b, float s, float f, out vec4 c, out vec3 n){
  vec3 w = pow(abs(vWn), vec3(4.0)); w /= w.x + w.y + w.z; float d = smoothstep(20.0, 200.0, length(vWp - cameraPosition));
  vec3 p = vWp * s; c = vec4(0.0); n = vec3(0.0);
  for (int i = 0; i < 2; i++) { float z = i == 0 ? 1.0 : f; float m = i == 0 ? 1.0 - 0.75 * d : 0.75 * d + 0.0; if (i == 1) m = 0.75 * d; 
    if (m < 0.01) continue;
    vec3 q = p * z;
    vec3 cx = texture2D(a, q.zy).rgb, cy = texture2D(a, q.xz).rgb, cz = texture2D(a, q.xy).rgb;
    vec3 nx = texture2D(b, q.zy).rgb, ny = texture2D(b, q.xz).rgb, nz = texture2D(b, q.xy).rgb;
    c += m * vec4(cx * w.x + cy * w.y + cz * w.z, nx.b * w.x + ny.b * w.y + nz.b * w.z);
    n += m * 2.0 * (vec3(0.0, nx.g - 0.5, nx.r - 0.5) * w.x + vec3(ny.r - 0.5, 0.0, 0.5 - ny.g) * w.y + vec3(nz.r - 0.5, nz.g - 0.5, 0.0) * w.z); } }
void ground(){
  vec4 W = vSplat; vec3 A = vec3(0.0), N = vec3(0.0); float R = 0.0, tot = 0.0001;
  ${o.weights || ""}
  ${samp}
  gA = A / tot; gN = N / tot; gR = R / tot;
  ${o.extra || ""}
}`,
        )
        .replace("#include <lights_fragment_begin>", o.sv === false ? "#include <lights_fragment_begin>" : T.ShaderChunk.lights_fragment_begin.replace("getDirectionalLightInfo( directionalLight, directLight );", "getDirectionalLightInfo( directionalLight, directLight );\n#ifdef USE_COLOR_ALPHA\n directLight.color *= vColor.a;\n#endif"))
        .replace("#include <map_fragment>", "ground(); diffuseColor.rgb *= gA * mix(1.0, 0.55, uWet);")
        .replace("#include <roughnessmap_fragment>", "float roughnessFactor = clamp(gR * mix(1.1, 0.35, uWet), 0.05, 1.0);")
        .replace("#include <normal_fragment_maps>", `normal = normalize(normal + mat3(viewMatrix) * gN * ${(o.bump ?? 1).toFixed(2)});`);
    });
    return m;
  };

  // leaves and needles: soft light through them and a little wind
  c7.foliageMat = (m, wind = 1) => {
    m.side = T.DoubleSide;
    m.transparent = false;
    m.depthWrite = true;
    m.alphaTest = 0.45;
    hook(m, "leaf" + wind, (s) => {
      s.uniforms.uT = c7.U.time;
      s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nuniform float uT;").replace(
        "#include <begin_vertex>",
        `vec3 transformed = position;
#ifdef USE_INSTANCING
 vec3 ip = instanceMatrix[3].xyz;
#else
 vec3 ip = vec3(0.0);
#endif
 float sw = ${wind.toFixed(2)} * position.y * 0.012; transformed.x += sin(uT * 1.3 + ip.x * 0.7 + position.y * 0.5) * sw; transformed.z += cos(uT * 1.1 + ip.z * 0.6 + position.x) * sw;`,
      );
      s.fragmentShader = s.fragmentShader
        .replace("#include <normal_fragment_begin>", "#include <normal_fragment_begin>\n normal = normalize(vNormal); nonPerturbedNormal = normal;")
        .replace("#include <lights_fragment_end>", "#include <lights_fragment_end>\n reflectedLight.indirectDiffuse += diffuseColor.rgb * 0.05; reflectedLight.directSpecular *= 0.12; reflectedLight.indirectSpecular *= 0.10;");
    });
    return m;
  };

  // swimming: bends a model along its length (nose at -z); own materials, so other copies stay straight
  // o: { amp, len, speed, flap } ; returns a uniform with the phase
  c7.swim = (root, o) => {
    const ph = { value: 0 };
    const map = new Map();
    root.traverse((x) => {
      if (!x.isMesh) return;
      if (!map.has(x.material)) {
        const m = x.material.clone();
        m.hooks = null;
        m.vertexColors = x.material.vertexColors;
        hook(m, "swim" + JSON.stringify(o), (s) => {
          s.uniforms.uPh = ph;
          s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nuniform float uPh;").replace(
            "#include <begin_vertex>",
            `vec3 transformed = position; float ip = 0.0;
#ifdef USE_INSTANCING
 ip = instanceMatrix[3].x * 3.1 + instanceMatrix[3].y * 5.0;
#endif
 ${o.flap ? `transformed.y += sin(uPh + ip - abs(position.x) * 1.2) * ${o.flap.toFixed(3)} * position.x * position.x;` : `{ float q = clamp(position.z / ${o.len.toFixed(3)} + 0.5, 0.0, 1.3); transformed.x += sin(uPh + ip - q * 4.2) * ${o.amp.toFixed(3)} * (0.10 + q * q); }`}`,
          );
        });
        map.set(x.material, m);
      }
      x.material = map.get(x.material);
      x.frustumCulled = false;
    });
    root.userData.ph = ph;
    return ph;
  };

  // ------------------------------------------------------------------ many copies of one model
  const _m = () => new T.Matrix4();
  c7.instances = (proto, mats, opt = {}) => {
    const g = new T.Group();
    proto.updateMatrixWorld(true);
    const inv = proto.matrixWorld.clone().invert();
    proto.traverse((o) => {
      if (!o.isMesh) return;
      const local = inv.clone().multiply(o.matrixWorld);
      const im = new T.InstancedMesh(o.geometry, o.material, mats.length);
      im.name = o.name;
      const x = _m();
      mats.forEach((m, i) => {
        im.setMatrixAt(i, x.multiplyMatrices(m, local));
        if (opt.colors) im.setColorAt(i, opt.colors[i]);
      });
      im.castShadow = opt.cast !== false;
      im.receiveShadow = opt.receive !== false;
      im.computeBoundingSphere();
      g.add(im);
    });
    return g;
  };
  // copies spread over the world: detailed near the camera, simple far away, gone beyond `max`
  c7.scatter = (o) => {
    const cells = new Map();
    for (const m of o.items) {
      const k = Math.floor(m.elements[12] / o.cell) + "," + Math.floor(m.elements[14] / o.cell);
      if (!cells.has(k)) cells.set(k, []);
      cells.get(k).push(m);
    }
    const g = new T.Group();
    g.cells = [];
    for (const list of cells.values()) {
      const c = new T.Vector3();
      list.forEach((m) => c.add(new T.Vector3().setFromMatrixPosition(m)));
      c.multiplyScalar(1 / list.length);
      const near = c7.instances(o.near, list, { cast: o.cast });
      const far = o.far ? c7.instances(o.far, list, { cast: false }) : null;
      g.add(near);
      if (far) g.add(far);
      g.cells.push({ c, near, far });
    }
    g.lod = (p) => {
      for (const q of g.cells) {
        const d = Math.hypot(q.c.x - p.x, q.c.z - p.z, (q.c.y - p.y) * 0.5) - o.cell * 0.6;
        const k = Q.level < 2 ? 0.6 : 1;
        q.near.visible = d < o.lod * k && d < (o.max || 1e9);
        if (q.far) q.far.visible = !q.near.visible && d < (o.max || 1e9);
      }
    };
    return g;
  };
  c7.mtx = (x, y, z, ry = 0, s = 1, rx = 0, rz = 0) => {
    const v = typeof s === "number" ? new T.Vector3(s, s, s) : s;
    return _m().compose(new T.Vector3(x, y, z), new T.Quaternion().setFromEuler(new T.Euler(rx, ry, rz, "YXZ")), v);
  };

  // ------------------------------------------------------------------ sky, sun and haze
  // The skies are Cycles panoramas stored as (light / range) ^ (1/2.4).
  // They run from `lo` degrees below the horizon up to the zenith; lower down there is only ground.
  function skyMat(tex, j, rot, ground, sun, disc) {
    return new T.ShaderMaterial({
      side: T.BackSide,
      depthWrite: false,
      depthTest: false,
      fog: false,
      uniforms: { t: { value: tex }, r: { value: j.range }, lo: { value: j.lo }, a: { value: rot }, gain: { value: 1 }, over: { value: new T.Vector4(0, 0, 0, 0) }, gnd: { value: ground }, sd: { value: sun }, disc: { value: disc }, hz: { value: new T.Vector4(...(j.horizon || [0, 0, 0]), j.horizon ? 1 : 0) }, hzT: { value: j.haze || 0.6 }, til: { value: 0 }, warm: { value: new T.Vector3(1, 1, 1) } },
      vertexShader: "varying vec3 d; void main(){ d = position; vec4 p = projectionMatrix * mat4(mat3(modelViewMatrix)) * vec4(position, 1.0); gl_Position = p.xyww; }",
      fragmentShader: `uniform sampler2D t; uniform float r, a, gain, lo; uniform vec4 over; uniform vec3 gnd, sd, disc; uniform vec4 hz; uniform float hzT, til; uniform vec3 warm; varying vec3 d;
        void main(){ vec3 n = normalize(d); float el = degrees(asin(clamp(n.y, -1.0, 1.0))); float e2 = el + til * exp(-max(el, 0.0) / 9.0); vec2 uv = vec2(fract((atan(n.x, -n.z) + a) / 6.2831853 + 0.5), clamp((e2 - lo) / (90.0 - lo), 0.002, 0.998));
          vec3 c = textureLod(t, uv, 0.0).rgb; c = pow(c, vec3(2.4)) * r; c = mix(c, hz.rgb, hz.a * (1.0 - smoothstep(-0.3, hzT, el))); c *= mix(vec3(1.0), warm, exp(-max(el, 0.0) / 16.0)); c = mix(c, gnd, 1.0 - smoothstep(lo * 0.9, -1.0, el));
          float k = dot(n, sd); c += disc * (smoothstep(0.99985, 0.99996, k) * 60.0 + pow(max(k, 0.0), 900.0) * 1.6 + pow(max(k, 0.0), 60.0) * 0.12);
          vec3 wc = over.rgb * mix(0.35, 4.2, pow(clamp(n.y * 0.5 + 0.5, 0.0, 1.0), 2.6)); gl_FragColor = vec4(mix(c * gain, wc, over.a), 1.0); }`,
    });
  }
  // o: { sky, rot, sun:[x,y,z] (towards the sun), sunCol, sunI, fog, density, glow, base, envI, expo }
  c7.light = (S, o) => {
    const sc = S.scene;
    const p = models["sky_" + o.sky];
    const j = o.horizon ? { ...p.json, horizon: o.fog || p.json.fog, haze: o.haze } : p.json; // horizon: nothing but haze down there
    const rot = o.rot || 0;
    const tex = p.img.sky;
    tex.colorSpace = T.NoColorSpace;
    tex.wrapS = T.RepeatWrapping;
    tex.generateMipmaps = false;
    tex.minFilter = T.LinearFilter;
    // sun direction as rendered in Blender, turned with the sky
    const v = new T.Vector3(...(o.sun || [j.sun[0], j.sun[2], -j.sun[1]])).normalize();
    v.applyAxisAngle(new T.Vector3(0, 1, 0), rot);
    S.sunDir = v;
    const sunCol = o.sunCol || j.sunCol || [1, 0.94, 0.86];
    const sunI = o.sunI ?? 3;
    const alb = o.ground || [0.16, 0.17, 0.11];
    const gnd = new T.Vector3(...alb.map((q, i) => (q * (j.up[i] + sunI * sunCol[i] * Math.max(0, v.y))) / Math.PI));
    const dome = new T.Mesh(new T.SphereGeometry(1, 48, 24), skyMat(tex, j, rot, gnd, v, new T.Vector3(...sunCol).multiplyScalar(o.disc ?? sunI * 0.5)));
    dome.frustumCulled = false;
    dome.renderOrder = -100;
    S.sky = dome;
    // light from the whole sky
    const es = new T.Scene();
    const d2 = new T.Mesh(dome.geometry, skyMat(tex, j, rot, gnd, v, new T.Vector3()));
    d2.material.uniforms.gain = dome.material.uniforms.gain;
    // til: lift the painted horizon out of sight (degrees), warm: colour of the air low above the ground
    for (const m of [dome.material, d2.material]) (m.uniforms.til.value = o.til || 0), o.warm && m.uniforms.warm.value.set(...o.warm);
    if (o.over) for (const m of [dome.material, d2.material]) m.uniforms.over.value.set(...o.over);
    d2.frustumCulled = false;
    es.add(d2);
    S.env = pmrem.fromScene(es, 0, 0.1, 10);
    sc.environment = S.env.texture;
    sc.environmentIntensity = o.envI ?? 1;
    sc.add(dome);
    const L = new T.DirectionalLight(new T.Color(...sunCol), sunI);
    L.castShadow = o.shadow !== false;
    const ext = o.shadowSize || 45;
    Object.assign(L.shadow.camera, { left: -ext, right: ext, top: ext, bottom: -ext, near: 1, far: 420 });
    L.shadow.mapSize.set(2048, 2048);
    L.shadow.bias = -0.0004;
    L.shadow.normalBias = 0.04;
    S.sun = L;
    sc.add(L, L.target);
    const fc = o.fog || j.fog;
    sc.fog = new T.FogExp2(0, o.density || 0.0006);
    sc.fog.color.setRGB(...fc, T.LinearSRGBColorSpace);
    S.fogA = [v, o.glow || j.glow || [0.2, 0.15, 0.1], o.falloff || 0, o.base || 0];
    fogChunks(...S.fogA);
    post.u.expo.value = S.expo = o.expo ?? 1;
    return S;
  };
  // a world without a sky: all light was baked in Blender, plus the lamps you add yourself
  c7.indoor = (S, o = {}) => {
    const sc = S.scene;
    sc.background = new T.Color(0);
    sc.fog = new T.FogExp2(0, o.density ?? 0.01);
    sc.fog.color.setRGB(...(o.fog || [0.01, 0.012, 0.014]), T.LinearSRGBColorSpace);
    S.fogA = [new T.Vector3(0, 1, 0), [0, 0, 0], 0, 0];
    fogChunks(...S.fogA);
    S.sunDir = new T.Vector3(0, 1, 0);
    post.u.expo.value = S.expo = o.expo ?? 1;
    S.sat = o.sat ?? 0.92; // colours get too loud in the dark
    return S;
  };
  // reflections of the room itself, seen from one spot
  c7.roomEnv = (S, x, y, z, k = 1) => {
    S.env?.dispose();
    S.env = pmrem.fromScene(S.scene, 0, 0.05, 200, { size: 128, position: new T.Vector3(x, y, z) });
    S.scene.environment = S.env.texture;
    S.scene.environmentIntensity = k;
  };
  c7.packedNormal = (m) => packedNormal(m);
  c7.where = where;
  // haze that gets warmer towards the sun and thinner higher up
  function fogChunks(sun, glow, fall, base) {
    const C = T.ShaderChunk;
    const n = (x) => Number(x).toFixed(5);
    C.fog_pars_vertex = "#ifdef USE_FOG\n varying vec3 vFogW;\n#endif";
    C.fog_vertex = "#ifdef USE_FOG\n vFogW = transpose(mat3(viewMatrix)) * mvPosition.xyz;\n#endif";
    C.fog_pars_fragment = `#ifdef USE_FOG
 uniform vec3 fogColor; varying vec3 vFogW; uniform float fogDensity;
#endif`;
    C.fog_fragment = `#ifdef USE_FOG
 float fD = length(vFogW); vec3 fDir = vFogW / max(fD, 0.001);
 float fK = 1.0;
 ${fall ? `float fA = ${n(fall)}; float fY = cameraPosition.y - ${n(base)}; float fQ = fA * vFogW.y; fK = exp(-fA * max(fY, -60.0)) * (abs(fQ) > 0.001 ? (1.0 - exp(-fQ)) / fQ : 1.0);` : ""}
 float fogFactor = 1.0 - exp(-fogDensity * fD * fK - fogDensity * fogDensity * fD * fD * 0.35 * fK * fK);
 float fS = pow(max(dot(fDir, vec3(${n(sun.x)}, ${n(sun.y)}, ${n(sun.z)})), 0.0), 6.0);
 gl_FragColor.rgb = mix(gl_FragColor.rgb, fogColor + vec3(${glow.map(n).join()}) * fS, clamp(fogFactor, 0.0, 1.0));
#endif`;
    c7.fogKey = "f" + [sun.x, sun.y, sun.z, ...glow, fall, base].map((x) => Number(x).toFixed(3)).join();
  }
  c7.fogKey = "";
  // several worlds in one level (see ch10/toen.js): each has its own scene, sky and things.
  // Everything on S moves in and out with the world, except what belongs to the level itself.
  const VAST = new Set("own t cam track W wk ended shake film praat dicht said cp fase gepakt foto fotos doel wijs veilig flashSpeed klaar im said".split(" "));
  c7.wereld = (S, k, maak) => {
    const W = (S.W ||= {});
    if (S.wk === undefined) S.wk = "begin";
    const uit = (W[S.wk] ||= {});
    for (const f of Object.keys(S)) if (!VAST.has(f)) (uit[f] = S[f]), delete S[f];
    S.wk = k;
    if (W[k]) Object.assign(S, W[k]);
    else {
      W[k] = {};
      Object.assign(S, { scene: new T.Scene(), acts: [], adem: 1, sat: 1.1, tint: [1, 1, 1], expo: 1 });
      maak(S);
    }
    fogChunks(...S.fogA);
    post.u.expo.value = S.expo;
    post.u.sat.value = S.sat;
    post.u.tint.value.set(...S.tint);
    (S.kop || S.me.rig).add(S.cam);
    S.cam.position.set(0, 0, 0);
    S.cam.rotation.set(0, 0, 0);
  };
  // glass: mesh with uv 0..1; holder: what moves with the car; hide: what the mirror should not see
  c7.mirror = (S, glass, holder, o = {}) => {
    const rt = S.track(new T.WebGLRenderTarget(o.w || 384, o.h || 96, { type: T.HalfFloatType }));
    const cam = new T.PerspectiveCamera(o.fov || 17, (o.w || 384) / (o.h || 96), 0.5, o.far || 6000);
    cam.position.set(...(o.at || [0, 1.35, 0.6]));
    cam.rotation.set(o.tilt || 0, Math.PI, 0, "YXZ");
    holder.add(cam);
    glass.material = new T.MeshBasicMaterial({ map: rt.texture, fog: false, toneMapped: false, side: T.DoubleSide });
    glass.material.color.setScalar(o.dim ?? 0.85);
    return (S.mirror = { rt, cam, hide: o.hide || [] });
  };
  c7.follow = (S, p) => {
    // the shadow map moves with the player in whole texels, so shadows do not crawl
    const L = S.sun;
    const ext = L.shadow.camera.right;
    const k = (ext * 2) / 2048;
    const up = Math.abs(S.sunDir.y) > 0.99 ? new T.Vector3(1, 0, 0) : new T.Vector3(0, 1, 0);
    const r = new T.Vector3().crossVectors(up, S.sunDir).normalize();
    const u = new T.Vector3().crossVectors(S.sunDir, r);
    const a = Math.round(p.dot(r) / k) * k;
    const b = Math.round(p.dot(u) / k) * k;
    const d = p.dot(S.sunDir);
    L.target.position.copy(r).multiplyScalar(a).addScaledVector(u, b).addScaledVector(S.sunDir, d);
    L.position.copy(L.target.position).addScaledVector(S.sunDir, 200);
    L.target.updateMatrixWorld();
  };

  // ------------------------------------------------------------------ particles: smoke, spray, snow, rain, mud
  c7.Particles = class {
    // o: { max, img: sprite sheet texture, grid: n (n x n cells), add: bool, lit: 0..1, stretch }
    constructor(S, o) {
      this.o = o;
      this.n = o.max;
      this.p = Array.from({ length: o.max }, () => ({ life: 0 }));
      this.i = 0;
      const g = new T.InstancedBufferGeometry();
      g.index = new T.BufferAttribute(new Uint16Array([0, 1, 2, 0, 2, 3]), 1);
      g.setAttribute("position", new T.BufferAttribute(new Float32Array([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0]), 3));
      const mk = (n) => {
        const a = new T.InstancedBufferAttribute(new Float32Array(o.max * n), n);
        a.setUsage(T.DynamicDrawUsage);
        return a;
      };
      this.a = mk(4); // xyz size
      this.b = mk(4); // rgb alpha
      this.c = mk(4); // vel xyz * stretch, rotation+cell
      g.setAttribute("iA", this.a);
      g.setAttribute("iB", this.b);
      g.setAttribute("iC", this.c);
      const m = new T.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        side: T.DoubleSide,
        blending: o.add ? T.AdditiveBlending : T.NormalBlending,
        uniforms: { t: { value: o.img }, fc: { value: new T.Color() }, fd: { value: 0 }, near: { value: o.near ?? 0.4 } },
        vertexShader: `attribute vec4 iA, iB, iC; varying vec2 vU; varying vec4 vC; varying float vD; uniform float near;
          void main(){ vec4 mv = viewMatrix * vec4(iA.xyz, 1.0); float rc = iC.w; float cell = floor(rc / 10.0); float rot = rc - cell * 10.0; vec2 q = position.xy;
            vec3 vv = mat3(viewMatrix) * iC.xyz; float vl = length(vv.xy);
            if (vl > 0.0001) { vec2 d = vv.xy / vl; mv.xy += (vec2(-d.y, d.x) * q.x) * iA.w + d * q.y * (iA.w + vl); }
            else { float s = sin(rot), c = cos(rot); mv.xy += mat2(c, s, -s, c) * q * iA.w; }
            vU = (vec2(mod(cell, ${o.grid || 1}.0), floor(cell / ${o.grid || 1}.0)) + 0.5 + position.xy * 0.49) / ${o.grid || 1}.0;
            vC = iB; vD = -mv.z; vC.a *= smoothstep(near * 0.4, near, vD) * step(0.0001, iA.w); gl_Position = projectionMatrix * mv; }`,
        fragmentShader: `uniform sampler2D t; uniform vec3 fc; uniform float fd; varying vec2 vU; varying vec4 vC; varying float vD;
          void main(){ vec4 x = texture2D(t, vU); float a = x.a * vC.a; if (a < 0.004) discard; vec3 c = pow(x.rgb, vec3(2.2)) * vC.rgb; float f = 1.0 - exp(-fd * vD); c = ${o.add ? "c * (1.0 - f)" : "mix(c, fc, f)"}; gl_FragColor = vec4(c, a); }`,
      });
      this.mesh = new T.Mesh(g, m);
      this.mesh.frustumCulled = false;
      this.mesh.renderOrder = o.order ?? 5;
      this.S = S;
      S.scene.add(this.mesh);
    }
    // q: { x,y,z, vx,vy,vz, life, size, grow, col:[r,g,b], a, grav, drag, rot, spin, cell }
    add(q) {
      const p = this.p[this.i];
      this.i = (this.i + 1) % this.n;
      Object.assign(p, { vx: 0, vy: 0, vz: 0, grow: 0, a: 1, grav: 0, drag: 0, rot: Math.random() * 6.28, spin: 0, cell: 0, col: [1, 1, 1], fadeIn: 0.1, st: 0 }, q);
      p.max = p.life;
      return p;
    }
    update(dt) {
      const { a, b, c } = this;
      let k = 0;
      for (const p of this.p) {
        if (p.life <= 0) continue;
        p.life -= dt;
        if (p.life <= 0) continue;
        const dr = Math.exp(-p.drag * dt);
        p.vx *= dr;
        p.vz *= dr;
        p.vy = p.vy * dr - p.grav * dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.z += p.vz * dt;
        p.size += p.grow * dt;
        p.rot += p.spin * dt;
        if (p.floor !== undefined && p.y < p.floor) p.life = 0;
        const f = p.life / p.max;
        const al = p.a * Math.min(1, (1 - f) / p.fadeIn) * Math.min(1, f * 2.5);
        a.setXYZW(k, p.x, p.y, p.z, p.size);
        b.setXYZW(k, p.col[0], p.col[1], p.col[2], al);
        const s = p.st;
        c.setXYZW(k, p.vx * s, p.vy * s, p.vz * s, (((p.rot % 6.283) + 6.283) % 6.283) + p.cell * 10);
        k++;
      }
      this.mesh.geometry.instanceCount = k;
      this.mesh.visible = k > 0;
      a.needsUpdate = b.needsUpdate = c.needsUpdate = true;
      const f = this.S.scene.fog;
      if (f) {
        this.mesh.material.uniforms.fc.value.copy(f.color);
        this.mesh.material.uniforms.fd.value = f.density;
      }
    }
    clear() {
      for (const p of this.p) p.life = 0;
    }
  };

  // rain or snow in a box around the camera, moving on the graphics card
  // o.clip = [x0, z0, x1, z1, y]: a roof under which it stays dry
  c7.weather = (S, o) => {
    const n = o.n;
    const n4 = (x) => Number(x).toFixed(4);
    const g = new T.InstancedBufferGeometry();
    g.index = new T.BufferAttribute(new Uint16Array([0, 1, 2, 0, 2, 3]), 1);
    g.setAttribute("position", new T.BufferAttribute(new Float32Array([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0]), 3));
    const r = new Float32Array(n * 4);
    for (let i = 0; i < r.length; i++) r[i] = Math.random();
    g.setAttribute("iR", new T.InstancedBufferAttribute(r, 4));
    const U = { uT: { value: 0 }, box: { value: o.box || 30 }, off: { value: new T.Vector3() }, vel: { value: new T.Vector3() }, streak: { value: new T.Vector3() }, amt: { value: 1 }, col: { value: new T.Vector3(...(o.col || [1, 1, 1])) }, a: { value: o.a ?? 0.5 }, sz: { value: o.size || 0.02 } };
    const m = new T.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      side: T.DoubleSide,
      uniforms: U,
      vertexShader: `attribute vec4 iR; uniform float box, sz, amt; uniform vec3 off, streak; varying vec2 v; varying float al;
        void main(){ vec3 p = mod(iR.xyz * box - off, box) - box * 0.5; ${o.snow ? "p.x += sin(off.y * 0.35 + iR.w * 40.0) * 0.5; p.z += cos(off.y * 0.3 + iR.w * 30.0) * 0.5;" : ""}
          float d = length(p); vec3 wq = cameraPosition + p; float dry = ${o.clip ? `step(${n4(o.clip[0])}, wq.x) * step(wq.x, ${n4(o.clip[2])}) * step(${n4(o.clip[1])}, wq.z) * step(wq.z, ${n4(o.clip[3])}) * step(wq.y, ${n4(o.clip[4])})` : "0.0"}; vec4 mv = viewMatrix * vec4(wq, 1.0); vec3 s = mat3(viewMatrix) * streak; float l = length(s.xy); vec2 dir = l > 0.001 ? s.xy / l : vec2(0.0, 1.0);
          float z = sz * (0.6 + 0.8 * iR.w); mv.xy += vec2(-dir.y, dir.x) * position.x * z + dir * position.y * (z + l * 0.5); mv.z += position.y * s.z * 0.5;
          v = position.xy; al = (1.0 - dry) * step(iR.w * 0.999, amt) * (1.0 - smoothstep(box * 0.32, box * 0.5, d)) * smoothstep(0.25, 0.9, d); gl_Position = projectionMatrix * mv; }`,
      fragmentShader: `uniform vec3 col; uniform float a; varying vec2 v; varying float al; void main(){ float k = ${o.snow ? "(1.0 - smoothstep(0.25, 1.0, length(v)))" : "max(0.0, 1.0 - v.x * v.x) * max(0.0, 1.0 - v.y * v.y)"}; gl_FragColor = vec4(col, clamp(k * a * al, 0.0, 1.0)); }`,
    });
    const mesh = new T.Mesh(g, m);
    g.instanceCount = n;
    mesh.frustumCulled = false;
    mesh.renderOrder = 9;
    S.scene.add(mesh);
    // vel: movement of the drops through the world, cam: speed of the camera
    return {
      mesh,
      U,
      update(dt, vel, cam) {
        U.off.value.x += (cam.x - vel.x) * dt;
        U.off.value.y += (cam.y - vel.y) * dt;
        U.off.value.z += (cam.z - vel.z) * dt;
        const k = o.streak ?? 0.03;
        U.streak.value.set((vel.x - cam.x) * k, (vel.y - cam.y) * k, (vel.z - cam.z) * k);
      },
    };
  };

  // ------------------------------------------------------------------ paths (roads, rivers) exported from Blender
  c7.Path = class {
    // d: { step, p: [x,y,z,...] , w: [...], b: [...] } in game axes
    constructor(d) {
      this.h = d.step;
      this.n = d.p.length / 3;
      this.p = d.p;
      this.w = d.w;
      this.len = (this.n - 1) * d.step;
      const n = this.n;
      this.tx = new Float32Array(n);
      this.ty = new Float32Array(n);
      this.tz = new Float32Array(n);
      this.k = new Float32Array(n);
      for (let i = 0; i < n; i++) {
        const a = Math.max(0, i - 1);
        const b = Math.min(n - 1, i + 1);
        const x = d.p[b * 3] - d.p[a * 3];
        const y = d.p[b * 3 + 1] - d.p[a * 3 + 1];
        const z = d.p[b * 3 + 2] - d.p[a * 3 + 2];
        const l = Math.hypot(x, y, z) || 1;
        this.tx[i] = x / l;
        this.ty[i] = y / l;
        this.tz[i] = z / l;
      }
      for (let i = 1; i < n - 1; i++) {
        const a = Math.atan2(this.tx[i - 1], this.tz[i - 1]);
        let e = Math.atan2(this.tx[i + 1], this.tz[i + 1]) - a;
        e = Math.atan2(Math.sin(e), Math.cos(e));
        this.k[i] = -e / (2 * d.step); // > 0 bends right
      }
      this.k[0] = this.k[1];
      this.k[n - 1] = this.k[n - 2];
    }
    lerp(a, s) {
      const f = G.clamp ? Math.max(0, Math.min(this.n - 1.001, s / this.h)) : Math.max(0, Math.min(this.n - 1.001, s / this.h));
      const i = Math.floor(f);
      return a[i] + (a[i + 1] - a[i]) * (f - i);
    }
    curv(s) {
      return this.lerp(this.k, s);
    }
    width(s) {
      return this.w ? this.lerp(this.w, s) : 0;
    }
    // position at distance s along and d to the right; also heading (yaw) and slope
    at(s, d = 0, out = {}) {
      const f = Math.max(0, Math.min(this.n - 1.001, s / this.h));
      const i = Math.floor(f);
      const t = f - i;
      const P = this.p;
      const tx = this.tx[i] + (this.tx[i + 1] - this.tx[i]) * t;
      const ty = this.ty[i] + (this.ty[i + 1] - this.ty[i]) * t;
      const tz = this.tz[i] + (this.tz[i + 1] - this.tz[i]) * t;
      const l = Math.hypot(tx, tz) || 1;
      const over = s > this.len ? s - this.len : s < 0 ? s : 0;
      out.x = P[i * 3] + (P[i * 3 + 3] - P[i * 3]) * t - (tz / l) * d + tx * over;
      out.y = P[i * 3 + 1] + (P[i * 3 + 4] - P[i * 3 + 1]) * t + ty * over;
      out.z = P[i * 3 + 2] + (P[i * 3 + 5] - P[i * 3 + 2]) * t + (tx / l) * d + tz * over;
      out.tx = tx;
      out.ty = ty;
      out.tz = tz;
      out.yaw = Math.atan2(-tx, -tz); // rotation.y for something facing along the path (-z forward)
      out.pitch = Math.asin(Math.max(-1, Math.min(1, ty)));
      return out;
    }
  };

  // height map exported from Blender: bilinear lookup in game axes
  c7.Height = class {
    constructor(d) {
      Object.assign(this, d); // x0, z0, step, nx, nz, lo, hi, data (base64 uint16)
      const b = bytes(d.data);
      this.a = new Uint16Array(b.buffer, 0, b.length / 2);
      this.s = (d.hi - d.lo) / 65535;
    }
    at(x, z) {
      const fx = Math.max(0, Math.min(this.nx - 1.001, (x - this.x0) / this.step));
      const fz = Math.max(0, Math.min(this.nz - 1.001, (z - this.z0) / this.step));
      const i = Math.floor(fx);
      const j = Math.floor(fz);
      const u = fx - i;
      const v = fz - j;
      const a = this.a;
      const n = this.nx;
      const q = j * n + i;
      return this.lo + this.s * ((a[q] * (1 - u) + a[q + 1] * u) * (1 - v) + (a[q + n] * (1 - u) + a[q + n + 1] * u) * v);
    }
    normal(x, z, e = this.step) {
      const n = new T.Vector3(this.at(x - e, z) - this.at(x + e, z), 2 * e, this.at(x, z - e) - this.at(x, z + e));
      return n.normalize();
    }
  };

  // ------------------------------------------------------------------ head-up display (on the 2D canvas)
  const H = (c7.hud = {
    msgs: [],
    say(text, sub = "", ms = 2600, col = "#fff") {
      H.msgs = [{ text, sub, t: ms, ms, col }];
    },
    panel(ctx, x, y, w, h, a = 0.55) {
      ctx.fillStyle = `rgba(10,12,16,${a})`;
      ctx.beginPath();
      ctx.roundRect(x, y, w, h, 6);
      ctx.fill();
    },
    bar(ctx, x, y, w, label, v, col, warn) {
      H.panel(ctx, x - 8, y - 15, w + 16, 30);
      ctx.fillStyle = "rgba(255,255,255,0.75)";
      ctx.font = "600 9px 'Segoe UI', Roboto, sans-serif";
      ctx.textAlign = "left";
      ctx.fillText(label, x, y - 4);
      ctx.fillStyle = "rgba(255,255,255,0.16)";
      ctx.fillRect(x, y + 2, w, 6);
      ctx.fillStyle = warn && Math.sin(performance.now() / 90) > 0 ? "#ff5a48" : col;
      ctx.fillRect(x, y + 2, w * Math.max(0, Math.min(1, v)), 6);
    },
    text(ctx, s, x, y, size = 14, col = "#fff", align = "center", weight = 700) {
      ctx.font = `${weight} ${size}px 'Segoe UI', Roboto, sans-serif`;
      ctx.textAlign = align;
      ctx.lineJoin = "round";
      ctx.strokeStyle = "rgba(0,0,0,0.55)";
      ctx.lineWidth = Math.max(2, size * 0.16);
      ctx.strokeText(s, x, y);
      ctx.fillStyle = col;
      ctx.fillText(s, x, y);
    },
    hint(ctx, s) {
      ctx.font = "600 12px 'Segoe UI', Roboto, sans-serif";
      const w = ctx.measureText(s).width;
      H.panel(ctx, G.W / 2 - w / 2 - 14, G.H - 34, w + 28, 22, 0.5);
      ctx.fillStyle = "#e8e4dc";
      ctx.textAlign = "center";
      ctx.fillText(s, G.W / 2, G.H - 19);
    },
    drawMsgs(ctx, dt) {
      for (const m of H.msgs) {
        m.t -= dt;
        const k = Math.min(1, m.t / 350, (m.ms - m.t) / 160);
        if (k <= 0) continue;
        ctx.save();
        ctx.globalAlpha = k;
        H.text(ctx, m.text, G.W / 2, 122, 28, m.col, "center", 800);
        if (m.sub) H.text(ctx, m.sub, G.W / 2, 145, 14, "#e8e4dc", "center", 600);
        ctx.restore();
      }
      H.msgs = H.msgs.filter((m) => m.t > 0);
    },
  });

  // ------------------------------------------------------------------ a level
  // d: { title, intro, needs: {tex:[], packs:[], sky}, build(S), begin(S), update(dt,S,t), draw(ctx,S,t), status(S), idle(t,S), fov, ... }
  let current = null; // the level whose world is on the graphics card
  let wanted = null; // the level that is on the screen now
  // gives back what a piece of world holds on the graphics card; anything used again is simply sent again
  function scrub(root) {
    root?.traverse((o) => {
      if (o.isInstancedMesh) o.dispose();
      if (o.isSkinnedMesh) o.skeleton?.dispose();
      if (o.isLight) o.shadow?.dispose?.();
      if (o.material)
        for (const m of [].concat(o.material)) {
          for (const k in m) if (m[k]?.isTexture && !m[k].isRenderTargetTexture) m[k].dispose();
          m.dispose();
        }
    });
  }
  function free(S) {
    if (!S) return;
    scrub(S.scene);
    for (const w of Object.values(S.W || {})) w.scene && w.scene !== S.scene && (scrub(w.scene), w.env !== S.env && w.env?.dispose());
    S.own.forEach((x) => (typeof x === "function" ? x() : x.dispose()));
    S.env?.dispose();
    S.sun?.shadow.dispose?.();
  }
  c7.isShown = () => glc && !glc.classList.contains("hidden");
  // called every frame by the main loop: shows or hides the 3D picture
  c7.stage = (on) => {
    if (glc) glc.classList.toggle("hidden", !on);
    if (!on) wanted = null;
    if (!on && current) {
      free(current.S);
      current.S = null;
      current = null;
      tidy({});
    }
  };
  // throws away what the next level does not use, to keep the memory of the graphics card free
  function tidy(need) {
    const keep = new Set(["common", ...(need.packs || []), "sky_" + need.sky, ...(need.skies || []).map((n) => "sky_" + n)]);
    for (const k of Object.keys(models)) if (!keep.has(k)) drop(k);
    for (const k of Object.keys(textures))
      if (!(need.tex || []).includes(k)) {
        Object.values(textures[k]).forEach((t) => t.dispose());
        delete textures[k];
      }
    seen.clear();
  }
  // the browser fetches the files of the next level while you play this one
  function ahead(def) {
    if (!def || location.protocol === "file:") return;
    const n = def.needs || {};
    for (const f of [...(n.tex || []).map((x) => "tex_" + x), ...(n.packs || []), "sky_" + n.sky, ...(n.skies || []).map((x) => "sky_" + x)]) {
      if (models[f] || textures[f.slice(4)]) continue;
      const l = document.createElement("link");
      l.rel = "prefetch";
      l.as = "script";
      l.href = where(f) + VER;
      document.head.appendChild(l);
    }
  }
  function drop(k) {
    const m = models[k];
    m.scene?.traverse((o) => o.geometry?.dispose());
    scrub(m.scene);
    Object.values(m.img).forEach((t) => t.dispose());
    delete models[k];
  }

  c7.level = (d) => {
    const need = d.needs || {};
    const L = { title: d.title, intro: d.intro, is3d: true, S: null, def: d };
    let state = "idle"; // idle | loading | ready | error
    let done = 0;
    let total = 1;
    let error = "";
    let begun = false;
    let api = null;
    let over = 0; // time since it ended
    async function load() {
      state = "loading";
      try {
        const probe = document.createElement("canvas").getContext("webgl2");
        if (!probe) throw new Error("Je browser ondersteunt geen WebGL 2 (3D). Zet hardwareversnelling aan of probeer Chrome, Edge of Firefox.");
        probe.getExtension("WEBGL_lose_context")?.loseContext();
        const tx = need.tex || [];
        const pk = need.packs || [];
        total = tx.length + pk.length + (need.sky ? 1 : 0) + (need.skies || []).length + 3;
        done = 0;
        await script("vendor/three3d.min.js");
        done++;
        initGL();
        const run = (p) => p.then(() => done++);
        await Promise.all([...tx.map((n) => run(loadTexture(n))), run(loadModels("common")), ...pk.map((n) => run(loadModels(n))), ...(need.sky ? [run(loadSky(need.sky))] : []), ...(need.skies || []).map((n) => run(loadSky(n)))]);
        // let the loading bar appear before the heavy work starts
        await new Promise((r) => setTimeout(r, 30));
        if (wanted !== L) return void (state = "idle"); // skipped in the meantime
        if (current && current !== L) {
          free(current.S);
          current.S = null;
        }
        current = L;
        tidy(need);
        make();
        done = total;
        state = "ready";
        ahead(c7.straks ? c7.straks() : d.next && G[d.next]?.def);
      } catch (e) {
        console.error(e);
        error = e.message;
        state = "error";
      }
    }
    function clean() {
      const u = post.u;
      Object.entries({ sat: L.S?.sat ?? 1.12, contrast: 1.08, vig: 0.35, rush: 0, water: 0, drops: 0, tunnel: 0, dizzy: 0, waas: 0, fade: 0, bloom: 0.12, expo: L.S?.expo ?? 1 }).forEach(([k, v]) => (u[k].value = v));
      u.tint.value.set(...(L.S?.tint || [1, 1, 1]));
      u.flash.value.w = 0;
      c7.U.wet.value = 0;
    }
    function make() {
      free(L.S);
      const S = (L.S = { scene: new T.Scene(), own: [], t: 0 });
      c7.S = S;
      S.cam = new T.PerspectiveCamera(d.fov || 72, 16 / 9, d.near || 0.06, d.far || 9000);
      S.scene.add(S.cam);
      S.track = (x) => (S.own.push(x), x);
      clean();
      d.build(S);
      if (S.sat) post.u.sat.value = S.sat;
      if (S.tint) post.u.tint.value.set(...S.tint);
      S.shake = 0;
    }
    function show(ctx, t, dt) {
      const S = L.S;
      ctx.clearRect(-20, -20, G.W + 40, G.H + 40);
      const cam = S.cam;
      if (S.sun) c7.follow(S, cam.getWorldPosition(new T.Vector3()));
      const old = cam.quaternion.clone();
      if (S.shake > 0.0005) {
        cam.rotateX((Math.random() - 0.5) * S.shake * 0.05);
        cam.rotateY((Math.random() - 0.5) * S.shake * 0.05);
        cam.rotateZ((Math.random() - 0.5) * S.shake * 0.05);
      }
      draw(S.scene, cam);
      if (S.foto) S.foto(glc), (S.foto = null);
      cam.quaternion.copy(old);
    }
    function loading(ctx, t, low) {
      const y = G.H / 2;
      ctx.fillStyle = "#0a0b0d";
      ctx.fillRect(0, 0, G.W, G.H);
      if (state === "error") {
        H.text(ctx, "3D werkt hier niet", G.W / 2, G.H / 2 - 20, 22, "#ff8a7a");
        H.text(ctx, error, G.W / 2, G.H / 2 + 10, 12, "#ddd", "center", 500);
        return;
      }
      if (low) {
        // under a menu: small in the corner, so it never runs through the buttons
        H.text(ctx, "3D-wereld laden…", 18, G.H - 18, 12, "#e8e4dc", "left");
        ctx.fillStyle = "#c9a46a";
        ctx.fillRect(0, G.H - 5, (G.W * done) / total, 5);
        return;
      }
      H.text(ctx, "3D-wereld laden…", G.W / 2, y - 6, 20, "#e8e4dc");
      ctx.fillStyle = "rgba(255,255,255,0.15)";
      ctx.fillRect(G.W / 2 - 130, y + 6, 260, 6);
      ctx.fillStyle = "#c9a46a";
      ctx.fillRect(G.W / 2 - 130, y + 6, (260 * done) / total, 6);
    }
    let last = 0;
    const wake = () => {
      wanted = L;
      if (state === "idle" || (state === "ready" && !L.S)) load();
    };
    L.drawBackground = (ctx, t) => {
      wake();
      if (state !== "ready" || !L.S) return loading(ctx, t, true);
      const dt = Math.min(0.05, Math.max(0, t - last));
      last = t;
      c7.U.time.value = t;
      if (begun) {
        again();
        begun = false;
      }
      L.S.t += dt;
      d.idle?.(L.S.t, L.S, dt);
      show(ctx, t, dt);
    };
    L.start = (a) => {
      api = a;
      over = 0;
      H.msgs = [];
      if (state === "error") state = "idle";
      wake();
      L.pending = true;
    };
    // levels that can put everything back themselves do not have to be built again
    const again = () => {
      if (!d.reset) return make();
      clean();
      L.S.shake = 0;
      L.S.ended = null;
      d.reset(L.S);
    };
    const begin = () => {
      if (begun) again();
      begun = true;
      L.pending = false;
      L.S.ended = null;
      L.S.t = 0;
      d.begin?.(L.S);
      // the world is ready: the clock starts now
      G.c7.S = L.S;
    };
    L.update = (ms, t) => {
      if (state !== "ready" || !L.S) return;
      if (L.pending) begin();
      const S = L.S;
      const dt = ms / 1000;
      S.t += dt;
      c7.U.time.value = t;
      adaptQuality(ms);
      S.shake *= Math.exp(-dt * 6);
      const f = post.u.flash.value;
      f.w = Math.max(0, f.w - dt * (S.flashSpeed || 3));
      if (S.ended) {
        // let the last moment play out before the menu appears
        over += dt;
        d.after?.(dt, S, over);
        if (over > S.ended.wait) {
          const e = S.ended;
          S.ended = { ...e, wait: 1e9 };
          if (e.win) api.complete();
          else api.fail(e.msg);
        }
        return;
      }
      d.update(dt, S, t);
    };
    // give the mouse back, so that the buttons on the screen can be clicked
    const unlock = () => document.pointerLockElement && document.exitPointerLock?.();
    L.win = (wait = 1.6) => {
      unlock();
      if (!L.S.ended) L.S.ended = { win: true, wait };
      over = 0;
    };
    L.lose = (msg, wait = 1.4) => {
      unlock();
      if (!L.S.ended) L.S.ended = { win: false, msg, wait };
      over = 0;
    };
    let lastR = 0;
    L.render = (ctx, t) => {
      if (state !== "ready" || !L.S) {
        wake();
        return loading(ctx, t);
      }
      const dt = Math.min(50, Math.max(0, (t - lastR) * 1000));
      lastR = t;
      show(ctx, t, dt);
      ctx.save();
      d.draw?.(ctx, L.S, t);
      ctx.restore();
      H.drawMsgs(ctx, dt);
    };
    L.hud = () => (state === "ready" && L.S && !L.pending ? d.status?.(L.S) || "" : "");
    L.stop = () => {
      d.stop?.(L.S);
    };
    const pass = (name, k) => {
      if (d[k])
        L[name] = (...a) => {
          if (state === "ready" && L.S && !L.pending && !L.S.ended) return d[k](L.S, ...a);
        };
    };
    pass("onAction", "action");
    pass("onDirection", "dir");
    pass("onGadget", "gadget");
    pass("onKey", "key");
    pass("onPointer", "pointer");
    if (!d.pointer && d.action) L.onPointer = () => L.onAction?.();
    pass("onPointerMove", "move");
    return L;
  };
  c7.flash = (r, g, b, a) => post.u.flash.value.set(r, g, b, a);
  // smooth approach that does not depend on the frame rate
  c7.ease = (a, b, k, dt) => a + (b - a) * (1 - Math.exp(-k * dt));
  c7.clamp = (x, a, b) => Math.max(a, Math.min(b, x));
  c7.lerp = (a, b, t) => a + (b - a) * t;
  c7.smooth = (a, b, x) => {
    const t = c7.clamp((x - a) / (b - a), 0, 1);
    return t * t * (3 - 2 * t);
  };
  c7.rng = (seed) => {
    let a = seed >>> 0;
    return () => {
      a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  };
})();
