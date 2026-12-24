// Chapter 7, level 7 (57 years): diving with sharks. First from the cage, then free to the wreck.
(() => {
  const c7 = G.c7;
  const PHOTOS = 3;
  const AIR = 175; // seconds of air outside the cage
  const CAGE_Y = -13.6;

  G.c7level7 = c7.level({
    title: "Level 7: Duiken met haaien (57 jaar)",
    intro: `Je vrouw wilde naar het strand. Prima, zei jij, en je boekte een <b>haaienkooi</b>.<br>
      In de kooi: <b>← → ↑ ↓</b> rondkijken, <b>spatie</b> = foto als er een haai in beeld zwemt.<br>
      Daarna vrij duiken: <b>← →</b> draaien, <b>↑</b> zwemmen. Komt er een haai op je af? <b>Kijk hem aan</b> of flits hem, dan draait hij weg. Let op je lucht!`,
    next: "c7level8",
    needs: { tex: ["sand", "reef", "water", "fabric"], packs: ["level7"], sky: "hoog" },
    fov: 72,
    near: 0.05,
    far: 260,

    build(S) {
      const T = c7.T;
      c7.light(S, { sky: "hoog", density: 0.030, fog: [0.012, 0.115, 0.175], over: [0.020, 0.125, 0.185, 1], sun: [0.25, 0.94, 0.2], sunCol: [0.62, 0.92, 1.0], sunI: 2.1, envI: 1.0, expo: 1.35, shadowSize: 22, disc: 0, glow: [0, 0, 0] });
      const J = c7.pack("level7").json;
      const mat = c7.terrainMat({
        layers: [{ tex: "sand", uv: 0.3, far: 0.3, tint: [0.92, 0.95, 0.9] }, { tex: "reef", uv: 0.32, far: 0.3, side: true }, { tex: "water", uv: 0.1 }],
        bump: 1.2,
        sv: false,
        extra: "vec2 cu = vWp.xz * 0.15; float c1 = texture2D(tc2, cu + vec2(uT * 0.013, uT * 0.009)).r; float c2 = texture2D(tc2, cu * 1.31 + vec2(-uT * 0.011, uT * 0.012)).r; float cq = min(c1, c2); gA *= 0.85 + cq * cq * 5.5 * clamp(vWn.y, 0.0, 1.0) * exp(vWp.y * 0.05);",
      });
      S.land = c7.terrain(S, J.h, { mat, block: 40, shadow: true });
      const o = (k = 1, l = 60) => ({ pack: "level7", cell: 22, lod: l, max: l, k });
      c7.dressLand(S, J.items, { kor_tak1: o(), kor_tak2: o(), kor_tafel1: o(), kor_tafel2: o(), kor_brein: o(), spons1: o(), spons2: o(), waaier: o(), zeegras: { ...o(1, 34), cast: false } });
      const add = (n, x, y, z, ry = 0) => {
        const m = c7.model("level7", n);
        m.position.set(x, y, z);
        m.rotation.y = ry;
        m.traverse((q) => q.isMesh && (q.castShadow = q.receiveShadow = true));
        S.scene.add(m);
        return m;
      };
      const [wx, wz] = J.wreck;
      S.wreck = { x: wx, z: wz };
      const gy = S.land.H.at(wx, wz);
      add("wrak", wx, gy - 0.35, wz, 0.7);
      S.ringAt = new T.Vector3(wx + 0.3, S.land.H.at(wx + 0.3, wz + 0.4) + 0.42, wz + 0.4);
      S.ringM = add("ring", S.ringAt.x, S.ringAt.y, S.ringAt.z);
      S.ringM.rotation.x = 0.6;
      S.cage = add("kooi", 0, CAGE_Y, 0);
      S.boat = add("boot", 0, 0, 0, 0.4);

      // surface seen from below: bright window straight above, dark mirror further away
      const sg = new T.CircleGeometry(130, 64);
      sg.rotateX(Math.PI / 2);
      S.surf = new T.Mesh(
        S.track(sg),
        new T.ShaderMaterial({
          transparent: true,
          depthWrite: false,
          side: T.DoubleSide,
          uniforms: { t: { value: c7.tex("water").n }, uT: c7.U.time },
          vertexShader: "varying vec3 w; void main(){ vec4 q = modelMatrix * vec4(position, 1.0); w = q.xyz; gl_Position = projectionMatrix * viewMatrix * q; }",
          fragmentShader: `uniform sampler2D t; uniform float uT; varying vec3 w;
            void main(){ vec2 u = w.xz * 0.05; vec2 n = texture2D(t, u + uT * 0.012).rg + texture2D(t, u * 2.3 - uT * 0.017).rg - 1.0; vec3 v = normalize(w - cameraPosition); float d = length(w - cameraPosition);
              float a = v.y + dot(n, vec2(0.9, 0.7)) * 0.42; float win = smoothstep(0.50, 0.78, a); float gl = pow(clamp(n.x * n.y * 5.0 + 0.35, 0.0, 1.0), 3.0);
              vec3 c = mix(vec3(0.020, 0.16, 0.23), vec3(0.75, 1.25, 1.35), win) + gl * vec3(0.5, 0.8, 0.85) * (0.3 + win); gl_FragColor = vec4(c, exp(-d * 0.026) * 0.96); }`,
        }),
      );
      S.scene.add(S.surf);
      // rays of sunlight
      const rg = new T.InstancedBufferGeometry();
      rg.index = new T.BufferAttribute(new Uint16Array([0, 1, 2, 0, 2, 3]), 1);
      rg.setAttribute("position", new T.BufferAttribute(new Float32Array([-1, 0, 0, 1, 0, 0, 1, 1, 0, -1, 1, 0]), 3));
      const R = (S.R = c7.rng(7));
      const ra = new Float32Array(26 * 4);
      for (let i = 0; i < ra.length; i++) ra[i] = R();
      rg.setAttribute("iR", new T.InstancedBufferAttribute(ra, 4));
      const rays = new T.Mesh(
        S.track(rg),
        new T.ShaderMaterial({
          transparent: true,
          depthWrite: false,
          side: T.DoubleSide,
          blending: T.AdditiveBlending,
          uniforms: { uT: c7.U.time },
          vertexShader: `attribute vec4 iR; varying vec2 v; varying float a; uniform float uT;
            void main(){ vec3 b = vec3(mod(iR.x * 60.0 - cameraPosition.x, 60.0) - 30.0 + cameraPosition.x, 0.0, mod(iR.y * 60.0 - cameraPosition.z, 60.0) - 30.0 + cameraPosition.z);
              vec3 top = b + vec3(5.0, 0.0, 4.0); vec3 bot = b - vec3(1.5, 19.0, 1.2); vec3 p = mix(bot, top, position.y); vec3 s = normalize(cross(top - bot, p - cameraPosition)); p += s * position.x * (0.4 + iR.z * 1.5) * mix(1.7, 0.7, position.y);
              v = position.xy; float d = length(b.xz - cameraPosition.xz); a = (0.5 + 0.5 * sin(uT * (0.3 + iR.w * 0.5) + iR.z * 20.0)) * (1.0 - smoothstep(18.0, 30.0, d)) * smoothstep(2.0, 7.0, d); gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.0); }`,
          fragmentShader: "varying vec2 v; varying float a; void main(){ float k = (1.0 - v.x * v.x); gl_FragColor = vec4(vec3(0.16, 0.42, 0.48) * k * k * a * v.y * 0.22, 1.0); }",
        }),
      );
      rays.frustumCulled = false;
      rg.instanceCount = 26;
      S.scene.add(rays);
      S.dust = c7.weather(S, { n: 1500, box: 16, snow: true, size: 0.006, a: 0.35, col: [0.5, 0.8, 0.85], streak: 0 });
      S.bub = new c7.Particles(S, { max: 420, img: c7.pack("common").img.sprites, grid: 4, near: 0.25 });

      // sharks
      const shark = (n, len) => {
        const g = new T.Group();
        const m = c7.model("level7", n);
        m.traverse((q) => q.isMesh && (q.castShadow = q.receiveShadow = true));
        c7.swim(m, { amp: len * 0.085, len });
        g.add(m);
        S.scene.add(g);
        return { g, m, ph: m.userData.ph, p: new T.Vector3(), yaw: 0, pit: 0, rol: 0, v: 2, len };
      };
      S.big = [shark("haai_wit", 4.6), shark("haai_wit", 4.6)];
      S.big[1].g.scale.setScalar(0.88);
      S.reef = [shark("haai_rif", 2.5), shark("haai_rif", 2.5), shark("haai_rif", 2.5)];
      // other animals
      const beast = (n, o_, r, y, sp, cx, cz) => {
        const g = new T.Group();
        const m = c7.model("level7", n);
        c7.swim(m, o_);
        g.add(m);
        S.scene.add(g);
        return { g, ph: m.userData.ph, r, y, sp, cx, cz, a: R() * 6 };
      };
      S.pets = [beast("schildpad", { flap: 0.32, len: 1 }, 9, -13.2, 0.10, wx * 0.45, wz * 0.45), beast("manta", { flap: 0.24, len: 1 }, 26, -9.5, 0.075, wx * 0.6, wz * 0.6), beast("schildpad", { flap: 0.32, len: 1 }, 7, -13.8, -0.12, wx, wz)];
      // schools of fish
      S.fish = [["vis_geel", 46, 0.52, 0.45], ["vis_blauw", 60, 0.32, 0.22], ["vis_zilver", 90, 0.7, 0.55], ["vis_geel", 34, 0.86, 1.02]].map(([n, k, f, ff], i) => {
        const mats = Array.from({ length: k }, () => new T.Matrix4());
        const g = c7.instances(c7.model("level7", n), mats, { cast: false });
        const ph = { value: 0 };
        g.children.forEach((q) => {
          const w = new T.Group();
          w.add(q.clone());
          q.frustumCulled = false;
        });
        const p2 = c7.swim(g, { amp: 0.05, len: 0.3 });
        S.scene.add(g);
        return { g, ph: p2 || ph, c: { x: wx * f + (i % 2 ? 6 : -6), z: wz * ff, y: -13.4 + i * 0.5 }, f: Array.from({ length: k }, () => ({ a: R() * 6.28, r: 1.2 + Math.sqrt(R()) * (i === 2 ? 5 : 3.4), y: (R() - 0.5) * 2.2, s: 0.75 + R() * 0.5, w: 0.8 + R() * 0.4 })), dir: i % 2 ? 1 : -1 };
      });
      // you
      S.me = new T.Group();
      S.scene.add(S.me);
      S.me.add(S.cam);
      S.rig = c7.model("level7", "camera");
      S.arm = c7.model("level7", "arm_grijp");
      S.arm.visible = false;
      S.cam.add(S.rig, S.arm);
      for (const q of [S.rig, S.arm]) q.traverse((x) => x.isMesh && ((x.frustumCulled = false), (x.receiveShadow = true)));
      S.lamp = new T.PointLight(0xffffff, 0, 24, 1.4);
      S.cam.add(S.lamp);
      this.reset(S);
      this.idle(0, S, 0);
    },

    reset(S) {
      Object.assign(S, { phase: "cage", p: new c7.T.Vector3(0, CAGE_Y + 1.5, 0), yaw: 0, pit: 0, v: 0, photos: 0, cd: 0, air: 1, snap: 0, next: 9, ring: 0, grab: 0, bt: 2, press: 0, stop: 0, look: 0, hitT: 0, charge: 6 });
      S.big.forEach((b, i) => Object.assign(b, { mode: "round", a: i * 3 + 1.5, r: 9 + i * 3, y: CAGE_Y + 0.9 + i * 0.5, t: 0, gone: false }));
      S.big.forEach((b) => (b.g.visible = true));
      S.reef.forEach((b, i) => {
        b.mode = "off";
        b.g.visible = false;
        b.a = i * 2;
      });
      Object.assign(S, { low: 0, open: 0, vy: 0, cageHit: 0, hitT: 0 });
      S.boat.position.set(0, 0, 0);
      S.ringM.visible = true;
      S.bub.clear();
    },

    begin(S) {
      this.reset(S);
      c7.hud.say("Maak 3 foto's van een haai", "Kijk rond, wacht tot hij dichtbij is", 3000);
    },

    // moves a shark towards a point, smoothly turning
    steer(b, x, y, z, v, turn, dt) {
      const want = Math.atan2(-(x - b.p.x), -(z - b.p.z));
      const d = Math.atan2(Math.sin(want - b.yaw), Math.cos(want - b.yaw));
      const w = c7.clamp(d, -turn, turn);
      b.yaw += w * dt;
      b.rol = c7.ease(b.rol, w * 0.35, 2.5, dt);
      const h = Math.hypot(x - b.p.x, z - b.p.z);
      b.pit = c7.ease(b.pit, c7.clamp(Math.atan2(y - b.p.y, Math.max(2, h)), -0.5, 0.5), 2, dt);
      b.v = c7.ease(b.v, v, 1.6, dt);
      b.p.x -= Math.sin(b.yaw) * Math.cos(b.pit) * b.v * dt;
      b.p.z -= Math.cos(b.yaw) * Math.cos(b.pit) * b.v * dt;
      b.p.y += Math.sin(b.pit) * b.v * dt;
      b.ph.value -= dt * (2.2 + b.v * 1.5);
      b.g.position.copy(b.p);
      b.g.rotation.set(b.pit, b.yaw, b.rol, "YXZ");
      return h;
    },

    whites(dt, S) {
      S.charge -= dt;
      S.big.forEach((b, i) => {
        if (!b.g.visible) return;
        if (S.phase !== "cage") {
          this.steer(b, -60 + i * 30, -14, 90, 4, 0.7, dt);
          if (b.p.distanceTo(S.p) > 48) b.g.visible = false;
          return;
        }
        if (b.mode === "round") {
          b.a += (i ? -1 : 1) * dt * 0.30;
          const r = b.r + Math.sin(b.a * 1.7) * 3.4;
          this.steer(b, Math.cos(b.a) * r, b.y + Math.sin(b.a * 0.8) * 1.0, Math.sin(b.a) * r, 2.5, 1.1, dt);
          if (S.charge < 0 && b.p.length() && Math.hypot(b.p.x, b.p.z) > 7) {
            S.charge = 9 + Math.random() * 4;
            b.mode = "charge";
          }
        } else if (b.mode === "charge") {
          const h = this.steer(b, 0, CAGE_Y + 1.4, 0, 5.2, 1.7, dt);
          if (h < 3.4) {
            b.mode = "bump";
            b.t = 0;
            b.v = 1.2;
            S.shake = 1.6;
            S.cageHit = 1;
            this.bubbles(S, 20, 1.2);
            c7.hud.say("BONK!", "Hij wil naar binnen", 1200, "#ff8a7a");
          }
        } else {
          b.t += dt;
          this.steer(b, b.p.x * 3 + 8, b.y, b.p.z * 3 - 6, 3.4, 1.9, dt);
          if (b.t > 3) {
            b.mode = "round";
            b.a = Math.atan2(b.p.z, b.p.x);
          }
        }
        // never through the bars
        const h = Math.hypot(b.p.x, b.p.z);
        const min = b.mode === "round" ? 4.4 : 3.2;
        if (h < min) {
          b.p.x *= min / Math.max(h, 0.1);
          b.p.z *= min / Math.max(h, 0.1);
        }
      });
    },

    // is this animal in the picture? returns { on, d, ang }
    seen(S, b) {
      const T = c7.T;
      const v = (S._v ||= new T.Vector3());
      const c = (S._c ||= new T.Vector3());
      S.cam.getWorldPosition(c);
      S.cam.getWorldDirection(v);
      const dx = b.p.x - c.x;
      const dy = b.p.y - c.y;
      const dz = b.p.z - c.z;
      const d = Math.hypot(dx, dy, dz) || 1;
      return { d, ang: Math.acos(c7.clamp((v.x * dx + v.y * dy + v.z * dz) / d, -1, 1)) };
    },

    reefSharks(dt, S) {
      if (S.phase === "swim") {
        S.next -= dt;
        if (S.next < 0) {
          const b = S.reef.find((x) => x.mode === "off");
          if (b) {
            S.next = 11 + Math.random() * 6;
            // from the side or behind, out of the blue
            const a = S.yaw + (Math.random() < 0.5 ? 1 : -1) * (1.2 + Math.random() * 1.5);
            b.p.set(S.p.x - Math.sin(a) * 27, S.p.y + 0.8, S.p.z - Math.cos(a) * 27);
            b.yaw = a + Math.PI;
            b.mode = "hunt";
            b.stare = 0;
            b.g.visible = true;
            c7.hud.say("Haai!", "Draai je naar hem toe", 1300, "#ff8a7a");
          }
        }
      }
      for (const b of S.reef) {
        if (b.mode === "off") continue;
        if (b.mode === "hunt") {
          const s = this.seen(S, b);
          this.steer(b, S.p.x, S.p.y - 0.25, S.p.z, s.d < 12 ? 3.5 : 5, 1.6, dt);
          const on = s.ang < 0.55 && s.d < 17;
          b.stare = Math.max(0, b.stare + (on ? dt : -dt * 0.4));
          b.on = on;
          if (b.stare > 1.05) {
            b.mode = "flee";
            b.t = 0;
            c7.hud.say("Hij draait weg", "Goed aangekeken", 1200, "#a9e59a");
          } else if (s.d < 1.7) {
            b.mode = "flee";
            b.t = 0;
            S.air -= 0.17;
            S.shake = 1.8;
            S.hitT = 1.2;
            c7.flash(0.7, 0.05, 0.03, 0.55);
            this.bubbles(S, 60, 1.6);
            c7.hud.say("HAP!", "Hij beet in je luchtslang: 17% lucht kwijt", 1800, "#ff5a48");
          }
        } else {
          b.t += dt;
          const dx = b.p.x - S.p.x;
          const dz = b.p.z - S.p.z;
          const l = Math.hypot(dx, dz) || 1;
          this.steer(b, S.p.x + (dx / l) * 60 + dz, -13, S.p.z + (dz / l) * 60 - dx, 5.4, 2.4, dt);
          if (b.t > 7) {
            b.mode = "off";
            b.g.visible = false;
          }
        }
        const gy = S.land.H.at(b.p.x, b.p.z) + 0.9;
        if (b.p.y < gy) b.p.y = gy;
      }
    },

    life(dt, S, t) {
      for (const p of S.pets) {
        p.a += p.sp * dt;
        p.ph.value = t * 2.1;
        const x = p.cx + Math.cos(p.a) * p.r;
        const z = p.cz + Math.sin(p.a) * p.r;
        const y = Math.max(p.y, S.land.H.at(x, z) + 1.4) + Math.sin(t * 0.5 + p.r) * 0.3;
        p.g.position.set(x, c7.ease(p.g.position.y || y, y, 1, dt || 1), z);
        const e = Math.sign(p.sp);
        p.g.rotation.set(0, Math.atan2(Math.sin(p.a) * e, -Math.cos(p.a) * e), -0.2 * e, "YXZ");
      }
      const m = new c7.T.Matrix4();
      const q = new c7.T.Quaternion();
      const e = new c7.T.Euler(0, 0, 0, "YXZ");
      const v = new c7.T.Vector3();
      const sc = new c7.T.Vector3();
      for (const f of S.fish) {
        const far = Math.hypot(f.c.x - S.p.x, f.c.z - S.p.z) > 48;
        f.g.visible = !far;
        if (far) continue;
        f.ph.value = t * 11;
        const cx = f.c.x + Math.sin(t * 0.11 + f.c.y) * 5;
        const cz = f.c.z + Math.cos(t * 0.09) * 5;
        const gy = Math.max(f.c.y, S.land.H.at(cx, cz) + 2.4);
        f.f.forEach((o, i) => {
          const a = o.a + t * 0.45 * o.w * f.dir;
          v.set(cx + Math.cos(a) * o.r, gy + o.y + Math.sin(t * 0.7 + o.a * 3) * 0.25, cz + Math.sin(a) * o.r);
          // fish make room for you
          const dx = v.x - S.p.x;
          const dz = v.z - S.p.z;
          const d = Math.hypot(dx, dz, v.y - S.p.y);
          if (d < 2.6) {
            v.x += (dx / d) * (2.6 - d);
            v.z += (dz / d) * (2.6 - d);
          }
          e.set(Math.sin(t + o.a) * 0.1, Math.atan2(Math.sin(a) * f.dir, -Math.cos(a) * f.dir), 0);
          m.compose(v, q.setFromEuler(e), sc.setScalar(o.s));
          f.g.children.forEach((c) => c.setMatrixAt(i, m));
        });
        f.g.children.forEach((c) => (c.instanceMatrix.needsUpdate = true));
      }
    },

    bubbles(S, n, w = 0.25) {
      const f = new c7.T.Vector3();
      S.cam.getWorldDirection(f);
      for (let i = 0; i < n; i++)
        S.bub.add({ x: S.p.x + f.x * 0.35 + (Math.random() - 0.5) * w, y: S.p.y - 0.28 + (Math.random() - 0.5) * w * 0.6, z: S.p.z + f.z * 0.35 + (Math.random() - 0.5) * w, vx: (Math.random() - 0.5) * 0.5, vy: 0.9 + Math.random() * 1.0, vz: (Math.random() - 0.5) * 0.5, life: 2.4 + Math.random() * 1.6, size: 0.008 + Math.random() * 0.030, grow: 0.008, a: 0.8, col: [0.75, 1.25, 1.35], cell: 10 });
    },

    view(dt, S, t) {
      const bob = Math.sin(t * 1.1) * 0.03;
      S.me.position.set(S.p.x, S.p.y + bob, S.p.z);
      S.me.rotation.y = S.yaw;
      S.cam.rotation.set(S.pit + Math.sin(t * 0.9) * 0.008, 0, Math.sin(t * 0.6) * 0.02 + S.look * -0.10, "YXZ");
      S.snap = Math.max(0, S.snap - dt * 2.2);
      const k = Math.sin(Math.min(1, S.snap) * Math.PI);
      S.rig.position.set(Math.sin(t * 0.8) * 0.008, -0.335 + k * 0.10 + Math.sin(t * 1.3) * 0.006, -0.52 + k * 0.05);
      S.rig.rotation.set(0.10 - k * 0.08, S.look * 0.10, S.look * -0.12);
      S.lamp.intensity = S.snap > 0.75 ? 160 * (S.snap - 0.75) * 4 : 0;
      if (S.grab > 0) {
        S.grab = Math.max(0, S.grab - dt * 0.9);
        const g = Math.sin(S.grab * Math.PI);
        S.arm.visible = true;
        S.arm.position.set(0.18, -0.42 + g * 0.24, -0.38 - g * 0.32);
        S.arm.rotation.set(-0.15, 0.12, 0);
        S.rig.position.y -= g * 0.4;
      } else S.arm.visible = false;
      S.bub.update(dt);
      S.bt -= dt;
      if (S.bt < 0) {
        S.bt = 3.6;
        this.bubbles(S, 16);
      }
      S.dust.update(dt, { x: 0.12, y: -0.05, z: 0.05 }, { x: 0, y: 0, z: 0 });
      S.dust.U.off.value.set(-S.p.x - t * 0.1, -S.p.y + t * 0.03, -S.p.z);
      S.surf.position.set(S.p.x, 0, S.p.z);
      S.lods.forEach((g) => g.lod(S.p));
      c7.post.u.water.value = 0.8;
      c7.post.u.vig.value = 0.55;
      // the ring glints
      S.ringM.rotation.z = Math.sin(t) * 0.2;
      if (S.ringM.visible && Math.random() < dt * 5 && S.p.distanceTo(S.ringAt) < 22) S.bub.add({ x: S.ringAt.x, y: S.ringAt.y, z: S.ringAt.z, life: 0.5, size: 0.10 + Math.random() * 0.16, a: 0.9, col: [2.2, 1.7, 0.6], cell: 14, fadeIn: 0.3 });
    },

    idle(t, S, dt) {
      S.yaw = Math.sin(t * 0.16) * 1.2;
      this.whites(dt, S);
      this.life(dt, S, t);
      this.view(dt, S, t);
    },

    action(S) {
      if (S.phase === "up" || S.cd > 0 || S.photos >= PHOTOS && S.phase === "cage") return;
      if (S.phase === "swim" && !S.ring && S.p.distanceTo(S.ringAt) < 3.4) {
        S.ring = 1;
        S.grab = 1;
        S.ringM.visible = false;
        S.phase = "up";
        S.lineAt = { x: S.p.x, z: S.p.z };
        S.boat.position.set(S.p.x + 2.5, 0, S.p.z - 1.5);
        c7.hud.say("Je trouwring!", "Nu langzaam omhoog, niet sneller dan je bellen", 3400, "#ffd873");
        return;
      }
      S.cd = 1.5;
      S.snap = 1;
      c7.flash(1, 1, 1, 0.55);
      if (S.phase === "cage") {
        const best = S.big.map((b) => this.seen(S, b)).filter((s) => s.ang < 0.5 && s.d < 11)[0];
        if (best) {
          S.photos++;
          c7.hud.say(["Klik! Mooie!", "Wat een gebit!", "Die komt boven de bank!"][S.photos - 1], `Foto ${S.photos} van ${PHOTOS}`, 1700, "#a9e59a");
          if (S.photos >= PHOTOS) S.open = 2.2;
        } else c7.hud.say("Geen haai op de foto", "Wacht tot hij dichtbij en in het midden is", 1300, "#ff8a7a");
      } else
        for (const b of S.reef) {
          const s = this.seen(S, b);
          if (b.mode === "hunt" && s.ang < 0.7 && s.d < 13) {
            b.mode = "flee";
            b.t = 0;
            c7.hud.say("Flits!", "Daar schrikt hij van", 1200, "#a9e59a");
          }
        }
    },

    update(dt, S, t) {
      const H = G.held;
      const ix = (H.right ? 1 : 0) - (H.left ? 1 : 0);
      const iy = (H.up ? 1 : 0) - (H.down ? 1 : 0);
      S.cd -= dt;
      S.look = c7.ease(S.look, ix, 3, dt);
      this.whites(dt, S);
      this.reefSharks(dt, S);
      this.life(dt, S, t);
      if (S.phase === "cage") {
        S.yaw -= S.look * 1.7 * dt;
        S.pit = c7.clamp(S.pit + iy * 0.9 * dt, -0.8, 0.8);
        if (S.cageHit) {
          S.cage.rotation.z = 0.10 * Math.sin(t * 9);
          S.cageHit = Math.max(0, S.cageHit - dt);
        } else S.cage.rotation.z = Math.sin(t * 0.7) * 0.015;
        if (S.open > 0) {
          S.open -= dt;
          if (S.open <= 0) {
            S.phase = "swim";
            S.pit = 0;
            c7.hud.say("O nee, je trouwring!", "Hij glijdt van je vinger en zakt naar het wrak. Erachteraan!", 4200, "#ffd873");
          }
        }
      } else if (S.phase === "swim") {
        S.air -= dt / AIR;
        S.yaw -= S.look * 1.35 * dt;
        S.v = c7.ease(S.v, iy > 0 ? 3.1 : iy < 0 ? -1.2 : 0, 1.4, dt);
        const fx = -Math.sin(S.yaw);
        const fz = -Math.cos(S.yaw);
        S.p.x = c7.clamp(S.p.x + fx * S.v * dt, -125, 125);
        S.p.z = c7.clamp(S.p.z + fz * S.v * dt, -125, 80);
        const g = S.land.H;
        const gy = Math.max(g.at(S.p.x, S.p.z), g.at(S.p.x + fx * 4, S.p.z + fz * 4) - 0.4);
        const y0 = S.p.y;
        S.p.y = c7.ease(S.p.y, c7.clamp(gy + 2.3, -17, -4), 1.1, dt);
        S.pit = c7.ease(S.pit, -0.13 + c7.clamp((S.p.y - y0) / Math.max(dt, 1e-3) * 0.12, -0.3, 0.3), 2, dt);
        if (S.air < 0.25 && !S.low) {
          S.low = 1;
          c7.hud.say("Bijna geen lucht!", "Pak die ring en ga omhoog", 2200, "#ff5a48");
        }
        if (S.air <= 0) G.c7level7.lose("Je lucht is op. Je moest met je duikinstructeur aan één mondstuk naar boven. Gênant.", 0.8);
      } else {
        // slowly up: too fast makes the pressure bar rise
        S.air -= dt / (AIR * 1.6);
        S.yaw -= S.look * 1.2 * dt;
        const up = iy > 0 ? 2.5 : iy < 0 ? -0.8 : 0.0;
        S.vy = c7.ease(S.vy || 0, up, up ? 1.8 : 3.5, dt);
        S.p.y = Math.min(-0.25, S.p.y + S.vy * dt);
        const near = S.p.y > -6.2 && S.p.y < -3.6;
        S.press = c7.clamp(S.press + dt * (S.vy > 1.1 ? 0.13 + 0.013 * Math.max(0, 14 + S.p.y) : -0.42), 0, 1);
        S.pit = c7.ease(S.pit, S.vy > 0.5 ? 0.42 : 0.05, 1.4, dt);
        if (S.press >= 1) G.c7level7.lose("Te snel omhoog! Je hebt de bends en ligt de rest van de vakantie in een drukkamer. Las rustpauzes in als de balk vol raakt.", 1);
        if (S.air <= 0) G.c7level7.lose("Je lucht raakte op tijdens het opstijgen.", 0.8);
        if (S.p.y > -0.6) {
          c7.hud.say("Boven!", "Drie foto's, één trouwring, nul vingers kwijt", 3400, "#ffd873");
          G.c7level7.win(3.4);
        }
        S.nearStop = near;
      }
      S.hitT -= dt;
      this.view(dt, S, t);
    },

    after(dt, S) {
      const t = S.t;
      this.life(dt, S, c7.U.time.value);
      this.whites(dt, S);
      this.reefSharks(dt, S);
      if (S.ended.win) S.pit = c7.ease(S.pit, 0.7, 1.4, dt);
      this.view(dt, S, c7.U.time.value + t * 0);
    },

    draw(ctx, S) {
      const H = c7.hud;
      // diving mask
      ctx.fillStyle = "rgba(4,6,9,0.93)";
      ctx.beginPath();
      ctx.rect(-5, -5, G.W + 10, G.H + 10);
      ctx.moveTo(60, 14);
      ctx.quadraticCurveTo(-8, 20, 6, 170);
      ctx.quadraticCurveTo(10, 400, 130, 442);
      ctx.quadraticCurveTo(290, 462, G.W / 2 - 60, 449);
      ctx.quadraticCurveTo(G.W / 2, 392, G.W / 2 + 60, 449);
      ctx.quadraticCurveTo(G.W - 290, 462, G.W - 130, 442);
      ctx.quadraticCurveTo(G.W - 10, 400, G.W - 6, 170);
      ctx.quadraticCurveTo(G.W + 8, 20, G.W - 60, 14);
      ctx.quadraticCurveTo(G.W / 2, 2, 60, 14);
      ctx.fill("evenodd");
      if (S.phase === "cage") {
        const s = S.big.map((b) => this.seen(S, b)).filter((q) => q.ang < 0.5 && q.d < 11)[0];
        ctx.strokeStyle = s ? "#a9e59a" : "rgba(255,255,255,0.55)";
        ctx.lineWidth = 2;
        const [x, y, w, h] = [G.W / 2 - 150, 95, 300, 190];
        for (const [a, b, c, d] of [[x, y, 1, 1], [x + w, y, -1, 1], [x, y + h, 1, -1], [x + w, y + h, -1, -1]]) {
          ctx.beginPath();
          ctx.moveTo(a + 26 * c, b);
          ctx.lineTo(a, b);
          ctx.lineTo(a, b + 20 * d);
          ctx.stroke();
        }
        H.panel(ctx, G.W / 2 - 62, 26, 124, 26);
        H.text(ctx, `📷 ${S.photos} / ${PHOTOS}`, G.W / 2, 44, 15);
        H.hint(ctx, s ? "SPATIE = foto!" : "← → ↑ ↓ rondkijken  ·  spatie = foto");
        return;
      }
      H.bar(ctx, 70, 44, 120, `LUCHT ${Math.max(0, Math.round(S.air * 100))}%`, S.air, "#8ad4ff", S.air < 0.25);
      H.panel(ctx, G.W - 190, 26, 124, 32);
      H.text(ctx, `${Math.max(0, -S.p.y).toFixed(1)} m diep`, G.W - 128, 47, 14);
      if (S.phase === "swim") {
        const dx = S.ringAt.x - S.p.x;
        const dz = S.ringAt.z - S.p.z;
        const d = Math.hypot(dx, dz);
        const a = Math.atan2(dx, -dz) + S.yaw;
        H.panel(ctx, G.W / 2 - 58, 20, 116, 56, 0.5);
        ctx.save();
        ctx.translate(G.W / 2 - 32, 48);
        ctx.rotate(a);
        ctx.fillStyle = "#ffd873";
        ctx.beginPath();
        ctx.moveTo(0, -16);
        ctx.lineTo(10, 11);
        ctx.lineTo(0, 5);
        ctx.lineTo(-10, 11);
        ctx.fill();
        ctx.restore();
        H.text(ctx, `💍 ${Math.round(d)} m`, G.W / 2 + 20, 53, 13);
        if (S.p.distanceTo(S.ringAt) < 3.4) H.hint(ctx, "SPATIE = ring pakken!");
        else if (S.air > 0.9) H.hint(ctx, "↑ zwemmen  ·  ← → draaien  ·  spatie = flits");
        // where the sharks are
        for (const b of S.reef) {
          if (b.mode !== "hunt") continue;
          const e = Math.atan2(b.p.x - S.p.x, -(b.p.z - S.p.z)) + S.yaw;
          const w = Math.atan2(Math.sin(e), Math.cos(e));
          if (Math.abs(w) > 0.75) {
            const l = w < 0;
            const x = l ? 62 : G.W - 62;
            const k = 0.6 + 0.4 * Math.sin(S.t * 12);
            ctx.fillStyle = `rgba(255,70,50,${k})`;
            ctx.beginPath();
            ctx.moveTo(x + (l ? -26 : 26), 225);
            ctx.lineTo(x + (l ? 8 : -8), 200);
            ctx.lineTo(x + (l ? 8 : -8), 250);
            ctx.fill();
            H.text(ctx, "HAAI", x + (l ? 26 : -26), 230, 13, "#ff8a7a");
          } else {
            const s = this.seen(S, b);
            H.text(ctx, "Aankijken…", G.W / 2, 108, 14, "#ffd873");
            ctx.fillStyle = "rgba(0,0,0,0.45)";
            ctx.fillRect(G.W / 2 - 50, 116, 100, 7);
            ctx.fillStyle = "#a9e59a";
            ctx.fillRect(G.W / 2 - 50, 116, 100 * Math.min(1, b.stare / 1.05), 7);
            H.text(ctx, `${s.d.toFixed(0)} m`, G.W / 2, 138, 11, "#e8e4dc");
          }
        }
      } else {
        H.bar(ctx, G.W / 2 - 90, 44, 180, "STIKSTOF IN JE BLOED", S.press, S.press > 0.7 ? "#ff5a48" : "#ffd873", S.press > 0.8);
        H.hint(ctx, S.press > 0.7 ? "LOS ↑ en wacht even" : "Houd ↑ ingedrukt om te stijgen, pauzeer als de balk vol raakt");
      }
    },
    status: (S) => (S.phase === "cage" ? `Haaienkooi · foto ${S.photos}/${PHOTOS}` : S.phase === "swim" ? `Rif · lucht ${Math.max(0, Math.round(S.air * 100))}%` : `Opstijgen · ${Math.max(0, -S.p.y).toFixed(0)} m`),
  });
})();
