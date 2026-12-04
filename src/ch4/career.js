(() => {
  // Chapter 4: the career picked in level 1 decides every level after it.
  G.career = null;

  G.CAREERS = {
    soldaat: { label: "Amerikaanse soldaat", short: "Soldaat", color: "#6aa0ff", emoji: "🪖" },
    spion: { label: "Spion in Noord-Korea", short: "Spion", color: "#ff6a6a", emoji: "🕵️" },
    huurmoordenaar: { label: "Huurmoordenaar", short: "Huurmoordenaar", color: "#c0c0c0", emoji: "🎯" },
    marine: { label: "Space marine", short: "Space marine", color: "#7affd0", emoji: "👽" },
  };
  G.CAREER_IDS = Object.keys(G.CAREERS);

  G.setCareer = (id) => {
    G.career = id;
  };

  // levels 2..10 per career, filled in by each career's level files
  G.CAREER_LEVELS = {};
  for (const id of G.CAREER_IDS) G.CAREER_LEVELS[id] = {};
  // a career is playable once its final level exists
  G.careerReady = (id) => !!G.CAREER_LEVELS[id][10];

  const careerId = () => (G.CAREERS[G.career] ? G.career : "soldaat");

  function placeholder(n) {
    return {
      get title() {
        return `Level ${n} — ${G.CAREERS[careerId()].short}: nog in aanbouw`;
      },
      intro: "Dit level wordt nog gebouwd. Klik op <strong>Start level</strong> om door te gaan.",
      drawBackground(ctx) {
        ctx.fillStyle = "#1a1a24";
        ctx.fillRect(0, 0, G.W, G.H);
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

  // A chapter slot that behaves like whichever career level belongs in it.
  G.careerSlot = (n) =>
    new Proxy(
      {},
      {
        get(_, prop) {
          const id = careerId();
          const L = G.CAREER_LEVELS[id][n] || (placeholders[`${id}${n}`] ||= placeholder(n));
          const v = L[prop];
          return typeof v === "function" ? v.bind(L) : v;
        },
      },
    );

  // soldier gear
  G.soldierLook = (base = G.playerKidLook()) => ({ ...base, shirt: "#5a6a3a", pants: "#4a4a32" });
  G.ENEMY_LOOK = () => G.randomLook({ shirt: "#8a7a5a", pants: "#5a4a3a", hairColor: "#1a1212" });

  // helmet on top of a G.drawKid figure drawn at (x, y) with scale s
  // head centre and head scale of a G.drawKid figure
  G.headOf = (x, y, s, facing = 1, adult = true) => {
    const k = adult ? G.ADULT_HEAD : 1;
    return { x: x + facing * 2 * s, y: y + ((adult ? -22 : -2) - 52) * s, k, u: s * k };
  };
  G.drawHelmet = (ctx, x, y, s, facing = 1, adult = true, color = "#4a5a2a") => {
    const h = G.headOf(x, y, s, facing, adult);
    const cy = h.y - 2 * h.u;
    const g = ctx.createLinearGradient(h.x - 18 * h.u, cy - 18 * h.u, h.x + 18 * h.u, cy);
    g.addColorStop(0, G.shadeOf(color, 1.25));
    g.addColorStop(1, G.shadeOf(color, 0.7));
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(h.x, cy, 18 * h.u, Math.PI, 0);
    ctx.fill();
    ctx.fillStyle = G.shadeOf(color, 0.6);
    ctx.fillRect(h.x - 20 * h.u, cy - 1 * h.u, 40 * h.u, 4 * h.u);
    ctx.strokeStyle = "rgba(0,0,0,0.35)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(h.x, cy, 18 * h.u, Math.PI, 0);
    ctx.stroke();
  };

  // spy gear: dark suit, sunglasses
  G.spyLook = (base = G.playerKidLook()) => ({ ...base, shirt: "#22242c", pants: "#15161a" });
  G.drawShades = (ctx, x, y, s, facing = 1, adult = true) => {
    const h = G.headOf(x, y, s, facing, adult);
    const ey = h.y - 2.5 * h.u;
    const x0 = h.x + facing * 3 * h.u, w = 13 * h.u;
    ctx.fillStyle = "#0a0a0a";
    ctx.beginPath();
    ctx.roundRect(facing > 0 ? x0 : x0 - w, ey - 2.6 * h.u, w, 5.2 * h.u, 2 * h.u);
    ctx.fill();
    ctx.fillStyle = "rgba(255,255,255,0.25)";
    ctx.fillRect(facing > 0 ? x0 + w * 0.55 : x0 - w * 0.45, ey - 2 * h.u, 2 * h.u, 1.5 * h.u);
  };
  // North Korean guards and police: olive uniform with a peaked cap
  G.NK_LOOK = () => ({ ...G.randomLook({ shirt: "#5a6040", pants: "#4a5034", hairColor: "#1a1212", hair: "kort" }), ...G.SKINS.wit });
  G.drawCap = (ctx, x, y, s, facing = 1, adult = true, color = "#5a6040") => {
    const h = G.headOf(x, y, s, facing, adult);
    const u = h.u, cx = h.x, cy = h.y - 10 * u;
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.ellipse(cx, cy, 18 * u, 7 * u, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#8a1818";
    ctx.fillRect(cx - 16 * u, cy + 3 * u, 32 * u, 3 * u);
    ctx.fillStyle = "#1a1a1a";
    ctx.fillRect(cx + (facing > 0 ? 4 : -18) * u, cy + 6 * u, 14 * u, 3 * u);
  };

  // President Goudkuif: navy suit, red tie, a golden quiff
  G.presLook = (base = G.playerKidLook()) => ({ ...base, shirt: "#1c2a5a", pants: "#141c3a", hairColor: "#f0c030", hair: "kort" });
  G.drawQuiff = (ctx, x, y, s, facing = 1, adult = true) => {
    const h = G.headOf(x, y, s, facing, adult);
    const u = h.u, hy = h.y - 14 * u;
    ctx.fillStyle = "#d8a828";
    ctx.beginPath();
    ctx.ellipse(h.x + facing * 4 * u, hy, 16 * u, 7 * u, facing * -0.35, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#f4d060";
    ctx.beginPath();
    ctx.ellipse(h.x + facing * 8 * u, hy - 2 * u, 7 * u, 3 * u, facing * -0.35, 0, Math.PI * 2);
    ctx.fill();
  };
  G.drawTie = (ctx, x, y, s, adult = true) => {
    const ty = y + ((adult ? -30 : -18) - (adult ? 26 : 18)) * s;
    ctx.fillStyle = "#c02020";
    ctx.fillRect(x - 1.5 * s, ty, 3 * s, 14 * s);
  };

  // the hitman: black suit, red tie
  G.hitLook = (base = G.playerKidLook()) => ({ ...base, shirt: "#141414", pants: "#141414", hairColor: "#2a1a12", hair: "kort" });

  // simple rifle in the hand returned by G.drawKid
  G.drawRifle = (ctx, hand, angle, facing, s = 1, flash = false) => {
    ctx.save();
    ctx.translate(hand.x, hand.y);
    ctx.rotate(angle);
    if (facing < 0) ctx.scale(1, -1);
    ctx.scale(s, s);
    ctx.fillStyle = "#222";
    ctx.fillRect(-4, -3, 36, 6);
    ctx.fillRect(6, 3, 6, 9);
    ctx.fillStyle = "#5a3a1a";
    ctx.fillRect(-12, -2, 9, 7);
    if (flash) {
      ctx.fillStyle = "#ffd24a";
      ctx.beginPath();
      ctx.arc(36, 0, 6, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  };

  // the space marine: white suit, bubble helmet, laser gun
  G.marineLook = (base = G.playerKidLook()) => ({ ...base, shirt: "#d8e0ea", pants: "#a8b4c4" });
  G.drawSpaceHelmet = (ctx, x, y, s, facing = 1, adult = true) => {
    const cx = x + facing * 2 * s;
    const cy = y + ((adult ? -22 : -2) - 53) * s;
    s *= adult ? 0.86 : 1;
    ctx.fillStyle = "rgba(122,255,208,0.18)";
    ctx.beginPath();
    ctx.arc(cx, cy, 24 * s, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "rgba(225,235,245,0.95)";
    ctx.lineWidth = Math.max(1.5, 3 * s);
    ctx.stroke();
    ctx.fillStyle = "rgba(255,255,255,0.55)";
    ctx.beginPath();
    ctx.ellipse(cx - facing * 9 * s, cy - 10 * s, 5 * s, 3 * s, -0.5 * facing, 0, Math.PI * 2);
    ctx.fill();
  };
  G.drawLaserGun = (ctx, hand, angle, facing, s = 1, flash = false) => {
    ctx.save();
    ctx.translate(hand.x, hand.y);
    ctx.rotate(angle);
    if (facing < 0) ctx.scale(1, -1);
    ctx.scale(s, s);
    ctx.fillStyle = "#c8d0e0";
    ctx.fillRect(-6, -4, 30, 8);
    ctx.fillStyle = "#8a96aa";
    ctx.fillRect(4, 4, 6, 8);
    ctx.fillStyle = "#7affd0";
    ctx.fillRect(22, -2, 6, 4);
    if (flash) {
      ctx.fillStyle = "rgba(122,255,208,0.8)";
      ctx.beginPath();
      ctx.arc(30, 0, 7, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  };
  // little green alien standing with its feet at (x, y)
  G.drawAlien = (ctx, x, y, s, t, o = {}) => {
    if (G.fx) G.fx.onFigure(x, y, s, o, true);
    if (o.dead) {
      // lying on its side, a little darker
      ctx.save();
      ctx.translate(x, y - 10 * s);
      ctx.rotate((Math.PI / 2) * (o.facing || 1));
      ctx.translate(0, 28 * s);
      drawAlienBody(ctx, 0, 0, s, 0, { still: true, color: o.color ? G.shadeOf(o.color, 0.75) : "#4aa05a" });
      ctx.restore();
      return;
    }
    drawAlienBody(ctx, x, y, s, t, o);
  };
  function drawAlienBody(ctx, x, y, s, t, o) {
    const step = o.still ? 0 : Math.sin(t * 10 + (o.seed || 0)) * 3 * s;
    const body = o.flash ? "#fff" : o.color || "#6ae07a";
    ctx.fillStyle = body;
    ctx.beginPath();
    ctx.ellipse(x, y - 30 * s, 12 * s, 14 * s, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillRect(x - 7 * s, y - 20 * s, 14 * s, 14 * s);
    ctx.strokeStyle = body;
    ctx.lineWidth = 2 * s;
    ctx.beginPath();
    ctx.moveTo(x - 5 * s, y - 42 * s);
    ctx.lineTo(x - 9 * s, y - 52 * s);
    ctx.moveTo(x + 5 * s, y - 42 * s);
    ctx.lineTo(x + 9 * s, y - 52 * s);
    ctx.stroke();
    ctx.fillStyle = "#ffd24a";
    ctx.beginPath();
    ctx.arc(x - 9 * s, y - 53 * s, 2.5 * s, 0, Math.PI * 2);
    ctx.arc(x + 9 * s, y - 53 * s, 2.5 * s, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#111";
    ctx.beginPath();
    ctx.ellipse(x - 5 * s, y - 32 * s, 4 * s, 5.5 * s, -0.3, 0, Math.PI * 2);
    ctx.ellipse(x + 5 * s, y - 32 * s, 4 * s, 5.5 * s, 0.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = o.flash ? "#ddd" : "#3a9a4a";
    ctx.lineWidth = 4 * s;
    ctx.beginPath();
    ctx.moveTo(x - 4 * s, y - 7 * s);
    ctx.lineTo(x - 5 * s + step, y);
    ctx.moveTo(x + 4 * s, y - 7 * s);
    ctx.lineTo(x + 5 * s - step, y);
    ctx.stroke();
  }
})();
