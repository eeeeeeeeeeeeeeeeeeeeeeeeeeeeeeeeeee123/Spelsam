// Chapter 7, level 1 (51 years): the motorbike test. Slalom, plank, turn, emergency stop, box.
(() => {
  const c7 = G.c7;
  const CONES = [44, 35, 26, 17, 8]; // z of the slalom cones, on x = 9
  const FAULTS = 3;

  G.c7level1 = c7.level({
    title: "Level 1: Motorrijexamen (51 jaar)",
    intro: `Je bent terug uit de tijdmachine, je bent 51 en je verveelt je <b>kapot</b>. Dus koop je stiekem een motor. Eén probleempje: je moet nog je rijbewijs halen.<br>
      <b>↑</b> gas · <b>↓</b> remmen · <b>← →</b> sturen. Volg de <b>blauwe lijn</b>: slalom, plank, bocht, noodstop, en stop in het gele vak.<br>
      De examinator is streng: bij <b>3 fouten</b> ben je gezakt.`,
    next: "c7level2",
    needs: { tex: ["asphalt", "grass", "leather", "fabric", "bark", "concrete", "wood"], packs: ["bike", "level1", "flora", "cars"], sky: "polder" },
    fov: 66,

    build(S) {
      const T = c7.T;
      c7.light(S, { sky: "polder", density: 0.00025, sunI: 4.2, envI: 0.95, expo: 1.05, shadowSize: 34 });
      const P = c7.pack("level1");
      const add = (name, x, z, ry = 0, s = 1) => {
        const m = c7.model("level1", name);
        m.position.set(x, 0, z);
        m.rotation.y = ry;
        m.scale.multiplyScalar(s);
        m.traverse((o) => o.isMesh && (o.castShadow = o.receiveShadow = true));
        S.scene.add(m);
        return m;
      };
      // ground
      const lot = c7.model("level1", "terrein");
      lot.material = c7.terrainMat({ vc: false, layers: [{ tex: "asphalt", uv: 0.5, far: 0.23 }], weights: "W = vec4(1.0, 0.0, 0.0, 0.0);" });
      lot.receiveShadow = true;
      S.scene.add(lot);
      for (const n of ["verf", "randen"]) {
        const m = add(n, 0, 0);
        m.castShadow = false;
      }
      const R = c7.rng(4);
      const gg = new T.PlaneGeometry(900, 900, 90, 90);
      gg.rotateX(-Math.PI / 2);
      const gp = gg.attributes.position;
      for (let i = 0; i < gp.count; i++) {
        const x = gp.getX(i);
        const z = gp.getZ(i);
        const far = Math.max(0, Math.max(Math.abs(x) - 34, Math.abs(z) - 88));
        gp.setY(i, -0.03 + Math.min(1, far / 60) * (Math.sin(x * 0.03) + Math.cos(z * 0.037)) * 0.8 - Math.min(0.02 * far, 0.8));
      }
      gg.computeVertexNormals();
      const grass = new T.Mesh(gg, c7.terrainMat({ vc: false, layers: [{ tex: "grass", uv: 0.5, far: 0.14 }], weights: "W = vec4(1.0, 0.0, 0.0, 0.0);" }));
      grass.receiveShadow = true;
      S.scene.add(grass);

      // building, fences, lamps, parked cars
      add("gebouw", -6, 92, Math.PI);
      const fence = [];
      for (let i = 0; i < 64; i++) {
        fence.push(c7.mtx(-27, 0, 78 - i * 2.5, Math.PI / 2), c7.mtx(27, 0, 78 - i * 2.5, Math.PI / 2));
        if (i < 22) fence.push(c7.mtx(-26 + i * 2.5, 0, -81, 0));
      }
      S.scene.add(c7.instances(c7.model("level1", "hek"), fence));
      const lamps = [];
      for (const z of [60, 20, -20, -60]) lamps.push(c7.mtx(-25.4, 0, z, -Math.PI / 2), c7.mtx(25.4, 0, z, Math.PI / 2));
      S.scene.add(c7.instances(c7.model("level1", "lantaarn"), lamps));
      ["auto1", "bus1", "auto2", "auto3", "auto1", "auto2"].forEach((n, i) => {
        const m = c7.model("cars", n);
        m.position.set(-21, 0, -41.4 - [0, 1, 2, 4, 5, 7][i] * 2.8);
        m.rotation.y = i % 2 ? Math.PI / 2 : -Math.PI / 2;
        m.traverse((o) => o.isMesh && (o.castShadow = o.receiveShadow = true));
        S.scene.add(m);
      });
      // trees and bushes
      const items = { loof1: [], loof2: [], struik: [], gras1: [], gras2: [], bloem1: [], bloem2: [] };
      for (let i = 0; i < 230; i++) {
        const a = R() * 6.28;
        const r = 62 + R() * 200;
        let x = Math.cos(a) * r;
        let z = Math.sin(a) * r * 1.25;
        if (Math.abs(x) < 34 && Math.abs(z) < 108) x = Math.sign(x || 1) * (34 + R() * 16);
        items[R() < 0.6 ? "loof1" : "loof2"].push(c7.mtx(x, -0.2, z, R() * 6, 0.8 + R() * 0.6));
      }
      for (let i = 0; i < 90; i++) items.struik.push(c7.mtx((R() < 0.5 ? -1 : 1) * (29 + R() * 2), 0, 80 - R() * 160, R() * 6, 0.9 + R() * 0.8));
      const near = ["gras1", "gras2", "bloem1", "bloem2"];
      for (let i = 0; i < 5200; i++) {
        const side = R() < 0.5 ? -1 : 1;
        const k = R();
        items[near[k < 0.52 ? 0 : k < 0.86 ? 1 : k < 0.94 ? 2 : 3]].push(c7.mtx(side * (24.35 + Math.pow(R(), 1.6) * 6), -0.03, 84 - R() * 168, R() * 6, 0.7 + R() * 0.7));
      }
      S.lods = [];
      for (const [k, list] of Object.entries(items)) {
        const grassy = near.includes(k);
        const g = c7.scatter({ near: c7.model("flora", k), far: grassy || k === "struik" ? null : c7.model("flora", "loof_ver"), items: list, cell: grassy ? 14 : 45, lod: grassy ? 32 : 130, max: grassy ? 32 : k === "struik" ? 130 : 1e9, cast: !grassy });
        S.lods.push(g);
        S.scene.add(g);
      }

      // the course
      S.cones = [];
      const cone = (x, z, slalom = -1) => S.cones.push({ m: add("kegel", x, z, R() * 6), x, z, x0: x, z0: z, slalom, hit: 0, vx: 0, vz: 0, spin: 0 });
      CONES.forEach((z, i) => cone(9, z, i));
      // cones along the outside of the turn and the emergency lane
      for (let i = 0; i <= 12; i++) {
        const a = (i / 12) * Math.PI;
        cone(Math.cos(a) * 13.2, -41.5 - Math.sin(a) * 13.2);
      }
      for (const z of [44, 50]) cone(-13.4, z), cone(-4.6, z);
      S.plank = add("plank", 9, -4);
      S.light = add("stoplicht", -4.0, 46, Math.PI);
      S.lamps = {};
      for (const n of ["lamp_rood", "lamp_oranje", "lamp_groen"]) {
        const o = S.light.getObjectByName(n);
        o.material = S.track(o.material.clone());
        S.lamps[n] = o.material;
      }
      add("bord_start", 13.9, 58, 0);
      add("bord_nood", -14.6, 34, Math.PI);
      S.ex = add("examinator", -5.6, 60.5, Math.PI);
      S.ins = add("instructeur", 13.6, 61, 2.4);
      S.arm = S.ins.getObjectByName("instructeur_armR");
      add("kijker1", 15.0, 62.2, 2.2);
      add("kijker2", 16.2, 61.2, 1.9);
      S.route = P.json.route;

      S.bike = new c7.Moto(S);
      S.dust = new c7.Particles(S, { max: 120, img: c7.pack("common").img.sprites, grid: 4 });
      S.pos = { x: 9, z: 65.5, yaw: 0 };
      this.idle(0, S, 0);
    },

    reset(S) {
      S.pos = { x: 9, z: 65.5, yaw: 0 };
      S.past = false;
      S.h = S.ri = 0;
      Object.assign(S.bike, { v: 0, phi: 0, steer: 0, yawRate: 0, look: 0 });
      for (const c of S.cones) {
        Object.assign(c, { x: c.x0, z: c.z0, hit: 0, vx: 0, vz: 0, spin: 0 });
        c.m.position.set(c.x0, 0, c.z0);
        c.m.rotation.set(0, 0, 0);
      }
      S.dust.clear();
    },

    begin(S) {
      Object.assign(S, { faults: 0, list: [], phase: 0, gates: CONES.map(() => 0), plankState: 0, react: 0, red: 0, stopT: 0, off: 0, time: 0, talk: "", talkT: 0, last: null });
      this.say(S, "Begint u maar. Blauwe lijn volgen, en géén pionnen raken.");
      c7.hud.say("Motorrijexamen", "Volg de blauwe lijn", 2600);
    },

    idle(t, S, dt) {
      const p = S.pos;
      S.bike.pose(p.x, 0, p.z, p.yaw);
      S.bike.acc = 0;
      S.bike.view(dt, { look: Math.sin(t * 0.4) * 0.12 });
      this.people(S, t);
      S.lods.forEach((g) => g.lod(S.bike.rig.position));
    },

    people(S, t) {
      if (S.arm) S.arm.rotation.z = -0.5 + Math.sin(t * 5) * 0.28;
      const p = S.bike.rig.position;
      const a = Math.atan2(p.x - S.ex.position.x, p.z - S.ex.position.z) + Math.PI;
      S.ex.rotation.y += Math.atan2(Math.sin(a - S.ex.rotation.y), Math.cos(a - S.ex.rotation.y)) * 0.05;
    },

    say(S, s) {
      S.talk = s;
      S.talkT = 4.2;
    },

    fault(S, what, line) {
      S.faults++;
      S.list.push(what);
      S.shake = 0.5;
      c7.flash(0.8, 0.05, 0.02, 0.28);
      c7.hud.say(`Fout ${S.faults} van ${FAULTS}`, what, 2300, "#ff8a7a");
      this.say(S, line);
      if (S.faults >= FAULTS) G.c7level1.lose(`Gezakt! Drie fouten: ${S.list.join(", ").toLowerCase()}. De examinator schudt zijn hoofd.`, 1.8);
    },

    update(dt, S, t) {
      const b = S.bike;
      const p = S.pos;
      const inp = c7.ride();
      S.time += dt;
      S.talkT -= dt;
      const slalom = p.x > 0 && p.z > 0;
      const plank = p.x > 0 && p.z < -3.6 && p.z > -14.6;
      const turn = p.z < -28;
      const vmax = slalom ? 4.9 : plank ? 5.5 : turn ? 8.0 : p.x > 0 ? 7.5 : 15.6;
      const w = b.step(dt, inp, { vmax, acc: p.x < 0 ? 6.4 : 4.2, grip: 1.1, minR: 3.0, quick: 7, maxLean: 0.62 });
      p.yaw -= w * dt;
      // the instructor's advice in your ear: the bike likes to follow the blue line
      if (b.v > 0.5 && S.phase < 4) {
        const R = S.route;
        let bi = S.ri || 0;
        let bd = 1e9;
        for (let i = Math.max(0, (S.ri || 0) - 4); i < Math.min((S.ri || 0) + 40, R.length / 2); i++) {
          const d = Math.hypot(R[i * 2] - p.x, R[i * 2 + 1] - p.z);
          if (d < bd) [bd, bi] = [d, i];
        }
        S.ri = bi;
        const k = Math.min(R.length / 2 - 1, bi + 5);
        const e = Math.atan2(-(R[k * 2] - p.x), -(R[k * 2 + 1] - p.z)) - p.yaw;
        if (bd < 4) p.yaw += Math.atan2(Math.sin(e), Math.cos(e)) * Math.min(1, b.v / 3) * (inp.steer ? 0.8 : 1.7) * dt;
      }
      const fx = -Math.sin(p.yaw);
      const fz = -Math.cos(p.yaw);
      const z0 = p.z;
      p.x += fx * b.v * dt;
      p.z += fz * b.v * dt;
      // on the plank the bike is a little higher
      const on = plank && Math.abs(p.x - 9) < 0.27;
      S.h = c7.ease(S.h || 0, on ? 0.12 * c7.smooth(-3.7, -4.6, p.z) * c7.smooth(-14.4, -13.7, p.z) : 0, 16, dt);
      b.pose(p.x, S.h, p.z, p.yaw);
      b.view(dt, { rough: 0.5 });

      // cones
      for (const c of S.cones) {
        if (!c.hit) {
          // nearest distance of the wheels (front and back) to the cone
          let d = 9;
          for (const o of [0.75, 0.1, -0.6]) d = Math.min(d, Math.hypot(p.x + fx * o - c.x, p.z + fz * o - c.z));
          if (d < 0.19 && b.v > 0.4) {
            c.hit = 1;
            c.vx = fx * b.v * 0.9 + (c.x - p.x) * 3;
            c.vz = fz * b.v * 0.9;
            c.vy = 2.2;
            c.y = 0;
            b.bump = 0.8;
            this.fault(S, "Pion omver", "Pion! Dat zag ik.");
          }
        } else if (c.hit < 2) {
          c.vy -= 9.8 * dt;
          c.y = Math.max(0, c.y + c.vy * dt);
          c.x += c.vx * dt;
          c.z += c.vz * dt;
          if (c.y === 0) {
            c.vx *= Math.exp(-dt * 4);
            c.vz *= Math.exp(-dt * 4);
            c.vy = Math.abs(c.vy) > 1 ? -c.vy * 0.3 : 0;
          }
          c.spin = Math.min(1.45, c.spin + dt * 7);
          c.m.position.set(c.x, c.y + Math.sin(c.spin) * 0.13, c.z);
          c.m.rotation.set(-c.spin * Math.sign(c.vz || -1), c.m.rotation.y, 0);
          if (Math.hypot(c.vx, c.vz) < 0.05 && c.y === 0) c.hit = 2;
        }
      }
      // slalom gates: the line passes even cones on the right (seen from the start: x > 9)
      CONES.forEach((z, i) => {
        if (S.gates[i] || !(z0 > z && p.z <= z) || p.x < 0) return;
        const right = p.x > 9;
        const ok = Math.abs(p.x - 9) < 5 && right === (i % 2 === 0);
        S.gates[i] = ok ? 1 : -1;
        if (!ok) this.fault(S, "Verkeerde kant van de pion", "Om en om, meneer… om en om.");
        else if (i === CONES.length - 1) {
          c7.hud.say("Slalom klaar", "Nu recht over de plank", 1900, "#a9e59a");
        }
      });
      // plank
      if (p.x > 0 && z0 > -4.4 && p.z <= -4.4) {
        if (Math.abs(p.x - 9) < 0.34) S.plankState = 1;
        else {
          S.plankState = -1;
          this.fault(S, "Naast de plank gereden", "De plank ligt dáár.");
        }
      }
      if (S.plankState === 1 && p.z > -13.2 && Math.abs(p.x - 9) > 0.34) {
        S.plankState = -1;
        b.bump = 1;
        this.fault(S, "Van de plank gevallen", "Rustig kijken, ver vooruit.");
      }
      if (S.plankState === 1 && p.z <= -13.4) {
        S.plankState = 2;
        c7.hud.say("Over de plank!", "Volg de bocht naar links", 1900, "#a9e59a");
      }
      // tar only
      if (Math.abs(p.x) > 23.7 || Math.abs(p.z) > 77.6) {
        if (S.off <= 0) this.fault(S, "Van het terrein af", "Dit is geen crossbaan!");
        S.off = 1;
        p.x = c7.clamp(p.x, -23.6, 23.6);
        p.z = c7.clamp(p.z, -77.5, 77.5);
        b.v *= 0.3;
        p.yaw += (Math.atan2(p.x, p.z) - p.yaw) * 0.06;
      } else S.off -= dt;

      // emergency stop
      const L = S.lamps;
      if (p.x < 0 && p.z > -34 && S.phase === 0) {
        S.phase = 1;
        c7.hud.say("Gas geven!", "Minstens 45 km/u bij de gele streep. Rood licht = NOODSTOP", 3000);
        S.redZ = 6.5 + Math.random() * 6;
      }
      if (S.phase === 1 && p.z > 4) {
        if (b.v * 3.6 < 42) this.fault(S, "Te langzaam voor de noodstop", "Dit is geen fietspad. Harder!");
        S.phase = 2;
      }
      if (S.phase === 2 && p.z > S.redZ) {
        S.phase = 3;
        S.red = t;
        c7.hud.say("STOP!", "Remmen!", 1100, "#ff5a48");
      }
      if (S.phase === 3) {
        if (p.z > 44.3) {
          this.fault(S, "Door het rode licht", "Dát was rood.");
          S.phase = 4;
        } else if (b.v < 0.2) {
          S.phase = 4;
          c7.hud.say("Perfecte noodstop!", "Rij rustig door naar het gele vak en stop daar", 2800, "#a9e59a");
          this.say(S, "Hm. Niet slecht.");
        }
      }
      const f = (m, c, on) => m.emissive.setRGB(...(on ? c : [0, 0, 0]));
      f(L.lamp_rood, [9, 0.35, 0.2], S.phase === 3);
      f(L.lamp_groen, [0.4, 8, 1.2], S.phase !== 3);
      f(L.lamp_oranje, [0, 0, 0], false);
      // box
      if (S.phase >= 4 && p.x < 0) {
        const inBox = p.x > -10.7 && p.x < -7.3 && p.z > 57.2 && p.z < 63.4;
        if (inBox && b.v < 0.15) {
          S.stopT += dt;
          if (S.stopT > 0.5) {
            c7.hud.say("GESLAAGD!", S.faults ? `Met ${S.faults} ${S.faults === 1 ? "fout" : "fouten"}` : "Foutloos!", 3000, "#ffd873");
            this.say(S, "Gefeliciteerd. Doe voorzichtig… op uw leeftijd.");
            G.c7level1.win(2.8);
          }
        } else S.stopT = 0;
        if (p.z > 64.6 && !S.past) {
          S.past = true;
          this.fault(S, "Voorbij het vak gestopt", "Het vak. HET VAK!");
          p.yaw = Math.PI;
        }
      }
      if (S.time > 170) G.c7level1.lose("Gezakt: de tijd is om. De examinator is al koffie gaan drinken.");
      if (b.slip > 0.1 || (inp.brake && b.v > 9)) S.dust.add({ x: p.x - fx * 0.9, y: 0.12, z: p.z - fz * 0.9, vx: 0, vy: 0.4, vz: 0, life: 0.8, size: 0.16, grow: 0.9, a: 0.18, col: [0.8, 0.8, 0.82], cell: (Math.random() * 4) | 0 });
      S.dust.update(dt);
      this.people(S, t);
      S.lods.forEach((g) => g.lod(b.rig.position));
      c7.post.u.rush.value = c7.clamp((b.v - 11) / 18, 0, 0.35);
    },

    after(dt, S) {
      const b = S.bike;
      b.v = Math.max(0, b.v - 9 * dt);
      const p = S.pos;
      p.x -= Math.sin(p.yaw) * b.v * dt;
      p.z -= Math.cos(p.yaw) * b.v * dt;
      b.phi = c7.ease(b.phi, 0, 6, dt);
      b.yawRate = 0;
      b.pose(p.x, 0, p.z, p.yaw);
      b.view(dt, { look: S.ended.win ? -0.55 : 0 });
      this.people(S, S.t);
      S.talkT -= dt;
      S.dust.update(dt);
    },

    draw(ctx, S) {
      const H = c7.hud;
      c7.speedo(ctx, S.bike.v);
      H.panel(ctx, 12, 12, 128, 44);
      H.text(ctx, "FOUTEN", 22, 28, 10, "#c9c5bd", "left", 700);
      for (let i = 0; i < FAULTS; i++) {
        ctx.fillStyle = i < S.faults ? "#ff5a48" : "rgba(255,255,255,0.18)";
        ctx.beginPath();
        ctx.arc(30 + i * 24, 42, 8, 0, 7);
        ctx.fill();
        if (i < S.faults) H.text(ctx, "✕", 30 + i * 24, 46.5, 12, "#fff");
      }
      if (S.talkT > 0) {
        ctx.globalAlpha = Math.min(1, S.talkT * 2);
        ctx.font = "italic 600 13px 'Segoe UI', Roboto, sans-serif";
        const w = ctx.measureText(`Examinator: “${S.talk}”`).width;
        H.panel(ctx, G.W / 2 - w / 2 - 12, 14, w + 24, 26, 0.6);
        ctx.fillStyle = "#ffe9b0";
        ctx.textAlign = "center";
        ctx.fillText(`Examinator: “${S.talk}”`, G.W / 2, 31);
        ctx.globalAlpha = 1;
      }
      const z = S.pos.z;
      const hint = S.pos.x > 0 ? (z > 0 ? "Slalom: om en om langs de pionnen, volg de blauwe lijn" : z > -15 ? "Recht over de plank" : "Bocht naar links, kijk ver vooruit") : S.phase < 3 ? "Vol gas tot het licht op ROOD springt, dan ↓ remmen" : S.phase === 3 ? "↓ REMMEN!" : "Stop in het gele vak bij de examinator";
      if (S.t < 60 || S.phase >= 3) H.hint(ctx, hint);
    },
    status: (S) => `Examen · fouten ${S.faults}/${FAULTS}`,
  });
})();
