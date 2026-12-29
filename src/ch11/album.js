// Chapter 11 (chapter 10 on the screen): you have dementia, and your life is in a photo album that has gone blurry.
// Every photograph is a level from an earlier chapter, exactly as it was. This file: which ones, the story around
// them, the album on the start screen, and a thin wrapper that puts an old level in this chapter.
(() => {
  const c7 = G.c7;
  const { sin, PI, min, max } = Math;
  const roos = (s) => `<b class="roos">Roos:</b> “${s}”`;
  const henk = (s) => `<b class="henk">Henk:</b> “${s}”`;
  const jij = (s) => `<b class="jij">Jij:</b> “${s}”`;

  // h: the chapter it comes from, wie: what you had chosen there, was: how old you are in the photograph
  const MEM = (G.c11mem = [
    { h: 0, L: () => G.level9, naam: "Het gevecht", was: "nog niet geboren", bij: "De eerste ruzie",
      zin: [roos("Dit is de oudste, pap. Jij en je tweeling. Jullie maakten toen al ruzie."), jij("Wie is pap?")] },
    { h: 1, L: () => G.c2level1, naam: "De baby-arena", was: "1 jaar", bij: "Zijn eerste vijf vijanden",
      zin: [jij("Ik was het eerst. Met vijf minuten."), roos("Zie je wel dat het er nog zit! Kijk, hier ben je één.")] },
    { h: 2, L: () => G.c3level4, naam: "Boksclub", was: "14 jaar", bij: "Drie rondes, vol huis",
      zin: [roos("Veertien. Je neus is nooit meer recht geworden."), jij("…O ja. Verrek.") + " Je voelt aan je neus."] },
    { h: 3, L: () => G.CAREER_LEVELS.soldaat[4], naam: "Konvooi", was: "24 jaar", bij: "Waar hij nooit over praat",
      zin: [roos("Over deze wilde je nooit praten. Zal ik omslaan?"), jij("Nee. Laat maar open. Ik moest ze thuisbrengen.")] },
    { h: 4, L: () => G.SIDE_LEVELS.held[10], naam: "De mega-mech", was: "40 jaar", bij: "Niemand gelooft dit",
      zin: [roos("Deze gelooft niemand hier in huis."), jij("Maar jij wel?"), roos("Ik wel. Ik stond beneden te kijken.")] },
    { h: 5, L: () => G.WARRIOR_LEVELS.ridder[3], naam: "Het toernooi", was: "43 jaar", bij: "Te paard, in 1350",
      zin: [jij("Marie? Waar is mijn paard?"), roos("Ik ben Roos, pap. Maar ik weet wel waar je paard is. Kijk.")] },
    { h: 6, L: () => G.c7level10, naam: "Wingsuit op je verjaardag", was: "60 jaar", bij: "De korte route naar de taart",
      zin: [roos("Wij stonden beneden met taart. Ik heb de hele tijd mijn ogen dichtgehad."), jij("Ik niet.")] },
    { h: 7, L: () => G.c8level8, naam: "Het zinkende schip", was: "68 jaar", bij: "De Zeemeeuw, bij storm",
      zin: [henk("Weet je nog, die boot? Ik op de brug, jij tot je nek in het water."), jij("Henk. Jij bent Henk."), henk("Al mijn hele leven.")] },
    { h: 8, L: () => G.c9level9, naam: "De tornado", was: "79 jaar", bij: "Zeven mensen in de laadbak",
      zin: [roos("Bijna tachtig, en dan met een pick-up op een tornado af."), jij("Er zaten nog mensen."), roos("Ja, pap. Er zaten nog mensen.")] },
    { h: 9, L: () => G.c11level10, naam: "De laatste rit", was: "85 jaar", bij: "36 kilometer per uur",
      zin: ["Vandaag ben je <b>honderd</b>. De slingers hangen. Er is nog één foto wazig.", roos("Deze heb ik zelf gemaakt. Vanuit de auto. Ik reed erachter.")] },
  ]);

  // ------------------------------------------------------------------ the photographs, sharp and faded
  const FOTO = G.FOTOS.map((src) => {
    const im = new Image();
    im.src = src;
    return im;
  });
  c7.albumFoto = FOTO;
  const vaag = [];
  // a photograph in w x h; k: 0 = gone, 1 = sharp
  const foto = (g, i, x, y, w, h, k) => {
    const im = FOTO[i];
    g.fillStyle = "#cfc6b2";
    g.fillRect(x, y, w, h);
    if (!im.complete || !im.naturalWidth) return;
    if (k < 1) {
      let c = vaag[i];
      if (!c) {
        const klein = document.createElement("canvas");
        klein.width = 9;
        klein.height = 7;
        klein.getContext("2d").drawImage(im, 0, 0, 9, 7);
        c = vaag[i] = document.createElement("canvas");
        c.width = 72;
        c.height = 56;
        const q = c.getContext("2d");
        q.imageSmoothingQuality = "high";
        q.drawImage(klein, 0, 0, 72, 56);
        q.fillStyle = "rgba(222,214,196,0.5)";
        q.fillRect(0, 0, 72, 56);
      }
      g.imageSmoothingEnabled = true;
      g.imageSmoothingQuality = "high";
      g.drawImage(c, x, y, w, h);
    }
    if (k > 0) {
      g.globalAlpha = k;
      g.drawImage(im, x, y, w, h);
      g.globalAlpha = 1;
    }
  };
  G.c11foto = foto;
  // stuck on the page, with a white edge and little corners
  const geplakt = (g, i, x, y, w, rot, k, onder) => {
    const h = w * 0.75;
    const r = max(3, w * 0.03);
    g.save();
    g.translate(x, y);
    g.rotate(rot);
    g.fillStyle = "rgba(40,25,10,0.28)";
    g.fillRect(-w / 2 - r + 3, -h / 2 - r + 4, w + 2 * r, h + 2 * r);
    g.fillStyle = "#f6f2e8";
    g.fillRect(-w / 2 - r, -h / 2 - r, w + 2 * r, h + 2 * r);
    foto(g, i, -w / 2, -h / 2, w, h, k);
    g.fillStyle = "#2c2620";
    const e = w * 0.09;
    for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
      g.beginPath();
      g.moveTo(a * (w / 2 + r + 2), b * (h / 2 + r + 2));
      g.lineTo(a * (w / 2 + r + 2 - e), b * (h / 2 + r + 2));
      g.lineTo(a * (w / 2 + r + 2), b * (h / 2 + r + 2 - e));
      g.fill();
    }
    if (onder) {
      g.fillStyle = `rgba(58,42,26,${0.25 + 0.75 * k})`;
      g.textAlign = "center";
      g.font = `italic ${Math.round(w * 0.072)}px Georgia, serif`;
      onder.forEach((s, n) => g.fillText(s, 0, h / 2 + r + w * (0.095 + n * 0.085)));
    }
    g.restore();
  };
  const bladzij = (g, x, y, w, h, kant) => {
    const v = g.createLinearGradient(x, 0, x + w, 0);
    const a = ["#e9dfc8", "#d6c9ab", "#8f8062"];
    (kant < 0 ? [[0, a[0]], [0.82, a[1]], [1, a[2]]] : [[0, a[2]], [0.18, a[1]], [1, a[0]]]).forEach((q) => v.addColorStop(...q));
    g.fillStyle = v;
    g.fillRect(x, y, w, h);
  };
  const boek = (g, x, y, w, h) => {
    g.fillStyle = "rgba(0,0,0,0.45)";
    g.fillRect(x - 6, y + 2, w + 16, h + 14);
    g.fillStyle = "#4a1e1a";
    g.fillRect(x - 9, y - 7, w + 18, h + 14);
    bladzij(g, x, y, w / 2, h, -1);
    bladzij(g, x + w / 2, y, w / 2, h, 1);
  };

  // the album on the start screen: on the left what you have just found again, on the right what is next
  const teken = (cv, n, k) => {
    const g = cv.getContext("2d");
    const W = cv.width, H = cv.height;
    const t = g.createLinearGradient(0, 0, 0, H);
    t.addColorStop(0, "#3a2415");
    t.addColorStop(1, "#22140b");
    g.fillStyle = t;
    g.fillRect(0, 0, W, H);
    g.fillStyle = "rgba(0,0,0,0.16)";
    for (let y = 0; y < H; y += 54) g.fillRect(0, y, W, 2);
    boek(g, 70, 20, W - 140, 318);
    if (n > 0) geplakt(g, n - 1, 70 + (W - 140) * 0.25, 150, 290, -0.02, k, [`${MEM[n - 1].bij} (${MEM[n - 1].was})`]);
    else {
      g.fillStyle = "#4a3420";
      g.textAlign = "center";
      g.font = "italic 34px Georgia, serif";
      ["Voor papa.", "Zodat je ons", "niet kwijtraakt.", "x Roos"].forEach((s, i) => g.fillText(s, 70 + (W - 140) * 0.25, 116 + i * 46));
    }
    geplakt(g, n, 70 + (W - 140) * 0.75, 150, 290, 0.025, 0, ["?"]);
    // all ten along the edge of the table
    for (let i = 0; i < 10; i++) geplakt(g, i, 82 + i * 84, 392, 66, 0.05 * sin(i * 2.3), i < n - 1 ? 1 : i === n - 1 ? k : 0);
  };
  let timer = 0;
  // n: the memory that comes next, or -1 for the other chapters
  G.c11album = (n) => {
    clearInterval(timer);
    c7.straks = n < 0 ? null : () => MEM.slice(n + 1).map((m) => m.L()).find((l) => l?.is3d)?.def;
    const cv = document.getElementById("introMap");
    cv.classList.toggle("album", n >= 0);
    document.getElementById("introScreen").classList.toggle("album", n >= 0);
    if (n < 0) return;
    cv.classList.remove("hidden");
    let k = n ? -0.35 : 1;
    const p = () => teken(cv, n, max(0, min(1, k)) ** 2 * (3 - 2 * max(0, min(1, k))));
    p();
    timer = setInterval(() => {
      k += 0.022;
      p();
      if (k >= 1.2 || cv.offsetParent === null) clearInterval(timer);
    }, 40);
  };
  // the open album in the 3D scenes: two pages, five photographs on each; scherp(i): 0..1
  G.c11bladen = (g, W, H, scherp) => {
    bladzij(g, 0, 0, W / 2, H, -1);
    bladzij(g, W / 2, 0, W / 2, H, 1);
    for (let i = 0; i < 10; i++) {
      const j = i % 5;
      const [u, v] = [[0.145, 0.19], [0.36, 0.22], [0.15, 0.5], [0.365, 0.53], [0.25, 0.82]][j];
      geplakt(g, i, W * (u + (i < 5 ? 0 : 0.49)), H * v, W * 0.17, 0.05 * sin(i * 3.1), scherp(i));
    }
  };

  // ------------------------------------------------------------------ an old level as a memory
  // Everything goes to the old level itself. Around it: another title, the story, and a white haze that clears.
  const plek = (i) => {
    const M = MEM[i];
    let api0 = null;
    let t0 = -1;
    let oud = null;
    const terug = () => oud && (([G.career, G.side, G.warrior] = oud), (oud = null));
    const eigen = {
      title: `Level ${i + 1} — ${M.naam} (${91 + i} jaar)`,
      get intro() {
        const L = M.L();
        return `<span class="praatje">${M.zin.join("<br>")}</span>${L.uitleg || L.intro}`;
      },
      fx: M.h >= 3, // the grain and the vignette, as in the chapter it comes from
      start(api) {
        terug();
        oud = [G.career, G.side, G.warrior];
        if (M.h === 3) G.career = "soldaat";
        if (M.h === 4) G.side = "held";
        if (M.h === 5) G.warrior = "ridder";
        t0 = -1;
        M.L().start((api0 = api));
      },
      stop() {
        M.L().stop?.();
        terug();
      },
      render(ctx, t) {
        const L = M.L();
        L.render(ctx, t);
        if (L.is3d && (L.pending || !L.S)) return;
        if (t0 < 0) t0 = t;
        const s = t - t0;
        if (s > 2.6 || M.h === 9) return;
        ctx.save();
        ctx.globalAlpha = max(0, 1 - s / 1.1) ** 1.5;
        ctx.fillStyle = "#efe8d8";
        ctx.fillRect(-30, -30, G.W + 60, G.H + 60);
        ctx.globalAlpha = min(1, s * 4) * max(0, min(1, (2.6 - s) / 0.8));
        ctx.textAlign = "center";
        ctx.font = "italic 700 24px Georgia, serif";
        ctx.lineWidth = 4;
        ctx.strokeStyle = "rgba(20,12,6,0.75)";
        ctx.fillStyle = "#ffe9bd";
        const txt = M.h ? `Je bent weer ${M.was}` : "Je bent nog niet geboren";
        ctx.strokeText(txt, G.W / 2, G.H * 0.24);
        ctx.fillText(txt, G.W / 2, G.H * 0.24);
        ctx.restore();
      },
    };
    return new Proxy(eigen, {
      get(e, k) {
        if (k in e) return e[k];
        const L = M.L();
        const v = L[k];
        return typeof v === "function" ? v.bind(L) : v;
      },
    });
  };
  G.c11levels = MEM.map((_, i) => plek(i));
})();
