// Chapter 10, level 1 (81 years): the night nurse and the code of the front door.
(() => {
  const c7 = G.c7;
  const H = c7.hud;
  const R = Math.random;
  const { sin, cos, PI, abs, min, max, hypot, atan2 } = Math;
  const TOETS = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "C", "0", "OK"];
  // where the four numbers are
  const BRIEF = [
    { x: 22.0, z: -2.0, naam: "KOFFIEAPPARAAT", sub: "Personeelskamer", txt: (c) => [`Op het koffieapparaat hangt een geel briefje: “1e cijfer = ${c}”`, "Zelfs het personeel onthoudt hem niet."], wijs: "personeelskamer" },
    { x: 15.2, z: 3.45, naam: "BINGOMOLEN", sub: "Dagzaal", txt: (c) => [`Er ligt nog één bal in de bingomolen: nummer ${c}`, "“2e cijfer” staat er met stift op."], wijs: "dagzaal" },
    { x: 33.4, z: -3.7, naam: "COMPUTER", sub: "Zusterpost", txt: (c) => [`Plakbriefje op het scherm: “3e: ${c} (NIET VERGETEN RIA!!)”`, "Wegwezen, voor ze terugkomt."], wijs: "zusterpost" },
    { x: 35.45, z: -8.75, naam: "FOTOLIJSTJE", sub: "Kantoor van de directeur", txt: (c) => [`Achter op de foto staat: “4e cijfer: ${c}”`, "Voorop: een kind achter op een motor, bij papa. Gek. Die motor ken je."], wijs: "directiekantoor", r: 1.9 },
  ];

  const L = (G.c10level1 = c7.sluipLevel({
    title: "Level 1: De nachtzuster (81 jaar)",
    intro: `Je familie vond het thuis niet veilig meer. Nu woon je weer in <b>Huize Avondrood</b>. Er is een nieuwe, strenge directeur en de voordeur zit op slot met een <b>code van vier cijfers</b>. Jij en Henk willen maar één ding: <b>naar huis</b>.<br>
      Vannacht zoek je de cijfers. Eén ligt bij de koffie, één in de dagzaal, één bij de zusters en één bij de directeur.<br>
      <b>Pijltjes</b> = lopen en draaien · <b>B of C</b> = bukken (stil en klein) · <b>shift</b> = haast (maar dan hoor je jou, en je raakt buiten adem) · <b>spatie</b> = doen en verstoppen.`,
    next: "c10level2",
    needs: { tex: [...c7.HUISTEX, "grass", "asphalt", "dirt", "bark"], packs: [...c7.HUISPAK, "z_mens_zuster", "b_mens_broeder", "b_mens_bewaker", "z_henk", "flora", "cars", "z_stad"], sky: "z_nacht" },
    far: 420,

    build(S) {
      const T = c7.T;
      c7.light(S, { sky: "z_nacht", density: 0.006, sunI: 0.35, envI: 1.1, expo: 1.75, disc: 0, shadow: false, glow: [0.004, 0.006, 0.01] });
      S.sat = 0.95;
      c7.avondrood(S, { nacht: true, licht: 1.7, bounds: [-1, -70, 62, 12], cols: [18, -60, 27, -54, 1.2, 41, -60, 52, -54, 1.2, 44, -44, 50, -38, 1.2, 28, -34.4, 28.8, -33.8, 3] });
      c7.terrein(S, {});
      c7.deuren(S, ["d12", "d14", "d16", "d11", "zaal1", "zaal2", "gang", "dienst", "personeel", "linnen", "post", "kantoor", "behandel", "hal", "keuken", "was", "berging"], ["d13", "d15", "d17", "bad", "wacht", "laad", "tuin", "laaduit", "uit"]);
      S.nav.boxes.push({ x0: 28.6, x1: 34.0, z0: -36.3, z1: -36.2, h: 0.1, on: false });
      S.nav.fill();

      S.acts = [
        { x: 2.65, z: 6.6, r: 2.2, voor: 1, label: "PAK JE BRIL", on: () => S.fase === 0, do: () => this.bril(S) },
        { x: 7.9, z: 5.2, r: 2.4, voor: 0.6, label: "MAAK HENK WAKKER", on: () => S.fase === 1, do: () => this.henk(S) },
        ...BRIEF.map((b, i) => ({ x: b.x, z: b.z, r: b.r || 1.7, diep: 1.6, voor: 0.7, label: "BEKIJK HET " + b.naam, on: () => S.fase === 2 && !S.gev[i], do: () => this.cijfer(S, i) })),
        { x: 32.8, z: -32.9, r: 1.5, diep: 1, label: "TOETS DE CODE IN", on: () => S.fase === 3 && !S.pad, do: () => ((S.pad = { in: "", k: 4 }), 0) },
      ];
      const K = c7.KASTEN;
      c7.schuilplekken(S, [K.k12, K.k14, K.k16, K.k11, K.linnen, K.gord1, K.gord2, K.tafel, K.lok, K.berg, K.postk, K.bureau, K.behand, K.was, K.hal]);

      S.me = new c7.Opa(S, { x: 2.3, z: 4.4, yaw: 2.6, waas: 0.75, speed: 2.05, eye: 1.52, tired: 0.12 });
      S.hk = new c7.Friend(S, "henk", { x: 7.0, z: 4.6, dist: 1.5, max: 2.4 });
      // staff
      S.ria = new c7.Wacht(S, "mens_zuster", [[34.6, -2.6, 7, PI * 0.6], [31.6, 1.2, 0.5], [24, 1.2, 1.5], [17, 1.2, 0.5], [4.4, 1.2, 2.5, 0.6], [10.6, 1.4, 0.4], [11.6, 3.6, 1.5], [15.2, 7.4, 3, PI], [19.4, 3.8, 1], [19.6, 1.3, 0.4], [30.8, 1.2, 0.3], [31.6, -6.5, 1.5, 0]], { naam: "ZUSTER RIA", lamp: 34, v: 0.92, zicht: 8.5 });
      S.karim = new c7.Wacht(S, "mens_broeder", [[31.4, -8, 0.5], [31.4, -15.5, 1.5, -PI / 2], [31.4, -21.6, 2.5, PI], [31.2, -11, 0.4], [26, -10.9, 0.5], [16, -10.9, 1.5, PI], [7, -10.9, 2.5, PI / 2], [24.5, -11, 0.3], [24.5, -13.6, 5, 0], [29, -10.9, 0.3]], { naam: "BROEDER KARIM", lamp: 26, v: 0.98, zicht: 8 });
      S.slaap = new c7.Wacht(S, "mens_bewaker", [[38.45, -28.2, 1e9, PI / 2]], { naam: "BEWAKER JOOP", oor: 2.0, zicht: 6, blind: true });
      S.slaap.p.sit = true;
      S.betrapt = (w) => c7.vang(S, w, L);
      // light depends on where you are
      S.licht = (f) => c7.clamp(0.5 + S.amb(f.x, f.z) * 1.1, 0.5, 1.1);

      // the car of the director
      S.auto = S.put("cars", "auto2", 31.35, 0, -90, PI);
      S.kop = [-0.6, 0.6].map((x) => {
        const l = new T.SpotLight(0xfff2d8, 0, 40, 0.42, 0.7, 1.2);
        l.position.set(x, 0.75, 2.1);
        l.target.position.set(x * 0.8, 0.1, 14);
        const g = new T.Group();
        g.add(l, l.target);
        S.scene.add(g);
        const b = new T.Mesh(S.track(new T.SphereGeometry(0.09, 12, 8)), S.track(new T.MeshBasicMaterial({ color: new T.Color(9, 8, 6) })));
        b.position.set(x, 0.7, 2.12);
        g.add(b);
        return { g, l };
      });
      c7.roomEnv(S, 14, 1.4, 1.2, 0.8);
      this.reset(S);
    },

    reset(S) {
      const first = !S.gev;
      S.code ||= Array.from({ length: 4 }, () => 1 + ((R() * 9) | 0)).join("");
      S.gev ||= [0, 0, 0, 0];
      c7.sluipReset(S);
      const f = S.me;
      S.fase = S.cp || 0;
      S.bril = S.fase > 0;
      Object.assign(S, { pad: null, tijd: 0, snurk: 0, said: S.said && S.cp ? S.said : {}, auto_: 0, mis: 0 });
      if (S.fase === 4) S.fase = 3;
      f.put(2.3, 4.4, S.fase ? 0 : 2.6);
      f.hp = 100;
      S.waas = S.bril ? 0 : 0.75;
      for (const n of ["uit"]) S.deur[n].set(0);
      const vr = S.fase >= 3 ? 4 : first ? 0 : 5 + ((R() * 4) | 0);
      S.ria.reset(vr);
      S.karim.reset(first ? 4 : 4 + ((R() * 3) | 0));
      S.slaap.reset();
      S.slaap.p.yaw = PI / 2;
      S.hk.x = S.fase >= 3 ? 29.6 : 7.0;
      S.hk.z = S.fase >= 3 ? -26.0 : 4.6;
      S.hk.y = 0;
      S.hk.yaw = 0;
      S.hk.pose(0, 1);
      S.hk.place();
      S.auto.visible = false;
      S.kop.forEach((q) => ((q.g.visible = false), (q.l.intensity = 0)));
      this.doelen(S);
    },
    begin(S) {
      if (S.fase === 0) H.say("02:14 uur", "Alles is wazig. Je bril ligt op het nachtkastje.", 4200, "#a8c8d8");
      else H.say("Terug in bed", "Maar wat je weet, dat weet je. Opnieuw!", 3000, "#a8c8d8");
    },
    doelen(S) {
      S.wijs = null;
      if (S.fase === 0) (S.doel = "Zoek je bril"), (S.wijs = { x: 2.65, y: 0.75, z: 6.6, txt: "bril", tot: 0.6 });
      else if (S.fase === 1) (S.doel = "Haal Henk, kamer 14"), (S.wijs = { x: 7.4, z: 4.8, txt: "Henk" });
      else if (S.fase === 2) S.doel = `Zoek de cijfers (${S.gev.filter(Boolean).length} van 4)`;
      else (S.doel = "Naar de voordeur"), (S.wijs = { x: 32.5, y: 1.4, z: -32.7, txt: "voordeur", tot: 1.6 });
    },
    bril(S) {
      S.bril = true;
      S.fase = 1;
      S.cp = 1;
      H.say("Aha. De wereld.", "Henk slaapt hiernaast, in kamer 14. Pas op voor zuster Ria!", 3400, "#a8e0b0");
      this.doelen(S);
    },
    henk(S) {
      S.fase = 2;
      S.cp = 2;
      S.hk.juichT = 2;
      H.say("HENK", "“De code! Koffiekamer, dagzaal, zusterpost en directie. Ik ben te luidruchtig, ga jij maar.”", 5200, "#a8d8ff");
      this.doelen(S);
    },
    cijfer(S, i) {
      S.gev[i] = 1;
      const [a, b] = BRIEF[i].txt(S.code[i]);
      H.say(a, b, 4200, "#ffe2a0");
      if (S.gev.every(Boolean)) {
        S.fase = 3;
        S.cp = 3;
        setTimeout(() => S.fase === 3 && !S.ended && H.say("Vier cijfers!", "Henk sluipt vast naar de hal. De bewaker daar slaapt… niet rennen!", 3800, "#a8e0b0"), 3600);
      }
      this.doelen(S);
    },

    // ------------------------------------------------ the keypad
    action(S) {
      if (!S.pad) return false;
      this.druk(S, TOETS[S.pad.k]);
      return true;
    },
    key(S, code) {
      const p = S.pad;
      if (!p) return;
      const d = /^(Digit|Numpad)([0-9])$/.exec(code);
      if (d) return this.druk(S, d[2]), true;
      if (code === "Enter" || code === "NumpadEnter") return this.druk(S, "OK"), true;
      if (code === "Backspace") return this.druk(S, "C"), true;
      if (code === "Escape") return (S.pad = null), true;
      const m = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -3, ArrowDown: 3 }[code];
      if (m) return (p.k = (p.k + m + 12) % 12), true;
    },
    druk(S, t) {
      const p = S.pad;
      if (!p) return;
      p.fl = 1;
      if (t === "C") return void (p.in = "");
      if (t !== "OK" && p.in.length < 4) p.in += t;
      if (p.in.length === 4) {
        if (p.in === S.code) {
          S.pad = null;
          S.fase = 4;
          S.deur.uit.go(1);
          S.doel = "Naar buiten, naar het hek!";
          S.wijs = { x: 31.35, z: -64, txt: "hek" };
          H.say("KLIK.", "De deur is open! Henk: “Kom, kom, kom!”", 2600, "#a8e0b0");
        } else {
          p.in = "";
          p.rood = 1;
          S.mis++;
          H.say("PIEP! Foute code.", "Kijk linksboven, daar staan je cijfers.", 2200, "#ff9a7a");
          c7.lawaai(S, S.me.x, S.me.z, S.mis > 1 ? 13 : 5);
        }
      }
    },

    // ------------------------------------------------ the end
    einde(S) {
      S.fase = 5;
      S.auto.visible = true;
      S.kop.forEach((q) => (q.g.visible = true));
      S.auto_ = 0;
      const f = S.me;
      c7.opgepakt(S, {
        L, x: 32.8, z: -56.0, t0: 5.2,
        zin: [["“Goedenavond, heren.”", 2.4], ["“Twee pyjama’s op een parkeerplaats, om kwart voor drie ’s nachts.”", 3.4], ["“Kom. Je vat nog kou. Terug naar je kamer.”", 3.0], ["“We waren er bijna…”", 2.0, "HENK", "#a8d8ff"]],
        extra: (dt, t) => {
          // first the car comes in, then she steps out
          const k = c7.smooth(0, 4.2, t);
          const z = c7.lerp(-96, -57.6, 1 - (1 - k) ** 2);
          this.rijdt(S, 31.35 - 0.6 * k, z);
          S.dir.root.visible = t > 4.6;
          if (t < 4.6) {
            S.dir.x = 32.8;
            S.dir.z = -56.0;
            f.kijk(31, 1.0, z, dt, 4);
          }
          S.hk.follow(dt, { x: f.x - 1.1, z: f.z + 0.4 }, { dist: 0.3 });
        },
      });
      H.say("Koplampen!", "", 2200, "#fff0c0");
    },
    rijdt(S, x, z) {
      S.auto.position.set(x, 0, z);
      S.kop.forEach((q) => {
        q.g.position.set(x, 0, z);
        q.l.intensity = 90;
      });
    },

    idle(t, S, dt) {
      const x = 27 - 20 * (0.5 - 0.5 * cos(t * 0.05));
      S.me.rig.position.set(x, 1.6, 1.25);
      S.me.rig.rotation.set(0, PI / 2 + 0.12 * sin(t * 0.13), 0);
      S.cam.rotation.set(-0.05, 0, 0);
      for (const w of [S.ria, S.karim]) (w.a = 0), w.update(dt, t);
      S.lods?.forEach((l) => l.lod(S.me.rig.position));
    },
    update(dt, S, t) {
      const f = S.me;
      S.tijd += dt;
      f.update(dt, { freeze: !!S.pad });
      if (S.pad) {
        f.kijk(32.8, 1.35, -33.0, dt, 5);
        S.pad.fl = max(0, (S.pad.fl || 0) - dt * 5);
        S.pad.rood = max(0, (S.pad.rood || 0) - dt * 1.4);
      }
      c7.wachters(dt, S, t);
      if (S.slaap.st === "loop") {
        S.slaap.p.sit = true;
        S.slaap.p.yaw = PI / 2;
      } else {
        S.slaap.p.sit = false;
        S.slaap.blind = false;
      }
      if (S.slaap.st === "loop" && S.slaap.blind === false) S.slaap.blind = true;
      // Henk
      const h = S.hk;
      if (S.fase >= 4) h.follow(dt, f);
      else {
        h.vel = 0;
        h.yaw += c7.turnTo(h.yaw, atan2(-(f.x - h.x), -(f.z - h.z))) * min(1, dt * 3);
        h.pose(dt);
        h.place();
      }
      if (S.fase === 2 && f.z < 2.3) c7.once(S, "rond", "Zoek de cijfers", "Volg de bordjes. Zie je een zaklamp? Verstop je of buk achter iets.", 4200);
      if (S.fase === 3 && f.z < -24.5) c7.once(S, "joop", "Bewaker Joop slaapt.", "Buk met B of C en loop zachtjes.", 3000, "#a8c8d8");
      if (S.fase === 2) {
        // point at the nearest number that is left, but only roughly
        let b = null;
        let bd = 1e9;
        BRIEF.forEach((q, i) => {
          const d = hypot(q.x - f.x, q.z - f.z);
          if (!S.gev[i] && d < bd) (bd = d), (b = q);
        });
        S.wijs = b && { x: b.x, y: 1.5, z: b.z, txt: b.sub, tot: 2.2 };
      }
      S.deur.uit.update(dt);
      if (S.fase === 4 && f.z < -47) this.einde(S);
      S.lods?.forEach((l) => l.lod(f.rig.position));
    },
    film(dt, S, t) {
      S.deur.uit.update(dt);
      c7.wachters(dt, S, t);
    },
    over(ctx, S) {
      if (S.fase >= 2 && S.fase < 5) {
        H.panel(ctx, 12, 52, 126, 34, 0.5);
        H.text(ctx, "CODE", 20, 73, 10, "#c9c5bd", "left", 700);
        for (let i = 0; i < 4; i++) H.text(ctx, S.gev[i] ? S.code[i] : "·", 64 + i * 19, 76, 19, S.gev[i] ? "#ffe2a0" : "#8a8a84", "center", 800);
      }
      // Joop snores
      if (S.slaap.st === "loop" && hypot(S.me.x - S.slaap.x, S.me.z - S.slaap.z) < 12 && !S.pad) {
        const q = c7.opBeeld(S, S.slaap.x, 1.75, S.slaap.z, {});
        if (q.f) H.text(ctx, "z" + "z".repeat(((S.tijd * 1.2) | 0) % 3), q.x, q.y - 6 * ((S.tijd * 1.2) % 1), 16, "#bcd0e0");
      }
      const p = S.pad;
      if (!p) return;
      const w = 176;
      const x = G.W / 2 - w / 2;
      const y = G.H / 2 - 118;
      H.panel(ctx, x, y, w, 236, 0.86);
      ctx.fillStyle = p.rood > 0 ? "#4a1410" : "#0f2416";
      ctx.fillRect(x + 14, y + 14, w - 28, 34);
      H.text(ctx, (p.in + "····").slice(0, 4).split("").join("  "), G.W / 2, y + 38, 20, p.rood > 0 ? "#ff8a6a" : "#8aff9a");
      TOETS.forEach((s, i) => {
        const a = x + 14 + (i % 3) * 51;
        const b = y + 58 + ((i / 3) | 0) * 42;
        ctx.fillStyle = i === p.k ? (p.fl > 0 ? "#fff0b0" : "#c9a04a") : "#3a3e44";
        ctx.beginPath();
        ctx.roundRect(a, b, 46, 36, 5);
        ctx.fill();
        H.text(ctx, s, a + 23, b + 24, 16, "#fff");
      });
      H.hint(ctx, "Pijltjes + spatie, of typ de cijfers.   Esc = weg");
    },
    status: (S) => (S.fase === 2 ? `Cijfers: ${S.gev.filter(Boolean).length} van 4` : ""),
  }));
})();
