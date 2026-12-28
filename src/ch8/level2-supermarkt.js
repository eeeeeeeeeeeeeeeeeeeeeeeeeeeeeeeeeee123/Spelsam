// Chapter 8, level 2 (62 years): shopping in a dark supermarket full of zombies.
(() => {
  const c7 = G.c7;
  const H = c7.hud;
  const R = Math.random;
  const PI = Math.PI;
  const LIST = [
    ["bonen", "Bonen in blik", 1.7, 0.6],
    ["water", "Flessen water", 1.2, 0.5],
    ["brood", "Brood", 1.6, 0.6],
    ["pillen", "Pillen voor je hart", 2.2, 0.6],
    ["hagel", "Hagelslag (moet van Henk)", 1.6, 0.6],
  ];

  G.c8level2 = c7.fpsLevel({
    title: "Level 2: Eten halen in het donker (62 jaar)",
    intro: `Het eten is op. Jij gaat de supermarkt in, Henk houdt buiten de kar vast. Alles op het <b>boodschappenlijstje</b> moet mee.<br>
      Zombies horen en zien slecht: houd <b>B</b> (of <b>C</b>) in om te <b>sluipen</b>, <b>Shift</b> = rennen maar dat maakt lawaai.<br>
      <b>G</b> = blikje gooien om ze weg te lokken · <b>F</b> = zaklamp aan/uit (in je lamplicht worden ze wakker!) · <b>spatie</b> = slaan.`,
    next: "c8level3",
    needs: { tex: ["z_lino", "z_stuc", "z_plafond", "z_baksteen", "concrete", "fabric", "wood", "leather"], packs: ["z_level2", "z_los", "z_wapens", "z_bloed", "z_kassa", "z_zakenman", "z_loopster", "z_dikke", "z_arbeider"] },
    far: 90,

    build(S) {
      c7.indoor(S, { density: 0.016, fog: [0.006, 0.008, 0.012], expo: 1.9, sat: 0.95 });
      c7.house(S, "z_level2", {});
      S.gore = new c7.Gore(S);
      S.horde = new c7.Horde(S, { blob: true, dmg: 14, maxAttack: 2 });
      S.me = new c7.Fps(S, { arms: ["stok"], extra: ["lamp"], lamp: 30, heal: 5 });
      S.loot = new c7.Loot(S);
      S.items = LIST.map(([m, name, scale, up]) => {
        const [x, z] = S.spots.lijst[m];
        const it = { name, x, z, got: false };
        S.loot.add({ model: m, x, z, up, scale, r: 1.25, got: () => this.got(S, it) });
        return it;
      });
      S.cansL = [[5.9, -13.0], [20.3, -12.6], [10.0, -24.6], [27.5, -19.0]].map(([x, z]) => S.loot.add({ model: "blikje", x, z, up: 0.4, scale: 1.4, col: [0.2, 0.3, 0.5], got: () => ((S.cans += 2), H.say("+2 blikjes", "Gooien met G", 1200, "#bfe0ff")) }));
      S.kits = [[28.6, -14.8], [18.6, -26.4]].map(([x, z]) => S.loot.add({ model: "ehbo", x, z, up: 0.5, col: [0.5, 0.2, 0.18], got: () => ((S.me.hp = Math.min(100, S.me.hp + 50)), H.say("EHBO-koffer", "+50 gezondheid", 1200, "#9fe8a8")) }));
      S.can = c7.thing(S, "z_los", "blikje", 0, -5, 0);
      S.red = new c7.T.PointLight(0xff2010, 0, 26, 1.1);
      S.scene.add(S.red);
      this.reset(S);
      c7.roomEnv(S, 14.8, 1.5, -6.5, 1);
    },

    reset(S) {
      const Z = S.horde;
      Z.clear();
      S.gore.clear();
      S.loot.reset();
      const P = S.spots.start;
      S.me.put(P[0], P[1], P[2]);
      S.items.forEach((i) => (i.got = false));
      Object.assign(S, { cans: 4, fly: null, lures: [], alarm: 0, step: 0, noise: 0 });
      S.red.intensity = 0;
      const W = [["kassa", 10.0, -9.2], ["kassa", 6.2, -14.6], ["zakenman", 13.3, -11.0], ["loopster", 13.2, -19.4], ["arbeider", 16.8, -14.4], ["dikke", 20.2, -17.0], ["zakenman", 23.8, -9.6], ["kassa", 25.6, -17.4], ["loopster", 3.4, -18.4], ["arbeider", 27.6, -10.6], ["zakenman", 9.8, -20.0], ["kassa", 12.2, -2.2], ["arbeider", 16.0, -27.4], ["kassa", 11.6, -26.6], ["zakenman", 22.6, -6.3]];
      for (const [n, x, z] of W) Z.add(n, { x, z, yaw: R() * 6.28, hp: n === "dikke" ? 200 : 95, speed: n === "loopster" ? 1.25 : 0.85 + R() * 0.3, see: 2.3, sus: 0, dmg: n === "dikke" ? 18 : 13, r: n === "dikke" ? 0.42 : 0.3 });
      this.doel(S);
      S.goalFor = null;
      S.onDead = c7.bitten(L, ["Jij stond op hún boodschappenlijstje.", "Schoonmaakploeg naar gangpad drie…", "Henk staat nog steeds buiten te wachten."]);
    },
    // the arrow points at the closest thing you still need
    doel(S) {
      const l = S.items.filter((i) => !i.got).sort((a, b) => Math.hypot(a.x - S.me.x, a.z - S.me.z) - Math.hypot(b.x - S.me.x, b.z - S.me.z));
      S.goal = l.length ? { x: l[0].x, z: l[0].z, label: l[0].name.split(" (")[0] } : { x: S.spots.uit[0], z: S.spots.uit[1], label: "De uitgang!" };
    },
    got(S, it) {
      it.got = true;
      const n = S.items.filter((i) => !i.got).length;
      H.say(it.name, n ? `Nog ${n} ${n === 1 ? "ding" : "dingen"} op het lijstje` : "", 1700, "#ffd98a");
      this.doel(S);
      if (!n) {
        S.step = 1;
        S.alarm = 0.01;
        S.lures = [];
        H.say("HET ALARM GAAT AF!", "Rennen (Shift)! Naar de uitgang!", 3000, "#ff7a5a");
        for (const q of S.horde.all) ((q.awake = true), (q.lure = null));
        for (const [x, z] of [[2.2, -3.4], [27, -7]]) S.horde.add("kassa", { x, z, hp: 95, speed: 1.0, awake: true });
      }
    },
    begin() {
      H.say("Zachtjes doen…", "Houd B in om te sluipen", 2800);
    },
    gadget(S) {
      const f = S.me;
      if (S.fly || f.dead) return;
      if (!S.cans) return void H.say("Geen blikjes meer", "", 900);
      S.cans--;
      const w = S.nav.ray(f.x, f.z, -Math.sin(f.yaw), -Math.cos(f.yaw), 9);
      const d = w ? Math.max(0.5, w.t - 0.5) : 9;
      S.fly = { t: 0, T: 0.35 + d * 0.06, x: f.x, z: f.z, d, a: f.yaw };
    },

    update(dt, S, t) {
      const f = S.me;
      const Z = S.horde;
      S.lk.value = Math.sin(t * 41) * Math.sin(t * 11.3) > 0.8 ? 0.7 : 1;
      f.update(dt);
      // how much noise you make, and who hears it
      const want = f.run ? 9 : f.sneak || f.v < 0.4 ? 0 : 3.6;
      S.noise = c7.ease(S.noise, f.swing > 0 ? Math.max(want, 4) : want, 5, dt);
      const fx = -Math.sin(f.yaw);
      const fz = -Math.cos(f.yaw);
      for (const q of Z.all) {
        const dx = q.x - f.x;
        const dz = q.z - f.z;
        const l = Math.hypot(dx, dz);
        if (q.awake) {
          // out of sight, out of mind
          q.lost_ = l > 9 && !S.alarm && !S.nav.clear(q.x, q.z, f.x, f.z) ? (q.lost_ || 0) + dt : 0;
          if (q.lost_ > 5) ((q.awake = false), (q.state = "idle"), (q.sus = 0), (q.wait = 0));
          continue;
        }
        let k = 0;
        if (l < S.noise) k += 0.9 * (1 - (l / S.noise) * 0.5);
        if (f.lampOn && l < 10 && (dx * fx + dz * fz) / l > 0.93 && S.nav.clear(f.x, f.z, q.x, q.z)) k += 0.42;
        q.sus = c7.clamp(q.sus + (k > 0 ? k : -0.35) * dt, 0, 1.2);
        if (q.sus >= 1) ((q.awake = true), (q.lure = null));
      }
      for (const u of S.lures) u.t -= dt;
      S.lures = S.lures.filter((u) => u.t > 0 || Z.all.forEach((q) => q.lure === u && ((q.lure = null), S.alarm || ((q.awake = false), (q.state = "idle"), (q.sus = 0)))));
      if (S.fly) {
        const b = S.fly;
        b.t += dt;
        const k = Math.min(1, b.t / b.T);
        const x = b.x - Math.sin(b.a) * b.d * k;
        const z = b.z - Math.cos(b.a) * b.d * k;
        S.can.position.set(x, 1.4 * (1 - k * k) + Math.sin(k * PI) * 0.9 + 0.05, z);
        S.can.rotation.set(b.t * 14, b.t * 5, 0);
        if (k >= 1) {
          S.can.rotation.set(PI / 2, 0, 1);
          S.fly = null;
          const u = { x, z, t: 8, d: new Uint16Array(S.nav.nx * S.nav.nz) };
          S.nav.field(x, z, u.d);
          S.lures.push(u);
          let n = 0;
          for (const q of Z.all) if (Math.hypot(q.x - x, q.z - z) < 12 && Math.hypot(q.x - f.x, q.z - f.z) > 2.2) ((q.lure = u), (q.awake = true), n++);
          H.say("KLENG!", n ? `${n} zombie${n > 1 ? "s" : ""} ${n > 1 ? "gaan" : "gaat"} kijken` : "Niemand hoort het", 1300, "#bfe0ff");
        }
      }
      Z.update(dt, f);
      S.gore.update(dt);
      S.loot.update(dt, t);
      if (S.alarm) {
        S.alarm += dt;
        S.red.position.set(f.x, 3.2, f.z - 2);
        S.red.intensity = 26 * Math.max(0, Math.sin(S.alarm * 7));
      } else if ((S.nt = (S.nt || 0) - dt) < 0) {
        S.nt = 2;
        const g = S.goal;
        this.doel(S);
        if (g && g.x === S.goal.x && g.z === S.goal.z) S.goal = g;
      }
      if (S.step === 1 && Math.hypot(f.x - S.spots.uit[0], f.z - S.spots.uit[1]) < 1.4) {
        S.step = 2;
        H.say("Alles binnen!", "Henk: “Zit er ook pure hagelslag bij?”", 3000, "#ffd98a");
        c7.flash(0.1, 0.15, 0.3, 0.8);
        S.flashSpeed = 0.5;
        L.win(2.2);
      }
    },
    after(dt, S) {
      S.me.update(dt, { freeze: true });
      S.horde.update(dt * 0.5, S.me.dead ? null : S.me);
      S.gore.update(dt);
    },
    idle(t, S, dt) {
      const f = S.me;
      f.v = 0;
      f.yaw = Math.sin(t * 0.3) * 0.4;
      f.apply(dt);
      S.horde.all.forEach((q) => (q.pose(dt), q.place()));
    },
    over(ctx, S) {
      const f = S.me;
      H.panel(ctx, G.W - 172, 14, 160, 26 + LIST.length * 16, 0.55);
      H.text(ctx, "BOODSCHAPPEN", G.W - 162, 29, 10, "#ffd98a", "left", 800);
      S.items.forEach((it, i) => H.text(ctx, (it.got ? "✓ " : "○ ") + it.name.split(" (")[0], G.W - 162, 46 + i * 16, 11, it.got ? "#8fdc9a" : "#e8e4dc", "left", 600));
      H.bar(ctx, 20, 66, 110, "LAWAAI", S.noise / 9, S.noise > 5 ? "#ff7a5a" : S.noise > 1 ? "#ffd98a" : "#7ad08a", false);
      H.panel(ctx, 12, 88, 100, 24, 0.5);
      H.text(ctx, `Blikjes (G): ${S.cans}`, 20, 104, 11, "#fff", "left", 700);
      if (f.sneak) H.text(ctx, "sluipen…", G.W / 2, G.H - 16, 12, "#bfe0ff");
      // question marks over the heads of those who start to notice you
      const v = (S.v3 ||= new c7.T.Vector3());
      for (const q of S.horde.all) {
        const s = q.awake ? (q.lure ? 0 : 1) : q.sus;
        if (s < 0.12) continue;
        v.set(q.x, q.y + 2.05, q.z).project(S.cam);
        if (v.z > 1 || Math.abs(v.x) > 1 || Math.hypot(q.x - f.x, q.z - f.z) > 13) continue;
        if (q.awake && !S.nav.clear(f.x, f.z, q.x, q.z)) continue;
        H.text(ctx, q.awake ? "!" : "?", ((v.x + 1) / 2) * G.W, ((1 - v.y) / 2) * G.H, 16 + s * 6, q.awake ? "#ff5a48" : "#ffd98a", "center", 900);
      }
    },
    hud: {},
    status: (S) => (S.step ? "🚨 Naar de uitgang!" : `🛒 ${S.items.filter((i) => i.got).length} / ${S.items.length} boodschappen`),
  });
  const L = G.c8level2;
})();
