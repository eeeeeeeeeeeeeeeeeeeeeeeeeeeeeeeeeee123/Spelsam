// Chapter 10 (chapter 9 on the screen), shared: the body of somebody over eighty, staff that look and listen,
// hiding, choosing what to say, and being brought back home at the end of every level.
(() => {
  const c7 = G.c7;
  const H = c7.hud;
  const R = Math.random;
  const { sin, cos, PI, abs, min, max, hypot, atan2 } = Math;
  const turnTo = (a, b) => atan2(sin(b - a), cos(b - a));
  const pick = (l) => l[(R() * l.length) | 0];
  c7.turnTo = turnTo;
  c7.pickOne = pick;

  // ------------------------------------------------------------------ you
  // S.acts: { x, z, r, y, label, on(), do() }, S.adem: breath 0..1, S.waas0: how bad your eyes are
  c7.Opa = class extends c7.Fps {
    // o: { x, z, yaw, eye, speed, tired (breath per second of hurrying), rest, waas, stok, rollator, floor, lamp }
    constructor(S, o = {}) {
      super(S, { arms: [], heal: 4, eye: 1.52, duck: 0.62, speed: 2.1, tired: 0.13, rest: 0.09, ...o });
      S.acts ||= [];
      S.adem = 1;
      if (this.o.stok || this.o.rollator) this.steun(S, this.o.rollator ? "rollator_h" : "stok_h");
    }
    // the stick in your right hand, or the walking frame in front of you
    steun(S, n) {
      const g = (this.st = new c7.T.Group());
      const m = c7.thing(S, "b_spul", n, 0, 0, 0);
      S.scene.remove(m);
      m.traverse((x) => x.isMesh && ((x.frustumCulled = false), (x.castShadow = false)));
      g.add(m);
      this.rig.add(g);
      this.stk = n === "stok_h";
    }
    put(x, z, yaw = 0) {
      super.put(x, z, yaw);
      Object.assign(this, { act: null, hid: null, hk: 0, noise: 0, hijg: 0, tik: 0, look: null, lk: 0, rnd: 0 });
      this.S.adem = 1;
    }
    // hide: h = { x, z, y (eyes), yaw, soort: "kast" | "bed" | "gordijn" | "kar", wijd }
    verstop(h) {
      this.hid = h;
      this.vx = this.vz = 0;
      this.crouch = 0;
      H.say(h.zin || "Je verstopt je", h.sub || "Kijk rond met ← →. Spatie = eruit.", 2200, "#a8c8d8");
    }
    eruit() {
      if (!this.hid) return;
      const h = this.hid;
      this.hid = null;
      this.uit = h;
      if (h.ux !== undefined) (this.x = h.ux), (this.z = h.uz);
    }
    space() {
      if (this.dead) return;
      if (this.hid) return this.hid.vast ? undefined : this.eruit();
      if (this.act) return void this.act.do(this.act);
    }
    // turn your head to something, for as long as this is called every frame
    kijk(x, y, z, dt, k = 3) {
      const want = atan2(-(x - this.x), -(z - this.z));
      this.yaw += turnTo(this.yaw, want) * (1 - Math.exp(-k * dt));
      const e = this.y + this.eye();
      this.pitch = c7.ease(this.pitch, atan2(y - e, max(0.3, hypot(x - this.x, z - this.z))), k, dt);
      this.kijkT = 2;
    }
    update(dt, inp = {}) {
      const S = this.S;
      const K = G.keys || {};
      const o = this.o;
      // breath
      const hurry = (K.ShiftLeft || K.ShiftRight) && this.v > 0.6 && !inp.freeze;
      this.hijg = max(0, this.hijg - dt);
      if (hurry && !this.hijg) S.adem -= dt * o.tired * (inp.zwaar || 1);
      else S.adem += dt * (this.v < 0.4 ? o.rest * 2 : o.rest) * (inp.rust ?? 1);
      if (inp.adem) S.adem += inp.adem * dt;
      S.adem = c7.clamp(S.adem, 0, 1);
      if (S.adem <= 0 && !this.hijg) {
        this.hijg = 4;
        this.kuch = 1;
        c7.once(S, "adem", "Pfff… even op adem komen", "Shift = haast maken, maar dat hou je niet lang vol.", 3000, "#ffb08a");
      }
      const k = this.hijg ? (hurry ? 0.42 : 0.62) : 1;
      const h = this.hid;
      this.hk = c7.ease(this.hk, h ? 1 : 0, 6, dt);
      const q = h || this.uit;
      let ox = inp.ox || 0;
      let oy = inp.oy || 0;
      let oz = inp.oz || 0;
      if (q && this.hk > 0.002) {
        ox += (q.x - this.x) * this.hk;
        oz += (q.z - this.z) * this.hk;
        oy += (q.y - (this.y + this.eye())) * this.hk;
      }
      if (h) {
        const wd = h.wijd ?? 0.8;
        this.hy = c7.clamp((this.hy || 0) + ((G.held.left ? 1 : 0) - (G.held.right ? 1 : 0)) * 1.3 * dt, -wd, wd);
        if (h.yaw !== undefined) this.yaw += turnTo(this.yaw, h.yaw + this.hy) * (1 - Math.exp(-9 * dt));
      } else this.hy = 0;
      const x0 = this.x;
      const z0 = this.z;
      super.update(dt, { ...inp, ox, oy, oz, slow: (inp.slow ?? 1) * k, freeze: inp.freeze || !!h, look: 0 });
      if (h) (this.x = x0), (this.z = z0), (this.v = 0);
      // the head goes back to level when nobody holds it
      this.kijkT = (this.kijkT || 0) - 1;
      if (this.kijkT <= 0 && !this.locked) this.pitch = c7.ease(this.pitch, o.pitch || 0, 2.5, dt);
      // how far away you can be heard
      const sneak = this.sneak;
      let n = this.v < 0.25 || h ? 0 : sneak ? 0.7 : hurry ? 6.5 : 2.7;
      if (this.st && !h && this.v > 0.4) n += sneak ? 0.5 : 1.3;
      if (this.kuch > 0) (n = max(n, 7)), (this.kuch -= dt);
      this.noise = max(n, (this.tik = max(0, this.tik - dt * 14)));
      if (this.st) this.steunen(dt);
      const u = c7.post.u;
      S.waas = c7.ease(S.waas ?? o.waas ?? 0, S.bril ? min(0.08, o.waas || 0) : (o.waas || 0) + (S.hijg ? 0.2 : 0), 1.6, dt);
      u.waas.value = S.waas;
      if (this.hijg) u.vig.value = 0.35 + 0.25 * (0.5 + 0.5 * sin(S.t * 5)) * min(1, this.hijg);
      else u.vig.value = c7.ease(u.vig.value, 0.35, 3, dt);
      this.kies();
    }
    steunen(dt) {
      const e = this.eye();
      if (this.stk) {
        const s = sin(this.bob);
        const up = max(0, cos(this.bob));
        const b = min(1, this.v / 1.2);
        this.st.position.set(0.31, -e + 0.27 + 0.06 * up * b - this.hk * 1.2, -0.66 - 0.10 * s * b);
        this.st.rotation.set(-0.10 * s * b, 0, -0.05);
      } else {
        const j = min(1, this.v / 1.2);
        this.st.position.set(0, -e + 0.2 + sin(this.S.t * 31) * 0.0022 * j - this.hk * 1.4, -0.62 + 0.012 * sin(this.bob) * j);
        this.st.rotation.set(0, sin(this.bob) * 0.008 * j, sin(this.S.t * 23) * 0.003 * j);
      }
    }
    kies() {
      let best = null;
      let bd = 1e9;
      if (!this.hid)
        for (const a of this.S.acts) {
          if (a.on && !a.on(a)) continue;
          const d = hypot(a.x - this.x, a.z - this.z);
          if (d > (a.r || 1.5) || abs((a.y ?? this.y) - this.y) > 1.6) continue;
          const k = ((a.x - this.x) * -sin(this.yaw) + (a.z - this.z) * -cos(this.yaw)) / (d || 1);
          if (d > 0.55 && k < (a.k ?? 0.25)) continue;
          if (this.S.nav?.ray && a.muur !== false && d > 0.6 && !this.vrij(a)) continue;
          if (d - (a.voor || 0) < bd) (bd = d - (a.voor || 0)), (best = a);
        }
      this.act = best;
    }
    // nothing but the thing itself between you and it
    vrij(a) {
      const dx = a.x - this.x;
      const dz = a.z - this.z;
      const l = hypot(dx, dz);
      const r = this.S.nav.ray(this.x, this.z, dx / l, dz / l, l - 0.1);
      return !r || l - r.t < (a.diep || 0.75);
    }
  };

  // ------------------------------------------------------------------ staff on their rounds
  const HOOR = ["“Hallo? Is daar iemand?”", "“Hoorde ik daar nou iets?”", "“Meneer Jansen? Bent u dat?”", "“Wie loopt daar nog?”"];
  const ZIET = ["“Hé… wat beweegt daar?”", "“Wacht eens even…”", "“Zie ik dat nou goed?”"];
  c7.Wacht = class {
    // route: [[x, z, seconds to wait, yaw to look at], …]
    // o: { naam, v, zicht (metres), hoek (half the angle, in rad), oor, lamp, heen (walk there and back), zin }
    constructor(S, wie, route, o = {}) {
      Object.assign(this, { S, route, naam: "ZUSTER", v: 0.95, zicht: 8, hoek: 0.62, oor: 1, heen: false, on: true, snel: 1 }, o);
      this.p = new c7.Person(S, wie, { state: "mens", scale: o.scale || 1 });
      this.fl = new Uint16Array(S.nav.nx * S.nav.nz);
      if (o.lamp) {
        const T = c7.T;
        const l = (this.lamp = new T.SpotLight(0xfff0d0, o.lamp === true ? 30 : o.lamp, 15, 0.42, 0.75, 1.4));
        l.castShadow = true;
        l.shadow.mapSize.set(512, 512);
        l.shadow.camera.near = 0.3;
        l.shadow.camera.far = 14;
        l.shadow.bias = -0.0015;
        l.shadow.normalBias = 0.03;
        S.scene.add(l, l.target);
      }
      (S.wachters ||= []).push(this);
      this.reset();
    }
    reset(i = 0) {
      const [x, z, , yaw] = this.route[i];
      const n = this.route[(i + 1) % this.route.length];
      Object.assign(this, { x, z, i, dir: 1, a: 0, st: "loop", wt: 0, gx: null, gz: null, sayT: 0, zie: 0, hy: 0, hd: 0, vast: 0, ziet: 0 });
      Object.assign(this.p, { x, z, y: this.S.me?.floor?.(x, z) || 0, yaw: yaw ?? atan2(-(n[0] - x), -(n[1] - z)), vx: 0, vz: 0, vel: 0 });
      this.p.root.visible = this.on;
      this.p.pose(0, 1);
      this.p.place();
    }
    toon(on) {
      this.on = on;
      this.p.root.visible = on;
      if (this.lamp) this.lamp.visible = on;
      if (!on) this.a = 0;
    }
    ga(x, z) {
      if (this.gx === x && this.gz === z) return;
      this.gx = x;
      this.gz = z;
      this.S.nav.field(x, z, this.fl);
    }
    // walk towards gx, gz; true when there
    stap(dt, v, near = 0.35) {
      const p = this.p;
      const S = this.S;
      const l = hypot(this.gx - this.x, this.gz - this.z);
      let ux = (this.gx - this.x) / (l || 1);
      let uz = (this.gz - this.z) / (l || 1);
      if (l > 0.8) {
        const f = S.nav.dir(this.x, this.z, (this.fd ||= {}), this.fl);
        if (f.ok && f.d > 1) (ux = f.x), (uz = f.z);
      }
      const go = l > near ? v : 0;
      p.vx = c7.ease(p.vx, ux * go, 5, dt);
      p.vz = c7.ease(p.vz, uz * go, 5, dt);
      p.x += p.vx * dt;
      p.z += p.vz * dt;
      S.nav.slide(p, 0.27);
      p.vel = hypot(p.vx, p.vz);
      if (p.vel > 0.12) p.yaw += c7.clamp(turnTo(p.yaw, atan2(-p.vx, -p.vz)), -3.4 * dt, 3.4 * dt);
      p.ph += (p.vel / 0.72) * PI * dt;
      this.x = p.x;
      this.z = p.z;
      return l <= near;
    }
    // how well this one sees you now: 0 = not at all
    kan(f) {
      const S = this.S;
      if (f.hid || S.veilig || this.blind) return 0;
      const dx = f.x - this.x;
      const dz = f.z - this.z;
      const d = hypot(dx, dz);
      const lit = S.licht ? S.licht(f) : 1; // 1 = in the light, lower in the dark
      const reach = this.zicht * (f.crouch > 0.3 ? 0.62 : 1) * lit;
      if (d > reach) return 0;
      const a = abs(turnTo(this.p.yaw + this.hy, atan2(-dx, -dz)));
      const w = a < this.hoek ? 1 : a < this.hoek * 1.9 && d < 3.2 ? 0.45 : d < 0.9 ? 0.6 : 0;
      if (!w) return 0;
      // low things hide you when you crouch
      const r = S.nav.ray(this.x, this.z, dx / d, dz / d, d - 0.3, f.crouch > 0.4);
      if (r) return 0;
      return w * (0.35 + 1.25 * (1 - d / reach));
    }
    update(dt, t) {
      if (!this.on) return;
      const { S, p } = this;
      const f = S.me;
      this.sayT -= dt;
      const z = (this.ziet = S.ended || S.film ? 0 : this.kan(f));
      const d = hypot(f.x - this.x, f.z - this.z);
      if (z > 0) {
        this.a += z * dt * 0.38 * (S.streng ?? 1);
        this.lx = f.x;
        this.lz = f.z;
        this.vast = 0.9;
        if (this.a > 0.35 && this.sayT < 0) (this.sayT = 7), H.say(this.naam, pick(this.ziet_ || ZIET), 1700, "#ffd98a");
      } else {
        this.vast -= dt;
        if (this.vast < 0) this.a = max(0, this.a - dt * 0.22);
      }
      // hears you
      const hoor = f.noise * this.oor * (S.stil ?? 1);
      if (!z && hoor > d && !f.hid && this.st !== "zoek" && !S.ended && !S.film && !S.veilig) {
        // through a wall it is only half as loud
        if (S.nav.clear(this.x, this.z, f.x, f.z) || hoor * 0.55 > d) this.roep(f.x, f.z);
      }
      if (this.a >= 1 && !S.ended) {
        this.a = 1;
        this.st = "gepakt";
        S.betrapt?.(this);
      }
      if (this.st === "loop") {
        const q = this.route[this.i];
        this.ga(q[0], q[1]);
        const stop = this.a > 0.3 ? 0 : 1;
        if (this.stap(dt, this.v * stop * this.snel)) {
          this.wt += dt;
          if (q[3] !== undefined) p.yaw += c7.clamp(turnTo(p.yaw, q[3]), -2.4 * dt, 2.4 * dt);
          this.hd = 0.55 * sin(this.wt * 1.3);
          if (this.wt > (q[2] || 0)) {
            this.wt = 0;
            this.hd = 0;
            q[4]?.(this);
            if (this.heen) {
              if (this.i + this.dir < 0 || this.i + this.dir >= this.route.length) this.dir *= -1;
              this.i = c7.clamp(this.i + this.dir, 0, this.route.length - 1);
            } else this.i = (this.i + 1) % this.route.length;
          }
        } else this.hd = 0.28 * sin(t * 0.9 + p.sd);
        if (this.a > 0.3) p.yaw += c7.clamp(turnTo(p.yaw, atan2(-(this.lx - this.x), -(this.lz - this.z))), -2.6 * dt, 2.6 * dt);
        if (this.a > 0.62) this.roep(this.lx, this.lz, true);
      } else if (this.st === "zoek") {
        // first look, then go there, look around, and back to work
        this.wt += dt;
        if (this.wt < 0.9) {
          p.yaw += c7.clamp(turnTo(p.yaw, atan2(-(this.gx - this.x), -(this.gz - this.z))), -3 * dt, 3 * dt);
          p.vx = p.vz = p.vel = 0;
        } else if (!this.er) {
          if (this.stap(dt, this.v * (this.a > 0.5 ? 1.35 : 1.05), 0.9) || this.wt > 14) (this.er = 1), (this.wt = 10);
        } else {
          p.vel = c7.ease(p.vel, 0, 8, dt);
          this.hd = 0.9 * sin((this.wt - 10) * 1.7);
          if (this.wt > 13.6 && this.a < 0.3) {
            this.st = "loop";
            this.wt = this.hd = 0;
            if (this.sayT < 3) H.say(this.naam, pick(["“Zal de wind wel zijn.”", "“Ik word ook een dagje ouder.”", "“Niks. Gek.”"]), 1500, "#c8d8c8");
          }
        }
      } else if (this.st === "gepakt") {
        this.ga(f.x, f.z);
        this.stap(dt, 1.6, 1.25);
        p.yaw += turnTo(p.yaw, atan2(-(f.x - this.x), -(f.z - this.z))) * min(1, dt * 6);
      } else if (this.st === "vrij") this.doe?.(dt, t);
      this.hy = c7.ease(this.hy, this.hd, 5, dt);
      p.y = c7.ease(p.y, f.floor(p.x, p.z), 12, dt);
      p.pose(dt);
      p.b[2].rotation.y += this.hy;
      p.place();
      this.schijn();
    }
    schijn() {
      const l = this.lamp;
      if (!l) return;
      const { p } = this;
      const y = p.yaw + this.hy * 0.8;
      l.position.set(p.x - sin(p.yaw) * 0.32 + cos(p.yaw) * 0.22, p.y + 1.12, p.z - cos(p.yaw) * 0.32 - sin(p.yaw) * 0.22);
      l.target.position.set(l.position.x - sin(y) * 5, p.y + 0.35, l.position.z - cos(y) * 5);
    }
    // a sound (or a glimpse) over there
    roep(x, z, zag) {
      if (this.doof || !this.on || this.st === "gepakt" || this.st === "vrij") return;
      this.st = "zoek";
      this.er = 0;
      this.wt = 0;
      this.ga(x, z);
      if (!zag) this.a = max(this.a, 0.18);
      if (this.sayT < 0) (this.sayT = 6), H.say(this.naam, pick(HOOR), 1700, "#ffd98a");
    }
  };
  c7.wachters = (dt, S, t) => {
    let m = 0;
    for (const w of S.wachters || []) {
      w.update(dt, t);
      if (w.on) m = max(m, w.a);
    }
    S.alarm = m;
  };
  // something makes a noise: everybody near goes and looks
  c7.lawaai = (S, x, z, r) => {
    for (const w of S.wachters || []) if (hypot(w.x - x, w.z - z) < r) w.roep(x, z);
  };

  // ------------------------------------------------------------------ on the screen
  const PV = { v: null };
  // a place in the world to a place on the canvas; o.f is false when it is behind you
  c7.opBeeld = (S, x, y, z, o = {}) => {
    const v = (PV.v ||= new c7.T.Vector3());
    S.cam.updateMatrixWorld();
    v.set(x, y, z).applyMatrix4(S.cam.matrixWorldInverse.copy(S.cam.matrixWorld).invert());
    o.f = v.z < -0.1;
    o.d = -v.z;
    v.applyMatrix4(S.cam.projectionMatrix);
    o.x = (v.x * 0.5 + 0.5) * G.W;
    o.y = (0.5 - v.y * 0.5) * G.H;
    if (!o.f) (o.x = G.W - o.x), (o.y = G.H * 0.8);
    return o;
  };
  const Q = {};
  c7.sluipHud = (ctx, S, o = {}) => {
    const W = G.W;
    const Ht = G.H;
    const f = S.me;
    // where you are hiding
    if (f.hk > 0.02 && (f.hid || f.uit)) schuil(ctx, (f.hid || f.uit).soort, f.hk, S);
    // footsteps you hear round the corner
    for (const w of S.wachters || []) {
      if (!w.on || w.a > 0.03 || w.stil || S.film || S.ended) continue;
      const d = hypot(w.x - f.x, w.z - f.z);
      if ((w.ht = (w.ht || 0) - 1) < 0) (w.ht = 12), (w.dichtbij = d < 14 && (f.hid || f.crouch > 0.4 || !S.nav.clear(w.x, w.z, f.x, f.z)));
      if (!w.dichtbij || d > 14) continue;
      const q = c7.opBeeld(S, w.p.x, 0.9, w.p.z, Q);
      const x = c7.clamp(q.x, 40, W - 40);
      const y = c7.clamp(q.y, 90, Ht * 0.7);
      ctx.globalAlpha = 0.25 + 0.7 * (1 - d / 14);
      ctx.fillStyle = "#e8dcc0";
      const k = w.p.vel > 0.15 ? sin(w.p.ph) : 0;
      for (const s of [-1, 1]) {
        ctx.beginPath();
        ctx.ellipse(x + s * 5, y - max(0, s * k) * 6, 3.2, 6, s * 0.12, 0, 6.29);
        ctx.ellipse(x + s * 5, y + 9 - max(0, s * k) * 6, 2.4, 2.6, 0, 0, 6.29);
        ctx.fill();
      }
      H.text(ctx, Math.round(d) + " m", x, y + 25, 10, "#e8dcc0", "center", 600);
      ctx.globalAlpha = 1;
    }
    // who is looking at you
    for (const w of S.wachters || []) {
      if (!w.on || (w.a < 0.03 && w.st !== "zoek") || w.stil) continue;
      const q = c7.opBeeld(S, w.p.x, w.p.y + 2.02, w.p.z, Q);
      const x = c7.clamp(q.x, 34, W - 34);
      const y = c7.clamp(q.y, 60, Ht * 0.6);
      const off = !q.f || q.x < 30 || q.x > W - 30;
      const col = w.a > 0.66 ? "#ff5a3a" : w.a > 0.3 ? "#ffb03a" : "#ffe08a";
      ctx.lineWidth = 4;
      ctx.strokeStyle = "rgba(0,0,0,0.5)";
      ctx.beginPath();
      ctx.arc(x, y, 13, 0, 6.29);
      ctx.stroke();
      ctx.strokeStyle = col;
      ctx.beginPath();
      ctx.arc(x, y, 13, -PI / 2, -PI / 2 + 2 * PI * min(1, w.a));
      ctx.stroke();
      H.text(ctx, w.a > 0.66 ? "!" : "?", x, y + 6, 17, col, "center", 900);
      if (off) H.text(ctx, x < W / 2 ? "◀" : "▶", x + (x < W / 2 ? -22 : 22), y + 5, 13, col);
    }
    if (S.wachters?.length && o.oog !== false) {
      // the eye: how much danger there is
      const a = S.alarm || 0;
      const x = W / 2;
      const y = 26;
      const open = f.hid ? 0.08 : 0.25 + 0.75 * a;
      H.panel(ctx, x - 30, 10, 60, 32, 0.45);
      ctx.strokeStyle = a > 0.66 ? "#ff5a3a" : a > 0.2 ? "#ffc04a" : f.hid ? "#7ab8d8" : "#c8d0c8";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(x - 18, y);
      ctx.quadraticCurveTo(x, y - 20 * open, x + 18, y);
      ctx.quadraticCurveTo(x, y + 20 * open, x - 18, y);
      ctx.stroke();
      if (open > 0.15) {
        ctx.fillStyle = ctx.strokeStyle;
        ctx.beginPath();
        ctx.arc(x, y, 2 + 4 * open, 0, 6.29);
        ctx.fill();
      }
    }
    if (o.adem !== false) H.bar(ctx, 20, 30, 110, f.hijg ? "ADEM (hijgen…)" : "ADEM", S.adem, S.adem > 0.35 ? "#8ac8e0" : "#ff9a6a");
    if (S.doel) {
      ctx.font = "600 12px 'Segoe UI', Roboto, sans-serif";
      const w = ctx.measureText(S.doel).width;
      H.panel(ctx, W - w - 34, 12, w + 24, 24, 0.5);
      H.text(ctx, S.doel, W - 22, 28, 12, "#ffe2a8", "right", 600);
    }
    if (S.wijs && !f.hid) {
      const g = S.wijs;
      const q = c7.opBeeld(S, g.x, g.y ?? 1.6, g.z, Q);
      const d = hypot(g.x - f.x, g.z - f.z);
      if (d > (g.tot ?? 2)) {
        const x = c7.clamp(q.x, 26, W - 26);
        const y = c7.clamp(q.y, 74, Ht - 84);
        ctx.globalAlpha = 0.85;
        ctx.fillStyle = "#ffd98a";
        ctx.strokeStyle = "rgba(0,0,0,0.6)";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(x, y - 8);
        ctx.lineTo(x + 6, y);
        ctx.lineTo(x, y + 8);
        ctx.lineTo(x - 6, y);
        ctx.closePath();
        ctx.stroke();
        ctx.fill();
        H.text(ctx, `${g.txt ? g.txt + " · " : ""}${Math.round(d)} m`, x, y + 21, 10, "#ffe8c0", "center", 600);
        ctx.globalAlpha = 1;
      }
    }
    if (!S.film && !S.ended) c7.actHud(ctx, S);
    if (f.hid && !f.hid.vast && !S.ended) H.hint(ctx, "SPATIE = eruit   ·   ← → = rondkijken");
    c7.praatHud(ctx, S);
  };
  // what you see from the cupboard, from under the bed, from behind the curtain
  function schuil(ctx, soort, k, S) {
    const W = G.W;
    const Ht = G.H;
    ctx.save();
    ctx.globalAlpha = k;
    if (soort === "bed") {
      const g = ctx.createLinearGradient(0, 0, 0, Ht);
      g.addColorStop(0, "#020202");
      g.addColorStop(0.40, "#050504");
      g.addColorStop(0.52, "rgba(5,5,4,0)");
      g.addColorStop(0.82, "rgba(5,5,4,0)");
      g.addColorStop(1, "rgba(4,4,3,0.95)");
      ctx.fillStyle = g;
      ctx.fillRect(-20, -20, W + 40, Ht + 40);
    } else if (soort === "gordijn") {
      for (const s of [0, 1]) {
        const g = ctx.createLinearGradient(s ? W : 0, 0, s ? W * 0.60 : W * 0.40, 0);
        g.addColorStop(0, "#15110d");
        for (let i = 1; i < 8; i++) g.addColorStop(i / 9, i % 2 ? "#3a2f22" : "#1c160f");
        g.addColorStop(1, "#0a0806");
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.moveTo(s ? W + 20 : -20, -20);
        ctx.lineTo(s ? W * 0.60 : W * 0.40, -20);
        ctx.quadraticCurveTo(s ? W * 0.66 : W * 0.34, Ht * 0.6, s ? W * 0.62 : W * 0.38, Ht + 20);
        ctx.lineTo(s ? W + 20 : -20, Ht + 20);
        ctx.fill();
      }
    } else if (soort === "slaap") {
      // looking through your eyelashes
      for (const q of [0, 1]) {
        const g = ctx.createLinearGradient(0, q ? Ht : 0, 0, q ? Ht * 0.52 : Ht * 0.44);
        g.addColorStop(0, "#1a0d08");
        g.addColorStop(0.8, "#0c0604");
        g.addColorStop(1, "rgba(8,4,3,0.85)");
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.moveTo(-20, q ? Ht + 20 : -20);
        ctx.lineTo(W + 20, q ? Ht + 20 : -20);
        ctx.lineTo(W + 20, Ht * 0.5);
        ctx.quadraticCurveTo(W / 2, q ? Ht * 0.80 : Ht * 0.10, -20, Ht * 0.5);
        ctx.fill();
      }
    } else if (soort === "krant") {
      // behind a newspaper
      const y0 = Ht * 0.40 + 4 * sin(S.t * 1.1) + (1 - k) * Ht * 0.6;
      ctx.translate(W / 2, y0);
      ctx.rotate(0.012 * sin(S.t * 0.8));
      for (const q of [-1, 1]) {
        const g = ctx.createLinearGradient(0, 0, q * W * 0.46, 0);
        g.addColorStop(0, "#a9a496");
        g.addColorStop(0.12, "#d9d4c4");
        g.addColorStop(1, "#c4bfae");
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.moveTo(0, 8), ctx.lineTo(q * W * 0.46, -4), ctx.lineTo(q * W * 0.48, Ht), ctx.lineTo(0, Ht);
        ctx.fill();
        ctx.fillStyle = "#6a665c";
        for (let i = 0; i < 26; i++) for (let c = 0; c < 3; c++) if (!(q > 0 && i < 9) && !(q < 0 && c === 1 && i > 5 && i < 15)) ctx.fillRect(q * W * (0.06 + c * 0.135) - (q < 0 ? W * 0.115 : 0), 44 + i * 9, W * (0.115 - 0.02 * ((i * 7 + c) % 4 === 0)), 2.6);
        ctx.fillStyle = "#8d887b";
        if (q < 0) ctx.fillRect(-W * 0.31, 98, W * 0.115, 82);
      }
      ctx.fillStyle = "#23211c";
      ctx.textAlign = "center";
      ctx.font = "bold 21px Georgia, serif";
      ctx.fillText("De Dorpsbode", -W * 0.24, 30);
      ctx.font = "bold 17px Georgia, serif";
      ctx.fillText("BEWONER (89) WÉÉR ZOEK", W * 0.25, 38);
      ctx.font = "13px Georgia, serif";
      ctx.fillText("“Hij is slimmer dan hij eruitziet,”", W * 0.25, 62);
      ctx.fillText("zegt de directeur van Huize Avondrood", W * 0.25, 80);
    } else if (soort === "kast") {
      // louvres in the door
      ctx.fillStyle = "#070504";
      ctx.fillRect(-20, -20, W * 0.20 + 20, Ht + 40);
      ctx.fillRect(W * 0.80, -20, W * 0.20 + 20, Ht + 40);
      const n = 13;
      for (let i = 0; i <= n; i++) {
        const y = (i / n) * Ht;
        const g = ctx.createLinearGradient(0, y - 12, 0, y + 9);
        g.addColorStop(0, "#1c130c");
        g.addColorStop(0.7, "#0c0805");
        g.addColorStop(1, "#050302");
        ctx.fillStyle = g;
        ctx.fillRect(W * 0.19, y - 12, W * 0.62, 21);
      }
    }
    ctx.restore();
  }

  // ------------------------------------------------------------------ talking: a question with a few answers
  // S.praat = { wie, zin, keuze: [txt], t (seconds to answer), op(i) }
  c7.praat = (S, o) => {
    S.praat = { k: 0, T: 0, ...o };
    S.praat.k = 0;
  };
  c7.praatToets = (S, code) => {
    const p = S.praat;
    if (!p || p.T < 0.25) return false;
    const n = p.keuze.length;
    if (code === "ArrowUp" || code === "ArrowLeft") return (p.k = (p.k + n - 1) % n), true;
    if (code === "ArrowDown" || code === "ArrowRight") return (p.k = (p.k + 1) % n), true;
    const d = /^(Digit|Numpad)([1-9])$/.exec(code);
    if (d && +d[2] <= n) return kies(S, +d[2] - 1), true;
    return false;
  };
  const kies = (S, i) => {
    const p = S.praat;
    if (!p) return;
    S.praat = null;
    p.op(i);
  };
  c7.praatKies = (S) => S.praat && S.praat.T > 0.35 && (kies(S, S.praat.k), true);
  c7.praatTijd = (dt, S) => {
    const p = S.praat;
    if (!p) return;
    p.T += dt;
    if (p.t && p.T > p.t) kies(S, -1);
  };
  c7.praatHud = (ctx, S) => {
    const p = S.praat;
    if (!p) return;
    const W = G.W;
    const n = p.keuze.length;
    ctx.font = "600 13px 'Segoe UI', Roboto, sans-serif";
    const w = max(300, ctx.measureText(p.zin).width + 40, ...p.keuze.map((s) => ctx.measureText(s).width + 74));
    const h = 46 + n * 24 + (p.t ? 8 : 0);
    const x = W / 2 - w / 2;
    const y = G.H - h - 44;
    H.panel(ctx, x, y, w, h, 0.78);
    H.text(ctx, p.wie, x + 16, y + 17, 10, "#ffd98a", "left", 800);
    H.text(ctx, p.zin, x + 16, y + 35, 13, "#fff", "left", 600);
    p.keuze.forEach((s, i) => {
      const yy = y + 46 + i * 24;
      ctx.fillStyle = i === p.k ? "rgba(255,217,138,0.25)" : "rgba(255,255,255,0.06)";
      ctx.beginPath();
      ctx.roundRect(x + 12, yy, w - 24, 21, 4);
      ctx.fill();
      H.text(ctx, String(i + 1), x + 26, yy + 15, 11, "#ffd98a", "center", 800);
      H.text(ctx, s, x + 42, yy + 15, 12, "#fff", "left", 600);
    });
    if (p.t) {
      ctx.fillStyle = "rgba(255,255,255,0.15)";
      ctx.fillRect(x + 12, y + h - 9, w - 24, 4);
      ctx.fillStyle = p.T / p.t > 0.7 ? "#ff7a5a" : "#ffd98a";
      ctx.fillRect(x + 12, y + h - 9, (w - 24) * max(0, 1 - p.T / p.t), 4);
    }
  };

  // ------------------------------------------------------------------ a scene that plays by itself
  // l: [[seconds, function(S)], …], each once; every(dt, t) runs all the time; end at the last one
  c7.film = (S, l, every) => {
    S.film = { l, i: 0, t: 0, every };
    S.praat = null;
    if (S.me?.hid) S.me.eruit();
  };
  c7.filmLoop = (dt, S) => {
    const F = S.film;
    if (!F) return false;
    F.t += dt;
    F.every?.(dt, F.t);
    while (F.i < F.l.length && F.t >= F.l[F.i][0]) F.l[F.i++][1]?.(S);
    if (F.i >= F.l.length && S.film === F) S.film = null;
    return true;
  };
  // the director fetches you. o: { x, z (where she comes from), zin: [three lines], L, wie, extra(dt,t), na: seconds }
  c7.opgepakt = (S, o) => {
    const f = S.me;
    const D = o.D || (S.dir ||= new c7.Person(S, "mens_directeur", { state: "mens" }));
    D.root.visible = true;
    Object.assign(D, { x: o.x, z: o.z, y: f.floor(o.x, o.z), vx: 0, vz: 0, vel: 0, yaw: atan2(-(f.x - o.x), -(f.z - o.z)) });
    const l = [];
    let t = o.t0 ?? 0.3;
    for (const z of o.zin) {
      l.push([t, () => H.say(z[2] || "DE DIRECTEUR", z[0], (z[1] || 2.6) * 1000, z[3] || "#ffd98a")]);
      t += z[1] || 2.6;
    }
    l.push([t, () => (S.dicht = 1)], [t + 1.6, () => o.L.win(0.4)]);
    S.veilig = true;
    S.wijs = null;
    S.doel = "";
    c7.film(S, l, (dt, T) => {
      const d = hypot(f.x - D.x, f.z - D.z);
      const v = d > (o.dicht || 1.7) ? min(1.35, (d - (o.dicht || 1.7)) * 2 + 0.2) : 0;
      D.vx = c7.ease(D.vx, ((f.x - D.x) / d) * v, 5, dt);
      D.vz = c7.ease(D.vz, ((f.z - D.z) / d) * v, 5, dt);
      D.x += D.vx * dt;
      D.z += D.vz * dt;
      D.vel = hypot(D.vx, D.vz);
      D.ph += (D.vel / 0.72) * PI * dt;
      D.y = f.floor(D.x, D.z);
      D.yaw += turnTo(D.yaw, atan2(-(f.x - D.x), -(f.z - D.z))) * min(1, dt * 5);
      D.pose(dt);
      D.place();
      f.kijk(D.x, D.y + 1.52, D.z, dt, 3.2);
      f.update(dt, { freeze: true });
      o.extra?.(dt, T);
    });
  };
  // the picture closes; use in after() and update()
  c7.oogDicht = (dt, S, v = 1.1) => {
    const u = c7.post.u.fade;
    u.value = S.dicht ? min(1, u.value + dt * v) : max(0, u.value - dt * 0.9);
  };

  // ------------------------------------------------------------------ the standard level
  c7.sluipLevel = (d) =>
    c7.level({
      fov: 68,
      near: 0.04,
      far: 300,
      ...d,
      action(S) {
        if (S.film) return;
        if (S.praat) return void c7.praatKies(S);
        if (d.action?.call(d, S)) return;
        S.me.space();
      },
      pointer(S) {
        if (S.praat || S.me.locked || window.C7_TEST) return this.action(S);
        S.me.click();
      },
      key(S, code, rep) {
        if (S.praat && c7.praatToets(S, code)) return true;
        if (!rep) return d.key?.call(d, S, code);
      },
      update(dt, S, t) {
        c7.praatTijd(dt, S);
        c7.oogDicht(dt, S);
        if (c7.filmLoop(dt, S)) return void d.film?.call(this, dt, S, t);
        d.update.call(this, dt, S, t);
      },
      after(dt, S, over) {
        c7.oogDicht(dt, S);
        const w = S.gepakt;
        if (w) {
          w.update(dt, S.t);
          S.me.kijk(w.p.x, w.p.y + 1.5, w.p.z, dt, 4);
          S.me.update(dt, { freeze: true });
          if (over > 1.5) S.dicht = 1;
        } else if (!S.film) S.me?.update(dt, { freeze: true });
        d.after?.call(this, dt, S, over);
      },
      draw(ctx, S, t) {
        c7.sluipHud(ctx, S, d.hud || {});
        d.over?.call(d, ctx, S, t);
      },
    });
  // too early: one of the staff has you
  const PAK = ["“Meneer! Wat doet ú hier?”", "“Hup, terug naar bed jij.”", "“Mooi niet. Kom maar mee.”", "“Waar denkt u dat u heen gaat?”"];
  c7.vang = (S, w, L, zin) => {
    if (S.ended || S.film) return;
    S.gepakt = w;
    S.praat = null;
    if (S.me.hid) S.me.eruit();
    H.say(w.naam, zin || pick(PAK), 2300, "#ff9a7a");
    L.lose(`${c7.naam(w.naam)} heeft je betrapt.`, 2.5);
  };
  // sitting down on the seat of your walking frame: rolzit in update(), rolzitActie in action()
  c7.rolzit = (dt, S, eye = 1.5) => {
    const f = S.me;
    S.zitk = c7.ease(S.zitk || 0, S.zit ? 1 : 0, 4, dt);
    f.o.eye = eye - 0.34 * S.zitk;
    if (S.zit && (S.zit += dt) > 1 && (G.held.up || G.held.down)) S.zit = 0;
    return !!S.zit;
  };
  c7.rolzitActie = (S) => {
    const f = S.me;
    if (S.zit) return S.zit > 0.5 && (S.zit = 0), true;
    if (f.hid || f.act) return false;
    if (f.v < 1.2 || S.adem < 0.6) {
      S.zit = 0.01;
      f.vx = f.vz = 0;
      c7.once(S, "zit", "Hè hè.", "Even zitten. Lopen of spatie = weer opstaan.", 2000, "#a8c8d8");
    }
    return true;
  };
  c7.naam = (s) => s[0] + s.slice(1).toLowerCase().replace(/ (\w)/g, (m, a) => " " + a.toUpperCase());
  // back to a clean start
  c7.sluipReset = (S) => {
    Object.assign(S, { gepakt: null, film: null, praat: null, dicht: 0, alarm: 0, veilig: false, ended: null, waas: S.me?.o.waas || 0 });
    c7.post.u.fade.value = 0;
    if (S.dir) S.dir.root.visible = false;
  };
})();
