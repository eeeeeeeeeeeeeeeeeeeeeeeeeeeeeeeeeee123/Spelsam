(() => {
  const { W, H } = G;
  const sx = G.sx;
  const wx = G.wx;

  // enemy types for the past
  Object.assign(sx.TYPES, {
    swordsman: { hp: 5, speed: 82, human: true, melee: true, range: 22, reach: 44, windup: 430, dmg: 1 },
    spearman: { hp: 5, speed: 70, human: true, melee: true, range: 38, reach: 62, windup: 520, dmg: 1 },
    archer: { hp: 3, speed: 60, human: true, range: 220, fire: 2100, shot: 300, shotKind: "arrow" },
    berserker: { hp: 12, speed: 78, human: true, melee: true, range: 22, reach: 48, windup: 620, dmg: 2, r: 14 },
    wolf: { hp: 3, speed: 145, melee: true, range: 8, reach: 34, windup: 280, dmg: 1, r: 12 },
    bear: { hp: 18, speed: 72, melee: true, range: 14, reach: 52, windup: 650, dmg: 2, r: 18 },
    ninja: { hp: 4, speed: 135, human: true, melee: true, range: 110, reach: 40, windup: 300, dmg: 1, fire: 1700, shot: 340, shotKind: "shuriken" },
    rider: { hp: 7, speed: 120, human: true, charger: true, r: 16 },
    ally: { hp: 7, speed: 88, human: true, ally: true, melee: true, range: 22, reach: 44, windup: 450, dmg: 1 },
  });
  const WEAPON_OF = { swordsman: null, spearman: "spear", archer: "bow", berserker: "axe", ninja: "katana" };

  // spawn a warrior/animal of a culture ("ridder", "viking", "samoerai", "bandit")
  wx.spawn = (L, type, x, y, culture, extra = {}) => {
    const e = sx.spawn(L, type, x, y, extra);
    if (type === "wolf" || type === "bear") {
      e.bleeds = true;
      e.draw = (ctx, q, t) => (type === "wolf" ? wx.drawWolf : wx.drawBear)(ctx, q.x, q.y, type === "wolf" ? 0.85 : 0.9, t, { facing: q.facing, flash: q.flash > 0, seed: q.seed, attack: q.mw > 0, color: q.color });
      e.drawDead = (ctx, q, t) => {
        ctx.save();
        ctx.translate(q.x, q.y);
        ctx.scale(1, -0.6);
        (type === "wolf" ? wx.drawWolf : wx.drawBear)(ctx, 0, 30, type === "wolf" ? 0.85 : 0.9, 0, { facing: q.facing, color: q.color });
        ctx.restore();
        if (!q.pooled) {
          q.pooled = true;
          G.fx.pool(q.x, q.y + 4, 22);
        }
      };
      return e;
    }
    const cult = culture === "bandit" ? "viking" : culture;
    const shirt = culture === "bandit" ? G.pick(["#4a3a2a", "#3a3a30", "#5a4a3a"]) : extra.shirt;
    e.culture = cult;
    e.look = wx.foeLook(cult, shirt ? { shirt, pants: "#2a2420" } : {});
    let weapon = WEAPON_OF[type] !== undefined && WEAPON_OF[type] !== null ? WEAPON_OF[type] : wx.GEAR[cult].weapon;
    if (type === "rider") weapon = cult === "samoerai" ? "spear" : "sword";
    e.weapon = weapon;
    e.shield = type === "swordsman" || type === "spearman" ? wx.GEAR[cult].shield : null;
    e.helmet = culture !== "bandit";
    if (cult === "ridder" && !extra.tabard) e.tabard = "#2a4a2a";
    e.draw = (ctx, q, t, L2) => {
      const lp = q.ally ? { x: q.x + q.facing * 40, y: q.y } : L2.p;
      const ang = Math.atan2(lp.y - q.y, lp.x - q.x);
      let arm = G.clamp(q.facing === 1 ? ang : Math.PI - ang, -1.3, 1);
      if (q.mw > 0 || q.state === "wind") arm = -1.8;
      else if (q.swingAnim > 0 || q.state === "charge") arm = 0.6;
      if (type === "rider") {
        wx.drawHorse(ctx, q.x, q.y, 0.7, t, { facing: q.facing, flash: q.flash > 0, run: q.state === "charge" ? 2 : 1 });
        wx.drawWarrior(ctx, q.x - q.facing * 2, q.y - 30, 0.46, cult, { look: q.look, facing: q.facing, pose: "sit", armAngle: arm, flash: q.flash > 0, glow: q.state === "wind", weapon: q.weapon, shield: null, noHelmet: !q.helmet, noShadow: true });
        return;
      }
      wx.drawWarrior(ctx, q.x, q.y, 0.48, cult, { look: q.look, facing: q.facing, pose: "walk", t, armAngle: arm, flash: q.flash > 0, glow: q.mw > 0, angry: true, weapon: q.weapon, shield: q.shield, noHelmet: !q.helmet, tabard: q.tabard });
    };
    e.drawDead = (ctx, q, t) => {
      if (type === "rider") wx.drawHorse(ctx, q.x + 20, q.y, 0.7, 0, { facing: q.facing, down: true });
      G.drawKid(ctx, q.x, q.y, 0.48, q.look, { adult: true, t, facing: q.facing, pose: "down" });
    };
    return e;
  };

  wx.drawHorse = (ctx, x, y, s, t, o = {}) => {
    const f = o.facing || 1;
    const run = o.down ? 0 : Math.sin(t * 12 * (o.run || 1)) * 6 * s;
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(f, o.down ? -0.5 : 1);
    if (o.down) ctx.translate(0, 40);
    const col = o.flash ? "#fff" : o.color || "#5a3a22";
    ctx.fillStyle = "rgba(0,0,0,0.25)";
    ctx.beginPath();
    ctx.ellipse(0, 0, 30 * s, 6 * s, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = G.shadeOf(col.startsWith("#") ? col : "#5a3a22", 0.7);
    ctx.lineWidth = 5 * s;
    ctx.beginPath();
    ctx.moveTo(-18 * s, -26 * s);
    ctx.lineTo(-20 * s - run, 0);
    ctx.moveTo(-10 * s, -26 * s);
    ctx.lineTo(-8 * s + run, 0);
    ctx.moveTo(14 * s, -26 * s);
    ctx.lineTo(12 * s + run, 0);
    ctx.moveTo(22 * s, -26 * s);
    ctx.lineTo(24 * s - run, 0);
    ctx.stroke();
    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.ellipse(0, -34 * s, 30 * s, 12 * s, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(22 * s, -40 * s);
    ctx.lineTo(34 * s, -64 * s);
    ctx.lineTo(46 * s, -60 * s);
    ctx.lineTo(32 * s, -34 * s);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(44 * s, -60 * s, 10 * s, 6 * s, 0.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#1a1410";
    ctx.beginPath();
    ctx.moveTo(26 * s, -44 * s);
    ctx.lineTo(34 * s, -66 * s);
    ctx.lineTo(30 * s, -44 * s);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(-30 * s, -36 * s);
    ctx.quadraticCurveTo(-42 * s, -30 * s, -40 * s, -14 * s);
    ctx.lineTo(-32 * s, -32 * s);
    ctx.fill();
    ctx.restore();
  };

  // ---- player in top-down levels ----
  const MISSILES = {
    ridder: { kind: "spear", cost: 34, cd: 600, speed: 470, dmg: 4, life: 900, name: "werpspeer" },
    viking: { kind: "axe", cost: 30, cd: 520, speed: 440, dmg: 4, life: 900, name: "werpbijl" },
    samoerai: { kind: "shuriken", cost: 16, cd: 280, speed: 560, dmg: 2, life: 800, name: "shuriken" },
  };
  wx.MISSILES = MISSILES;

  wx.drawPlayerTop = (ctx, L, t) => {
    const p = L.p;
    const ang = Math.atan2(L.aim.y - (p.y - 30), L.aim.x - p.x);
    const blocking = sx.blocking(L);
    let arm = -0.7;
    if (p.punchAnim > 0) arm = -1.8 + (2.4 * (1 - p.punchAnim / 160));
    else if (blocking) arm = -1.35;
    ctx.globalAlpha = p.invuln > 300 && Math.floor(t * 12) % 2 ? 0.55 : 1;
    wx.drawWarrior(ctx, p.x, p.y + 12, 0.5, L.kind, { facing: p.facing, pose: p.moving ? "walk" : "stand", t, armAngle: arm, block: blocking });
    ctx.globalAlpha = 1;
    if (p.punchAnim > 0) {
      ctx.strokeStyle = `rgba(255,255,255,${0.5 * (p.punchAnim / 160)})`;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(p.x, p.y - 18, 38, ang - 1.0, ang + 1.0);
      ctx.stroke();
    }
  };

  // shared setup for a top-down melee level
  wx.setupTop = (L, o = {}) => {
    sx.setup(L, o);
    L.kind = G.WARRIORS[G.warrior] ? G.warrior : "ridder";
    if (o.kind) L.kind = o.kind;
    const inp = sx.inputs(L);
    if (!o.keepAction) L.onAction = inp.onAction;
    L.onPointer = inp.onPointer;
    L.onPointerMove = inp.onPointerMove;
    L.canBlock = true;
    L.blockAll = false;
    L.meleeRange = 42;
    L.meleeArc = 1.15;
    L.punchDmg = o.punchDmg || 3;
    L.missile = MISSILES[L.kind];
    L.drawPlayerFn = wx.drawPlayerTop;
    L.p = sx.newPlayer(o.x ?? W / 2, o.y ?? H - 60, "held", { hp: o.hp || 7, speed: o.speed || 155 });
    L.aim = { x: W / 2, y: 100 };
  };

  wx.controls = (kind) =>
    `<strong>WASD</strong> = lopen, <strong>SPATIE</strong> = ${kind === "viking" ? "bijlslag" : "zwaardslag"}, <strong>B</strong> ingedrukt = ${kind === "samoerai" ? "pareren" : "schild omhoog"}, <strong>klik</strong> = ${MISSILES[kind].name} gooien.`;

  // ---- one-on-one duels (side-on, using G.makeFightLevel) ----
  // backgrounds for duels and training
  wx.BG = {
    village(ctx, t) {
      const g = ctx.createLinearGradient(0, 0, 0, H);
      g.addColorStop(0, "#2a1a1a");
      g.addColorStop(0.5, "#5a2a1a");
      g.addColorStop(1, "#2a2016");
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, W, H);
      for (let i = 0; i < 5; i++) {
        const x = 20 + i * 110;
        ctx.fillStyle = "#2a1e16";
        ctx.beginPath();
        ctx.moveTo(x, 110);
        ctx.lineTo(x + 45, 60);
        ctx.lineTo(x + 90, 110);
        ctx.fill();
        ctx.fillStyle = "#3a2a1e";
        ctx.fillRect(x + 6, 110, 78, 40);
        if (i % 2 === 0) {
          ctx.fillStyle = `rgba(255,${120 + Math.random() * 60},30,0.6)`;
          ctx.beginPath();
          ctx.arc(x + 45, 70 + Math.sin(t * 9 + i) * 4, 18 + Math.random() * 6, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.fillStyle = "#3a3024";
      ctx.fillRect(0, 150, W, H - 150);
      ctx.fillStyle = "rgba(0,0,0,0.15)";
      for (let i = 0; i < 30; i++) ctx.fillRect((i * 83) % W, 160 + ((i * 47) % 280), 30, 4);
    },
    beach(ctx, t) {
      const g = ctx.createLinearGradient(0, 0, 0, 160);
      g.addColorStop(0, "#5a6a80");
      g.addColorStop(1, "#c0a888");
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, W, 160);
      ctx.fillStyle = "#3a5a6a";
      ctx.fillRect(0, 110, W, 50);
      ctx.fillStyle = "rgba(255,255,255,0.3)";
      for (let i = 0; i < 6; i++) ctx.fillRect(((i * 97 + t * 20) % (W + 60)) - 60, 150 + (i % 2) * 4, 50, 2);
      // shipwreck
      ctx.fillStyle = "#3a2a1a";
      ctx.beginPath();
      ctx.moveTo(380, 150);
      ctx.quadraticCurveTo(450, 175, 520, 140);
      ctx.lineTo(500, 120);
      ctx.lineTo(400, 130);
      ctx.fill();
      ctx.fillRect(445, 50, 5, 80);
      ctx.fillStyle = "#c8b898";
      ctx.fillRect(0, 160, W, H - 160);
      ctx.fillStyle = "rgba(0,0,0,0.06)";
      for (let i = 0; i < 40; i++) ctx.fillRect((i * 61) % W, 170 + ((i * 37) % 270), 10, 2);
    },
    courtyard(ctx) {
      ctx.fillStyle = "#5a6070";
      ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = "#6a7080";
      for (let x = 0; x < W; x += 40) for (let y = 0; y < 150; y += 20) ctx.fillRect(x + ((y / 20) % 2) * 20, y, 38, 18);
      for (const x of [60, 240, 420]) {
        ctx.fillStyle = "#9a1a1a";
        ctx.fillRect(x, 20, 50, 90);
        ctx.fillStyle = "#e0c040";
        ctx.fillRect(x + 22, 30, 6, 60);
        ctx.fillRect(x + 8, 50, 34, 6);
      }
      ctx.fillStyle = "#7a7468";
      ctx.fillRect(0, 150, W, H - 150);
      ctx.fillStyle = "#6a6458";
      for (let x = 0; x < W; x += 60) for (let y = 150; y < H; y += 40) ctx.fillRect(x + ((y / 40) % 2) * 30, y, 58, 2);
    },
    garden(ctx, t) {
      ctx.fillStyle = "#2a3040";
      ctx.fillRect(0, 0, W, H);
      // pagoda roof and blossom trees
      ctx.fillStyle = "#1a1a1e";
      ctx.beginPath();
      ctx.moveTo(150, 90);
      ctx.quadraticCurveTo(270, 50, 390, 90);
      ctx.lineTo(360, 100);
      ctx.lineTo(180, 100);
      ctx.fill();
      ctx.fillStyle = "#4a2a20";
      ctx.fillRect(190, 100, 160, 50);
      for (const x of [50, 480]) {
        ctx.fillStyle = "#3a2a20";
        ctx.fillRect(x - 4, 70, 8, 80);
        ctx.fillStyle = "rgba(230,160,190,0.85)";
        for (let k = 0; k < 6; k++) {
          ctx.beginPath();
          ctx.arc(x + Math.cos(k) * 22, 60 + Math.sin(k * 1.7) * 14, 16, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.fillStyle = "#b8b0a0";
      ctx.fillRect(0, 150, W, H - 150);
      ctx.strokeStyle = "rgba(0,0,0,0.12)";
      for (let y = 160; y < H; y += 10) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        for (let x = 0; x <= W; x += 30) ctx.lineTo(x, y + Math.sin(x * 0.05) * 2);
        ctx.stroke();
      }
      ctx.fillStyle = "rgba(240,180,200,0.8)";
      for (let i = 0; i < 14; i++) {
        const px = (i * 71 + t * 30) % W, py = (i * 53 + t * 40) % H;
        ctx.fillRect(px, py, 3, 2);
      }
    },
    ring(ctx, t) {
      const g = ctx.createLinearGradient(0, 0, 0, 150);
      g.addColorStop(0, "#3a4a5a");
      g.addColorStop(1, "#8a8a80");
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, W, 150);
      ctx.fillStyle = "#2a3020";
      for (let i = 0; i < 9; i++) {
        ctx.beginPath();
        ctx.moveTo(i * 70 - 20, 150);
        ctx.lineTo(i * 70 + 15, 70 + (i % 3) * 15);
        ctx.lineTo(i * 70 + 50, 150);
        ctx.fill();
      }
      // a crowd of the clan
      for (let i = 0; i < 18; i++) {
        ctx.fillStyle = ["#5a3a2a", "#4a4a3a", "#6a4a3a"][i % 3];
        ctx.beginPath();
        ctx.arc(15 + i * 30, 140 + (i % 2) * 4, 10, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = "#6a6a5a";
      ctx.fillRect(0, 150, W, H - 150);
      ctx.strokeStyle = "rgba(220,210,180,0.5)";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.ellipse(W / 2, 270, 230, 110, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = "#4a4a40";
      for (let i = 0; i < 12; i++) {
        const a = (i / 12) * Math.PI * 2;
        ctx.fillRect(W / 2 + Math.cos(a) * 230 - 3, 270 + Math.sin(a) * 110 - 14, 6, 14);
      }
    },
    dojo(ctx) {
      ctx.fillStyle = "#4a3424";
      ctx.fillRect(0, 0, W, 150);
      for (let x = 0; x < W; x += 90) {
        ctx.fillStyle = "#e8e0c8";
        ctx.fillRect(x + 6, 20, 78, 110);
        ctx.strokeStyle = "#3a2a1a";
        ctx.lineWidth = 2;
        ctx.strokeRect(x + 6, 20, 78, 110);
        ctx.beginPath();
        ctx.moveTo(x + 45, 20);
        ctx.lineTo(x + 45, 130);
        ctx.moveTo(x + 6, 75);
        ctx.lineTo(x + 84, 75);
        ctx.stroke();
      }
      ctx.fillStyle = "#c8b888";
      ctx.fillRect(0, 150, W, H - 150);
      ctx.strokeStyle = "rgba(0,0,0,0.15)";
      for (let x = 0; x < W; x += 80) {
        ctx.beginPath();
        ctx.moveTo(x, 150);
        ctx.lineTo(x, H);
        ctx.stroke();
      }
    },
    yard(ctx) {
      const g = ctx.createLinearGradient(0, 0, 0, 150);
      g.addColorStop(0, "#6a8098");
      g.addColorStop(1, "#a8a898");
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, W, 150);
      ctx.fillStyle = "#7a7468";
      ctx.fillRect(0, 60, W, 90);
      for (let x = 0; x < W; x += 30) ctx.fillRect(x, 48, 18, 14);
      ctx.fillStyle = "#6a5a40";
      ctx.fillRect(0, 150, W, H - 150);
      ctx.fillStyle = "rgba(0,0,0,0.08)";
      for (let i = 0; i < 40; i++) ctx.fillRect((i * 67) % W, 160 + ((i * 41) % 280), 14, 3);
    },
  };

  wx.makeDuel = (cfg) => {
    const me = cfg.me, foe = cfg.foe;
    let foeLook = null;
    const lvl = G.makeFightLevel({
      title: cfg.title,
      intro: cfg.intro,
      bounds: { minX: 50, maxX: W - 50, minY: 200, maxY: H - 30 },
      labels: { player: cfg.playerLabel || "Jij", enemy: cfg.foeName },
      enemySpeed: cfg.enemySpeed || 110,
      enemyHp: cfg.enemyHp || 100,
      stats: cfg.stats || {},
      winText: cfg.winText,
      loseReason: cfg.loseReason,
      script: cfg.script,
      makePrelude: cfg.makePrelude,
      drawBackground: wx.BG[cfg.bg],
      drawIdle(ctx, t) {
        wx.drawWarrior(ctx, 150, 330, 1, me, { facing: 1, t, armAngle: -0.9 });
        wx.drawWarrior(ctx, 390, 330, 1, foe, { look: cfg.foeLookFixed || wx.foeLook(foe, cfg.foeLookOpts || {}), facing: -1, t, armAngle: -0.9, weapon: cfg.foeWeapon, shield: cfg.foeShield, tabard: cfg.foeTabard || "#1a3a8a" });
      },
      drawActor(ctx, who, pos, facing, stance, t) {
        if (who === "player") {
          wx.drawWarrior(ctx, pos.x, pos.y, 1, me, { facing, t, armAngle: stance.angle, flash: stance.flash, dizzy: stance.dizzy, block: !!G.held.block && stance.angle === G.FIGHT_ANGLES.guard, pose: "stand", weapon: cfg.myWeapon });
        } else {
          foeLook ||= cfg.foeLookFixed || wx.foeLook(foe, cfg.foeLookOpts || {});
          wx.drawWarrior(ctx, pos.x, pos.y, 1, foe, { look: foeLook, facing, t, armAngle: stance.angle, glow: stance.glow, heavy: stance.heavy, flash: stance.flash, angry: stance.angry, pose: stance.dizzy ? "down" : "stand", weapon: cfg.foeWeapon, shield: cfg.foeShield, noHelmet: cfg.foeNoHelmet, tabard: cfg.foeTabard || "#1a3a8a" });
        }
      },
    });
    // a fresh opponent face each time the level starts
    const start = lvl.start;
    lvl.start = function (api) {
      foeLook = null;
      start.call(this, api);
    };
    return lvl;
  };
})();
