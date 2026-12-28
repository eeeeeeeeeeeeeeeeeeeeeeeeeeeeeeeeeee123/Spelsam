// Chapter 10, level 2 (82 years): out of the house in a laundry cart, and then the conveyor belt.
(() => {
  const c7 = G.c7;
  const H = c7.hud;
  const R = Math.random;
  const { sin, cos, PI, abs, min, max, hypot, atan2 } = Math;
  const BX = 200; // the factory stands here
  const EIND = 204;
  const V0 = 2.45;
  const OX = 25.6; // where mevrouw De Vries sits
  const OZ = 1.85;

  // the belt: what comes, and where
  function maak() {
    const r = c7.rng(82);
    const l = [];
    const soort = ["baal", "baal", "grijper", "borstel", "baal2", "pers", "lakens", "grijper", "borstel", "pers", "baal2"];
    let d = 16;
    let i = 0;
    while (d < EIND - 9) {
      const s = d < 26 ? "baal" : d < 34 ? "borstel" : d < 44 ? "pers" : soort[(i * 7 + ((r() * 3) | 0)) % soort.length];
      const q = { d, s, x: [-0.85, 0, 0.85][(r() * 3) | 0], kant: r() < 0.5 ? -1 : 1, ph: r() * 6, h: 1.5 };
      l.push(q);
      d += s === "lakens" ? 4.5 : 8.4 - 1.3 * (d / EIND) + r() * 1.4;
      i++;
    }
    return l;
  }

  const L = (G.c10level2 = c7.sluipLevel({
    title: "Level 2: De waswagen (82 jaar)",
    intro: `Na jullie nachtelijke wandeling is de <b>deurcode veranderd</b> en slaapt bewaker Joop niet meer. Door de voordeur kom je er niet meer uit. Maar elke dinsdag gaat de <b>vuile was</b> naar de wasserij in het dorp…<br>
      Je zit <b>in de waswagen</b>. Duw jezelf vooruit, maar alleen als niemand kijkt: een kar die vanzelf rijdt valt op! Hou <b>B of C</b> vast om <b>onder de lakens te duiken</b>; sta je dan stil, dan ben je onvindbaar.<br>
      Op de <b>lopende band</b>: <b>← →</b> = opzij rollen · <b>B of C</b> = plat gaan liggen.`,
    next: "c10level3",
    needs: { tex: [...c7.HUISTEX, "grass", "asphalt", "dirt", "bark", "z_staal", "rock"], packs: [...c7.HUISPAK, "b_was", "b_dok", "z_mens_zuster", "b_mens_broeder", "b_mens_dokter", "z_henk", "b_mens_g", "z_mens_oma", "flora", "cars", "z_stad"], sky: "hoog" },
    far: 420,
    hud: { adem: false },

    build(S) {
      const T = c7.T;
      const me = this;
      c7.light(S, { sky: "hoog", density: 0.0022, sunI: 2.6, envI: 0.9, expo: 1.0, shadowSize: 34 });
      c7.avondrood(S, { bounds: [-1, -40, 40, 12] });
      c7.terrein(S, {});
      c7.deuren(S, ["d12", "d14", "d16", "d11", "zaal1", "zaal2", "gang", "dienst", "personeel", "post", "kantoor", "behandel", "keuken", "was", "laad", "hal", "linnen"], ["d13", "d15", "d17", "bad", "berging", "wacht", "tuin", "laaduit", "uit"]);
      S.acts = [];

      S.me = new c7.Opa(S, { x: 20.4, z: -2.6, yaw: PI, speed: 1.35, eye: 1.2, duck: 0.62, waas: 0, floor: (x) => (x > 100 ? 1.02 : 0) });
      S.bril = true;
      // the cart round you
      const w = (S.wagen = new T.Group());
      w.add(c7.model("b_spul", "waswagen"));
      S.lak = c7.model("b_spul", "lakens");
      w.add(S.lak);
      w.traverse((x) => x.isMesh && ((x.frustumCulled = false), (x.castShadow = true), (x.material.side = T.DoubleSide)));
      S.me.rig.add(w);
      S.hk = new c7.Friend(S, "henk", { x: 7.6, z: -13.6, dist: 1.5 });
      S.ria = new c7.Wacht(S, "mens_zuster", [[27.5, 1.2, 1], [22.6, 1.3, 2.5, PI], [15, 1.2, 0.5], [6, 1.2, 3, 0], [16.5, 1.2, 1.5, PI], [25, 1.1, 0.5]], { naam: "ZUSTER RIA", v: 0.95, zicht: 11 });
      S.dok = new c7.Wacht(S, "mens_dokter", [[31.4, -3, 3, PI * -0.5], [31.4, -8.5, 1], [31.6, -13.4, 4, -PI / 2], [31.3, -9, 1], [31.6, 0.9, 2, PI / 2]], { naam: "DOKTER SMIT", v: 0.9, zicht: 10 });
      S.karim = new c7.Wacht(S, "mens_broeder", [[23.5, -10.9, 1], [17.5, -10.9, 3, 0], [10, -10.9, 1], [7, -10.9, 2, 0], [14, -11.0, 0.4], [14, -13.5, 6, PI * 0.25], [14.2, -10.9, 0.4]], { naam: "BROEDER KARIM", v: 0.95, zicht: 10 });
      S.betrapt = (q) => c7.vang(S, q, L, c7.pickOne(["“Die was… die leeft!”", "“Meneer! Kom uit die kar!”", "“Ik dacht al, wat een zware lakens.”"]));
      // a cart that stands still is just a cart
      S.licht = () => (S.me.v < 0.12 ? (S.me.crouch > 0.3 ? 0.05 : 0.36) : 1.1);
      S.stil = 0.7;
      S.oma = new c7.Person(S, "mens_oma", { state: "mens", x: OX, z: OZ });
      Object.assign(S.oma, { sit: true, yaw: 0.25 });
      const stoel = c7.model("b_dok", "stoel");
      stoel.position.set(OX + 0.02, 0, OZ + 0.08);
      stoel.rotation.y = 0.25;
      stoel.traverse((m) => m.isMesh && (m.castShadow = m.receiveShadow = true));
      S.scene.add(stoel);

      // ------------------------------------------------ the factory
      const F = (S.fab = new T.Group());
      F.position.set(BX, 0, 0);
      S.scene.add(F);
      const add = (n, x, y, z, ry = 0) => {
        const m = c7.model("b_was", n);
        m.position.set(x, y, z);
        m.rotation.y = ry;
        m.traverse((q) => q.isMesh && (q.receiveShadow = q.castShadow = n !== "hal"));
        F.add(m);
        return m;
      };
      const inst = (n, l) => {
        const g = c7.instances(c7.model("b_was", n), l, { cast: true });
        F.add(g);
        return g;
      };
      for (let i = 0; i < 3; i++) add("hal", 0, 0, -72 * i).traverse((q) => q.isMesh && (q.receiveShadow = true));
      inst("band", Array.from({ length: 53 }, (_, i) => c7.mtx(0, 0, 4 - i * 4, 0, 1)));
      const tr = [];
      S.rol = [];
      for (let i = 0; i < 17; i++)
        for (const s of [-1, 1]) {
          if ((i + (s > 0 ? 1 : 0)) % 4 === 3) continue;
          tr.push([s * 7.6, -6 - i * 12, s]);
        }
      inst("trommel", tr.map(([x, z, s]) => c7.mtx(x, 0, z, -s * PI / 2, 1)));
      S.trI = c7.instances(c7.model("b_was", "trommel_rol"), tr.map(() => c7.mtx(0, 0, 0)), {});
      F.add(S.trI);
      S.tr = tr;
      inst("trommel_ruit", tr.map(([x, z, s]) => c7.mtx(x - s * 1.03, 1.25, z, -s * PI / 2, 1)));
      const rnd = c7.rng(5);
      const kar = [], sta = [], la = [], lb = [];
      for (let i = 0; i < 40; i++) {
        const s = i % 2 ? 1 : -1;
        const z = 2 - i * 5.1;
        if (i % 3) kar.push(c7.mtx(s * (4 + rnd() * 1.2), 0, z, rnd() * 0.5 + (s > 0 ? PI / 2 : -PI / 2), 1));
        else sta.push(c7.mtx(s * 3.9, 0, z, rnd() * 6, 1), c7.mtx(s * 4.6, 0, z + 0.6, rnd() * 6, 1));
        for (let k = 0; k < 2; k++) (rnd() < 0.5 ? la : lb).push(c7.mtx(-s * (3.6 + k * 2.1), 4.0, z - 1.6, (rnd() - 0.5) * 0.2, 1));
      }
      inst("rolkar", kar);
      inst("stapel", sta);
      inst("laken1", la);
      inst("laken2", lb);
      S.obs = maak();
      for (const q of S.obs) {
        const z = -q.d;
        if (q.s === "baal") q.m = [add("baal", q.x, 0.9, z, q.ph)];
        if (q.s === "baal2") q.m = [-0.85, 0, 0.85].filter((x) => x !== q.x).map((x) => add("baal", x, 0.9, z, q.ph + x));
        if (q.s === "pers") add("pers", 0, 0, z), (q.m = [add("plaat", -0.68, 0, z), add("plaat", 0.68, 0, z)]);
        if (q.s === "borstel") add("borstel", 0, 0, z), (q.m = [add("borstel_rol", 0, 1.66, z)]);
        if (q.s === "grijper") q.m = [add("grijper", 0, 0.98, z)];
        if (q.s === "lakens") q.m = [-1, 1].map((s) => add(s < 0 ? "laken1" : "laken2", s * 0.85, 2.95, z));
      }
      S.klos = c7.instances((() => {
        const g = new T.Group();
        g.add(new T.Mesh(S.track(new T.BoxGeometry(2.6, 0.035, 0.06)), S.track(new T.MeshStandardMaterial({ color: 0x14161a, roughness: 0.8 }))));
        return g;
      })(), Array.from({ length: 26 }, (_, i) => c7.mtx(0, 0.905, -i * 1.4 + 4, 0, 1)));
      F.add(S.klos);
      S.hoop = add("hoop", 0, 0.88, 0);
      S.hoop.scale.set(0.8, 0.75, 1);
      S.volk = new c7.Folk(S, ["verkoper"], 6);
      for (const [x, z, y] of [[-4.6, -30, -1.6], [5, -76, 1.6], [-4.4, -118, -1.6], [4.8, -160, 1.6]]) S.volk.add({ n: "verkoper", x: BX + x, y: 0, z, yaw: y, pose: "staan" });
      // the light in the factory hangs above you
      const l = (S.boven = new T.SpotLight(0xfff4e0, 0, 26, 0.95, 0.8, 1.3));
      l.castShadow = true;
      l.shadow.mapSize.set(1024, 1024);
      l.shadow.camera.near = 1;
      l.shadow.camera.far = 14;
      l.shadow.bias = -0.0012;
      l.shadow.normalBias = 0.03;
      S.scene.add(l, l.target);
      S.put("cars", "truck1_trekker", BX - 6.5, 0, -230, PI);
      S.put("cars", "truck1_oplegger", BX - 6.5, 0, -230, PI);
      S.put("cars", "truck2_trekker", BX + 13, 0, -236, 0);
      S.put("cars", "truck2_oplegger", BX + 13, 0, -236, 0);
      S.put("cars", "auto2", BX + 3.6, 0, -224, 0.5);
      for (const [n, x] of [["rij2", -60], ["rij1", -20], ["rij3", 20], ["rij2", 60]]) S.put("z_stad", n, BX + x, 0, -272);
      for (const x of [-40, -14, 12, 38]) S.put("z_stad", "lantaarn", BX + x, 0, -258);
      S.plein = new T.Mesh(S.track(new T.PlaneGeometry(260, 200).rotateX(-PI / 2)), c7.mat({ tex: "asphalt", uvs: 0.25, rough: 0.9 }));
      const uv = S.plein.geometry.attributes.uv;
      for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 260, uv.getY(i) * 200);
      S.plein.position.set(BX, -0.03, -240);
      S.plein.receiveShadow = true;
      S.scene.add(S.plein);
      me.reset(S);
    },

    binnen(S, k) {
      // k: 0 the home, 1 the factory
      S.sun.intensity = k ? 0.0 : 0.0;
      S.boven.intensity = k ? 260 : 0;
      S.fab.visible = !!k;
      S.plein.visible = !!k;
      S.wagen.visible = !k;
      S.scene.environmentIntensity = k ? 0.42 : 0.9;
      S.sat = 1;
    },
    reset(S) {
      c7.sluipReset(S);
      S.deel = S.cp ? 1 : 0;
      Object.assign(S, { said: S.cp ? S.said : {}, gebeurd: {}, tijd: 0, zak: 0, wt: 0 });
      const f = S.me;
      f.put(20.4, -2.6, PI);
      f.r = 0.42;
      f.hp = 100;
      f.o.speed = 1.35;
      S.hk.x = 7.6;
      S.hk.z = -13.6;
      S.hk.y = 0;
      S.hk.yaw = PI * 0.75;
      S.hk.pose(0, 1);
      S.hk.place();
      S.ria.reset(2);
      S.dok.reset(0);
      S.karim.reset(3);
      S.oma.pose(0, 1);
      S.oma.place();
      this.binnen(S, S.deel);
      if (S.deel) this.band(S, S.cp - 1);
      else {
        S.doel = "Rol naar de laaddeur";
        S.wijs = { x: 6, y: 1.2, z: -14.5, txt: "Henk bij de laaddeur", tot: 2 };
      }
    },
    begin(S) {
      if (S.deel) return H.say("Opnieuw!", "Links, rechts, en plat onder de borstels door.", 2400, "#a8c8d8");
      H.say("In de waswagen", "↑ = duwen. Hou B of C vast = onder de lakens. Komt er iemand aan? Stil!", 5200, "#a8c8d8");
    },

    // ------------------------------------------------ on the belt
    band(S, cp) {
      const f = S.me;
      S.deel = 1;
      S.d = [0, 70, 140][cp] || 0;
      S.lx = 0;
      S.vx = 0;
      S.hitT = 1.2;
      f.hp = 100;
      f.put(BX, -S.d, 0);
      f.r = 0.3;
      S.wijs = null;
      S.doel = "Hou je hoofd laag!";
      S.obs.forEach((q) => (q.weg = q.d < S.d + 2));
      this.binnen(S, 1);
    },
    rit(S) {
      S.veilig = true;
      c7.film(S, [
        [0, () => H.say("HENK", "“Goedemorgen, wasserij! Deze kan mee. Voorzichtig… hij is wat zwaar.”", 3400, "#a8d8ff")],
        [2.6, () => (S.dicht = 1)],
        [4.2, () => {
          S.cp = 1;
          this.band(S, 0);
          S.me.update(0.016, { freeze: true });
        }],
        [4.4, () => H.say("Een half uur hobbelen later…", "Iemand kiepert de kar leeg. Je ligt op een lopende band.", 4200, "#ffd98a")],
        [6.0, () => ((S.dicht = 0), (S.veilig = false))],
      ]);
    },
    bandUpdate(dt, S, t) {
      const f = S.me;
      const v = V0 + 0.75 * min(1, S.d / EIND);
      S.d += v * dt;
      S.hitT -= dt;
      const k = (G.held.right || G.keys?.KeyD ? 1 : 0) - (G.held.left || G.keys?.KeyA ? 1 : 0);
      S.vx = c7.ease(S.vx, k * 1.75, 7, dt);
      S.lx = c7.clamp(S.lx + S.vx * dt, -0.95, 0.95);
      f.x = BX + S.lx;
      f.z = -S.d;
      f.yaw = -S.vx * 0.05;
      f.vx = f.vz = 0;
      const plat = !!(G.held.block || G.keys?.KeyC);
      S.lig = c7.ease(S.lig || 0, plat ? 1 : 0, 9, dt);
      f.update(dt, { freeze: true, oy: -0.62 - 0.34 * S.lig + 0.012 * sin(t * 21) });
      f.x = BX + S.lx;
      f.z = -S.d;
      f.rig.rotation.z = -S.vx * 0.07;
      const cp = S.d > 140 ? 3 : S.d > 70 ? 2 : 1;
      if (cp > S.cp) (S.cp = cp), H.say("Volgende hal", cp === 3 ? "Je ziet daglicht!" : "", 1500, "#a8e0b0");
      for (const q of S.obs) {
        const e = q.d - S.d; // how far in front of you
        if (e > 60 || e < -6) continue;
        this.beweeg(q, e, t, dt);
        if (q.weg || e > 0.55 || e < -0.4) {
          if (e < -0.4) q.weg = 1;
          continue;
        }
        const x = S.lx;
        let au = null;
        if (q.s === "baal" && abs(x - q.x) < 0.68) au = "Een zak vuile was, vol in je gezicht.";
        if (q.s === "baal2" && abs(x - q.x) > 0.36) au = "Boem. Waszakken.";
        if (q.s === "borstel" && S.lig < 0.55) au = "De borstel! Je haar zit nu wél goed.";
        if (q.s === "pers" && x * q.kant > -0.10) au = "De pers! Je bent weer kreukvrij.";
        if (q.s === "grijper" && abs(x - q.gx) < 0.50) au = "De grijper heeft je te pakken!";
        if (q.s === "lakens") (q.weg = 1), (S.zak = 1);
        if (au && S.hitT < 0) {
          q.weg = 1;
          S.hitT = 1.1;
          f.hp -= 26;
          S.shake = 0.5;
          c7.flash(0.5, 0.08, 0.04, 0.35);
          H.say("AU!", au, 1700, "#ff9a7a");
          if (f.hp <= 0) return L.lose("Helemaal platgestreken. Letterlijk.", 1.4);
        }
      }
      S.zak = max(0, S.zak - dt * 1.5);
      if (S.d > 12 && S.d < 14) c7.once(S, "u1", "Waszak!", "← of → : opzij rollen.", 1700);
      if (S.d > 20 && S.d < 24) c7.once(S, "u2", "Borstel!", "Hou B of C vast: plat liggen.", 1900);
      if (S.d > 29 && S.d < 33) c7.once(S, "u3", "Stoompers!", "Rol naar de kant waar de pers omhoog is.", 2100);
      f.hp = min(100, f.hp + dt * 1.6);
      if (S.d >= EIND) this.einde(S);
      this.hal(S, t);
    },
    beweeg(q, e, t, dt) {
      const m = q.m;
      if (q.s === "pers") {
        // far away they stamp by turns; close to you one side stays down
        const far = e > 10;
        [-1, 1].forEach((s, i) => {
          const beat = max(0, sin(t * 2.4 + (s > 0 ? PI : 0) + q.ph));
          const h = far ? 0.95 + 1.0 * Math.pow(beat, 0.5) : s === q.kant ? 0.95 : 2.05;
          q["h" + i] = c7.ease(q["h" + i] ?? 2, h, 9, dt);
          m[i].position.y = q["h" + i];
        });
      } else if (q.s === "borstel") m[0].rotation.x = -t * 5;
      else if (q.s === "grijper") {
        q.gx = 0.80 * sin(t * 0.85 + q.ph);
        m[0].position.x = q.gx;
        m[0].rotation.y = t;
        m[0].position.y = 0.98 + 0.05 * sin(t * 3);
      } else if (q.s === "lakens") m.forEach((o, i) => ((o.rotation.x = 0.06 * sin(t * 1.4 + i) - 1.0 * c7.smooth(1.6, -0.8, e)), 0));
    },
    // drums, cleats, light: everything that turns
    hal(S, t) {
      const d = S.d;
      const M = c7.mtx;
      S.tr.forEach(([x, z, s], i) => {
        if (abs(z + d) > 45) return;
        const a = (S.tm ||= new c7.T.Matrix4()).makeRotationY((-s * PI) / 2);
        const b = (S.tm2 ||= new c7.T.Matrix4()).makeRotationZ(t * (2.2 + (i % 3) * 0.5) * (i % 2 ? 1 : -1));
        a.multiply(b).setPosition(x - s * 0.98, 1.25, z);
        S.trI.children.forEach((q) => (q.setMatrixAt?.(i, a), q.instanceMatrix && (q.instanceMatrix.needsUpdate = true)));
      });
      S.klos.position.z = -d;
      S.klos.visible = S.deel === 1;
      S.hoop.position.set(S.lx, 0.86, -d + 0.15);
      S.boven.position.set(BX + 1.2, 5.6, -d - 2.6);
      S.boven.target.position.set(BX, 0.9, -d - 4.4);
      S.boven.target.updateMatrixWorld();
      S.volk.draw(t);
    },
    einde(S) {
      const f = S.me;
      S.deel = 2;
      const D = (S.dir ||= new c7.Person(S, "mens_directeur", { state: "mens" }));
      const z0 = -EIND;
      f.o.floor = f.floor = () => 0;
      S.scene.environmentIntensity = 0.9;
      S.sun.intensity = 2.6;
      S.boven.intensity = 0;
      let z = z0;
      c7.opgepakt(S, {
        L, D, x: BX + 0.5, z: z0 - 12.5, t0: 2.2, dicht: 1.9,
        zin: [["“Eén keer koud wassen, en niet in de droger.”", 2.8], ["“Meneer… u was bíjna in de centrifuge beland.”", 2.8], ["“Deze pyjama is van u. Gestreken. Kom, de auto staat voor.”", 3.2], ["“Ze hadden mij dus aan de telefoon. Sorry.”", 2.3, "HENK", "#a8d8ff"]],
        extra: (dt, T) => {
          // the belt tips you out of the door, into the daylight
          z = c7.lerp(z0, z0 - 8.2, c7.smooth(0, 2.2, T));
          f.x = BX + S.lx * (1 - c7.smooth(0, 2, T));
          f.z = z;
          f.rig.position.y = 0.95 + 0.55 * c7.smooth(2.0, 3.6, T) + 0.35 * (1 - c7.smooth(0.8, 1.6, T));
          S.hoop.position.set(0, 0.86 * (1 - c7.smooth(0.8, 1.5, T)), z + 0.15);
          S.klos.visible = false;
        },
      });
    },

    idle(t, S, dt) {
      S.me.put(16 - 6 * sin(t * 0.07), 1.2, PI / 2 + 0.1 * sin(t * 0.2));
      S.wagen.visible = false;
      S.me.rig.position.set(16 - 6 * sin(t * 0.07), 1.5, 1.2);
      S.me.rig.rotation.set(0, -PI / 2, 0);
      for (const w of [S.ria, S.karim, S.dok]) (w.a = 0), w.update(dt, t);
      S.lods?.forEach((l) => l.lod(S.me.rig.position));
    },
    update(dt, S, t) {
      const f = S.me;
      if (S.deel) return this.bandUpdate(dt, S, t);
      S.tijd += dt;
      S.wagen.visible = true;
      const onder = f.crouch > 0.3;
      f.update(dt, { slow: onder ? 0 : 1, tk: 0.62, freeze: !!S.praat });
      f.noise = f.v > 0.25 ? 2.4 : 0;
      // the sheets close above you
      S.wagen.position.y = -f.eye();
      S.lak.position.y = 0.70 + 0.34 * min(1, f.crouch / 0.5) + 0.01 * sin(f.bob * 2);
      S.lak.position.z = 0.20 * (1 - min(1, f.crouch / 0.5)) - 0.36 * (1 - min(1, f.crouch / 0.5));
      c7.wachters(dt, S, t);
      S.oma.pose(dt);
      S.oma.place();
      const h = S.hk;
      h.vel = 0;
      h.yaw += c7.turnTo(h.yaw, atan2(-(f.x - h.x), -(f.z - h.z))) * min(1, dt * 3);
      h.pose(dt);
      h.place();
      // somebody who sees everything
      if (!S.gebeurd.oma && hypot(f.x - OX, f.z - OZ) < 3.4) {
        S.gebeurd.oma = 1;
        c7.praat(S, {
          wie: "MEVROUW DE VRIES (91)", zin: "“Hé! Er zit een man in de was!”", t: 9,
          keuze: ["“Ssst! U krijgt mijn toetje.”", "“Welnee. Ik bén de was.”", "Niks zeggen en wegduiken"],
          op: (i) => {
            if (i === 0) H.say("MEVROUW DE VRIES", "“Vanillevla? Dan heb ik niks gezien.”", 2600, "#ffc8e0");
            else if (i === 1) H.say("MEVROUW DE VRIES", "“O. Nou, dan ruikt u wel lekker.”", 2600, "#ffc8e0");
            else H.say("MEVROUW DE VRIES", "“ZUSTER! DE WAS BEWEEGT!”", 2600, "#ffc8e0"), c7.lawaai(S, f.x, f.z, 16);
          },
        });
      }
      // Karim throws in some more
      if (!S.gebeurd.gooi && onder && f.v < 0.1 && hypot(f.x - S.karim.x, f.z - S.karim.z) < 2.0) {
        S.gebeurd.gooi = 1;
        S.shake = 0.25;
        H.say("PLOF.", "Karim gooit er nog een berg handdoeken bij. Ze zijn… vochtig.", 3000, "#ffd98a");
      }
      if (S.tijd > 9 && S.tijd < 14) c7.once(S, "voet", "Voetstappen = iemand om de hoek", "Wacht tot ze weglopen en rol dan verder.", 3600, "#a8c8d8");
      if (f.z < -9.7 && f.x < 28) c7.once(S, "dienst", "De dienstgang", "Naar achteren, tweede deur links. Henk wacht op je.", 2800, "#a8c8d8");
      if (hypot(f.x - 6, f.z + 14.2) < 1.7) this.rit(S);
      S.lods?.forEach((l) => l.lod(f.rig.position));
    },
    film(dt, S, t) {
      if (S.deel === 0) c7.wachters(dt, S, t);
      else this.hal(S, t);
      if (S.deel === 1) S.me.update(dt, { freeze: true, oy: -0.62 });
      else if (S.deel === 0) S.me.update(dt, { freeze: true });
    },
    after(dt, S) {
      if (S.deel) this.hal(S, S.t);
    },
    over(ctx, S) {
      const f = S.me;
      const W = G.W;
      const Ht = G.H;
      if (S.deel === 1) {
        H.bar(ctx, 20, 30, 110, "BOTTEN", f.hp / 100, f.hp > 45 ? "#8ae0a0" : "#ff9a6a");
        const x = W / 2 - 110;
        H.panel(ctx, x - 8, Ht - 34, 236, 20, 0.5);
        ctx.fillStyle = "#3a4048";
        ctx.fillRect(x, Ht - 27, 220, 6);
        ctx.fillStyle = "#ffd98a";
        ctx.fillRect(x, Ht - 27, 220 * min(1, S.d / EIND), 6);
        H.text(ctx, "UITGANG", x + 220, Ht - 40, 10, "#ffe8c0", "right", 700);
        if (S.zak > 0.02) {
          ctx.fillStyle = `rgba(232,230,222,${min(0.96, S.zak * 1.6)})`;
          ctx.fillRect(-20, -20, W + 40, Ht + 40);
        }
      } else if (S.deel === 0) {
        // under the sheets: only a slit of light
        const k = c7.smooth(0.15, 0.5, f.crouch);
        if (k > 0) {
          const g = ctx.createLinearGradient(0, 0, 0, Ht);
          g.addColorStop(0, "rgba(120,112,98,0.98)");
          g.addColorStop(0.42, "rgba(74,68,58,0.98)");
          g.addColorStop(0.47, "rgba(30,26,22,0.2)");
          g.addColorStop(0.55, "rgba(30,26,22,0.2)");
          g.addColorStop(0.6, "rgba(66,60,52,0.98)");
          g.addColorStop(1, "rgba(30,27,24,0.98)");
          ctx.globalAlpha = k;
          ctx.fillStyle = g;
          ctx.fillRect(-20, -20, W + 40, Ht + 40);
          ctx.globalAlpha = 1;
          H.hint(ctx, f.v < 0.12 ? "ONVINDBAAR · laat los om te kijken" : "Lig stil!");
        } else H.hint(ctx, f.v > 0.12 ? "De kar rijdt: laat niemand het zien" : "B of C = onder de lakens");
      }
    },
    status: (S) => (S.deel === 1 ? `Nog ${max(0, Math.round(EIND - S.d))} meter` : ""),
  }));
})();
