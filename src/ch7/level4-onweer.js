// Chapter 7, level 4 (54 years): a thunderstorm on the motorway.
(() => {
  const c7 = G.c7;
  const LANES = [3.6, 0, -3.6];
  const LIVES = 3;
  const END = 4150;

  G.c7level4 = c7.level({
    title: "Level 4: Onweer op de snelweg (54 jaar)",
    intro: `Op weg naar huis barst de hemel open. Nog vier kilometer tot het <b>tankstation</b>.<br>
      <b>↑</b> gas · <b>↓</b> remmen · <b>← →</b> sturen · <b>spatie</b> = vizier schoonvegen.<br>
      Vrachtwagens gooien een muur van water op. Met meer dan 90 door een <b>plas</b>? Dan verlies je de grip. Let op de borden!`,
    next: "c7level5",
    needs: { tex: ["asphalt", "grass", "leather", "fabric", "bark", "concrete"], packs: ["bike", "level4", "flora", "cars"], sky: "storm" },
    fov: 66,
    far: 4000,

    build(S) {
      const T = c7.T;
      c7.light(S, { sky: "storm", density: 0.0024, sunI: 0.55, envI: 1.25, expo: 1.15, shadow: false, disc: 0, ground: [0.1, 0.11, 0.08], horizon: true });
      S.fogBase = S.scene.fog.density;
      S.fogCol = S.scene.fog.color.clone();
      S.envBase = S.scene.environmentIntensity;
      const J = c7.pack("level4").json;
      const path = (S.path = new c7.Path(J.road));
      const tar = c7.terrainMat({ layers: [{ tex: "asphalt", uv: 0.45, far: 0.21, tint: [0.95, 0.97, 1.0] }, { tex: "grass", uv: 0.4, far: 0.13 }, { tex: "concrete", uv: 0.5 }], sv: false, extra: "float pl = texture2D(tc0, vWp.xz * 0.021).g * 4.0 + texture2D(tc0, vWp.xz * 0.11).g * 2.0; pl = W.x * smoothstep(0.42, 0.85, pl); gN *= 1.0 - 0.85 * W.x; gR = mix(gR, mix(0.62, 0.16, pl), W.x); gA *= 1.0 - 0.35 * pl;" });
      c7.U.wet.value = 0.82;
      const A = [1, 0, 0, 0];
      const g = [0, 1, 0, 0];
      const C = [0, 0, 1, 0];
      c7.ribbon(S, path, {
        mat: tar,
        block: 160,
        cols: [
          { d: -150, y: -3.5, w: g }, { d: -36, y: -2, w: g }, { d: -24, y: -0.1, w: g }, { d: -23, y: 0, w: A }, { d: -16, y: 0.06, w: A }, { d: -9, y: 0, w: A }, { d: -8.4, y: -0.02, w: g }, { d: -6.8, y: -0.02, w: g },
          { d: -6.3, y: 0, w: A }, { d: -1.8, y: 0.05, w: A }, { d: 1.8, y: 0.05, w: A }, { d: 5.6, y: 0, w: A }, { d: 8.6, y: -0.05, w: A }, { d: 9.2, y: -0.1, w: g }, { d: 13, y: -0.9, w: g }, { d: 17, y: -1.7, w: g }, { d: 150, y: -2.6, w: g },
        ],
      });
      const white = c7.paintMat([0.8, 0.8, 0.78], 0.25);
      for (const [d, o] of [[-5.55, {}], [5.55, {}], [-1.8, { dash: [3, 9], step: 1.5 }], [1.8, { dash: [3, 9], step: 1.5 }], [-9.6, {}], [-22.4, {}], [-13.4, { dash: [3, 9], step: 1.5 }], [-17.6, { dash: [3, 9], step: 1.5 }]]) c7.line(S, path, d, 0.16, white, { y: 0.06, step: 4, ...o });

      const q = {};
      const at = (s, d, dy = 0, ry = 0, sc = 1) => {
        path.at(s, d, q);
        return c7.mtx(q.x, q.y + dy, q.z, q.yaw + ry, sc);
      };
      const rails = [];
      const lamps = [];
      for (let s = 0; s < path.len - 4; s += 4) {
        rails.push(at(s, -7.1, 0, Math.PI), at(s, -8.2));
        if (s < END - 60 || s > END + 90) rails.push(at(s, 9.9, -0.12));
        if (s % 48 === 0) lamps.push(at(s, -7.65, 0, Math.PI), at(s + 24, -7.65, 0, 0));
      }
      S.scene.add(c7.instances(c7.model("level4", "vangrail"), rails, { cast: false }));
      S.scene.add(c7.instances(c7.model("level4", "lichtmast"), lamps, { cast: false }));
      const put = (n, s, d, dy = 0, ry = 0) => {
        const m = c7.model("level4", n);
        path.at(s, d, q);
        m.position.set(q.x, q.y + dy, q.z);
        m.rotation.y = q.yaw + ry;
        S.scene.add(m);
        return m;
      };
      for (const [s, led] of [[420, "led80"], [1330, "led80"], [2050, "led80"], [2720, "led50"], [2960, "led50"]]) {
        put("portaal", s, 0);
        for (const d of LANES) put(led, s - 0.72, d, 6.6);
      }
      put("bord_a", 180, 13.5, -1);
      put("bord_tank", END - 520, 13.5, -1);
      for (const s of [980, 2460]) put("viaduct", s, 0);
      put("tankstation", END + 14, 26, -0.2, -Math.PI / 2);
      S.tree = put("boom_om", 1640, 0, 0.05);
      S.tree.visible = false;
      S.treeS = 1640;
      // puddles
      const R = (S.R = c7.rng(9));
      S.pud = [];
      for (let s = 520; s < END - 150; s += 60 + R() * 85) {
        if (Math.abs(s - S.treeS) < 70) continue;
        const d = LANES[(R() * 3) | 0] + (R() - 0.5) * 1.2;
        S.pud.push({ s, d });
        const m = put(R() < 0.5 ? "plas1" : "plas2", s, d, 0.075);
        m.rotation.x = 0;
      }
      c7.dressLand(S, J.items, { loof1: { far: "loof_ver", lod: 70, cell: 60, cast: false, max: 900 }, den1: { far: "den_ver", lod: 70, cell: 60, cast: false, max: 900 } });

      const spr = c7.pack("common").img.sprites;
      S.spray = new c7.Particles(S, { max: 900, img: spr, grid: 4, near: 1.2 });
      S.glow = new c7.Particles(S, { max: 220, img: spr, grid: 4, add: true, near: 1, order: 6 });
      S.rain = c7.weather(S, { n: 7600, box: 34, size: 0.006, a: 0.42, streak: 0.034, col: [0.9, 0.96, 1.05] });
      S.bolts = ["bliksem1", "bliksem2", "bliksem3"].map((n) => {
        const m = c7.model("level4", n);
        m.visible = false;
        m.traverse((o) => o.isMesh && (o.material.fog = false));
        S.scene.add(m);
        return m;
      });
      S.bike = new c7.Moto(S);
      S.arm = c7.model("level4", "arm_veeg");
      S.arm.visible = false;
      S.cam.add(S.arm);
      S.beam = new T.SpotLight(0xfff0d8, 60, 70, 0.42, 0.6, 1.3);
      S.beam.position.set(0, 0.95, -1.25);
      S.beam.target.position.set(0, 0.2, -16);
      S.bike.rig.add(S.beam, S.beam.target);

      S.r = new c7.RoadRider(S.bike, path, 20, 0);
      S.cars = [];
      const kinds = ["truck1", "auto1", "auto2", "truck2", "auto3", "bus1", "auto2", "truck1", "auto1", "auto3"];
      kinds.forEach((k, i) => {
        const tr = k.startsWith("truck");
        const lane = tr ? 0 : k === "bus1" ? 0 : 1 + (i % 2);
        const c = new c7.Traffic(S, path, k, { s: 110 + i * 72, dir: 1, d: LANES[lane], lane, v: 20 });
        c.v0 = tr ? 21.5 : k === "bus1" ? 23 : lane === 1 ? 25 : 28;
        c.want = c.d;
        S.cars.push(c);
      });
      // the other side of the road: just lights in the rain
      S.opp = Array.from({ length: 7 }, (_, i) => {
        const c = new c7.Traffic(S, path, ["auto1", "truck2", "auto2", "auto3", "truck1", "bus1", "auto2"][i], { s: 100 + i * 130, dir: -1, d: -13.4 - (i % 2) * 4.2, v: 27 });
        return c;
      });
      this.reset(S);
      this.idle(0, S, 0);
    },

    reset(S) {
      Object.assign(S, { lives: LIVES, back: 0, visor: 0.1, wipe: 0, slip: 0, slipDir: 1, boltT: 4, light: 0, gust: 0, safe: 0, said: {}, fallT: 0 });
      Object.assign(S.r, { s: 20, d: 0, psi: 0 });
      Object.assign(S.bike, { v: 0, phi: 0, steer: 0, yawRate: 0, look: 0 });
      S.cars.forEach((c, i) => Object.assign(c, { s: 110 + i * 72, d: LANES[c.lane], v: 20, brake: false }));
      S.opp.forEach((c, i) => (c.s = 100 + i * 130));
      S.tree.visible = S.arm.visible = false;
      S.pud.forEach((p) => (p.hit = 0));
      S.spray.clear();
    },

    begin(S) {
      this.reset(S);
      S.bike.v = 20;
      c7.hud.say("Nog 4 km naar het tankstation", "Pas op voor plassen en opspattend water", 2800);
    },

    action(S) {
      if (S.wipe <= 0) S.wipe = 1;
    },

    lights(S, dt) {
      const q = {};
      const G_ = S.glow;
      const add = (x, y, z, size, col, a) => G_.add({ x, y, z, life: dt * 1.5 + 0.001, size, a, col, cell: 11, fadeIn: 1e-6, rot: 0 });
      G_.clear();
      for (const c of S.cars) {
        if (!c.g.visible) continue;
        const b = c.back - 0.1;
        const w = c.b ? 1.0 : 0.7;
        const br = c.brake ? 2.6 : 1;
        for (const e of [-w, w]) {
          S.path.at(b, c.now + e, q);
          add(q.x, q.y + (c.b ? 1.0 : 0.86), q.z, 0.55 * br, [2.2, 0.12, 0.06], 0.8);
          add(q.x, q.y + 0.10, q.z, 0.9 * br, [0.8, 0.04, 0.02], 0.35);
        }
      }
      for (const c of S.opp) {
        if (Math.abs(c.s - S.r.s) > 320) continue;
        for (const e of [-0.65, 0.65]) {
          S.path.at(c.front - 0.2, c.now + e, q);
          add(q.x, q.y + 0.7, q.z, 1.5, [2.6, 2.4, 2.0], 0.75);
        }
      }
      G_.update(0.0005);
    },

    splash(S, s, d, n, power, v) {
      const q = {};
      for (let i = 0; i < n; i++) {
        S.path.at(s, d + (Math.random() - 0.5) * 0.5, q);
        const side = (Math.random() - 0.5) * 2;
        S.spray.add({ x: q.x, y: q.y + 0.25, z: q.z, vx: q.tx * v * 0.55 - q.tz * side * power, vy: 0.8 + Math.random() * power, vz: q.tz * v * 0.55 + q.tx * side * power, life: 0.7 + Math.random() * 0.7, size: 0.35, grow: 2.4, drag: 1.4, a: 0.20, col: [0.62, 0.66, 0.72], cell: (Math.random() * 4) | 0 });
      }
    },

    traffic(dt, S) {
      const r = S.r;
      const jam = r.s > 2650 && r.s < 3600;
      for (const c of S.cars) {
        let v = c.v0;
        if (jam && c.s > 3010 && c.s < 3330) v = 2.4 + c.lane * 0.8;
        else if (jam && c.s > 2920 && c.s < 3010) v = 9;
        // keep distance
        for (const o of S.cars)
          if (o !== c && Math.abs(o.d - c.d) < 1.8 && o.s > c.s) {
            const gap = o.back - c.front;
            if (gap < 26) v = Math.min(v, o.v * c7.clamp(gap / 14, 0, 1));
          }
        if (Math.abs(r.d - c.d) < 1.6 && r.s > c.s && r.s - c.front < 22) v = Math.min(v, S.bike.v * 0.9);
        // everyone goes around the tree
        const tr = S.tree.visible && c.s > S.treeS - 160 && c.s < S.treeS + 10;
        c.want = tr && c.lane < 2 ? LANES[2] : LANES[c.lane];
        c.d = c7.ease(c.d, c.want, 0.8, dt);
        c.brake = v < c.v - 0.8;
        c.v = c7.ease(c.v, v, v < c.v ? 1.8 : 0.6, dt);
        c.s += c.v * dt;
        if (c.s < r.s - 70) {
          c.s = Math.max(r.s + 330, Math.max(...S.cars.map((o) => o.s)) + 45);
          c.v = c.v0;
        } else if (c.s > r.s + 1000) c.s = r.s - 60;
        c.g.visible = Math.abs(c.s - r.s) < 420 && c.s < S.path.len - 30 && c.s > 20;
        c.place();
        if (c.g.visible && c.v > 9 && c.s > r.s - 10 && c.s - r.s < 130) {
          const p = (c.b ? 3 : 1) * (dt * 60);
          for (let i = 0; i < p; i++) if (Math.random() < (c.b ? 0.9 : 0.5)) this.splash(S, c.back + 0.6 + (c.b ? Math.random() * 7 : 0), c.now + (Math.random() < 0.5 ? -1 : 1) * (c.b ? 1.25 : 0.8), 1, c.b ? 2.0 : 1.0, c.v);
        }
      }
      for (const c of S.opp) {
        c.s -= c.v * dt;
        if (c.s < r.s - 60) c.s = r.s + 700 + S.R() * 260;
        c.g.visible = c.s - r.s < 420 && c.s < S.path.len - 40;
        if (c.g.visible) c.place();
      }
    },

    storm(dt, S) {
      S.boltT -= dt;
      S.light *= Math.exp(-dt * 7);
      if (S.boltT < 0) {
        S.boltT = 3.5 + Math.random() * 6;
        this.bolt(S, S.r.s + 260 + Math.random() * 420, (Math.random() - 0.35) * 460);
      }
      for (const b of S.bolts)
        if (b.visible) {
          b.t -= dt;
          b.scale.x = Math.random() < 0.3 ? -b.scale.x : b.scale.x;
          if (b.t < 0) b.visible = false;
        }
      S.sky.material.uniforms.gain.value = 0.62 * (1 + S.light * 2.4);
      S.scene.environmentIntensity = S.envBase * (1 + S.light * 2.2);
      S.scene.fog.color.copy(S.fogCol).multiplyScalar(1 + S.light * 1.8);
    },

    bolt(S, s, d, near) {
      const q = S.path.at(s, d, {});
      const b = S.bolts[(Math.random() * 3) | 0];
      b.position.set(q.x, q.y - 3, q.z);
      b.rotation.y = q.yaw;
      b.scale.setScalar(near ? 0.6 : 1);
      b.visible = true;
      b.t = 0.22;
      S.light = near ? 1.6 : 1;
      if (near) {
        S.shake = 1.2;
        c7.flash(0.92, 0.95, 1, 0.75);
      } else c7.flash(0.85, 0.9, 1, 0.2);
    },

    idle(t, S, dt) {
      S.r.pose();
      S.bike.acc = 0;
      S.bike.view(dt, { look: Math.sin(t * 0.3) * 0.2 });
      const c = S.bike.rig.position;
      S.lods.forEach((g) => g.lod(c));
      S.rain.update(dt, { x: 2, y: -11, z: 1 }, { x: 0, y: 0, z: 0 });
      S.cars.forEach((x) => x.place());
      S.opp.forEach((x) => x.place());
      this.lights(S, dt);
      this.storm(dt, S);
      c7.post.u.drops.value = 0.35;
    },

    crash(S, why) {
      if (S.back > 0 || S.safe > 0) return;
      S.lives--;
      S.why = why;
      S.back = 1.6;
      S.shake = 1.6;
      S.bike.bump = 1.4;
      c7.flash(0.9, 0.1, 0.05, 0.45);
      c7.hud.say("Boem!", why, 1500, "#ff8a7a");
    },

    once(S, k, a, b, ms, col) {
      if (S.said[k]) return false;
      S.said[k] = 1;
      c7.hud.say(a, b, ms, col);
      return true;
    },

    update(dt, S, t) {
      const r = S.r;
      const b = S.bike;
      const u = c7.post.u;
      const inp = c7.ride();
      this.traffic(dt, S);
      this.storm(dt, S);
      this.lights(S, dt);
      S.spray.update(dt);
      S.safe -= dt;
      if (S.back > 0) {
        S.back -= dt;
        b.v *= Math.exp(-dt * 2.4);
        b.phi = c7.ease(b.phi, 1.1 * S.slipDir, 5, dt);
        u.fade.value = c7.smooth(0.9, 0.35, S.back);
        r.pose();
        b.view(dt);
        if (S.back <= 0) this.again(S);
        return;
      }
      u.fade.value = Math.max(0, u.fade.value - dt * 1.8);

      // puddles: too fast means no grip for a moment
      for (const p of S.pud)
        if (!(p.hit > t) && Math.abs(r.s - p.s) < 3.2 && Math.abs(r.d - p.d) < 1.35) {
          p.hit = t + 3;
          this.splash(S, r.s + 0.6, r.d, 14, 3.2, b.v);
          S.visor = Math.min(1, S.visor + 0.14);
          if (b.v * 3.6 > 90) {
            S.slip = 0.85;
            S.slipDir = Math.random() < 0.5 ? -1 : 1;
            S.shake = 0.7;
            c7.hud.say("AQUAPLANING!", "Gas los, stuur rustig tegen", 1200, "#8ad4ff");
          }
        }
      // side wind after the viaducts
      let wind = 0;
      for (const s of [980, 2460]) if (r.s > s + 8 && r.s < s + 70) wind = (s === 980 ? -1 : 1) * 1.9;
      if (wind) this.once(S, "w" + (r.s > 2000), "Zijwind!", wind < 0 ? "Stuur naar rechts" : "Stuur naar links", 1400, "#ffd873");
      S.gust = c7.ease(S.gust, wind + Math.sin(t * 0.9) * 0.18, 2.4, dt);
      S.slip = Math.max(0, S.slip - dt);
      const wet = r.s > 2050 ? 1 : 0.55;
      const steer = S.slip > 0 ? inp.steer * 0.35 : inp.steer;
      r.step(dt, { ...inp, steer }, { lane: LANES.reduce((a, l) => (Math.abs(l - r.d) < Math.abs(a - r.d) ? l : a), 9), keep: 0.03, maxPsi: 0.2, vmax: 34, acc: 5.6, stop: 7, assist: 0.95, grip: 0.8, maxLean: 0.42, settle: 1.5, quick: 5 });
      r.d += (S.gust + (S.slip > 0 ? S.slipDir * 3.1 : 0)) * dt;
      if (r.d > 8.9 || r.d < -6.5) {
        r.d = c7.clamp(r.d, -6.5, 8.9);
        r.psi *= -0.3;
        b.v *= Math.exp(-dt * 3);
        S.shake = Math.max(S.shake, 0.5);
        if (Math.abs(b.v * Math.sin(r.psi)) > 2.6 || b.v > 27) this.crash(S, "Tegen de vangrail");
      }
      r.pose();
      b.view(dt, { rough: r.d > 5.7 ? 4 : 1.2, up: S.slip > 0 ? Math.sin(t * 40) * 0.006 : 0 });

      // lightning hits a tree next to the road, which falls over two lanes
      if (r.s > S.treeS - 330 && !S.said.tree) {
        S.said.tree = 1;
        this.bolt(S, S.treeS, 14, true);
        S.tree.visible = true;
        S.fallT = 0;
        c7.hud.say("Boom op de weg!", "Linkerbaan!", 3600, "#ffd873");
      }
      if (S.tree.visible) {
        S.fallT = Math.min(1, S.fallT + dt * 0.8);
        S.tree.rotation.z = -(1 - S.fallT * S.fallT) * 1.35;
        if (Math.abs(r.s - S.treeS) < 1.3 && r.d > -1.1) this.crash(S, "Tegen de omgevallen boom");
      }
      if (r.s > 2560) this.once(S, "jam", "FILE!", "Remmen tot 50, rij er rustig tussendoor", 3600, "#ff8a7a");
      if (r.s > END - 520) this.once(S, "exit", "Tankstation 500 m", "Ga op de rechterbaan rijden", 3200, "#a9e59a");

      // spray of the vehicles in front on the visor
      let sp = 0;
      for (const c of S.cars) {
        const gap = c.back - r.s;
        if (gap > -8 && gap < 34 && c.v > 9 && Math.abs(c.now - r.d) < 2.6) sp = Math.max(sp, (c.b ? 1 : 0.35) * (1 - Math.max(0, gap) / 34));
        if (c.hit(r.s, r.d, 1.9, 0.62)) this.crash(S, c.b ? "Achterop een vrachtwagen" : "Achterop een auto");
      }
      S.visor = Math.min(1, S.visor + dt * (0.022 * wet + sp * 0.42));
      if (S.wipe > 0) {
        S.wipe -= dt * 1.8;
        const k = 1 - S.wipe;
        S.arm.visible = S.wipe > 0;
        S.arm.position.set(-0.50 + k * 0.72, -0.30 + Math.sin(k * Math.PI) * 0.26, -0.36);
        S.arm.rotation.set(1.15, -0.5 - k * 0.3, -0.9 + k * 0.5);
        if (k > 0.35) S.visor = Math.max(0.03, S.visor - dt * 2.6);
      }
      const v3 = S.path.at(r.s, 0, {});
      S.rain.update(dt, { x: 2, y: -11, z: 1 }, { x: v3.tx * b.v, y: 0, z: v3.tz * b.v });
      S.rain.U.amt.value = 0.55 + 0.45 * wet;
      u.drops.value = c7.lerp(0.22, 1, S.visor);
      S.scene.fog.density = c7.ease(S.scene.fog.density, S.fogBase * (1 + wet * 0.7) + sp * 0.012, 2, dt);
      u.rush.value = c7.clamp((b.v - 18) / 30, 0, 0.42);
      S.lods.forEach((g) => g.lod(b.rig.position));
      if (r.s > END) {
        c7.hud.say("Tankstation!", "Droge sokken en een kop soep", 3200, "#ffd873");
        G.c7level4.win(3.4);
      }
    },

    again(S) {
      if (S.lives <= 0) {
        G.c7level4.lose(`${S.why}. Dat was één klap te veel: de wegenwacht brengt je thuis.`, 0.3);
        return;
      }
      const r = S.r;
      r.s = Math.max(20, r.s - 30);
      if (Math.abs(r.s - S.treeS) < 60) r.s = S.treeS - 70;
      r.d = r.s > S.treeS - 100 && r.s < S.treeS ? LANES[2] : LANES[1];
      r.psi = 0;
      S.bike.v = 14;
      S.bike.phi = S.bike.steer = 0;
      S.visor = 0.1;
      S.safe = 2.6;
      for (const c of S.cars) if (Math.abs(c.s - r.s) < 40) c.s += 80;
      r.pose();
      c7.hud.say(`Nog ${S.lives} ${S.lives === 1 ? "kans" : "kansen"}`, S.why, 1800, "#ffd873");
    },

    after(dt, S, over) {
      const r = S.r;
      const b = S.bike;
      if (!S.ended.win) return;
      b.v = Math.max(7, b.v - 7 * dt);
      r.s += b.v * dt;
      r.d = c7.ease(r.d, 7, 1.2, dt);
      r.psi = c7.ease(r.psi, 0, 3, dt);
      b.phi = c7.ease(b.phi, 0, 4, dt);
      b.yawRate = 0;
      r.pose();
      b.view(dt, { look: 0.62 });
      this.storm(dt, S);
      this.lights(S, dt);
      S.spray.update(dt);
      const v3 = S.path.at(r.s, 0, {});
      S.rain.update(dt, { x: 2, y: -11, z: 1 }, { x: v3.tx * b.v, y: 0, z: v3.tz * b.v });
      c7.post.u.drops.value = 0.25;
    },

    draw(ctx, S) {
      const H = c7.hud;
      const r = S.r;
      // dirty visor: water film
      if (S.visor > 0.25) {
        ctx.fillStyle = `rgba(150,160,172,${(S.visor - 0.25) * 0.5})`;
        ctx.fillRect(0, 0, G.W, G.H);
      }
      c7.speedo(ctx, S.bike.v);
      H.panel(ctx, 12, 12, 126, 42);
      H.text(ctx, "KANSEN", 22, 27, 10, "#c9c5bd", "left");
      for (let i = 0; i < LIVES; i++) H.text(ctx, "🏍️", 32 + i * 32, 46, 16, "#fff");
      ctx.fillStyle = "rgba(10,12,16,0.72)";
      ctx.fillRect(20 + S.lives * 32, 30, (LIVES - S.lives) * 32, 22);
      H.bar(ctx, G.W - 168, 28, 148, `TANKSTATION ${Math.max(0, (END - r.s) / 1000).toFixed(1)} km`, r.s / END, "#c9a46a");
      H.bar(ctx, 24, 82, 104, "VIZIER", 1 - S.visor, "#8ad4ff", S.visor > 0.7);
      if (S.visor > 0.55) H.hint(ctx, "SPATIE = vizier schoonvegen");
      else if (S.t < 9) H.hint(ctx, "↑ gas  ·  ↓ remmen  ·  ← → sturen  ·  spatie = vizier vegen");
      const p = S.pud.find((x) => x.s > r.s && x.s - r.s < 70 && Math.abs(x.d - r.d) < 1.5);
      if (p && S.bike.v * 3.6 > 90) H.text(ctx, "⚠ PLAS", G.W / 2, 96, 20, "#8ad4ff");
    },
    status: (S) => `Snelweg · nog ${Math.max(0, (END - S.r.s) / 1000).toFixed(1)} km`,
  });
})();
