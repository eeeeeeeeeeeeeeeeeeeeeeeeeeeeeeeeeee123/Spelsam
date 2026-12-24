// Chapter 7, level 10 (60 years): the wingsuit flight. Through the gorge, under the arch, to the cake.
(() => {
  const c7 = G.c7;
  const LIVES = 3;

  G.c7level10 = c7.level({
    title: "Level 10: Wingsuit op je verjaardag (60 jaar)",
    intro: `Vandaag word je <b>zestig</b>. Je familie wacht beneden in het dal met taart. Jij neemt de korte route.<br>
      <b>← →</b> draaien · <b>↑</b> duiken (sneller) · <b>↓</b> afvlakken (hoger, maar je verliest snelheid).<br>
      Vlieg door de <b>ballonnenringen</b>, door de kloof en onder de rotsboog door. Trek bij het dal je parachute met <b>spatie</b>.`,
    needs: { tex: ["grass", "rock", "scree", "snow", "water", "leather", "fabric", "bark", "wood"], packs: ["level10", "flora"], sky: "fjord" },
    fov: 72,
    near: 0.05,
    far: 14000,

    build(S) {
      const T = c7.T;
      c7.light(S, { sky: "fjord", rot: (32 * Math.PI) / 180, density: 0.00011, sunI: 4.6, envI: 0.95, expo: 1.03, shadowSize: 55, ground: [0.26, 0.31, 0.34] });
      const J = (S.J = c7.pack("level10").json);
      S.line = J.line;
      S.n = J.line.length / 3;
      const mat = c7.terrainMat({ layers: [{ tex: "grass", uv: 0.36, far: 0.1 }, { tex: "rock", uv: 0.075, far: 0.22, side: true }, { tex: "scree", uv: 0.16, far: 0.15 }, { tex: "snow", uv: 0.16, far: 0.12 }], bump: 1.2 });
      S.land = c7.terrain(S, J.h, { mat, block: 60, shadow: true });
      const H = S.land.H;
      S.lods = [];
      const o = (l, far) => ({ far, lod: l, cell: 110, cast: true });
      c7.dressLand(S, J.items, {
        den1: { ...o(170, "den_ver") },
        den3: { ...o(170, "den_ver") },
        rotsf1: { pack: "level10", lod: 1500, max: 1500, cell: 200 },
        rotsf2: { pack: "level10", lod: 1500, max: 1500, cell: 200 },
        gras1: { lod: 46, max: 46, cell: 18, cast: false },
        bloem1: { lod: 40, max: 40, cell: 18, cast: false },
        bloem2: { lod: 40, max: 40, cell: 18, cast: false },
      });
      const add = (n, x, y, z, ry = 0) => {
        const m = c7.model("level10", n);
        m.position.set(x, y, z);
        m.rotation.y = ry;
        m.traverse((q) => q.isMesh && (q.castShadow = q.receiveShadow = true));
        S.scene.add(m);
        return m;
      };
      // lake beside the meadow
      const wt = c7.tex("water").n.clone();
      wt.repeat.set(60, 60);
      wt.needsUpdate = true;
      S.track(wt);
      S.lakeTex = wt;
      const lake = new T.Mesh(S.track(new T.PlaneGeometry(760, 900)), new T.MeshStandardMaterial({ color: 0x0b2a2c, roughness: 0.07, normalMap: wt, normalScale: new T.Vector2(0.35, 0.35) }));
      lake.rotation.x = -Math.PI / 2;
      lake.position.set(430, -2.6, -J.end - 60);
      lake.receiveShadow = true;
      S.scene.add(lake);

      const y0 = H.at(0, 0);
      S.start = new T.Vector3(0, y0 + 1.72 + 0.35, 1.6);
      add("plank10", 0, y0 + 0.35, 1.2);
      add("boog", J.arch[0], J.arch[1], J.arch[2]);
      S.gates = [];
      for (let i = 0; i < J.gates.length; i += 3) {
        const [x, y, z] = J.gates.slice(i, i + 3);
        S.gates.push({ x, y, z, m: add("poort", x, y, z, Math.atan2(-(this.at(S, -z + 30).x - x), 30)) });
      }
      // waterfalls
      S.mist = new c7.Particles(S, { max: 200, img: c7.pack("common").img.sprites, grid: 4, near: 6 });
      const fm = new T.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        side: T.DoubleSide,
        uniforms: { t: { value: c7.tex("water").c }, uT: c7.U.time },
        vertexShader: "varying vec2 v; varying float d; void main(){ v = uv; vec4 m = modelViewMatrix * vec4(position, 1.0); d = -m.z; gl_Position = projectionMatrix * m; }",
        fragmentShader: `uniform sampler2D t; uniform float uT; varying vec2 v; varying float d;
          void main(){ float a = texture2D(t, vec2(v.x * 0.9, v.y * 2.2 + uT * 0.32)).r; float b = texture2D(t, vec2(v.x * 2.1 + 0.3, v.y * 4.1 + uT * 0.55)).r; float k = 0.35 + a * 0.8 + b * 0.5; k *= smoothstep(0.0, 0.22, v.x) * (1.0 - smoothstep(0.78, 1.0, v.x));
            gl_FragColor = vec4(vec3(0.95, 1.0, 1.05), clamp(k, 0.0, 0.95) * smoothstep(0.0, 0.04, v.y)); }`,
      });
      const R = (S.R = c7.rng(10));
      for (let i = 0; i < J.falls.length; i += 6) {
        const [x1, y1, z1, x2, y2, z2] = J.falls.slice(i, i + 6);
        const pos = [];
        const uv = [];
        const idx = [];
        for (let k = 0; k <= 14; k++) {
          const t = k / 14;
          const w = 5 + t * 5;
          const x = x1 + (x2 - x1) * Math.pow(t, 0.55);
          const y = y1 + (y2 - y1) * Math.pow(t, 1.15);
          pos.push(x, y, z1 - w, x, y, z2 + w);
          uv.push(0, 1 - t, 1, 1 - t);
          if (k < 14) idx.push(k * 2, k * 2 + 1, k * 2 + 2, k * 2 + 1, k * 2 + 3, k * 2 + 2);
        }
        const g = S.track(new T.BufferGeometry());
        g.setAttribute("position", new T.Float32BufferAttribute(pos, 3));
        g.setAttribute("uv", new T.Float32BufferAttribute(uv, 2));
        g.setIndex(idx);
        S.scene.add(new T.Mesh(g, fm));
        for (let k = 0; k < 26; k++) S.mist.add({ x: x2 + (R() - 0.5) * 22, y: y2 + R() * 26, z: z2 + (R() - 0.5) * 30, life: 1e9, size: 9 + R() * 12, a: 0.28, col: [1.1, 1.15, 1.2], cell: (R() * 4) | 0, fadeIn: 1e-9 });
      }

      // the party
      const E = -J.end;
      const gy = (x, z) => H.at(x, z);
      const at0 = (n, x, z, ry) => add(n, x, gy(x, E + z), E + z, ry);
      S.cake = at0("taart", 0, 0, 0);
      S.fl = Array.from({ length: 6 }, (_, i) => S.cake.getObjectByName("vlam" + i));
      at0("spandoek", 0, -3.4, 0);
      at0("partytent", -7.5, -4.4, 0.15);
      at0("hut", 17, -17, -0.4);
      at0("ballonnen", 4.6, -1.7, 0);
      at0("ballonnen", -4.7, -2.2, 1);
      S.fam = [["vrouw", -1.45, -0.75], ["kleinkind", -0.85, -0.15], ["dochter", 1.35, -0.8], ["zoon", 2.25, -0.95], ["henk", -2.45, -1.15], ["schoondochter", 3.1, -1.25]].map(([n, x, z], i) => {
        const m = at0(n, x, z, Math.PI);
        return { m, n, i, x, z, y: m.position.y, l: m.getObjectByName(n + "_armL"), r: m.getObjectByName(n + "_armR") };
      });
      S.goal = new T.Vector3(0, gy(0, E + 9), E + 9);

      S.me = new T.Group();
      S.scene.add(S.me);
      S.me.add(S.cam);
      const arm = (n, p) => {
        const m = c7.model("level10", n);
        m.traverse((x) => x.isMesh && ((x.frustumCulled = false), (x.castShadow = x.receiveShadow = true)));
        p.add(m);
        return m;
      };
      S.wR = arm("vleugel_rechts", S.cam);
      S.wL = arm("vleugel_links", S.cam);
      S.chute = new T.Group();
      S.sail = arm("scherm10", S.chute);
      S.sail.position.set(0, 0.05, 0.3);
      S.tR = arm("stuur_rechts", S.chute);
      S.tL = arm("stuur_links", S.chute);
      S.me.add(S.chute);
      S.eagle = c7.model("level10", "arend");
      S.eph = c7.swim(S.eagle, { flap: 0.42, len: 1 });
      S.scene.add(S.eagle);
      S.wind = c7.weather(S, { n: 420, box: 26, size: 0.0035, a: 0.20, streak: 0.020, col: [1, 1, 1] });
      S.fx = new c7.Particles(S, { max: 420, img: c7.pack("common").img.sprites, grid: 4, near: 0.3 });
      this.reset(S);
      this.idle(0, S, 0);
    },

    // the ideal line at distance s
    at(S, s, o = {}) {
      const f = c7.clamp(s / S.J.step, 0, S.n - 1.001);
      const i = Math.floor(f);
      const t = f - i;
      const L = S.line;
      o.x = L[i * 3] + (L[i * 3 + 3] - L[i * 3]) * t;
      o.y = L[i * 3 + 1] + (L[i * 3 + 4] - L[i * 3 + 1]) * t;
      o.z = L[i * 3 + 2] + (L[i * 3 + 5] - L[i * 3 + 2]) * t;
      o.yaw = Math.atan2(-(L[i * 3 + 3] - L[i * 3]), -(L[i * 3 + 5] - L[i * 3 + 2]));
      return o;
    },

    reset(S) {
      Object.assign(S, { phase: "edge", p: S.start.clone(), v: 0, yaw: 0, gam: 0, bank: 0, lives: LIVES, back: 0, gate: 0, got: 0, said: {}, open: 0, vy: 0, turn: 0, flare: 0, fl2: 0, blow: 0, out: 0, puff: 0, ft: 0, up: 0, cakeT: 0, end: 0, low: false, blew: 0, run: 0 });
      S.wind.U.a.value = 0.2;
      S.eagle.visible = false;
      S.gates.forEach((g) => (g.m.visible = true));
      S.fl.forEach((f) => (f.visible = true));
      S.chute.visible = false;
      S.wR.visible = S.wL.visible = true;
      S.fx.clear();
    },

    begin(S) {
      this.reset(S);
      c7.hud.say("Gefeliciteerd, 60 jaar!", "Haal diep adem en druk op spatie om te springen", 6000, "#ffd873");
    },

    family(S, t, joy) {
      for (const f of S.fam) {
        f.m.position.y = f.y + (joy ? Math.abs(Math.sin(t * 5.5 + f.i * 1.3)) * (f.n === "kleinkind" ? 0.22 : 0.07) : 0);
        const clap = f.n === "zoon" || f.n === "henk" || f.n === "schoondochter";
        if (f.l) f.l.rotation.set(0, clap ? Math.sin(t * 13 + f.i) * 0.10 : 0, clap ? 0 : Math.sin(t * 6 + f.i * 2) * 0.30);
        if (f.r) f.r.rotation.set(0, clap ? -Math.sin(t * 13 + f.i) * 0.10 : 0, clap ? 0 : -Math.sin(t * 6.6 + f.i) * 0.30);
      }
      S.fl.forEach((f, i) => f.visible && f.scale.set(1, 0.85 + 0.3 * Math.sin(t * 17 + i * 2) * Math.sin(t * 7 + i), 1));
    },

    wings(S, t, fly) {
      const j = (k) => Math.sin(t * 34 + k) * 0.0035 + Math.sin(t * 53 + k * 2) * 0.002;
      const b = S.bank * 0.10;
      const f = fly;
      S.wR.position.set(0.14, -0.27 + j(1) - b - (1 - f) * 0.25, -0.50);
      S.wR.rotation.set(0.10 + j(2) * 3 - S.gam * 0.12, 0.34, -0.06 - b * 0.8 - (1 - f) * 0.9 + j(3) * 3, "YXZ");
      S.wL.position.set(-0.14, -0.27 + j(4) + b - (1 - f) * 0.25, -0.50);
      S.wL.rotation.set(0.10 + j(5) * 3 - S.gam * 0.12, -0.34, 0.06 - b * 0.8 + (1 - f) * 0.9 + j(6) * 3, "YXZ");
    },

    world(dt, S, t) {
      S.lods.forEach((g) => g.lod(S.me.position));
      S.mist.update(dt);
      S.fx.update(dt);
      S.lakeTex.offset.set(t * 0.006, t * 0.004);
      S.gates.forEach((g, i) => (g.m.rotation.z = Math.sin(t * 0.5 + i) * 0.06));
      this.family(S, t, S.phase !== "edge");
    },

    idle(t, S, dt) {
      S.p.copy(S.start);
      S.me.position.copy(S.p);
      S.me.rotation.set(0, 0, 0);
      S.cam.rotation.set(-0.20 + Math.sin(t * 0.3) * 0.05, Math.sin(t * 0.2) * 0.35, 0, "YXZ");
      this.wings(S, t, 0.55);
      S.wind.mesh.visible = false;
      S.eagle.visible = false;
      this.world(dt, S, c7.U.time.value);
    },

    action(S) {
      if (S.phase === "edge" && S.t > 0.4) {
        S.phase = "fall";
        S.ft = 0;
        S.vy = 1.5;
        S.v = 7;
        S.run = 0;
        c7.hud.say("SPRING!", "", 1200, "#ffd873");
      } else if (S.phase === "fly") {
        const alt = S.p.y - S.land.H.at(S.p.x, S.p.z);
        if (-S.p.z < 2780) return c7.hud.say("Nog niet!", "Eerst naar het dal", 1000, "#ff8a7a");
        S.phase = "canopy";
        S.open = 0;
        S.vy = Math.sin(S.gam) * S.v;
        S.alt0 = alt;
        c7.hud.say("Parachute!", "Stuur naar je familie", 2400, "#a9e59a");
      } else if (S.phase === "canopy" && S.p.y - S.land.H.at(S.p.x, S.p.z) < 14) S.flare = 1;
      else if (S.phase === "cake" && S.puff <= 0 && S.out < 6 && S.cakeT > 1) {
        S.puff = 0.9;
        const p = new c7.T.Vector3();
        S.cam.getWorldPosition(p);
        for (let i = 0; i < 16; i++) S.fx.add({ x: p.x + (Math.random() - 0.5) * 0.06, y: p.y - 0.12, z: p.z - 0.25, vx: (Math.random() - 0.5) * 0.3, vy: -0.25 - Math.random() * 0.2, vz: -2.2 - Math.random(), life: 0.6, size: 0.03, grow: 0.3, a: 0.10, col: [1.2, 1.2, 1.25], cell: (Math.random() * 4) | 0 });
      }
    },

    crash(S, why) {
      S.lives--;
      S.why = why;
      S.back = 1.6;
      S.shake = 2;
      c7.flash(0.9, 0.15, 0.05, 0.6);
      c7.hud.say("AU!", why, 1500, "#ff8a7a");
    },

    update(dt, S, t) {
      const H = G.held;
      const u = c7.post.u;
      const T = c7.T;
      const ix = (H.right ? 1 : 0) - (H.left ? 1 : 0);
      const iy = (H.up ? 1 : 0) - (H.down ? 1 : 0);
      const p = S.p;
      const h = S.land.H;
      this.world(dt, S, c7.U.time.value);
      if (S.back > 0) {
        S.back -= dt;
        u.fade.value = c7.smooth(1.0, 0.3, S.back);
        if (S.back <= 0) {
          if (S.lives <= 0) return G.c7level10.lose(`${S.why}. De taart wordt dan maar zonder jou opgegeten.`, 0.3);
          const s = c7.clamp(-p.z - 170, 130, 2700);
          this.at(S, s, (S.q ||= {}));
          p.set(S.q.x, S.q.y + 14, S.q.z);
          S.yaw = S.q.yaw;
          S.v = 46;
          S.gam = -0.3;
          S.bank = 0;
          S.phase = "fly";
          S.gate = S.gates.findIndex((g) => g.z < p.z - 20);
          if (S.gate < 0) S.gate = S.gates.length;
          c7.hud.say(`Nog ${S.lives} ${S.lives === 1 ? "kans" : "kansen"}`, S.why, 1600, "#ffd873");
        }
        return;
      }
      u.fade.value = Math.max(0, u.fade.value - dt * 1.8);

      if (S.phase === "edge") {
        S.me.position.copy(p);
        S.cam.rotation.set(-0.34 + Math.sin(t * 0.7) * 0.03, Math.sin(t * 0.4) * 0.10, 0, "YXZ");
        this.wings(S, t, 0.6);
        S.wind.mesh.visible = false;
        S.eagle.visible = false;
        return;
      }
      S.wind.mesh.visible = S.phase !== "cake";
      if (S.phase === "fall") {
        S.ft += dt;
        S.run = Math.min(1, S.run + dt * 2);
        S.vy -= 9.8 * dt;
        S.v = Math.min(30, S.v + dt * 7);
        p.z -= S.v * dt;
        p.y += S.vy * dt;
        S.me.position.copy(p);
        S.me.rotation.set(0, S.yaw, 0);
        S.gam = c7.ease(S.gam, -1.05, 1.5, dt);
        S.cam.rotation.set(S.gam * 0.9, 0, Math.sin(t * 5) * 0.03, "YXZ");
        this.wings(S, t, c7.smooth(0.4, 1.6, S.ft));
        u.rush.value = c7.smooth(0.5, 3, S.ft) * 0.5;
        if (S.ft > 2.6) {
          S.phase = "fly";
          S.v = Math.hypot(S.v, S.vy);
          S.gam = Math.atan2(S.vy, 30);
          c7.hud.say("Je vliegt!", "Volg de ballonnen", 2200, "#a9e59a");
        }
      } else if (S.phase === "fly") {
        // dive for speed, flatten out for height, but only as long as there is speed
        const s = -p.z;
        const stall = c7.smooth(40, 33, S.v);
        let g = iy > 0 ? -0.60 : iy < 0 ? c7.lerp(-0.13, -0.42, stall) : -0.315;
        const L = this.at(S, s, (S.q ||= {}));
        // a helping wind keeps you near the line when you do nothing
        if (!iy) g += c7.clamp((L.y - p.y) * 0.004, -0.10, 0.10);
        S.gam = c7.ease(S.gam, g, 1.9, dt);
        S.v += (-Math.sin(S.gam) * 9.8 * 1.25 - 0.00182 * S.v * S.v + 0.3) * dt;
        S.v = c7.clamp(S.v, 30, 72);
        const ahead = this.at(S, s + 90, (S.q3 ||= {}));
        const want = Math.atan2(-(ahead.x - p.x), 90);
        const help = Math.atan2(Math.sin(want - S.yaw), Math.cos(want - S.yaw));
        S.bank = c7.ease(S.bank, ix * 0.95 - help * (ix ? 0.15 : 0.75), 2.6, dt);
        S.yaw -= S.bank * 0.62 * dt;
        S.yaw = c7.clamp(S.yaw, -1.3, 1.3);
        const c = Math.cos(S.gam) * S.v;
        p.x -= Math.sin(S.yaw) * c * dt;
        p.z -= Math.cos(S.yaw) * c * dt;
        p.y += Math.sin(S.gam) * S.v * dt;
        S.me.position.copy(p);
        S.me.rotation.set(0, S.yaw, 0);
        const buf = 0.0022 * (S.v / 45);
        S.cam.rotation.set(S.gam * 0.72 - 0.06 + Math.sin(t * 31) * buf, -S.bank * 0.10, -S.bank * 0.62 + Math.sin(t * 23) * buf, "YXZ");
        this.wings(S, t, 1);
        u.rush.value = c7.clamp((S.v - 34) / 50, 0.05, 0.6);
        // gates
        const gt = S.gates[S.gate];
        if (gt && p.z < gt.z) {
          const d = Math.hypot(p.x - gt.x, p.y - gt.y);
          S.gate++;
          if (d < 13) {
            S.got++;
            c7.flash(1, 0.9, 0.4, 0.22);
            c7.hud.say(["Raak!", "Mooi!", "Woehoe!", "Als een vogel!", "Strak!", "Geweldig!", "Zestig? Dertig!", "Prachtig!", "Nog één!", "Alles goed!"][S.got - 1], `${S.got} van ${S.gates.length} ringen`, 900, "#ffd873");
            for (let i = 0; i < 26; i++) S.fx.add({ x: p.x - Math.sin(S.yaw) * 14 + (Math.random() - 0.5) * 12, y: p.y + Math.sin(S.gam) * 14 + (Math.random() - 0.5) * 9, z: p.z - Math.cos(S.yaw) * 14, vx: (Math.random() - 0.5) * 6, vy: Math.random() * 3, vz: -c * 0.7, life: 1.2, size: 0.08 + Math.random() * 0.1, spin: 8, grav: 3, col: [[2, 0.3, 0.3], [2, 1.5, 0.2], [0.3, 0.9, 2], [0.4, 1.8, 0.5]][i % 4], cell: 15 });
          }
        }
        // rock arch
        const A = S.J.arch;
        if (!S.said.arch && s > -A[2] - 330) {
          S.said.arch = 1;
          c7.hud.say("De rotsboog!", "Onderdoor!", 1800, "#ffd873");
        }
        if (Math.abs(p.z - A[2]) < 9) {
          const ex = (p.x - A[0]) / 29;
          const ey = (p.y - A[1]) / 27;
          if (p.y > A[1] - 8 && p.y < A[1] + 66 && ex * ex + ey * ey > 1) return this.crash(S, "Tegen de rotsboog gevlogen");
          if (!S.said.under && Math.abs(p.z - A[2]) < 2 && ex * ex + ey * ey < 1) {
            S.said.under = 1;
            c7.hud.say("ERONDERDOOR!", "", 1300, "#a9e59a");
          }
        }
        // ground
        const gy = h.at(p.x, p.z);
        const alt = p.y - gy;
        const a2 = p.y + Math.sin(S.gam) * S.v * 0.9 - h.at(p.x - Math.sin(S.yaw) * c * 0.9, p.z - Math.cos(S.yaw) * c * 0.9);
        S.low = a2 < 7 || alt < 12;
        if (alt < 1.6) return this.crash(S, s > 2900 ? "Te laat aan je parachute getrokken" : "Tegen de berg gevlogen");
        if (alt < 20 && !S.said.low && s > 300) {
          S.said.low = 1;
          c7.hud.say("Rakelings!", "", 900, "#8ad4ff");
        }
        if (s > 2790 && !S.said.par) {
          S.said.par = 1;
          c7.hud.say("Daar is het dal!", "SPATIE = parachute", 5000, "#ffd873");
        }
        if (s > S.J.end + 420) return this.crash(S, "Je vloog je eigen feestje voorbij");
        // the eagle comes along for a while
        const e = c7.smooth(620, 760, s) * (1 - c7.smooth(1080, 1180, s));
        S.eagle.visible = e > 0.01;
        if (S.eagle.visible) {
          const k = 1 - e;
          const fx = -Math.sin(S.yaw);
          const fz = -Math.cos(S.yaw);
          S.eagle.position.set(p.x + fx * 7.5 + -fz * (4.4 + k * 30), p.y + Math.sin(S.gam) * 7.5 - 0.3 + k * 16 + Math.sin(t * 0.9) * 0.4, p.z + fz * 7.5 + fx * (4.4 + k * 30));
          S.eagle.rotation.set(S.gam * 0.6, S.yaw, -S.bank * 0.5, "YXZ");
          S.eagle.scale.setScalar(1.3);
          S.eph.value = t * (Math.sin(t * 0.7) > 0.2 ? 7 : 2);
          if (s > 780 && !S.said.eagle) {
            S.said.eagle = 1;
            c7.hud.say("Een arend!", "Hij kijkt je raar aan", 1600, "#cfe6ff");
          }
        }
        S.wind.update(dt, { x: 0, y: 0, z: 0 }, { x: -Math.sin(S.yaw) * c, y: Math.sin(S.gam) * S.v, z: -Math.cos(S.yaw) * c });
      } else if (S.phase === "canopy") {
        S.eagle.visible = false;
        S.open = Math.min(1, S.open + dt * 0.75);
        const k = c7.smooth(0, 1, S.open);
        S.chute.visible = S.open > 0.05;
        S.turn = c7.ease(S.turn, ix, 3, dt);
        S.yaw -= S.turn * 0.95 * dt * k;
        S.fl2 = c7.ease(S.fl2, S.flare ? 1 : 0, 3.5, dt);
        const fast = iy > 0 ? 1 : 0;
        const slow = iy < 0 ? 1 : 0;
        const sink = (8 + fast * 7 - slow * 2.4 + Math.abs(S.turn) * 2.6) * (1 - S.fl2 * 0.8);
        S.v = c7.ease(S.v, (13 + fast * 4 - slow * 4) * (1 - S.fl2 * 0.75), 1.5, dt);
        if (!ix && k > 0.9) {
          const e = Math.atan2(-(S.goal.x - p.x), -(S.goal.z - p.z)) - S.yaw;
          S.yaw += c7.clamp(Math.atan2(Math.sin(e), Math.cos(e)), -0.6, 0.6) * 0.6 * dt;
        }
        S.vy = c7.ease(S.vy, -sink, 1.6, dt);
        p.x -= Math.sin(S.yaw) * S.v * dt;
        p.z -= Math.cos(S.yaw) * S.v * dt;
        p.y += S.vy * dt;
        S.shake = Math.max(S.shake, (1 - S.open) * 0.7);
        S.up = c7.ease(S.up, S.open < 0.9 && S.open > 0.1 ? 1 : 0, 2.4, dt);
        const sw = Math.sin(t * 1.5) * 0.03;
        S.me.position.copy(p);
        S.me.rotation.set(0, S.yaw, 0);
        S.chute.rotation.set(sw * 0.5, 0, S.turn * 0.36 + sw);
        S.chute.position.set(0, -0.62, 0.02);
        S.sail.scale.set(0.12 + 0.88 * k, 0.55 + 0.45 * k, 0.2 + 0.8 * k);
        S.gam = c7.ease(S.gam, -0.2, 2, dt);
        S.bank = 0;
        S.cam.rotation.set(-0.24 + S.up * 0.9, 0, S.turn * 0.2 + sw * 0.6, "YXZ");
        this.wings(S, t, 1 - k);
        S.wR.visible = S.wL.visible = S.open < 0.6;
        S.tR.visible = S.tL.visible = S.open >= 0.6;
        const pr = Math.max(0, S.turn) + S.fl2;
        const pl = Math.max(0, -S.turn) + S.fl2;
        S.tR.position.set(0.47, 0.72 - pr * 0.3, -0.62 + pr * 0.08);
        S.tR.rotation.set(1.25, 0, 0.16);
        S.tL.position.set(-0.47, 0.72 - pl * 0.3, -0.62 + pl * 0.08);
        S.tL.rotation.set(1.25, 0, -0.16);
        u.rush.value = c7.ease(u.rush.value, 0, 2, dt);
        S.wind.update(dt, { x: 0, y: 0, z: 0 }, { x: -Math.sin(S.yaw) * S.v, y: S.vy, z: -Math.cos(S.yaw) * S.v });
        S.wind.U.a.value = 0.05;
        const gy = Math.max(h.at(p.x, p.z), -2.6);
        if (p.y - gy < 14 && !S.said.fl) {
          S.said.fl = 1;
          c7.hud.say("SPATIE!", "Remmen voor de landing", 1400, "#ffd873");
        }
        if (p.y < gy + 1.65) {
          p.y = gy + 1.65;
          const d = Math.hypot(p.x - S.goal.x, p.z - S.goal.z);
          if (gy < -2 || d > 95) {
            S.said.fl = S.said.par = 0;
            S.flare = 0;
            S.chute.visible = false;
            S.wR.visible = S.wL.visible = true;
            S.wind.U.a.value = 0.2;
            p.z = -2950;
            return this.crash(S, gy < -2 ? "In het meer geland. Koud!" : `${Math.round(d)} meter naast je familie geland`);
          }
          S.dist = d;
          S.phase = "walk";
          S.cakeT = 0;
          S.shake = S.fl2 > 0.4 ? 0.4 : 1.5;
          c7.hud.say(d < 15 ? "PERFECT GELAND!" : "Geland!", `${Math.round(d)} meter van je familie · ${S.got} van ${S.gates.length} ringen`, 2600, "#ffd873");
        }
      } else if (S.phase === "walk") {
        // to the table
        S.cakeT += dt;
        S.chute.visible = S.cakeT < 0.5;
        S.tR.visible = S.tL.visible = false;
        u.rush.value = 0;
        const w = Math.atan2(-(0 - p.x), -(-S.J.end - p.z));
        S.yaw += Math.atan2(Math.sin(w - S.yaw), Math.cos(w - S.yaw)) * (1 - Math.exp(-dt * 2));
        S.me.position.copy(p);
        S.me.rotation.set(0, S.yaw, 0);
        S.cam.rotation.set(c7.ease(S.cam.rotation.x, -0.02, 2, dt), 0, c7.ease(S.cam.rotation.z, 0, 3, dt), "YXZ");
        u.fade.value = c7.smooth(2.4, 3.2, S.cakeT);
        if (S.cakeT > 3.3) {
          S.phase = "cake";
          S.cakeT = 0;
          p.set(0, h.at(0, -S.J.end + 2.2) + 1.62, -S.J.end + 2.25);
          S.yaw = 0;
          u.fade.value = 1;
          c7.hud.say("Lang zal hij leven!", "Blaas de kaarsjes uit: spatie", 5000, "#ffd873");
        }
      } else this.party(dt, S, t);
    },

    party(dt, S, t) {
      S.cakeT += dt;
      S.puff = Math.max(0, S.puff - dt);
      const k = c7.smooth(0.2, 1.6, S.cakeT);
      S.me.position.set(0, S.p.y - k * 0.10, S.p.z - k * 0.75);
      S.me.rotation.set(0, 0, 0);
      const b = Math.sin((S.puff / 0.9) * Math.PI);
      S.cam.rotation.set(-0.16 * k - b * 0.06, Math.sin(t * 0.5) * 0.03, 0, "YXZ");
      S.me.position.z -= b * 0.12;
      if (S.puff > 0 && S.puff < 0.55 && !S.blew) {
        S.blew = 1;
        for (let i = 0; i < 2 && S.out < 6; i++) {
          const f = S.fl[S.out++];
          f.visible = false;
          const q = new c7.T.Vector3();
          f.getWorldPosition(q);
          for (let n = 0; n < 5; n++) S.fx.add({ x: q.x, y: q.y + 0.02, z: q.z, vx: (Math.random() - 0.5) * 0.05, vy: 0.12 + Math.random() * 0.1, vz: -0.08, life: 1.6, size: 0.008, grow: 0.03, a: 0.35, col: [0.8, 0.8, 0.82], cell: (Math.random() * 4) | 0 });
        }
      }
      if (S.puff <= 0) S.blew = 0;
      if (S.out >= 6 && !S.end) {
        S.end = 1;
        c7.hud.say("HIEP HIEP HOERA!", "60 jaar. En nu? Misschien eens een breipatroon.", 6000, "#ffd873");
        G.c7level10.win(6.5);
      }
    },

    after(dt, S, over) {
      const t = c7.U.time.value;
      this.world(dt, S, t);
      if (!S.ended.win) return;
      this.party(dt, S, t);
      S.me.position.z += c7.smooth(0.3, 2.5, over) * 0.55;
      S.cam.rotation.x += c7.smooth(0.5, 2.5, over) * 0.14;
      S.cam.rotation.y += Math.sin(over * 0.7) * 0.28;
      if (Math.random() < dt * 60) S.fx.add({ x: S.me.position.x + (Math.random() - 0.5) * 7, y: S.me.position.y + 2.2, z: S.me.position.z - 1 - Math.random() * 4, vx: (Math.random() - 0.5) * 0.8, vy: -0.6, vz: (Math.random() - 0.5) * 0.8, life: 4.5, size: 0.018 + Math.random() * 0.014, spin: 7, col: [[2, 0.3, 0.3], [2, 1.5, 0.2], [0.3, 0.9, 2], [0.4, 1.8, 0.5], [1.8, 0.5, 1.6]][(Math.random() * 5) | 0], cell: 15 });
    },

    draw(ctx, S) {
      const H = c7.hud;
      if (S.phase === "walk" || S.phase === "cake") {
        if (S.phase === "cake" && S.out < 6 && S.cakeT > 1) H.hint(ctx, "SPATIE = blazen");
        return;
      }
      const alt = Math.max(0, S.p.y - S.land.H.at(S.p.x, S.p.z));
      H.panel(ctx, 12, 12, 118, 66, 0.5);
      H.text(ctx, `${Math.round(S.v * 3.6)}`, 74, 42, 26, "#fff", "right", 800);
      H.text(ctx, "km/u", 80, 42, 11, "#c9c5bd", "left");
      H.text(ctx, `${Math.round(alt)} m boven de grond`, 71, 66, 10, alt < 25 && S.phase === "fly" ? "#ff8a7a" : "#c9c5bd");
      H.panel(ctx, 12, 84, 118, 26, 0.5);
      for (let i = 0; i < LIVES; i++) {
        ctx.globalAlpha = i < S.lives ? 1 : 0.25;
        H.text(ctx, "🪂", 38 + i * 32, 103, 15);
      }
      ctx.globalAlpha = 1;
      H.bar(ctx, G.W - 168, 28, 148, `NAAR DE TAART nog ${Math.max(0, Math.round(S.J.end + S.p.z))} m`, -S.p.z / S.J.end, "#c9a46a");
      H.panel(ctx, G.W - 176, 50, 164, 24, 0.5);
      H.text(ctx, `🎈 ${S.got} / ${S.gates.length} ringen`, G.W - 94, 67, 12);
      if (S.phase === "edge") return H.hint(ctx, "SPATIE = springen");
      if (S.phase === "fly") {
        if (S.low && Math.sin(S.t * 22) > -0.2) H.text(ctx, "↓ OMHOOG!", G.W / 2, 96, 24, "#ff5a48");
        // arrow to the next ring
        const g = S.gates[S.gate];
        if (g) {
          const v = new c7.T.Vector3(g.x, g.y, g.z).project(S.cam);
          if (v.z < 1) {
            const x = c7.clamp((v.x * 0.5 + 0.5) * G.W, 60, G.W - 60);
            const y = c7.clamp((-v.y * 0.5 + 0.5) * G.H, 60, G.H - 70);
            const d = -(g.z - S.p.z);
            if (d > 60) {
              ctx.strokeStyle = "rgba(255,216,115,0.9)";
              ctx.lineWidth = 2;
              ctx.beginPath();
              ctx.arc(x, y, 13, 0, 7);
              ctx.stroke();
              H.text(ctx, `${Math.round(d)} m`, x, y + 28, 11, "#ffd873");
            }
          }
        }
        if (S.t < 14) H.hint(ctx, "← → draaien  ·  ↑ duiken  ·  ↓ afvlakken");
        else if (-S.p.z > 2790) H.hint(ctx, "SPATIE = parachute trekken!");
      } else if (S.phase === "canopy") {
        const dx = S.goal.x - S.p.x;
        const dz = S.goal.z - S.p.z;
        H.panel(ctx, G.W / 2 - 55, 14, 110, 60, 0.5);
        ctx.save();
        ctx.translate(G.W / 2, 38);
        ctx.rotate(Math.atan2(dx, -dz) + S.yaw);
        ctx.fillStyle = "#ffd873";
        ctx.beginPath();
        ctx.moveTo(0, -17);
        ctx.lineTo(10, 11);
        ctx.lineTo(0, 5);
        ctx.lineTo(-10, 11);
        ctx.fill();
        ctx.restore();
        H.text(ctx, `🎂 ${Math.round(Math.hypot(dx, dz))} m`, G.W / 2, 68, 12);
        H.hint(ctx, "← → sturen  ·  ↑ sneller dalen  ·  spatie = remmen vlak boven de grond");
      }
    },
    status: (S) => (S.phase === "cake" ? "Verjaardag!" : `Wingsuit · ${S.got}/${S.gates.length} ringen`),
  });
})();
