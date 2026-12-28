// Chapter 10, level 3 (83 years): through the garden, past the dog, and over the fence.
(() => {
  const c7 = G.c7;
  const H = c7.hud;
  const R = Math.random;
  const { sin, cos, PI, abs, min, max, hypot, atan2 } = Math;
  const GX = 47; // where the ladder goes against the fence
  const HZ = 52;
  const SX = -19, SZ = 42; // the shed
  // hedges: x, z of the middle, 0 along x, 1 along z
  const HEG = [];
  const rij = (x0, z0, x1, z1) => {
    const l = hypot(x1 - x0, z1 - z0);
    const n = Math.round(l / 2.5);
    for (let i = 0; i < n; i++) HEG.push([x0 + ((i + 0.5) / n) * (x1 - x0), z0 + ((i + 0.5) / n) * (z1 - z0), abs(x1 - x0) > abs(z1 - z0) ? 0 : 1]);
  };
  rij(2, 18, 12, 18), rij(18.5, 18, 31, 18), rij(-10, 16, -10, 26), rij(-26, 30, -11, 30), rij(-6, 27, -6, 39.5), rij(1, 24, 13.5, 24), rij(1, 24, 1, 34), rij(6, 40, 21, 40), rij(18, 27, 18, 37);
  rij(24, 24, 36.5, 24), rij(36, 30, 36, 42.5), rij(24, 33, 31.5, 33), rij(28, 40, 28, 50), rij(42, 18, 42, 28), rij(42, 36, 54.5, 36), rij(47, 24, 57, 24), rij(-12, 41, -12, 48.5), rij(10, 30, 10, 35);
  const KAB = [[14.2, 21.2], [-2.6, 22.5], [-8.3, 33], [-14.4, 38.6], [21.5, 30.6], [33.6, 27.2], [39.2, 33.2], [32, 44.6], [44.6, 40.5], [50.4, 43.8], [4.2, 37.4], [16, 44]];
  const STR = [[-1.5, 16.6, 0], [15.6, 27.6, 0], [-8.6, 41.6, 0], [22.6, 36.2, 0], [33.8, 36.6, 0], [39.6, 21.6, 0], [51.8, 31.6, 0], [41, 46.4, 0], [5, 45.6, 0], [-22, 24, 0], [30.4, 20.4, 0]];

  const L = (G.c10level3 = c7.sluipLevel({
    title: "Level 3: Over het hek (83 jaar)",
    intro: `De waswagens worden nu <b>gecontroleerd</b>. Blijft over: de tuin. Daar staat wel een hek van twee meter omheen, er loopt een bewaker rond, en de directeur heeft een <b>waakhond</b> gekocht: <b>Bruno</b>.<br>
      Pak <b>gehaktballen</b> van tafel, haal de <b>trap uit het schuurtje</b> en zet hem achterin tegen het hek. Henk wacht daar.<br>
      <b>Buk (B of C)</b> achter de heggen · <b>spatie</b> = doen, en anders een <b>gehaktbal gooien</b> · kijk uit voor de tuinkabouters.`,
    next: "c10level4",
    needs: { tex: [...c7.HUISTEX, "grass", "asphalt", "dirt", "bark", "rock", "scree"], packs: [...c7.HUISPAK, "b_tuin", "z_mens_zuster", "b_mens_bewaker", "b_mens_broeder", "z_henk", "flora", "cars", "z_stad"], sky: "z_dageraad" },
    far: 420,

    build(S) {
      const T = c7.T;
      c7.light(S, { sky: "z_dageraad", density: 0.0016, sunI: 1.3, envI: 0.85, expo: 1.25, disc: 0.2, shadowSize: 36, rot: 2.2 });
      const cols = [];
      const items = [];
      for (const [x, z, a] of HEG) {
        cols.push(x - (a ? 0.33 : 1.25), z - (a ? 1.25 : 0.33), x + (a ? 0.33 : 1.25), z + (a ? 1.25 : 0.33), 1.2);
        items.push(c7.mtx(x, 0, z, (a ? PI / 2 : 0) + (R() < 0.5 ? PI : 0), 1));
      }
      const X0 = c7.HEK.x0, X1 = c7.HEK.x1;
      cols.push(X0, HZ - 0.15, X1, HZ + 0.15, 2.1, X0 - 0.15, 0, X0 + 0.15, HZ, 2.1, X1 - 0.15, 0, X1 + 0.15, HZ, 2.1);
      cols.push(X0, 7.0, -0.2, 7.3, 2.1, 30.2, 7.0, X1, 7.3, 2.1); // the terrace wall beside the house
      cols.push(SX - 1.6, SZ + 1.1, SX + 1.6, SZ + 1.25, 2.2, SX - 1.65, SZ - 1.2, SX - 1.5, SZ + 1.2, 2.2, SX + 1.5, SZ - 1.2, SX + 1.65, SZ + 1.2, 2.2, SX - 1.6, SZ - 1.28, SX + 0.05, SZ - 1.12, 2.2, SX + 1.15, SZ - 1.28, SX + 1.6, SZ - 1.12, 2.2);
      cols.push(8.0, 27.0, 8.9, 28.2, 0.5, -4.2, 20.2, -1.0, 23.4, 0.3);
      c7.avondrood(S, { nacht: true, licht: 1.7, maan: 0.12, bounds: [-31, -6, 63, 60], cols });
      c7.terrein(S, {
        straat: false,
        paden: [[15.2, 12, 15.2, 21, 1.1], [15.2, 21, -3, 21, 0.9], [-3, 21, -8, 28.5, 0.9], [-8, 28.5, -8, 43, 0.9], [-8, 43, -19, 39.5, 0.9], [15.2, 21, 39, 21, 0.9], [39, 21, 39, 45, 0.9], [39, 45, 47, 50, 0.9], [15.2, 21, 15.2, 38, 0.9]],
        bomen: [[-24, 14, 0.9], [57, 13, 1], [22, 46, 0.8], [-3, 47, 0.9], [57, 46, 0.9]], autos: [],
      });
      c7.deuren(S, ["d12", "d14", "zaal1", "zaal2", "gang", "tuin"], ["d16", "d11", "d13", "d15", "d17", "bad", "berging", "linnen", "personeel"]);
      S.scene.add(c7.instances(c7.model("b_tuin", "heg"), items, { cast: true }));
      S.scene.add(c7.instances(c7.model("b_tuin", "struikje"), STR.map(([x, z]) => c7.mtx(x, 0, z, R() * 6, 1.12)), { cast: true }));
      S.scene.add(c7.instances(c7.model("b_tuin", "moestuin"), [[-20, 20], [-20, 17], [-16, 20], [-16, 17], [51, 28], [51, 26.4]].map(([x, z]) => c7.mtx(x, 0, z, 0, 1)), { cast: true }));
      S.put("b_tuin", "schuur", SX, 0, SZ, 0);
      S.put("b_tuin", "vijver", 8.6, 0, 27.6, 0.3, 0.5);
      S.put("b_tuin", "vijver", -2.6, 0, 21.8 + 9.5, 1.3, 0.9);
      S.put("b_tuin", "hondenhok", 26.5, 0, 20.4, PI);
      for (const [x, z] of [[8, 14.6], [24, 28], [50, 40], [-14, 25]]) S.put("b_tuin", "appelboom", x, 0, z, x);
      for (const [x, z, r] of [[10.6, 13.4, PI], [19.8, 13.4, PI], [44.4, 21.0, PI / 2]]) S.put("b_spul", "tuinbank", x, 0, z, r);
      S.kab = KAB.map(([x, z]) => ({ x, z, om: 0, a: 0, m: S.put("b_tuin", "kabouter", x, 0, z, R() * 6, 1.25) }));
      // lamps: near them you are easy to see
      S.lamp = [[13, 13.2], [-9, 36], [38, 28], [20.5, 23]];
      for (const [x, z] of S.lamp) {
        S.put("z_stad", "lantaarn", x, 0, z, 0, 0.62);
        const l = new T.PointLight(0xffd9a0, 26, 13, 1.7);
        l.position.set(x, 2.9, z);
        S.scene.add(l);
      }
      S.trapL = S.put("b_spul", "trapje", SX - 0.9, 0, SZ + 0.6, 0.4);
      // the other side of the fence
      S.put("b_spul", "tuinbank", GX + 1.6, 0, HZ + 5.4, PI);
      const lt = (S.lantaarn = new T.PointLight(0xffc880, 0, 12, 1.6));
      lt.position.set(GX + 0.4, 1.5, HZ + 4.2);
      S.scene.add(lt);

      S.acts = [
        { x: 15.2, z: 4.6, r: 1.9, diep: 1.6, voor: 0.5, label: () => "PAK GEHAKTBALLEN", on: () => S.bal < 5, do: () => this.pak(S) },
        { x: SX - 0.6, z: SZ + 0.3, r: 1.7, diep: 1.2, label: "PAK DE TRAP", on: () => S.fase === 1, do: () => this.trap(S) },
        { x: GX, z: HZ - 0.5, r: 1.8, diep: 1.2, label: "ZET DE TRAP TEGEN HET HEK", on: () => S.fase === 2, do: () => this.zet(S) },
      ];
      c7.schuilplekken(S, [...STR.map(([x, z]) => ({ x, z, yaw: undefined, soort: "gordijn", label: "IN DE STRUIK", wijd: 3, r: 1.7, y: 1.15 })), { ...c7.KASTEN.gord1 }, { ...c7.KASTEN.tafel, x: 12.2, z: 8.6 }].map((h) => ({ ...h, yaw: h.yaw ?? 0 })));

      S.me = new c7.Opa(S, { x: 15.2, z: 7.4, yaw: 0, speed: 2.05, waas: 0.05, tired: 0.12 });
      S.bril = true;
      S.hk = new c7.Friend(S, "henk", { x: GX - 1.4, z: HZ - 1.3, dist: 1.5 });
      S.joop = new c7.Wacht(S, "mens_bewaker", [[22, 14.5, 1.5, PI], [15.2, 20.6, 1], [0, 21, 1.5, PI * 1.3], [-8, 24.6, 0.5], [-8.6, 36.6, 2, PI / 2], [-8, 29, 0.5], [-3, 21, 0.4], [16, 22, 0.5], [16, 38.4, 2, -PI / 2], [16, 22, 0.4]], { naam: "BEWAKER JOOP", lamp: 40, v: 0.98, zicht: 11 });
      S.karim = new c7.Wacht(S, "mens_broeder", [[39, 21.4, 2, PI], [39, 30, 1], [39.4, 44.6, 3, PI], [33, 47, 1], [32, 38, 2], [39, 33, 0.5]], { naam: "BROEDER KARIM", lamp: 34, v: 0.94, zicht: 10 });
      S.betrapt = (w) => c7.vang(S, w, L, c7.pickOne(["“Meneer! In uw pantoffels in het natte gras!”", "“Wat moet u met die gehaktballen?”", "“Tuin is dicht, hoor. Kom maar.”"]));
      S.licht = (f) => (f.z < 11.4 ? 1 : 0.62 + 0.55 * max(...S.lamp.map(([x, z]) => c7.smooth(6.5, 2, hypot(f.x - x, f.z - z)))));
      S.herd = new c7.Herd(S, "b_spul", "hond", 1, (p, k, e, t) => {
        c7.gait(p, k, e, 0.62);
        if (k === "kop") (e.x = p.kop || 0), (e.y = p.kij || 0);
        if (k === "staart") (e.y = sin(t * (p.blij ? 17 : 5)) * (p.blij ? 0.7 : 0.25)), (e.x = p.blij ? 0.5 : 0.1);
      });
      S.br = S.herd.add({ x: 26, z: 22 });
      S.br.fl = new Uint16Array(S.nav.nx * S.nav.nz);
      S.gb = c7.thing(S, "b_spul", "gehaktbal", 0, -5, 0);
      S.hand = c7.thing(S, "b_spul", "gehaktbal", 0, 0, 0);
      S.scene.remove(S.hand);
      S.hand.position.set(0.21, -0.215, -0.42);
      S.hand.scale.setScalar(0.62);
      S.cam.add(S.hand);
      this.reset(S);
    },

    reset(S) {
      c7.sluipReset(S);
      const f = S.me;
      S.fase = S.cp || 0; // 0 meat balls, 1 shed, 2 to the fence, 3 climbing
      Object.assign(S, { bal: S.fase ? 4 : 0, gevoerd: 0, vlieg: null, klim: null, tijd: 0, blafT: 0 });
      if (S.fase >= 2) f.put(SX + 0.6, SZ - 2.2, 0.0), (f.yaw = 0.6);
      else f.put(15.2, 7.6, 0);
      if (S.fase >= 1 && S.fase < 2) f.put(15.2, 9.4, PI);
      S.trapL.visible = S.fase < 2;
      this.draag(S, S.fase === 2);
      Object.assign(S.br, { x: 27, z: 22.4, st: "loop", i: 0, run: 0, kop: 0, blij: 0, T: 0, wt: 0, gx: null });
      S.joop.toon(true);
      S.karim.toon(true);
      S.lantaarn.intensity = 0;
      S.plof = S.kr = 0;
      S.joop.reset(S.fase >= 2 ? 7 : 4);
      S.karim.reset(2);
      Object.assign(S.hk, { x: GX - 1.4, z: HZ - 1.3, y: 0, yaw: PI * 0.75 });
      S.hk.pose(0, 1);
      S.hk.place();
      S.kab.forEach((k) => ((k.om = 0), (k.a = 0), (k.m.rotation.x = 0)));
      S.gb.position.y = -5;
      this.doelen(S);
    },
    begin(S) {
      if (S.fase === 0) H.say("Etenstijd", "Er staan nog gehaktballen op tafel. Die lust Bruno vast ook.", 4200, "#a8c8d8");
      else H.say("Opnieuw de tuin in", "", 1800, "#a8c8d8");
    },
    doelen(S) {
      if (S.fase === 0) (S.doel = "Pak de gehaktballen"), (S.wijs = { x: 15.2, y: 1, z: 4.4, txt: "eten", tot: 1.4 });
      else if (S.fase === 1) (S.doel = "Haal de trap uit het schuurtje"), (S.wijs = { x: SX, y: 1.6, z: SZ, txt: "schuurtje", tot: 2 });
      else if (S.fase === 2) (S.doel = "Trap naar het hek, bij Henk"), (S.wijs = { x: GX, y: 1.7, z: HZ - 0.4, txt: "hek", tot: 1.6 });
      else (S.doel = "Klim!"), (S.wijs = null);
    },
    pak(S) {
      S.bal = 5;
      if (S.fase === 0) {
        S.fase = S.cp = 1;
        H.say("Vijf gehaktballen in je zak", "Lekker warm. Spatie = gooien. Bruno rent erachteraan.", 3600, "#ffd98a");
        this.doelen(S);
      } else H.say("Weer vijf", "", 1200, "#ffd98a");
    },
    draag(S, aan) {
      if (aan && !S.trapD) {
        const m = (S.trapD = c7.model("b_spul", "trapje"));
        m.traverse((q) => q.isMesh && ((q.frustumCulled = false), (q.castShadow = false)));
        S.me.rig.add(m);
        m.position.set(0.46, -0.72, 0.75);
        m.rotation.set(-PI / 2 + 0.06, 0, 0);
      }
      if (S.trapD) S.trapD.visible = aan;
    },
    trap(S) {
      S.fase = S.cp = 2;
      S.trapL.visible = false;
      this.draag(S, true);
      H.say("Zo. Die is zwaar.", "Met de trap kun je niet rennen. Naar het hek, helemaal achterin rechts.", 3800, "#ffd98a");
      this.doelen(S);
    },
    zet(S) {
      const f = S.me;
      S.fase = 3;
      this.draag(S, false);
      S.trapL.visible = true;
      S.trapL.position.set(GX, 0, HZ - 0.75);
      S.trapL.rotation.set(0.24, 0, 0);
      S.klim = { k: 0, los: 0, T: 0, d: 0 };
      f.x = GX;
      f.z = HZ - 1.05;
      H.say("HENK", "“Ik hou hem vast! Rustig klimmen, tree voor tree!”", 2800, "#a8d8ff");
      this.doelen(S);
    },
    action(S) {
      const f = S.me;
      const k = S.klim;
      if (k) {
        if (k.T < 0.7) return true;
        if (k.d < 0.42) {
          k.los += 0.4;
          if (k.los > 1) {
            k.los = 0;
            k.k = max(0, k.k - 0.3);
            S.shake = 0.35;
            H.say("Oeps! Je voet glijdt weg", "Rustiger. Eén tree tegelijk.", 1500, "#ff9a7a");
            c7.lawaai(S, f.x, f.z, 14);
          }
        }
        k.k += 1 / 9;
        k.d = 0;
        return true;
      }
      if (f.act || f.hid || S.bal < 1 || S.vlieg) return false;
      S.bal--;
      const s = 7.6;
      S.vlieg = { x: f.x - sin(f.yaw) * 0.4, y: 1.45, z: f.z - cos(f.yaw) * 0.4, vx: -sin(f.yaw) * s, vz: -cos(f.yaw) * s, vy: 3.1, r: 0 };
      return true;
    },

    // ------------------------------------------------ Bruno
    hond(dt, S, t) {
      const b = S.br;
      const f = S.me;
      const W = [[26, 23], [38, 23], [39, 34], [33, 38], [21, 42], [8, 37], [-4, 41], [-3.5, 25], [15, 21]];
      const g = S.vlieg;
      const d = hypot(f.x - b.x, f.z - b.z);
      b.T -= dt;
      const naar = (x, z, v, near) => {
        b.wt -= dt;
        if (b.wt < 0 || b.gx === null) (b.wt = 0.5), (b.gx = x), (b.gz = z), S.nav.field(x, z, b.fl);
        const l = hypot(x - b.x, z - b.z);
        const q = l > 0.9 ? S.nav.dir(b.x, b.z, (b.o ||= {}), b.fl) : { x: (x - b.x) / (l || 1), z: (z - b.z) / (l || 1), ok: true };
        const go = l > near ? v : 0;
        const p = { x: b.x + q.x * go * dt, z: b.z + q.z * go * dt };
        S.nav.slide(p, 0.3);
        b.x = p.x;
        b.z = p.z;
        if (go) b.yaw += c7.clamp(c7.turnTo(b.yaw, atan2(-q.x, -q.z)), -6 * dt, 6 * dt);
        b.run = c7.ease(b.run, min(1, go / 2.6), 6, dt);
        b.ph += go * 4.2 * dt;
        return l <= near;
      };
      const kijk = () => (b.yaw += c7.clamp(c7.turnTo(b.yaw, atan2(-(f.x - b.x), -(f.z - b.z))), -5 * dt, 5 * dt));
      b.kop = c7.ease(b.kop || 0, 0, 5, dt);
      if (b.st !== "eet" && g?.ligt && hypot(g.x - b.x, g.z - b.z) < 20) (b.st = "haal"), (b.gx = null);
      if (b.st === "haal") {
        if (!g) return void (b.st = "loop");
        if (naar(g.x, g.z, 3.9, 0.55)) (b.st = "eet"), (b.T = 7), S.gevoerd++;
      } else if (b.st === "eet") {
        b.run = c7.ease(b.run, 0, 8, dt);
        b.kop = c7.ease(b.kop, -0.95 + 0.14 * sin(t * 11), 6, dt);
        b.blij = 1;
        if (b.T < 5.5 && g?.ligt) (S.vlieg = null), (S.gb.position.y = -5);
        if (b.T < 0) {
          if (S.gevoerd >= 3) {
            b.st = "vriend";
            H.say("Bruno vindt je aardig", "Hij blaft niet meer. Hij wil alleen nog mee.", 3200, "#a8e0b0");
          } else (b.st = "loop"), (b.blij = 0), (b.gx = null), (b.rust = 5);
        }
      } else if (b.st === "vriend") {
        b.blij = 1;
        naar(f.x, f.z, d > 5 ? 3.2 : 2, 1.7);
        if (d < 2) kijk();
      } else if (b.st === "blaf") {
        if (naar(f.x, f.z, 2.6, 2.3)) kijk();
        S.blafT -= dt;
        if (S.blafT < 0 && !f.hid) {
          S.blafT = 1.5 + R() * 0.5;
          b.kop = 0.5;
          b.woef = 0.7;
          c7.lawaai(S, f.x, f.z, 17);
        }
        c7.once(S, "woef", "WOEF! WOEF!", "Gooi een gehaktbal (spatie), of loop weg!", 2600, "#ff9a7a");
        if (d > 9.5 || f.hid) (b.st = "loop"), (b.gx = null), (b.rust = 4);
      } else {
        const q = W[b.i % W.length];
        if (naar(q[0], q[1], 1.35, 0.8)) b.i++, (b.gx = null);
        b.rust = (b.rust || 0) - dt;
        const ruik = f.sneak ? 3.4 : f.v > 0.3 ? 6 : 4;
        if (d < ruik && b.rust < 0 && !f.hid && f.z > 11.6 && !S.klim) (b.st = "blaf"), (b.gx = null), (S.blafT = 0.6);
      }
      b.woef = max(0, (b.woef || 0) - dt);
      S.herd.draw(t);
    },
    worp(dt, S) {
      const g = S.vlieg;
      S.hand.visible = S.bal > 0 && !S.klim && S.me.hk < 0.1 && !S.film && S.fase < 2;
      if (!g) return;
      if (!g.ligt) {
        g.vy -= 9.8 * dt;
        const l = hypot(g.vx, g.vz) || 1;
        const w = S.nav.ray(g.x, g.z, g.vx / l, g.vz / l, l * dt + 0.1, g.y < 1.3);
        if (w) (g.vx *= -0.2), (g.vz *= -0.2);
        g.x += g.vx * dt;
        g.z += g.vz * dt;
        g.y += g.vy * dt;
        if (g.y < 0.05) {
          g.y = 0.05;
          g.vy *= -0.3;
          g.vx *= 0.55;
          g.vz *= 0.55;
          if (abs(g.vy) < 0.6) (g.ligt = 1), (g.T = 0);
        }
      } else if ((g.T += dt) > 22) return (S.vlieg = null), void (S.gb.position.y = -5);
      S.gb.position.set(g.x, g.y, g.z);
      S.gb.rotation.set(g.x * 6, 0, g.z * 6);
    },

    einde(S) {
      const f = S.me;
      S.fase = 4;
      S.klim = null;
      S.lantaarn.intensity = 22;
      S.joop.toon(false);
      S.karim.toon(false);
      S.trapL.visible = true;
      const D = (S.dir ||= new c7.Person(S, "mens_directeur", { state: "mens" }));
      D.sit = true;
      const x0 = f.x;
      c7.opgepakt(S, {
        L, D, x: GX + 1.6, z: HZ + 5.3, t0: 3.6, dicht: 99,
        zin: [["“Goedenavond. Thee?”", 2.6], ["“Ik zit hier al een half uur. U klimt best netjes, voor drieëntachtig.”", 3.4], ["“Maar niet meer doen. Een gebroken heup is geen grap. Ik ben me kapot geschrokken.”", 3.6], ["“Eh… hallo? Ik durf er niet meer af!”", 2.6, "HENK, BOVENOP HET HEK", "#a8d8ff"]],
        extra: (dt, T) => {
          // over the top, and down with a bump
          const a = c7.smooth(0, 1.5, T);
          const b = c7.smooth(1.5, 2.15, T);
          f.x = x0;
          f.z = HZ - 0.75 + a * 0.9 + b * 1.5;
          f.rig.position.set(f.x, c7.lerp(c7.lerp(3.05, 3.25, a), T > 2.15 ? 0.9 + 0.62 * c7.smooth(2.6, 4.0, T) : 0.9, b), f.z);
          f.vx = f.vz = 0;
          if (T > 2.1 && !S.plof) (S.plof = 1), (S.shake = 0.6), H.say("PLOF!", "", 900, "#fff");
          const h = S.hk;
          const k = c7.smooth(5, 9, T);
          h.x = GX;
          h.z = HZ - 0.9 + 0.75 * k;
          h.y = 2.05 * k;
          h.yaw = PI;
          h.sit = k > 0.9;
          h.vel = 0;
          h.pose(dt);
          h.place();
        },
      });
    },

    idle(t, S, dt) {
      S.me.rig.position.set(15 + 16 * sin(t * 0.05), 3.2, 30 + 5 * cos(t * 0.05));
      S.me.rig.rotation.set(-0.12, 0.35 * sin(t * 0.07), 0);
      S.cam.rotation.set(0, 0, 0);
      S.hand.visible = false;
      for (const w of [S.joop, S.karim]) (w.a = 0), w.update(dt, t);
      S.herd.draw(t);
      S.lods?.forEach((l) => l.lod(S.me.rig.position));
    },
    update(dt, S, t) {
      const f = S.me;
      S.tijd += dt;
      const k = S.klim;
      if (k) {
        k.T += dt;
        k.d += dt;
        k.los = max(0, k.los - dt * 0.35);
        k.s = c7.ease(k.s || 0, k.k, 6, dt);
        f.x = GX;
        f.z = HZ - 1.05;
        f.update(dt, { freeze: true, oy: k.s * 1.62, oz: k.s * 0.38 });
        f.kijk(GX, 1.6 + k.s * 1.2, HZ + 1.5, dt, 5);
        f.rig.rotation.z += 0.03 * k.los * sin(t * 9);
        if (k.T > 4 && !S.kr) (S.kr = 1), c7.lawaai(S, f.x, f.z, 22), H.say("Kraak…", "De trap kraakt. Er komt iemand aan!", 1800, "#ffb08a");
        if (k.k >= 1 && k.s > 0.93) return this.einde(S);
      } else f.update(dt, { slow: S.fase === 2 ? 0.78 : 1, zwaar: S.fase === 2 ? 1.8 : 1 });
      c7.wachters(dt, S, t);
      this.worp(dt, S);
      this.hond(dt, S, t);
      for (const q of S.kab) {
        if (!q.om && !f.hid && hypot(q.x - f.x, q.z - f.z) < 0.5) {
          q.om = 1;
          q.yaw = f.yaw;
          c7.lawaai(S, f.x, f.z, 13);
          H.say("KLINGELING!", "Een tuinkabouter. Natuurlijk.", 1600, "#ff9a7a");
        }
        if (q.om && q.a < 1) (q.a = min(1, q.a + dt * 3)), (q.m.rotation.x = -q.a * q.a * PI * 0.48);
      }
      const h = S.hk;
      h.vel = 0;
      h.hurk = c7.ease(h.hurk || 0, S.klim ? 0 : 0.8, 4, dt);
      h.yaw += c7.turnTo(h.yaw, atan2(-(f.x - h.x), -(f.z - h.z))) * min(1, dt * 3);
      h.pose(dt);
      h.place();
      if (S.fase === 1 && f.z > 13) c7.once(S, "heg", "Achter de heggen", "Rechtop kijk je eroverheen (maar zij ook). Buk en je bent weg.", 4200, "#a8c8d8");
      if (S.fase === 2) S.trapD.rotation.z = 0.02 * sin(f.bob);
      S.lods?.forEach((l) => l.lod(f.rig.position));
    },
    film(dt, S, t) {
      S.hand.visible = false;
      S.herd.draw(t);
    },
    over(ctx, S, t) {
      if (S.fase >= 1 && S.fase < 4) {
        H.panel(ctx, 12, 52, 126, 28, 0.5);
        H.text(ctx, "BALLEN", 20, 70, 10, "#c9c5bd", "left", 700);
        for (let i = 0; i < 5; i++) {
          ctx.fillStyle = i < S.bal ? "#a8683a" : "rgba(255,255,255,0.14)";
          ctx.beginPath();
          ctx.arc(80 + i * 11, 66, 4, 0, 6.29);
          ctx.fill();
        }
      }
      const b = S.br;
      const f = S.me;
      const d = hypot(b.x - f.x, b.z - f.z);
      if (!S.film && d < 16) {
        const q = c7.opBeeld(S, b.x, 1.0, b.z, {});
        const x = c7.clamp(q.x, 40, G.W - 40);
        const y = c7.clamp(q.y, 90, G.H * 0.7);
        if (b.woef > 0) H.text(ctx, "WOEF!", x, y - 12, 20, "#ff9a5a", "center", 900);
        else if (!q.f || !S.nav.clear(b.x, b.z, f.x, f.z)) (ctx.globalAlpha = 0.8 * (1 - d / 17)), H.text(ctx, "🐾", x, y, 17, "#fff"), (ctx.globalAlpha = 1);
      }
      const k = S.klim;
      if (k) {
        H.bar(ctx, G.W / 2 - 80, G.H - 58, 160, k.los > 0.5 ? "RUSTIG!" : "KLIMMEN", min(1, k.s || 0), k.los > 0.5 ? "#ff7a5a" : "#ffd98a");
        H.hint(ctx, "SPATIE = een tree omhoog. Niet te snel!");
      } else if (S.bal > 0 && !f.act && !f.hid && S.fase && !S.film) H.hint(ctx, S.vlieg ? "" : "SPATIE = gehaktbal gooien");
    },
  }));
})();
