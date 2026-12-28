// Chapter 8, level 3 (63 years): the first winter. One night in a log cabin.
(() => {
  const c7 = G.c7;
  const H = c7.hud;
  const R = Math.random;
  const PI = Math.PI;
  const NIGHT = 150;
  const LOGS = 4;
  const KIND = ["winter", "winter", "arbeider", "boer", "loopster", "winter", "dikke"];
  const NAME = { n: "aan de achterkant", e: "rechts", s: "aan de voorkant", d: "de deur" };
  const inside = (p) => !!p && Math.abs(p.x) < 4.65 && Math.abs(p.z) < 3.68;

  G.c8level3 = c7.fpsLevel({
    title: "Level 3: De eerste winter (63 jaar)",
    intro: `Een blokhut in het bos, 25 graden onder nul. Houd het vol tot <b>zonsopgang</b>!<br>
      Ze komen door de <b>ramen</b> en de <b>deur</b>. <b>G</b> bij een raam = plank ervoor timmeren · <b>G</b> bij de haard = blok hout op het vuur · <b>G</b> bij de deur = open/dicht.<br>
      Hout op? Achter in de tuin staat het <b>houthok</b>. <b>Spatie</b> = schieten · <b>R</b> = laden · <b>1 / 2</b> = jachtgeweer of wandelstok.`,
    next: "c8level4",
    needs: { tex: ["wood", "rock", "snow", "fabric", "leather", "concrete", "bark"], packs: ["z_level3", "z_los", "z_wapens", "z_bloed", "flora", "z_winter", "z_arbeider", "z_boer", "z_loopster", "z_dikke", "z_henk"], sky: "z_nacht" },
    far: 420,

    build(S) {
      const T = c7.T;
      c7.light(S, { sky: "z_nacht", density: 0.012, sunI: 0.5, envI: 1.5, expo: 1.75, disc: 0, shadowSize: 26, glow: [0.004, 0.006, 0.01] });
      S.sat = 0.95;
      c7.house(S, "z_level3", {});
      // snow as far as you can see
      const g = S.track(new T.PlaneGeometry(700, 700, 140, 140).rotateX(-PI / 2));
      const p = g.attributes.position;
      for (let i = 0; i < p.count; i++) {
        const x = p.getX(i);
        const z = p.getZ(i);
        const d = Math.hypot(x, z);
        p.setY(i, -0.12 + c7.smooth(24, 90, d) * (1.4 + 2.2 * Math.sin(x * 0.045 + 1) * Math.cos(z * 0.05) + 1.2 * Math.sin(x * 0.11 + z * 0.08)));
        p.setX(i, x * (0.25 + 0.75 * Math.min(1, d / 350)));
        p.setZ(i, z * (0.25 + 0.75 * Math.min(1, d / 350)));
      }
      g.computeVertexNormals();
      const uv = g.attributes.uv;
      for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i), p.getZ(i));
      const sn = new T.Mesh(g, c7.mat({ tex: "snow", uvs: 0.34, color: new T.Color(0.86, 0.9, 0.98), rough: 0.9 }));
      sn.receiveShadow = true;
      S.scene.add(sn);
      // a snowed-up forest around it
      const rnd = c7.rng(12);
      const it = [];
      for (let i = 0; i < 330; i++) {
        const a = rnd() * 6.283;
        const d = i < 16 ? 15.5 + rnd() * 4 : 20 + Math.pow(rnd(), 1.4) * 95;
        const x = Math.cos(a) * d;
        const z = Math.sin(a) * d;
        if (d < 21 && Math.abs(x) < 9 && z > 0) continue;
        it.push(c7.mtx(x, -0.35, z, rnd() * 6, 0.62 + rnd() * 0.55));
        if (d < 21) S.nav.boxes.push({ x0: x - 0.25, x1: x + 0.25, z0: z - 0.25, z1: z + 0.25, h: 3, on: true });
      }
      S.nav.fill();
      const white = (n) => c7.variant(c7.model("flora", n), "wit", (m) => c7.hook(m, "wit", (s) => (s.fragmentShader = s.fragmentShader.replace("#include <lights_physical_fragment>", "diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.70, 0.76, 0.86), smoothstep(0.05, 0.75, inverseTransformDirection(normal, viewMatrix).y) * 0.92);\n#include <lights_physical_fragment>"))));
      S.trees = c7.scatter({ near: white("den1"), far: white("den_ver"), items: it, cell: 26, lod: 46, max: 200 });
      S.scene.add(S.trees);
      // warm light out of the windows, on the snow
      const cv = document.createElement("canvas");
      cv.width = cv.height = 64;
      const x2 = cv.getContext("2d");
      const im = x2.createImageData(64, 64);
      for (let j = 0; j < 64; j++)
        for (let i = 0; i < 64; i++) {
          const v = j / 63;
          const w = 0.30 + 0.62 * v;
          const u = Math.abs(i / 31.5 - 1) / w;
          im.data.set([255, 255, 255, 255 * (1 - c7.smooth(0.7, 1.05, u)) * Math.pow(1 - v, 1.6) * c7.smooth(0, 0.06, v)], (j * 64 + i) * 4);
        }
      x2.putImageData(im, 0, 0);
      S.glowM = new T.MeshBasicMaterial({ map: S.track(new T.CanvasTexture(cv)), color: new T.Color(0.32, 0.13, 0.035), transparent: true, blending: T.AdditiveBlending, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -6 });
      S.W = S.spots.ramen.map((w, i) => {
        const sg = w.s === "n" || w.s === "w" ? -1 : 1;
        const q = { ...w, i, n: 0, boards: [], hp: 0, d: new Uint16Array(S.nav.nx * S.nav.nz), hot: 0 };
        q.out = w.ax === "z" ? { x: w.x, z: w.z + sg * 0.72 } : { x: w.x + sg * 0.72, z: w.z };
        q.inn = w.ax === "z" ? { x: w.x, z: w.z - sg * 0.75 } : { x: w.x - sg * 0.75, z: w.z };
        q.dir = w.ax === "z" ? [0, sg] : [sg, 0];
        for (let k = 0; k < 3; k++) {
          const m = c7.thing(S, "z_los", "plank", 0, 0, 0);
          const pv = new T.Group();
          pv.add(m);
          const bb = new T.Box3().setFromObject(m);
          const sz = bb.getSize(new T.Vector3());
          const c = bb.getCenter(new T.Vector3());
          m.position.sub(c);
          const long = sz.x > sz.y ? 0 : 1;
          pv.userData = { long, k: 1.62 / Math.max(sz.x, sz.y, sz.z) };
          const h = new T.Group();
          h.add(pv);
          if (sz.z === Math.max(sz.x, sz.y, sz.z)) m.rotation.y = PI / 2;
          else if (long) pv.rotation.z = PI / 2;
          pv.scale.setScalar(pv.userData.k);
          h.position.set(w.x - q.dir[0] * 0.05, 1.16 + k * 0.32, w.z - q.dir[1] * 0.05);
          h.rotation.set(0, w.ax === "z" ? 0 : PI / 2, [0.05, -0.09, 0.07][k] * (i % 2 ? 1 : -1), "YXZ");
          S.scene.add(h);
          q.boards.push({ h, y: h.position.y, r: h.rotation.z, fall: 0 });
        }
        const gl = new T.Mesh(S.track(new T.PlaneGeometry(4.6, 5.2).rotateX(-PI / 2)), S.glowM);
        gl.position.set(w.x + q.dir[0] * 3.1, -0.105, w.z + q.dir[1] * 3.1);
        gl.rotation.y = Math.atan2(q.dir[0], q.dir[1]);
        S.scene.add(gl);
        return q;
      });
      const D = S.spots.deur;
      S.door = new c7.Door(S, { x: D[0], z: D[1], w: 1.05, ang: 1.75, speed: 4 });
      S.dg = { door: true, s: "d", x: D[0], z: D[1], out: { x: D[0], z: D[1] + 0.8 }, dir: [0, 1], hp: 100, d: new Uint16Array(S.nav.nx * S.nav.nz), hot: 0 };
      for (const q of [...S.W, S.dg]) S.nav.field(q.out.x, q.out.z, q.d);
      S.gore = new c7.Gore(S, { floor: (x, z) => (inside({ x, z }) ? 0 : -0.11) });
      const floor = (x, z) => (inside({ x, z }) ? 0 : -0.12);
      S.horde = new c7.Horde(S, { stun: 0.8, blob: true, dmg: 12, maxAttack: 2, floor });
      S.me = new c7.Fps(S, { arms: ["geweer", "stok"], floor, heal: 5, noise: 0, soft: 0.95 });
      S.loot = new c7.Loot(S);
      S.shells = S.loot.add({ model: "patronen", x: 4.15, z: 2.0, up: 0.72, scale: 1.5, r: 1.35, got: () => ((S.me.stock.geweer += 12), (S.shT = 32), H.say("+12 patronen", "", 1200, "#ffd98a")) });
      S.loot.add({ model: "ehbo", x: 1.7, z: -1.9, up: 0.85, col: [0.5, 0.2, 0.18], got: () => ((S.me.hp = Math.min(100, S.me.hp + 40)), H.say("EHBO-koffer", "+40 gezondheid", 1300, "#9fe8a8")) });
      S.henk = new c7.Friend(S, "henk", { x: S.spots.henk[0], z: S.spots.henk[1], max: 2 });
      const sp = c7.pack("z_bloed").img.spat;
      S.flame = new c7.Particles(S, { max: 90, img: sp, grid: 4, add: true, near: 0.2, order: 5 });
      S.smoke = new c7.Particles(S, { max: 60, img: c7.pack("common").img.sprites, grid: 4, near: 1, order: 4 });
      S.snow = c7.weather(S, { n: 5200, box: 26, snow: true, size: 0.016, a: 0.75, col: [0.35, 0.4, 0.5], clip: [-5.4, -4.4, 5.4, 4.4, 4.6] });
      this.reset(S);
      S.lk2.value = 1;
      S.envBase = 1;
      S.sun0 = S.sun.color.clone();
    },

    reset(S) {
      S.horde.clear();
      S.gore.clear();
      S.loot.reset();
      const P = S.spots;
      S.me.put(P.start[0], P.start[1], P.start[2]);
      S.me.stock = { geweer: 24 };
      Object.assign(S.henk, { x: P.henk[0], z: P.henk[1], yaw: 1, vx: 0, vz: 0 });
      S.door.set(0);
      S.dg.hp = 100;
      S.W.forEach((w, i) => {
        w.n = [2, 1, 1, 2][i];
        w.hp = 0;
        w.boards.forEach((b, k) => this.board(b, k < w.n));
      });
      Object.assign(S, { clock: 0, fire: 0.85, warm: 1, logs: 3, planks: 9, next: 5, busy: 0, dawn: 0, shT: 0, over_: 0, said: {}, step: 0 });
      S.goal = null;
      S.sky.material.uniforms.gain.value = 1;
      S.sky.material.uniforms.over.value.set(0, 0, 0, 0);
      S.sun.intensity = 0.5;
      if (S.sun0) S.sun.color.copy(S.sun0);
      S.onDead = c7.bitten(L, ["Koud buiten. En nu ben jij ook koud.", "De zombies zitten nu lekker bij jouw haardvuur.", "Henk had nog zó gezegd: eerst de ramen!"]);
    },
    board(b, on) {
      b.h.visible = on;
      b.fall = 0;
      b.h.position.y = b.y;
      b.h.rotation.z = b.r;
      b.h.rotation.x = 0;
    },
    begin() {
      H.say("Middernacht…", "Houd het vuur aan en de ramen dicht", 3000);
    },

    // what G does here: { t: text, f: action }
    hier(S) {
      const f = S.me;
      const P = S.spots;
      const d = (a, b) => Math.hypot(f.x - a, f.z - b);
      const w = S.W.filter((q) => q.n < 3 && d(q.inn.x, q.inn.z) < 1.35).sort((a, b) => d(a.inn.x, a.inn.z) - d(b.inn.x, b.inn.z))[0];
      if (d(P.hok[0], P.hok[1]) < 2.4 && (S.logs < LOGS || S.planks < 9)) return { t: "hout en planken pakken", f: () => ((S.logs = LOGS), (S.planks = Math.max(S.planks, 9)), H.say("Armen vol hout!", "Snel weer naar binnen", 1600, "#ffd98a")) };
      if (d(P.haard[0], P.haard[1]) < 1.6 && S.logs > 0 && S.fire < 0.95) return { t: `blok hout op het vuur (nog ${S.logs})`, f: () => ((S.logs--), (S.fire = Math.min(1, S.fire + 0.36)), this.sparks(S, 26)) };
      if (w && S.planks > 0) return { t: `plank voor het raam (nog ${S.planks})`, f: () => this.nail(S, w) };
      if (d(P.deur[0], P.deur[1]) < 1.7) {
        if (S.dg.hp <= 0) return S.planks > 1 ? { t: "deur repareren (2 planken)", f: () => ((S.planks -= 2), (S.dg.hp = 100), S.door.go(0)) } : null;
        return S.door.want < 0.5 ? { t: "deur open", f: () => S.door.go(1) } : { t: "deur dicht", f: () => S.door.go(0) };
      }
      return null;
    },
    nail(S, w) {
      this.board(w.boards[w.n], true);
      w.n++;
      w.hp = 0;
      S.planks--;
      S.busy = 0.55;
      S.shake = 0.35;
    },
    gadget(S) {
      if (S.busy > 0 || S.me.dead) return;
      const a = this.hier(S);
      if (!a) return;
      S.busy = 0.35;
      a.f();
    },
    sparks(S, n) {
      const h = S.spots.haard;
      for (let i = 0; i < n; i++) S.flame.add({ x: h[0] - 0.7 + (R() - 0.5) * 0.3, y: 0.3 + R() * 0.2, z: h[1] + (R() - 0.5) * 0.6, vx: 0.2 + R() * 0.5, vy: 1 + R() * 1.4, vz: (R() - 0.5) * 0.7, life: 0.5 + R() * 0.6, size: 0.012, drag: 1, col: [2.6, 1.1, 0.3], a: 1, cell: 10 });
    },

    // a zombie that works on a window or on the door
    raid(S, q, dt, p) {
      const g = q.gate;
      const D = S.door;
      if (!p) return void (q.vx = q.vz = 0);
      if (q.job !== "klim" && !inside(p) && Math.hypot(p.x - q.x, p.z - q.z) < 13) return this.chase(q);
      if (q.job !== "klim" && inside(p) && D.want > 0.5 && Math.hypot(q.x - D.x, q.z - D.z - 0.7) < 7) return this.chase(q);
      const face = (dx, dz) => {
        const w = Math.atan2(-dx, -dz);
        q.yaw += Math.atan2(Math.sin(w - q.yaw), Math.cos(w - q.yaw)) * Math.min(1, dt * 5);
      };
      if (q.job === "naar") {
        const dx = g.out.x + q.off * Math.abs(g.dir[1]) - q.x;
        const dz = g.out.z + q.off * Math.abs(g.dir[0]) - q.z;
        const l = Math.hypot(dx, dz) || 1;
        let x = dx / l;
        let z = dz / l;
        if (l > 2.5) {
          const f = S.nav.dir(q.x, q.z, (this.tmp ||= {}), g.d);
          if (f.ok) [x, z] = [f.x, f.z];
        }
        const v = q.speed * (q.hitT > 0 ? 0.15 : 1);
        q.state = q.crawl ? "kruip" : "loop";
        face(x, z);
        q.vx = c7.ease(q.vx, x * v, 6, dt);
        q.vz = c7.ease(q.vz, z * v, 6, dt);
        if (l < 0.35) q.job = "bons";
        return;
      }
      q.vx = q.vz = 0;
      if (q.job === "bons") {
        face(-g.dir[0], -g.dir[1]);
        q.state = q.crawl ? "kruip" : "bons";
        g.hot = 0.6;
        if (g.door) {
          g.hp -= dt * 7;
          if (R() < dt * 2.4) D.shake = 0.35;
          if (g.hp <= 0) {
            D.go(1);
            H.say("De deur is eruit!", "Repareren kan met 2 planken (G)", 1800, "#ff7a5a");
          }
          return;
        }
        if (g.n > 0) {
          g.hp += dt * (q.name === "dikke" ? 2 : 1);
          if (g.hp > 5.5) {
            g.hp = 0;
            g.n--;
            g.boards[g.n].fall = 0.001;
            if (!g.n) H.say(`Raam ${NAME[g.s]} is open!`, "", 1300, "#ff9a7a");
          }
          return;
        }
        if (g.climb && !g.climb.gone && g.climb.state !== "dood" && g.climb.job === "klim") return;
        g.climb = q;
        q.job = "klim";
        q.k = 0;
        q.ghost = q.fly = true;
        return;
      }
      // over the window sill
      q.k += dt / 2.1;
      const k = c7.smooth(0, 1, q.k);
      q.state = "kruip";
      face(-g.dir[0], -g.dir[1]);
      q.x = c7.lerp(g.out.x, g.inn.x, k);
      q.z = c7.lerp(g.out.z, g.inn.z, k);
      q.y = Math.sin(Math.min(1, k * 1.15) * PI) * 0.35 + c7.smooth(0, 0.3, k) * (1 - c7.smooth(0.72, 1, k)) * 0.66;
      if (q.k >= 1) {
        q.ghost = q.fly = false;
        q.ai = null;
        q.state = q.crawl ? "kruip" : "op";
        q.up = 0.9;
      }
    },
    chase(q) {
      q.ai = null;
      q.awake = true;
      q.state = q.crawl ? "kruip" : "loop";
    },
    give(S, q, g) {
      q.gate = g || S.W.concat(S.dg).sort((a, b) => Math.hypot(a.out.x - q.x, a.out.z - q.z) - Math.hypot(b.out.x - q.x, b.out.z - q.z))[0];
      q.job = "naar";
      q.off = (R() - 0.5) * 0.7;
      q.ai = (z, dt, p) => this.raid(S, z, dt, p);
    },
    spawn(S) {
      const g = R() < 0.16 ? S.dg : S.W[(R() * 4) | 0];
      const n = KIND[(R() * KIND.length) | 0];
      const a = Math.atan2(g.dir[0], g.dir[1]) + (R() - 0.5) * 0.9;
      const z = S.horde.add(n, { x: g.out.x + Math.sin(a) * 14, z: g.out.z + Math.cos(a) * 14, awake: true, hp: n === "dikke" ? 190 : 88, speed: (n === "loopster" ? 1.25 : n === "dikke" ? 0.7 : 0.9) + R() * 0.25, r: n === "dikke" ? 0.42 : 0.3 });
      z.x = c7.clamp(z.x, -20, 20);
      z.z = c7.clamp(z.z, -20, 20);
      this.give(S, z, g);
    },

    update(dt, S, t) {
      const f = S.me;
      const Z = S.horde;
      S.clock += dt;
      S.busy -= dt;
      const N = S.clock / NIGHT;
      // the fire and the cold
      S.fire = Math.max(0, S.fire - dt / 58);
      const inn = inside(f);
      S.warm = c7.clamp(S.warm + (inn ? (S.fire > 0.04 ? 0.07 : -0.035) : -0.018) * dt, 0, 1);
      if (S.warm <= 0) {
        f.hp -= dt * 5;
        f.safe = 0;
        if (f.hp <= 0 && !f.dead) f.hurt(1);
      }
      if (S.fire < 0.22 && !S.said.fire) {
        S.said.fire = 1;
        H.say("Het vuur gaat bijna uit!", S.logs ? "G bij de haard = hout erop" : "Haal hout uit het houthok in de tuin", 2600, "#ffb36a");
      } else if (S.fire > 0.5) S.said.fire = 0;
      const P = S.spots;
      S.goal = S.logs ? (inn ? null : (S.gDeur ||= { x: P.deur[0], z: P.deur[1] - 0.6, label: "Naar binnen", direct: true })) : (S.gHok ||= { x: P.hok[0], z: P.hok[1], label: "Houthok", direct: true });
      this.glow(dt, S, t);
      f.update(dt);
      f.x = c7.clamp(f.x, -19.5, 19.5);
      f.z = c7.clamp(f.z, -19.5, 14.8);
      // more and more of them
      S.next -= dt;
      const max = 3 + Math.floor(N * 4);
      if (S.next <= 0 && !S.dawn && Z.all.length < max) {
        this.spawn(S);
        S.next = c7.lerp(9.5, 6.2, N) * (0.7 + R() * 0.6);
      }
      for (const q of Z.all) if (!q.ai && q.state !== "op" && !inside(q) && inside(f) && S.door.want < 0.5) this.give(S, q);
      Z.update(dt, f);
      S.gore.update(dt);
      S.loot.update(dt, t);
      if (!S.shells.on && (S.shT -= dt) < 0) S.loot.show(S.shells, true);
      S.door.update(dt);
      S.henk.follow(dt, { x: S.spots.henk[0], z: S.spots.henk[1] }, { dist: 0.4, dmg: 45 });
      this.boards(dt, S);
      S.trees.lod(f);
      c7.follow(S, f.rig.position);
      // sunrise
      if (S.clock > NIGHT && !S.dawn) {
        S.dawn = 0.001;
        H.say("De zon komt op!", "Min 25 graden… de zombies zijn vastgevroren!", 3400, "#ffd98a");
        for (const q of Z.all) if (q.job !== "klim") ((q.ai = () => ((q.vx = q.vz = 0))), (q.t = q.sd), (q.state = "idle"), (q.pose = () => {}));
        L.win(4.2);
      }
    },
    glow(dt, S, t) {
      const fl = 0.93 + 0.03 * Math.sin(t * 2.3) + 0.02 * Math.sin(t * 3.7 + 1); // a calm glow
      S.lk2.value = (0.10 + 2.3 * Math.pow(S.fire, 0.7)) * fl;
      S.lk.value = 1;
      const w = S.lk2.value * 0.5;
      S.glowM.color.setRGB(0.34 * w, 0.13 * w, 0.035 * w);
      const h = S.spots.haard;
      S.ft = (S.ft || 0) + dt * (6 + 26 * S.fire) * (S.fire > 0 ? 1 : 0);
      while (S.ft > 1) {
        S.ft--;
        const k = 0.35 + 0.65 * S.fire;
        S.flame.add({ x: h[0] - 0.72 + (R() - 0.5) * 0.22, y: 0.20 + R() * 0.08, z: h[1] + (R() - 0.5) * 0.62 * k, vx: 0, vy: 0.7 + R() * 0.7 * k, vz: 0, grav: -0.6, life: 0.35 + R() * 0.4, size: 0.13 + 0.16 * k * R(), grow: -0.12, spin: (R() - 0.5) * 2, col: [1.5, 0.62 + R() * 0.2, 0.16], a: 0.62, cell: 12 + ((R() * 4) | 0), fadeIn: 0.06 });
      }
      S.flame.update(dt);
      if (S.fire > 0.05 && R() < dt * 7) S.smoke.add({ x: -5.2 + (R() - 0.5) * 0.3, y: 5.3, z: (R() - 0.5) * 0.3, vx: 0.5, vy: 0.9, vz: 0.15, life: 6, size: 0.3, grow: 0.5, drag: 0.1, col: [0.06, 0.07, 0.09], a: 0.4, cell: (R() * 4) | 0 });
      S.smoke.update(dt);
      S.snow.update(dt, { x: 0.9, y: -1.4, z: 0.4 }, { x: S.me.vx, y: 0, z: S.me.vz });
      if (S.dawn) {
        S.dawn = Math.min(1, S.dawn + dt / 3.6);
        const k = c7.smooth(0, 1, S.dawn);
        S.sky.material.uniforms.gain.value = 1 + 5 * k;
        S.sky.material.uniforms.over.value.set(0.62, 0.34, 0.26, 0.55 * k);
        S.sun.intensity = 0.5 + 3.2 * k;
        S.sun.color.setRGB(0.62 + 0.38 * k, 0.78 - 0.1 * k, 1 - 0.55 * k);
        S.lk.value = 1 + 5 * k;
      }
    },
    boards(dt, S) {
      for (const w of [...S.W, S.dg]) {
        w.hot -= dt;
        for (const b of w.boards || []) {
          if (b.fall > 0) {
            b.fall += dt;
            b.h.position.y = Math.max(0.05, b.y - 4.9 * b.fall * b.fall);
            b.h.rotation.x = Math.min(PI / 2, b.fall * 3);
            if (b.fall > 6) this.board(b, false);
          } else if (b.h.visible) b.h.rotation.z = b.r + (w.hot > 0 ? Math.sin(S.clock * 60) * 0.008 : 0);
        }
      }
    },
    after(dt, S) {
      S.me.update(dt, { freeze: true });
      S.horde.update(dt * 0.5, S.me.dead ? null : S.me);
      S.gore.update(dt);
      this.glow(dt, S, (S.clock += dt));
      this.boards(dt, S);
    },
    idle(t, S, dt) {
      const f = S.me;
      f.v = 0;
      f.yaw = S.spots.start[2] - 0.3 + Math.sin(t * 0.25) * 0.5;
      f.apply(dt);
      S.henk.pose(dt);
      S.henk.place();
      this.glow(dt, S, t);
      S.trees.lod(f);
      c7.follow(S, f.rig.position);
    },
    over(ctx, S) {
      const f = S.me;
      H.bar(ctx, 20, 66, 110, "VUUR", S.fire, S.fire > 0.25 ? "#ff9a4a" : "#ff5a48", S.fire < 0.22);
      H.bar(ctx, 20, 102, 110, "WARMTE", S.warm, S.warm > 0.35 ? "#ffd98a" : "#8ac8ff", S.warm < 0.35);
      H.panel(ctx, 12, 124, 126, 24, 0.5);
      H.text(ctx, `Hout ${S.logs}  ·  Planken ${S.planks}`, 20, 140, 11, "#fff", "left", 700);
      // the clock
      const m = Math.min(420, (S.clock / NIGHT) * 420);
      H.panel(ctx, G.W / 2 - 60, 12, 120, 34, 0.5);
      H.text(ctx, `${String((m / 60) | 0).padStart(2, "0")}:${String((m % 60) | 0).padStart(2, "0")}`, G.W / 2, 32, 17, "#fff", "center", 800);
      ctx.fillStyle = "rgba(255,255,255,0.2)";
      ctx.fillRect(G.W / 2 - 50, 38, 100, 3);
      ctx.fillStyle = "#ffd98a";
      ctx.fillRect(G.W / 2 - 50, 38, 100 * Math.min(1, S.clock / NIGHT), 3);
      // the cabin from above, with the state of every window
      const x0 = G.W - 76;
      const y0 = 56;
      const s = 9;
      H.panel(ctx, x0 - 58, y0 - 46, 116, 92, 0.5);
      ctx.strokeStyle = "rgba(255,255,255,0.45)";
      ctx.lineWidth = 2;
      ctx.strokeRect(x0 - 4.6 * s, y0 - 3.6 * s, 9.2 * s, 7.2 * s);
      const bl = Math.sin(performance.now() / 80) > 0;
      for (const w of [...S.W, S.dg]) {
        const n = w.door ? (w.hp <= 0 || S.door.want > 0.5 ? 0 : 3) : w.n;
        ctx.strokeStyle = w.hot > 0 && bl ? "#ffffff" : ["#ff4a38", "#ff9a4a", "#ffd98a", "#7ad08a"][n];
        ctx.lineWidth = w.hot > 0 ? 6 : 4;
        ctx.beginPath();
        const a = w.ax === "x" ? [0, 0.75] : [0.75, 0];
        ctx.moveTo(x0 + (w.x - a[0]) * s, y0 + (w.z - a[1]) * s);
        ctx.lineTo(x0 + (w.x + a[0]) * s, y0 + (w.z + a[1]) * s);
        ctx.stroke();
      }
      for (const q of S.horde.all) {
        if (Math.abs(q.x) > 6 || Math.abs(q.z) > 4.8) continue;
        ctx.fillStyle = "#ff5a48";
        ctx.fillRect(x0 + q.x * s - 2, y0 + q.z * s - 2, 4, 4);
      }
      ctx.save();
      ctx.translate(x0 + c7.clamp(f.x, -5.9, 5.9) * s, y0 + c7.clamp(f.z, -4.6, 4.6) * s);
      ctx.rotate(-f.yaw);
      ctx.fillStyle = "#bfe0ff";
      ctx.beginPath();
      ctx.moveTo(0, -6);
      ctx.lineTo(4, 5);
      ctx.lineTo(-4, 5);
      ctx.fill();
      ctx.restore();
      const a = !S.ended && this.hier(S);
      if (a) H.hint(ctx, `G = ${a.t}`);
      // ice on the glass of your spectacles
      const k = 1 - c7.smooth(0.05, 0.6, S.warm);
      if (k > 0.01) {
        const g = ctx.createRadialGradient(G.W / 2, G.H / 2, G.H * (0.62 - 0.25 * k), G.W / 2, G.H / 2, G.W * 0.6);
        g.addColorStop(0, "rgba(200,225,255,0)");
        g.addColorStop(1, `rgba(205,228,255,${0.7 * k})`);
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, G.W, G.H);
      }
    },
    hud: {},
    status: (S) => (S.dawn ? "🌅 Zonsopgang!" : `🔥 Houd vol: nog ${Math.max(0, Math.ceil(NIGHT - S.clock))} s`),
  });
  const L = G.c8level3;
})();
