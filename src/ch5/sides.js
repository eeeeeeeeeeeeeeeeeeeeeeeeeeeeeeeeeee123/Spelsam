(() => {
  // Chapter 5: hero or villain, picked in level 1; every later level depends on it.
  G.side = null;
  G.SIDES = {
    held: { label: "Superheld", short: "Held", color: "#4a8ae0", emoji: "🦸" },
    schurk: { label: "Superschurk", short: "Schurk", color: "#a040c0", emoji: "🦹" },
  };
  G.SIDE_IDS = Object.keys(G.SIDES);
  G.setSide = (id) => {
    G.side = id;
  };
  G.SIDE_LEVELS = { held: {}, schurk: {} };
  const sideId = () => (G.SIDES[G.side] ? G.side : "held");

  function placeholder(n) {
    return {
      get title() {
        return `Level ${n} — ${G.SIDES[sideId()].short}: nog in aanbouw`;
      },
      intro: "Dit level wordt nog gebouwd.",
      drawBackground(ctx) {
        ctx.fillStyle = "#111";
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
  G.sideSlot = (n) =>
    new Proxy(
      {},
      {
        get(_, prop) {
          const id = sideId();
          const L = G.SIDE_LEVELS[id][n] || (placeholders[`${id}${n}`] ||= placeholder(n));
          const v = L[prop];
          if (prop === "intro" && L.blockHint) return v + G.sx.BLOCK_HINT;
          return typeof v === "function" ? v.bind(L) : v;
        },
      },
    );
})();
