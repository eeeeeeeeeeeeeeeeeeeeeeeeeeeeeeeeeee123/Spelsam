(() => {
  const { W, H } = G;
  const sx = G.sx, wx = G.wx;
  const HOUSES = [{ x: 60, y: 80, w: 90, h: 60 }, { x: 390, y: 80, w: 90, h: 60 }, { x: 60, y: 320, w: 90, h: 60 }, { x: 390, y: 320, w: 90, h: 60 }, { x: 230, y: 200, w: 80, h: 50 }];
  const VILLAGERS = [[105, 165], [435, 165], [105, 300], [435, 300], [270, 275]];
  const WAVES = [[["swordsman", 4], ["archer", 1]], [["swordsman", 4], ["spearman", 2], ["archer", 2]], [["leader", 1], ["swordsman", 3], ["rider", 2]]];
  const MAX_LOST = 2;
  const BANDIT = { shirt: "#4a3a2a", pants: "#2a2420" };

  function drawVillage(ctx, t) {
    ctx.fillStyle = "#5a6a3a";
    ctx.fillRect(0, 0, W, H);
    // rice paddies at the edges
    ctx.fillStyle = "rgba(120,170,190,0.35)";
    ctx.fillRect(16, 44, W - 32, 26);
    ctx.fillRect(16, H - 36, W - 32, 26);
    ctx.fillStyle = "#7a6a48";
    ctx.fillRect(250, 44, 40, H - 54);
    ctx.fillRect(16, 255, W - 32, 30);
    for (const h of HOUSES) {
      ctx.fillStyle = "#3a2a1a";
      ctx.fillRect(h.x, h.y, h.w, h.h);
      ctx.fillStyle = "#8a7a4a";
      ctx.beginPath();
      ctx.moveTo(h.x - 10, h.y + 10);
      ctx.lineTo(h.x + h.w / 2, h.y - 14);
      ctx.lineTo(h.x + h.w + 10, h.y + 10);
      ctx.fill();
      ctx.fillStyle = "#e8e0c8";
      ctx.fillRect(h.x + h.w / 2 - 10, h.y + h.h - 22, 20, 22);
    }
  }

  G.WARRIOR_LEVELS.samoerai[7] = {
    title: "Level 7 — Het dorp verdedigen (47 jaar)",
    intro:
      "Je bent 47. Een bende <strong>rovers</strong> wil een arm boerendorp plunderen. De boeren vragen jou om hulp.<br>" +
      "Bescherm de <strong>dorpelingen</strong>: de rovers gaan recht op hen af. Als er meer dan " + MAX_LOST + " sneuvelen, heb je gefaald. In de laatste golf komt de <strong>roversleider</strong> met ruiters.<br>" +
      wx.controls("samoerai"),

    drawBackground(ctx, t) {
      drawVillage(ctx, t);
    },

    start(api) {
      this.api = api;
      wx.setupTop(this, { kind: "samoerai", walls: HOUSES, x: W / 2, y: 270, hp: 7 });
      this.failMsg = "De rovers hebben je verslagen. Het dorp brandt.";
      this.decoys = true;
      this.lost = 0;
      this.villagers = VILLAGERS.map(([x, y]) => {
        const look = { ...G.randomLook(), shirt: G.pick(["#6a7a8a", "#8a6a4a", "#5a6a4a"]), pants: "#3a3a30" };
        return sx.spawn(this, "custom", x, y, {
          ally: true, hp: 12, maxHp: 12, r: 12, human: true, villager: true, look, home: { x, y },
          update: (L, e, dt) => {
            // villagers back away from nearby bandits, but stay close to home
            const s = dt / 1000;
            let vx = (e.home.x - e.x) * 0.5, vy = (e.home.y - e.y) * 0.5;
            for (const q of L.enemies) {
              if (q.ally || q.dead) continue;
              const d = Math.hypot(e.x - q.x, e.y - q.y) || 1;
              if (d < 80) {
                vx += ((e.x - q.x) / d) * 70;
                vy += ((e.y - q.y) / d) * 70;
              }
            }
            const len = Math.hypot(vx, vy);
            if (len > 55) {
              vx *= 55 / len;
              vy *= 55 / len;
            }
            e.x += vx * s;
            e.y += vy * s;
            sx.collide(e, 12, L.walls, L.arena);
          },
          draw: (ctx, e, t) => G.drawKid(ctx, e.x, e.y, 0.46, e.look, { adult: true, t, facing: 1, pose: "stand", flash: e.flash > 0, armAngle: -1.3, crying: e.hp < e.maxHp }),
          drawDead: (ctx, e, t) => G.drawKid(ctx, e.x, e.y, 0.46, e.look, { adult: true, t, pose: "down" }),
        });
      });
      this.wave = 0;
      this.queue = [];
      this.spawnT = 0;
      this.waveDelay = 1500;
      this.leader = null;
    },

    onEnemyDown(e) {
      if (e.villager) {
        this.lost++;
        sx.popup(this, `Een dorpeling is gedood (${this.lost}/${MAX_LOST + 1})`, e.x, e.y - 50, "#ff4040");
        if (this.lost > MAX_LOST) {
          this.over = true;
          this.api.fail("Te veel dorpelingen zijn gedood. Je hebt het dorp niet kunnen beschermen.");
        }
      } else if (e === this.leader) sx.popup(this, "De roversleider is verslagen!", e.x, e.y - 60, "#ffe066");
    },

    update(dt) {
      if (this.over) return;
      if (sx.updateWin(this, dt)) return;
      sx.updatePlayer(this, dt);
      sx.updateEnemies(this, dt);
      sx.updateProjectiles(this, dt);
      if (this.over) return;
      const foes = this.enemies.filter((e) => !e.ally).length;
      if (!this.queue.length && !foes) {
        this.waveDelay -= dt;
        if (this.waveDelay <= 0) {
          if (this.wave >= WAVES.length) {
            this.won = 2800;
            sx.popup(this, "De rovers vluchten! Het dorp is gered.", W / 2, 120, "#ffe066");
            return;
          }
          this.queue = [];
          for (const [type, n] of WAVES[this.wave]) for (let i = 0; i < n; i++) this.queue.push(type);
          sx.popup(this, this.wave === 2 ? "De roversleider komt eraan!" : `Golf ${this.wave + 1}/3`, W / 2, 110, "#ff8a3a");
          this.wave++;
          this.waveDelay = 2500;
        }
      }
      this.spawnT -= dt;
      if (this.queue.length && this.spawnT <= 0) {
        this.spawnT = 1600;
        const type = this.queue.shift();
        const x = G.pick([30, W - 30]), y = 90 + Math.random() * 280;
        if (type === "leader") {
          this.leader = wx.spawn(this, "berserker", x, y, "samoerai", { hp: 28, maxHp: 28, boss: true, ...BANDIT });
          this.leader.look = { ...this.leader.look, ...BANDIT, hair: "lang", hairColor: "#1a1410" };
          this.leader.helmet = false;
          this.leader.weapon = "katana";
        } else {
          const e = wx.spawn(this, type, x, y, "samoerai", BANDIT);
          e.look = { ...e.look, ...BANDIT, hair: G.pick(["kort", "lang", "krullen"]) };
          e.helmet = false;
        }
      }
    },

    render(ctx, t) {
      drawVillage(ctx, t);
      sx.renderCombat(ctx, this, t);
      if (this.leader && !this.leader.dead) sx.drawBossBar(ctx, "ROVERSLEIDER", this.leader.hp, this.leader.maxHp, "#8a6a4a");
      if (this.won) G.drawBanner(ctx, "Het dorp is gered!", "#ffe066", 200);
      sx.drawHud(ctx, this, `Golf ${Math.min(this.wave, 3)}/3 · gedood ${this.lost}/${MAX_LOST + 1}`);
    },

    hud() {
      return `Dorp · golf ${Math.min(this.wave, 3)}/3`;
    },
  };
})();
