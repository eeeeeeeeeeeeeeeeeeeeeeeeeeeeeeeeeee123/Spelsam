// Chapter 10, level 8 (88 years): a night in the snow, in your pyjamas, to bring her a rose.
(() => {
  const c7 = G.c7;
  const H = c7.hud;
  const R = Math.random;
  const { sin, cos, PI, abs, min, max, hypot, atan2 } = Math;
  const sm = c7.smooth;
  const LX = -4.5; // the lane to the church
  const IJS = { x0: -46, x1: 40, z0: -162, z1: -138, y: -0.3 };
  const HOF = { x0: -25, x1: 19, z0: -207, z1: -177 };
  const GRAF = { x: 9, z: -196 };
  const WAK = [[-9.5, -147, 2.6], [2.8, -151, 2.4], [-7.4, -156.5, 2.2], [9, -145, 2.6], [-17, -152, 3]]; // thin ice
  const KORF = { x: -13.2, z: -133.4 };
  const PAARD = { x: 6.6, z: -116.6 };
  const AUTO = { x: 9.5, z: -80.4 };

  const L = (G.c10level8 = c7.sluipLevel({
    title: "Level 8: Door de sneeuw (88 jaar)",
    intro: `Na het uitje kwamen er <b>elektrische sloten</b> op alle deuren. Maar vannacht sneeuwt het zo hard dat de stroom is uitgevallen. Geen stroom, geen slot.<br>
      Het sneeuwde ook op de avond dat jij en Marie trouwden. Vannacht precies <b>62 jaar geleden</b>. Ze ligt achter de kerk, aan de overkant van het ijs. Breng haar een <b>roos</b>.<br>
      Je hebt alleen je pyjama aan. Hou je <b>warmte</b> in de gaten: zoek warme plekken, en schuil achter een muur als de wind opsteekt.<br>
      In verse sneeuw laat je een <b>spoor</b> achter. Op de geveegde weg niet.`,
    next: "c10level9",
    needs: { tex: [...c7.HUISTEX, "snow", "ice", "asphalt", "gravel", "bark", "rock", "grass"], packs: [...c7.HUISPAK, "b_winter", "b_mens_bewaker", "b_mens_broeder", "b_mens_agent", "flora", "cars", "z_stad", "r_holland"], sky: "z_nacht" },
    far: 520,

    build(S) {
      const T = c7.T;
      c7.light(S, { sky: "z_nacht", horizon: true, haze: 2.2, density: 0.0105, sunI: 0.75, envI: 1.5, expo: 1.75, disc: 0, shadowSize: 30, rot: 1.0, glow: [0.012, 0.018, 0.03], ground: [0.10, 0.13, 0.19] });
      const cols = [];
      const muur = (x0, z0, x1, z1, h = 1.2) => cols.push(x0, z0, x1, z1, h);
      const RIJ = [["rij1", -26.4, 0], ["rij3", 17.4, 0], ["rij2", 56, 0], ["rij1", -65, 0]];
      for (const [, x] of RIJ) muur(x - 19, -104, x + 19.2, -87.4, 9);
      // the stable at the farm, open side to the lane
      const sx = 6.9, sz = -118;
      muur(sx + 1.6, sz - 2.6, sx + 1.9, sz + 2.6, 3), muur(sx - 1.6, sz - 2.6, sx + 1.8, sz - 2.4, 3), muur(sx - 1.6, sz + 2.4, sx + 1.8, sz + 2.6, 3);
      muur(sx - 1.8, sz + 0.3, sx + 1.7, sz + 2.6, 1.4);
      muur(sx + 0.9, sz - 2.4, sx + 1.7, sz - 0.4, 0.8);
      muur(sx + 7, sz - 9, sx + 21, sz + 9, 5);
      // the stall beside the ice, the wall of the churchyard, the church
      muur(-18.6, -133.4, -15.3, -131.2, 2.5);
      muur(HOF.x0, HOF.z1 - 0.2, LX - 1.5, HOF.z1 + 0.2, 0.95), muur(LX + 1.5, HOF.z1 - 0.2, HOF.x1, HOF.z1 + 0.2, 0.95), muur(HOF.x0 - 0.2, HOF.z0, HOF.x0 + 0.2, HOF.z1, 0.95), muur(HOF.x1 - 0.2, HOF.z0, HOF.x1 + 0.2, HOF.z1, 0.95);
      muur(-12, -249, 4, -210, 9), muur(HOF.x0, HOF.z0 - 0.2, -12, HOF.z0 + 0.2, 1), muur(4, HOF.z0 - 0.2, HOF.x1, HOF.z0 + 0.2, 1);
      const gr = [];
      const rnd = c7.rng(62);
      for (const z of [-184, -190, -196, -202]) for (let x = HOF.x0 + 3; x < HOF.x1 - 1; x += 3) if (abs(x - LX) > 2 && hypot(x - GRAF.x, z - GRAF.z) > 1.6 && rnd() > 0.22) gr.push([x + rnd() * 0.5, z + rnd() * 0.4, 1 + Math.floor(rnd() * 3)]);
      for (const [x, z] of gr) muur(x - 0.4, z - 0.2, x + 0.4, z + 0.2, 0.9);
      muur(GRAF.x - 0.5, GRAF.z - 0.2, GRAF.x + 0.5, GRAF.z + 0.2, 0.9);
      const HOOP = [[27.6, -72.2, 0.2], [20, -72.6, 0], [2, -80.2, 0.1], [-12, -72.4, 0], [-0.9, -106, 1.4], [-8.2, -124, 1.5], [36, -71.8, 0], [-9.6, -136, 0.3], [0.6, -166, 0.2]];
      for (const [x, z] of HOOP) muur(x - 1.1, z - 0.6, x + 1.1, z + 0.6, 0.8);
      const AU = [["auto1", 19, -57, 0], ["auto3", 22.5, -57.2, PI], ["auto2", 43, -57, 0], ["auto1", 50, -57, PI], ["auto3", AUTO.x, AUTO.z, PI / 2], ["auto1", -17, -80.4, -PI / 2]];
      for (const [, x, z, r] of AU) abs(sin(r)) > 0.5 ? muur(x - 2.05, z - 0.95, x + 2.05, z + 0.95, 1.3) : muur(x - 0.95, z - 2.05, x + 0.95, z + 2.05, 1.3);
      muur(24.4, -48.5, 25.6, -47.5, 1.5);
      const HX = c7.HEK;
      muur(HX.x0, HX.z0 - 0.15, HX.poort - 2.4, HX.z0 + 0.15, 2.1), muur(HX.poort + 2.4, HX.z0 - 0.15, HX.x1, HX.z0 + 0.15, 2.1);
      c7.avondrood(S, { nacht: true, licht: 0.03, maan: 0.07, bounds: [-47, -210, 63, -22], cols });
      const ijs = (x, z) => sm(IJS.x0, IJS.x0 + 3, x) * sm(IJS.x1, IJS.x1 - 3, x) * sm(IJS.z0 - 1.5, IJS.z0 + 0.5, z + 0.8 * sin(x * 0.4)) * sm(IJS.z1 + 1.5, IJS.z1 - 0.5, z + 0.8 * sin(x * 0.31));
      const hoog = (S.hoog = (x, z) => IJS.y * ijs(x, z));
      S.ijs = ijs;
      const bm = [[6, -40, 1], [58, -44, 1], [2, -60, 1.1], [GRAF.x + 3.4, GRAF.z - 2.6, 1.2], [-21, -180, 1.1], [-19, -204, 1], [16, -181, 0.9]];
      for (let i = 0; i < 120; i++) {
        const x = -110 + rnd() * 230, z = -330 + rnd() * 222;
        if (abs(x - LX) < 11 && z > -210) continue;
        if (x > IJS.x0 - 3 && x < IJS.x1 + 3 && z > IJS.z0 - 4 && z < IJS.z1 + 4) continue;
        if ((x > HOF.x0 - 3 && x < HOF.x1 + 3 && z > -256 && z < HOF.z1 + 3) || (x > 0 && x < 34 && z > -132)) continue;
        bm.push([x, z, 0.8 + rnd() * 0.6]);
      }
      c7.terrein(S, { sneeuw: true, h: hoog, ijs, veld: { x0: -60, z0: -260, x1: 100, z1: 20 }, rijen: RIJ, autos: AU, bomen: bm, wegen: [[LX, -78, LX, -128, 1.5]], paden: [[LX, -128, LX, -139, 1.1], [LX, -161, LX, -209, 1.0], [LX, -193.4, GRAF.x, -193.4, 0.8], [31.35, -33, 31.35, -36, 2]] });
      const put = S.put;
      put("b_winter", "stal", sx, 0, sz, -PI / 2);
      S.pd = put("b_winter", "paard", PAARD.x + 0.25, 0, PAARD.z, PI / 2);
      S.dek = put("b_winter", "paardendek", PAARD.x + 0.25, 0, PAARD.z, PI / 2);
      if (c7.pack("z_stad")) put("z_stad", "kerk", LX, 0, -226);
      put("z_stad", "rij3", sx + 14, 0, sz, -PI / 2, 0.62);
      put("b_winter", "zopie", -17, 0, -132.2);
      put("b_winter", "vuurkorf", KORF.x, 0, KORF.z);
      put("b_winter", "sneeuwpop", 25, 0, -48, 0.5);
      S.kleren = put("b_winter", "popkleren", 25, 0, -48, 0.5);
      put("b_winter", "graf_marie", GRAF.x, 0, GRAF.z);
      const per = { graf1: [], graf2: [], graf3: [], kerkmuur: [], sneeuwhoop: [] };
      for (const [x, z, n] of gr) per["graf" + n].push(c7.mtx(x, 0, z, (rnd() - 0.5) * 0.12, 0.92 + rnd() * 0.2));
      for (let x = HOF.x0 + 1.25; x < HOF.x1; x += 2.5) if (abs(x - LX) > 1.9) per.kerkmuur.push(c7.mtx(x, 0, HOF.z1, 0, 1));
      for (let z = HOF.z0 + 1.25; z < HOF.z1; z += 2.5) per.kerkmuur.push(c7.mtx(HOF.x0, 0, z, PI / 2, 1), c7.mtx(HOF.x1, 0, z, PI / 2, 1));
      for (const [x, z, r] of HOOP) per.sneeuwhoop.push(c7.mtx(x, 0, z, r, 1));
      for (let x = -34; x < 32; x += 9) per.sneeuwhoop.push(c7.mtx(x, hoog(x, IJS.z1 + 1) - 0.25, IJS.z1 + 1.6, x, 0.8), c7.mtx(x + 4, hoog(x, IJS.z0 - 1) - 0.25, IJS.z0 - 1.6, x, 0.8));
      for (const n in per) S.scene.add(c7.instances(c7.model("b_winter", n), per[n], { cast: true }));
      for (const s of [-1, 1]) put("b_winter", "kerkzuil", LX + s * 1.45, 0, HOF.z1);
      for (const [x, z] of [[LX + 2.2, -139.6], [LX - 3.4, -160.4]]) put("b_winter", "bordijs", x, hoog(x, z), z, z < -150 ? PI : 0);
      // thin ice: darker, with cracks
      const cv = document.createElement("canvas");
      cv.width = cv.height = 256;
      const g = cv.getContext("2d");
      const gd = g.createRadialGradient(128, 128, 10, 128, 128, 124);
      gd.addColorStop(0, "rgba(4,12,22,0.92)");
      gd.addColorStop(0.7, "rgba(8,20,34,0.7)");
      gd.addColorStop(1, "rgba(10,24,40,0)");
      g.fillStyle = gd;
      g.fillRect(0, 0, 256, 256);
      g.strokeStyle = "rgba(220,235,250,0.8)";
      for (let i = 0; i < 11; i++) {
        let a = i * 0.571 + 0.2, x = 128, y = 128;
        g.lineWidth = 1.6;
        g.beginPath();
        g.moveTo(x, y);
        for (let k = 0; k < 6; k++) (a += (rnd() - 0.5) * 0.9), (x += cos(a) * 18), (y += sin(a) * 18), g.lineTo(x, y);
        g.stroke();
      }
      const wt = S.track(new T.CanvasTexture(cv));
      wt.colorSpace = T.SRGBColorSpace;
      const wm = new T.MeshStandardMaterial({ map: wt, transparent: true, roughness: 0.12, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 });
      for (const [x, z, r] of WAK) {
        const m = new T.Mesh(S.track(new T.PlaneGeometry(r * 2.3, r * 2.3)), wm);
        m.rotation.set(-PI / 2, 0, x);
        m.position.set(x, IJS.y + 0.012, z);
        S.scene.add(m);
      }
      // warm light: the stable, the fire, a lantern at the grave, the police car later
      const lamp = (x, y, z, c, i, d) => {
        const l = new T.PointLight(c, i, d, 1.7);
        l.position.set(x, y, z);
        S.scene.add(l);
        return l;
      };
      lamp(sx - 0.2, 2.2, sz - 0.9, 0xffb060, 14, 11);
      S.vuur = lamp(KORF.x, 1.0, KORF.z, 0xff8a38, 22, 14);
      lamp(GRAF.x - 1.6, 2.4, GRAF.z + 1.4, 0xffc890, 9, 12);
      put("z_stad", "lantaarn", GRAF.x - 1.9, 0, GRAF.z - 0.9, 0, 0.62);
      S.blauw = lamp(0, 2, 0, 0x3a6aff, 0, 26);
      // the clock of the church: you can see it from far away
      const kc = document.createElement("canvas");
      kc.width = kc.height = 128;
      const kg = kc.getContext("2d");
      kg.fillStyle = "#fff0c8";
      kg.fillRect(0, 0, 128, 128);
      kg.strokeStyle = "#2a2018";
      kg.translate(64, 64);
      const lijn = (a, r0, r1, w) => ((kg.lineWidth = w), kg.beginPath(), kg.moveTo(sin(a) * r0, -cos(a) * r0), kg.lineTo(sin(a) * r1, -cos(a) * r1), kg.stroke());
      for (let i = 0; i < 12; i++) lijn((i * PI) / 6, 48, 58, i % 3 ? 4 : 8);
      lijn(((3 + 20 / 60) * PI) / 6, -6, 32, 9), lijn((20 * PI) / 30, -8, 50, 6);
      const kt = S.track(new T.CanvasTexture(kc));
      kt.colorSpace = T.SRGBColorSpace;
      const kl = new T.Mesh(S.track(new T.CircleGeometry(1.7, 32)), new T.MeshBasicMaterial({ map: kt, color: new T.Color(1.5, 1.25, 0.85), fog: false }));
      const kb = new T.Box3().setFromObject(c7.model("z_stad", "kerk"));
      kl.position.set(LX, 24, -226 + kb.max.z + 0.05);
      S.scene.add((S.klok = kl));

      S.roos = put("b_winter", "roos", 28.4, 1.05, -26.4);
      S.roos.rotation.z = 0.1;
      S.agent = new c7.Person(S, "mens_agent", { state: "mens" });
      S.auto = put("b_winter", "politie", 0, 0, 0);
      const T2 = (S.koplamp = new T.SpotLight(0xfff2d8, 0, 34, 0.36, 0.7, 1.1));
      S.scene.add(T2, T2.target);
      S.vlam = new c7.Particles(S, { max: 90, img: c7.pack("z_bloed").img.spat, grid: 4, add: true, near: 0.2, order: 5 });
      S.adems = new c7.Particles(S, { max: 40, img: c7.pack("z_bloed").img.spat, grid: 4, near: 0.05, order: 6 });
      S.sneeuw = c7.weather(S, { n: 5200, box: 24, snow: true, sz: 0.015, a: 0.8, col: [0.55, 0.62, 0.74], streak: 0.012, clip: [0, -33, 40, 12, 3.2] });
      // your trail
      const vm = S.track(new T.MeshBasicMaterial({ color: 0x1a2740, transparent: true, opacity: 0.42, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3 }));
      const vg = S.track(new T.CircleGeometry(1, 10));
      vg.rotateX(-PI / 2);
      S.voet = new T.InstancedMesh(vg, vm, 900);
      S.voet.frustumCulled = false;
      S.scene.add(S.voet);

      S.acts = [
        { x: 28.4, z: -26.4, y: 1, r: 1.8, label: "ROOS PAKKEN", muur: false, on: () => S.fase === 0 && !S.heb.roos, do: () => this.pakRoos(S) },
        { x: 25, z: -48, r: 1.9, label: "MUTS EN SJAAL LENEN", diep: 1.2, on: () => !S.heb.muts, do: () => this.pakMuts(S) },
        { x: PAARD.x - 1.7, z: PAARD.z - 0.3, r: 1.9, label: "PAARDENDEKEN LENEN", muur: false, on: () => !S.heb.dek, do: () => this.pakDek(S) },
        { x: -17.5, z: -133.6, r: 1.9, label: "WARME CHOCOLADEMELK", muur: false, on: () => !S.heb.choco, do: () => this.choco(S) },
        { x: GRAF.x, z: GRAF.z + 0.3, r: 1.9, label: "DE ROOS NEERLEGGEN", muur: false, on: () => S.fase === 4 && !S.film, do: () => this.graf(S) },
      ];
      c7.schuilplekken(S, [
        ...HOOP.map(([x, z]) => ({ x, z: z + (z > -76 ? 0.95 : -0.95), ux: x, uz: z + (z > -76 ? 1.3 : -1.3), y: 0.95 })),
        { x: sx + 1.2, z: sz - 1.9, ux: sx - 0.4, uz: sz - 1.2, y: 0.85, label: "ACHTER HET HOOI" },
        { x: 25.4, z: -46.6, ux: 25.4, uz: -46.4, y: 1.2, label: "ACHTER DE SNEEUWPOP" },
      ].map((h) => ({ soort: "gordijn", label: "ACHTER DE SNEEUWHOOP", wijd: 3, r: 1.9, zin: "Je maakt je klein", ax: h.ux, az: h.uz, ...h })));

      S.me = new c7.Opa(S, { x: 31.5, z: -26, yaw: 0, speed: 1.4, waas: 0.36, rollator: true, tired: 0.12, rest: 0.08, duck: 0.35, floor: hoog });
      S.joop = new c7.Wacht(S, "mens_bewaker", [[31.4, -36, 1]], { naam: "BEWAKER JOOP", v: 1.0, zicht: 10, lamp: 40, on: false });
      S.joop.doe = (dt) => this.volg(dt, S);
      S.karim = new c7.Wacht(S, "mens_broeder", [[LX + 0.4, -84, 0.5], [LX + 0.4, -106, 2.5, -PI / 2], [LX, -127, 3, 0.8], [LX - 0.4, -106, 0.5]], { naam: "BROEDER KARIM", v: 0.95, zicht: 10, lamp: 40, on: false });
      S.betrapt = (w) => c7.vang(S, w, L, c7.pickOne(["“Meneer Jansen! In uw pyjama!”", "“U bent ijskoud. Naar binnen, nu.”"]));
      this.reset(S);
    },

    reset(S) {
      const f = S.me;
      const h = S.heb || {};
      c7.sluipReset(S);
      S.fase = S.cp || 0; // 0 inside, 1 to the road, 2 the lane, 3 the ice, 4 the churchyard
      Object.assign(S, {
        heb: S.fase ? { roos: 1, muts: h.muts, dek: h.dek, choco: 0 } : {},
        warm: S.fase ? max(0.6, S.warmCp || 0) : 1, vlaag: 0, vt: 9, wind: 0, lui: 0, spoor: [], stap: 0, li: 1, joopT: 24, ji: 0, polA: 0, pol: { x: -120, r: 1, wt: 8 }, gx: 0, gz: 0, kraak: 0, rilT: 0, ademT: 1, streng: 0.85, warmte: "", hoop_: 0,
      });
      f.put(...[[31.5, -26, 0], [31.35, -63.5, 0], [LX, -86, 0], [LX, -137, 0], [LX, -174, 0]][S.fase]);
      f.y = S.hoog(f.x, f.z);
      S.roos.visible = !S.heb.roos;
      S.kleren.visible = !S.heb.muts;
      S.dek.visible = !S.heb.dek;
      S.joop.toon(false);
      S.karim.toon(false);
      S.agent.root.visible = false;
      S.auto.visible = false;
      S.blauw.intensity = 0;
      S.koplamp.intensity = 0;
      S.deur?.uit?.set?.(0);
      for (let i = 0; i < 900; i++) S.voet.setMatrixAt(i, (this.nul ||= c7.mtx(0, -50, 0, 0, 0.001)));
      S.voet.instanceMatrix.needsUpdate = true;
      S.vi = 0;
      this.doelen(S);
    },
    begin(S) {
      if (S.fase === 0) H.say("De stroom is uit", "Klik. Alle sloten springen open.", 3400, "#a8c8e8");
      else H.say("Verder", ["", "Naar de weg", "De laan in", "Het ijs op", "Nog een klein stukje"][S.fase], 1600, "#a8c8e8");
    },
    doelen(S) {
      S.wijs = null;
      S.doel = ["Pak de roos en ga naar buiten", "Door de poort, naar de weg", "De laan in, naar de kerk", "Over het ijs. Pas op voor de donkere plekken", "Naar Marie"][S.fase];
      if (S.fase === 0 && !S.heb.roos) S.wijs = { x: 28.4, y: 1.5, z: -26.4, txt: "DE ROOS", tot: 1e9 };
      if (S.fase === 4) S.wijs = { x: GRAF.x, y: 1.6, z: GRAF.z, txt: "", tot: 1e9 };
    },
    volgende(S, n) {
      S.fase = S.cp = n;
      S.warmCp = S.warm;
      this.doelen(S);
    },

    pakRoos(S) {
      S.heb.roos = 1;
      S.roos.visible = false;
      H.say("Een roos", "Uit de vaas van de balie. Ze hield van rozen.", 3000, "#ffb0b8");
      this.doelen(S);
    },
    pakMuts(S) {
      S.heb.muts = 1;
      S.kleren.visible = false;
      S.warm = min(1, S.warm + 0.08);
      H.say("Muts en sjaal", "“Sorry, vriend. Jij hebt het minder koud.”", 3000, "#a8c8e8");
    },
    pakDek(S) {
      S.heb.dek = 1;
      S.dek.visible = false;
      S.warm = min(1, S.warm + 0.12);
      H.say("Een paardendeken", "Het paard kijkt je aan en snuift. Het vindt het goed.", 3200, "#a8c8e8");
    },
    choco(S) {
      S.heb.choco = 1;
      S.warm = min(1, S.warm + 0.45);
      H.say("Chocolademelk", "Nog warm. Je legt je laatste euro op de toonbank.", 3200, "#ffd0a0");
    },

    // ------------------------------------------------ cold, wind, ice
    kou(dt, S, t) {
      const f = S.me;
      const binnen = f.z > -33.2 && f.x > 20 && f.x < 42;
      // the wind comes in gusts, from the west
      S.vt -= dt;
      if (S.vt <= 0) {
        S.vlaag = S.vlaag ? 0 : 1;
        S.vt = S.vlaag ? 6.5 : 10 + R() * 7;
        if (S.vlaag && !binnen) c7.once(S, "wind", "De wind steekt op", "Ga ergens achter staan: een muur, een heg, een auto", 3200, "#a8c8e8");
      }
      S.wind = c7.ease(S.wind, S.vlaag, 1.2, dt);
      if ((S.li -= dt) < 0) {
        S.li = 0.25;
        const r = S.nav.ray(f.x, f.z, -1, 0, 3.4, false);
        S.luw = binnen || !!f.hid || !!r;
      }
      let w = "";
      let k = -0.0066 * (S.heb.muts ? 0.74 : 1) * (S.heb.dek ? 0.7 : 1) * (S.luw ? 0.6 : 1 + 1.15 * S.wind);
      const bij = (x, z, r) => hypot(f.x - x, f.z - z) < r;
      if (binnen) k = 0.05;
      else if (bij(PAARD.x - 0.9, PAARD.z - 1.0, 2.7)) (k = 0.075), (w = "WARM PAARD");
      else if (bij(KORF.x, KORF.z, 3.0)) (k = 0.11), (w = "VUUR");
      else if (bij(AUTO.x + 2.2, AUTO.z, 2.1) && S.kapT > 0) (k = 0.05), (w = "WARME MOTORKAP"), (S.kapT -= dt);
      S.warmte = w;
      S.warm = c7.clamp(S.warm + k * dt, 0, 1);
      if (w === "WARM PAARD") c7.once(S, "paard", "Het paard is warm", "Je legt je handen in de manen", 2800, "#ffd0a0");
      if (w === "WARME MOTORKAP") c7.once(S, "kap", "Net geparkeerd", "De motorkap is nog warm", 2400, "#ffd0a0");
      if (S.warm < 0.3 && k < 0) c7.once(S, "koud", "Je voelt je vingers niet meer", "Zoek snel iets warms", 2800, "#8ac0ff");
      const kd = (S.kd = sm(0.45, 0.05, S.warm));
      S.shake = 0.05 * S.wind * (S.luw ? 0.3 : 1) + 0.12 * kd * (0.6 + 0.4 * sin(t * 2.1));
      S.tint = [1 - 0.14 * kd, 1 - 0.04 * kd, 1.04 + 0.12 * kd];
      S.sat = 0.94 - 0.35 * kd;
      if (S.warm <= 0 && !S.ended) {
        H.say("Het wordt donker", "Even zitten. Heel even maar.", 3000, "#8ac0ff");
        S.dicht = 1;
        L.lose("Je was te koud geworden. Joop vond je net op tijd.", 2.6);
      }
      // your breath
      if ((S.ademT -= dt) < 0 && !binnen) {
        S.ademT = 2.6 - 1.1 * kd;
        const s = sin(f.yaw), c = cos(f.yaw);
        for (let i = 0; i < 3; i++) S.adems.add({ x: f.x - s * 0.34, y: f.y + f.eye() - 0.14, z: f.z - c * 0.34, vx: -s * (0.5 + R() * 0.3) + S.wind * 1.4, vy: 0.06 + R() * 0.1, vz: -c * (0.5 + R() * 0.3), life: 0.9 + R() * 0.5, size: 0.03, grow: 0.22, drag: 1.6, col: [0.5, 0.56, 0.66], a: 0.055, cell: (R() * 4) | 0 });
      }
    },
    lopen(dt, S) {
      const f = S.me;
      const op = S.ijs(f.x, f.z) > 0.5;
      const Q = (this.q ||= [0, 0, 0, 0]);
      const weg = f.z < -71 && f.z > -80.4 || (abs(f.x - LX) < 1.9 && f.z < -80 && f.z > -128) || (abs(f.x - 31.35) < 3 && f.z < -36);
      const pad = weg || f.z > -33.4 || (abs(f.x - LX) < 1.4 && (f.z > -139 || f.z < -161));
      S.weg = weg;
      const x0 = f.x, z0 = f.z;
      const k = (0.72 + 0.28 * min(1, S.warm * 2.4)) * (pad || op ? 0.95 : 0.7) * (S.wind > 0.5 && !S.luw && G.held.up ? 0.9 : 1);
      f.update(dt, { freeze: !!S.praat, slow: k, tk: 0.85 });
      // on the ice everything slides on
      if (op && !f.hid && dt > 0) {
        const vx = (f.x - x0) / dt, vz = (f.z - z0) / dt;
        S.gx += (vx * 1.35 - S.gx) * (1 - Math.exp(-0.95 * dt));
        S.gz += (vz * 1.35 - S.gz) * (1 - Math.exp(-0.95 * dt));
        S.gx += S.wind * 0.35 * dt;
        const p = { x: x0 + S.gx * dt, z: z0 + S.gz * dt };
        S.nav.slide(p, 0.32);
        f.x = p.x;
        f.z = p.z;
        c7.once(S, "glad", "Glad!", "Rustig sturen. Je glijdt door.", 2200, "#a8c8e8");
        // thin ice
        const w = WAK.find(([x, z, r]) => hypot(f.x - x, f.z - z) < r * 0.82);
        if (w) {
          if (!S.kraak) H.say("Krrrk…", "Dun ijs! Eraf!", 1500, "#8ac0ff");
          S.kraak += dt;
          S.shake = max(S.shake, 0.25);
          if (S.kraak > 1.9) {
            S.kraak = -3;
            S.warm = max(0.04, S.warm - 0.3);
            c7.flash?.("rgba(150,200,255,.5)", 300);
            H.say("Een voet erdoor!", "IJskoud water in je pantoffel", 2200, "#8ac0ff");
            const l = hypot(f.x - w[0], f.z - w[1]) || 1;
            S.gx = ((f.x - w[0]) / l) * 2.2;
            S.gz = ((f.z - w[1]) / l) * 2.2;
          }
        } else S.kraak = S.kraak < 0 ? min(0, S.kraak + dt) : max(0, S.kraak - dt);
      } else (S.gx = f.v > 0.1 ? (f.x - x0) / (dt || 1) : 0), (S.gz = f.v > 0.1 ? (f.z - z0) / (dt || 1) : 0);
      f.y = S.hoog(f.x, f.z);
      // your trail in fresh snow
      if (!weg && !op && f.z < -33.6 && !f.hid) {
        const q = S.spoor[S.spoor.length - 1];
        if (!q || hypot(q.x - f.x, q.z - f.z) > 0.42) {
          S.spoor.push({ x: f.x, z: f.z, t: S.t });
          const s = sin(f.yaw), c = cos(f.yaw);
          const d = (S.stap = 1 - S.stap) ? 0.12 : -0.12;
          for (const [a, b, w2, l2] of [[d, 0.1, 0.055, 0.13], [0.27, -0.45, 0.022, 0.24], [-0.27, -0.45, 0.022, 0.24]]) {
            const m = c7.mtx(f.x + c * a + s * b, S.hoog(f.x, f.z) + 0.012, f.z - s * a + c * b, f.yaw, 1);
            m.scale((this.v3 ||= new c7.T.Vector3()).set(w2, 1, l2));
            S.voet.setMatrixAt(S.vi, m);
            S.vi = (S.vi + 1) % 900;
          }
          S.voet.instanceMatrix.needsUpdate = true;
        }
      }
    },
    // Joop follows your trail until it stops at the road
    volg(dt, S) {
      const w = S.joop;
      const f = S.me;
      const p = w.p;
      if (w.a > 0.3) {
        p.vel = c7.ease(p.vel, 0, 6, dt);
        p.yaw += c7.turnTo(p.yaw, atan2(-(f.x - w.x), -(f.z - w.z))) * min(1, dt * 3);
        if (w.a > 0.6) w.ga(f.x, f.z), w.stap(dt, 1.2, 1);
        return;
      }
      // the wind wipes out the old part of the trail
      const wis = S.wind > 0.6 ? 26 : 90;
      while (S.ji < S.spoor.length && S.t - S.spoor[S.ji].t > wis) S.ji++;
      const q = S.spoor[S.ji];
      if (q && q.z > -72.5 && hypot(q.x - w.x, q.z - w.z) < 14) {
        w.wt = 0;
        w.ga(q.x, q.z);
        if (w.stap(dt, w.v, 0.6)) S.ji++;
        w.hd = 0.22 * sin(S.t * 1.1);
        c7.once(S, "joop", "“Hé. Sporen. Van een rollator.”", "Joop volgt je spoor. Op de weg raakt hij je kwijt.", 3200, "#ffb08a");
      } else {
        // lost it: up and down the drive
        w.wt += dt;
        const k = Math.floor(w.wt / 13) % 3;
        const g = [[31.4, -70], [20, -52], [44, -50]][k];
        w.ga(...g);
        const er = w.stap(dt, 0.85, 0.6);
        w.hd = er ? 0.8 * sin(S.t * 1.4) : 0.4 * sin(S.t * 0.8);
      }
    },
    // the police drive up and down the road
    patrouille(dt, S, t) {
      const f = S.me;
      const q = S.pol;
      if (S.fase < 1 || S.fase > 2 || f.z < -100) {
        if (S.auto.visible && !S.film) (S.auto.visible = false), (S.koplamp.intensity = 0);
        S.polA = max(0, S.polA - dt * 0.3);
        return;
      }
      if (q.wt > 0) {
        q.wt -= dt;
        S.auto.visible = false;
        S.koplamp.intensity = 0;
        if (q.wt <= 0) {
          q.r *= -1;
          q.x = q.r > 0 ? -58 : 78;
          if (f.z < -58) H.say("Koplampen", q.r > 0 ? "Een auto, van links" : "Een auto, van rechts", 1700, "#ffd98a");
        }
        return;
      }
      const z = -76 + 1.7 * q.r;
      const e = (f.x - q.x) * q.r;
      const zie = !f.hid && !S.film && !S.ended && e > -1 && e < 27 && abs(f.z - z) < 2.2 + e * 0.26 && !S.nav.ray(q.x, z, (f.x - q.x) / hypot(f.x - q.x, f.z - z), (f.z - z) / hypot(f.x - q.x, f.z - z), hypot(f.x - q.x, f.z - z) - 0.3, true);
      S.polA = c7.clamp(S.polA + dt * (zie ? 0.55 + 0.9 * (1 - e / 27) : -0.3), 0, 1);
      q.v = c7.ease(q.v ?? 6, S.polA > 0.4 ? 2 : e > 0 && e < 9 && abs(f.z - z) < 2 ? 0 : 6.2, 2, dt);
      q.x += q.r * q.v * dt;
      if (q.x * q.r > (q.r > 0 ? 80 : 60)) q.wt = 13 + R() * 9;
      S.auto.visible = true;
      S.auto.position.set(q.x, 0, z);
      S.auto.rotation.y = q.r > 0 ? -PI / 2 : PI / 2;
      S.koplamp.intensity = 260;
      S.koplamp.position.set(q.x + q.r * 2.2, 0.75, z);
      S.koplamp.target.position.set(q.x + q.r * 16, 0.1, z);
      if (S.polA >= 1 && !S.ended) {
        H.say("DE POLITIE", "“Meneer? Meneer, het vriest elf graden.”", 2600, "#9ac0ff");
        S.dicht = 1;
        L.lose("De politie zag je lopen, nog voor je bij Marie was.", 2.6);
      }
    },

    // ------------------------------------------------ at the grave
    graf(S) {
      const f = S.me;
      S.cp = 0;
      S.heb.gelegd = 1;
      S.veilig = true;
      S.wijs = null;
      S.doel = "";
      S.roos.visible = true;
      S.roos.position.set(GRAF.x + 0.22, 0.4, GRAF.z + 0.42);
      S.roos.rotation.set(-1.2, 0.3, 0.2);
      const A = S.agent;
      const D = (S.dir ||= new c7.Person(S, "mens_directeur", { state: "mens" }));
      const zet = (p, x, z) => Object.assign(p, { x, z, y: 0, vx: 0, vz: 0, vel: 0, yaw: 0 });
      const loop = (p, x, z, dt, v = 1.1) => {
        const l = hypot(x - p.x, z - p.z);
        const go = l > 0.12 ? min(v, l * 1.6) : 0;
        p.vx = c7.ease(p.vx, ((x - p.x) / (l || 1)) * go, 5, dt);
        p.vz = c7.ease(p.vz, ((z - p.z) / (l || 1)) * go, 5, dt);
        p.x += p.vx * dt;
        p.z += p.vz * dt;
        p.vel = hypot(p.vx, p.vz);
        p.ph += (p.vel / 0.72) * PI * dt;
        const y = go > 0.2 ? atan2(-p.vx, -p.vz) : p.kijk ?? atan2(-(GRAF.x - p.x), -(GRAF.z - p.z));
        p.yaw += c7.turnTo(p.yaw, y) * min(1, dt * 4);
        p.pose(dt);
        p.place();
      };
      const zeg = (w, z, s, c) => H.say(w, z, s * 1000, c);
      c7.film(S, [
        [0.4, () => zeg("Dag, Marie.", "“Het sneeuwt weer. Net als toen.”", 4.4, "#ffdca0")],
        [5.2, () => zeg("Tweeënzestig jaar.", "“Ik had beloofd dat ik zou komen.”", 4.2, "#ffdca0")],
        [9.6, () => {
          S.auto.visible = true;
          S.auto.position.set(LX, 0, -171);
          S.auto.rotation.y = 0;
          S.blauw.position.set(LX, 2.4, -172);
          S.blauw.intensity = 26;
          A.root.visible = true;
          zet(A, LX + 1, -181);
          A.kijk = undefined;
          H.say("", "Rustige voetstappen in de sneeuw", 2200, "#a8c8e8");
        }],
        [15.5, () => zeg("DE WIJKAGENT", "“Meneer Jansen? Ik ben Sanne. U bent helemaal blauw. Hier, een deken.”", 4.4, "#9ac0ff")],
        [20.2, () => ((S.warm = min(1, S.warm + 0.5)), zeg("JIJ", "“Mag ik nog even?”", 2.4, "#ffffff"))],
        [22.8, () => zeg("DE WIJKAGENT", "“Neem de tijd. Ik wacht wel.”", 3.0, "#9ac0ff")],
        [24.6, () => {
          D.root.visible = true;
          zet(D, GRAF.x - 6.5, -187.5);
          D.kijk = undefined;
        }],
        [32.5, () => zeg("DE DIRECTEUR", "zegt niets. En legt er ook een roos bij.", 4.2, "#ffd98a")],
        [37.0, () => zeg("JIJ", "“Kende jij haar?”", 2.4, "#ffffff")],
        [39.8, () => zeg("DE DIRECTEUR", "“…Ze maakte de lekkerste appeltaart van de wereld.”", 4.4, "#ffd98a")],
        [44.6, () => zeg("DE DIRECTEUR", "“Kom. U moet naar binnen.”", 2.8, "#ffd98a")],
        [47.6, () => (S.dicht = 1)],
        [49.4, () => L.win(0.4)],
      ], (dt, T) => {
        if (A.root.visible) loop(A, f.x + 1.35, f.z + 0.75, dt);
        if (T > 24.6) loop(D, GRAF.x - 1.15, GRAF.z + 1.55, dt);
        S.roos2 ||= S.put("b_winter", "roos", GRAF.x - 0.2, 0.36, GRAF.z + 0.5, 0.6);
        S.roos2.visible = T > 33.5;
        S.roos2.rotation.x = -1.25;
        S.blauw.intensity = T > 9.6 ? 22 + 5 * sin(S.t * 2.2) : 0;
        const ziet = T < 14.5 || (T > 20 && T < 32) || T > 36.5 && T < 39.6;
        if (ziet) f.kijk(GRAF.x, 0.62, GRAF.z, dt, 2.2);
        else if (T < 20) f.kijk(A.x, 1.5, A.z, dt, 2.4);
        else f.kijk(D.x, 1.42, D.z, dt, 2.2);
        const d = hypot(f.x - GRAF.x, f.z - (GRAF.z + 2.1));
        if (d > 0.1 && T < 6) (f.x = c7.ease(f.x, GRAF.x + 0.15, 1.4, dt)), (f.z = c7.ease(f.z, GRAF.z + 2.1, 1.4, dt));
        f.update(dt, { freeze: true });
      });
    },

    // ------------------------------------------------
    sfeer(dt, S, t) {
      const f = S.me;
      const c = f.rig.position;
      S.sneeuw.U.off && S.sneeuw.update(dt, { x: 0.7 + 7 * S.wind, y: -1.15 - 0.5 * S.wind, z: 0.3 * sin(t * 0.3) }, { x: (c.x - (S.cx ?? c.x)) / (dt || 1), y: 0, z: (c.z - (S.cz ?? c.z)) / (dt || 1) });
      S.cx = c.x;
      S.cz = c.z;
      for (const l of S.lods) l.lod(c);
      S.vuur.intensity = 20 + 2.2 * sin(t * 6.1) + 1.6 * sin(t * 9.7 + 1);
      if (hypot(f.x - KORF.x, f.z - KORF.z) < 45 && R() < dt * 34)
        S.vlam.add({ x: KORF.x + (R() - 0.5) * 0.3, y: 0.55 + R() * 0.2, z: KORF.z + (R() - 0.5) * 0.3, vx: S.wind * 0.8, vy: 0.8 + R() * 0.7, vz: 0, grav: -0.5, life: 0.4 + R() * 0.45, size: 0.13 + 0.1 * R(), grow: -0.1, spin: (R() - 0.5) * 2, col: [1.5, 0.62 + R() * 0.2, 0.16], a: 0.6, cell: 10 });
      S.vlam.update(dt);
      S.adems.update(dt);
    },
    idle(t, S, dt) {
      S.me.st.visible = false;
      S.me.rig.position.set(LX + 1.2, 1.9, -150 - 22 * (0.5 + 0.5 * sin(t * 0.05)));
      S.me.rig.rotation.set(0.10, 0.10 * sin(t * 0.1), 0);
      S.cam.rotation.set(0, 0, 0);
      S.wind = 0.15;
      this.sfeer(dt, S, t);
      c7.follow(S, S.me.rig.position);
    },
    update(dt, S, t) {
      const f = S.me;
      f.st.visible = true;
      if (S.kapT === undefined) S.kapT = 12;
      S.deur?.uit?.go?.(S.heb.roos && f.z < -28 ? 1 : 0);
      for (const n in S.deur || {}) S.deur[n].update?.(dt);
      this.kou(dt, S, t);
      this.lopen(dt, S);
      c7.follow(S, f.rig.position);
      this.patrouille(dt, S, t);
      if (S.fase >= 1 && S.fase < 3 && !S.joop.on && (S.joopT -= dt) <= 0 && f.z > -100) {
        S.joop.reset();
        S.joop.toon(true);
        S.joop.st = "vrij";
        S.ji = 0;
        H.say("Achter je gaat een zaklamp aan", "Joop", 2200, "#ffb08a");
      }
      if (S.joop.on && f.z < -112) S.joop.toon(false);
      c7.wachters(dt, S, t);
      S.alarm = max(S.alarm, S.polA);
      this.sfeer(dt, S, t);
      if (S.ended) return;
      if (S.fase === 0 && f.z < -34) this.volgende(S, 1);
      if (S.fase === 1 && f.z < -70.5) {
        this.volgende(S, 2);
        c7.once(S, "klok", "Daar. De klok van de kerk.", "Rechtdoor, tussen de huizen door", 3200, "#ffdca0");
        S.wijs = { x: LX, y: 1.6, z: -90, txt: "DE LAAN", tot: t + 12 };
      }
      if (S.fase === 2 && f.z < -96 && !S.karim.on && !S.kd2) {
        S.kd2 = 1;
        S.karim.reset(0);
        S.karim.toon(true);
        H.say("BROEDER KARIM", "“Meneer Jansen? Waar bent u?” Hij komt de laan in.", 3000, "#ffb08a");
      }
      if (S.fase === 2 && f.z < -131) {
        this.volgende(S, 3);
        c7.once(S, "ijs", "De ijsbaan", "Hier leerde je haar schaatsen. Of zij jou. Dat weet je niet meer.", 4600, "#ffdca0");
      }
      if (S.fase === 3 && f.z < -165) {
        this.volgende(S, 4);
        S.karim.toon(false);
        H.say("Je bent er bijna", "Achter het muurtje, bij de lantaarn", 2800, "#ffdca0");
      }
      if (S.fase === 2 && f.z < -88) S.wijs = null;
      if (S.karim.on && f.z < -145) S.karim.toon(false);
    },
    film(dt, S, t) {
      S.wind = c7.ease(S.wind, 0, 1, dt);
      S.shake = 0;
      S.sat = c7.ease(S.sat, 0.95, 1, dt);
      this.sfeer(dt, S, t);
      c7.follow(S, S.me.rig.position);
    },
    over(ctx, S) {
      if (S.film) return;
      H.panel(ctx, 12, 52, 126, 28, 0.5);
      H.bar(ctx, 18, 66, 114, S.warmte || (S.luw || S.wind < 0.3 ? "WARMTE" : "WARMTE · WIND!"), S.warm, S.warmte ? "#ffb060" : S.warm > 0.35 ? "#ff9a5a" : "#7ab8ff", S.warm < 0.25);
    },
    status: () => "",
  }));
})();
