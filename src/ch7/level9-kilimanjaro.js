// Chapter 7, level 9 (59 years): up Kilimanjaro. Breathe, climb, balance, and do not walk off the ridge.
(() => {
  const c7 = G.c7;
  const LIVES = 3;
  const EYE = 1.66;
  const CYCLE = 2.7; // one breath
  const ROCKS = [58, 96, 132];

  G.c7level9 = c7.level({
    title: "Level 9: De Kilimanjaro (59 jaar)",
    intro: `"Op mijn zestigste sta ik nergens meer boven," zei je. Dus nu het nog kan: <b>5895 meter</b>. Henk mag ook mee.<br>
      <b>↑</b> lopen · <b>← →</b> opzij. De lucht is ijl: druk op <b>spatie</b> als de ademcirkel <b>groen</b> is, anders val je flauw.<br>
      IJswand: <b>← →</b> om en om hakken, <b>↓</b> schuilen voor vallend ijs. Ladder: hou je evenwicht met <b>← →</b>.`,
    next: "c7level10",
    needs: { tex: ["scree", "rock", "snow", "ice", "leather", "fabric", "wood"], packs: ["level9"], sky: "kili" },
    fov: 72,
    near: 0.05,
    far: 9000,

    build(S) {
      const T = c7.T;
      c7.light(S, { sky: "kili", rot: (145 * Math.PI) / 180, density: 0.00022, sunI: 5.2, envI: 1.25, expo: 1.18, shadowSize: 26, ground: [0.62, 0.64, 0.68] });
      S.dens = 0.00022;
      S.fog0 = S.scene.fog.color.clone();
      const J = c7.pack("level9").json;
      S.J = J;
      S.low = new c7.Path(J.low);
      S.up = new c7.Path(J.up);
      const mat = c7.terrainMat({ layers: [{ tex: "scree", uv: 0.26, far: 0.2 }, { tex: "rock", uv: 0.17, far: 0.25, side: true, tint: [0.72, 0.66, 0.62] }, { tex: "snow", uv: 0.3, far: 0.15 }, { tex: "ice", uv: 0.28, far: 0.3, side: true }], bump: 1.2 });
      S.land = c7.terrain(S, J.h, { mat, block: 50, shadow: true });
      const H = S.land.H;
      S.lods = [];
      const o = (l) => ({ pack: "level9", lod: l, max: l, cell: 30 });
      c7.dressLand(S, J.items, { lava1: o(170), lava2: o(170), lava3: o(170), gletsjer1: { ...o(600), cell: 200 }, gletsjer2: { ...o(600), cell: 200 } });
      const add = (n, x, y, z, ry = 0) => {
        const m = c7.model("level9", n);
        m.position.set(x, y, z);
        m.rotation.y = ry;
        m.traverse((q) => q.isMesh && (q.castShadow = q.receiveShadow = true));
        S.scene.add(m);
        return m;
      };
      const W = J.wall;
      add("ijswand", W.x, W.y - 0.2, W.z - 0.4);
      add("ijspegels", W.x, W.y + W.h + 0.1, W.z + 1.2);
      const q = {};
      const onUp = (n, s, d, ry = 0, dy = 0) => {
        S.up.at(s, d, q);
        return add(n, q.x, q.y + dy, q.z, q.yaw + ry);
      };
      S.lad = onUp("ladder", J.crev.s, 0, 0, 0.12);
      onUp("topbord", J.top + 5, 0.4, 0, -0.2);
      // little flags show the way over the ridge
      const fl = [];
      for (let s = 4, i = 0; s < J.top - 4; s += 11, i++) {
        if (Math.abs(s - J.crev.s) < 7) continue;
        S.up.at(s, i % 2 ? 1.75 : -1.75, q);
        fl.push(c7.mtx(q.x, H.at(q.x, q.z), q.z, q.yaw + i, 1));
      }
      for (let s = 14, i = 0; s < J.low.p.length / 3 - 12; s += 22, i++) {
        S.low.at(s, i % 2 ? 2 : -2, q);
        fl.push(c7.mtx(q.x, H.at(q.x, q.z), q.z, q.yaw + i, 1));
      }
      S.scene.add(c7.instances(c7.model("level9", "vlaggetje"), fl));
      S.low.at(3, -6, q);
      add("tentje", q.x, H.at(q.x, q.z), q.z, 0.8);
      S.low.at(-2, 5, q);
      add("tentje", q.x, H.at(q.x, q.z), q.z, -0.5);

      S.roll = ROCKS.map((s) => ({ s, m: add("lava1", 0, -500, 0), on: 0, d: 0 }));
      S.pals = [["gids", 6.5, 0.5], ["maat", 9.5, -0.6]].map(([n, ds, d], i) => {
        const m = add(n, 0, 0, 0);
        const g = (k) => m.getObjectByName(n + "_" + k);
        return { m, ds, d, i, armL: g("armL"), armR: g("armR"), legL: g("legL"), legR: g("legR"), ph: i * 2, x: null };
      });
      S.me = new T.Group();
      S.scene.add(S.me);
      S.me.add(S.cam);
      const arm = (n) => {
        const m = c7.model("level9", n);
        m.traverse((x) => x.isMesh && ((x.frustumCulled = false), (x.castShadow = x.receiveShadow = true)));
        S.cam.add(m);
        return m;
      };
      S.pR = arm("stok_rechts");
      S.pL = arm("stok_links");
      S.aR = arm("bijl_rechts");
      S.aL = arm("bijl_links");
      S.fx = new c7.Particles(S, { max: 520, img: c7.pack("common").img.sprites, grid: 4, near: 0.35 });
      S.snow = c7.weather(S, { n: 5200, box: 24, snow: true, size: 0.016, a: 0.85, streak: 0.018, col: [1.15, 1.18, 1.25] });
      S.ice = Array.from({ length: 5 }, () => ({ m: add("lava3", 0, -500, 0), on: 0 }));
      this.reset(S);
      this.idle(0, S, 0);
    },

    reset(S) {
      Object.assign(S, { phase: "low", s: 4, d: 0, v: 0, step: 0, o2: 1, br: 0, brDone: false, brGood: 0, lives: LIVES, back: 0, h: 0, side: 0, swL: 0, swR: 0, slip: 0, fall: 0, iceT: 4, warn: 0, duck: 0, bal: 0, bv: 0, lp: 0, storm: 0, gust: 0, gT: 3, said: {}, pit: 0, yawX: 0, man: 0, goal: 0, gGoal: 0, gLen: 0 });
      S.pals.forEach((p) => (p.x = null));
      S.roll.forEach((r) => ((r.on = 0), (r.m.position.y = -500)));
      S.fx.clear();
    },

    begin(S) {
      this.reset(S);
      c7.hud.say("Pole pole", "“Langzaam, langzaam,” zegt de gids", 2800);
    },

    path: (S) => (S.phase === "low" ? S.low : S.up),

    // guide and Henk walk in front
    pals(dt, S, t) {
      const P = this.path(S);
      const J = S.J;
      S.pals.forEach((p) => {
        let s = S.s + p.ds;
        let vis = true;
        if (S.phase === "low") vis = s < S.low.len - 3;
        else if (S.phase === "wall") {
          s = 5 + p.i * 2;
        } else {
          // they wait on the other side of the crevasse and at the top
          const a = J.crev.s + J.crev.w + 2.4 + p.i * 1.7;
          const b = J.crev.s - J.crev.w - 2;
          if (S.s < b + 1 && s > b) s = a;
          else if (S.phase === "ladder") s = a;
          s = Math.min(s, J.top + 0.5 + p.i * 1.2);
        }
        const pp = S.phase === "wall" ? S.up : P;
        const top = S.phase !== "low" && s >= J.top;
        const d = top ? (p.i ? -2.6 : 2.8) : p.d + Math.sin(t * 0.4 + p.i) * 0.2;
        const q = pp.at(s, d, (p.q ||= {}));
        const y = top ? S.land.H.at(q.x, q.z) : q.y;
        if (p.x === null || !vis || Math.hypot(q.x - p.x, q.z - p.z) > 14) [p.x, p.z] = [q.x, q.z];
        const mv = Math.hypot(q.x - p.x, q.z - p.z) / Math.max(dt, 1e-3);
        p.x = c7.ease(p.x, q.x, 4, dt);
        p.z = c7.ease(p.z, q.z, 4, dt);
        p.v = c7.ease(p.v || 0, Math.min(3, mv), 4, dt);
        p.ph += dt * (1.2 + p.v * 1.5);
        const a = Math.sin(p.ph * 2.2) * Math.min(1, p.v / 1.4);
        p.m.visible = vis;
        p.m.position.set(p.x, y - 0.02 + Math.abs(a) * 0.03, p.z);
        const face = top || S.phase === "wall" || S.phase === "ladder" || p.v < 0.2;
        const w = face ? Math.atan2(-(S.me.position.x - p.x), -(S.me.position.z - p.z)) : q.yaw;
        p.yaw = (p.yaw ?? w) + Math.atan2(Math.sin(w - (p.yaw ?? w)), Math.cos(w - (p.yaw ?? w))) * (1 - Math.exp(-dt * 4));
        p.m.rotation.set(-0.06 * Math.min(1, p.v), p.yaw, a * 0.03, "YXZ");
        const cheer = S.ended?.win;
        if (p.legL) p.legL.rotation.x = a * 0.5;
        if (p.legR) p.legR.rotation.x = -a * 0.5;
        if (p.armL) p.armL.rotation.x = cheer ? 2.0 + Math.sin(t * 8 + p.i) * 0.3 : -a * 0.45;
        if (p.armR) p.armR.rotation.x = cheer ? 2.0 + Math.sin(t * 9 + p.i) * 0.3 : a * 0.45;
      });
    },

    air(dt, S, t) {
      // storm, snow and thin air
      const a = S.phase === "low" || S.phase === "wall" ? 0.12 : S.phase === "ladder" ? 0.28 : c7.smooth(78, 120, S.s) * (1 - c7.smooth(S.J.top - 46, S.J.top - 12, S.s));
      S.storm = c7.ease(S.storm, Math.max(0.12, a), 0.7, dt);
      const st = c7.smooth(0.25, 1, S.storm);
      const f = S.scene.fog;
      f.density = S.dens + st * 0.052;
      f.color.copy(S.fog0).lerp(new c7.T.Color(0.42, 0.45, 0.49), Math.min(1, st * 1.8));
      S.sky.material.uniforms.over.value.set(0.42, 0.45, 0.49, Math.min(1, st * 1.4));
      S.sun.intensity = 5.2 * (1 - st * 0.88);
      S.scene.environmentIntensity = 1.25 - st * 0.35;
      S.snow.U.amt.value = 0.10 + st * 0.9;
      const w = S.gust;
      S.snow.update(dt, { x: 2.5 + w * 8 * st + st * 5, y: -1.6 - st, z: 1 + st * 5 }, { x: 0, y: 0, z: -S.v });
      S.fx.update(dt);
      S.lods.forEach((g) => g.lod(S.me.position));
      const low = c7.smooth(0.42, 0.05, S.o2);
      const u = c7.post.u;
      u.tunnel.value = c7.ease(u.tunnel.value, low * 0.85, 3, dt);
      u.dizzy.value = c7.ease(u.dizzy.value, low * 0.8, 3, dt);
      u.sat.value = 1.12 - low * 0.5;
      // breath clouds
      if (S.brGood > 0) S.brGood -= dt;
    },

    puff(S, n = 9) {
      const f = new c7.T.Vector3();
      S.cam.getWorldDirection(f);
      const p = new c7.T.Vector3();
      S.cam.getWorldPosition(p);
      for (let i = 0; i < n; i++) S.fx.add({ x: p.x + f.x * 0.4, y: p.y - 0.12, z: p.z + f.z * 0.4, vx: f.x * (0.7 + Math.random()) + S.storm * 1.5, vy: 0.12 + Math.random() * 0.2, vz: f.z * (0.7 + Math.random()), life: 1.1 + Math.random() * 0.6, size: 0.05, grow: 0.30, a: 0.13, drag: 1.2, col: [1.3, 1.32, 1.38], cell: (Math.random() * 4) | 0 });
    },

    breath(dt, S, walk) {
      S.br += dt / CYCLE;
      if (S.br > 1.12) {
        if (!S.brDone) S.o2 = Math.max(0, S.o2 - 0.05);
        S.br = 0;
        S.brDone = false;
      }
      const thin = S.phase === "low" ? 1 : 1.08;
      S.o2 = c7.clamp(S.o2 - dt * (walk ? 0.056 * thin : 0.012), 0, 1);
      if (!walk && S.o2 < 0.5) S.o2 += dt * 0.03;
      if (S.o2 <= 0 && !S.ended) G.c7level9.lose("Hoogteziekte. Je valt flauw en de dragers brengen je naar beneden. Blijf rustig ademen met spatie, en sta stil als het zwart wordt voor je ogen.", 1.4);
    },

    action(S) {
      if (S.phase === "wall" || S.phase === "ladder" || S.brDone) return;
      S.brDone = true;
      if (S.br > 0.70) {
        S.o2 = Math.min(1, S.o2 + 0.22);
        S.brGood = 0.5;
        this.puff(S, 12);
      } else {
        S.o2 = Math.max(0, S.o2 - 0.06);
        S.brBad = 0.5;
        this.puff(S, 4);
      }
    },

    dir(S, dx, dy, repeat) {
      if (S.phase !== "wall" || !dx || repeat || S.man > 0 || S.slip > 0) return;
      if ((dx > 0 ? S.swR : S.swL) > 0.25) return;
      if (dx > 0) S.swR = 1;
      else S.swL = 1;
      if (dx === S.side) {
        // twice the same axe: it breaks out
        S.slip = 0.7;
        S.shake = 1;
        c7.hud.say("Uitgegleden!", "Om en om: links, rechts, links…", 1000, "#ff8a7a");
        return;
      }
      S.side = dx;
      S.goal = Math.min(S.J.wall.h + 0.2, (S.goal || 0) + 0.66);
      S.shake = Math.max(S.shake, 0.3);
      const p = S.me.position;
      for (let i = 0; i < 9; i++) S.fx.add({ x: p.x + dx * 0.28 + (Math.random() - 0.5) * 0.2, y: p.y + 0.35, z: p.z - 0.75, vx: (Math.random() - 0.5) * 2, vy: Math.random() * 1.2, vz: 0.6 + Math.random() * 1.4, life: 0.7, size: 0.012 + Math.random() * 0.03, grav: 8, col: [1.2, 1.4, 1.5], cell: 15 });
    },

    hurt(S, why, to) {
      S.lives--;
      S.why = why;
      S.back = 1.7;
      S.to = to;
      S.shake = 1.6;
      c7.flash(0.9, 0.95, 1, 0.5);
      c7.hud.say("AAH!", why, 1600, "#ff8a7a");
    },

    // eyes, arms and poles
    view(dt, S, t) {
      const J = S.J;
      const st = S.step * Math.PI * 2;
      const cam = S.cam;
      const w = Math.min(1, S.v / 2);
      const walk = S.phase === "low" || S.phase === "up" || S.phase === "storm";
      S.pR.visible = S.pL.visible = walk;
      S.aR.visible = S.aL.visible = S.phase === "wall";
      const lean = S.gust * S.storm * 0.10;
      if (walk) {
        const P = this.path(S);
        const q = P.at(S.s, S.d, (S.q ||= {}));
        S.me.position.set(q.x, q.y + EYE + Math.abs(Math.sin(st)) * 0.045 * w - S.man * 0.5, q.z);
        S.yawX = c7.ease(S.yawX, -P.curv(S.s + 5) * 5, 2, dt);
        S.me.rotation.y = q.yaw + S.yawX;
        S.pit = c7.ease(S.pit, q.pitch * 0.55 - 0.10 - (S.o2 < 0.35 ? 0.10 : 0), 2, dt);
        cam.rotation.set(S.pit + Math.sin(st * 2) * 0.006 * w, 0, Math.sin(st) * 0.012 * w - lean, "YXZ");
        const sw = Math.sin(st);
        S.pR.position.set(0.33, -0.36 + Math.max(0, sw) * 0.06 * w, -0.50 - sw * 0.12 * w);
        S.pR.rotation.set(0.32 + sw * 0.26 * w, 0.05, -0.10);
        S.pL.position.set(-0.33, -0.36 + Math.max(0, -sw) * 0.06 * w, -0.50 + sw * 0.12 * w);
        S.pL.rotation.set(0.32 - sw * 0.26 * w, -0.05, 0.10);
      } else if (S.phase === "wall") {
        const W = J.wall;
        const up = c7.smooth(W.h - 0.6, W.h + 0.2, S.h);
        S.me.position.set(W.x, W.y + EYE + S.h * 0.985 + up * 0.5, W.z + 2.45 - up * 2.6 - S.man * 3.4);
        S.me.rotation.y = 0;
        cam.rotation.set(0.42 - S.duck * 0.75 - up * 0.45 + Math.sin(t * 1.3) * 0.01, Math.sin(t * 0.5) * 0.03, S.side * 0.035, "YXZ");
        for (const [m, e, k] of [[S.aR, 1, S.swR], [S.aL, -1, S.swL]]) {
          const b = k > 0 ? Math.sin(k * Math.PI) : 0;
          const hi = S.side === e ? 0.12 : -0.06;
          m.position.set(e * (0.27 - S.duck * 0.08), -0.10 + hi + b * 0.10 - S.duck * 0.12, -0.52 + b * 0.26);
          m.rotation.set(-0.30 + b * 0.95, e * -0.05, e * -0.10);
        }
      } else {
        const a = J.crev.s - J.crev.w - 1.2;
        const q = S.up.at(a + S.lp, S.bal * 0.16, (S.q ||= {}));
        const mid = S.up.at(J.crev.s, 0, (S.q2 ||= {}));
        S.me.position.set(q.x, mid.y + 0.16 + EYE + Math.abs(Math.sin(st)) * 0.03, q.z);
        S.me.rotation.y = mid.yaw;
        cam.rotation.set(-0.62 + Math.sin(st * 2) * 0.01, 0, -S.bal * 0.42, "YXZ");
      }
      S.swL = Math.max(0, S.swL - dt * 3.4);
      S.swR = Math.max(0, S.swR - dt * 3.4);
    },

    idle(t, S, dt) {
      S.man = 0;
      this.view(dt, S, t);
      S.cam.rotation.y = Math.sin(t * 0.22) * 0.6;
      this.pals(dt, S, t);
      this.air(dt, S, t);
    },

    rocks(dt, S) {
      if (S.phase !== "low") return;
      for (const r of S.roll) {
        if (!r.on && r.s - S.s < 17 && r.s > S.s) {
          r.on = 1;
          r.d = 17;
          r.v = 4;
          c7.hud.say("STEENSLAG!", "Stop of loop snel door", 1700, "#ff8a7a");
        }
        if (r.on === 1) {
          r.v += dt * 1.2;
          r.d -= r.v * dt;
          const q = S.low.at(r.s, r.d, {});
          const y = S.land.H.at(q.x, q.z);
          r.m.position.set(q.x, y + 0.45 + Math.abs(Math.sin(r.d * 1.1)) * 0.5, q.z);
          r.m.rotation.set(0, q.yaw, r.d * 1.3, "YXZ");
          r.m.scale.setScalar(1.15);
          if (Math.random() < dt * 30) S.fx.add({ x: q.x, y: y + 0.2, z: q.z, vy: 0.5, life: 1, size: 0.3, grow: 1, a: 0.35, col: [0.7, 0.62, 0.55], cell: 13 });
          if (Math.abs(r.s - S.s) < 1.15 && Math.abs(r.d - S.d) < 1.0 && S.back <= 0) this.hurt(S, "Geraakt door een rotsblok", () => (S.s = Math.max(4, r.s - 12)));
          if (r.d < -24) {
            r.on = 2;
            r.m.position.y = -500;
          }
        }
      }
    },

    update(dt, S, t) {
      const H = G.held;
      const u = c7.post.u;
      const J = S.J;
      const ix = (H.right ? 1 : 0) - (H.left ? 1 : 0);
      this.pals(dt, S, t);
      this.air(dt, S, t);
      this.rocks(dt, S);
      if (S.back > 0) {
        S.back -= dt;
        S.v = 0;
        if (S.fall) {
          S.fall += dt;
          S.me.position.y -= S.fall * S.fall * 9 * dt;
          S.me.position.x += S.fdir * dt * 2.5;
          S.cam.rotation.z += S.fdir * -dt * 1.2;
          S.cam.rotation.x -= dt * 0.6;
        }
        u.fade.value = c7.smooth(0.9, 0.3, S.back);
        if (S.back <= 0) {
          if (S.lives <= 0) return G.c7level9.lose(`${S.why}. De gids heeft genoeg gezien en brengt je terug naar het kamp.`, 0.3);
          S.fall = 0;
          S.to?.();
          S.o2 = Math.max(S.o2, 0.6);
          S.d = 0;
          S.br = 0;
          this.view(dt, S, t);
          c7.hud.say(`Nog ${S.lives} ${S.lives === 1 ? "kans" : "kansen"}`, S.why, 1600, "#ffd873");
        }
        return;
      }
      u.fade.value = Math.max(0, u.fade.value - dt * 1.8);
      S.brBad = Math.max(0, (S.brBad || 0) - dt);

      if (S.phase === "low" || S.phase === "up") {
        const P = this.path(S);
        const go = H.up;
        const weak = c7.smooth(0.12, 0.45, S.o2);
        S.v = c7.ease(S.v, go ? 3.5 * (0.45 + 0.55 * weak) : 0, 3, dt);
        S.s += S.v * dt;
        const p0 = S.step;
        S.step += S.v * dt * 0.62;
        if (Math.floor(p0 * 2) !== Math.floor(S.step * 2) && S.v > 0.5) {
          const q = P.at(S.s + 0.3, S.d + (Math.floor(S.step * 2) % 2 ? 0.15 : -0.15), {});
          for (let i = 0; i < 3; i++) S.fx.add({ x: q.x, y: q.y + 0.05, z: q.z, vx: (Math.random() - 0.5) * 0.6, vy: 0.4, vz: (Math.random() - 0.5) * 0.6, life: 0.6, size: 0.10, grow: 0.4, a: 0.35, col: S.phase === "low" ? [0.75, 0.66, 0.58] : [1.2, 1.22, 1.28], cell: 13 });
        }
        this.breath(dt, S, S.v > 0.6);
        // wind on the ridge
        S.gT -= dt;
        if (S.gT < 0) {
          S.gT = 3.4 + Math.random() * 2.6;
          S.gGoal = S.storm > 0.4 ? (Math.random() < 0.5 ? -1 : 1) * (0.7 + Math.random() * 0.45) : 0;
          if (S.gGoal) c7.hud.say(S.gGoal > 0 ? "Windvlaag →" : "← Windvlaag", "Stuur tegen!", 1100, "#cfe6ff");
          S.gLen = 1.7;
        }
        S.gLen = (S.gLen || 0) - dt;
        S.gust = c7.ease(S.gust, S.gLen > 0 ? S.gGoal || 0 : 0, 2.4, dt);
        S.d += (ix * 1.7 + S.gust * 1.45) * dt;
        const lim = S.phase === "low" ? 1.7 : 99;
        S.d = c7.clamp(S.d, -lim, lim);
        this.view(dt, S, t);
        if (S.phase === "up" && Math.abs(S.d) > 2.5) {
          S.fall = 0.3;
          S.fdir = Math.sign(S.d);
          return this.hurt(S, "Van de graat gegleden", () => (S.s = Math.max(1, S.s - 8)));
        }
        if (S.phase === "low" && S.s > S.low.len - 3.4) {
          S.phase = "wall";
          S.h = S.goal = 0;
          S.side = 0;
          S.man = 1;
          S.v = 0;
          c7.hud.say("De ijswand", "Om en om ← en → om te hakken", 2800, "#8ad4ff");
        }
        if (S.phase === "up") {
          const a = J.crev.s - J.crev.w - 1.2;
          if (S.s > a && S.s < J.crev.s) {
            S.phase = "ladder";
            S.lp = 0;
            S.bal = 0.05;
            S.bv = 0;
            S.v = 0;
            c7.hud.say("De ladder", "Kijk niet naar beneden. ↑ lopen, ← → evenwicht", 3000, "#8ad4ff");
          }
          if (S.s > 84 && !S.said.st) {
            S.said.st = 1;
            c7.hud.say("Sneeuwstorm!", "Volg de oranje vlaggetjes, blijf op de graat", 3000, "#cfe6ff");
          }
          if (S.s > J.top - 60 && !S.said.top) {
            S.said.top = 1;
            c7.hud.say("Daar is de top!", "Nog even doorademen", 2400, "#ffd873");
          }
          if (S.s > J.top) {
            c7.hud.say("5895 METER!", "Je staat op het dak van Afrika", 4200, "#ffd873");
            G.c7level9.win(5);
          }
        }
      } else if (S.phase === "wall") {
        S.man = Math.max(0, S.man - dt * 1.4);
        S.slip = Math.max(0, S.slip - dt);
        if (S.slip > 0) S.goal = Math.max(0, S.goal - dt * 1.5);
        S.duck = c7.ease(S.duck, H.down ? 1 : 0, 9, dt);
        S.h = c7.ease(S.h, S.goal || 0, 7, dt);
        S.o2 = Math.min(1, S.o2 + dt * 0.02);
        // falling ice
        if (S.h > 1.5 && S.h < J.wall.h - 1.5) S.iceT -= dt;
        if (S.iceT < 0) {
          S.iceT = 4.2 + Math.random() * 2.2;
          S.warn = 1.35;
          c7.hud.say("VALLEND IJS!", "Houd ↓ ingedrukt", 1250, "#ff8a7a");
          S.ice.forEach((c, i) => Object.assign(c, { on: 1, x: J.wall.x + (i - 2) * 0.55 + (Math.random() - 0.5) * 0.4, y: S.me.position.y + 11 + i * 1.4, z: J.wall.z + 1.75 + Math.random() * 0.4, v: 0, r: Math.random() * 6 }));
        }
        if (S.warn > 0) {
          S.warn -= dt;
          if (S.warn <= 0 && S.duck < 0.55) {
            S.goal = Math.max(0, S.goal - 2.2);
            S.o2 = Math.max(0.1, S.o2 - 0.12);
            S.shake = 1.7;
            c7.flash(0.85, 0.95, 1, 0.5);
            c7.hud.say("Boem, op je helm", "Je glijdt een stuk terug", 1200, "#ff8a7a");
          }
        }
        for (const c of S.ice)
          if (c.on) {
            c.v += 9.8 * dt;
            c.y -= c.v * dt;
            c.r += dt * 6;
            c.m.position.set(c.x, c.y, c.z);
            c.m.rotation.set(c.r, c.r * 0.7, 0);
            c.m.scale.setScalar(0.28);
            if (c.y < J.wall.y - 3) {
              c.on = 0;
              c.m.position.y = -500;
            }
          }
        this.view(dt, S, t);
        if (S.h > J.wall.h - 0.05) {
          S.phase = "up";
          S.s = 0.6;
          S.d = 0;
          S.br = 0;
          S.pit = 0;
          c7.hud.say("Over de rand!", "Voorzichtig, daar is een gletsjerspleet", 2600, "#a9e59a");
        }
      } else {
        // balance: the further you lean, the harder it pulls
        const go = H.up;
        S.v = c7.ease(S.v, go ? 1.15 : 0, 5, dt);
        S.lp += S.v * dt;
        S.step += S.v * dt * 0.8;
        S.bv += (S.bal * 2.1 + Math.sin(t * 1.3) * 0.36 + Math.sin(t * 2.9 + 1) * 0.30 * (0.4 + S.v) + ix * 2.7) * dt;
        S.bv *= Math.exp(-dt * 1.7);
        S.bal += S.bv * dt;
        this.view(dt, S, t);
        if (Math.abs(S.bal) >= 1) {
          S.fall = 0.3;
          S.fdir = Math.sign(S.bal);
          this.hurt(S, "Van de ladder gevallen. Goed dat je aan een touw zit", () => {
            S.lp = 0;
            S.bal = 0.05;
            S.bv = 0;
          });
          return;
        }
        if (S.lp > J.crev.w * 2 + 2.6) {
          S.s = J.crev.s + J.crev.w + 1.5;
          S.phase = "up";
          S.br = 0;
          S.o2 = Math.max(S.o2, 0.7);
          c7.hud.say("Knap!", "Henk is trots op je", 1600, "#a9e59a");
        }
      }
    },

    after(dt, S, over) {
      const t = c7.U.time.value;
      this.pals(dt, S, t);
      this.air(dt, S, t);
      if (S.ended.win) {
        S.v = c7.ease(S.v, 0, 2, dt);
        S.s += S.v * dt;
        S.d = c7.ease(S.d, 0, 1, dt);
        S.o2 = Math.min(1, S.o2 + dt * 0.4);
        S.step += S.v * dt * 0.6;
        this.view(dt, S, t);
        S.pR.visible = S.pL.visible = over < 1.2;
        // look at the sign, then out over the clouds towards the sun
        S.cam.rotation.y = c7.smooth(2, 4.6, over) * 1.0;
        S.cam.rotation.x = 0.05;
      } else {
        S.man = Math.min(1.9, S.man + dt * 1.6);
        S.v = 0;
        if (S.phase !== "wall") this.view(dt, S, t);
        S.cam.rotation.z += over * 0.5;
      }
    },

    draw(ctx, S) {
      const H = c7.hud;
      const J = S.J;
      const y = S.phase === "low" ? S.low.at(S.s, 0, {}).y : S.phase === "wall" ? J.wall.y + S.h : S.up.at(S.s, 0, {}).y;
      const y1 = S.up.at(J.top, 0, {}).y;
      H.bar(ctx, 24, 28, 130, `ZUURSTOF ${Math.round(S.o2 * 100)}%`, S.o2, S.o2 > 0.4 ? "#8ad4ff" : "#ffb040", S.o2 < 0.3);
      H.bar(ctx, G.W - 168, 28, 148, `HOOGTE ${Math.round(5895 - (y1 - y) * 4.2)} m · top 5895 m`, c7.clamp(y / y1, 0, 1), "#c9a46a");
      H.panel(ctx, 16, 50, 146, 26);
      for (let i = 0; i < LIVES; i++) {
        ctx.globalAlpha = i < S.lives ? 1 : 0.25;
        H.text(ctx, "🥾", 40 + i * 32, 69, 15);
      }
      ctx.globalAlpha = 1;
      if (S.phase === "low" || S.phase === "up") {
        // breathing circle
        const x = G.W / 2;
        const yy = G.H - 92;
        const R = 34;
        const k = Math.min(1, S.br);
        const green = S.br > 0.70 && !S.brDone;
        ctx.lineWidth = 4;
        ctx.strokeStyle = "rgba(0,0,0,0.35)";
        ctx.beginPath();
        ctx.arc(x, yy, R + 1, 0, 7);
        ctx.stroke();
        ctx.lineWidth = 9;
        ctx.strokeStyle = "rgba(110,215,120,0.30)";
        ctx.beginPath();
        ctx.arc(x, yy, R - 5, 0, 7);
        ctx.stroke();
        ctx.fillStyle = S.brGood > 0 ? "rgba(140,235,150,0.65)" : S.brBad > 0 ? "rgba(255,90,70,0.55)" : green ? "rgba(120,230,130,0.60)" : "rgba(190,220,255,0.30)";
        ctx.beginPath();
        ctx.arc(x, yy, Math.max(3, R * k), 0, 7);
        ctx.fill();
        H.text(ctx, S.brDone ? (S.brBad > 0 ? "te vroeg" : "uit") : green ? "SPATIE" : "in", x, yy + 5, 12, "#fff");
        if (S.o2 < 0.3) H.text(ctx, "Sta stil en adem!", x, yy - 48, 16, "#ff8a7a");
        if (S.t < 12) H.hint(ctx, "↑ lopen  ·  spatie als de cirkel groen is");
      } else if (S.phase === "wall") {
        const e = S.side >= 0 ? -1 : 1;
        H.text(ctx, e < 0 ? "←" : "→", G.W / 2 + e * 90, G.H - 90, 46, S.warn > 0 ? "rgba(255,255,255,0.35)" : "#ffd873");
        if (S.warn > 0) H.text(ctx, "↓", G.W / 2, G.H - 90, 52, Math.sin(S.t * 24) > 0 ? "#ff5a48" : "#fff");
        H.text(ctx, `nog ${Math.max(0, J.wall.h - S.h).toFixed(0)} m`, G.W / 2, G.H - 60, 13);
        H.hint(ctx, "← → om en om hakken  ·  ↓ schuilen voor ijs");
      } else {
        const w = 220;
        const x = G.W / 2 - w / 2;
        const yy = G.H - 74;
        H.panel(ctx, x - 8, yy - 10, w + 16, 30, 0.6);
        const g = ctx.createLinearGradient(x, 0, x + w, 0);
        g.addColorStop(0, "#ff5a48");
        g.addColorStop(0.3, "#ffd873");
        g.addColorStop(0.5, "#7fd18a");
        g.addColorStop(0.7, "#ffd873");
        g.addColorStop(1, "#ff5a48");
        ctx.fillStyle = g;
        ctx.fillRect(x, yy, w, 9);
        ctx.fillStyle = "#fff";
        ctx.fillRect(x + w / 2 + (S.bal * w) / 2 - 3, yy - 6, 6, 21);
        H.hint(ctx, S.bal > 0.3 ? "← tegenhouden!" : S.bal < -0.3 ? "→ tegenhouden!" : "↑ rustig lopen  ·  ← → evenwicht");
      }
    },
    status: (S) => `Kilimanjaro · zuurstof ${Math.round(S.o2 * 100)}%`,
  });
})();
