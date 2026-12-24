// Chapter 7, level 5 (55 years): white water rafting with four friends. One of them falls in.
(() => {
  const c7 = G.c7;
  const FALL = 505; // where Henk goes overboard
  const HELP = 26; // seconds to get him out

  G.c7level5 = c7.level({
    title: "Level 5: Wildwaterraften (55 jaar)",
    intro: `Je neemt vier vrienden mee. "Het is maar een riviertje," zei je.<br>
      Jij zit achterin en stuurt: <b>← →</b> sturen · <b>↑</b> harder peddelen · <b>↓</b> tegenhouden.<br>
      Ontwijk de rotsen, anders loopt de boot leeg. Slaat er iemand <b>overboord</b>? Vaar erheen en druk op <b>spatie</b>!`,
    next: "c7level6",
    needs: { tex: ["water", "rock", "forest", "gravel", "grass", "leather", "fabric", "bark", "wood"], packs: ["level5", "flora"], sky: "canyon" },
    fov: 70,
    far: 6000,

    build(S) {
      const T = c7.T;
      c7.light(S, { sky: "canyon", density: 0.00055, sunI: 4.4, envI: 0.95, expo: 1.02, shadowSize: 40, ground: [0.1, 0.12, 0.07] });
      const J = c7.pack("level5").json;
      const path = (S.path = new c7.Path(J.river));
      const mat = c7.terrainMat({
        layers: [{ tex: "forest", uv: 0.42, far: 0.14 }, { tex: "rock", uv: 0.15, far: 0.24, side: true }, { tex: "gravel", uv: 0.5, far: 0.15 }, { tex: "grass", uv: 0.42, far: 0.12 }],
        bump: 1.2,
      });
      // distance to the water's edge, from a coarse table
      const tab = new Map();
      function near(x, z) {
        if (!tab.size) {
          const q = {};
          for (let s = 0; s < path.len; s += 4) {
            path.at(s, 0, q);
            const k = Math.round(q.z / 12);
            if (!tab.has(k)) tab.set(k, []);
            tab.get(k).push([q.x, q.z, path.width(s)]);
          }
        }
        let d = 99;
        const k = Math.round(z / 12);
        for (let i = k - 2; i <= k + 2; i++) for (const p of tab.get(i) || []) d = Math.min(d, Math.hypot(p[0] - x, p[1] - z) - p[2]);
        return d;
      }

      S.land = c7.terrain(S, J.h, {
        mat,
        shadow: true,
        block: 48,
        weights: (x, y, z, ny, W) => {
          const n = Math.sin(x * 0.13 + Math.sin(z * 0.09) * 2) * Math.sin(z * 0.11 + 1);
          const steep = c7.smooth(0.82, 0.62, ny + n * 0.06);
          const q = near(x, z);
          const g = c7.smooth(5.5, 1.5, q + n * 1.4);
          W[1] = steep * (1 - g * 0.4);
          W[2] = (1 - W[1]) * g;
          W[3] = (1 - W[1] - W[2]) * c7.smooth(-0.1, 0.5, n) * 0.8;
          W[0] = Math.max(0, 1 - W[1] - W[2] - W[3]);
        },
      });
      S.rocks = [];
      const lists = [[], [], []];
      const q = {};
      for (let i = 0; i < J.rocks.length; i += 5) {
        const [s, d, r, a, k] = J.rocks.slice(i, i + 5);
        S.rocks.push({ s, d, r: r * 0.92 });
        path.at(s, d, q);
        lists[k].push(c7.mtx(q.x, q.y - 0.15 * r, q.z, a, r * 0.95));
      }
      lists.forEach((l, i) => l.length && S.scene.add(c7.instances(c7.model("level5", "rots" + (i + 1)), l)));
      S.water = c7.river(S, path, J.rap);
      S.drops = J.drops.map((s) => ({ s, done: false }));
      c7.dressLand(S, J.items, {
        den1: { far: "den_ver", lod: 75, cell: 45 },
        den3: { far: "den_ver", lod: 75, cell: 45 },
        struik: { lod: 110, max: 110 },
        gras2: { lod: 45, max: 45, cell: 18, cast: false },
        kei1: { pack: "level5", lod: 160, max: 160, cell: 40 },
        kei2: { pack: "level5", lod: 160, max: 160, cell: 40 },
      });
      const put = (n, s, d, dy = 0, ry = 0) => {
        const m = c7.model("level5", n);
        path.at(s, d, q);
        m.position.set(q.x, q.y + dy, q.z);
        m.rotation.y = q.yaw + ry;
        m.traverse((o) => o.isMesh && (o.castShadow = o.receiveShadow = true));
        S.scene.add(m);
        return m;
      };
      S.end = path.len - 72;
      put("spandoek", S.end, 0);
      put("steiger", S.end + 18, path.width(S.end + 18) - 0.6);
      put("steiger", 12, path.width(12) - 0.6);
      put("stam", 214, -path.width(214) + 0.5, 0.1, -1.2);
      put("stam", 868, path.width(868) - 0.5, 0.1, 1.2);

      // raft and crew
      S.boat = new T.Group();
      const add = (n, x, y, z) => {
        const m = c7.model("level5", n);
        m.position.set(x, y, z);
        m.traverse((o) => o.isMesh && (o.castShadow = o.receiveShadow = true));
        S.boat.add(m);
        return m;
      };
      add("raft", 0, 0, 0);
      S.crew = [add("maat1", -0.82, 0.6, -0.95), add("maat2", 0.82, 0.6, -0.95), add("maat3", -0.86, 0.6, 0.25), add("maat4", 0.86, 0.6, 0.25)];
      S.crew.forEach((c) => (c.userData.y = c.position.y));
      S.pad = add("peddel", 0.5, 1, 1.3);
      S.boat.add(S.cam);
      S.cam.position.set(0, 1.52, 1.72);
      S.scene.add(S.boat);
      S.henk = c7.model("level5", "zwemmer");
      S.henk.visible = false;
      S.scene.add(S.henk);
      S.fx = new c7.Particles(S, { max: 900, img: c7.pack("common").img.sprites, grid: 4, near: 0.9 });
      this.reset(S);
      this.idle(0, S, 0);
    },

    reset(S) {
      Object.assign(S, { s: 16, d: 0, vd: 0, vs: 2, psi: 0, py: null, vy: 0, pit: 0, rol: 0, air: 1, cd: 0, stroke: 0, side: 1, man: 0, spin: 0, h: { s: 0, d: 0, t: 0 } });
      S.drops.forEach((x) => (x.done = x.said = false));
      S.splash = 0;
      S.crew[2].visible = true;
      S.henk.visible = false;
      S.fx.clear();
      c7.post.u.drops.value = 0;
    },

    begin(S) {
      this.reset(S);
      c7.hud.say("Peddelen!", "Ontwijk de rotsen", 2200);
    },

    // puts the raft on the waves
    float(dt, S, t) {
      const W = S.water;
      const q = S.path.at(S.s, S.d, (S.q ||= {}));
      const ha = W.y(S.s + 1.7, S.d, t);
      const hb = W.y(S.s - 1.7, S.d, t);
      const hl = W.y(S.s, S.d - 0.9, t);
      const hr = W.y(S.s, S.d + 0.9, t);
      const y = (ha + hb + hl + hr) / 4;
      if (S.py === null) S.py = y;
      S.vy += (y - S.py) * 60 * dt;
      S.vy *= Math.exp(-dt * 7);
      S.py += S.vy * dt;
      S.py = Math.max(S.py, y - 0.25);
      S.pit = c7.ease(S.pit, Math.atan2(ha - hb, 3.4), 6, dt || 1);
      S.rol = c7.ease(S.rol, Math.atan2(hl - hr, 1.8) * 0.6, 6, dt || 1);
      S.boat.position.set(q.x, S.py + 0.02, q.z);
      S.boat.rotation.set(S.pit, q.yaw - S.psi + S.spin, S.rol, "YXZ");
      S.boatU.value.set(S.s, S.d, S.psi - S.spin, 0.7);
      return q;
    },

    paddle(dt, S, t, on) {
      S.stroke += dt * (on ? 1.5 : 0.25);
      const p = S.pad;
      const e = S.side;
      const k = S.stroke * Math.PI * 2;
      const fwd = Math.cos(k);
      const low = Math.max(0, Math.sin(k));
      p.scale.x = Math.abs(p.scale.x) * (e < 0 ? -1 : 1);
      p.position.set(e * (0.62 + low * 0.10), 1.02 - low * 0.24, 1.02 + fwd * 0.16);
      p.rotation.set(0.35 * fwd + 0.15, 0, e * (0.42 - low * 0.12));
      if (on && low > 0.7 && Math.random() < 0.5) this.spray(S, S.s - 0.8, S.d + e * 1.35, 1, 0.9);
      S.crew.forEach((c, i) => {
        const a = k + (i > 1 ? 0.5 : 0);
        c.rotation.x = -0.10 + Math.sin(a) * 0.15;
        c.position.y = c.userData.y + Math.sin(a + 1) * 0.015;
      });
    },

    spray(S, s, d, n, power, col) {
      const q = {};
      S.path.at(s, d, q);
      const y = S.water.y(s, d, c7.U.time.value);
      for (let i = 0; i < n; i++)
        S.fx.add({
          x: q.x + (Math.random() - 0.5) * 1.2, y: y + 0.05, z: q.z + (Math.random() - 0.5) * 1.2,
          vx: (Math.random() - 0.5) * 2.4 * power + q.tx * 2, vy: (1 + Math.random() * 2.2) * power, vz: (Math.random() - 0.5) * 2.4 * power + q.tz * 2,
          life: 0.55 + Math.random() * 0.5, size: 0.14 + Math.random() * 0.22, grow: 1.1, grav: 6, a: 0.5, col: [1.0, 1.05, 1.08], cell: Math.random() < 0.6 ? 4 + ((Math.random() * 2) | 0) : (Math.random() * 4) | 0,
        });
    },

    idle(t, S, dt) {
      this.float(dt, S, c7.U.time.value);
      this.paddle(dt, S, t, false);
      S.cam.rotation.set(-0.17, Math.sin(t * 0.3) * 0.25, 0, "YXZ");
      S.fx.update(dt);
      S.lods.forEach((g) => g.lod(S.boat.position));
    },

    hurt(S, a, why, big) {
      if (S.cd > 0) return;
      S.cd = 1.1;
      S.air -= a;
      S.shake = big ? 1.5 : 0.8;
      c7.hud.say(why, `Lucht in de boot: ${Math.max(0, Math.round(S.air * 100))}%`, 1200, "#ff8a7a");
      c7.flash(0.9, 0.15, 0.1, 0.25);
      if (S.air <= 0) G.c7level5.lose("De boot is lek en zinkt. Jullie klimmen nat en boos aan de kant.", 1.6);
    },

    action(S) {
      if (S.man !== 1) return;
      const ds = S.h.s - S.s;
      const dd = S.h.d - S.d;
      if (Math.abs(ds) < 4.2 && Math.abs(dd) < 3.4) {
        S.man = 2;
        S.henk.visible = false;
        S.crew[2].visible = true;
        this.spray(S, S.h.s, S.h.d, 14, 1.3);
        c7.hud.say("Henk is weer aan boord!", "“Ik ben mijn bril kwijt.”", 2600, "#a9e59a");
      } else c7.hud.say("Te ver weg!", "Vaar dichter naar Henk toe", 900, "#ff8a7a");
    },

    update(dt, S, t) {
      const T = c7.U.time.value;
      const H = G.held;
      const inp = { x: (H.right ? 1 : 0) - (H.left ? 1 : 0), y: (H.up ? 1 : 0) - (H.down ? 1 : 0) };
      const R = S.water.rap(S.s);
      const flow = 4.7 + 3.5 * R;
      S.cd -= dt;
      S.vs = c7.ease(S.vs, flow + inp.y * (inp.y > 0 ? 2.3 : 2.6), 1.6, dt);
      const k = S.path.curv(S.s);
      S.vd = c7.ease(S.vd, inp.x * 3.7 - k * S.vs * S.vs * 0.55, 2.3, dt);
      S.psi = c7.ease(S.psi, inp.x * 0.42 + Math.sin(T * 1.1) * 0.10 * R, 2.2, dt);
      S.spin = c7.ease(S.spin, 0, 1.6, dt);
      S.s += (S.vs * dt) / Math.max(0.5, 1 - k * S.d);
      S.d += S.vd * dt;
      if (inp.x) S.side = -inp.x;
      this.paddle(dt, S, t, inp.x || inp.y);

      // banks
      const w = S.path.width(S.s) - 1.25;
      if (Math.abs(S.d) > w) {
        const hit = Math.abs(S.vd) > 1.6;
        S.d = Math.sign(S.d) * w;
        S.vd *= -0.55;
        S.vs *= 0.8;
        if (hit) this.hurt(S, 0.07, "Tegen de kant");
      }
      // rocks
      for (const r of S.rocks) {
        const ds = r.s - S.s;
        if (ds < -5 || ds > 55) continue;
        if (Math.random() < dt * 14 * (0.3 + R)) this.spray(S, r.s - r.r * 0.8, r.d + (Math.random() - 0.5) * r.r, 1, 1.1);
        const dx = ds / 1.45; // the raft is longer than wide
        const dd = r.d - S.d;
        const l = Math.hypot(dx, dd);
        const m = r.r + 0.92;
        if (l < m) {
          const e = Math.sign(-dd) || 1;
          S.d += e * (m - l) * 1.1;
          S.vd = e * 3.4;
          S.vs *= 0.35;
          if (Math.abs(ds) > 0.4 && ds > 0) S.s -= 0.12;
          S.spin += -e * 0.35 * (S.cd > 0 ? 0 : 1);
          if (S.cd <= 0) this.spray(S, S.s + 1.5, S.d, 16, 1.5);
          this.hurt(S, 0.19, "KNAL! Rots geraakt", true);
        }
      }
      // drops
      for (const f of S.drops) {
        if (!f.said && S.s > f.s - 48) {
          f.said = 1;
          c7.hud.say("WATERVAL!", "Recht vooruit houden!", 2200, "#8ad4ff");
        }
        if (!f.done && S.s > f.s + 3) {
          f.done = true;
          S.shake = 1.7;
          S.vy -= 2.5;
          S.splash = 1;
          this.spray(S, S.s + 2.4, S.d - 0.6, 26, 2.1);
          this.spray(S, S.s + 2.4, S.d + 0.6, 26, 2.1);
          if (Math.abs(S.psi) > 0.33) this.hurt(S, 0.2, "Scheef over de waterval!", true);
          else c7.hud.say("JIEHAAA!", "", 1300, "#ffd873");
        }
      }
      S.splash = Math.max(0, (S.splash || 0) - dt * 0.55);
      if (R > 0.6 && Math.random() < dt * 9) this.spray(S, S.s + 2.2, S.d + (Math.random() - 0.5) * 1.6, 3, 1.3 * R);
      c7.post.u.drops.value = c7.clamp(R * 0.35 + S.splash * 1.2, 0, 1);

      // man overboard
      if (S.man === 0 && S.s > FALL) {
        S.man = 1;
        S.crew[2].visible = false;
        S.henk.visible = true;
        S.h = { s: S.s + 7, d: S.d > 0 ? S.d - 4 : S.d + 4, t: 0 };
        S.h.goal = -Math.sign(S.d || 1) * S.path.width(S.s) * 0.5;
        S.shake = 1;
        this.spray(S, S.h.s, S.h.d, 20, 1.6);
        c7.hud.say("HENK LIGT IN HET WATER!", "Vaar naar hem toe en druk op spatie", 3600, "#ff5a48");
      }
      if (S.man === 1) {
        const h = S.h;
        h.t += dt;
        const f = 4.7 + 3.5 * S.water.rap(h.s);
        h.s += f * dt * (h.s - S.s > 26 ? 0.35 : h.s < S.s ? 1.25 : 0.72);
        // he drifts around the rocks and stays in the middle part of the river
        const ww = S.path.width(h.s) * 0.55;
        h.d = c7.ease(h.d, c7.clamp(h.goal + Math.sin(h.t * 0.5) * 2, -ww, ww), 0.6, dt);
        for (const r of S.rocks) if (Math.abs(r.s - h.s) < 5 && Math.abs(r.d - h.d) < r.r + 1) h.d += Math.sign(h.d - r.d || 1) * dt * 5;
        const q = S.path.at(h.s, h.d, {});
        S.henk.position.set(q.x, S.water.y(h.s, h.d, T) + 0.02 + Math.sin(h.t * 3) * 0.06, q.z);
        S.henk.rotation.y = q.yaw + Math.PI;
        for (const [n, o] of [["armL", 0], ["armR", 2]]) {
          const a = S.henk.getObjectByName("zwemmer_" + n);
          if (a) a.rotation.x = Math.sin(h.t * 7 + o) * 0.5;
        }
        if (Math.random() < dt * 8) this.spray(S, h.s, h.d, 1, 0.8);
        if (h.t > HELP) G.c7level5.lose("Je hebt Henk niet op tijd uit het water gehaald. Hij staat rillend aan de kant en praat niet meer met je.", 0.8);
      }

      const q = this.float(dt, S, T);
      const look = S.path.curv(S.s + 12) * 5;
      S.cam.rotation.set(-0.17 - S.pit * 0.35, c7.ease(S.cam.rotation.y, -look - S.psi * 0.4, 2.5, dt), -S.rol * 0.4, "YXZ");
      S.fx.update(dt);
      S.lods.forEach((g) => g.lod(S.boat.position));
      if (S.s > S.end) {
        if (S.man === 1) return G.c7level5.lose("Je bent er, maar Henk ligt nog in de rivier!", 0.8);
        c7.hud.say("Gehaald!", "Iedereen nat, iedereen heel. Bijna iedereen.", 3200, "#ffd873");
        G.c7level5.win(3.4);
      }
      return q;
    },

    after(dt, S, over) {
      const win = S.ended.win;
      S.vs = c7.ease(S.vs, win ? 1.6 : 0.8, 0.9, dt);
      S.s += S.vs * dt;
      S.d = c7.ease(S.d, win ? S.path.width(S.s) - 3 : S.d, 0.6, dt);
      S.psi = c7.ease(S.psi, 0, 2, dt);
      this.float(dt, S, c7.U.time.value);
      if (!win) S.boat.position.y -= c7.smooth(0, 1.6, over) * 0.5;
      this.paddle(dt, S, S.t, false);
      S.fx.update(dt);
      S.lods.forEach((g) => g.lod(S.boat.position));
      c7.post.u.drops.value *= Math.exp(-dt * 1.5);
    },

    draw(ctx, S) {
      const H = c7.hud;
      H.bar(ctx, 24, 28, 130, `LUCHT IN DE BOOT ${Math.max(0, Math.round(S.air * 100))}%`, S.air, S.air > 0.4 ? "#7fd18a" : "#ffb040", S.air < 0.3);
      H.bar(ctx, G.W - 168, 28, 148, `RIVIER nog ${Math.max(0, Math.round(S.end - S.s))} m`, S.s / S.end, "#8ad4ff");
      if (S.man === 1) {
        const left = HELP - S.h.t;
        const ds = S.h.s - S.s;
        const dd = S.h.d - S.d;
        const close = Math.abs(ds) < 4.2 && Math.abs(dd) < 3.4;
        H.panel(ctx, G.W / 2 - 104, 14, 208, 46, 0.6);
        H.text(ctx, `HENK: ${Math.max(0, left).toFixed(0)} s`, G.W / 2 + 12, 32, 15, left < 8 ? "#ff5a48" : "#ffd873");
        H.text(ctx, close ? "SPATIE!" : ds > 4 ? `${Math.round(Math.hypot(ds, dd))} m vooruit` : ds < -4 ? "achter je: ↓ tegenhouden" : dd > 0 ? "rechts van je" : "links van je", G.W / 2 + 12, 51, 12, close ? "#a9e59a" : "#fff");
        ctx.save();
        ctx.translate(G.W / 2 - 80, 37);
        ctx.rotate(Math.atan2(dd, ds));
        ctx.fillStyle = "#ff5a48";
        ctx.beginPath();
        ctx.moveTo(0, -15);
        ctx.lineTo(9, 10);
        ctx.lineTo(0, 4);
        ctx.lineTo(-9, 10);
        ctx.fill();
        ctx.restore();
      } else if (S.t < 9) H.hint(ctx, "← → sturen  ·  ↑ harder  ·  ↓ tegenhouden");
      if (S.air < 0.35) {
        ctx.fillStyle = `rgba(160,20,10,${0.10 + 0.05 * Math.sin(S.t * 6)})`;
        ctx.fillRect(0, 0, G.W, G.H);
      }
    },
    status: (S) => `Raften · lucht ${Math.max(0, Math.round(S.air * 100))}%${S.man === 1 ? " · HENK OVERBOORD" : ""}`,
  });
})();
