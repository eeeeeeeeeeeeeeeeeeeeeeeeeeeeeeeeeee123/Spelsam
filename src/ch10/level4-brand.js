// Chapter 10, level 4 (84 years): a fire drill, a head count, and the bus of twelve past ten.
(() => {
  const c7 = G.c7;
  const H = c7.hud;
  const R = Math.random;
  const { sin, cos, PI, abs, min, max, hypot, atan2 } = Math;
  const RZ = -45; // the row on the car park
  const RX = (i) => 24.5 + i * 1.55;
  const MIJN = 6;
  const NAAM = ["mevrouw De Vries", "meneer Bakker", "mevrouw Smit", "meneer Yilmaz", "mevrouw Visser", "Henk", "meneer Jansen", "mevrouw De Boer", "meneer Mulder", "mevrouw Koster"];
  const HALTE = [6, -81.4];
  const TEL2 = 62; // seconds before they count again

  const L = (G.c10level4 = c7.sluipLevel({
    title: "Level 4: De brandoefening (84 jaar)",
    intro: `Op het hek zit nu prikkeldraad, en Bruno heeft een hondenschool gedaan. Zelf loop je sinds je val met een <b>wandelstok</b>. Maar vandaag is er een <b>brandoefening</b>: alle deuren gaan open!<br>
      Haal je <b>buskaart</b> uit je kamer, ga <b>in de rij staan tot je geteld bent</b>, en knijp er dan tussenuit. Na een minuut tellen ze nóg een keer. Aan de overkant van de weg stopt <b>bus 84</b>.<br>
      Tussen de anderen val je niet op. <b>B of C</b> = bukken · <b>shift</b> = haast · <b>spatie</b> = doen.`,
    next: "c10level5",
    needs: { tex: [...c7.HUISTEX, "grass", "asphalt", "dirt", "bark"], packs: [...c7.HUISPAK, "z_mens_zuster", "b_mens_broeder", "b_mens_bewaker", "z_henk", "b_mens_g", "r_holland", "flora", "cars", "z_stad", "b_tuin"], sky: "polder" },
    far: 520,

    build(S) {
      const T = c7.T;
      c7.light(S, { sky: "polder", density: 0.0014, sunI: 2.8, envI: 0.95, expo: 1.0, shadowSize: 34 });
      const cols = [];
      const AUTO = [["auto1", 15.5, -57, 0], ["auto3", 19, -57.2, PI], ["auto2", 24.6, -57, 0], ["auto1", 41, -57, PI], ["auto3", 44.4, -57, 0], ["auto2", 50, -57.2, 0], ["auto1", 15, -40.6, 0], ["auto2", 18.6, -40.4, PI], ["auto3", 50.5, -41, 0], ["auto1", 53.8, -41, PI]];
      for (const [, x, z] of AUTO) cols.push(x - 1.0, z - 2.3, x + 1.0, z + 2.3, 1.25);
      const heg = [];
      for (const [x, z, a] of [[12.2, -62, 0], [14.7, -62, 0], [17.2, -62, 0], [19.7, -62, 0], [22.2, -62, 0], [40, -62, 0], [42.5, -62, 0], [45, -62, 0], [47.5, -62, 0], [10.4, -50, 1], [10.4, -47.5, 1], [10.4, -45, 1], [10.4, -52.5, 1], [10.4, -55, 1]]) {
        heg.push(c7.mtx(x, 0, z, a ? PI / 2 : 0, 1));
        cols.push(x - (a ? 0.33 : 1.25), z - (a ? 1.25 : 0.33), x + (a ? 0.33 : 1.25), z + (a ? 1.25 : 0.33), 1.2);
      }
      const K = c7.HEK;
      cols.push(-30, K.z0 - 0.15, K.poort - 2.4, K.z0 + 0.15, 1.0, K.poort + 2.4, K.z0 - 0.15, 62, K.z0 + 0.15, 1.0);
      cols.push(HALTE[0] - 2.0, HALTE[1] - 1.35, HALTE[0] + 2.0, HALTE[1] - 1.1, 1.0);
      c7.avondrood(S, { bounds: [-31, -88, 62, 12], cols });
      c7.terrein(S, { autos: AUTO, bomen: [[6, -44, 0.8], [58, -50, 0.9], [2, -58, 1]] });
      S.scene.add(c7.instances(c7.model("b_tuin", "heg"), heg, { cast: true }));
      c7.deuren(S, ["d12", "d14", "d16", "bad", "d11", "d13", "d15", "d17", "zaal1", "zaal2", "gang", "dienst", "personeel", "hal", "uit", "post", "kantoor", "behandel"], ["berging", "linnen", "wacht", "tuin", "keuken"]);
      S.poort[0].rotation.y = -1.45;
      S.poort[1].rotation.y = PI + 1.45;
      S.put("r_holland", "bushokje", HALTE[0], 0, HALTE[1], PI);

      S.acts = [
        { x: 18.0, z: 6.4, r: 1.9, diep: 1.2, label: "PAK JE WANDELSTOK", on: () => S.fase === 0, do: () => this.stok(S) },
        { x: 2.65, z: 6.5, r: 2.2, label: "PAK JE BUSKAART", on: () => S.fase === 1, do: () => this.kaart(S) },
      ];
      const KA = c7.KASTEN;
      c7.schuilplekken(S, [KA.k12, KA.k14, KA.k16, KA.k11, KA.k13, KA.lok, KA.postk, KA.bureau]);
      S.stokL = S.put("b_spul", "stok_h", 18.0, 0, 6.4, 0);
      S.stokL.visible = false;

      S.me = new c7.Opa(S, { x: 17.2, z: 7.4, yaw: 0, speed: 1.75, waas: 0.1, stok: true, tired: 0.15, rest: 0.08 });
      S.bril = true;
      S.ria = new c7.Wacht(S, "mens_zuster", [[24, 1.2, 1.2, PI], [18, 1.2, 0.5], [11.2, 1.2, 1], [10.6, 4, 2.5, PI], [10.6, 1.4, 0.3], [7.2, 1.2, 0.5], [5.7, 3.8, 2.6, PI], [5.7, 1.4, 0.3], [2.4, 1.2, 1], [1.4, 3.6, 3, PI], [1.4, 1.4, 0.3], [9, 1.2, 0.5], [30.8, 1.2, 0.5], [31.4, -20, 1], [31.4, -36, 1], [33, -41.6, 4, 0], [30.2, -41.0, 13, PI * 0.9], [31.4, -41.4, 3.5, 0], [30, -40.8, 13, PI * 0.8], [31.4, -41.4, 1e9, 0]], { naam: "ZUSTER RIA", v: 1.0, zicht: 9 });
      S.karim = new c7.Wacht(S, "mens_broeder", [[22.6, -47.4, 1e9, PI]], { naam: "BROEDER KARIM", v: 1.0, zicht: 11 });
      S.joop = new c7.Wacht(S, "mens_bewaker", [[31.35, -63.6, 3.5, PI], [24, -63.9, 2.5, PI * 0.8], [31, -63.8, 1], [38.6, -63.9, 4, PI * 1.2]], { naam: "BEWAKER JOOP", v: 0.92, zicht: 11 });
      S.betrapt = (w) => {
        if (S.fase < 2) c7.vang(S, w, L, "“De ándere kant op, meneer! Het is een oefening, maar toch!”");
        else c7.vang(S, w, L, c7.pickOne(["“Meneer Jansen! De rij is dáár!”", "“U hoort bij de verzamelplaats, meneer.”"]));
      };
      S.licht = (f) => (S.fase === 2 ? 0 : abs(f.z - RZ) < 1.6 && f.x > RX(-1) && f.x < RX(10) ? 0.3 : 1);
      // everybody else
      const f4 = (S.volk = new c7.Folk(S, ["oma1", "oma2", "opa1", "opa2"], 12));
      S.rij = NAAM.map((n, i) => {
        if (i === MIJN || i === 5) return null;
        const p = f4.add({ n: /mevrouw/.test(n) ? (i % 4 ? "oma2" : "oma1") : i % 3 ? "opa1" : "opa2", pose: "loop" });
        p.i = i;
        return p;
      });
      S.hk = new c7.Friend(S, "henk", { x: 16, z: 7, dist: 1.4 });
      // the traffic
      S.verkeer = [];
      ["auto1", "auto2", "auto3", "auto1", "auto2", "auto3"].forEach((n, i) => {
        const m = S.put("cars", n, 0, 0, -74.4, i % 2 ? PI / 2 : -PI / 2);
        S.verkeer.push({ m, r: i % 2 ? -1 : 1, x: -100 + i * 40, v: 8.5, z: i % 2 ? -77.7 : -74.3 });
      });
      S.bus = S.put("cars", "bus1", -140, 0, -78.4, PI / 2);
      this.reset(S);
    },

    reset(S) {
      const f = S.me;
      c7.sluipReset(S);
      S.fase = S.cp || 0; // 0 stick, 1 bus card, 2 to the row and wait, 3 away, 4 across the road
      Object.assign(S, { tijd: 0, tel: -1, telT: 0, klok: 0, toet: 0, busX: -140, zoek: 0, plek: 0 });
      f.st.visible = S.fase > 0;
      if (S.fase === 0) f.put(17.2, 8.2, 0);
      else if (S.fase === 1) f.put(17.6, 4.8, 0.6);
      else if (S.fase === 2) f.put(2.6, 4.6, 0.4);
      else f.put(RX(MIJN), RZ, PI);
      S.stokL.visible = false;
      const uit = S.fase >= 3;
      S.ria.reset(uit ? 16 : S.fase === 2 ? 11 : 0);
      S.karim.reset();
      S.karim.i = 0;
      S.joop.reset(0);
      S.rij.forEach((p, i) => {
        if (!p) return;
        p.s = uit ? 1e3 : 0;
        p.wacht = 1.5 + (i < 5 ? i : i - 2) * 1.6;
        p.vv = 0.95 + R() * 0.25;
        this.loop(S, p, 0);
      });
      const h = S.hk;
      Object.assign(h, { x: uit ? RX(5) : 16, z: uit ? RZ : 7, y: 0, yaw: PI });
      h.pose(0, 1);
      h.place();
      if (S.fase >= 3) (S.klok = TEL2), (S.tel = 99);
      this.doelen(S);
    },
    begin(S) {
      if (S.fase === 0) H.say("BINGO… ", "“B 84!” En dan: TUUT TUUT TUUT. De brandoefening!", 4400, "#ff9a7a");
      else H.say("De oefening gaat door", "", 1600, "#a8c8d8");
    },
    doelen(S) {
      if (S.fase === 0) (S.doel = "Pak je wandelstok"), (S.wijs = { x: 18, y: 0.9, z: 6.4, txt: "stok", tot: 0.8 });
      else if (S.fase === 1) (S.doel = "Haal je buskaart, kamer 12"), (S.wijs = { x: 2.65, y: 0.8, z: 6.4, txt: "buskaart", tot: 1.2 });
      else if (S.fase === 2) (S.doel = S.tel < 0 ? "Ga in de rij staan" : "Blijf staan tot je geteld bent"), (S.wijs = { x: RX(MIJN), y: 1.4, z: RZ, txt: "jouw plek", tot: 0.9 });
      else if (S.fase === 3) (S.doel = "Wegwezen! Door de poort"), (S.wijs = { x: c7.HEK.poort, y: 1.6, z: -67.5, txt: "poort", tot: 2 });
      else (S.doel = "Oversteken naar de bushalte"), (S.wijs = { x: HALTE[0], y: 1.8, z: HALTE[1], txt: "bus 84", tot: 1.5 });
    },
    stok(S) {
      S.fase = S.cp = 1;
      S.me.st.visible = true;
      H.say("Je derde been", "Eerst je buskaart. Die ligt in kamer 12, tegen de stroom in. Ria controleert alle kamers!", 4600, "#ffd98a");
      this.doelen(S);
    },
    kaart(S) {
      S.fase = S.cp = 2;
      H.say("Buskaart, check", "Nu gewoon met de anderen mee naar buiten. In de rij, en laat je tellen.", 4200, "#ffd98a");
      this.doelen(S);
    },

    // the residents: along the corridors to their place in the row
    loop(S, p, dt) {
      const P = (S.pad ||= (() => {
        const q = [[17, 6.4], [19.6, 3.6], [19.6, 1.3], [30.4, 1.2], [31.4, -1], [31.4, -22.5], [31.35, -26], [31.35, -37]];
        const s = [0];
        for (let i = 1; i < q.length; i++) s.push(s[i - 1] + hypot(q[i][0] - q[i - 1][0], q[i][1] - q[i - 1][1]));
        return { q, s, L: s[s.length - 1] };
      })());
      if (p.wacht > 0) p.wacht -= dt;
      else p.s += p.vv * dt;
      const tx = RX(p.i);
      const off = ((p.i % 3) - 1) * 0.34;
      let x, z, dx, dz;
      if (p.s < P.L) {
        let i = 0;
        while (i < P.s.length - 2 && P.s[i + 1] < p.s) i++;
        const k = (p.s - P.s[i]) / (P.s[i + 1] - P.s[i]);
        const a = P.q[i], b = P.q[i + 1];
        x = a[0] + (b[0] - a[0]) * k;
        z = a[1] + (b[1] - a[1]) * k;
        dx = b[0] - a[0];
        dz = b[1] - a[1];
        const l = hypot(dx, dz);
        x += (-dz / l) * off;
        z += (dx / l) * off;
      } else {
        const l = hypot(tx - 31.35, RZ + 37);
        const k = min(1, (p.s - P.L) / l);
        x = c7.lerp(31.35, tx, k);
        z = c7.lerp(-37, RZ, k);
        dx = k < 1 ? tx - 31.35 : 0;
        dz = k < 1 ? RZ + 37 : -1;
        p.er = k >= 1;
      }
      p.x = p.wacht > 0 ? 13 + p.i * 0.8 : x;
      p.z = p.wacht > 0 ? 7.6 + (p.i % 3) * 0.9 : z;
      p.pose = p.er || p.wacht > 0 ? "staan" : "loop";
      p.yaw += c7.turnTo(p.yaw, atan2(-dx, -dz)) * (dt ? min(1, dt * 5) : 1);
      p.ph += p.vv * 4.6 * dt;
    },

    // ------------------------------------------------ counting
    telling(dt, S) {
      const k = S.karim;
      const f = S.me;
      if (S.tel < 0) {
        // starts when you stand in your place
        if (S.fase === 2 && hypot(f.x - RX(MIJN), f.z - RZ) < 1.1) {
          S.plek += dt;
          if (S.plek > 0.8) (S.tel = 0), (S.telT = 0), H.say("BROEDER KARIM", "“Zo, even koppen tellen. Allemaal blijven staan!”", 2400, "#c8e8d0"), this.doelen(S);
        }
        return;
      }
      S.telT += dt;
      if (S.tel < NAAM.length) {
        const i = Math.floor(S.tel);
        k.route = [[RX(i), RZ - 1.9, 1e9, PI]];
        k.i = 0;
        if (abs(k.x - RX(i)) < 0.5) {
          S.tel += dt / 0.85;
          if (Math.floor(S.tel) > i) {
            if (i === MIJN) {
              if (hypot(f.x - RX(MIJN), f.z - RZ) < 1.6) {
                S.fase = S.cp = 3;
                H.say(`“${i + 1}. Meneer Jansen, aanwezig.”`, "GETELD! Als ze staan te kletsen: wegwezen! Over een minuut telt hij opnieuw.", 4200, "#a8e0b0");
                S.klok = TEL2;
                this.doelen(S);
              } else {
                S.tel = -1;
                S.plek = -2;
                H.say("“Meneer Jansen? In de rij graag!”", "Je moet eerst geteld zijn.", 2600, "#ff9a7a");
                this.doelen(S);
              }
            }
          }
        }
      } else if (S.klok > 0) {
        S.klok -= dt;
        k.route = [[RX(3), RZ + 4.2, 1e9, PI * 1.1]];
        k.i = 0;
        if (S.klok <= 0) {
          S.zoek = 1;
          S.streng = 1.25;
          H.say("“…zes, zeven… WAAR IS MENEER JANSEN?!”", "Ze zoeken je. Doorlopen!", 3400, "#ff9a7a");
          k.route = [[c7.HEK.poort, -60, 0.5], [c7.HEK.poort, -68, 1.5, PI * 0.7], [18, -70, 2, PI / 2], [c7.HEK.poort, -69, 1]];
          k.i = 0;
          S.ria.route = [[31, -52, 1], [20, -52, 2, PI / 2], [44, -52, 2, -PI / 2]];
          S.ria.i = 0;
        }
      }
    },

    // ------------------------------------------------ cars and the bus
    rijden(dt, S) {
      const f = S.me;
      S.toet = max(0, S.toet - dt);
      for (const a of S.verkeer) {
        // brakes for an old man on the road
        const e = (f.x - a.x) * a.r;
        const op = !S.film && abs(f.z - a.z) < 1.9 && e > 0 && e < 15;
        const v = op ? max(0, (e - 4.2) * 0.9) : 8.5;
        a.v = c7.ease(a.v, v, op ? 5 : 0.8, dt);
        if (op && !S.toet && e < 12) {
          S.toet = 3.5;
          H.say(c7.pickOne(["TOEEET!", "PIEEEP!"]), c7.pickOne(["“Kijk uit, opa!”", "“Gaat het, meneer?”"]), 1400, "#ffb08a");
          c7.lawaai(S, f.x, f.z, 24);
        }
        if (op && e < 3.0 && a.v > 4.5 && !S.ended) {
          S.shake = 0.6;
          c7.flash(0.5, 0.1, 0.06, 0.4);
          return L.lose("Piepende remmen. Je bent gevallen van de schrik. Eerst kijken, dan oversteken!", 1.6);
        }
        a.x += a.r * a.v * dt;
        if (a.x * a.r > 125) (a.x = -125 * a.r), (a.v = 8.5);
        // keep apart in the lane
        for (const b of S.verkeer) if (b !== a && b.r === a.r && (b.x - a.x) * a.r > 0 && (b.x - a.x) * a.r < 9) a.v = min(a.v, b.v * 0.9);
        a.m.position.set(a.x, 0, a.z);
      }
    },
    einde(S) {
      S.fase = 5;
      const f = S.me;
      f.x = HALTE[0];
      const bx = HALTE[0] + 0.5;
      c7.opgepakt(S, {
        L, x: bx + 1.4, z: -80.2, t0: 6.6, dicht: 1.5,
        zin: [["“Goedemorgen. Stapt u in, of stap ik uit?”", 3.0], ["“Lijn 84. Uw leeftijd. Ik dacht al: die neemt hij.”", 3.0], ["“U was wél de enige die binnen vier minuten buiten stond. Netjes.”", 3.2], ["“Kom, geef me een arm. Rustig aan met dat been.”", 2.8]],
        extra: (dt, T) => {
          const k = c7.smooth(0, 5.2, T);
          S.bus.position.set(c7.lerp(-60, bx - 3.4, 1 - (1 - k) ** 2), 0, -77.6);
          S.dir.root.visible = T > 5.8;
          if (T < 5.8) {
            S.dir.x = bx + 1.4;
            S.dir.z = -79.0;
            f.kijk(S.bus.position.x + 3, 1.6, -77.6, dt, 3);
          }
          for (const a of S.verkeer) if (a.z < -76) a.m.visible = false;
        },
      });
      H.say("Bus 84", "Precies op tijd.", 2600, "#a8e0b0");
    },

    idle(t, S, dt) {
      S.me.st.visible = false;
      S.me.rig.position.set(31 + 14 * sin(t * 0.06), 3.0, -62 + 5 * sin(t * 0.045));
      S.me.rig.rotation.set(-0.08, PI + 0.4 * sin(t * 0.06), 0);
      S.cam.rotation.set(0, 0, 0);
      S.rij.forEach((p) => p && ((p.s = 1e3), (p.wacht = 0), this.loop(S, p, dt)));
      S.volk.draw(t);
      S.sun.intensity = 2.8;
      this.rijden(dt, S);
      S.lods?.forEach((l) => l.lod(S.me.rig.position));
    },
    update(dt, S, t) {
      const f = S.me;
      S.tijd += dt;
      f.update(dt, {});
      const binnen = f.z > -33 && f.z < 12;
      S.sun.intensity = c7.ease(S.sun.intensity, binnen ? 0.0 : 2.8, 4, dt);
      this.rijden(dt, S);
      if (S.ended) return;
      this.telling(dt, S);
      c7.wachters(dt, S, t);
      S.rij.forEach((p) => p && this.loop(S, p, dt));
      S.volk.draw(t);
      const h = S.hk;
      if (S.fase >= 3) {
        h.vel = 0;
        h.pose(dt);
        h.place();
      } else {
        // Henk walks in the row as well
        h.pp ||= { i: 5, s: 0, wacht: 9, vv: 1, x: 0, z: 0, yaw: 0, ph: 0 };
        if (S.tijd < dt * 2) Object.assign(h.pp, { s: 0, wacht: 9, er: false });
        this.loop(S, h.pp, dt);
        Object.assign(h, { x: h.pp.x, z: h.pp.z, yaw: h.pp.yaw, vel: h.pp.pose === "loop" ? 1 : 0, y: 0 });
        h.ph += h.vel * 4.4 * dt;
        h.vx = -sin(h.yaw) * h.vel;
        h.vz = -cos(h.yaw) * h.vel;
        h.pose(dt);
        h.place();
      }
      if (S.fase === 1 && f.x < 14) c7.once(S, "ria", "Ria kijkt in elke kamer", "Hoor je voetstappen? De kast in!", 3000, "#a8c8d8");
      if (S.fase === 3) {
        if (S.klok > 0 && S.klok < TEL2 - 6) c7.once(S, "gauw", "HENK", "“Ga! Ik zeg wel dat je naar de wc bent!”", 2600, "#a8d8ff");
        if (f.z < -67.2) {
          S.fase = 4;
          H.say("Op straat!", "De bushalte is aan de overkant. Kijk links, kijk rechts…", 3400, "#ffd98a");
          this.doelen(S);
        }
      }
      if (S.fase === 4 && hypot(f.x - HALTE[0], f.z - HALTE[1]) < 1.9) this.einde(S);
      S.lods?.forEach((l) => l.lod(f.rig.position));
    },
    film(dt, S, t) {
      this.rijden(dt, S);
      S.volk.draw(t);
    },
    over(ctx, S) {
      const x = 12;
      if (S.film) return;
      if (S.fase >= 1 && S.fase < 5) {
        H.panel(ctx, x, 52, 126, 28, 0.5);
        if (S.fase >= 3) {
          const s = max(0, Math.ceil(S.klok));
          H.text(ctx, S.zoek ? "ZE ZOEKEN JE" : "TELLING OVER", 20, 70, 9, S.zoek ? "#ff8a6a" : "#c9c5bd", "left", 700);
          if (!S.zoek) H.text(ctx, `${s}`, 128, 71, 15, s < 15 ? "#ff8a6a" : "#ffe2a0", "right", 800);
        } else H.text(ctx, S.tel >= 0 ? `GETELD: ${min(NAAM.length, Math.floor(S.tel))} VAN ${NAAM.length}` : "BRANDOEFENING", 20, 70, 10, "#ffb08a", "left", 700);
      }
      if (S.tel >= 0 && S.tel < NAAM.length) {
        const q = c7.opBeeld(S, S.karim.x, 2.0, S.karim.z, {});
        if (q.f) H.text(ctx, `“${Math.floor(S.tel) + 1}… ${NAAM[Math.floor(S.tel)]}…”`, q.x, q.y, 13, "#fff");
      }
      if (S.fase === 2) H.hint(ctx, "Tussen de anderen val je niet op");
    },
    status: () => "",
  }));
})();
