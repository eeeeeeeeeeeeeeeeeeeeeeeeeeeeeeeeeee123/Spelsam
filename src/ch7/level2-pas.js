// Chapter 7, level 2 (52 years): over the Alps. Hairpins, oncoming lorries, a very deep valley.
(() => {
  const c7 = G.c7;
  const LANE = 1.85;
  const EDGE = 3.8;
  const LIVES = 4;

  G.c7level2 = c7.level({
    title: "Level 2: De bergpas (52 jaar)",
    intro: `Rijbewijs op zak! Tegen je familie zeg je dat je "even een blokje om" gaat. Naar de <b>Alpen</b>.<br>
      <b>↑</b> gas · <b>↓</b> remmen · <b>← →</b> sturen. Rem <b>vóór</b> de haarspeldbocht en blijf rechts: de vrachtwagens nemen de bocht ruim.<br>
      In de bochten staat geen vangrail. Vier keer onderuit = einde rit. Haal de top!`,
    next: "c7level3",
    needs: { tex: ["asphalt", "grass", "meadow", "rock", "gravel", "snow", "leather", "fabric", "bark", "concrete", "wood"], packs: ["bike", "level2", "flora", "cars"], sky: "alpen" },
    fov: 66,
    far: 9000,

    build(S) {
      const T = c7.T;
      c7.light(S, { sky: "alpen", density: 0.00011, sunI: 4.6, envI: 0.9, expo: 1.0, shadowSize: 46, ground: [0.14, 0.16, 0.1] });
      const J = c7.pack("level2").json;
      const path = (S.path = new c7.Path(J.road));
      const mat = c7.terrainMat({
        layers: [
          { tex: "meadow", uv: 0.36, far: 0.11 },
          { tex: "rock", uv: 0.13, far: 0.22, side: true },
          { tex: "gravel", uv: 0.5, far: 0.12 },
          { tex: "snow", uv: 0.2, far: 0.1 },
        ],
        bump: 1.1,
      });
      const mix = (snow) => (x, y, z, ny, W) => {
        const n = Math.sin(x * 0.11 + Math.sin(z * 0.07) * 2) * Math.sin(z * 0.13 + Math.sin(x * 0.05) * 2);
        const steep = c7.smooth(0.80, 0.62, ny + n * 0.06);
        const sn = c7.smooth(snow, snow + 90, y + n * 35) * c7.smooth(0.55, 0.75, ny);
        const gr = c7.smooth(0.88, 0.74, ny + n * 0.08) * (1 - steep) * 0.9;
        W[0] = (1 - steep) * (1 - gr) * (1 - sn);
        W[1] = steep * (1 - sn * 0.6);
        W[2] = gr * (1 - sn);
        W[3] = sn;
      };
      S.land = c7.terrain(S, J.h, { mat, weights: mix(300), shadow: true, block: 48 });
      const H = S.land.H;
      const x1 = H.x0 + (H.nx - 2) * H.step;
      const z1 = H.z0 + (H.nz - 2) * H.step;
      c7.terrain(S, J.far, { mat, weights: mix(560), block: 85, hole: (x, z) => x > H.x0 + 40 && x < x1 - 40 && z > H.z0 + 40 && z < z1 - 40 });

      // the road: tar, gravel edge and a bank down to the grass
      const tar = c7.terrainMat({ layers: [{ tex: "asphalt", uv: 0.45, far: 0.21, tint: [1.25, 1.2, 1.15] }, { tex: "gravel", uv: 0.6, far: 0.2 }], sv: false });
      const T1 = [1, 0, 0, 0];
      const T2 = [0, 1, 0, 0];
      c7.ribbon(S, path, {
        mat: tar,
        cols: [
          { d: -8.2, y: -1.5, w: T2, c: 0.8 },
          { d: -5.4, y: -0.16, w: T2 },
          { d: -4.0, y: -0.02, w: T2 },
          { d: -3.75, y: 0, w: T1, c: 0.85 },
          { d: -1.9, y: 0.02, w: T1, c: 1 },
          { d: 0, y: 0.04, w: T1, c: 0.92 },
          { d: 1.9, y: 0.02, w: T1, c: 1 },
          { d: 3.75, y: 0, w: T1, c: 0.85 },
          { d: 4.0, y: -0.02, w: T2 },
          { d: 5.4, y: -0.16, w: T2 },
          { d: 8.2, y: -1.5, w: T2, c: 0.8 },
        ],
      });
      const white = c7.paintMat([0.75, 0.74, 0.7]);
      c7.line(S, path, -3.45, 0.12, white, { y: 0.02 });
      c7.line(S, path, 3.45, 0.12, white, { y: 0.02 });
      c7.line(S, path, 0, 0.12, white, { y: 0.055, dash: [3, 5] });

      // which side is the valley? barrier on that side, except in the hairpins
      S.bends = [];
      let cur = null;
      for (let s = 0; s < path.len; s += 2) {
        const k = path.curv(s);
        if (Math.abs(k) > 0.032) {
          if (!cur) S.bends.push((cur = { a: s, b: s, dir: Math.sign(k) }));
          cur.b = s;
        } else if (cur && s - cur.b > 16) cur = null;
      }
      S.bends = S.bends.filter((b) => b.b - b.a > 12);
      const inBend = (s, m = 0) => S.bends.find((b) => s > b.a - m && s < b.b + m);
      const rails = [];
      const posts = [];
      S.railSide = [];
      const q = {};
      const low = (s, d) => {
        path.at(s, d, q);
        return H.at(q.x, q.z);
      };
      const R = c7.rng(5);
      for (let s = 0; s < path.len; s += 4) {
        const y = path.at(s, 0, q).y;
        for (const e of [-1, 1]) {
          const drop = y - Math.min(low(s, e * 13), low(s, e * 20));
          const b = inBend(s, 6);
          const gal = s > 1010 && s < 1080;
          if (drop > 4 && !b && !gal) {
            path.at(s, e * 4.55, q);
            rails.push(c7.mtx(q.x, q.y - 0.05, q.z, q.yaw + (e > 0 ? 0 : Math.PI), 1, e > 0 ? q.pitch : -q.pitch));
            S.railSide[Math.round(s / 4)] = (S.railSide[Math.round(s / 4)] || 0) | (e > 0 ? 1 : 2);
          } else if (drop > 2.5 && b) {
            path.at(s + 1, e * 4.9, q);
            posts.push(c7.mtx(q.x, q.y - 0.12, q.z, q.yaw + R() * 0.3, 0.9 + R() * 0.3));
          }
        }
      }
      S.scene.add(c7.instances(c7.model("level2", "vangrail"), rails));
      S.scene.add(c7.instances(c7.model("level2", "paal"), posts));
      // gallery against avalanches
      const gal = [];
      const right = low(1045, 20) < low(1045, -20);
      for (let s = 1012; s < 1078; s += 6) {
        path.at(s, 0, q);
        gal.push(c7.mtx(q.x, q.y - 0.05, q.z, q.yaw + (right ? 0 : Math.PI), 1, right ? q.pitch : -q.pitch));
      }
      S.scene.add(c7.instances(c7.model("level2", "galerij"), gal));
      // signs
      const put = (n, s, d, ry = 0, dy = -0.15) => {
        const m = c7.model("level2", n);
        path.at(s, d, q);
        m.position.set(q.x, q.y + dy, q.z);
        m.rotation.y = q.yaw + ry;
        m.traverse((o) => o.isMesh && (o.castShadow = o.receiveShadow = true));
        S.scene.add(m);
        return m;
      };
      S.bends.forEach((b, i) => {
        put("bord_bocht", b.a - 72, 5.3);
        // chevrons along the outside of the bend
        for (const f of [0.3, 0.5, 0.7]) {
          const s = b.a + (b.b - b.a) * f;
          const m = put("pijlbord", s, -b.dir * 5.9, 0, 0);
          m.rotation.y += b.dir * -0.55 + (b.dir < 0 ? 0 : 0);
          if (b.dir < 0) m.scale.x *= -1;
        }
      });
      put("bord_steil", 120, 5.3);
      const end = path.len - 70;
      S.end = end;
      put("topbord", end + 6, 7.4, -0.25, 0);
      path.at(end + 22, -19, q);
      const ch = put("chalet", end + 30, -17, Math.PI / 2, -0.5);
      ch.rotation.y = path.at(end + 30, 0, q).yaw - Math.PI / 2;
      // cows, one of them on the road
      S.cows = [];
      const cow = (s, d, ry) => S.cows.push({ m: put("koe", s, d, ry, d > -4 && d < 4 ? 0.02 : -0.4), s, d, t: R() * 9 });
      S.cowS = (S.bends[3].b + S.bends[4].a) / 2;
      cow(S.cowS, 1.2, 1.2);
      for (let i = 0; i < 5; i++) {
        const s = end + 5 + i * 9;
        cow(s, 13 + R() * 9, R() * 6);
      }
      for (const c of S.cows.slice(1)) c.m.position.y = H.at(c.m.position.x, c.m.position.z);

      c7.dressLand(S, J.items, {
        den1: { far: "den_ver", lod: 95, cell: 50 },
        den2: { far: "den_ver", lod: 95, cell: 50 },
        rots1: { pack: "level2", lod: 420, max: 420, cell: 70 },
        rots2: { pack: "level2", lod: 420, max: 420, cell: 70 },
        struik: { lod: 130, max: 130 },
        gras2: { lod: 42, max: 42, cell: 16, cast: false },
        bloem1: { lod: 36, max: 36, cell: 16, cast: false },
        bloem2: { lod: 36, max: 36, cell: 16, cast: false },
      });

      S.bike = new c7.Moto(S);
      S.fx = new c7.Particles(S, { max: 260, img: c7.pack("common").img.sprites, grid: 4 });
      S.r = new c7.RoadRider(S.bike, path, 30, LANE);
      // traffic: lorries down, slow campers up
      S.cars = [];
      const car = (kind, s, dir, v) => S.cars.push(new c7.Traffic(S, path, kind, { s, dir, v, d: dir < 0 ? -LANE - 0.05 : LANE, v0: v }));
      car("truck1", 330, -1, 8.5);
      car("auto2", 560, -1, 13);
      car("truck2", 900, -1, 8.5);
      car("auto1", 1150, -1, 13);
      car("bus1", 420, 1, 10.5);
      car("auto3", 1900, -1, 13);
      car("truck2", 2150, -1, 8.5);
      car("bus1", 1560, 1, 10.5);
      S.R = R;
      S.cars.forEach((c) => {
        c.dAt = (s) => {
          // lorries need the whole bend
          const k = path.curv(s);
          return c.d + (c.b ? c7.smooth(0.02, 0.06, Math.abs(k)) * 0.75 : 0);
        };
        c.place(c.dAt);
      });
      S.cars.forEach((c) => (c.s0 = c.s));
      this.idle(0, S, 0);
    },

    reset(S) {
      Object.assign(S.r, { s: 30, d: LANE, psi: 0 });
      Object.assign(S.bike, { v: 0, phi: 0, steer: 0, yawRate: 0, look: 0 });
      S.bike.tilt.rotation.set(0, 0, 0);
      S.bike.lean.rotation.set(0, 0, 0);
      S.cam.rotation.set(0, 0, 0);
      S.cars.forEach((c) => {
        c.s = c.s0;
        c.horn = c.wait = c.told = 0;
      });
      S.cowSaid = 0;
      S.fx.clear();
    },

    begin(S) {
      Object.assign(S, { lives: LIVES, fall: 0, back: 0, warn: 0, hits: 0, safe: 0, hornT: 0 });
      S.bike.v = 8;
      c7.hud.say("Op naar de top!", "Rem op tijd voor de haarspeldbochten", 2600);
    },

    idle(t, S, dt) {
      S.r.pose();
      S.bike.acc = 0;
      S.bike.view(dt, { look: Math.sin(t * 0.3) * 0.35 });
      S.lods.forEach((g) => g.lod(S.bike.rig.position));
    },

    crash(S, what) {
      if (S.back > 0 || S.safe > 0) return;
      S.lives--;
      S.why = what;
      S.back = 1.5;
      S.shake = 1.4;
      S.bike.bump = 1.5;
      c7.flash(0.9, 0.1, 0.05, 0.5);
      c7.hud.say("Boem!", what, 1500, "#ff8a7a");
    },

    traffic(dt, S) {
      for (const c of S.cars) {
        let v = c.v0;
        const k = Math.abs(S.path.curv(c.s + c.dir * 10));
        if (k > 0.03) v = Math.min(v, c.b ? 5.5 : 8);
        // cars going up do not drive into you from behind
        if (c.dir > 0 && S.r.s > c.s && S.r.s - c.s < 12 && Math.abs(S.r.d - c.d) < 2) v = 0;
        if (c.dir > 0) {
          // slow campers move over when you have been behind them for a moment
          const near = c.s > S.r.s - 6 && c.s - S.r.s < 24;
          c.wait = near ? (c.wait || 0) + dt : Math.max(0, (c.wait || 0) - dt * 0.4);
          const aside = c.wait > 1;
          if (aside && near) v = Math.min(v, 5);
          if (aside && !c.told && near) {
            c.told = 1;
            c7.hud.say("De camper gaat opzij", "Haal maar in", 1700, "#a9e59a");
          }
          c.d = c7.ease(c.d, aside ? 3.7 : LANE, 1.2, dt);
          if (c.s > S.end - 20) c.s = -200;
        }
        // oncoming traffic makes room when you are on the wrong side
        if (c.dir < 0) c.d = c7.ease(c.d, S.r.d < 1.1 && Math.abs(c.s - S.r.s) < 60 ? -2.85 : -LANE - 0.05, 2.2, dt);
        c.v = c7.ease(c.v, v, 1.5, dt);
        c.s += c.v * c.dir * dt;
        if (c.dir < 0 && (c.s < S.r.s - 80 || c.s < 25)) c.s = Math.min(S.path.len - 20, S.r.s + 560 + S.R() * 480);
        // no two vehicles inside each other
        for (const o of S.cars) if (o !== c && o.dir === c.dir && c.dir < 0 && c.s > o.s && c.s - o.s < 22) c.s += dt * 12;
        c.place(c.dAt);
        c.g.visible = Math.abs(c.s - S.r.s) < 700 && c.s > 0;
      }
    },

    update(dt, S, t) {
      const r = S.r;
      const b = S.bike;
      const inp = c7.ride();
      this.traffic(dt, S);
      S.safe -= dt;
      S.fx.update(dt);
      const cam = b.rig.position;
      if (S.fall > 0) return this.falling(dt, S);
      if (S.back > 0) {
        // after a crash: black, and on again a bit earlier
        S.back -= dt;
        b.v *= Math.exp(-dt * 3);
        c7.post.u.fade.value = c7.smooth(0.9, 0.35, S.back);
        r.pose();
        b.view(dt);
        if (S.back <= 0) this.again(S);
        return;
      }
      c7.post.u.fade.value = Math.max(0, c7.post.u.fade.value - dt * 1.8);
      const k0 = S.path.curv(r.s);
      const slope = S.path.at(r.s, 0, r.q).pitch;
      const off = Math.abs(r.d) > EDGE;
      const bend = S.bends.some((x) => r.s > x.a - 14 && r.s < x.b);
      r.step(dt, inp, { lane: S.cars.some((c) => c.dir > 0 && c.wait > 1 && c.s > r.s - 8 && c.s - r.s < 30) ? 0.9 : LANE, keep: 0.06, maxPsi: 0.24, vmax: off ? 9 : bend ? 13.5 : 26, acc: 5.2, stop: 9.5, assist: 0.8, grip: off ? 0.75 : 1.1, slope: slope * 0.4, maxLean: 0.58, minR: 5, quick: 5.5 });
      // barrier, rock wall or nothing at all
      const side = Math.sign(r.d);
      const rail = (S.railSide[Math.round(r.s / 4)] || 0) & (side > 0 ? 1 : 2);
      const q = {};
      S.path.at(r.s, side * 13, q);
      const drop = r.q.y - S.land.H.at(q.x, q.z);
      const wall = rail || drop < 1.5 || (r.s > 1010 && r.s < 1080) ? (rail ? 4.25 : 4.7) : 99;
      if (Math.abs(r.d) > wall) {
        r.d = side * wall;
        if (r.psi * side > 0) {
          const hard = Math.abs(b.v * Math.sin(r.psi));
          r.psi *= -0.25;
          b.v *= Math.exp(-dt * 6);
          b.v = Math.max(3, b.v - hard * 0.9);
          b.bump = Math.max(b.bump, 0.6);
          S.shake = Math.max(S.shake, 0.6);
          if (hard > 10) this.crash(S, rail ? "Tegen de vangrail" : "Tegen de rotswand");
          for (let i = 0; i < 5; i++) S.fx.add({ x: r.q.x, y: r.q.y + 0.6, z: r.q.z, vx: (Math.random() - 0.5) * 5 - r.q.tx * -4, vy: 1 + Math.random() * 2, vz: (Math.random() - 0.5) * 5 + r.q.tz * 4, life: 0.4, size: 0.02, st: 0.03, grav: 9, col: [6, 3.5, 1], cell: 15 });
        }
      } else if (Math.abs(r.d) > 5.6 && wall > 90) {
        S.fall = 0.001;
        S.lives--;
        S.why = "Je reed het ravijn in";
        c7.hud.say("AAAAAH!", "", 1800, "#ff5a48");
        const p = r.pose();
        S.fv = new c7.T.Vector3(p.tx, p.ty, p.tz).multiplyScalar(b.v * Math.cos(r.psi)).add(new c7.T.Vector3(-p.tz, 0, p.tx).multiplyScalar(b.v * Math.sin(r.psi) + side * 2.5));
        return;
      }
      r.pose();
      const next = S.bends.find((x) => x.b > r.s);
      const look = next ? c7.smooth(70, 0, next.a - r.s) * next.dir * 0.22 : 0;
      b.view(dt, { look: Math.abs(k0) > 0.03 ? k0 * 1.6 : look * 0.6, rough: off ? 5 : 1 });
      if (off && b.v > 3) S.fx.add({ x: cam.x, y: cam.y + 0.1, z: cam.z, vy: 0.6, life: 0.9, size: 0.2, grow: 1.2, a: 0.35, col: [0.75, 0.68, 0.58], cell: 13 });

      // traffic
      for (const c of S.cars) {
        if (c.hit(r.s, r.d, 1.9, 0.5)) this.crash(S, c.dir < 0 ? (c.b ? "Frontaal op een vrachtwagen" : "Frontaal op een auto") : "Achterop een camper");
        if (c.dir < 0 && c.b && c.s - r.s < 75 && c.s > r.s && c.horn !== S.lives * 1000 + Math.round(c.s / 400)) {
          c.horn = S.lives * 1000 + Math.round(c.s / 400);
          S.hornT = 1.6;
        }
      }
      S.hornT -= dt;
      // cow
      const cw = S.cows[0];
      cw.t += dt;
      if (Math.abs(r.s - cw.s) < 1.7 && Math.abs(r.d - cw.d) < 1.0) this.crash(S, "Tegen een koe. De koe is oké");
      if (r.s > cw.s - 90 && r.s < cw.s && S.cowSaid !== S.lives) {
        S.cowSaid = S.lives;
        c7.hud.say("Koe op de weg!", "Remmen en er links omheen", 2000, "#ffd873");
      }
      c7.post.u.rush.value = c7.clamp((b.v - 15) / 22, 0, 0.5);
      S.lods.forEach((g) => g.lod(cam));
      if (r.s > S.end) {
        c7.hud.say("Top bereikt! 2461 m", "Tijd voor schnitzel", 3200, "#ffd873");
        G.c7level2.win(3.4);
      }
    },

    falling(dt, S) {
      const b = S.bike;
      const g = b.rig;
      S.fall += dt;
      S.fv.y -= 9.8 * dt;
      g.position.addScaledVector(S.fv, dt);
      const y = S.land.H.at(g.position.x, g.position.z);
      if (g.position.y < y) {
        g.position.y = y;
        S.fv.multiplyScalar(0.6);
        S.fv.y = Math.abs(S.fv.y) * 0.35;
        S.shake = 1.5;
      }
      b.tilt.rotation.x -= dt * 0.9;
      b.lean.rotation.z += dt * 0.8;
      S.cam.rotation.x = -0.25 * Math.min(1, S.fall);
      c7.post.u.fade.value = c7.smooth(1.2, 1.9, S.fall);
      if (S.fall > 2) {
        S.cam.rotation.x = 0;
        this.again(S);
      }
    },

    again(S) {
      S.fall = 0;
      S.back = 0;
      if (S.lives <= 0) {
        G.c7level2.lose(`${S.why}. Dat was één keer te veel: je motor is total loss.`, 0.3);
        return;
      }
      const r = S.r;
      const bd = S.bends.find((b) => r.s > b.a - 60 && r.s < b.b + 25);
      r.s = Math.max(20, bd ? bd.a - 70 : r.s - 25);
      if (Math.abs(r.s - S.cowS) < 25) r.s = S.cowS - 40;
      r.d = LANE;
      r.psi = 0;
      S.bike.v = 4;
      S.bike.phi = S.bike.steer = 0;
      S.safe = 2.5;
      for (const c of S.cars) if (Math.abs(c.s - r.s) < 45) c.s += c.dir < 0 ? 130 : 70;
      r.pose();
      S.shake = 0;
      c7.hud.say(`Nog ${S.lives} ${S.lives === 1 ? "kans" : "kansen"}`, S.why, 2000, "#ffd873");
    },

    after(dt, S) {
      const r = S.r;
      const b = S.bike;
      if (!S.ended.win) return;
      b.v = Math.max(0, b.v - 6 * dt);
      r.s += b.v * dt;
      r.d = c7.ease(r.d, 2.2, 2, dt);
      r.psi = c7.ease(r.psi, 0, 3, dt);
      b.phi = c7.ease(b.phi, 0, 4, dt);
      b.yawRate = 0;
      r.pose();
      b.view(dt, { look: 0.5 });
      this.traffic(dt, S);
    },

    draw(ctx, S) {
      const H = c7.hud;
      const r = S.r;
      const v = S.bike.v * 3.6;
      c7.speedo(ctx, S.bike.v);
      H.panel(ctx, 12, 12, 26 + LIVES * 32, 42);
      H.text(ctx, "KANSEN", 22, 27, 10, "#c9c5bd", "left");
      for (let i = 0; i < LIVES; i++) H.text(ctx, "🏍️", 32 + i * 32, 46, 16, "#fff");
      if (S.lives !== undefined) {
        ctx.fillStyle = "rgba(10,12,16,0.72)";
        ctx.fillRect(20 + S.lives * 32, 30, (LIVES - S.lives) * 32, 22);
      }
      H.bar(ctx, G.W - 168, 28, 148, `HOOGTE ${Math.round(2264 + r.q.y)} m · top 2461 m`, r.s / S.end, "#c9a46a");
      const n = S.bends.find((b) => b.b > r.s);
      if (n && n.a - r.s < 130 && S.fall === 0) {
        const max = 42;
        const bad = v > max + Math.max(0, n.a - r.s) * 0.55;
        const w = 200;
        H.panel(ctx, G.W / 2 - w / 2, 14, w, 40, 0.6);
        H.text(ctx, n.dir > 0 ? "↷" : "↶", G.W / 2 - 76, 44, 30, bad ? "#ff5a48" : "#ffd873");
        H.text(ctx, r.s > n.a ? "Haarspeldbocht" : `Haarspeldbocht ${Math.round(n.a - r.s)} m`, G.W / 2 + 16, 31, 13, "#fff");
        H.text(ctx, bad ? "TE HARD! REMMEN" : `max. ${max} km/u`, G.W / 2 + 16, 47, 11, bad ? "#ff5a48" : "#c9c5bd");
      }
      if (S.hornT > 0) H.text(ctx, "TOEEET!", G.W / 2, 86, 24, "#ffd873");
      if (S.t < 9) H.hint(ctx, "↑ gas  ·  ↓ remmen  ·  ← → sturen  ·  blijf rechts");
    },
    status: (S) => `Bergpas · ${Math.max(0, Math.round(((S.end - S.r.s) / 1000) * 10) / 10)} km naar de top`,
  });
})();
