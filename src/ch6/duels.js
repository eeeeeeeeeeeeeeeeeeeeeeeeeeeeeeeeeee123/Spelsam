(() => {
  const { W, H } = G;
  const wx = G.wx;
  const L6 = G.WARRIOR_LEVELS;
  const DUEL_HELP = "Lopen met <strong>pijltjes / WASD</strong>, <strong>SPATIE</strong> = slaan, <strong>B</strong> ingedrukt = blokken (kost uithoudingsvermogen).<br>Licht zijn wapen <strong>geel</strong> op? Blokken of wegstappen. <strong>Rood</strong> = zware klap: die breekt door je blok, dus <strong>stap weg</strong>! Sla terug net na zijn uithaal.";

  // ---- crossover duels ----
  L6.ridder[5] = wx.makeDuel({
    me: "ridder", foe: "viking", bg: "village", foeName: "Viking-plunderaar",
    title: "Level 5 — Duel: de viking-plunderaar (45 jaar)",
    intro: "Je bent 45. <strong>Vikingen</strong> zijn met hun drakenboten geland en plunderen het dorp bij je kasteel. Hun aanvoerder daagt je uit!<br>" + DUEL_HELP,
    stats: { windupMs: 520, recoverMs: 480, enemyDamage: 22, parryChance: 0.55, comboChance: 0.25, heavyChance: 0.3, counter: true }, enemySpeed: 115, enemyHp: 180,
    script: [{ who: "enemy", text: "Dit dorp is nu van ons, blikken man!", ms: 1800 }, { who: "player", text: "Niet zolang ik een zwaard kan vasthouden.", ms: 1800 }],
    winText: "De vikingen vluchten naar hun boten!", loseReason: "De viking was sterker. Het dorp brandt...",
  });
  L6.viking[5] = wx.makeDuel({
    me: "viking", foe: "ridder", bg: "village", foeName: "Ridder",
    title: "Level 5 — Duel: de ridder (45 jaar)",
    intro: "Je bent 45. Je drakenboot landt op een vreemde kust. Er komt een <strong>ridder in maliënkolder</strong> op je af die zijn land verdedigt.<br>" + DUEL_HELP,
    stats: { windupMs: 520, recoverMs: 480, enemyDamage: 22, parryChance: 0.6, comboChance: 0.25, heavyChance: 0.3, counter: true }, enemySpeed: 108, enemyHp: 180,
    script: [{ who: "enemy", text: "Terug naar je schip, noorman!", ms: 1800 }, { who: "player", text: "Eerst kijken wat er onder dat blik zit!", ms: 1800 }],
    winText: "De ridder is verslagen!", loseReason: "De ridder heeft je verslagen. Je wordt in de kerker gegooid.",
  });
  L6.samoerai[5] = wx.makeDuel({
    me: "samoerai", foe: "viking", bg: "beach", foeName: "Gestrande viking",
    title: "Level 5 — Duel: de gestrande viking (45 jaar)",
    intro: "Je bent 45. Op het strand ligt een vreemd <strong>wrak</strong>. Een reusachtige man met een <strong>bijl</strong> en wild haar stormt op je af!<br>" + DUEL_HELP,
    stats: { windupMs: 540, recoverMs: 480, enemyDamage: 22, parryChance: 0.5, comboChance: 0.25, heavyChance: 0.3, counter: true }, enemySpeed: 110, enemyHp: 180,
    script: [{ who: "enemy", text: "Waar ben ik?! Wie ben jij, kleine krijger?", ms: 1900 }, { who: "player", text: "Iemand die niet klein is. Leg je bijl neer.", ms: 1900 }],
    winText: "De viking geeft zich over!", loseReason: "De viking was te sterk voor je.",
  });
  L6.ridder[8] = wx.makeDuel({
    me: "ridder", foe: "samoerai", bg: "courtyard", foeName: "Samoerai-gezant",
    title: "Level 8 — Duel: de samoerai-gezant (48 jaar)",
    intro: "Je bent 48. Een <strong>gezant uit het verre oosten</strong> bezoekt het hof van de koning. Zijn lijfwacht, een <strong>samoerai</strong>, beledigt je eer: duel op de binnenplaats!<br>Hij is <strong>snel</strong>: zijn klappen komen sneller dan je gewend bent.<br>" + DUEL_HELP,
    stats: { windupMs: 420, recoverMs: 430, enemyDamage: 26, parryChance: 0.62, comboChance: 0.4, heavyChance: 0.35, counter: true }, enemySpeed: 130, enemyHp: 220,
    script: [{ who: "enemy", text: "Jullie zwaarden zijn zwaar en traag.", ms: 1800 }, { who: "player", text: "Dan zul je dit zwaar en traag zwaard nooit vergeten.", ms: 1900 }],
    winText: "De samoerai buigt voor je. Respect!", loseReason: "De samoerai was sneller. Je eer is gekrenkt.",
  });
  L6.viking[8] = wx.makeDuel({
    me: "viking", foe: "samoerai", bg: "beach", foeName: "Samoerai",
    title: "Level 8 — Duel: de samoerai (48 jaar)",
    intro: "Je bent 48. Een storm heeft je schip ver naar het oosten geblazen. Je strandt op een onbekende kust en een <strong>samoerai</strong> wacht je op.<br>Hij is <strong>snel</strong>. Blijf niet staan.<br>" + DUEL_HELP,
    stats: { windupMs: 420, recoverMs: 430, enemyDamage: 26, parryChance: 0.62, comboChance: 0.4, heavyChance: 0.35, counter: true }, enemySpeed: 130, enemyHp: 220,
    script: [{ who: "enemy", text: "Een barbaar op het strand van mijn heer.", ms: 1800 }, { who: "player", text: "Barbaar? Ik heb drie zeeën overgestoken!", ms: 1800 }],
    winText: "De samoerai is verslagen!", loseReason: "De samoerai was te snel voor je.",
  });
  L6.samoerai[8] = wx.makeDuel({
    me: "samoerai", foe: "ridder", bg: "garden", foeName: "Ridder",
    title: "Level 8 — Duel: de ridder (48 jaar)",
    intro: "Je bent 48. Met een handelsschip komt een <strong>ridder uit Europa</strong> naar het kasteel van je heer. Hij wil zijn zwaard meten met de beste samoerai: jij.<br>Zijn <strong>schild</strong> pareert veel: wacht op je moment.<br>" + DUEL_HELP,
    stats: { windupMs: 480, recoverMs: 450, enemyDamage: 26, parryChance: 0.7, comboChance: 0.35, heavyChance: 0.35, counter: true }, enemySpeed: 115, enemyHp: 220,
    script: [{ who: "enemy", text: "Ze zeggen dat jij de beste bent. We zullen zien.", ms: 1900 }, { who: "player", text: "Praat niet. Vecht.", ms: 1500 }],
    winText: "De ridder knielt. Jij bent de beste!", loseReason: "De ridder heeft je verslagen.",
  });

  // ---- holmgang: duel to the death against the clan leader ----
  L6.viking[7] = wx.makeDuel({
    me: "viking", foe: "viking", bg: "ring", foeName: "Jarl Grimbard",
    foeLookOpts: { shirt: "#3a2a1a", pants: "#2a1e14", hair: "lang", hairColor: "#d8d0c0" },
    title: "Level 7 — Holmgang (47 jaar)",
    intro: "Je bent 47. <strong>Jarl Grimbard</strong>, de leider van je clan, beschuldigt je van verraad. Er is maar één oplossing: <strong>holmgang</strong>, een duel op leven en dood in de cirkel.<br>Hij is groot, sterk en <strong>zijn klappen doen veel pijn</strong>.<br>" + DUEL_HELP,
    stats: { windupMs: 480, recoverMs: 420, enemyDamage: 30, parryChance: 0.6, comboChance: 0.45, heavyChance: 0.4, counter: true }, enemySpeed: 122, enemyHp: 240,
    script: [{ who: "enemy", text: "Alleen één van ons verlaat deze cirkel.", ms: 1900 }, { who: "player", text: "Dan wordt het tijd voor een nieuwe jarl.", ms: 1800 }],
    winText: "Jij bent de nieuwe jarl van de clan!", loseReason: "Jarl Grimbard heeft de holmgang gewonnen.",
  });

  // ---- training: a timing mini-game, then sparring ----
  function makeDrill(api, kind) {
    // prompts: "hit" (SPACE), "block" (B) for the knight; arrows for the samurai
    const N = 10, NEED = 8, WINDOW = 1000;
    const drill = {
      i: 0, good: 0, bad: 0, t: 900, prompt: null, result: null, resultT: 0, prev: {},
      done() {
        return this.i >= N && this.resultT <= 0;
      },
      next() {
        const opts = kind === "samoerai" ? ["up", "down", "left", "right"] : ["hit", "hit", "block"];
        this.prompt = G.pick(opts);
        this.t = WINDOW;
      },
      pressed(name) {
        const now = !!G.held[name];
        const was = !!this.prev[name];
        return now && !was;
      },
      update(dt) {
        if (this.resultT > 0) {
          this.resultT -= dt;
          if (this.resultT <= 0 && this.i < N) this.next();
          this.store();
          return;
        }
        if (!this.prompt) {
          this.t -= dt;
          if (this.t <= 0) this.next();
          this.store();
          return;
        }
        this.t -= dt;
        let answer = null;
        if (kind === "samoerai") {
          for (const d of ["up", "down", "left", "right"]) if (this.pressed(d)) answer = d;
        } else {
          if (this.pressed("action")) answer = "hit";
          if (this.pressed("block")) answer = "block";
        }
        if (answer || this.t <= 0) {
          const ok = answer === this.prompt;
          if (ok) this.good++;
          else this.bad++;
          this.result = ok ? "Goed!" : this.t <= 0 ? "Te laat!" : "Fout!";
          this.resultT = 450;
          this.i++;
          this.prompt = null;
          if (this.bad > N - NEED) {
            this.i = N;
            this.resultT = 0;
            api.fail(kind === "samoerai" ? "Je sensei is niet tevreden: te veel slechte sneden." : "De wapenmeester stuurt je terug naar de stallen: te veel fouten.");
          }
        }
        this.store();
      },
      store() {
        for (const k of ["up", "down", "left", "right", "action", "block"]) this.prev[k] = !!G.held[k];
      },
      render(ctx, t) {
        wx.BG[kind === "samoerai" ? "dojo" : "yard"](ctx, t);
        const cx = 330, cy = 330;
        if (kind === "samoerai") {
          // a bamboo pole with the cut direction
          ctx.fillStyle = "#6a8a3a";
          ctx.fillRect(cx - 7, cy - 120, 14, 120);
          ctx.fillStyle = "#4a6a2a";
          for (let y = cy - 110; y < cy; y += 30) ctx.fillRect(cx - 8, y, 16, 3);
        } else {
          // the quintain: a dummy with a shield and a swinging arm
          ctx.fillStyle = "#5a3a1a";
          ctx.fillRect(cx - 4, cy - 110, 8, 110);
          ctx.fillStyle = "#c8b080";
          ctx.beginPath();
          ctx.arc(cx, cy - 116, 12, 0, Math.PI * 2);
          ctx.fill();
          const swing = this.prompt === "block" ? -0.4 - (1 - this.t / WINDOW) * 1.2 : 0.4;
          ctx.save();
          ctx.translate(cx, cy - 90);
          ctx.rotate(swing + Math.PI);
          ctx.fillStyle = "#6a4a2a";
          ctx.fillRect(0, -3, 60, 6);
          ctx.restore();
          wx.drawShield(ctx, cx + 4, cy - 30, 1.1, -1, "heater", true);
        }
        wx.drawWarrior(ctx, 200, 340, 1, kind, { facing: 1, t, armAngle: this.resultT > 0 && this.result === "Goed!" ? 0.6 : -0.9, block: !!G.held.block && kind !== "samoerai", pose: "stand" });
        if (this.prompt) {
          const label = { hit: "SLA! (SPATIE)", block: "BLOK! (B)", up: "▲", down: "▼", left: "◀", right: "▶" }[this.prompt];
          ctx.fillStyle = "rgba(0,0,0,0.65)";
          ctx.fillRect(W / 2 - 110, 70, 220, 60);
          ctx.fillStyle = this.prompt === "block" ? "#9fd3ff" : "#ffe080";
          ctx.font = kind === "samoerai" ? "bold 40px Segoe UI, sans-serif" : "bold 24px Segoe UI, sans-serif";
          ctx.textAlign = "center";
          ctx.fillText(label, W / 2, kind === "samoerai" ? 116 : 108);
          ctx.fillStyle = "#e8e4dc";
          ctx.fillRect(W / 2 - 100, 124, 200 * Math.max(0, this.t / WINDOW), 3);
        }
        if (this.resultT > 0) {
          ctx.fillStyle = this.result === "Goed!" ? "#6ee07a" : "#ff6b6b";
          ctx.font = "bold 22px Segoe UI, sans-serif";
          ctx.textAlign = "center";
          ctx.fillText(this.result, W / 2, 170);
        }
        ctx.fillStyle = "#e8e4dc";
        ctx.font = "bold 13px Segoe UI, sans-serif";
        ctx.textAlign = "left";
        ctx.fillText(`Oefening ${Math.min(this.i + 1, N)}/${N} · goed ${this.good} · fout ${this.bad}/${N - NEED + 1}`, 14, 24);
      },
      hud() {
        return `Training ${this.good}/${NEED} goed`;
      },
    };
    return drill;
  }

  L6.ridder[2] = wx.makeDuel({
    me: "ridder", foe: "ridder", bg: "yard", foeName: "Wapenmeester",
    foeLookOpts: { hair: "kort", hairColor: "#9a9a9a" },
    title: "Level 2 — Training als schildknaap (42 jaar)",
    intro: "Je bent 42 en landt in <strong>Europa, 1250</strong>. Een ridder neemt je aan als <strong>schildknaap</strong>.<br>" +
      "Eerst oefen je op de <strong>pop</strong>: druk <strong>SPATIE</strong> bij \"SLA!\" en <strong>B</strong> bij \"BLOK!\" (8 van de 10 goed). Daarna een oefengevecht met de <strong>wapenmeester</strong>.<br>" + DUEL_HELP,
    stats: { windupMs: 640, recoverMs: 800, enemyDamage: 14, parryChance: 0.45, comboChance: 0.1, heavyChance: 0.15, counter: true }, enemySpeed: 98, enemyHp: 100,
    makePrelude: (api) => makeDrill(api, "ridder"),
    script: [{ who: "enemy", text: "Laat zien wat je geleerd hebt, schildknaap.", ms: 1800 }],
    winText: "De wapenmeester is onder de indruk!", loseReason: "De wapenmeester heeft je in het stof laten bijten.",
  });
  L6.samoerai[2] = wx.makeDuel({
    me: "samoerai", foe: "samoerai", bg: "dojo", foeName: "Sensei",
    foeLookOpts: { hair: "kort", hairColor: "#ccc", shirt: "#e8e4dc", pants: "#2a2a34" }, foeNoHelmet: true,
    title: "Level 2 — De dojo (42 jaar)",
    intro: "Je bent 42 en landt in <strong>Japan, 1600</strong>. Een oude <strong>sensei</strong> neemt je op in zijn dojo.<br>" +
      "Eerst <strong>bamboe doorhakken</strong>: druk het <strong>pijltje</strong> dat verschijnt (8 van de 10 goed). Daarna een oefengevecht met de sensei.<br>" + DUEL_HELP,
    stats: { windupMs: 620, recoverMs: 780, enemyDamage: 14, parryChance: 0.5, comboChance: 0.1, heavyChance: 0.15, counter: true }, enemySpeed: 102, enemyHp: 100,
    makePrelude: (api) => makeDrill(api, "samoerai"),
    script: [{ who: "enemy", text: "Het zwaard volgt de geest. Laat je geest zien.", ms: 1900 }],
    winText: "De sensei knikt tevreden.", loseReason: "De sensei heeft je verslagen. Opnieuw.",
  });
})();
