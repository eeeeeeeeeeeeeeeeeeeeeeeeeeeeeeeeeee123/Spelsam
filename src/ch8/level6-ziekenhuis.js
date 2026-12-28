// Chapter 8, level 6 (66 years): Henk has been bitten. Find a syringe, a key and the serum before he turns.
(() => {
  const c7 = G.c7;
  const H = c7.hud;
  const R = Math.random;
  const PI = Math.PI;
  const TIME = 330; // seconds Henk can hold out
  const HOLD = 22; // seconds the serum needs

  G.c8level6 = c7.fpsLevel({
    title: "Level 6: Henk is gebeten! (66 jaar)",
    intro: `Een zombie heeft Henk in zijn been gebeten. In dit ziekenhuis ligt een <b>serum</b>. Je hebt nog een paar minuten voordat hij er zelf een wordt.<br>
      Zoek een <b>spuit</b> (operatiekamer, groene lijn) en de <b>sleutel</b> van dokter De Wit. Haal dan het <b>serum</b> uit de apotheek (blauwe lijn) en ren terug.<br>
      <b>spatie</b> = slaan of schieten · <b>1 2 3</b> = ander wapen · <b>R</b> = laden · <b>F</b> = zaklamp · <b>Shift</b> = rennen.`,
    next: "c8level7",
    needs: { tex: ["z_lino", "z_stuc", "z_plafond", "z_tegel", "concrete", "fabric", "wood", "leather"], packs: ["z_level6", "z_los", "z_wapens", "z_bloed", "z_henk", "z_dokter", "z_zuster", "z_broeder", "z_opa", "z_oma", "z_kassa", "z_dikke"] },
    far: 90,

    build(S) {
      c7.indoor(S, { density: 0.013, fog: [0.007, 0.010, 0.011], expo: 1.9, sat: 0.95 });
      c7.house(S, "z_level6", { light2: 0 });
      const P = S.spots;
      const D = P.deuren;
      S.gore = new c7.Gore(S);
      S.horde = new c7.Horde(S, { blob: true, dmg: 11, maxAttack: 2, reach: 1.4 });
      S.horde.onKill = (q) => q.sleutel && S.dropKey(q);
      S.me = new c7.Fps(S, { arms: ["stok", "bijl", "geweer"], extra: ["lamp"], lamp: 30, lampOff: true, heal: 7 });
      S.doors = {
        ok: new c7.Door(S, { x: D.ok[0], z: D.ok[1], w: 1.8, double: true, model: "deur_glas", ang: 1.6 }),
        zaal: new c7.Door(S, { x: D.zaal[0], z: D.zaal[1], w: 1.8, double: true, model: "deur_glas", ang: -1.6, speed: 5 }),
        dokter: new c7.Door(S, { x: D.dokter[0], z: D.dokter[1], ax: "x", w: 1.1, ang: 1.7 }),
        apo: new c7.Door(S, { x: D.apo[0], z: D.apo[1], ax: "x", w: 1.1, model: "staaldeur", ang: -1.7, speed: 2 }),
      };
      const T = (S.loot = new c7.Loot(S));
      const f = S.me;
      const arm = (n, txt) => () => {
        if (!f.arms.includes(n)) f.arms.push(n);
        f.pick(n);
        H.say(txt, `Wisselen met ${f.arms.map((_, i) => i + 1).join(" ")}`, 1900, "#ffd98a");
      };
      T.add({ pack: "z_wapens", model: "bijl", x: P.bijl[0], z: P.bijl[1] + 0.35, up: 1.25, scale: 0.9, r: 1.5, got: arm("bijl", "Een brandbijl!") });
      T.add({ pack: "z_wapens", model: "geweer", x: P.geweer[0], z: P.geweer[1], up: 1.15, scale: 1.0, r: 1.7, got: arm("geweer", "Een jachtgeweer!") });
      for (const [x, z] of P.patronen) T.add({ model: "patronen", x, z, up: 1.0, scale: 1.4, r: 1.5, got: () => ((f.stock.geweer += 8), H.say("+8 patronen", "", 1100, "#ffd98a")) });
      for (const [x, z] of P.ehbo) T.add({ model: "ehbo", x, z, up: 0.6, r: 1.3, col: [0.5, 0.2, 0.18], got: () => ((f.hp = Math.min(100, f.hp + 50)), H.say("EHBO-koffer", "+50 gezondheid", 1200, "#9fe8a8")) });
      for (const [x, z] of P.pijn) T.add({ model: "pillen", x, z, up: 0.95, scale: 2.0, r: 1.5, col: [0.2, 0.35, 0.5], got: () => ((S.left = Math.min(TIME, S.left + 40)), H.say("Koortsremmers", "Henk houdt het 40 seconden langer vol", 1800, "#bfe0ff")) });
      S.L = {
        spuit: T.add({ model: "spuit", x: P.ok[0] - 0.1, z: P.ok[1] + 0.1, up: 1.12, scale: 2.6, r: 1.4, got: () => this.got(S, "spuit") }),
        sleutel: T.add({ model: "sleutel", x: 0, z: 0, up: 0.6, scale: 2.4, r: 1.3, got: () => this.got(S, "sleutel") }),
        serum: T.add({ model: "ampul", x: P.koel[0], z: P.koel[1] + 0.75, up: 1.25, scale: 2.8, r: 1.35, col: [0.15, 0.55, 0.4], got: () => this.got(S, "serum") }),
      };
      S.L.sleutel.on0 = false;
      S.dropKey = (q) => {
        if (S.have.sleutel) return;
        const [x, , z] = S.horde.mid(q);
        const p = { x: (x + q.x) / 2, z: (z + q.z) / 2 };
        S.nav.slide(p, 0.4);
        Object.assign(S.L.sleutel, p);
        S.L.sleutel.m.position.set(p.x, 0.6, p.z);
        T.show(S.L.sleutel, true);
        S.goalFor = null;
        this.doel(S);
      };
      S.henk = new c7.Friend(S, "henk", {});
      S.skin = S.henk.mesh.material.color.clone();
      const g = c7.pack("common").img.sprites;
      S.dust = new c7.Particles(S, { max: 60, img: g, grid: 4, near: 0.6, order: 6 });
      this.reset(S);
      c7.roomEnv(S, 12, 1.5, 1.5, 1);
    },

    reset(S) {
      const P = S.spots;
      const Z = S.horde;
      Z.clear();
      S.gore.clear();
      S.loot.reset();
      const f = S.me;
      f.arms = ["stok"];
      f.put(P.start[0], P.start[1], P.start[2]);
      f.stock = { geweer: 6 };
      for (const d of Object.values(S.doors)) d.set(0);
      Object.assign(S.henk, { x: P.henk[0], z: P.henk[1] - 0.86, y: 0.66, yaw: 0, state: "lig", cramp: 0, vx: 0, vz: 0 });
      Object.assign(S, { have: {}, left: TIME, power: 1, step: 0, hold: 0, said: 0, wave: 0, lkT: 0, waveT: 0 });
      S.lk.value = 1;
      S.lk2.value = 0;
      const add = (n, x, z, o = {}) => Z.add(n, { x, z, hp: 82, speed: 0.72 + R() * 0.3, yaw: R() * 6.28, see: 7, ...o });
      const dik = { hp: 190, r: 0.42, speed: 0.6, dmg: 15 };
      add("zuster", 9.0, 1.4, { yaw: PI / 2, see: 5 });
      add("opa", 14.8, 2.2, { see: 5 });
      add("broeder", 21.8, 0.8, { see: 6 });
      add("oma", 27.8, 1.8, { see: 6 });
      // theatre
      add("broeder", 7.6, -4.2, { see: 5 });
      add("zuster", 12.9, -6.0, { see: 4.5 });
      S.pat = add("opa", 9.6, -4.15, { yaw: 0, state: "lig", y: 0.86, fly: true, ghost: true, hp: 70, ai: (q, dt, p) => this.table(S, q, dt, p) });
      S.pat.y = 0.86;
      // the long corridor, the doctor, the pharmacy
      add("zuster", 16.4, -7.0, { see: 6 });
      add("kassa", 17.2, -16.8, { see: 8 });
      add("dokter", 8.4, -14.0, { hp: 150, see: 8, sleutel: true, dmg: 13, speed: 0.9 });
      add("oma", 12.4, -17.2, { see: 6 });
      add("broeder", 22.3, -13.7, { see: 7, apo: true });
      add("zuster", 24.9, -16.8, { see: 6, apo: true });
      // canteen and waiting room
      for (const [n, x, z] of [["kassa", 22.8, -4.2], ["opa", 27.0, -4.3], ["oma", 31.0, -2.4], ["broeder", 26.8, -7.4]]) add(n, x, z, { see: 5.5, kan: true });
      for (const [n, x, z] of [["oma", 11.0, 6.4], ["kassa", 14.2, 7.4], ["opa", 9.4, 9.0]]) add(n, x, z, { see: 4, wacht: true });
      // behind the ward door
      for (const [n, dx] of [["zuster", -0.45], ["opa", 0.4]]) add(n, P.deuren.zaal[0] + dx, 3.55, { state: "bons", yaw: 0, zaal: true });
      for (const [n, x, z] of [["oma", 19.5, 6.0], ["dikke", 22.2, 6.2]]) add(n, x, z, { zaal: true, see: 0, ...(n === "dikke" ? dik : {}) });
      this.doel(S);
      S.goalFor = null;
      S.onDead = c7.bitten(L, ["De wachttijd op de spoedeisende hulp is nu: eeuwig.", "Dokter De Wit had nog een gaatje. In jouw nek.", "Henk ligt nog steeds op je te wachten…"]);
    },
    begin() {
      H.say("Henk: “Doe maar rustig aan hoor… au.”", "Zoek eerst een spuit in de operatiekamer. In de gang hangt een bijl!", 4200, "#bfe0ff");
    },

    doel(S) {
      const P = S.spots;
      const h = S.have;
      const doc = S.horde.all.find((q) => q.sleutel);
      S.goal = !h.spuit
        ? { x: P.ok[0], z: P.ok[1] + 0.9, label: "Spuit (groene lijn)" }
        : !h.sleutel
          ? S.L.sleutel.on
            ? { x: S.L.sleutel.x, z: S.L.sleutel.z, label: "De sleutel!" }
            : { x: doc ? doc.x : P.dokter[0], z: doc ? doc.z : P.dokter[1], label: "Dokter De Wit" }
          : !h.serum
            ? { x: P.koel[0], z: P.koel[1] + 1.1, label: "Serum in de apotheek" }
            : { x: 3.8, z: 7.0, label: "Terug naar Henk!" };
      // a closed door on the way: point at the door first
      const D = S.doors;
      const to = (d, dx, dz) => d.want < 0.5 && Object.assign(S.goal, { x: d.x + dx, z: d.z + dz, door: d });
      if (!h.spuit) to(D.ok, 0, 0.8);
      else if (!h.sleutel && !S.L.sleutel.on) to(D.dokter, 0.75, 0);
      else if (h.sleutel && !h.serum) to(D.apo, -0.75, 0);
    },
    got(S, n) {
      S.have[n] = true;
      this.doel(S);
      if (n === "spuit") {
        H.say("Een schone spuit!", S.have.sleutel ? "Nu het serum" : "Nu de sleutel. Dokter De Wit heeft die op zak…", 2800, "#ffd98a");
        S.pat.wake = true;
      }
      if (n === "sleutel") H.say("De sleutel van de apotheek!", "Recht aan de overkant van de gang", 2600, "#ffd98a");
      if (n === "serum") {
        S.power = 0;
        S.step = 1;
        S.shake = 1;
        c7.flash(0, 0, 0, 1);
        H.say("HET SERUM! …en de stroom valt uit", "Zaklamp aan (F). Rennen naar Henk!", 3400, "#ff9a7a");
        S.me.light(true);
        S.doors.zaal.go(1);
        for (const q of S.horde.all) {
          if (q.zaal || q.wacht || q.kan) q.awake = true;
          if (q.state === "bons") q.state = "loop";
        }
        for (const [k, x, z] of [["broeder", 16.2, -19.6], ["opa", 17.0, -0.8]]) S.horde.add(k, { x, z, hp: 82, speed: 0.85, awake: true });
      }
    },
    // the patient on the operating table sits up when you take the syringe
    table(S, q, dt, p) {
      q.vx = q.vz = 0;
      if (!q.wake && q.hp < 70) q.wake = true;
      if (!q.wake) return;
      if (q.state === "lig") {
        q.cramp = Math.min(1, (q.cramp || 0) + dt * 2.5);
        if (q.cramp >= 1) {
          q.state = "op";
          q.up = 0.5;
          if (p && Math.hypot(p.x - q.x, p.z - q.z) < 6) S.shake = 0.7;
        }
        return;
      }
      if (q.state !== "op") {
        q.ai = null;
        q.fly = q.ghost = false;
        return;
      }
      q.up += dt;
      const k = c7.smooth(0.6, 1.9, q.up);
      q.y = 0.86 * (1 - k * k);
      q.x = 9.6 - 1.0 * k;
      if (q.up > 2.2) {
        q.ai = null;
        q.fly = q.ghost = false;
        q.state = "loop";
        q.awake = true;
      }
    },

    // Henk gets greener and shakes harder as his time runs out
    sick(S, dt) {
      const h = S.henk;
      const k = 1 - S.left / TIME;
      const heal = S.step === 2 ? c7.smooth(4, HOLD, S.hold) : S.step === 3 ? 1 : 0;
      const g = c7.smooth(0.15, 1, k) * (1 - heal);
      h.mesh.material.color.setRGB(S.skin.r * (1 - 0.42 * g), S.skin.g * (1 - 0.10 * g), S.skin.b * (1 - 0.45 * g));
      h.cramp = c7.ease(h.cramp || 0, S.step === 2 ? (1 - heal) * 0.95 : Math.max(0, (k - 0.55) * 1.6) * (Math.sin(S.left * 1.3) > 0.2 ? 1 : 0.15), 4, dt);
      h.pose(dt);
      h.place();
    },

    update(dt, S, t) {
      const f = S.me;
      const Z = S.horde;
      const P = S.spots;
      // lamps that hum; in the end only the red ones, turning round and round
      S.lkT = c7.ease(S.lkT, S.power ? 0 : 1, 5, dt);
      const hum = Math.sin(t * 43) * Math.sin(t * 12.1) > 0.84 ? 0.6 : 1;
      S.lk.value = c7.lerp(hum, 0.045 + (Math.sin(t * 37) * Math.sin(t * 5.3) > 0.93 ? 0.25 : 0), S.lkT);
      S.lk2.value = S.lkT * (0.30 + 1.25 * Math.pow(0.5 + 0.5 * Math.sin(t * 4.4), 2));
      f.update(dt);
      Z.update(dt, f);
      S.gore.update(dt);
      S.dust.update(dt);
      S.loot.update(dt, t);
      const D = S.doors;
      for (const d of Object.values(D)) d.update(dt);
      const by = (d, r) => Math.hypot(f.x - d.x, f.z - d.z) < r;
      if (by(D.ok, 1.5)) D.ok.go(1);
      if (by(D.dokter, 1.4)) D.dokter.go(1);
      if (by(D.apo, 1.4) && D.apo.want < 0.5) {
        if (S.have.sleutel) {
          D.apo.go(1);
          H.say("Klik… open!", "Het serum staat achterin, in de koelkast", 2000, "#9fe8a8");
          for (const q of Z.all) if (q.apo) q.awake = true;
        } else if (!S.said) {
          S.said = 4;
          D.apo.shake = 0.3;
          H.say("Op slot", "Dokter De Wit heeft de sleutel (kamer aan de overkant)", 2000, "#ff9a7a");
        }
      }
      S.said = Math.max(0, S.said - dt);
      if (S.power && R() < dt * 1.7) D.zaal.shake = 0.3;
      const doc = !S.have.sleutel && S.have.spuit && !S.L.sleutel.on && Z.all.find((q) => q.sleutel);
      if (S.goal && S.goal.door && S.goal.door.want > 0.5) this.doel(S);
      if (doc && !S.goal.door && Math.hypot(S.goal.x - doc.x, S.goal.z - doc.z) > 1.5) this.doel(S);

      // the clock
      if (S.step < 2) {
        const was = S.left;
        S.left -= dt;
        for (const [a, m] of [[180, "Henk: “Ik heb het zo koud…”"], [90, "Henk: “Wat ruiken jouw hersens lekker…”"], [35, "Henk gromt. Schiet op!"]]) if (was > a && S.left <= a) H.say(m, `Nog ${a} seconden`, 2600, "#ff9a7a");
        if (S.left <= 0) {
          S.left = 0;
          c7.flash(0.3, 0, 0, 0.6);
          return void L.lose("Te laat. Henk is nu ook een zombie, en hij kijkt naar jou.", 2);
        }
      }
      if (S.step === 1 && Math.hypot(f.x - P.henk[0], f.z - P.henk[1]) < 1.75) {
        S.step = 2;
        S.hold = 0;
        S.wave = 6;
        S.waveT = 1.2;
        S.goal = null;
        H.say("Spuit gezet!", "Het serum heeft even nodig. Houd ze bij Henk weg!", 3200, "#9fe8a8");
        S.me.hp = Math.min(100, S.me.hp + 25);
      }
      if (S.step === 2) {
        S.hold += dt;
        S.waveT -= dt;
        if (S.wave > 0 && S.waveT <= 0 && Z.near(f.x, f.z, 9).length < 4) {
          S.wave--;
          S.waveT = 2.6;
          const n = ["opa", "zuster", "oma", "broeder"][S.wave % 4];
          Z.add(n, { x: 2.0 + (R() - 0.5) * 3, z: 1.2, hp: 72, speed: 0.95, awake: true });
        }
        if (S.hold > HOLD) {
          S.step = 3;
          for (const q of [...Z.all]) if (Math.hypot(q.x - f.x, q.z - f.z) < 14) Z.kill(q, 0, 0, 0.6);
          Object.assign(S.henk, { state: "mens", sit: true, y: 0.72, x: 4.35, z: 7.4, yaw: PI / 2 });
          S.power = 1;
          c7.flash(0.7, 1, 0.8, 0.5);
          H.say("Henk: “Zo. Is er ook koffie?”", "Het serum werkt! Dat moeten meer mensen krijgen…", 4200, "#9fe8a8");
          L.win(4.2);
        }
      }
      this.sick(S, dt);
    },
    after(dt, S) {
      const f = S.me;
      f.update(dt, { freeze: true });
      S.horde.update(dt * 0.6, f.dead || S.step === 3 ? null : f);
      S.gore.update(dt);
      S.lkT = c7.ease(S.lkT, S.power ? 0 : 1, 3, dt);
      S.lk.value = c7.lerp(1, 0.05, S.lkT);
      S.lk2.value = S.lkT;
      for (const d of Object.values(S.doors)) d.update(dt);
      if (S.step === 3) {
        const h = S.henk;
        const w = Math.atan2(-(h.x - f.x), -(h.z - f.z)) - f.yaw;
        f.yaw += Math.atan2(Math.sin(w), Math.cos(w)) * Math.min(1, dt * 3);
        f.pitch = c7.ease(f.pitch, -0.12, 3, dt);
      }
      this.sick(S, dt);
    },
    idle(t, S, dt) {
      const f = S.me;
      f.v = 0;
      f.yaw = S.spots.start[2] + Math.sin(t * 0.25) * 0.25;
      f.apply(dt);
      f.fire.update(dt);
      this.sick(S, dt);
      for (const q of S.horde.all) {
        q.pose(dt);
        q.place();
      }
    },
    over(ctx, S) {
      const k = S.left / TIME;
      if (S.step < 2) H.bar(ctx, 20, 56, 110, `HENK  ${Math.floor(S.left / 60)}:${String(Math.floor(S.left % 60)).padStart(2, "0")}`, k, k > 0.35 ? "#8ac8ff" : "#ff6a55", k < 0.25);
      else H.bar(ctx, 20, 56, 110, "SERUM", S.hold / HOLD, "#7af0b0");
      if (S.step === 0) {
        H.panel(ctx, G.W - 150, 14, 138, 64, 0.5);
        [["spuit", "Spuit"], ["sleutel", "Sleutel"], ["serum", "Serum"]].forEach(([n, s], i) => {
          const y = 31 + i * 17;
          const on = S.have[n];
          H.text(ctx, on ? "✓" : "○", G.W - 138, y, 13, on ? "#7af0a0" : "#cfcabf", "left", 800);
          H.text(ctx, s, G.W - 120, y, 12, on ? "#8f948f" : "#fff", "left", 650);
        });
      }
    },
    hud: {},
    status: (S) => (S.step === 0 ? `💉 Nog ${3 - Object.keys(S.have).length} zoeken` : ["", "🏃 Terug naar Henk!", "🛡️ Bescherm Henk", "Gered!"][S.step]),
  });
  const L = G.c8level6;
})();
