// Chapter 10, level 10 (90 years): a corridor, five doors with a year on them, and who it was all along.
(() => {
  const c7 = G.c7;
  const H = c7.hud;
  const { sin, cos, PI, abs, min, max, hypot, atan2 } = Math;
  const sm = c7.smooth;
  const zeg = (w, z, s = 2.6, c = "#ffd98a") => H.say(w, z, s * 1000, c);
  const JIJ = "#ffffff";
  // the doors, in the order in which you find them: [name, x, z, width]
  const D5 = [["d11", 3.5, -0.07, 1.0], ["d13", 7.85, -0.07, 1.0], ["d15", 12.2, -0.07, 1.0], ["d17", 16.55, -0.07, 1.0], ["berging", 28.8, -0.07, 1.2]];
  const DING = [["b_school", "schooltas", 0.75], ["b_school", "kisten", 0.75], ["b_winter", "roos", 0.7], ["b_school", "helmpje", 0.72], ["b_school", "koffer", 1.0]];
  const TAART = { x: 15.2, z: 5.0 };
  const ZIT = -0.25; // you sit down for the cake
  const wit = (k) => c7.flash(1, 0.96, 0.88, k);

  // take a piece of furniture out of the building: every triangle that touches this box disappears
  const weg = (S, x0, y0, z0, x1, y1, z1) => {
    const T = c7.T;
    const v = new T.Vector3();
    const b = new T.Box3(new T.Vector3(x0, y0, z0), new T.Vector3(x1, y1, z1));
    S.scene.updateMatrixWorld(true);
    S.scene.traverse((m) => {
      const g = m.geometry;
      if (!m.isMesh || m.isInstancedMesh || !g?.index) return;
      g.boundingBox || g.computeBoundingBox();
      if (!g.boundingBox.clone().applyMatrix4(m.matrixWorld).intersectsBox(b)) return;
      const I = g.index.array;
      const P = g.attributes.position;
      const out = [];
      for (let i = 0; i < I.length; i += 3) {
        let n = 0;
        for (let k = 0; k < 3; k++) n += b.containsPoint(v.fromBufferAttribute(P, I[i + k]).applyMatrix4(m.matrixWorld)) ? 1 : 0;
        if (!n) out.push(I[i], I[i + 1], I[i + 2]);
      }
      if (out.length === I.length) return;
      const h = S.track(new T.BufferGeometry());
      for (const k in g.attributes) h.setAttribute(k, g.attributes[k]);
      h.setIndex(new T.BufferAttribute(new I.constructor(out), 1));
      h.boundingSphere = g.boundingSphere;
      m.geometry = h;
    });
  };

  const L = (G.c10level10 = c7.sluipLevel({
    title: "Level 10: Herinneringen (90 jaar)",
    intro: `Je bent negentig. Je staat midden in de nacht in een gang en je weet even niet meer <b>welke gang</b>. Vroeger wist je altijd waar de uitgang was.<br>
      Achter sommige deuren brandt <b>licht</b>. Er staan jaartallen op. Dat zijn van jou.<br>
      <b>Spatie</b> = een deur openen. Achter elke deur wijst het zich vanzelf: daar ben je weer jong.<br>
      Vannacht hoef je nergens uit te ontsnappen.`,
    next: null,
    needs: {
      tex: [...new Set([...c7.HUISTEX, "grass", "dirt", "gravel", "asphalt", "sand", "mud", "snow", "water", "bark", "r_kassei", "r_blok", "r_steen", "z_stoppel", "z_baksteen", "z_golf", "sandstone", "rock"])],
      packs: [...new Set([...c7.HUISPAK, "b_school", "b_mens_h", "b_mens_g", "b_mens_marie", "b_mens_broeder", "b_mens_bewaker", "z_mens_zuster", "z_henk", "b_winter", "b_trein", "z_vlieg", "z_stad", "z_level4", "flora", "cars", "bike", "r_holland", "r_parijs", "r_egypte", "r_kenia", "r_japan", "r_groen", "r_mens_a", "r_mens_c"])],
      sky: "z_nacht", skies: ["z_lente", "z_mist", "z_oogst", "z_dageraad"],
    },
    hud: {},
    fov: 68,
    near: 0.05,
    far: 2500,

    build(S) {
      S.klaar = (l) => ((S.doel = ""), c7.film(S, [...l.filter((q) => q[1]), [l[l.length - 1][0], () => this.terug(S)]]));
      S.im = -1;
      S.cp = 0;
      S.fotos = {};
      c7.wereld(S, "gang", () => this.gang(S));
      this.reset(S);
    },
    gang(S) {
      const { T, put, doek } = c7.toenHulp(S);
      c7.light(S, { sky: "z_nacht", density: 0.006, sunI: 0.35, envI: 1.1, expo: 1.75, disc: 0, shadow: false, glow: [0.004, 0.006, 0.01] });
      S.sat = 0.9;
      c7.avondrood(S, { nacht: true, licht: 1.5, bounds: [-1, -14, 40, 12], buiten: false });
      c7.deuren(S, ["d12", "d14", "zaal1", "gang"], ["d16", "bad", "d11", "d13", "d15", "d17", "linnen", "personeel", "berging", "zaal2"]);
      S.deur.zaal1.set(0);
      weg(S, 14.8, 0.03, 5.455, 15.6, 1.1, 6.3); // the chair in front of the cake: you sit there
      // behind the doors there is only light
      const lm = S.track(new T.MeshBasicMaterial({ color: new T.Color(5.5, 4.7, 3.6), side: T.BackSide, fog: false }));
      const sm_ = S.track(new T.MeshBasicMaterial({ color: new T.Color(4.2, 3.3, 2.2), fog: false }));
      S.licht5 = D5.map(([n, x, z, w], i) => {
        const g = new T.Group();
        const b = new T.Mesh(S.track(new T.BoxGeometry(w + 0.06, 2.2, 1.3)), lm);
        b.position.set(x, 1.1, z - 0.80);
        g.add(b);
        for (const [a, y, p, q] of [[0, 0.012, w, 0.024], [-w / 2 - 0.006, 1.06, 0.016, 2.12], [w / 2 + 0.006, 1.06, 0.016, 2.12], [0, 2.125, w, 0.016]]) {
          const s = new T.Mesh(S.track(new T.BoxGeometry(p, q, 0.03)), sm_);
          s.position.set(x + a, y, z + 0.06);
          g.add(s);
        }
        const o = doek(256, 100);
        o.g.fillStyle = "#efe6cf";
        o.g.fillRect(0, 0, 256, 100);
        o.g.strokeStyle = "#7a5a34";
        o.g.lineWidth = 8;
        o.g.strokeRect(6, 6, 244, 88);
        o.g.fillStyle = "#3a2a1a";
        o.g.font = "bold 66px Georgia, serif";
        o.g.textAlign = "center";
        o.g.fillText(c7.TOEN[i].jaar, 128, 74);
        const p = new T.Mesh(S.track(new T.PlaneGeometry(0.52, 0.2)), S.track(new T.MeshStandardMaterial({ map: o.t, roughness: 0.6, emissive: 0xffffff, emissiveMap: o.t, emissiveIntensity: 0.55 })));
        p.position.set(x, 2.33, z + 0.10);
        g.add(p);
        const [pk, nm, dx] = DING[i];
        const d = put(pk, nm, x + dx, 0, z + 0.38, i === 4 ? 0.25 : -0.3, i === 2 ? 1.6 : 1);
        if (i === 2) d.position.y = 0.03;
        S.scene.remove(d);
        g.add(d);
        S.scene.add(g);
        return g;
      });
      S.gl = new T.PointLight(0xffc88a, 0, 7, 1.6);
      S.scene.add(S.gl);

      S.me = new c7.Opa(S, { x: 1.1, z: 1.2, yaw: -PI / 2, waas: 0.55, eye: 1.48, speed: 1.35, rollator: true, tired: 0.1, floor: () => 0 });
      S.D = new c7.Friend(S, "mens_directeur", { x: 20, z: 1.2, dist: 1.7, max: 1.35 });
      S.hk = new c7.Friend(S, "henk", { x: 17.6, z: 7.0, dist: 1.5, max: 1.5 });
      S.staf = [["mens_zuster", 13.3, 3.65, 0.3], ["mens_broeder", 17.1, 3.6, -0.3], ["mens_bewaker", 12.5, 4.6, 0.9]].map(([n, x, z, y]) => Object.assign(new c7.Person(S, n, { state: "mens" }), { x, z, yaw: PI + y }));

      // ------------------------------------------------ the party
      const F = (S.feest = new T.Group());
      S.scene.add(F);
      const inF = (m) => (S.scene.remove(m), F.add(m), m);
      S.TY = 0.755;
      inF(put("b_spul", "taart90", TAART.x, S.TY, TAART.z, 0));
      const ka = [];
      for (const [r, n, y] of [[0.435, 30, 0.162], [0.365, 24, 0.162], [0.300, 18, 0.302], [0.235, 10, 0.302], [0.165, 8, 0.432]]) for (let i = 0; i < n; i++) { const a = (i / n) * 6.2832 + r * 9; ka.push([TAART.x + r * cos(a), S.TY + y, TAART.z + r * sin(a)]); }
      const st = new T.InstancedMesh(S.track(new T.CylinderGeometry(0.0045, 0.0045, 0.06, 6)), c7.paintMat([0.62, 0.66, 0.85], 0.5), 90);
      ka.forEach(([x, y, z], i) => st.setMatrixAt(i, c7.mtx(x, y + 0.03, z)));
      F.add(st);
      const vl = (S.vlam = new T.InstancedMesh(S.track(new T.SphereGeometry(1, 8, 6)), S.track(new T.MeshBasicMaterial({ color: new T.Color(9, 4.6, 1.2), fog: false })), 90));
      vl.frustumCulled = st.frustumCulled = false;
      F.add(vl);
      S.ka = ka;
      S.kl = new T.PointLight(0xffb060, 0, 7, 1.5);
      S.kl.position.set(TAART.x, S.TY + 0.85, TAART.z + 0.1);
      F.add(S.kl);
      for (const [x, z, y] of [[11.4, 3.0, 0.2], [18.0, 3.0, 1.2], [12.0, 9.6, 2.2], [18.4, 9.4, 3]]) inF(put("z_vlieg", "ballonnen", x, 0, z, y));
      for (const [x, z, r] of [[15.2, 3.0, 0], [15.2, 6.6, 0], [15.2, 9.4, 0]]) inF(put("z_vlieg", "slinger", x, 2.55, z, r));
      const f = (S.volk = new c7.Folk(S, ["oma1", "oma2", "opa1", "opa2", "zusterw", "winterv", "jongen", "meisje", "verkoper"], 24));
      S.gast = [["oma1", 14.1, 3.35, 0], ["opa1", 14.9, 3.25, 0], ["oma2", 15.7, 3.3, 0], ["zusterw", 16.4, 3.25, 0], ["opa2", 11.9, 5.8, -1.2], ["jongen", 18.3, 5.4, 1.3], ["meisje", 18.4, 6.3, 1.4], ["verkoper", 12.2, 7.0, -1.5], ["winterv", 18.0, 7.4, 1.8]].map(([n, x, z, y]) => f.add({ n, x, z, yaw: PI + y, pose: "staan", sc: n === "jongen" ? 0.8 : n === "meisje" ? 0.68 : 0.98 }));
      S.baby = put("b_school", "baby", 0, 0, 0);
      S.baby.visible = false;
      S.lijst = Array.from({ length: 8 }, (_, i) => {
        const x = 12.2 + (i % 4) * 1.62, y = 2.18 - Math.floor(i / 4) * 0.62;
        const m = inF(put("b_school", "lijst", x, y, 2.585, 0, 1.55));
        const o = doek(480, 360);
        const p = new T.Mesh(S.track(new T.PlaneGeometry(0.36, 0.27)), S.track(new T.MeshStandardMaterial({ map: o.t, roughness: 0.5, emissive: 0xffffff, emissiveMap: o.t, emissiveIntensity: 0.12 })));
        p.position.set(0, 0, 0.012);
        m.add(p);
        return o;
      });

      S.acts = [
        ...D5.map(([n, x, z], i) => ({ x, z: z + 0.3, r: 1.5, voor: 1, muur: false, label: `DE DEUR VAN ${c7.TOEN[i].jaar}`, on: () => !S.film && S.cp === i, do: () => this.naar(S, i) })),
        { x: 19.6, z: 2.35, r: 1.6, voor: 1, muur: false, label: "DOE DE DEUR OPEN", on: () => !S.film && S.stap === 2, do: () => this.verrassing(S) },
      ];
      c7.roomEnv(S, 14, 1.4, 1.2, 0.8);
      S.lkF = S.lk2;
      S.lk0 = S.lk2.value;
    },

    reset(S) {
      if (S.im >= 0) (S.im = -1), c7.wereld(S, "gang");
      c7.sluipReset(S);
      if (S.stap >= 3) S.cp = 0;
      const f = S.me;
      Object.assign(S, { stap: 0, foto1: 0, foto1T: 0, blaas: null, uitT: 0, flashSpeed: undefined, zit: 0, zitk: 0, licht: null, babyK: 0 });
      const c = S.cp;
      if (c) f.put(D5[c - 1][1] + 0.2, 1.1, -PI / 2);
      else f.put(1.1, 1.2, -PI / 2);
      Object.assign(S.D, { x: c ? D5[c - 1][1] + 2.4 : 20, z: 1.3, y: 0, yaw: PI / 2, vx: 0, vz: 0, draag: 0, state: "mens" });
      S.D.pose(0, 1);
      S.D.place();
      S.feest.visible = false;
      S.volk.all.forEach((g) => (g.on = false));
      for (const p of [S.hk, ...S.staf]) p.root.visible = false;
      S.baby.visible = false;
      S.lk2.value = S.lk0;
      S.uit = 0;
      this.vlammen(S, 0);
      for (const [n] of D5) S.deur[n].set(0);
      S.deur.zaal2.set(0);
      this.doelen(S);
      if (c === 5) S.stap = 1;
    },
    begin(S) {
      if (!S.cp) zeg("04:30 uur", "Een gang. Welke gang?", 3.4, "#a8c8d8");
    },
    doelen(S) {
      const i = S.cp;
      S.licht5.forEach((g, k) => (g.visible = k === i));
      S.wijs = null;
      if (i < 5) {
        S.doel = i ? "Nog een deur met licht" : "Er brandt licht achter een deur";
        S.gl.position.set(D5[i][1], 0.9, 0.55);
        S.gl.intensity = 5;
        S.wijs = { x: D5[i][1], y: 1.7, z: 0, txt: String(c7.TOEN[i].jaar), tot: 1.6 };
      } else (S.gl.intensity = 0), (S.doel = "");
    },

    // ------------------------------------------------ in and out of a memory
    naar(S, i) {
      const [n, x, z] = D5[i];
      const M = c7.TOEN[i];
      S.wijs = null;
      S.doel = "";
      S.deur[n].go(1);
      zeg(String(M.jaar), "Je doet de deur open", 1.8, "#ffe2a0");
      const f = S.me;
      const p0 = { x: f.x, z: f.z };
      c7.film(S, [[2.2, () => {
        c7.wereld(S, "m" + i, (q) => M.bouw(q));
        S.im = i;
        S.flashSpeed = 0.7;
        wit(1);
        S.film = null;
        M.begin(S);
      }]], (dt, T) => {
        if (S.im >= 0) return;
        S.deur[n].update(dt);
        const k = sm(0.5, 2.2, T);
        f.x = c7.lerp(p0.x, x, k);
        f.z = c7.lerp(p0.z, z - 0.05, k * k);
        f.kijk(x, 1.45, z - 2, dt, 3);
        f.update(dt, { freeze: true });
        wit(sm(0.9, 2.1, T));
      });
    },
    terug(S) {
      const i = S.im;
      let om = 0;
      c7.film(S, [[1.5, () => {
        c7.wereld(S, "gang");
        om = 1;
        S.im = -1;
        S.cp = i + 1;
        c7.post.u.rush.value = 0;
        const [n, x] = D5[i];
        S.deur[n].set(0);
        S.me.put(x, 1.0, -PI / 2);
        S.me.o.waas = [0.55, 0.45, 0.36, 0.26, 0.18, 0.1][i + 1]; // every memory makes the world a bit clearer
        S.waas = 1;
        S.flashSpeed = 0.8;
        wit(1);
        Object.assign(S.D, { x: x + [6.5, 5, 3.6, 2.8, 2][i], z: 1.35, vx: 0, vz: 0, yaw: PI / 2 });
        this.doelen(S);
        S.doel = "";
      }], ...this.zinnen(S, i)], (dt, T) => {
        if (!om) return wit(sm(0, 1.3, T));
        S.D.follow(dt, S.me, { dist: [4.5, 3.4, 2.6, 2.1, 1.6][i] });
        S.me.kijk(S.D.x, 1.55, S.D.z, dt, 2.2);
        S.me.update(dt, { freeze: true });
      });
    },
    zinnen(S, i) {
      const D = "DE DIRECTEUR";
      const einde = [0, () => this.doelen(S)];
      const l = [
        [[2.4, () => zeg(D, "“Meneer Jansen? U staat te lachen in het donker.”", 3)], [5.6, () => zeg("JIJ", "“Ik was hem.”", 2, JIJ)], [7.4]],
        [[2.4, () => zeg(D, "“Zat u weer op die stormbaan? Henk vertelt het altijd anders.”", 3.4)], [6.0, () => zeg("JIJ", "“Henk liegt.”", 2, JIJ)], [7.8]],
        [[2.4, () => zeg(D, "“U rook even naar sneeuw,” zegt ze.", 2.8)], [5.4, () => zeg(D, "“Mijn moeder kon ook zo dansen.”", 3)], [8.4]],
        [[2.4, () => zeg(D, "zegt iets, heel zacht. “…Harder, papa.”", 3)], [5.6, () => zeg("JIJ", "“Wat zegt u?”", 1.8, JIJ)], [7.6, () => zeg(D, "“Niets. Niets, meneer Jansen.”", 2.6)], [9.8]],
        [[2.6, () => zeg(D, "“Kunt u nog even blijven staan? Ik wil u iets laten zien.”", 3)], [5.8, () => ((S.stap = 1), this.vraag(S))], [5.9]],
      ][i];
      einde[0] = l[l.length - 1][0];
      return [...l.filter((q) => q[1]), i < 4 ? einde : [einde[0], () => {}]];
    },

    // ------------------------------------------------ who is she?
    vraag(S) {
      S.foto1 = 1;
      zeg("DE DIRECTEUR", "“Ik draag hem al mijn hele leven bij me.”", 3);
      S.vr = 0;
      S.vrT = 3.2;
    },
    vraag1(S) {
      c7.praat(S, { wie: "DE DIRECTEUR", zin: S.vr ? "“Kijk nog eens goed. Aardbeienijs. Zaterdag.”" : "“Weet u wie dat meisje is?”", keuze: ["“Een kind uit de straat?”", "“Dat is Roosje. Mijn Roosje.”", "“Bent u nieuw hier, zuster?”"], op: (i) => {
        if (i === 1) return zeg("JIJ", "“Dat is Roosje. Mijn Roosje.”", 2.4, JIJ), (S.vr = 10), (S.vrT = 2.8);
        S.vr++;
        zeg("DE DIRECTEUR", "slikt even. “Geeft niet.”", 2);
        S.vrT = 2.2;
      } });
    },
    vraag2(S) {
      c7.praat(S, { wie: "DE DIRECTEUR", zin: S.vr > 10 ? "“Nee. Dichterbij.” Ze pakt je hand." : "“En waar is Roosje nu?”", keuze: ["“Op school, denk ik.”", "“Ze zou me komen halen.”", "“…Hier. Jij bent het.”"], op: (i) => {
        if (i === 2) return this.dag(S);
        if (i === 1) return zeg("DE DIRECTEUR", "“Dat deed ze ook. Elke keer weer.”", 2.8), (S.vr = 11), (S.vrT = 3);
        S.vr = 11;
        S.vrT = 0.6;
      } });
    },
    dag(S) {
      const R_ = "ROOS";
      const c = "#ffc8d8";
      S.foto1 = 0;
      c7.film(S, [
        [0.1, () => zeg("JIJ", "“…Hier. Jij bent het.”", 2.6, JIJ)],
        [3.0, () => zeg(R_, "“Dag pap.”", 3.2, c)],
        [7.0, () => zeg("JIJ", "“Al die keren dat ik ontsnapte. Dat was jij.”", 3.2, JIJ)],
        [10.6, () => zeg(R_, "“Ik was zo bang dat ik je een keer niet meer zou vinden.”", 3.6, c)],
        [14.6, () => zeg("JIJ", "“Waarom zei je niks?”", 2.4, JIJ)],
        [17.4, () => zeg(R_, "“Ik zei het elke avond. En elke ochtend was je het weer kwijt.”", 4.6, c)],
        [22.6, () => zeg("JIJ", "“Zeg het morgen dan nog maar een keer.”", 3.2, JIJ)],
        [26.4, () => zeg(R_, "“Doe ik. …Kom. Er wacht iemand op je.”", 3.2, c)],
        [29.0, () => {
          S.stap = 2;
          S.doel = "Loop met Roos mee naar de zaal";
          S.wijs = { x: 19.6, y: 1.7, z: 2.45, txt: "de zaal", tot: 1.6 };
        }],
      ], (dt) => {
        S.D.follow(dt, S.me, { dist: 1.15 });
        S.me.kijk(S.D.x, 1.55, S.D.z, dt, 2);
        S.me.update(dt, { freeze: true });
      });
    },

    // ------------------------------------------------ ninety
    verrassing(S) {
      const f = S.me;
      S.stap = 3;
      S.wijs = null;
      S.doel = "";
      S.deur.zaal2.go(1);
      zeg("Donker.", "“Doe het licht eens aan, Roos.”", 2.4, JIJ);
      const p0 = { x: f.x, z: f.z };
      S.uit = 1;
      const key = ["school", "leger", "marie", "motor", "PARIJS", "KENIA", "JAPAN", "EGYPTE"];
      S.lijst.forEach((o, i) => {
        const q = S.fotos[key[i]];
        o.g.fillStyle = "#c8b898";
        o.g.fillRect(0, 0, 480, 360);
        if (q) o.g.drawImage(q.c, 0, 0);
        o.t.needsUpdate = true;
      });
      const wie = [S.hk, ...S.staf];
      c7.film(S, [
        [2.6, () => (S.dicht = 1)],
        [3.8, () => {
          f.put(15.25, 6.32, 0);
          f.st.visible = false;
          S.feest.visible = true;
          S.volk.all.forEach((g) => (g.on = true));
          wie.forEach((p) => ((p.root.visible = true), (p.y = 0)));
          Object.assign(S.hk, { x: 16.5, z: 5.75, yaw: PI / 2 + 0.6 });
          Object.assign(S.D, { x: 14.0, z: 5.75, yaw: -PI / 2 - 0.5, vx: 0, vz: 0 });
          this.vlammen(S, 90);
          S.dicht = 0;
        }],
        [5.6, () => ((S.uit = 0), zeg("LANG ZAL HIJ LEVEN!", "", 3, "#ffe2a0"), wie.forEach((p) => (p.state = "juich")), S.gast.forEach((g) => (g.pose = "hoera")))],
        [9.0, () => zeg("HENK", "“Negentig! En nog steeds slechter in kaarten dan ik.”", 3)],
        [12.2, () => (wie.forEach((p) => (p.state = "mens")), S.gast.forEach((g) => (g.pose = "staan")), zeg("ROOS", "“Negentig kaarsjes, pap. We hebben de brandweer gebeld.”", 3, "#ffc8d8"))],
        [15.2, () => {
          S.stap = 4;
          S.blaas = { k: 0, n: 0, uit: 0 };
          S.doel = "Hou spatie ingedrukt, laat los om te blazen";
        }],
      ], (dt, T) => {
        S.deur.zaal2.update(dt);
        if (T < 3.8) {
          f.x = c7.lerp(p0.x, 19.6, sm(0.4, 2.8, T));
          f.z = c7.lerp(p0.z, 3.1, sm(1.0, 3.4, T));
          f.kijk(19.6, 1.45, 8, dt, 3);
          S.D.follow(dt, f, { dist: 1.2 });
        } else {
          f.kijk(TAART.x, T < 5.6 ? 1.25 : 1.36, TAART.z, dt, 3);
        }
        f.update(dt, { freeze: true, oy: ZIT * (T > 3.8) });
      });
    },
    vlammen(S, n, t = 0) {
      const q = S.vlam;
      const hs = 0.013;
      for (let i = 0; i < 90; i++) {
        const [x, y, z] = S.ka[i];
        const on = i < n;
        q.setMatrixAt(i, c7.mtx(x + 0.0015 * sin(t * 3 + i), y + 0.071, z, 0, on ? new c7.T.Vector3(0.0048, hs, 0.0048) : new c7.T.Vector3(1e-5, 1e-5, 1e-5)));
      }
      q.instanceMatrix.needsUpdate = true;
      S.kl.intensity = (n / 90) * 5;
      S.nv = n;
    },
    blazen(dt, S, t) {
      const b = S.blaas;
      const f = S.me;
      f.kijk(TAART.x, 1.2, TAART.z, dt, 3);
      f.update(dt, { freeze: true, oz: -0.30 * b.k, oy: ZIT - 0.06 * b.k });
      if (b.weg > 0) {
        const m = min(b.weg, dt * 40);
        b.weg -= m;
        b.uit = min(90, b.uit + m);
        if (b.weg <= 0) this.geblazen(S);
      } else if (!b.klaar) {
        if (G.held.action) b.k = min(1, b.k + dt / 1.7);
        else if (b.k > 0.12) {
          b.weg = 40 * b.k;
          b.n++;
          zeg("FFFFFFFF…", "", 1, "#dfe8f0");
          b.k = 0;
        } else b.k = 0;
      }
      b.k = b.weg > 0 ? c7.ease(b.k, 0, 5, dt) : b.k;
      this.vlammen(S, Math.round(90 - b.uit), t);
    },
    geblazen(S) {
      const b = S.blaas;
      const over = Math.round(90 - b.uit);
      if (over <= 0 || b.n >= 3) {
        b.klaar = 1;
        S.doel = "";
        c7.film(S, [
          [0.2, () => over > 0 && zeg("IEDEREEN", "“Wij helpen wel even!” FFFFFFF…", 2)],
          [2.4, () => (zeg("HOERA!", "", 2, "#ffe2a0"), S.gast.forEach((g) => (g.pose = "hoera")), [S.hk, ...S.staf].forEach((p) => (p.state = "juich")))],
          [5.0, () => this.henk(S)],
        ], (dt, T) => {
          b.uit = min(90, b.uit + dt * 45 * (T > 0.8));
          this.vlammen(S, Math.round(90 - b.uit), S.t);
          S.me.kijk(TAART.x, 1.25, TAART.z, dt, 2);
          S.me.update(dt, { freeze: true, oy: ZIT });
        });
      } else zeg(b.n === 1 ? "Pfff." : "Poeh.", `Nog ${over}. Je longen zijn ook negentig.`, 2.4, "#c8d8e8");
    },
    henk(S) {
      S.stap = 5;
      S.gast.forEach((g) => (g.pose = "staan"));
      for (const p of [S.hk, ...S.staf]) p.state = "mens";
      c7.praat(S, { wie: "HENK, fluistert", zin: "“Psst. Het raam van het washok staat open. Zullen we?”", keuze: ["“Waarheen dan?”", "“Nee Henk. Ik ben al thuis.”"], op: (i) => this.thuis(S, i !== 1) });
    },
    thuis(S, om) {
      const l = [];
      let t = 0.1;
      const z = (w, s, d, c) => (l.push([t, () => zeg(w, s, d, c)]), (t += d + 0.4));
      if (om) z("HENK", "“Naar huis, natuurlijk!”", 2.2), z("JIJ", "kijkt de zaal rond. “Henk… ik bén al thuis.”", 3.6, JIJ);
      else z("HENK", "“…Mooi. Want ik heb die taart nog niet op.”", 2.8);
      l.push([t, () => {
        S.babyK = 1;
        S.D.vast = 1;
      }]);
      t += 1.6;
      z("ROOS", "“Pap? Er is nog iemand. Dit is Bram. Drie weken oud.”", 3.4, "#ffc8d8");
      z("ROOS", "“Je achterkleinkind.”", 2.6, "#ffc8d8");
      z("JIJ", "“Dag Bram.”", 2.4, JIJ);
      z("JIJ", "“De moeilijkste race heb jij al gewonnen, jongen.”", 3.6, JIJ);
      z("HENK", "“Volgend jaar honderd, hè?”", 2.2);
      z("JIJ", "“Eenennegentig, Henk.”", 2.4, JIJ);
      l.push([t, () => (S.dicht = 1)]);
      z("Buiten wordt het licht.", "Je hoeft nergens heen.", 3.2, "#ffe2a0");
      l.push([t, () => ((S.stap = 6), L.win(0.4))]);
      const D = S.D;
      c7.film(S, l, (dt) => {
        const f = S.me;
        if (S.babyK) {
          const gx = 14.02, gz = 5.95;
          const d = hypot(gx - D.x, gz - D.z);
          const v = min(0.8, d * 2);
          if (d > 0.04) (D.x += ((gx - D.x) / d) * v * dt), (D.z += ((gz - D.z) / d) * v * dt);
          D.vel = v;
          D.ph += (v / 0.72) * PI * dt;
          D.yaw += c7.turnTo(D.yaw, atan2(-(f.x - D.x), -(f.z - D.z))) * min(1, dt * 4);
          D.draag = 1;
          S.babyK = min(1, S.babyK + dt);
        }
        f.kijk(S.babyK ? D.x : S.hk.x, S.babyK ? 1.70 : 1.5, S.babyK ? D.z : S.hk.z, dt, 2);
        f.update(dt, { freeze: true, oy: ZIT });
      });
    },

    // ------------------------------------------------
    mensen(dt, S, t) {
      if (S.feest.visible) {
        for (const p of [S.hk, ...S.staf]) {
          p.vel = 0;
          if (p === S.hk) p.yaw += c7.turnTo(p.yaw, atan2(-(S.me.x - p.x), -(S.me.z - p.z))) * min(1, dt * 3);
          p.pose(dt);
          p.place();
        }
        if (S.stap >= 3) {
          const D = S.D;
          if (!S.babyK) (D.vel = 0), (D.yaw += c7.turnTo(D.yaw, atan2(-(S.me.x - D.x), -(S.me.z - D.z))) * min(1, dt * 3));
          D.pose(dt);
          D.place();
          if (S.babyK) {
            S.baby.visible = true;
            const s = sin(D.yaw), c = cos(D.yaw);
            S.baby.position.set(D.x - s * 0.335, 1.325 + 0.006 * sin(t * 1.8), D.z - c * 0.335);
            S.baby.rotation.set(0.75, D.yaw + PI, 0.12, "YXZ");
            S.baby.scale.setScalar(0.56);
          }
        }
        S.volk.draw(t);
      }
      if (S.cp >= 5 || S.stap >= 3) {
        const o = S.babyK || S.stap < 3 ? S.D : S.hk;
        const near = S.stap === 1 || S.film || S.stap === 5;
        S.gl.position.set(c7.lerp(S.me.x, o.x, 0.35) + 0.25, 1.95, c7.lerp(S.me.z, o.z, 0.35) + 0.2);
        S.gl.intensity = c7.ease(S.gl.intensity, near && !S.uit ? 2.2 : 0, 3, dt);
      }
      const w = S.uit ? 0.05 : S.stap >= 4 && S.blaas && !S.blaas.klaar ? 0.42 : S.stap >= 3 ? 0.95 : 1;
      S.lk2.value = c7.ease(S.lk2.value, S.lk0 * w, 5, dt);
    },
    idle(t, S, dt) {
      if (S.im >= 0 || !S.me?.st) this.reset(S);
      S.me.st.visible = false;
      S.me.rig.position.set(2.2 + 1.2 * sin(t * 0.07), 1.5, 1.2);
      S.me.rig.rotation.set(0, -PI / 2 + 0.05 * sin(t * 0.2), 0);
      S.cam.rotation.set(0, 0, 0);
      S.D.root.visible = true;
    },
    update(dt, S, t) {
      if (S.im >= 0) return c7.TOEN[S.im].update(dt, S, t);
      const f = S.me;
      f.st.visible = S.stap < 3;
      if (S.stap === 4) this.blazen(dt, S, t);
      else {
        if (S.stap === 5) f.kijk(S.hk.x, 1.5, S.hk.z, dt, 2);
        const zit = S.stap < 3 && c7.rolzit(dt, S, 1.48);
        const vast = zit || !!S.praat || S.stap === 1 || S.stap === 5;
        f.update(dt, { freeze: vast, tk: 0.85, rust: f.v > 0.3 ? -0.03 : 1, adem: zit ? 0.12 : 0, ...(S.stap === 5 ? { oy: ZIT } : {}) });
        if (S.stap === 1) {
          f.kijk(S.D.x, 1.55, S.D.z, dt, 2);
          if (!S.praat && (S.vrT -= dt) < 0) S.vr >= 10 ? this.vraag2(S) : this.vraag1(S);
        }
        if (S.stap < 3) {
          const D = S.D;
          const i = S.cp;
          if (S.stap === 2) D.follow(dt, f, { dist: 1.2 });
          else if (S.stap === 1) D.follow(dt, f, { dist: 1.3 });
          else if (!i) {
            // she stands at the far end and watches you
            if (hypot(D.x - f.x, D.z - f.z) < 9) D.follow(dt, f, { dist: 7 });
            else (D.vel = c7.ease(D.vel || 0, 0, 5, dt)), (D.yaw = PI / 2), D.pose(dt), D.place();
            c7.once(S, "wie", "Aan het eind van de gang staat iemand", "Ze kijkt. Ze zegt niets. Dat is nieuw.", 4, "#a8c8d8");
          } else D.follow(dt, f, { dist: 5.2 - i * 0.8 });
        }
      }
      this.mensen(dt, S, t);
    },
    film(dt, S, t) {
      if (S.im >= 0) {
        // the memory goes on by itself, you only watch
        const h = { ...G.held };
        for (const k in G.held) G.held[k] = false;
        c7.TOEN[S.im].update(dt, S, t);
        Object.assign(G.held, h);
      } else this.mensen(dt, S, t);
    },
    after(dt, S) {
      if (S.im < 0) this.mensen(dt, S, S.t);
    },
    action(S) {
      if (S.im >= 0) return c7.TOEN[S.im].action ? c7.TOEN[S.im].action(S) : false;
      if (S.stap === 4) return true;
      return c7.rolzitActie(S);
    },
    key(S, code) {
      return S.im >= 0 && !S.film ? c7.TOEN[S.im].key?.(S, code) : false;
    },
    over(ctx, S, t) {
      this.hud.adem = S.im < 0 && S.stap < 3;
      if (S.im >= 0) return c7.TOEN[S.im].over?.(ctx, S, t);
      S.foto1T = c7.ease(S.foto1T || 0, S.foto1, 4, 0.016);
      if (S.foto1T > 0.01) c7.polaroid(ctx, S.fotos.motor || { c: document.createElement("canvas"), txt: "Zomer ’75. Met papa naar zee." }, G.W - 262, 74 + 420 * (1 - S.foto1T), 214, 0.03 + 0.008 * sin(t * 0.9));
      const b = S.blaas;
      if (S.stap === 4 && b && !S.film) {
        H.bar(ctx, G.W / 2 - 80, G.H - 66, 160, "LUCHT", b.k, "#a8d8f0");
        H.text(ctx, `${S.nv} kaarsjes`, G.W / 2, 58, 18, "#ffe2a0", "center", 800);
      }
      if (S.zit && S.stap < 3) H.hint(ctx, "Even uitblazen…");
    },
    status: () => "",
  }));
})();
