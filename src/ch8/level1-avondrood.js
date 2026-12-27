// Chapter 8, level 1 (61 years): the flu jab in the old people's home goes horribly wrong.
(() => {
  const c7 = G.c7;
  const H = c7.hud;
  const R = Math.random;
  const PI = Math.PI;
  const OLD = ["opa", "oma", "oma", "opa", "zuster"];

  G.c8level1 = c7.fpsLevel({
    title: "Level 1: De griepprik gaat mis (61 jaar)",
    intro: `Na die wingsuitvlucht vond je familie je een gevaar voor jezelf. Je woont nu in <b>Huize Avondrood</b>. Vanmorgen kreeg iedereen de griepprik. Jij sliep uit. Nu gromt er iets op de gang…<br>
      <b>↑ ↓</b> lopen · <b>← →</b> draaien · <b>A / D</b> opzij · <b>spatie</b> = slaan met je wandelstok.<br>
      Of klik in het beeld en kijk rond met de <b>muis</b>. Zoek je vriend <b>Henk</b>, pak de <b>sleutels</b> en ga naar buiten!`,
    next: "c8level2",
    needs: { tex: ["z_lino", "z_behang", "z_stuc", "z_tegel", "z_plafond", "fabric", "wood", "leather", "concrete"], packs: ["z_level1", "z_los", "z_wapens", "z_bloed", "z_opa", "z_oma", "z_zuster", "z_broeder", "z_henk", "z_dikke"] },
    far: 120,

    build(S) {
      c7.indoor(S, { density: 0.012, fog: [0.010, 0.011, 0.010], expo: 1.9 });
      c7.house(S, "z_level1", {});
      const P = S.spots;
      S.gore = new c7.Gore(S);
      S.horde = new c7.Horde(S, { blob: true, dmg: 11, maxAttack: 2, reach: 1.4 });
      S.horde.onKill = () => S.onKill?.();
      S.me = new c7.Fps(S, { arms: ["stok"], extra: ["lamp"], lamp: 26, lampOff: true, x: P.start[0], z: P.start[1], yaw: P.start[2] });
      S.me.heal = 7;
      const D = P.deuren;
      S.doors = {
        d11: new c7.Door(S, { x: 3.5, z: D.d11[1], ang: 1.8 }),
        d16: new c7.Door(S, { x: 10.0, z: D.d16[1], ang: -1.8, speed: 5 }),
        d18: new c7.Door(S, { x: 18.4, z: D.d18[1], ang: -1.7 }),
        hal: new c7.Door(S, { x: 27.35, z: D.hal[1], w: 1.8, double: true, model: "deur_glas", ang: 1.6 }),
        uit: new c7.Door(S, { x: 27.5, z: D.uit[1], w: 2.2, double: true, model: "deur_glas", ang: 1.6 }),
      };
      S.loot = new c7.Loot(S);
      const heal = () => {
        S.me.hp = Math.min(100, S.me.hp + 50);
        H.say("EHBO-koffer", "+50 gezondheid", 1300, "#9fe8a8");
      };
      for (const [x, z] of P.ehbo) S.loot.add({ model: "ehbo", x, z, up: 0.5, got: heal, col: [0.5, 0.2, 0.18] });
      S.key = S.loot.add({ model: "sleutel", x: P.sleutel[0], z: P.sleutel[1], up: 0.95, scale: 2.2, r: 1.5, got: () => S.gotKey() });
      S.torch = S.loot.add({ model: "zaklamp", x: P.sleutel[0] - 0.8, z: P.sleutel[1] + 0.1, up: 0.9, scale: 1.3, r: 1.6, got: () => ((S.hasLamp = true), S.me.light(true)) });
      S.henk = new c7.Friend(S, "henk", { x: P.henk[0], z: P.henk[1], dist: 1.7 });
      S.nav.boxes.forEach((b, i) => (b.id = i));
      this.reset(S);
      c7.roomEnv(S, 14, 1.4, 1.2, 1);
    },

    reset(S) {
      const P = S.spots;
      const Z = S.horde;
      Z.clear();
      S.gore.clear();
      S.loot.reset();
      S.hasLamp = false;
      S.me.put(P.start[0], P.start[1], P.start[2]);
      for (const d of Object.values(S.doors)) d.set(0);
      Object.assign(S.henk, { x: P.henk[0], z: P.henk[1], yaw: 0, vx: 0, vz: 0, state: "mens", with: false });
      S.dark = 0;
      S.lk.value = 1;
      S.step = 0;
      S.scare = {};
      S.talk = 0;
      S.goal = { x: 18.4, z: 1.6, label: "Kamer van Henk (18)" };
      const add = (n, x, z, o = {}) => Z.add(n, { x, z, hp: 78, speed: 0.62 + R() * 0.25, yaw: R() * 6, ...o });
      add("oma", 6.4, 1.3, { yaw: -PI / 2 + PI, see: 5.5, speed: 0.5 });
      add("opa", 6.9, 5.2, { see: 4 }); // in the open room next door
      add("oma", 6.6, -2.4, { see: 4 });
      add("opa", 11.6, 1.0, { see: 6 });
      add("zuster", 15.2, 5.0, { see: 4.5 });
      add("opa", 3.4, -1.6, { state: "bons", yaw: PI, hp: 60, door: "d11" });
      add("oma", 10.0, 3.3, { state: "bons", yaw: 0, hp: 60, door: "d16", speed: 1.0 });
      for (const [n, dx, dz] of [["opa", -0.55, 0], ["zuster", 0.1, -0.1], ["oma", 0.75, 0.05]]) add(n, 18.4 + dx, 1.85 + dz, { state: "bons", yaw: PI, henk: true, hp: 70 });
      for (const [n, x, z] of [["opa", 12.4, -4.6], ["oma", 16.9, -4.2], ["oma", 19.8, -5.6], ["broeder", 14.4, -7.8], ["opa", 17.8, -7.9]]) add(n, x, z, { see: 6, zaal: true });
      add("zuster", 27.2, -5.5, { see: 7, yaw: PI });
      add("oma", 25.0, -4.6, { see: 4 });
      for (const [n, x, z] of [["dikke", 27.4, -19.6], ["opa", 24.6, -18.2], ["oma", 30.6, -17.4], ["zuster", 30.0, -21.4], ["opa", 23.6, -21.6]]) add(n, x, z, { see: 8, hal: true, ...(n === "dikke" ? { hp: 210, r: 0.42, speed: 0.55, dmg: 15, scale: 1.04 } : {}) });
      S.goalFor = null;
      S.onDead = c7.bitten(L, ["Oma van kamer 14 had ook trek. In jou.", "Je bent nu ook bewoner van de afdeling zombies.", "Bingo! Maar dan voor de zombies."]);
      S.gotKey = () => {
        S.step = 2;
        S.dark = 0.001;
        H.say("Sleutels van de voordeur!", "Het licht valt uit… gelukkig ligt er een zaklamp (F = aan/uit)", 3200, "#ffd98a");
        c7.flash(0, 0, 0, 0.9);
        S.goal = { x: 27.35, z: -13.4, label: "Naar de hal" };
        for (const q of Z.all) if (q.zaal) q.awake = true;
        for (const [n, x, z] of [["opa", 27.0, 1.6], ["broeder", 27.3, -11.4]]) add(n, x, z, { awake: true, speed: 0.8 });
      };
    },
    begin() {
      H.say("Er wordt gebonkt en gegromd…", "Ga de gang op en zoek Henk in kamer 18", 3200);
    },

    update(dt, S, t) {
      const f = S.me;
      const Z = S.horde;
      const P = S.spots;
      // lamps that hum and flicker, and later on hardly any light at all
      const fl = Math.sin(t * 47) * Math.sin(t * 13.7) > 0.86 || (Math.sin(t * 0.9) > 0.97 && Math.sin(t * 60) > 0) ? 0.55 : 1;
      if (S.dark) S.dark = Math.min(1, S.dark + dt * 1.5);
      const want = S.dark ? 0.13 + 0.05 * Math.sin(t * 3) : fl;
      S.lk.value = c7.ease(S.lk.value, want, S.dark ? 6 : 40, dt);
      f.update(dt);
      Z.update(dt, f);
      S.gore.update(dt);
      S.loot.update(dt, t);
      for (const d of Object.values(S.doors)) d.update(dt);
      for (const q of Z.all) if (q.state === "bons" && q.door && R() < dt * 2.2) S.doors[q.door].shake = 0.35;
      for (const q of Z.all) if (q.henk && q.state === "bons" && R() < dt * 1.6) S.doors.d18.shake = 0.35;
      // the door of room 16 bursts open right beside you
      if (!S.scare.a && f.x > 9.2 && f.x < 11.5 && f.z < 2.3 && f.z > 0) {
        S.scare.a = 1;
        S.doors.d16.go(1);
        S.shake = 0.8;
        for (const q of Z.all) if (q.door === "d16") ((q.state = "loop"), (q.awake = true), (q.door = null));
      }
      if (!S.scare.b && S.step >= 2 && f.x > 20) S.scare.b = 1;
      for (const q of Z.all) if (q.henk && q.state === "bons" && Math.hypot(q.x - f.x, q.z - f.z) < 3.4) ((q.state = "loop"), (q.awake = true));
      if (S.step === 0 && !Z.all.some((q) => q.henk) && Math.hypot(f.x - 18.4, f.z - 1.6) < 4) {
        S.step = 1;
        S.doors.d18.go(1);
        S.henk.with = true;
        S.goal = { x: P.sleutel[0], z: P.sleutel[1] + 0.9, label: "Zusterpost: sleutels" };
        H.say("Henk: “Ha maat! Ik was net aan het puzzelen.”", "De sleutels van de voordeur liggen in de zusterpost, om de hoek", 4200, "#bfe0ff");
      }
      if (S.henk.with) S.henk.follow(dt, f);
      else {
        S.henk.pose(dt);
        S.henk.place();
      }
      if (S.step === 2 && Math.hypot(f.x - 27.35, f.z + 14) < 2.2) {
        S.step = 3;
        S.doors.hal.go(1);
        S.goal = { x: 27.5, z: -22.6, label: "De voordeur!" };
        H.say("De hal door, naar de voordeur!", "Henk: “Ik zie daglicht!”", 2600, "#bfe0ff");
        for (const q of Z.all) if (q.hal) q.awake = true;
      }
      if (S.step === 3 && Math.hypot(f.x - 27.5, f.z + 22.7) < 1.5) {
        S.step = 4;
        S.doors.uit.go(1);
        c7.flash(1, 0.86, 0.7, 0.9);
        S.flashSpeed = 0.35;
        H.say("Buiten!", "Maar de hele stad ziet er net zo uit…", 3000, "#ffd98a");
        L.win(2.4);
      }
    },
    after(dt, S) {
      const f = S.me;
      f.update(dt, { freeze: true, f: S.step === 4 ? 1 : 0 });
      S.horde.update(dt * 0.6, f.dead ? null : f);
      S.gore.update(dt);
      for (const d of Object.values(S.doors)) d.update(dt);
      if (S.henk.with) S.henk.follow(dt, f);
    },
    idle(t, S, dt) {
      const f = S.me;
      f.v = 0;
      f.yaw = S.spots.start[2] + Math.sin(t * 0.25) * 0.35;
      f.apply(dt);
      f.fire.update(dt);
      for (const q of S.horde.all) {
        q.pose(dt);
        q.place();
      }
    },
    hud: {},
    status: (S) => ["🔎 Zoek Henk", "🗝️ Pak de sleutels", "🚪 Naar de hal", "🚪 Eruit!", "Buiten!"][S.step],
  });
  const L = G.c8level1;
})();
