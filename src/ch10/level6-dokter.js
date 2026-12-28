// Chapter 10, level 6 (86 years): out of the front door in a white coat, until somebody really needs a doctor.
(() => {
  const c7 = G.c7;
  const H = c7.hud;
  const R = Math.random;
  const { sin, cos, PI, abs, min, max, hypot, atan2, floor } = Math;
  const pick = c7.pickOne;
  const STOEL = [14.9, 9.2];
  const MUL = { x: 37.4, z: -45.2 }; // where meneer Mulder falls
  const BPM = 0.545; // seconds between two compressions: 110 a minute
  const PIL = ["één witte", "twee blauwe", "één roze", "geen pil"];

  const L = (G.c10level6 = c7.sluipLevel({
    title: "Level 6: De nieuwe dokter (86 jaar)",
    intro: `Op elke deur zit nu een <b>pasjeslezer</b>, en de scootmobiel staat aan de ketting. Maar op donderdag komt <b>dokter Van Dam</b>, en zijn witte jas hangt altijd in de <b>personeelskamer</b>.<br>
      Sluip erheen, trek de jas aan en loop gewoon door de voordeur naar buiten. Een dokter <b>rent niet, bukt niet en kijkt niet schichtig</b>. En hij weet antwoord op elke vraag: <b>hou B ingedrukt</b> om op je <b>klembord</b> te kijken.<br>
      Je wandelstok moet achterblijven. Dokters hebben geen wandelstok.`,
    next: "c10level7",
    needs: { tex: [...c7.HUISTEX, "grass", "asphalt", "dirt", "bark"], packs: [...c7.HUISPAK, "b_dok", "z_mens_zuster", "b_mens_broeder", "b_mens_bewaker", "b_mens_dokter", "b_mens_g", "z_henk", "flora", "cars", "z_stad"], sky: "polder" },
    far: 520,

    build(S) {
      const T = c7.T;
      c7.light(S, { sky: "polder", density: 0.0014, sunI: 2.8, envI: 0.95, expo: 1.0, shadowSize: 34, rot: 0.8 });
      const cols = [STOEL[0] - 0.42, STOEL[1] - 0.3, STOEL[0] + 0.42, STOEL[1] + 0.4, 1.0];
      const AUTO = [["auto1", 15.5, -57, 0], ["auto3", 24.6, -57.2, PI], ["auto2", 45, -57, 0], ["auto1", 50, -57, PI], ["auto3", 20, -40.6, 0], ["auto1", 53.8, -41, PI]];
      for (const [, x, z] of AUTO) cols.push(x - 1.0, z - 2.3, x + 1.0, z + 2.3, 1.25);
      cols.push(c7.HEK.x0, c7.HEK.z0 - 0.15, c7.HEK.x1, c7.HEK.z0 + 0.15, 1.6);
      c7.avondrood(S, { bounds: [-31, -72, 62, 12], cols });
      c7.terrein(S, { autos: AUTO, bomen: [[6, -44, 0.8], [58, -50, 0.9], [2, -58, 1]] });
      c7.deuren(S, ["d12", "d14", "d16", "bad", "zaal1", "zaal2", "gang", "personeel", "hal", "post"], ["d11", "d13", "d15", "d17", "berging", "linnen", "wacht", "tuin", "keuken", "dienst", "kantoor", "behandel", "uit"]);
      S.deur.personeel.ang = 3.0;
      S.deur.personeel.set(1);
      S.poort[0].rotation.y = -1.3;
      S.poort[1].rotation.y = PI + 1.3;
      S.put("b_dok", "stoel", STOEL[0], 0, STOEL[1], 0);
      S.jas = S.put("b_dok", "jas", 21.67, 0, -0.85, PI / 2);
      S.kar = S.put("b_spul", "medikar", 30.75, 0, -7.2, PI / 2);

      S.acts = [
        { x: 21.9, z: -0.85, y: 0, r: 1.9, diep: 0.7, voor: 0.6, label: "TREK DE JAS AAN", on: () => S.fase === 0, do: () => this.jas(S) },
        { x: STOEL[0], z: STOEL[1] - 0.4, r: 1.9, diep: 1.2, label: "BLOEDDRUK METEN", on: () => S.fase === 2 && !S.druk, do: () => this.druk(S) },
        { x: MUL.x, z: MUL.z + 0.2, r: 2.0, muur: false, k: -1, label: "HELPEN", on: () => S.fase === 5, do: () => this.help(S) },
      ];
      const KA = c7.KASTEN;
      c7.schuilplekken(S, [KA.k16, KA.lok, KA.gord1, KA.gord2, KA.tafel].map((k) => ({ ...k, uit: () => S.fase > 0 })));

      S.me = new c7.Opa(S, { x: 27.4, z: 4.2, yaw: 0, speed: 1.6, waas: 0.12, tired: 0.17, rest: 0.08 });
      S.bril = true;
      S.ria = new c7.Wacht(S, "mens_zuster", [[20.6, 1.2, 1], [8, 1.2, 1.5], [1.6, 1.3, 2, PI], [8, 1.2, 0.5], [16, 1.2, 0.5]], { naam: "ZUSTER RIA", v: 0.95, zicht: 8 });
      S.karim = new c7.Wacht(S, "mens_broeder", [[31.4, -2.2, 2.5, PI], [31.4, -7.2, 3, PI / 2], [31.2, 1.2, 2, PI / 2], [27.5, 1.2, 1]], { naam: "BROEDER KARIM", v: 0.9, zicht: 7.5 });
      S.joop = new c7.Wacht(S, "mens_bewaker", [[31.35, -30.9, 1e9, 0]], { naam: "BEWAKER JOOP", v: 0.95, zicht: 5 });
      S.dok = new c7.Person(S, "mens_dokter", { state: "mens" });
      S.betrapt = (w) => c7.vang(S, w, L, S.fase ? pick(["“Wacht eens. Die pantoffels… JANSEN!”", "“U bent helemaal geen dokter!”"]) : undefined);
      // the lady in the chair, and the others in the room
      const f = (S.volk = new c7.Folk(S, ["oma1", "oma2", "opa1", "opa2"], 14));
      S.vries = f.add({ n: "oma2", x: STOEL[0], y: -0.36, z: STOEL[1] - 0.10, yaw: 0, pose: "zit" });
      for (const [n, x, z, yaw, pose] of [["opa1", 13.1, 7.2, -0.8, "staan"], ["oma1", 17.2, 6.6, 0.9, "staan"], ["opa1", 28.4, -30.6, 2.6, "staan"], ["oma1", 27.6, -30.0, -0.6, "staan"]]) f.add({ n, x, z, yaw, pose });
      S.mul = f.add({ n: "opa2", x: MUL.x, z: MUL.z - 1.24, yaw: 0, pose: "staan" });

      // in your hands: the clipboard with something written on it
      const k = (S.klem = new T.Group());
      const m = c7.thing(S, "b_spul", "klembord", 0, 0, 0);
      S.scene.remove(m);
      m.traverse((x) => x.isMesh && ((x.frustumCulled = false), (x.castShadow = false)));
      k.add(m);
      const cv = (S.cv = document.createElement("canvas"));
      cv.width = 512;
      cv.height = 704;
      S.blad = S.track(new T.CanvasTexture(cv));
      S.blad.colorSpace = T.SRGBColorSpace;
      const pl = new T.Mesh(S.track(new T.PlaneGeometry(0.204, 0.281)), new T.MeshStandardMaterial({ map: S.blad, roughness: 0.9 }));
      pl.position.set(0, -0.006, 0.0125);
      pl.frustumCulled = false;
      k.add(pl);
      S.me.rig.add(k);
      // for the end: two hands and the box with the green cross
      S.hand = c7.thing(S, "b_dok", "handen", 0, 0, 0);
      S.hand.traverse((x) => (x.frustumCulled = false));
      S.aed = S.put("b_dok", "aed", MUL.x + 0.95, 0.02, MUL.z - 0.35, -PI / 2);
      this.reset(S);
    },
    schrijf(S) {
      const c = S.cv.getContext("2d");
      c.fillStyle = "#f6f3ea";
      c.fillRect(0, 0, 512, 704);
      c.fillStyle = "#20304a";
      c.textAlign = "left";
      c.font = "bold 38px Arial";
      c.fillText("VISITE  dr. Van Dam", 26, 62);
      c.fillRect(26, 78, 460, 4);
      c.font = "bold 32px Arial";
      const r = S.rec;
      const l = [["Pasnummer", String(r.pas)], ["Mw. De Vries", "bloeddruk"], ["Dhr. Bakker", r.bakker], ["Mw. Visser", r.visser], ["Dhr. Mulder", "HART!"], ["Dhr. Jansen", "ontsnapt graag"]];
      l.forEach(([a, b], i) => {
        c.fillStyle = "#5a6474";
        c.font = "26px Arial";
        c.fillText(a, 28, 132 + i * 96);
        c.fillStyle = i === 4 ? "#b02418" : "#16233a";
        c.font = "bold 40px Arial";
        c.fillText(b, 28, 172 + i * 96);
      });
      S.blad.needsUpdate = true;
    },

    reset(S) {
      const f = S.me;
      c7.sluipReset(S);
      S.fase = S.cp || 0; // 0 no coat, 1 coat: Ria, 2 blood pressure, 3 to the exit, 4 outside, 5 help!, 6 busy
      S.rec = { pas: 1000 + floor(R() * 8999), bakker: PIL[floor(R() * 2)], visser: PIL[2 + floor(R() * 2)] };
      this.schrijf(S);
      Object.assign(S, { verd: 0, druk: null, rea: null, sein: {}, ld: 0, lees: 0, wank: 0, dokX: 0 });
      f.o.eye = 1.52;
      f.locked0 = 0;
      const p = [[27.4, 4.2, 0.2], [23.6, -0.9, PI], [16.5, 1.2, PI / 2], [15.2, 7.4, 0], [31.35, -35.5, 0]][S.fase] || [31.35, -38, 0];
      f.put(...p);
      if (S.fase >= 4) S.fase = 4;
      S.jas.visible = S.fase === 0;
      S.veilig = S.fase > 0;
      S.hand.visible = false;
      S.aed.visible = false;
      S.ria.reset(S.fase >= 3 ? 2 : 0);
      S.karim.reset(S.fase >= 3 ? 1 : 0);
      S.joop.reset();
      S.deur.uit.set(S.fase >= 4 ? 1 : 0);
      S.ria.doe = S.karim.doe = S.joop.doe = null;
      S.dok.root.visible = false;
      Object.assign(S.mul, { pose: "staan", lean: 0, on: false, x: MUL.x, z: MUL.z - 1.24, y: 0, yaw: 0 });
      this.doelen(S);
    },
    begin(S) {
      if (S.fase === 0) H.say("Donderdag. Dokterdag.", "De jas hangt in de personeelskamer, schuin aan de overkant", 3600, "#a8c8d8");
      else H.say("Rechtop. Rustig. Dokter.", "", 1600, "#a8c8d8");
    },
    doelen(S) {
      const f = S.fase;
      if (f === 0) (S.doel = "Haal de witte jas"), (S.wijs = { x: 21.8, y: 1.3, z: -0.85, txt: "jas", tot: 1.4 });
      else if (f === 1) (S.doel = "Loop rustig naar de voordeur"), (S.wijs = { x: 31.35, y: 1.5, z: -32, txt: "voordeur", tot: 2 });
      else if (f === 2) (S.doel = "Bloeddruk van mevrouw De Vries"), (S.wijs = { x: STOEL[0], y: 1.2, z: STOEL[1], txt: "mevrouw De Vries", tot: 1.6 });
      else if (f === 3) (S.doel = "Nu echt naar de voordeur"), (S.wijs = { x: 31.35, y: 1.5, z: -32, txt: "voordeur", tot: 2 });
      else if (f === 4) (S.doel = "Rustig naar de poort"), (S.wijs = { x: c7.HEK.poort, y: 1.5, z: c7.HEK.z0, txt: "poort", tot: 3 });
      else if (f === 5) (S.doel = "Help meneer Mulder"), (S.wijs = { x: MUL.x, y: 0.6, z: MUL.z, txt: "meneer Mulder", tot: 1.2 });
      else (S.doel = ""), (S.wijs = null);
    },
    jas(S) {
      S.fase = S.cp = 1;
      S.jas.visible = false;
      S.veilig = true;
      for (const w of S.wachters) w.a = 0;
      H.say("Dokter Van Dam", "Past precies. Hou B ingedrukt voor je klembord. En niet rennen!", 4600, "#a8e0b0");
      this.doelen(S);
    },

    // ------------------------------------------------ talking your way through
    sta(S, w) {
      w.st = "vrij";
      w.a = 0;
      w.doe = (dt) => {
        const p = w.p;
        p.vx = p.vz = 0;
        p.vel = c7.ease(p.vel, 0, 8, dt);
        p.yaw += c7.turnTo(p.yaw, atan2(-(S.me.x - p.x), -(S.me.z - p.z))) * min(1, dt * 5);
        w.hd = 0;
      };
      S.kijk = w;
    },
    verder(S, w, i) {
      w.st = "loop";
      w.wt = 0;
      if (i !== undefined) w.i = i;
      S.kijk = null;
    },
    fout(S, w, n = 0.36) {
      S.verd = min(1, S.verd + n);
      if (S.verd >= 1) this.door(S, w);
    },
    door(S, w) {
      S.kijk = null;
      w.st = "gepakt";
      S.betrapt(w);
    },
    vraag(S, w, zin, keuze, goed, ja, nee, na) {
      c7.praat(S, {
        wie: w.naam, zin, keuze, goed, t: 15,
        op: (i) => {
          if (i === goed || goed === "*") {
            H.say(w.naam, ja, 2600, "#c8e8d0");
            S.verd = max(0, S.verd - 0.12);
          } else {
            H.say(w.naam, i < 0 ? "“…Dokter? Hallo?”" : nee, 2600, "#ffb08a");
            this.fout(S, w);
          }
          if (!S.ended) S.na = [2.4, na];
        },
      });
    },
    mix(goed, fout) {
      const l = [goed, ...fout].sort(() => R() - 0.5);
      return [l, l.indexOf(goed)];
    },
    gesprek(dt, S) {
      const f = S.me;
      if (S.na && !S.praat) {
        S.na[0] -= dt;
        if (S.na[0] < 0) {
          const g = S.na[1];
          S.na = null;
          g?.();
        }
        return;
      }
      if (S.praat || S.film || S.ended) return;
      const bij = (w, r) => w.on && hypot(w.x - f.x, w.z - f.z) < r && S.nav.clear(w.x, w.z, f.x, f.z);
      if (S.fase === 1 && !S.sein.ria && bij(S.ria, 2.8)) {
        S.sein.ria = 1;
        this.sta(S, S.ria);
        this.vraag(S, S.ria, "“Goedemorgen, dokter Van Dam! U bent vroeg vandaag.”", ["“Zuster Ria! Ik bedoel… hallo, onbekende zuster.”", "“Goedemorgen. Weinig files.”", "“Mag ik een koekje?”"], 1, "“Fijn. Mevrouw De Vries zit klaar voor haar bloeddruk, in de zaal.”", "“…Gaat het wel, dokter? Mevrouw De Vries zit klaar, in de zaal.”", () => {
          this.verder(S, S.ria, 1);
          S.fase = S.cp = 2;
          this.doelen(S);
          H.say("Ai. Een echte patiënt.", "Naar de zaal, links in de gang", 2600, "#ffd98a");
        });
      } else if (S.fase >= 1 && S.fase <= 3 && !S.sein.karim && bij(S.karim, 2.6)) {
        S.sein.karim = 1;
        this.sta(S, S.karim);
        const a = this.mix(S.rec.bakker, PIL.filter((p) => p !== S.rec.bakker).slice(0, 2));
        const b = this.mix(S.rec.visser, PIL.filter((p) => p !== S.rec.visser).slice(0, 2));
        const zin = (p) => `“Eh… ${p}.”`;
        this.vraag(S, S.karim, "“Dokter! Wat krijgt meneer Bakker ook alweer?”  (B = klembord)", a[0].map(zin), a[1], "“Precies, dat dacht ik ook.”", "“Dat staat hier heel anders…”", () =>
          this.vraag(S, S.karim, "“En mevrouw Visser?”", b[0].map(zin), b[1], "“Dank u wel, dokter.”", "“Hm. Ik bel de apotheek wel even.”", () => this.verder(S, S.karim)));
      } else if (S.fase === 1 && !S.sein.joop0 && bij(S.joop, 3.4)) {
        S.sein.joop0 = 1;
        H.say("BEWAKER JOOP", "“Dokter, zuster Ria zoekt u nog. Eerst de visite, zei ze.”", 3400, "#ffd98a");
        S.wijs = { x: S.ria.x, y: 1.6, z: S.ria.z, txt: "zuster Ria", tot: 2 };
      } else if (S.fase === 3 && !S.sein.joop && bij(S.joop, 2.7)) {
        S.sein.joop = 1;
        this.sta(S, S.joop);
        const n = S.rec.pas;
        const [l, g] = this.mix(n, [n + (R() < 0.5 ? 90 : -90), floor(n / 100) * 100 + ((n % 100) + 27) % 100]);
        this.vraag(S, S.joop, "“Zo dokter, naar huis? Uw pasnummer even, voor de lijst.”", l.map((p) => `“${p}.”`), g, "“Klopt. Fijne dag nog!”", "“Dat klopt niet helemaal… Ach, ik ken u toch. Loop maar door.”", () => {
          this.verder(S, S.joop);
          S.joop.route = [[33.6, -30.6, 1e9, PI / 2]];
          S.joop.i = 0;
          S.deur.uit.go(1);
          S.fase = S.cp = 4;
          this.doelen(S);
        });
      }
    },

    // ------------------------------------------------ the blood pressure of mevrouw De Vries
    druk(S) {
      S.druk = { st: 0, p: 0, v: 0, t: 0, sys: 128 + floor(R() * 14), dia: 74 + floor(R() * 12), a: null, klop: 0 };
      S.me.o.eye = 1.2;
      H.say("MEVROUW DE VRIES", "“Jansen. Ik wéét dat jij het bent.” … “Ssst.”", 3400, "#ffd9ec");
    },
    meten(dt, S) {
      const d = S.druk;
      const f = S.me;
      f.kijk(STOEL[0], 1.0, STOEL[1], dt, 4);
      d.t += dt;
      d.klop = max(0, d.klop - dt * 4);
      if (d.st === 0) {
        d.v = max(0, d.v - dt * 60);
        d.p = max(0, d.p + (d.v - 5) * dt);
        if (d.p > 160 && d.p < 186) {
          if ((d.ok = (d.ok || 0) + dt) > 0.7) (d.st = 1), (d.kt = 0), H.say("Nu loopt de lucht eruit", "Spatie bij de EERSTE klop. En nog eens als het kloppen STOPT.", 3600, "#a8d8ff");
        } else d.ok = 0;
        if (d.p > 200) {
          d.p = 150;
          d.v = 0;
          H.say("MEVROUW DE VRIES", "“AU! Zo hard hoeft niet, Jansen!”", 1800, "#ffb08a");
          this.fout(S, S.ria, 0.08);
        }
      } else if (d.st === 1) {
        d.p -= dt * 9.5;
        if (d.p < d.sys && d.p > d.dia) {
          d.kt -= dt;
          if (d.kt <= 0) (d.kt = 0.82), (d.klop = 1);
        }
        if (d.p < 38) this.meting(S, d.a ?? 0, 38);
      } else if (d.t > 2.6) {
        S.druk = null;
        f.o.eye = 1.52;
        if (d.goed) {
          S.fase = S.cp = 3;
          this.doelen(S);
          H.say("MEVROUW DE VRIES", "“Ik zeg niks. Als je me een ansichtkaart stuurt.”", 3400, "#ffd9ec");
        }
      }
    },
    meting(S, a, b) {
      const d = S.druk;
      d.st = 2;
      d.t = 0;
      d.goed = abs(a - d.sys) < 17 && abs(b - d.dia) < 19;
      if (d.goed) H.say(`${Math.round(a)} over ${Math.round(b)}. Keurig!`, "Je bent hier best goed in", 2600, "#a8e0b0");
      else {
        H.say(`${Math.round(a)} over ${Math.round(b)}?`, "“Dan was ik nu dood, Jansen. Nog een keer.”", 2800, "#ffb08a");
        this.fout(S, S.ria, 0.1);
      }
    },

    // ------------------------------------------------ a real patient
    help(S) {
      const f = S.me;
      S.fase = 6;
      this.doelen(S);
      S.rea = { st: 0, t: 0, n: 0, last: -9, leven: 0.75, duw: 0, ronde: 0, iv: 0, goed: 0, fase: 0 };
      f.v = 0;
      Object.assign(S.ria, { x: MUL.x + 2.0, z: MUL.z + 0.6 });
      H.say("“Meneer Mulder! Hoort u mij?”", "Geen antwoord. (spatie)", 9000, "#fff");
    },
    rea(dt, S, t) {
      const r = S.rea;
      const f = S.me;
      r.t += dt;
      const bx = MUL.x - 0.50;
      const bz = MUL.z;
      f.x = c7.ease(f.x, bx, 3, dt);
      f.z = c7.ease(f.z, bz, 3, dt);
      f.o.eye = c7.ease(f.o.eye, 0.98, 3, dt);
      const op = r.st === 2 || r.st === 5;
      if (r.st === 6 || r.st === 3) f.kijk(MUL.x + 0.9, 0.3, MUL.z - 0.2, dt, 3);
      else f.kijk(MUL.x + 0.02, 0.30, MUL.z, dt, 4);
      r.duw = max(0, r.duw - dt * 5.5);
      S.hand.visible = r.st >= 1;
      const p = op ? sin(min(1, r.duw) * PI) : 0;
      const hoog = op ? 0.31 : 0.42;
      S.hand.position.set(MUL.x, c7.ease(S.hand.position.y || hoog, hoog, 8, dt) - 0, MUL.z);
      S.hand.rotation.set(0, -PI / 2, 0);
      S.hand.position.y -= p * 0.03;
      f.pitch -= p * 0.012;
      if (op) {
        r.leven = max(0, r.leven - dt * 0.055);
        if (r.t > 2.5) c7.once(S, "ritme" + r.ronde, r.ronde ? "Verder!" : "Druk op spatie in het ritme", r.ronde ? "Dertig keer" : "Als het rondje de cirkel raakt. Bijna twee keer per seconde.", 2600, "#ffd98a");
        if (r.leven <= 0 && !S.ended) {
          S.cp = 4;
          return L.lose("Je tempo zakt weg. Zuster Ria neemt het van je over. Het ritme is bijna twee keer per seconde.", 2);
        }
        if (r.n >= 30) this.stap(S, r.st + 1);
      } else if (r.st === 3 && r.t > 2.4) {
        S.aed.visible = true;
        this.stap(S, 4);
      } else if (r.st === 4 && r.t > 5.2) {
        r.klaar = 1;
      } else if (r.st === 6 && r.t > 3.2) this.gered(S);
    },
    stap(S, st) {
      const r = S.rea;
      Object.assign(r, { st, t: 0, last: -9, klaar: 0, iv: 0 });
      if (st === 1) H.say("Hij ademt niet.", "Ria: “112 is onderweg! De AED hangt binnen!” (spatie)", 9000, "#ffb08a");
      if (st === 2) (r.n = 0), H.say("Handen midden op de borst", "Duwen op het ritme: SPATIE", 2600, "#ffd98a");
      if (st === 3) H.say("DERTIG!", "Ria beademt twee keer. Karim komt met de AED.", 2400, "#a8e0b0");
      if (st === 4) H.say("AED", "“Analyse. Raak de patiënt niet aan.”", 5000, "#9fe8a8");
      if (st === 5) (r.n = 0), (r.ronde = 1), (r.leven = 0.85), H.say("SCHOK GEGEVEN", "Meteen verder met duwen!", 2200, "#a8e0b0");
      if (st === 6) H.say("Hij hoest.", "Hij ademt! HIJ ADEMT!", 3000, "#a8e0b0");
    },
    tik(S) {
      const r = S.rea;
      if (r.st === 0 && r.t > 1) return this.stap(S, 1);
      if (r.st === 1 && r.t > 1) return this.stap(S, 2);
      if (r.st === 4) {
        if (r.klaar) {
          c7.flash(0.9, 0.95, 1.0, 0.45);
          S.shake = 0.5;
          return this.stap(S, 5);
        }
        r.t = min(r.t, 2.2);
        return H.say("NIET AANRAKEN!", "Wachten tot het apparaat klaar is", 1500, "#ff9a7a");
      }
      if (r.st !== 2 && r.st !== 5) return;
      const iv = r.t - r.last;
      if (iv < 0.16) return;
      r.last = r.t;
      r.duw = 1;
      r.n++;
      if (iv < 3) {
        r.iv = r.iv ? r.iv * 0.6 + iv * 0.4 : iv;
        const e = abs(iv - BPM);
        r.goed = e < 0.12 ? 1 : 0;
        r.leven = min(1, r.leven + (e < 0.075 ? 0.055 : e < 0.12 ? 0.04 : e < 0.2 ? 0.015 : 0));
      }
    },
    gered(S) {
      const f = S.me;
      S.rea = null;
      S.hand.visible = false;
      f.o.eye = 1.05;
      S.cp = 0;
      const d = S.dok;
      c7.opgepakt(S, {
        L, x: 34.4, z: -40.0, t0: 3.6, dicht: 1.75,
        zin: [["“Dokter, u heeft zijn leven gered! Ik wil u…”", 3.0], ["“…Dokter. U heeft pantoffels aan.”", 2.8], ["“De poort stond open, meneer Jansen. U had zó weg gekund.”", 3.4], ["“Ja.”", 1.6, "JIJ", "#fff"], ["“…Kom. Eerst koffie. Voor u de goede, niet die uit de automaat.”", 3.6]],
        extra: (dt, T) => {
          if (T < 3.4) f.kijk(d.x, 1.5, d.z, dt, 2.5);
          this.vandam(dt, S);
          f.o.eye = c7.ease(f.o.eye, 1.5, 1.2, dt);
          S.volk.draw(S.t);
        },
      });
      H.say("DE ECHTE DOKTER VAN DAM", "“Uitstekend werk, collega. …Is dat míjn jas?”", 3400, "#a8d8ff");
    },
    // the real one arrives, by car, and stays to watch
    vandam(dt, S) {
      const d = S.dok;
      const gx = MUL.x + 1.4, gz = MUL.z + 1.9;
      const l = hypot(gx - d.x, gz - d.z);
      const v = l > 0.3 ? 2.0 : 0;
      d.vx = c7.ease(d.vx, ((gx - d.x) / (l || 1)) * v, 4, dt);
      d.vz = c7.ease(d.vz, ((gz - d.z) / (l || 1)) * v, 4, dt);
      d.x += d.vx * dt;
      d.z += d.vz * dt;
      d.vel = hypot(d.vx, d.vz);
      d.ph += (d.vel / 0.72) * PI * dt;
      const w = v ? atan2(-d.vx, -d.vz) : atan2(-(MUL.x - d.x), -(MUL.z - d.z));
      d.yaw += c7.turnTo(d.yaw, w) * min(1, dt * 5);
      d.pose(dt);
      d.place();
    },

    // ------------------------------------------------
    idle(t, S, dt) {
      S.me.rig.position.set(24 + 9 * sin(t * 0.08), 1.6, 1.2);
      S.me.rig.rotation.set(-0.05, PI / 2 + 0.2 * sin(t * 0.1), 0);
      S.cam.rotation.set(0, 0, 0);
      S.klem.visible = false;
      S.sun.intensity = 0;
      S.volk.draw(t);
      c7.wachters(dt, S, t);
      S.lods?.forEach((l) => l.lod(S.me.rig.position));
    },
    update(dt, S, t) {
      const f = S.me;
      const binnen = f.z > -33;
      const aan = S.fase > 0;
      const praat = !!S.praat;
      S.sun.intensity = c7.ease(S.sun.intensity, binnen ? 0 : 2.8, 4, dt);
      if (S.kijk && (praat || S.na)) f.kijk(S.kijk.x, 1.5, S.kijk.z, dt, 4);
      // without your stick you are not so steady
      S.wank += dt * (0.6 + f.v);
      const w = aan && !S.rea ? min(1, f.v) * 0.016 : 0;
      f.update(dt, { freeze: praat || !!S.druk || !!S.rea || !!(S.na && S.kijk), ox: sin(S.wank * 1.7) * w, slow: aan ? 0.95 : 1 });
      if (S.rea) this.rea(dt, S, t);
      if (S.druk) this.meten(dt, S);
      c7.wachters(dt, S, t);
      for (const n in S.deur) S.deur[n].update(dt);
      S.volk.draw(t);
      S.lods?.forEach((l) => l.lod(f.rig.position));
      // the clipboard
      const lees = aan && !S.rea && G.held.block ? 1 : 0;
      S.lees = c7.ease(S.lees, lees, 7, dt);
      S.klem.visible = aan && !S.rea;
      const b = sin(f.bob) * 0.006 * min(1, f.v);
      const q = S.lees;
      S.klem.position.set(c7.lerp(-0.25, -0.02, q), c7.lerp(-0.36, -0.045, q) + b, c7.lerp(-0.52, -0.335, q));
      S.klem.rotation.set(c7.lerp(-0.62, -0.04, q), c7.lerp(0.32, 0, q), 0);
      if (S.ended) return;
      this.gesprek(dt, S);
      // do they believe it?
      if (aan && S.fase < 5 && !praat && !S.druk && !S.na) {
        const K = G.keys || {};
        let g = -0.02;
        let wie = null;
        for (const p of S.wachters) {
          const d = hypot(p.x - f.x, p.z - f.z);
          if (d > 11 || !S.nav.clear(p.x, p.z, f.x, f.z)) continue;
          const zie = abs(c7.turnTo(p.p.yaw, atan2(-(f.x - p.x), -(f.z - p.z)))) < 1.3;
          if (!zie) continue;
          let e = 0;
          if ((K.ShiftLeft || K.ShiftRight) && f.v > 1.7) e += 0.3;
          if (f.crouch > 0.4 && !G.held.block) e += 0.35;
          if (d < 1.9 && f.v < 0.2) e += 0.09;
          if (e > g) (g = e), (wie = p);
        }
        S.verd = c7.clamp(S.verd + g * dt, 0, 1);
        if (g > 0.05) c7.once(S, "verd" + wie.naam, wie.naam, pick(["“Heeft u haast, dokter?”", "“Alles goed, dokter?”"]), 1700, "#ffb08a");
        if (S.verd >= 1) return this.door(S, wie || S.ria);
      }
      if (S.fase === 0 && f.z < 2 && f.z > 0.2) c7.once(S, "schuin", "De personeelskamer is schuin aan de overkant", "", 1900, "#a8c8d8");
      if (S.fase === 4) {
        if (f.z < -34.5) S.mul.on = true;
        if (f.z < -38.5) {
          S.fase = 5;
          Object.assign(S.mul, { pose: "val", lean: PI, y: 0.0, z: MUL.z - 1.24 });
          Object.assign(S.ria, { x: MUL.x + 2.0, z: MUL.z + 1.0 });
          Object.assign(S.ria.p, { x: MUL.x + 2.0, z: MUL.z + 1.0 });
          this.sta(S, S.ria);
          S.ria.doe = (dt2) => {
            S.ria.p.vel = 0;
            S.ria.p.yaw += c7.turnTo(S.ria.p.yaw, atan2(-(MUL.x - S.ria.x), -(MUL.z - S.ria.z))) * min(1, dt2 * 5);
          };
          S.kijk = null;
          H.say("“HELP! DOKTER! HIJ VALT ZOMAAR OM!”", "Meneer Mulder ligt op de grond. De poort staat open. Iedereen kijkt naar jou.", 5200, "#ff9a7a");
          this.doelen(S);
          Object.assign(S.dok, { x: 31.4, z: -64, y: 0, yaw: PI, vx: 0, vz: 0, vel: 0 });
        }
      }
      if (S.fase === 5) {
        if (f.z < -58) {
          f.z = -58;
          c7.once(S, "nee", "Je voeten willen verder.", "Je hoofd niet. Je draait je om.", 3000, "#ffd98a");
          f.yaw += c7.turnTo(f.yaw, atan2(-(MUL.x - f.x), -(MUL.z - f.z))) * min(1, dt * 3);
        }
      }
      if (S.rea) {
        const r = S.rea;
        if (r.st >= 4) (S.dok.root.visible = true), this.vandam(dt, S);
        S.mul.y = r.st === 6 ? 0.02 * max(0, sin(t * 5)) : 0;
      }
    },
    action(S) {
      if (S.rea) return this.tik(S), true;
      const d = S.druk;
      if (d) {
        if (d.t < 0.5) return true;
        if (d.st === 0) d.v = min(75, d.v + 34);
        else if (d.st === 1) {
          if (d.a === null) d.a = d.p;
          else if (d.a - d.p > 12) this.meting(S, d.a, d.p);
        }
        return true;
      }
      return !!S.na;
    },
    film(dt, S, t) {
      S.klem.visible = false;
      S.ria.p.pose(dt);
      S.lods?.forEach((l) => l.lod(S.me.rig.position));
    },
    after(dt, S) {
      S.volk.draw(S.t);
    },
    over(ctx, S, t) {
      if (S.film) return;
      const W = G.W, Ht = G.H;
      if (S.fase > 0 && S.fase < 5) H.bar(ctx, 20, 66, 110, "VERDENKING", S.verd, S.verd > 0.6 ? "#ff6a4a" : S.verd > 0.3 ? "#ffc04a" : "#7ad08a", S.verd > 0.75);
      if (S.fase > 0 && S.fase < 5 && !S.praat && !S.druk) H.hint(ctx, "Rustig lopen · B = klembord");
      const d = S.druk;
      if (d) {
        // the dial
        const x = W / 2 + 190, y = Ht / 2 - 6, r = 74;
        ctx.fillStyle = "#f4f2ea";
        ctx.strokeStyle = "#2a2c30";
        ctx.lineWidth = 7;
        ctx.beginPath();
        ctx.arc(x, y, r, 0, 6.29);
        ctx.fill();
        ctx.stroke();
        const an = (p) => PI * 0.75 + (p / 220) * PI * 1.5;
        if (d.st === 0) {
          ctx.strokeStyle = "rgba(60,170,80,0.8)";
          ctx.lineWidth = 9;
          ctx.beginPath();
          ctx.arc(x, y, r - 12, an(160), an(186));
          ctx.stroke();
        }
        for (let p = 0; p <= 220; p += 20) {
          const a = an(p);
          ctx.strokeStyle = "#30343a";
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(x + cos(a) * (r - 8), y + sin(a) * (r - 8));
          ctx.lineTo(x + cos(a) * (r - 17), y + sin(a) * (r - 17));
          ctx.stroke();
          if (p % 40 === 0) H.text(ctx, String(p), x + cos(a) * (r - 27), y + sin(a) * (r - 27) + 4, 10, "#30343a", "center", 700);
        }
        const a = an(d.p + d.klop * 3);
        ctx.strokeStyle = "#c02a1a";
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(x - cos(a) * 12, y - sin(a) * 12);
        ctx.lineTo(x + cos(a) * (r - 14), y + sin(a) * (r - 14));
        ctx.stroke();
        if (d.klop > 0) {
          ctx.globalAlpha = d.klop;
          H.text(ctx, "KLOP", x, y + r + 24, 17, "#ff8a7a", "center", 800);
          ctx.globalAlpha = 1;
        }
        if (d.a !== null && d.st === 1) H.text(ctx, `boven: ${Math.round(d.a)}`, x, y + 40, 11, "#30343a", "center", 700);
        H.hint(ctx, d.st === 0 ? "SPATIE = pompen, tot in het groen" : d.st === 1 ? (d.a === null ? "SPATIE bij de eerste klop" : "SPATIE als het kloppen stopt") : "");
      }
      const r = S.rea;
      if (r) {
        if (r.st === 2 || r.st === 5) {
          const x = W / 2, y = Ht - 118;
          const k = r.last < 0 ? (r.t % BPM) / BPM : min(1.25, (r.t - r.last) / BPM);
          ctx.lineWidth = 5;
          ctx.strokeStyle = r.goed ? "#8fe0a0" : "#ffe2a0";
          ctx.beginPath();
          ctx.arc(x, y, 24, 0, 6.29);
          ctx.stroke();
          ctx.strokeStyle = "rgba(255,255,255,0.75)";
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.arc(x, y, 24 + max(0, 1 - k) * 46, 0, 6.29);
          ctx.stroke();
          H.text(ctx, String(max(0, 30 - r.n)), x, y + 8, 22, "#fff", "center", 800);
          const s = !r.iv ? "" : r.iv < BPM - 0.12 ? "IETS RUSTIGER" : r.iv > BPM + 0.12 ? "SNELLER" : "GOED TEMPO";
          H.text(ctx, s, x, y + 46, 12, s === "GOED TEMPO" ? "#8fe0a0" : "#ffc08a", "center", 800);
          H.bar(ctx, W / 2 - 80, 60, 160, "BLOED NAAR HET HART", r.leven, r.leven > 0.4 ? "#ff7a6a" : "#ffb04a", r.leven < 0.3);
        } else if (r.st === 0 || r.st === 1) H.hint(ctx, "SPATIE = verder");
        else if (r.st === 4) H.hint(ctx, r.klaar ? "SPATIE = SCHOK GEVEN" : "Niet aanraken…");
      }
    },
    status: () => "",
  }));
})();
