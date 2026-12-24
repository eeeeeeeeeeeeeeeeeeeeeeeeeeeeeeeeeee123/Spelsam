// Chapter 7, level 3 (53 years): a parachute jump from 4000 metres.
(() => {
  const c7 = G.c7;
  const TOP = 4000;
  const HI = 1500;
  const LO = 700;
  const RINGS = 6;

  G.c7level3 = c7.level({
    title: "Level 3: Parachutespringen (53 jaar)",
    intro: `De motor went, dus nu wil je <b>hoger</b>. Veel hoger: je springt uit een vliegtuig op 4000 meter.<br>
      Vrije val: <b>← → ↑ ↓</b> om door de oranje rookringen te vallen, die brengen je boven het landingsveld.<br>
      Trek je parachute met <b>spatie</b> tussen <b>1500 en 700 meter</b>. Stuur daarna met <b>← →</b> naar de roos en druk vlak boven de grond op <b>spatie</b> om af te remmen.`,
    next: "c7level4",
    needs: { tex: ["grass", "leather", "fabric", "bark"], packs: ["level3", "flora", "cars"], sky: "hoog" },
    fov: 74,
    near: 0.05,
    far: 45000,

    build(S) {
      const T = c7.T;
      c7.light(S, { sky: "hoog", density: 0.000045, sunI: 4.2, envI: 0.95, expo: 1.0, shadowSize: 30, ground: [0.12, 0.15, 0.08], falloff: 0.00022, base: 0, horizon: true });
      const P = c7.pack("level3");
      const tf = P.img.land_ver;
      const tn = P.img.land_nabij;
      tf.wrapS = tf.wrapT = T.MirroredRepeatWrapping;
      tf.needsUpdate = true;
      const m = new T.MeshStandardMaterial({ roughness: 0.95 });
      c7.hook(m, "map3", (s) => {
        s.uniforms.tf = { value: tf };
        s.uniforms.tn = { value: tn };
        s.uniforms.td = { value: c7.tex("grass").c };
        s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nvarying vec3 vWp;").replace("#include <fog_vertex>", "#include <fog_vertex>\nvWp = (modelMatrix * vec4(transformed, 1.0)).xyz;");
        s.fragmentShader = s.fragmentShader.replace("#include <common>", "#include <common>\nvarying vec3 vWp; uniform sampler2D tf, tn, td;").replace(
          "#include <map_fragment>",
          `vec2 u = vec2(vWp.x, -vWp.z); vec3 a = texture2D(tf, u / 8000.0 + 0.5).rgb; vec2 q = u / 1024.0 + 0.5; vec2 e = 1.0 - smoothstep(vec2(0.47), vec2(0.5), abs(q - 0.5));
           a = mix(a, texture2D(tn, q).rgb, e.x * e.y); float d = length(vWp - cameraPosition);
           vec3 g = texture2D(td, u * 0.5).rgb * 0.6 + texture2D(td, u * 0.083).rgb * 0.4; float k = (1.0 - smoothstep(20.0, 420.0, d)); a *= mix(1.0, dot(g, vec3(0.33)) / 0.135, k * 0.8);
           float l = dot(a, vec3(0.3, 0.6, 0.1)); a = mix(vec3(l), a, 0.82) * 1.25; diffuseColor.rgb = a;`,
        );
      });
      const g = new T.PlaneGeometry(64000, 64000, 32, 32);
      g.rotateX(-Math.PI / 2);
      const land = new T.Mesh(S.track(g), m);
      land.receiveShadow = true;
      S.scene.add(land);

      const add = (n, x, z, ry = 0, s = 1, y = 0) => {
        const o = c7.model("level3", n);
        o.position.set(x, y, z);
        o.rotation.y = ry;
        o.scale.multiplyScalar(s);
        o.traverse((q) => q.isMesh && (q.castShadow = q.receiveShadow = true));
        S.scene.add(o);
        return o;
      };
      add("doel", 0, 0);
      add("hangar", 172, -290, 0.148);
      add("windzak", -24, -30);
      add("vliegtuig", 120, -235, -1.2, 1, 0.93);
      S.fans = [add("fan1", 15.5, 7, 1.0), add("fan2", 17, 5, 1.2), add("fan1", 17.6, 8, 1.1), add("fan2", 14.5, 9.6, 0.8)];
      const R = c7.rng(3);
      ["auto1", "auto2", "bus1", "auto3", "auto2"].forEach((n, i) => {
        const o = c7.model("cars", n);
        o.position.set(130 + i * 4, 0, -312 + i * 0.6);
        S.scene.add(o);
      });
      // trees and houses stand where they are on the photograph
      const J = P.json;
      const mk = (a, k) => c7.unpack(a, k);
      const near = c7.scatter({ near: c7.model("flora", "loof1"), far: c7.model("flora", "loof_ver"), items: mk(J.trees, 0.95), cell: 120, lod: 120, max: 1500 });
      const hs = mk(J.houses);
      const h1 = c7.scatter({ near: c7.model("level3", "huis"), items: hs.filter((_, i) => i % 3), cell: 260, lod: 1600, max: 1600, cast: false });
      const h2 = c7.scatter({ near: c7.model("level3", "huis2"), items: hs.filter((_, i) => i % 3 === 0), cell: 260, lod: 1600, max: 1600, cast: false });
      const h3 = c7.scatter({ near: c7.model("level3", "boerderij"), items: mk(J.farms), cell: 260, lod: 1700, max: 1700, cast: false });
      const gr = [];
      for (let i = 0; i < 2600; i++) {
        const a = R() * 6.28;
        const r = 15 + Math.pow(R(), 0.6) * 60;
        gr.push(c7.mtx(Math.cos(a) * r, -0.02, Math.sin(a) * r, R() * 6, 0.35 + R() * 0.4));
      }
      const gg = c7.scatter({ near: c7.model("flora", "gras1"), items: gr, cell: 20, lod: 45, max: 45, cast: false });
      S.lods = [near, h1, h2, h3, gg];
      S.lods.forEach((q) => S.scene.add(q));

      // clouds to fall through
      const spr = c7.pack("common").img.sprites;
      S.cloud = new c7.Particles(S, { max: 420, img: spr, grid: 4, near: 60, order: 3 });
      S.banks = [];
      for (let i = 0; i < 30; i++) {
        const a = R() * 6.28;
        const r = i < 4 ? 90 + R() * 200 : 300 + R() * 3300;
        const c = { x: -350 + Math.cos(a) * r, y: 2050 + R() * 260, z: 60 + Math.sin(a) * r, r: 90 + R() * 120 };
        S.banks.push(c);
        for (let k = 0; k < 13; k++) {
          const b = R() * 6.28;
          const e = Math.sqrt(R()) * c.r;
          const up = R();
          S.cloud.add({ x: c.x + Math.cos(b) * e, y: c.y + (up - 0.35) * c.r * 0.5, z: c.z + Math.sin(b) * e, life: 1e9, size: 50 + R() * 55, a: 0.55, col: [1.0 + up * 0.35, 1.02 + up * 0.35, 1.08 + up * 0.32], cell: (R() * 4) | 0, fadeIn: 1e-9 });
        }
      }
      S.smoke = new c7.Particles(S, { max: 320, img: spr, grid: 4, near: 2, order: 4 });

      // plane in the air
      S.plane = new T.Group();
      S.plane.add(c7.model("level3", "vliegtuig"));
      const cab = c7.model("level3", "cabine");
      S.plane.add(cab);
      S.sein = {};
      for (const n of ["sein_rood", "sein_groen"]) {
        const o = cab.getObjectByName(n);
        o.material = S.track(o.material.clone());
        S.sein[n] = o.material;
      }
      const ins = (S.ins = c7.model("level3", "instructeur3"));
      ins.position.set(0.12, 0.07, -0.30);
      ins.rotation.y = -2.2;
      S.insArm = ins.getObjectByName("instructeur3_armR");
      S.plane.add(ins);
      S.plane.traverse((o) => o.isMesh && (o.castShadow = o.receiveShadow = true));
      S.scene.add(S.plane);
      S.inner = new T.PointLight(0xfff2e0, 2.2, 6, 1.6);
      S.inner.position.set(0.1, 1.35, 1.2);
      S.plane.add(S.inner);

      // friends in free fall
      S.pals = ["springer1", "springer2"].map((n, i) => {
        const o = new T.Group();
        const b = c7.model("level3", n);
        b.position.y = -1.2;
        const c = new T.Group();
        c.add(b);
        o.add(c);
        const ch = c7.model("level3", "scherm2");
        ch.visible = false;
        o.add(ch);
        S.scene.add(o);
        return { o, c, ch, off: new T.Vector3(i ? 3.4 : 1.2, i ? -8.5 : -6.5, i ? 4.8 : -4.6), open: 0 };
      });
      // you
      S.me = new T.Group();
      S.scene.add(S.me);
      S.me.add(S.cam);
      S.armR = c7.model("level3", "arm_rechts");
      S.armL = c7.model("level3", "arm_links");
      S.needle = S.armL.getObjectByName("alt_naald");
      S.nq = S.needle.quaternion.clone();
      S.cam.add(S.armR, S.armL);
      S.chute = new T.Group();
      S.sail = c7.model("level3", "scherm");
      S.sail.position.set(0, 0.05, 0.30);
      S.chute.add(S.sail);
      S.legs = c7.model("level3", "benen");
      S.legs.position.y = -0.55;
      S.chute.add(S.legs);
      S.togR = c7.model("level3", "stuurhand_rechts");
      S.togL = c7.model("level3", "stuurhand_links");
      S.chute.add(S.togR, S.togL);
      S.me.add(S.chute);
      for (const o of [S.armR, S.armL, S.chute]) o.traverse((q) => q.isMesh && ((q.frustumCulled = false), (q.castShadow = q.receiveShadow = true)));
      S.R = R;
      this.reset(S);
      this.idle(0, S, 0);
    },

    reset(S) {
      const T = c7.T;
      Object.assign(S, { phase: "plane", pos: new T.Vector3(-640, TOP, 190), vel: new T.Vector3(48, 0, 0), yaw: -Math.PI / 2, rings: 0, ring: 0, pt: 0, open: 0, twist: 0, tw: 0, turn: 0, roll: 0, pitch: 0, lastKey: 0, green: 0, landed: false, wind: [1.8, 0.4], flare: 0, spd: 1 });
      Object.assign(S, { said: 0, flSaid: 0, fl: 0, up: 0, pull: 0, white: 0, flat: 0, tw: 0 });
      S.chute.children.forEach((c) => (c.visible = true));
      S.sail.rotation.set(0, 0, 0);
      S.armR.visible = S.armL.visible = true;
      S.pals.forEach((p) => {
        p.open = 0;
        p.ch.visible = false;
        p.o.rotation.set(0, 0, 0);
      });
      S.smoke.clear();
      S.gates = [];
      let x = -560;
      let z = 170;
      for (let i = 0; i < RINGS; i++) {
        const y = 3460 - i * 340;
        x += 44 + S.R() * 52;
        z += (S.R() - 0.62) * 100;
        S.gates.push({ x, y, z, done: 0 });
        for (let k = 0; k < 40; k++) {
          const a = (k / 40) * 6.283;
          S.smoke.add({ x: x + Math.cos(a) * 15, y: y + (S.R() - 0.5) * 1.5, z: z + Math.sin(a) * 15, life: 1e9, size: 3.2 + S.R() * 1.2, a: 0.8, col: [1.9, 0.75, 0.12], cell: k % 4, fadeIn: 1e-9 });
        }
      }
      S.chute.visible = false;
      S.plane.visible = true;
    },

    begin(S) {
      this.reset(S);
      c7.hud.say("4000 meter", "Wacht op groen licht…", 2600);
    },

    // camera in the open door
    door(S, dt, t) {
      const p = S.plane;
      p.position.copy(S.pos);
      p.rotation.set(Math.sin(t * 1.7) * 0.012, S.yaw, Math.sin(t * 1.1) * 0.02);
      const lean = S.phase === "plane" ? c7.smooth(0, 3, S.t) : 0.35 + Math.sin(t * 0.4) * 0.3;
      const off = new c7.T.Vector3(-0.02 - lean * 0.42, 1.36 - lean * 0.06 + Math.sin(t * 13) * 0.004, 1.06);
      off.applyEuler(p.rotation);
      S.me.position.copy(S.pos).add(off);
      S.me.rotation.set(0, S.yaw + Math.PI / 2 - 0.30 + Math.sin(t * 0.5) * 0.08, 0, "YXZ");
      S.cam.rotation.set(-0.22 - lean * 0.34, 0, Math.sin(t * 1.3) * 0.02);
      S.insArm.rotation.x = -0.4 + Math.sin(t * 6) * (S.green ? 0.35 : 0.06);
      const f = (m, c, on) => m.emissive.setRGB(...(on ? c : [0, 0, 0]));
      f(S.sein.sein_rood, [8, 0.3, 0.2], !S.green);
      f(S.sein.sein_groen, [0.3, 7, 1], !!S.green);
      this.hands(S, t, 0.25);
      S.armR.position.y -= 0.12;
      S.armL.position.y -= 0.16;
    },

    hands(S, t, wind) {
      const j = (k) => (Math.sin(t * 31 + k) + Math.sin(t * 47 + k * 2)) * 0.004 * wind;
      const s = S.roll * 0.12;
      S.armR.position.set(0.40 + j(1), -0.16 + j(2) - s, -0.56);
      S.armR.rotation.set(1.02 + j(3) * 3, -0.10, -0.30 + S.roll * 0.3);
      S.armL.position.set(-0.40 + j(4), -0.16 + j(5) + s, -0.56);
      S.armL.rotation.set(1.02 + j(6) * 3, 0.10, 0.30 + S.roll * 0.3);
      if (S.pull > 0) {
        // reach for the handle on the hip and throw it out
        const k = Math.sin(Math.min(1, S.pull) * Math.PI);
        S.armR.position.y -= k * 0.42;
        S.armR.position.x += k * 0.1;
        S.armR.rotation.x -= k * 0.9;
      }
      const a = (S.pos.y / 1000 / 4.5) * Math.PI * 2;
      S.needle.quaternion.copy(S.nq).multiply(new c7.T.Quaternion().setFromAxisAngle(new c7.T.Vector3(0, 1, 0), -a));
    },

    idle(t, S, dt) {
      if (S.phase === "plane") {
        S.pos.set(-640, TOP, 190);
        this.door(S, dt, t);
      }
      S.pals.forEach((p) => (p.o.visible = false));
      S.cloud.update(dt);
      S.smoke.update(dt);
      S.lods.forEach((g) => (g.visible = false));
    },

    action(S) {
      if (S.phase === "plane" && S.green) {
        S.phase = "fall";
        S.ft = 0;
        S.vel.set(30, -6, 0);
        const d = S.plane.position.clone();
        S.pos.set(d.x - 0.2, d.y + 0.6, d.z - 1.9);
        S.pals.forEach((p) => {
          p.o.visible = true;
          p.o.position.copy(S.pos).add(p.off).add(new c7.T.Vector3(0, 30, 0));
        });
        S.flat = 0;
        c7.hud.say("SPRONG!", "Val door de oranje ringen", 1800, "#ffd873");
      } else if (S.phase === "fall") {
        if (S.pos.y > 2300) return c7.hud.say("Nog niet!", "Trek tussen 1500 en 700 meter", 1100, "#ff8a7a");
        S.phase = "open";
        S.pull = 0.001;
        S.open = 0;
        S.early = S.pos.y > HI;
        c7.hud.say(S.early ? "Vroeg getrokken" : "Parachute!", S.early ? "Dan moet je lang zweven" : "", 1200, "#a9e59a");
      } else if (S.phase === "glide" && S.pos.y < 16) S.flare = 1;
    },

    dir(S, dx) {
      if (S.phase === "twist" && dx && dx !== S.lastKey) {
        S.lastKey = dx;
        S.tw -= 0.2;
        S.shake = 0.3;
      }
    },

    update(dt, S, t) {
      const T = c7.T;
      const p = S.pos;
      const v = S.vel;
      const u = c7.post.u;
      const H = G.held;
      const ix = (H.right ? 1 : 0) - (H.left ? 1 : 0);
      const iy = (H.up ? 1 : 0) - (H.down ? 1 : 0);
      S.cloud.update(dt);
      S.smoke.update(dt);
      if (S.phase === "plane") {
        p.x += 6 * dt;
        this.door(S, dt, t);
        if (S.t > 4 && !S.green) {
          S.green = 1;
          c7.hud.say("GROEN! Springen!", "Druk op spatie", 60000, "#a9e59a");
        }
        if (S.green && S.t > 11) this.action(S);
        S.lods.forEach((g) => (g.visible = false));
        return;
      }
      // the plane flies on
      if (S.plane.visible) {
        S.plane.position.x += 52 * dt;
        S.plane.position.y += 2 * dt;
        if (S.plane.position.distanceTo(p) > 900) S.plane.visible = false;
      }
      const inCloud = S.banks.reduce((a, c) => Math.max(a, 1 - Math.hypot(p.x - c.x, p.z - c.z, (p.y - c.y) * 2.6) / (c.r * 1.05)), 0);
      S.white = c7.ease(S.white || 0, c7.clamp(inCloud * 2.2, 0, 0.82), 5, dt);

      if (S.phase === "fall" || (S.phase === "open" && S.open < 0.12)) {
        S.ft += dt;
        S.flat = c7.ease(S.flat || 0, 1, 1.4, dt);
        const vt = -(iy > 0 ? 72 : iy < 0 ? 50 : 58);
        v.y = c7.ease(v.y, vt, 0.75, dt);
        // screen up = forward (+x), screen right = +z
        v.x = c7.ease(v.x, 4 + iy * 17, 1.7, dt);
        v.z = c7.ease(v.z, ix * 19, 1.7, dt);
        p.addScaledVector(v, dt);
        S.roll = c7.ease(S.roll, -ix * 0.35, 4, dt);
        S.pitch = c7.ease(S.pitch, iy * 0.14, 3, dt);
        const buf = 0.012;
        S.me.position.copy(p);
        S.me.rotation.set(0, S.yaw, 0, "YXZ");
        const tumble = Math.max(0, 1 - S.ft / 1.6);
        S.cam.rotation.set(-1.12 * S.flat - 0.25 - S.pitch + Math.sin(t * 29) * buf * 0.4 - tumble * 2.2, 0, S.roll + Math.sin(t * 23) * buf * 0.5 + tumble * 0.9, "YXZ");
        this.hands(S, t, 1);
        u.rush.value = c7.clamp((-v.y - 25) / 60, 0, 0.55);
        // rings
        const g = S.gates[S.ring];
        if (g && p.y < g.y) {
          const d = Math.hypot(p.x - g.x, p.z - g.z);
          g.done = d < 17 ? 1 : -1;
          S.ring++;
          if (g.done > 0) {
            S.rings++;
            c7.flash(1, 0.6, 0.2, 0.25);
            c7.hud.say(["Raak!", "Mooi!", "Lekker!", "Precies goed!", "Als een adelaar!", "Perfect!"][S.rings - 1], `${S.rings} van ${RINGS} ringen`, 900, "#ffc070");
          }
        }
        if (S.phase === "fall") {
          if (p.y < HI && !S.said) {
            S.said = 1;
            c7.hud.say("NU TREKKEN!", "Spatie", 4000, "#ffd873");
          }
          if (p.y < 260) {
            u.fade.value = 1;
            G.c7level3.lose("Je trok te laat aan je parachute. Dat is precies waar het om draait bij parachutespringen.", 0.5);
          }
        }
      }
      if (S.phase === "open") {
        S.pull += dt * 2.2;
        if (S.pull > 0.8) S.open = Math.min(1, S.open + dt * 0.8);
        if (S.open > 0.12) {
          S.chute.visible = true;
          v.y = c7.ease(v.y, -9, 2.6, dt);
          v.x = c7.ease(v.x, 6, 2, dt);
          v.z = c7.ease(v.z, 0, 2, dt);
          p.addScaledVector(v, dt);
          S.shake = Math.max(S.shake, (1 - S.open) * 1.1);
        }
        if (S.open >= 1) {
          S.phase = "twist";
          S.tw = 1;
          S.lastKey = 0;
          c7.hud.say("De lijnen zijn gedraaid!", "Druk snel afwisselend op ← en →", 5000, "#ff8a7a");
        }
      } else if (S.phase === "twist") {
        v.y = c7.ease(v.y, -12, 2, dt);
        p.addScaledVector(v, dt);
        S.twist += dt * 2.6 * Math.max(0.2, S.tw);
        S.tw = Math.min(1, S.tw + dt * 0.10);
        if (S.tw <= 0) {
          S.phase = "glide";
          c7.hud.say("Los!", "Stuur naar de rood-witte roos", 2200, "#a9e59a");
        }
      } else if (S.phase === "glide") {
        S.twist = c7.ease(S.twist % 6.283, S.twist % 6.283 > 3.14 ? 6.283 : 0, 3, dt);
        S.turn = c7.ease(S.turn, ix, 3, dt);
        S.yaw -= S.turn * 0.85 * dt;
        const fast = iy > 0 ? 1 : 0;
        const slow = iy < 0 ? 1 : 0;
        S.fl = c7.ease(S.fl || 0, S.flare ? 1 : 0, 3.5, dt);
        const fw0 = (13 + fast * 5 - slow * 5) * (1 - S.fl * 0.75);
        const sink = (10.4 + fast * 9 - slow * 2 + Math.abs(S.turn) * 3.2) * (1 - S.fl * 0.8);
        // hands off: the canopy turns towards the target by itself, and slows down above it
        const d0 = Math.hypot(p.x, p.z);
        if (!ix && d0 > 12) {
          const e = Math.atan2(p.x, p.z) - S.yaw;
          S.yaw += c7.clamp(Math.atan2(Math.sin(e), Math.cos(e)), -0.6, 0.6) * 0.75 * dt;
        }
        const fw = fw0 * (p.y < 120 ? c7.clamp(d0 / 26, 0.3, 1) : 1);
        const hx = -Math.sin(S.yaw);
        const hz = -Math.cos(S.yaw);
        v.x = c7.ease(v.x, hx * fw + S.wind[0], 2, dt);
        v.z = c7.ease(v.z, hz * fw + S.wind[1], 2, dt);
        v.y = c7.ease(v.y, -sink, 2, dt);
        p.addScaledVector(v, dt);
        if (p.y < 15 && !S.flSaid) {
          S.flSaid = 1;
          c7.hud.say("SPATIE!", "Remmen voor een zachte landing", 1500, "#ffd873");
        }
        if (p.y <= 1.65) return this.land(S);
      }
      if (S.chute.visible) {
        const k = c7.smooth(0, 1, S.open);
        S.me.position.copy(p);
        const sw = Math.sin(t * 1.5) * 0.03;
        S.me.rotation.set(0, S.yaw + S.twist, 0, "YXZ");
        S.chute.rotation.set(-0.05 - v.y * 0.002 + sw * 0.5, 0, S.turn * 0.38 + sw);
        S.chute.position.set(0, -0.62, 0.02);
        S.sail.scale.set(0.12 + 0.88 * k, 0.55 + 0.45 * k, 0.2 + 0.8 * k);
        S.up = c7.ease(S.up || 0, S.phase === "twist" || (S.phase === "open" && S.open > 0.2) ? 1 : 0, 2.5, dt);
        S.cam.rotation.set(c7.lerp(-0.6, p.y < 40 ? -0.12 : -0.30, k) + S.up * 1.0, 0, S.turn * 0.22 + sw * 0.6, "YXZ");
        const brk = S.fl || 0;
        const pr = Math.max(0, S.turn) + brk;
        const pl = Math.max(0, -S.turn) + brk;
        S.armR.visible = S.armL.visible = S.phase === "open";
        this.hands(S, t, 0.4);
        S.togR.visible = S.togL.visible = S.phase !== "open";
        S.togR.position.set(0.47, 0.72 - pr * 0.30, -0.62 + pr * 0.08);
        S.togR.rotation.set(1.25, 0.0, 0.16);
        S.togL.position.set(-0.47, 0.72 - pl * 0.30, -0.62 + pl * 0.08);
        S.togL.rotation.set(1.25, 0.0, -0.16);
        u.rush.value = 0;
        S.legs.rotation.x = 0.15 + sw * 2;
      }
      // where you will come down with this heading
      const near = p.y < 640;
      S.lods.forEach((g) => {
        g.visible = near;
        if (near) g.lod(S.me.position);
      });
      this.pals(dt, S, t);
      S.fans.forEach((f, i) => {
        for (const s of ["armR", "armL"]) {
          const a = f.getObjectByName((i % 2 ? "fan2_" : "fan1_") + s);
          if (a) a.rotation.z = Math.sin(t * 7 + i * 2 + (s === "armL" ? 1 : 0)) * 0.35;
        }
      });
    },

    pals(dt, S, t) {
      S.pals.forEach((q, i) => {
        const o = q.o;
        if (S.phase === "fall" && S.pos.y > 1750) {
          const w = S.pos.clone().add(q.off);
          w.x += Math.sin(t * 0.6 + i * 3) * 1.2;
          w.z += Math.cos(t * 0.5 + i * 2) * 1.0;
          o.position.lerp(w, 1 - Math.exp(-dt * 1.6));
          o.position.y += S.vel.y * dt * 0.62;
          q.c.rotation.set(-1.35 + Math.sin(t * 2 + i) * 0.06, i ? -1.2 : -2.0, Math.sin(t * 1.3 + i) * 0.1, "YXZ");
        } else {
          // they track away and open
          q.open = Math.min(1, q.open + dt * 0.5);
          if (S.phase === "fall" && q.open < 0.5) {
            o.position.x += dt * (i ? 26 : 8);
            o.position.z += dt * (i ? 14 : -26);
            o.position.y += S.vel.y * dt;
          } else {
            q.ch.visible = true;
            q.ch.scale.setScalar(0.3 + 0.7 * q.open);
            q.c.rotation.set(0, 0, 0);
            o.rotation.y += dt * 0.12 * (i ? 1 : -1);
            o.position.y = Math.max(-1000, o.position.y - 8.5 * dt);
            o.position.x += -Math.sin(o.rotation.y) * 10 * dt;
            o.position.z += -Math.cos(o.rotation.y) * 10 * dt;
            if (o.position.y < 1) o.visible = false;
          }
        }
      });
    },

    land(S) {
      const d = Math.hypot(S.pos.x, S.pos.z);
      S.pos.y = 1.65;
      S.landed = true;
      S.hard = !S.fl || S.fl < 0.45;
      S.shake = S.hard ? 1.6 : 0.4;
      S.dist = d;
      const m = Math.round(d);
      if (d > 60) {
        c7.hud.say("Mis…", `${m} meter naast de roos`, 2400, "#ff8a7a");
        G.c7level3.lose(d > 260 ? `Je landde ${m} meter verderop, midden tussen de koeien. Zorg dat je onder je parachute naar de rood-witte roos blijft sturen.` : `Net niet: ${m} meter naast de roos (60 mag). Stuur wat eerder naar het midden.`, 2.2);
      } else {
        c7.hud.say(d < 9 ? "IN DE ROOS!" : "Geland!", `${m} meter van het midden · ${S.rings} van ${RINGS} ringen${S.hard ? " · au, je knieën" : ""}`, 3600, "#ffd873");
        G.c7level3.win(3.6);
      }
    },

    after(dt, S, over) {
      if (!S.landed) return;
      const t = S.t + over;
      S.pos.x += S.vel.x * dt * Math.exp(-over * 3) * 0.5;
      S.pos.z += S.vel.z * dt * Math.exp(-over * 3) * 0.5;
      S.pos.y = S.hard ? c7.lerp(1.65, 0.7, c7.smooth(0, 0.35, over) * c7.smooth(2.6, 1.6, over)) : 1.65;
      S.me.position.copy(S.pos);
      // the canopy sinks down behind you
      S.chute.children.forEach((c) => c !== S.sail && (c.visible = false));
      S.sail.rotation.x = c7.ease(S.sail.rotation.x, 1.5, 1.5, dt);
      S.sail.scale.y = c7.ease(S.sail.scale.y, 0.35, 1.4, dt);
      const f = S.fans[0].position;
      const want = Math.atan2(-(f.x - S.pos.x), -(f.z - S.pos.z));
      S.yaw += Math.atan2(Math.sin(want - S.yaw), Math.cos(want - S.yaw)) * (1 - Math.exp(-dt * 1.6));
      S.me.rotation.set(0, S.yaw, 0, "YXZ");
      S.cam.rotation.set(c7.ease(S.cam.rotation.x, S.hard && over < 0.6 ? -0.8 : -0.05, 3, dt), 0, c7.ease(S.cam.rotation.z, 0, 3, dt), "YXZ");
      S.fans.forEach((q, i) => {
        q.position.y = Math.abs(Math.sin(t * 6 + i)) * 0.12;
        for (const s of ["armR", "armL"]) {
          const a = q.getObjectByName((i % 2 ? "fan2_" : "fan1_") + s);
          if (a) a.rotation.z = Math.sin(t * 9 + i * 2) * 0.4;
        }
      });
      S.lods.forEach((g) => ((g.visible = true), g.lod(S.me.position)));
    },

    draw(ctx, S, t) {
      const H = c7.hud;
      const p = S.pos;
      if (S.white > 0.01) {
        ctx.fillStyle = `rgba(232,238,245,${S.white})`;
        ctx.fillRect(0, 0, G.W, G.H);
      }
      if (S.phase === "plane") return H.hint(ctx, S.green ? "SPATIE = springen" : "Wacht tot het licht groen wordt");
      // height ladder
      const x = 30;
      const y0 = 70;
      const h = 280;
      H.panel(ctx, x - 14, y0 - 34, 82, h + 48, 0.5);
      H.text(ctx, `${Math.max(0, Math.round(p.y))} m`, x + 27, y0 - 14, 15, "#fff");
      const yy = (m) => y0 + h - (c7.clamp(m, 0, TOP) / TOP) * h;
      ctx.fillStyle = "rgba(255,255,255,0.15)";
      ctx.fillRect(x, y0, 10, h);
      ctx.fillStyle = "rgba(80,210,110,0.85)";
      ctx.fillRect(x, yy(HI), 10, yy(LO) - yy(HI));
      ctx.fillStyle = "rgba(255,80,60,0.75)";
      ctx.fillRect(x, yy(LO), 10, yy(0) - yy(LO));
      H.text(ctx, "trek", x + 15, (yy(HI) + yy(LO)) / 2 + 4, 10, "#a9e59a", "left");
      for (const g of S.gates || []) {
        ctx.fillStyle = g.done > 0 ? "#ffa030" : g.done < 0 ? "#666" : "#ffd9a8";
        ctx.fillRect(x - 3, yy(g.y) - 1, 16, 2.5);
      }
      ctx.fillStyle = "#fff";
      ctx.beginPath();
      ctx.moveTo(x + 12, yy(p.y));
      ctx.lineTo(x + 20, yy(p.y) - 5);
      ctx.lineTo(x + 20, yy(p.y) + 5);
      ctx.fill();
      // compass to the next ring or the target
      const g = S.phase === "fall" ? S.gates[S.ring] : null;
      const tx = g ? g.x : 0;
      const tz = g ? g.z : 0;
      const dx = tx - p.x;
      const dz = tz - p.z;
      const d = Math.hypot(dx, dz);
      const a = Math.atan2(dx, -dz) + S.yaw;
      H.panel(ctx, G.W - 122, 12, 110, 84, 0.5);
      ctx.save();
      ctx.translate(G.W - 67, 46);
      ctx.rotate(a);
      ctx.fillStyle = g ? "#ffa030" : "#ff5a48";
      ctx.beginPath();
      ctx.moveTo(0, -20);
      ctx.lineTo(11, 12);
      ctx.lineTo(0, 5);
      ctx.lineTo(-11, 12);
      ctx.fill();
      ctx.restore();
      H.text(ctx, g ? `ring ${S.ring + 1}: ${Math.round(d)} m` : `roos: ${Math.round(d)} m`, G.W - 67, 86, 12, "#fff");
      if (S.phase === "glide") {
        // will you make it? landing distance with this height
        const reach = (p.y / 10.4) * 13;
        const s = d > reach * 1.15 ? "Te ver: recht erop af" : d < reach * 0.45 ? "Hoog genoeg: maak een rondje" : "Goed zo";
        H.text(ctx, s, G.W - 14, 112, 11, d > reach * 1.15 ? "#ff8a7a" : "#c9f0c0", "right");
        H.hint(ctx, "← → sturen  ·  ↑ sneller dalen  ·  spatie = remmen vlak boven de grond");
      } else if (S.phase === "fall") H.hint(ctx, p.y > HI ? "← → ↑ ↓ sturen door de ringen" : "SPATIE = parachute trekken!");
      else if (S.phase === "twist") {
        H.panel(ctx, G.W / 2 - 90, 180, 180, 24);
        ctx.fillStyle = "#ff8a7a";
        ctx.fillRect(G.W / 2 - 80, 188, 160 * c7.clamp(S.tw, 0, 1), 8);
      }
    },
    status: (S) => (S.phase === "plane" ? "In het vliegtuig" : `${Math.max(0, Math.round(S.pos.y))} m · ringen ${S.rings}/${RINGS}`),
  });
})();
