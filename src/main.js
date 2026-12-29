(() => {
  const MAX_HEARTS = 3;
  // Numbered from 0 on the screen, so that a chapter ends at ten times its number (8 = 80 years).
  const CHAPTERS = [
    {
      name: "Hoofdstuk 0: Van zaadcel tot baby",
      short: "H0",
      levels: [G.level1, G.level2, G.level3, G.level4, G.level5, G.level6, G.level7, G.level8, G.level9],
      win: {
        title: "Je bent geboren! 🎉",
        emoji: "👶",
        text: "Je hebt je tweeling verslagen en bent als eerste geboren. Je tweeling komt 5 minuten later: jij bent de oudste!",
      },
    },
    {
      name: "Hoofdstuk 1: Opgroeien (1–10 jaar)",
      short: "H1",
      levels: [G.c2level1, G.c2level2, G.c2level3, G.c2level4, G.c2level5, G.c2level6, G.c2level7, G.c2level8, G.c2level9, G.c2level10],
      win: {
        title: "Je hebt je diploma! 🎓",
        emoji: "🎓",
        text: "Je bent 10 en hebt je diploma. Je hebt geleerd dat weglopen, een knuffel en hard werken sterker zijn dan vechten.",
      },
    },
    {
      name: "Hoofdstuk 2: Tiener (11–20 jaar)",
      short: "H2",
      levels: [G.c3level1, G.c3level2, G.c3level3, G.c3level4, G.c3level5, G.c3level6, G.c3level7, G.c3level8, G.c3level9, G.c3level10],
      win: {
        title: "Volwassen! 🎉",
        emoji: "🎉",
        text: "Je bent 20 en hebt je verslaving verslagen. Je hebt de tienerjaren overleefd: op naar het volwassen leven!",
      },
    },
    {
      name: "Hoofdstuk 3: Volwassen (21–30 jaar)",
      short: "H3",
      levels: [G.c4level1, ...[2, 3, 4, 5, 6, 7, 8, 9, 10].map((n) => G.careerSlot(n))],
      win: {
        get title() {
          return `${(G.CAREERS[G.career] || G.CAREERS.soldaat).emoji} Missie volbracht!`;
        },
        get emoji() {
          return (G.CAREERS[G.career] || G.CAREERS.soldaat).emoji;
        },
        get text() {
          return `Je bent 30 en je carrière als ${(G.CAREERS[G.career] || G.CAREERS.soldaat).label} zit erop. Tijd voor rust en lange wandelingen in de natuur... dacht je. (Speel opnieuw om een andere carrière te kiezen.)`;
        },
      },
    },
    {
      name: "Hoofdstuk 4: Superkrachten (31–40 jaar)",
      short: "H4",
      levels: [G.c5level1, ...[2, 3, 4, 5, 6, 7, 8, 9, 10].map((n) => G.sideSlot(n))],
      win: {
        get title() {
          return G.side === "schurk" ? "🦹 De stad is van jou!" : "🦸 De stad is gered!";
        },
        get emoji() {
          return (G.SIDES[G.side] || G.SIDES.held).emoji;
        },
        get text() {
          return G.side === "schurk"
            ? "Je bent 40 en de gevreesdste superschurk ter wereld. Speel opnieuw om te zien hoe het als held afloopt!"
            : "Je bent 40 en de grootste held die de stad ooit had. Speel opnieuw om te zien hoe het als schurk afloopt!";
        },
      },
    },
    {
      name: "Hoofdstuk 5: Tijdreis-krijgers (41–50 jaar)",
      short: "H5",
      levels: [G.c6level1, ...[2, 3, 4, 5, 6, 7, 8, 9, 10].map((n) => G.warriorSlot(n))],
      win: {
        get title() {
          return `${(G.WARRIORS[G.warrior] || G.WARRIORS.ridder).emoji} Een legende!`;
        },
        get emoji() {
          return (G.WARRIORS[G.warrior] || G.WARRIORS.ridder).emoji;
        },
        get text() {
          const w = G.WARRIORS[G.warrior] || G.WARRIORS.ridder;
          return `Je bent 50 en als ${w.label.toLowerCase()} een levende legende. De tijdmachine haalt je terug naar huis, naar de bank en de afwas... Speel opnieuw om een andere krijger te kiezen!`;
        },
      },
    },
    {
      name: "Hoofdstuk 6: Midlifecrisis (51–60 jaar)",
      short: "H6",
      levels: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((n) => G["c7level" + n]).filter(Boolean),
      win: {
        title: "Gefeliciteerd, 60 jaar! 🎂",
        emoji: "🎂",
        text: "Motor, parachute, haaien, woestijn, Kilimanjaro en een wingsuit: je hebt je midlifecrisis overleefd. Je familie vindt het alleen véél te gevaarlijk worden en heeft een kamer voor je geregeld in Huize Avondrood. Lekker rustig…",
      },
    },
    {
      name: "Hoofdstuk 7: Zombies in Huize Avondrood (61–70 jaar)",
      short: "H7",
      levels: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((n) => G["c8level" + n]).filter(Boolean),
      win: {
        title: "Gefeliciteerd, 70 jaar! 🎂",
        emoji: "🧟",
        text: "Tien jaar zombies overleefd, van de griepprik tot het geneesmiddel. De hele stad is weer mens, Henk heeft twee stukken taart op en jij bent de held van Huize Avondrood. En die rollator? Die mag nu op marktplaats.",
      },
    },
    {
      name: "Hoofdstuk 8: Wereldreis met Henk (71–80 jaar)",
      short: "H8",
      levels: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((n) => G["c9level" + n]).filter(Boolean),
      win: {
        title: "Gefeliciteerd, 80 jaar! 🎂",
        emoji: "🌍",
        text: "Tien landen, tien rampen, en Henk heeft overal over het eten geklaagd. Je paspoort is vol en je stad is droog. Thuis vergeet je wel steeds vaker het gas uit te zetten. Je familie maakt zich zorgen… en Huize Avondrood heeft weer een kamer vrij.",
      },
    },
    {
      name: "Hoofdstuk 9: Ontsnapping uit Huize Avondrood (81–90 jaar)",
      short: "H9",
      levels: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((n) => G["c10level" + n]).filter(Boolean),
      win: {
        title: "Gefeliciteerd, 90 jaar! 🎂",
        emoji: "🌅",
        text: "Negen keer ontsnapt, negen keer thuisgebracht. Je zocht steeds de weg naar huis, en het bleek dat degene die je ophaalde al die tijd je thuis was. Op naar de honderd!",
      },
    },
  ];

  CHAPTERS.push({
    name: "Hoofdstuk 10: Herinneringen (91–100 jaar)",
    short: "H10",
    voor: G.c11voor, // a scene before the first level
    levels: G.c11levels,
    au: "“Geeft niet, pap. We kijken gewoon nog een keer.”",
    kwijt: ["Weer vergeten", "Alle foto's zijn weer wazig. Roos slaat het album opnieuw open, bij de eerste bladzijde."],
    win: {
      stil: true, // no confetti
      title: "Dag pap.",
      emoji: "🤍",
      text: "Je bent rustig ingeslapen. Honderd jaar oud, met Roos naast je en het album open op je schoot. Alle foto's waren weer scherp. Bram mocht het album houden. Achterin zitten nog heel veel lege bladzijden.",
    },
  });

  const canvas = document.getElementById("gameCanvas");
  const ctx = canvas.getContext("2d");
  // the canvas has twice the pixels of the 540x450 game world, for sharp drawing
  let SCALE = canvas.width / G.W;
  // chapters 7 and 8 are 3D and get a wide screen; the 2D chapters keep their own size
  function setWide(on) {
    if (document.body.classList.contains("wide") === on) return;
    document.body.classList.toggle("wide", on);
    [G.W, G.H] = on ? [800, 450] : [540, 450];
    canvas.width = G.W * 2;
    canvas.height = G.H * 2;
    SCALE = canvas.width / G.W;
  }
  const confettiCanvas = document.getElementById("confettiCanvas");
  const confettiCtx = confettiCanvas.getContext("2d");
  const previewCanvas = document.getElementById("previewCanvas");
  const previewCtx = previewCanvas.getContext("2d");

  const $ = (id) => document.getElementById(id);
  const screens = {
    home: $("homeScreen"),
    creator: $("creatorScreen"),
    intro: $("introScreen"),
    fail: $("failScreen"),
    gameover: $("gameOverScreen"),
    win: $("winScreen"),
  };

  let chapter = 0;
  let levelIndex = 0;
  let hearts = MAX_HEARTS;
  let mode = "home"; // home | creator | intro | playing | failed | gameover | win
  let lastTime = performance.now();
  let draft = { ...G.appearance };
  let voor = null; // the scene before the first level, while it plays

  // Godmode: endless hearts and a skip button (menu button; N skips a level).
  const GOD_KEY = "spelsam-godmode";
  let godmode = false;
  try {
    godmode = localStorage.getItem(GOD_KEY) === "1";
  } catch (e) {}

  const levels = () => CHAPTERS[chapter].levels;
  const level = () => voor || levels()[levelIndex];

  function showScreen(name) {
    for (const [key, el] of Object.entries(screens)) el.classList.toggle("hidden", key !== name);
  }

  function showGameOver(title, reason, note) {
    mode = "gameover";
    $("gameOverTitle").textContent = title;
    $("gameOverReason").textContent = reason;
    $("gameOverNote").textContent = note;
    showScreen("gameover");
  }

  const api = {
    complete() {
      if (mode !== "playing") return;
      level().stop?.();
      if (voor) {
        voor = null;
        showIntro(false);
      } else if (levelIndex === levels().length - 1) showWin();
      else {
        levelIndex++;
        showIntro(true);
      }
    },
    fail(reason) {
      if (mode !== "playing") return;
      level().stop?.();
      if (!godmode) hearts--;
      if (hearts <= 0) {
        const [t, n] = CHAPTERS[chapter].kwijt || ["Game Over 💥", "Je hartjes zijn op. Terug naar level 1 van dit hoofdstuk!"];
        showGameOver(t, reason, n);
      } else {
        mode = "failed";
        $("failReason").textContent = reason;
        $("failHearts").textContent = godmode ? "Godmode: je hartjes zijn oneindig." : `Nog ${hearts} ${hearts === 1 ? "hartje" : "hartjes"} over.`;
        if (CHAPTERS[chapter].au) $("failHearts").textContent = `Roos: ${CHAPTERS[chapter].au} ${$("failHearts").textContent}`;
        showScreen("fail");
      }
    },
    restartChapter(reason) {
      if (mode !== "playing") return;
      if (godmode) return api.fail(reason);
      level().stop?.();
      showGameOver("Helemaal opnieuw", reason, "Het maakt niet uit hoeveel hartjes je had.");
    },
  };

  function showWin() {
    mode = "win";
    const w = CHAPTERS[chapter].win;
    $("winTitle").textContent = w.title;
    $("baby").textContent = w.emoji;
    $("winText").textContent = w.text;
    $("nextChapterBtn").classList.toggle("hidden", chapter === CHAPTERS.length - 1);
    $("nextChapterBtn").textContent = `Door naar hoofdstuk ${chapter + 1}`;
    showScreen("win");
    $("winScreen").classList.toggle("stil", !!w.stil);
    if (!w.stil) startConfetti();
  }

  function showIntro(justCompleted) {
    mode = "intro";
    $("introDone").classList.toggle("hidden", !justCompleted);
    $("introDone").textContent = `Level ${levelIndex} gehaald!`;
    $("introTitle").textContent = level().title;
    $("introText").innerHTML = level().intro;
    G.c9map?.(level() === G["c9level" + (levelIndex + 1)] ? levelIndex : -1);
    G.c11album?.(CHAPTERS[chapter].voor ? levelIndex : -1);
    showScreen("intro");
  }

  function skipLevel() {
    if (!godmode || !["intro", "playing", "failed"].includes(mode)) return;
    if (mode === "playing") level().stop?.();
    mode = "playing";
    api.complete();
  }

  function setGodmode(on) {
    godmode = on;
    try {
      localStorage.setItem(GOD_KEY, on ? "1" : "0");
    } catch (e) {}
    $("godBtn").textContent = `Godmode: ${on ? "AAN ⚡" : "UIT"}`;
    for (const id of ["introSkipBtn", "failSkipBtn"]) $(id).classList.toggle("hidden", !on);
  }

  function playLevel() {
    G.fx.reset();
    G.fx.enabled = level().fx ?? chapter >= 3;
    level().start(api);
    mode = "playing";
    showScreen(null);
    lastTime = performance.now();
  }

  function startChapter(index, again) {
    chapter = index;
    hearts = MAX_HEARTS;
    levelIndex = 0;
    stopConfetti();
    voor = (!again && CHAPTERS[index].voor) || null;
    if (voor) {
      G.c11album(-1);
      playLevel();
    } else showIntro(false);
  }

  function showHome() {
    mode = "home";
    voor = null;
    if (level().is3d) chapter = levelIndex = 0; // no 3D world behind the menu
    stopConfetti();
    showScreen("home");
  }

  // ---- Character creator ----
  function buildCreator() {
    const box = $("creatorOptions");
    box.textContent = "";
    const titles = { gender: "Ik ben een", skin: "Huidskleur", hair: "Haar", eyes: "Oogkleur" };
    for (const [key, options] of Object.entries(G.APPEARANCE_OPTIONS)) {
      const row = document.createElement("div");
      row.className = "option-row";
      const label = document.createElement("span");
      label.className = "option-label";
      label.textContent = titles[key];
      row.appendChild(label);
      for (const [value, text] of options) {
        const b = document.createElement("button");
        b.className = "option" + (draft[key] === value ? " selected" : "");
        b.textContent = text;
        b.addEventListener("click", (e) => {
          e.currentTarget.blur();
          draft[key] = value;
          buildCreator();
        });
        row.appendChild(b);
      }
      box.appendChild(row);
    }
  }

  function showCreator() {
    mode = "creator";
    draft = { ...G.appearance };
    buildCreator();
    showScreen("creator");
  }

  function drawPreview(t) {
    previewCtx.clearRect(0, 0, previewCanvas.width, previewCanvas.height);
    const look = {
      ...G.SKINS[draft.skin],
      hair: draft.hair,
      hairColor: G.HAIR_COLOR,
      eyes: G.EYES[draft.eyes],
      gender: draft.gender,
      shirt: draft.gender === "meisje" ? "#e0679c" : "#4f8fdc",
    };
    G.drawKid(previewCtx, previewCanvas.width / 2 - 4, previewCanvas.height - 8, 1.6, look, { t });
  }

  // ---- Main loop ----
  function renderHud() {
    const inGame = mode !== "home" && mode !== "creator";
    $("hud").classList.toggle("hidden", !inGame);
    $("levelLabel").textContent = inGame && voor ? CHAPTERS[chapter].short : inGame ? `${CHAPTERS[chapter].short} · Level ${levelIndex + 1} / ${levels().length}` : "Race naar het Leven";
    $("hearts").textContent = inGame && godmode ? "⚡ ❤️ ∞" : inGame ? "❤️".repeat(Math.max(0, hearts)) + "🤍".repeat(MAX_HEARTS - Math.max(0, hearts)) : "";
    $("progress").textContent = mode === "playing" || mode === "failed" ? level().hud() : "";
  }

  // The 3D levels draw their own world under this canvas, which then only holds the HUD.
  function frame3d(dt, t) {
    if (mode === "playing") level().update(dt, t);
    if (mode === "playing" || mode === "failed" || mode === "gameover") level().render(ctx, t);
    else level().drawBackground(ctx, t);
  }

  function frame(now) {
    // never negative: the first frame after a click can carry an older timestamp than the click
    const dt = Math.max(0, Math.min(50, now - lastTime));
    lastTime = now;
    const t = now / 1000;
    const is3d = !!level().is3d;
    setWide(is3d);
    G.c7?.stage(is3d);
    ctx.setTransform(SCALE, 0, 0, SCALE, 0, 0);
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = "source-over";
    if (is3d) {
      frame3d(dt, t);
      renderHud();
      requestAnimationFrame(frame);
      return;
    }
    G.fx.frameStart();

    if (mode === "playing") {
      level().update(dt, t);
      G.fx.update(dt);
    }
    const inLevel = mode === "playing" || mode === "failed" || mode === "gameover";
    const shake = inLevel ? G.fx.shakeOffset() : null;
    if (shake) {
      ctx.fillStyle = "#000";
      ctx.fillRect(-20, -20, G.W + 40, G.H + 40);
      ctx.save();
      ctx.translate(shake.x, shake.y);
    }
    if (inLevel) {
      level().render(ctx, t);
      G.fx.drawWorld(ctx);
    } else level().drawBackground(ctx, t);
    if (shake) ctx.restore();
    G.fx.post(ctx, t);
    if (mode === "creator") drawPreview(t);

    renderHud();
    requestAnimationFrame(frame);
  }

  // ---- Input ----
  const KEY_DIRS = {
    ArrowUp: "up",
    ArrowDown: "down",
    ArrowLeft: "left",
    ArrowRight: "right",
    w: "up",
    s: "down",
    a: "left",
    d: "right",
  };
  const DIR_VECTORS = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };

  // Held directions, for levels with free movement instead of discrete steps.
  G.held = { up: false, down: false, left: false, right: false, block: false, action: false };
  // raw keys by physical code (e.g. "KeyW", "ArrowUp"), for levels that split WASD and the arrows
  G.keys = {};
  const isBlockKey = (e) => e.key === "b" || e.key === "B";

  function direction(name, repeat) {
    G.held[name] = true;
    const [dx, dy] = DIR_VECTORS[name];
    if (mode === "playing") level().onDirection?.(dx, dy, repeat);
  }

  function action() {
    if (mode === "playing") level().onAction?.();
  }

  // Directions are tracked per physical key, so holding an arrow and its WASD
  // twin, or a key whose letter changes with Shift/CapsLock, never leaves a
  // direction stuck on or off.
  const CODE_DIRS = { ArrowUp: "up", KeyW: "up", ArrowDown: "down", KeyS: "down", ArrowLeft: "left", KeyA: "left", ArrowRight: "right", KeyD: "right" };
  const keyDir = (e) => CODE_DIRS[e.code] || KEY_DIRS[e.key && e.key.length === 1 ? e.key.toLowerCase() : e.key];
  const keyId = (e) => e.code || e.key;
  const downDirs = new Map(); // key id -> direction
  function syncDir(name) {
    let on = false;
    for (const d of downDirs.values()) if (d === name) on = true;
    G.held[name] = on;
  }
  function releaseAll() {
    downDirs.clear();
    for (const name of Object.keys(G.held)) G.held[name] = false;
    G.keys = {};
    G.mouseDown = false;
  }

  window.addEventListener("keydown", (e) => {
    if (e.target instanceof HTMLInputElement) return;
    G.keys[e.code] = true;
    if (mode === "playing" && level().onKey?.(e.code, e.repeat)) {
      e.preventDefault();
      return;
    }
    const name = keyDir(e);
    if (name) {
      e.preventDefault();
      downDirs.set(keyId(e), name);
      direction(name, e.repeat);
    } else if (e.code === "Space" || e.key === " ") {
      e.preventDefault();
      G.held.action = true;
      if (!e.repeat) action();
    } else if (isBlockKey(e)) {
      G.held.block = true;
    } else if ((e.key === "g" || e.key === "G" || e.code === "KeyG") && !e.repeat) {
      // G = the gadget of the level (grenade, invisibility, ...)
      if (mode === "playing") level().onGadget?.();
    } else if ((e.key === "n" || e.key === "N") && !e.repeat) {
      skipLevel();
    }
  });

  window.addEventListener("keyup", (e) => {
    G.keys[e.code] = false;
    const id = keyId(e);
    if (downDirs.has(id)) {
      const name = downDirs.get(id);
      downDirs.delete(id);
      syncDir(name);
    } else {
      const name = keyDir(e);
      if (name) {
        // released a key we never saw going down (e.g. pressed before the page had focus)
        for (const [k, d] of downDirs) if (d === name) downDirs.delete(k);
        syncDir(name);
      } else if (isBlockKey(e)) G.held.block = false;
      else if (e.code === "Space" || e.key === " ") G.held.action = false;
    }
  });

  window.addEventListener("blur", releaseAll);
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) releaseAll();
  });

  document.querySelectorAll("#touchControls [data-dir]").forEach((btn) => {
    const name = btn.dataset.dir;
    btn.addEventListener("pointerdown", (e) => {
      e.preventDefault();
      try {
        btn.setPointerCapture(e.pointerId);
      } catch (err) {}
      downDirs.set("touch-" + name, name);
      direction(name, false);
    });
    for (const type of ["pointerup", "pointercancel", "lostpointercapture"]) {
      btn.addEventListener(type, () => {
        downDirs.delete("touch-" + name);
        syncDir(name);
      });
    }
  });
  $("actionBtn").addEventListener("pointerdown", (e) => {
    e.preventDefault();
    G.held.action = true;
    action();
  });
  for (const type of ["pointerup", "pointercancel", "pointerleave"]) {
    $("actionBtn").addEventListener(type, () => {
      G.held.action = false;
    });
  }
  $("blockBtn").addEventListener("pointerdown", (e) => {
    e.preventDefault();
    G.held.block = true;
  });
  for (const type of ["pointerup", "pointercancel", "pointerleave"]) {
    $("blockBtn").addEventListener(type, () => {
      G.held.block = false;
    });
  }

  function canvasPoint(e) {
    const r = canvas.getBoundingClientRect();
    return { x: ((e.clientX - r.left) * G.W) / r.width, y: ((e.clientY - r.top) * G.H) / r.height };
  }

  // whether the mouse button is held on the canvas (for hold-to-fire weapons)
  G.mouseDown = false;
  // right mouse button = block (no context menu on the game)
  let rightBlock = false;
  window.addEventListener("pointerup", (e) => {
    if (e.button === 2) {
      if (rightBlock) G.held.block = false;
      rightBlock = false;
      return;
    }
    G.mouseDown = false;
  });
  canvas.addEventListener("contextmenu", (e) => e.preventDefault());
  window.addEventListener("blur", () => (G.mouseDown = false));
  canvas.addEventListener("pointerdown", (e) => {
    if (e.button === 2) {
      rightBlock = true;
      G.held.block = true;
      return;
    }
    G.mouseDown = true;
    if (mode !== "playing") return;
    const p = canvasPoint(e);
    if (level().onPointer) level().onPointer(p.x, p.y);
    else action();
  });
  canvas.addEventListener("pointermove", (e) => {
    if (mode !== "playing" || !level().onPointerMove) return;
    const p = canvasPoint(e);
    level().onPointerMove(p.x, p.y);
  });

  // Buttons keep focus after a click, and Space would then re-trigger them.
  function onButton(id, fn) {
    $(id).addEventListener("click", (e) => {
      e.currentTarget.blur();
      fn();
    });
  }
  onButton("chapter1Btn", () => startChapter(0));
  onButton("chapter2Btn", () => startChapter(1));
  onButton("chapter3Btn", () => startChapter(2));
  onButton("chapter4Btn", () => startChapter(3));
  onButton("chapter5Btn", () => startChapter(4));
  onButton("chapter6Btn", () => startChapter(5));
  onButton("chapter7Btn", () => startChapter(6));
  onButton("chapter8Btn", () => startChapter(7));
  onButton("chapter9Btn", () => startChapter(8));
  onButton("chapter10Btn", () => startChapter(9));
  onButton("chapter11Btn", () => startChapter(10));
  onButton("appearanceBtn", showCreator);
  onButton("creatorDoneBtn", () => {
    G.setAppearance(draft);
    showHome();
  });
  onButton("introBtn", playLevel);
  onButton("introMenuBtn", showHome);
  onButton("retryBtn", playLevel);
  onButton("failMenuBtn", showHome);
  onButton("restartBtn", () => startChapter(chapter, true));
  onButton("gameOverMenuBtn", showHome);
  onButton("nextChapterBtn", () => startChapter(chapter + 1));
  onButton("winMenuBtn", showHome);
  onButton("godBtn", () => setGodmode(!godmode));
  const goreLabel = () => ($("goreBtn").textContent = `Bloed: ${G.gore ? "AAN 🩸" : "UIT"}`);
  onButton("goreBtn", () => {
    G.setGore(!G.gore);
    goreLabel();
  });
  goreLabel();
  onButton("introSkipBtn", skipLevel);
  onButton("failSkipBtn", skipLevel);
  setGodmode(godmode);

  // ---- Confetti ----
  const confettiColors = ["#ff8fb1", "#7fd1ff", "#ffd873", "#a0ffb4", "#c9a0ff"];
  let confettiParticles = [];
  let confettiRunning = false;

  function startConfetti() {
    confettiParticles = [];
    for (let i = 0; i < 160; i++) {
      confettiParticles.push({
        x: Math.random() * confettiCanvas.width,
        y: -Math.random() * confettiCanvas.height,
        size: 4 + Math.random() * 6,
        speedY: 2 + Math.random() * 3,
        speedX: (Math.random() - 0.5) * 2,
        rotation: Math.random() * Math.PI * 2,
        rotSpeed: (Math.random() - 0.5) * 0.2,
        color: G.pick(confettiColors),
      });
    }
    confettiRunning = true;
    requestAnimationFrame(confettiLoop);
  }

  function stopConfetti() {
    confettiRunning = false;
    confettiCtx.clearRect(0, 0, confettiCanvas.width, confettiCanvas.height);
  }

  function confettiLoop() {
    if (!confettiRunning || mode !== "win") {
      stopConfetti();
      return;
    }
    confettiCtx.clearRect(0, 0, confettiCanvas.width, confettiCanvas.height);
    for (const p of confettiParticles) {
      p.y += p.speedY;
      p.x += p.speedX;
      p.rotation += p.rotSpeed;
      confettiCtx.save();
      confettiCtx.translate(p.x, p.y);
      confettiCtx.rotate(p.rotation);
      confettiCtx.fillStyle = p.color;
      confettiCtx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 0.6);
      confettiCtx.restore();
      if (p.y > confettiCanvas.height + 20) {
        p.y = -20;
        p.x = Math.random() * confettiCanvas.width;
      }
    }
    requestAnimationFrame(confettiLoop);
  }

  if (G.hasSavedAppearance()) showHome();
  else showCreator();
  requestAnimationFrame(frame);
})();
