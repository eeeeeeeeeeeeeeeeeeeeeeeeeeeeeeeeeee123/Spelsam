// Chapter 11: room 12, an ordinary morning. Your daughter brings the photo album. Plays by itself, before the first level.
// The room comes back in the last level (licht.js), on the evening of your hundredth birthday.
(() => {
  const c7 = G.c7;
  const H = c7.hud;
  const { sin, PI, abs, min, max, hypot, atan2 } = Math;
  const sm = c7.smooth;
  const ROOS = "#ffc8d8", JIJ = "#ffffff";
  const zeg = (w, z, s = 2.6, c = "#ffd98a") => H.say(w, z, s * 1000, c);

  // the album, open: pages that curl a little; album.scherp(f) redraws it, f(i) = how sharp photograph i is
  c7.album3d = (S) => {
    const { T, doek } = c7.toenHulp(S);
    const g = new T.Group();
    const o = doek(1200, 800);
    const pg = S.track(new T.PlaneGeometry(0.6, 0.4, 24, 1));
    const p = pg.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const x = abs(p.getX(i)) / 0.3;
      p.setZ(i, 0.022 * sin(min(1, x * 3) * PI * 0.5) * (1 - x * 0.75));
    }
    pg.computeVertexNormals();
    const bl = new T.Mesh(pg, S.track(new T.MeshStandardMaterial({ map: o.t, roughness: 0.75, emissive: 0xffffff, emissiveMap: o.t, emissiveIntensity: 0.1 })));
    bl.rotation.x = -PI / 2;
    bl.position.y = 0.012;
    const kaft = new T.Mesh(S.track(new T.BoxGeometry(0.63, 0.012, 0.43)), c7.paintMat([0.16, 0.035, 0.03], 0.6));
    for (const m of [bl, kaft]) (m.castShadow = m.receiveShadow = true), g.add(m);
    S.scene.add(g);
    g.scherp = (f) => {
      G.c11bladen(o.g, 1200, 800, f);
      o.t.needsUpdate = true;
    };
    return g;
  };
  // Roos walks to a place, or stands and looks at somebody
  c7.naarPlek = (D, x, z, dt, kijk, vm = 1.05) => {
    const d = hypot(x - D.x, z - D.z);
    const v = d > 0.03 ? min(vm, d * 2.2) : 0;
    D.vel = c7.ease(D.vel || 0, v, 6, dt);
    if (d > 0.03) (D.x += ((x - D.x) / d) * v * dt), (D.z += ((z - D.z) / d) * v * dt);
    const w = v > 0.3 ? atan2(-(x - D.x), -(z - D.z)) : atan2(-(kijk.x - D.x), -(kijk.z - D.z));
    D.yaw += c7.turnTo(D.yaw, w) * min(1, dt * 4.5);
    D.ph += (D.vel / 0.72) * PI * dt;
    D.pose(dt);
    D.place();
    return d;
  };
  c7.KAMERNEED = { tex: c7.HUISTEX, packs: [...c7.HUISPAK, "b_school"] };

  const LAP = { x: 1.42, y: 0.70, z: 4.42 };
  const L = (G.c11voor = c7.level({
    title: "Kamer 12",
    intro: "",
    needs: { tex: [...c7.HUISTEX, "grass", "asphalt", "dirt", "bark"], packs: c7.KAMERNEED.packs, sky: "z_lente" },
    fov: 62,
    near: 0.04,
    far: 400,
    build(S) {
      c7.light(S, { sky: "z_lente", density: 0.0014, sunI: 2.4, envI: 0.95, expo: 1.05, shadowSize: 20, rot: 0.8 });
      S.tint = [1.04, 1.0, 0.94];
      S.sat = 0.92;
      c7.avondrood(S, { bounds: [-1, -14, 40, 12], buiten: false });
      c7.deuren(S, ["d14"], ["d12", "d11", "d13", "d15"]);
      S.nav = new c7.Nav([], [-1, -14, 40, 12]); // you sit in the armchair
      S.boek = c7.album3d(S);
      S.boek.scherp(() => 0);
      S.boek.position.set(LAP.x, LAP.y, LAP.z);
      S.boek.rotation.set(0.12, -PI / 2 + 0.25, 0, "YXZ");
      S.me = new c7.Opa(S, { x: 0.98, z: 4.5, yaw: -PI / 2, waas: 0.22, eye: 1.16, floor: () => 0 });
      S.D = new c7.Person(S, "mens_directeur", { state: "mens" });
      this.reset(S);
    },
    reset(S) {
      Object.assign(S, { film: null, dicht: 0, stap: 0, ended: null, waas: 0.22, weg: 0 });
      c7.post.u.fade.value = 1;
      S.me.put(0.98, 4.5, -PI / 2);
      Object.assign(S.D, { x: 1.35, z: 1.3, y: 0, yaw: PI, vel: 0, hurk: 0, draag: 0, kan: 0 });
      S.boek.visible = false;
      S.deur.d12.set(0);
    },
    begin(S) {
      const R = "ROOS";
      c7.film(S, [
        [0.8, () => zeg("Kamer 12", "Je bent eenennegentig. Het is ochtend. Of middag.", 3.4, "#a8c8d8")],
        [4.6, () => (zeg("Klop klop.", "", 1.4, "#e8e4dc"), S.deur.d12.go(1), (S.stap = 1))],
        [7.6, () => zeg("EEN MEVROUW", "“Goedemorgen, pap.”", 2.6)],
        [10.6, () => zeg("JIJ", "“Goedemorgen, mevrouw. Zoekt u iemand?”", 3, JIJ)],
        [14.6, () => zeg("EEN MEVROUW", "“…Ja. Al een tijdje.”", 3)],
        [18.4, () => zeg(R, "“Ik ben Roos. Geeft niet. Gisteren wist je het ook niet.”", 3.6, ROOS)],
        [22.6, () => zeg(R, "“De dokter zegt dat je hoofd de foto's kwijtraakt. Eén voor één. Dementie, heet het.”", 4.4, ROOS)],
        [27.4, () => zeg("JIJ", "“Welke foto's?”", 2, JIJ)],
        [29.4, () => (S.stap = 2)],
        [30.6, () => ((S.boek.visible = true), zeg(R, "“Deze. Je hele leven zit erin.”", 3, ROOS))],
        [34.2, () => zeg("JIJ", "“Ze zijn wazig.”", 2.2, JIJ)],
        [36.8, () => zeg(R, "“Ja. Maar ze zitten er nog. Kom. We beginnen bij het begin.”", 3.8, ROOS)],
        [40.2, () => (S.weg = 0.001)],
        [42.4, () => L.win(0.1)],
      ]);
    },
    kamer(dt, S) {
      const D = S.D, f = S.me;
      S.deur.d12.update(dt);
      if (S.stap === 0) c7.naarPlek(D, 1.35, 1.3, dt, { x: 1.35, z: 5 });
      else {
        if (!S.kan && D.z > 2.9) S.kan = 1;
        if (S.stap === 1 && !S.kan) c7.naarPlek(D, 1.35, 3.0, dt, f);
        else c7.naarPlek(D, S.stap === 2 ? 1.98 : 2.15, S.stap === 2 ? 4.12 : 3.72, dt, f);
      }
      D.hurk = c7.ease(D.hurk || 0, S.stap === 2 ? 0.95 : 0, 2.6, dt);
      if (S.boek.visible) f.kijk(LAP.x + 0.2, 0.80, LAP.z - 0.1, dt, 1.6);
      else if (S.stap) f.kijk(D.x, 1.5 - 0.35 * D.hurk, D.z, dt, 2.2);
      else f.kijk(3.4, 1.0, 5.6 + 0.5 * sin(S.t * 0.4), dt, 0.8);
      f.update(dt, { freeze: true });
      if (S.weg) (S.weg = min(1, S.weg + dt / 1.9)), c7.flash(1, 0.97, 0.9, sm(0, 1, S.weg));
    },
    idle(t, S, dt) {
      this.kamer(dt, S);
    },
    update(dt, S) {
      c7.oogDicht(dt, S);
      c7.filmLoop(dt, S);
      this.kamer(dt, S);
    },
    after(dt, S) {
      S.weg = max(S.weg, 0.6);
      this.kamer(dt, S);
    },
    action(S) {
      if (S.t > 1.2) L.win(0.05);
    },
    draw(ctx) {
      H.hint(ctx, "spatie = overslaan");
    },
    status: () => "",
    stop() {
      if (c7.post.u) c7.post.u.waas.value = 0;
    },
  }));
})();
