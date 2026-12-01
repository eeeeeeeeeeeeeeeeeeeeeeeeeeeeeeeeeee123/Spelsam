(() => {
  // Chapter 6: a time machine drops you in the past as a knight, viking or samurai.
  const { W, H } = G;
  G.warrior = null;
  G.WARRIORS = {
    ridder: { label: "Ridder", emoji: "🛡️", color: "#c0c8d8", era: "Europa, 1250" },
    viking: { label: "Viking", emoji: "⚓", color: "#d0a060", era: "Scandinavië, 900" },
    samoerai: { label: "Samoerai", emoji: "⛩️", color: "#e05050", era: "Japan, 1600" },
  };
  G.WARRIOR_IDS = Object.keys(G.WARRIORS);
  G.setWarrior = (id) => {
    G.warrior = id;
  };
  G.WARRIOR_LEVELS = { ridder: {}, viking: {}, samoerai: {} };
  const wid = () => (G.WARRIORS[G.warrior] ? G.warrior : "ridder");
  function placeholder(n) {
    return {
      get title() {
        return `Level ${n} — ${G.WARRIORS[wid()].label}: nog in aanbouw`;
      },
      intro: "Dit level wordt nog gebouwd.",
      drawBackground(ctx) {
        ctx.fillStyle = "#111";
        ctx.fillRect(0, 0, W, H);
      },
      start(api) {
        this.api = api;
        this.done = false;
      },
      update() {
        if (!this.done) {
          this.done = true;
          this.api.complete();
        }
      },
      render(ctx) {
        this.drawBackground(ctx);
      },
      hud() {
        return "";
      },
    };
  }
  const placeholders = {};
  G.warriorSlot = (n) =>
    new Proxy(
      {},
      {
        get(_, prop) {
          const id = wid();
          const L = G.WARRIOR_LEVELS[id][n] || (placeholders[`${id}${n}`] ||= placeholder(n));
          const v = L[prop];
          return typeof v === "function" ? v.bind(L) : v;
        },
      },
    );

  // ---- looks ----
  const wx = (G.wx = {});
  const GEAR = {
    ridder: { shirt: "#8a8e96", pants: "#4a4e56", weapon: "sword", shield: "heater" },
    viking: { shirt: "#6a4a2a", pants: "#3a3020", weapon: "axe", shield: "round" },
    samoerai: { shirt: "#5a1a1a", pants: "#1a1a24", weapon: "katana", shield: null },
  };
  wx.GEAR = GEAR;
  wx.playerLook = (kind) => ({ ...G.playerKidLook(), shirt: GEAR[kind].shirt, pants: GEAR[kind].pants });
  wx.foeLook = (kind, o = {}) => {
    const base = G.randomLook();
    const hair = { ridder: "kort", viking: G.pick(["lang", "krullen", "kort"]), samoerai: "kort" }[kind];
    const hairColor = { ridder: G.pick(["#3a2a1a", "#6a4a2a", "#1a1410"]), viking: G.pick(["#c8a050", "#a06030", "#d8c080"]), samoerai: "#111" }[kind];
    return { ...base, ...G.SKINS.wit, shirt: o.shirt || GEAR[kind].shirt, pants: o.pants || GEAR[kind].pants, hair, hairColor, gender: "jongen", ...o };
  };

  // ---- weapons (drawn at the hand returned by G.drawKid) ----
  wx.drawWeapon = (ctx, hand, angle, s, kind, glow) => {
    ctx.save();
    ctx.translate(hand.x, hand.y);
    ctx.rotate(angle);
    ctx.scale(s, s);
    if (glow) {
      ctx.shadowColor = glow === "heavy" ? "#ff2020" : "#ffd060";
      ctx.shadowBlur = glow === "heavy" ? 22 : 14;
    }
    if (kind === "sword") {
      ctx.fillStyle = "#5a3a1a";
      ctx.fillRect(-8, -2.5, 10, 5);
      ctx.fillStyle = "#b09030";
      ctx.fillRect(2, -8, 4, 16);
      const g = ctx.createLinearGradient(0, -3, 0, 3);
      g.addColorStop(0, "#f0f2f6");
      g.addColorStop(1, "#8a90a0");
      ctx.fillStyle = glow ? "#fff4c0" : g;
      ctx.beginPath();
      ctx.moveTo(6, -3);
      ctx.lineTo(50, -2);
      ctx.lineTo(56, 0);
      ctx.lineTo(50, 2);
      ctx.lineTo(6, 3);
      ctx.fill();
    } else if (kind === "katana") {
      ctx.fillStyle = "#1a1a1a";
      ctx.fillRect(-12, -2.5, 14, 5);
      ctx.fillStyle = "#c0a040";
      ctx.beginPath();
      ctx.ellipse(3, 0, 2, 5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = glow ? "#fff4c0" : "#e8ecf2";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(5, 0);
      ctx.quadraticCurveTo(32, -1, 60, -6);
      ctx.stroke();
    } else if (kind === "axe") {
      ctx.fillStyle = "#6a4a2a";
      ctx.fillRect(-10, -2, 44, 4);
      ctx.fillStyle = glow ? "#fff4c0" : "#9aa0aa";
      ctx.beginPath();
      ctx.moveTo(28, -2);
      ctx.quadraticCurveTo(34, -16, 42, -14);
      ctx.lineTo(42, 10);
      ctx.quadraticCurveTo(34, 10, 30, 2);
      ctx.fill();
    } else if (kind === "spear") {
      ctx.fillStyle = "#6a4a2a";
      ctx.fillRect(-26, -1.5, 80, 3);
      ctx.fillStyle = "#c8ccd4";
      ctx.beginPath();
      ctx.moveTo(54, -4);
      ctx.lineTo(66, 0);
      ctx.lineTo(54, 4);
      ctx.fill();
    } else if (kind === "club") {
      ctx.fillStyle = "#3a2a1a";
      ctx.beginPath();
      ctx.moveTo(-6, -3);
      ctx.lineTo(50, -8);
      ctx.lineTo(50, 8);
      ctx.lineTo(-6, 3);
      ctx.fill();
      ctx.fillStyle = "#8a8e96";
      for (let i = 0; i < 5; i++) ctx.fillRect(20 + i * 7, -9, 3, 3);
    } else if (kind === "bow") {
      ctx.strokeStyle = "#6a4a2a";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(0, 0, 18, -1.2, 1.2);
      ctx.stroke();
      ctx.strokeStyle = "rgba(230,230,220,0.8)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(Math.cos(-1.2) * 18, Math.sin(-1.2) * 18);
      ctx.lineTo(Math.cos(1.2) * 18, Math.sin(1.2) * 18);
      ctx.stroke();
    }
    ctx.restore();
  };

  // helmets on top of a G.drawKid head
  wx.drawHelmet = (ctx, x, y, s, facing, kind) => {
    const h = G.headOf(x, y, s, facing, true);
    const u = h.u;
    if (kind === "ridder") {
      // mail coif + nasal helm
      ctx.fillStyle = "#7a7e88";
      ctx.beginPath();
      ctx.arc(h.x, h.y + 2 * u, 17 * u, Math.PI * 0.95, Math.PI * 0.05, false);
      ctx.lineTo(h.x + 15 * u * facing * 0, h.y + 14 * u);
      ctx.fill();
      ctx.fillStyle = "#a8acb6";
      ctx.beginPath();
      ctx.arc(h.x, h.y - 3 * u, 16 * u, Math.PI, 0);
      ctx.fill();
      ctx.fillStyle = "#6a6e78";
      ctx.fillRect(h.x + facing * 9 * u - 1.5 * u, h.y - 4 * u, 3 * u, 10 * u);
    } else if (kind === "viking") {
      ctx.fillStyle = "#7a7e86";
      ctx.beginPath();
      ctx.arc(h.x, h.y - 3 * u, 16.5 * u, Math.PI, 0);
      ctx.fill();
      ctx.fillStyle = "#5a5e66";
      ctx.fillRect(h.x - 16.5 * u, h.y - 4 * u, 33 * u, 3 * u);
      ctx.fillRect(h.x + facing * 10 * u - 1.5 * u, h.y - 4 * u, 3 * u, 9 * u);
      ctx.fillRect(h.x - 1.5 * u, h.y - 19 * u, 3 * u, 16 * u);
    } else if (kind === "samoerai") {
      ctx.fillStyle = "#1a1416";
      ctx.beginPath();
      ctx.arc(h.x, h.y - 3 * u, 16.5 * u, Math.PI, 0);
      ctx.fill();
      // neck guard
      ctx.fillStyle = "#2a1a1c";
      ctx.beginPath();
      ctx.moveTo(h.x - 18 * u, h.y - 2 * u);
      ctx.lineTo(h.x - facing * 22 * u, h.y + 10 * u);
      ctx.lineTo(h.x - facing * 2 * u, h.y + 6 * u);
      ctx.fill();
      // golden crest
      ctx.strokeStyle = "#d0a030";
      ctx.lineWidth = 2.5 * u;
      ctx.beginPath();
      ctx.moveTo(h.x - 12 * u, h.y - 30 * u);
      ctx.quadraticCurveTo(h.x, h.y - 14 * u, h.x + 12 * u, h.y - 30 * u);
      ctx.stroke();
    }
  };

  wx.drawShield = (ctx, x, y, s, facing, type, front) => {
    const sx = x + facing * (front ? 14 : -6) * s, sy = y - 40 * s;
    ctx.save();
    ctx.translate(sx, sy);
    ctx.scale(s, s);
    if (type === "heater") {
      ctx.fillStyle = "#e8e4dc";
      ctx.beginPath();
      ctx.moveTo(-11, -16);
      ctx.lineTo(11, -16);
      ctx.lineTo(11, 2);
      ctx.quadraticCurveTo(8, 14, 0, 20);
      ctx.quadraticCurveTo(-8, 14, -11, 2);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = "#b02020";
      ctx.fillRect(-2.5, -14, 5, 30);
      ctx.fillRect(-10, -6, 20, 5);
      ctx.strokeStyle = "rgba(0,0,0,0.4)";
      ctx.lineWidth = 1.2;
      ctx.stroke();
    } else if (type === "round") {
      ctx.fillStyle = "#8a5a2a";
      ctx.beginPath();
      ctx.arc(0, 0, 16, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "#5a3a1a";
      ctx.lineWidth = 2;
      for (let i = 0; i < 4; i++) {
        ctx.beginPath();
        ctx.moveTo(Math.cos((i * Math.PI) / 2) * 16, Math.sin((i * Math.PI) / 2) * 16);
        ctx.lineTo(0, 0);
        ctx.stroke();
      }
      ctx.fillStyle = "#9aa0aa";
      ctx.beginPath();
      ctx.arc(0, 0, 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "#4a4e56";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(0, 0, 16, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();
  };

  // a full warrior; o: facing, armAngle (local), pose, flash, dizzy, angry, look, block, glow, weapon, noHelmet
  wx.drawWarrior = (ctx, x, y, s, kind, o = {}) => {
    const facing = o.facing || 1;
    const gear = GEAR[kind];
    const look = o.look || wx.playerLook(kind);
    const shield = o.shield === undefined ? gear.shield : o.shield;
    if (shield && !o.block && o.pose !== "down") wx.drawShield(ctx, x, y, s, facing, shield, false);
    // fur cloak for vikings, tabard for knights
    const hand = G.drawKid(ctx, x, y, s, look, { adult: true, ...o, facing });
    if (o.pose === "down") return hand;
    if (kind === "ridder") {
      ctx.fillStyle = o.tabard || "#9a1a1a";
      ctx.fillRect(x - 7 * s, y - 58 * s, 14 * s, 30 * s);
      ctx.fillStyle = "#e0c040";
      ctx.fillRect(x - 1.2 * s, y - 54 * s, 2.4 * s, 16 * s);
      ctx.fillRect(x - 5 * s, y - 49 * s, 10 * s, 2.4 * s);
    } else if (kind === "viking") {
      ctx.fillStyle = "#8a7a6a";
      ctx.beginPath();
      ctx.ellipse(x, y - 60 * s, 13 * s, 5 * s, 0, 0, Math.PI * 2);
      ctx.fill();
    } else if (kind === "samoerai") {
      ctx.fillStyle = "rgba(0,0,0,0.35)";
      for (let i = 0; i < 4; i++) ctx.fillRect(x - 10 * s, y - 56 * s + i * 6 * s, 20 * s, 1.5 * s);
      ctx.fillStyle = "#2a2a30";
      ctx.fillRect(x - 11 * s, y - 32 * s, 22 * s, 8 * s);
    }
    if (!o.noHelmet) wx.drawHelmet(ctx, x, y, s, facing, kind);
    const weapon = o.weapon === undefined ? gear.weapon : o.weapon;
    if (weapon) wx.drawWeapon(ctx, hand, G.heldAngle(o.armAngle ?? 0.6, facing), s * 0.9, weapon, o.heavy ? "heavy" : o.glow);
    if (o.heavy) {
      ctx.strokeStyle = "rgba(255,40,40,0.7)";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(hand.x, hand.y, 16 * s + Math.random() * 4, 0, Math.PI * 2);
      ctx.stroke();
    }
    if (shield && o.block) wx.drawShield(ctx, x, y, s, facing, shield, true);
    return hand;
  };

  // ---- animals ----
  wx.drawWolf = (ctx, x, y, s, t, o = {}) => {
    const f = o.facing || 1;
    const run = Math.sin(t * 14 + (o.seed || 0)) * 4 * s;
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(f, 1);
    ctx.fillStyle = "rgba(0,0,0,0.25)";
    ctx.beginPath();
    ctx.ellipse(0, 0, 18 * s, 4 * s, 0, 0, Math.PI * 2);
    ctx.fill();
    const col = o.flash ? "#fff" : o.color || "#5a5a5e";
    ctx.strokeStyle = G.shadeOf(col.startsWith("#") ? col : "#5a5a5e", 0.75);
    ctx.lineWidth = 4 * s;
    ctx.beginPath();
    ctx.moveTo(-10 * s, -10 * s);
    ctx.lineTo(-12 * s - run, 0);
    ctx.moveTo(10 * s, -10 * s);
    ctx.lineTo(12 * s + run, 0);
    ctx.stroke();
    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.ellipse(0, -14 * s, 18 * s, 8 * s, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(18 * s, -20 * s, 8 * s, 6 * s, -0.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(22 * s, -20 * s);
    ctx.lineTo(32 * s, -16 * s);
    ctx.lineTo(22 * s, -14 * s);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(14 * s, -24 * s);
    ctx.lineTo(16 * s, -32 * s);
    ctx.lineTo(20 * s, -25 * s);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(-18 * s, -16 * s);
    ctx.quadraticCurveTo(-30 * s, -20 * s, -30 * s, -10 * s);
    ctx.lineTo(-18 * s, -12 * s);
    ctx.fill();
    ctx.fillStyle = "#ffd040";
    ctx.fillRect(20 * s, -23 * s, 2.5 * s, 2 * s);
    if (o.attack) {
      ctx.fillStyle = "#fff";
      ctx.fillRect(26 * s, -16 * s, 4 * s, 2 * s);
    }
    ctx.restore();
  };

  wx.drawBear = (ctx, x, y, s, t, o = {}) => {
    const f = o.facing || 1;
    const run = Math.sin(t * 8 + (o.seed || 0)) * 4 * s;
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(f, 1);
    ctx.fillStyle = "rgba(0,0,0,0.25)";
    ctx.beginPath();
    ctx.ellipse(0, 0, 26 * s, 6 * s, 0, 0, Math.PI * 2);
    ctx.fill();
    const col = o.flash ? "#fff" : o.color || "#5a3a22";
    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.ellipse(-12 * s, -6 * s + run * 0.3, 7 * s, 8 * s, 0, 0, Math.PI * 2);
    ctx.ellipse(12 * s, -6 * s - run * 0.3, 7 * s, 8 * s, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(0, -22 * s, 26 * s, 15 * s, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(26 * s, -28 * s, 11 * s, 10 * s, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(22 * s, -38 * s, 4 * s, 0, Math.PI * 2);
    ctx.arc(31 * s, -37 * s, 4 * s, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = G.shadeOf(col.startsWith("#") ? col : "#5a3a22", 0.6);
    ctx.beginPath();
    ctx.ellipse(35 * s, -26 * s, 4 * s, 3 * s, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#111";
    ctx.fillRect(29 * s, -31 * s, 2.5 * s, 2.5 * s);
    ctx.restore();
  };
})();
