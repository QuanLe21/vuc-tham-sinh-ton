// Seamless 12,000 x 4,000m Ocean Survival 60fps HiDPI Canvas Engine
import { MAP_WIDTH, MAP_HEIGHT, calcDamage, formatNum } from "./economy.js?v=27";
import { drawOverheadTitle, getFishSizeForTier } from "./ui_home.js?v=27";
import { createFishAnimState, updateFishAnim, drawAnimatedFish } from "./fish_animator.js?v=25";

const BOSS_SPRITE_MAP = { 1: "B-01", 2: "B-02", 3: "B-03", 4: "B-04", 5: "B-05", 6: "B-06", 7: "B-07" };
const DEPTH_ZONES = [
  { maxY: 500, name: "Vùng Nước Nông (0m – 500m)", tier: 0, tint: "rgba(14, 145, 195, 0.10)" },
  { maxY: 1000, name: "Rạn San Hô (500m – 1,000m)", tier: 1, tint: "rgba(10, 110, 155, 0.22)" },
  { maxY: 1550, name: "Rừng Tảo Sâu (1,000m – 1,550m)", tier: 2, tint: "rgba(8, 82, 120, 0.34)" },
  { maxY: 2150, name: "Đáy Cát Xác Tàu (1,550m – 2,150m)", tier: 3, tint: "rgba(6, 56, 92, 0.46)" },
  { maxY: 2750, name: "Hẻm Vực Chạng Vạng (2,150m – 2,750m)", tier: 4, tint: "rgba(16, 26, 68, 0.56)" },
  { maxY: 3350, name: "Miệng Núi Lửa Ngầm (2,750m – 3,350m)", tier: 5, tint: "rgba(42, 16, 28, 0.62)" },
  { maxY: 4000, name: "Vực Thẳm Cổ Thần (3,350m – 4,000m)", tier: 7, tint: "rgba(8, 10, 26, 0.72)" },
];

export class OceanEngine {
  constructor(store, firebase, onExitHome) {
    this.store = store;
    this.firebase = firebase;
    this.onExitHome = onExitHome;
    this.canvas = document.getElementById("ocean-canvas");
    this.ctx = this.canvas.getContext("2d");
    this.miniCanvas = document.getElementById("minimap-canvas");
    this.miniCtx = this.miniCanvas.getContext("2d");

    this.bgImg = new Image();
    this.bgImg.src = "assets/backgrounds/bg_ocean.jpg";
    this.starImg = new Image();
    this.starImg.src = "assets/ui/starfish_painted.png?v=9";
    this.chestImgs = {};
    for (let t = 1; t <= 7; t++) {
      const im = new Image();
      im.src = `assets/ui/chests/chest_b${t}.png?v=13`;
      this.chestImgs[t] = im;
    }
    this.fishImgs = new Map();

    this.running = false;
    this.ended = false;
    this.viewW = 1280;
    this.viewH = 720;
    this.keys = new Set();
    this.mouseDown = false;
    this.mouseScreen = { x: 640, y: 360 };
    this.joyVec = { x: 0, y: 0 };
    this.dashing = false;
    this.autoOn = false;

    this._bindEvents();
  }

  _getImg(path) {
    if (!this.fishImgs.has(path)) {
      const im = new Image();
      im.src = path;
      this.fishImgs.set(path, im);
    }
    return this.fishImgs.get(path);
  }

  _bindEvents() {
    window.addEventListener("keydown", (e) => {
      if (!this.running || this.ended) return;
      this.keys.add(e.code);
      if (e.code === "Space") { e.preventDefault(); this.dashing = true; }
      if (e.code === "KeyQ") this._toggleAuto();
    });
    window.addEventListener("keyup", (e) => {
      this.keys.delete(e.code);
      if (e.code === "Space") this.dashing = false;
    });

    const getStagePt = (ev) => {
      const rect = this.canvas.getBoundingClientRect();
      return {
        x: ((ev.clientX - rect.left) / Math.max(1, rect.width)) * this.viewW,
        y: ((ev.clientY - rect.top) / Math.max(1, rect.height)) * this.viewH,
      };
    };
    this.canvas.addEventListener("pointerdown", (e) => {
      if (!this.running || this.ended) return;
      this.mouseDown = true;
      this.mouseScreen = getStagePt(e);
    });
    window.addEventListener("pointermove", (e) => {
      if (this.mouseDown) this.mouseScreen = getStagePt(e);
    });
    window.addEventListener("pointerup", () => { this.mouseDown = false; });

    // Touch Virtual Joystick
    const joyZone = document.getElementById("touch-joy-zone");
    const joyKnob = document.getElementById("joy-knob");
    let joyPid = null;
    joyZone.addEventListener("pointerdown", (e) => {
      joyPid = e.pointerId;
      joyZone.setPointerCapture(joyPid);
      updateJoy(e);
    });
    const updateJoy = (e) => {
      const r = joyZone.getBoundingClientRect();
      const cx = r.left + r.width / 2;
      const cy = r.top + r.height / 2;
      const dx = e.clientX - cx;
      const dy = e.clientY - cy;
      const maxR = Math.max(30, r.width * 0.34);
      const dist = Math.hypot(dx, dy) || 1;
      const clamped = Math.min(dist, maxR);
      const nx = (dx / dist) * (clamped / maxR);
      const ny = (dy / dist) * (clamped / maxR);
      this.joyVec = { x: nx, y: ny };
      const knobTravel = maxR * 0.85;
      joyKnob.style.transform = `translate(${nx * knobTravel}px, ${ny * knobTravel}px)`;
    };
    joyZone.addEventListener("pointermove", (e) => { if (e.pointerId === joyPid) updateJoy(e); });
    const endJoy = (e) => {
      if (e.pointerId !== joyPid) return;
      joyPid = null;
      this.joyVec = { x: 0, y: 0 };
      joyKnob.style.transform = "translate(0, 0)";
    };
    joyZone.addEventListener("pointerup", endJoy);
    joyZone.addEventListener("pointercancel", endJoy);

    // HUD buttons
    document.getElementById("oc-btn-home").onclick = () => this.finishRun(true);
    document.getElementById("oc-btn-auto").onclick = () => this._toggleAuto();
    document.getElementById("oc-btn-auto-cfg").onclick = () => this._openAutoSettings();
    document.getElementById("oc-auto-close").onclick = () => document.getElementById("oc-auto-popup").classList.add("hidden");
    const dashBtn = document.getElementById("oc-btn-dash");
    dashBtn.onpointerdown = () => { this.dashing = true; };
    dashBtn.onpointerup = () => { this.dashing = false; };
    dashBtn.onpointerleave = () => { this.dashing = false; };
    document.getElementById("oc-sum-home").onclick = () => {
      document.getElementById("oc-summary-popup").classList.add("hidden");
      this.stop();
      this.onExitHome();
    };
  }

  _toggleAuto() {
    this.autoOn = !this.autoOn;
    const b = document.getElementById("oc-btn-auto");
    b.textContent = this.autoOn ? "AUTO: BẬT" : "AUTO: TẮT";
    b.className = this.autoOn ? "btn-green oc-ctrl-btn" : "btn-tab oc-ctrl-btn";
  }

  _openAutoSettings() {
    const a = this.store.state.auto_settings;
    const pop = document.getElementById("oc-auto-popup");
    const cPack = document.getElementById("auto-skip-pack");
    const cBoss = document.getElementById("auto-skip-boss");
    const cStar = document.getElementById("auto-pref-star");
    const cFlank = document.getElementById("auto-flank");
    const sl = document.getElementById("auto-retreat-hp");
    const val = document.getElementById("auto-hp-val");
    cPack.checked = !!a.skip_pack;
    cBoss.checked = !!a.skip_boss;
    cStar.checked = !!a.prefer_starfish;
    cFlank.checked = !!a.flank_mode;
    sl.value = a.retreat_hp_pct ?? 25;
    val.textContent = `${sl.value}%`;
    const saveA = () => {
      a.skip_pack = cPack.checked;
      a.skip_boss = cBoss.checked;
      a.prefer_starfish = cStar.checked;
      a.flank_mode = cFlank.checked;
      a.retreat_hp_pct = Number(sl.value);
      val.textContent = `${sl.value}%`;
      this.store.save();
    };
    cPack.onchange = cBoss.onchange = cStar.onchange = cFlank.onchange = sl.oninput = saveA;
    pop.classList.remove("hidden");
  }

  syncViewport() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const gv = window.__GAME_VIEW;
    this.viewW = Math.max(320, Math.round((gv && gv.w) || window.innerWidth || 1280));
    this.viewH = Math.max(320, Math.round((gv && gv.h) || window.innerHeight || 720));
    this.canvas.width = Math.round(this.viewW * dpr);
    this.canvas.height = Math.round(this.viewH * dpr);
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  start() {
    this.syncViewport();

    document.getElementById("touch-joy-zone").style.display = this.store.state.prefs.touchControls ? "block" : "none";
    document.getElementById("oc-summary-popup").classList.add("hidden");
    document.getElementById("oc-auto-popup").classList.add("hidden");

    this.pFish = this.store.getSelectedFish();
    this.pStats = this.store.getEffectiveStats();
    this.player = {
      x: MAP_WIDTH * 0.5,
      y: 260,
      vx: 0,
      vy: 0,
      angle: 0,
      hp: this.pStats.hp,
      maxHp: this.pStats.hp,
      stamina: 100,
      biteCd: 0,
      biteSnap: 0,
      hitFlash: 0,
      anim: createFishAnimState(1),
    };
    this.cam = { x: this.player.x, y: this.player.y };
    this.runScore = 0;
    this.runGold = 0;
    this.runExp = 0;
    this.runStarfish = 0;
    this.runMaxDepth = 260;
    this.carriedChests = [];
    this.t = 0;
    this.ended = false;
    this.autoOn = false;
    document.getElementById("oc-btn-auto").textContent = "AUTO: TẮT";
    document.getElementById("oc-btn-auto").className = "btn-tab oc-ctrl-btn";

    // Generate 85 swaying kelp clusters, 120 starfish, 7 Chest Guardian Bosses, and initial monsters
    this.kelps = Array.from({ length: 85 }, () => ({
      x: 150 + Math.random() * (MAP_WIDTH - 300),
      y: 650 + Math.random() * (MAP_HEIGHT - 700),
      h: 90 + Math.random() * 140,
      col: `rgba(${16 + Math.random() * 25}, ${95 + Math.random() * 60}, ${78 + Math.random() * 40}, 0.55)`,
    }));

    // Fixed 120 permanent starfish positions across the 7 depth zones (never respawn once picked up!)
    this.starfish = this.store.getOceanStarfish();

    this.bosses = this.store.data.chestBosses.map((b, i) => {
      const bx = 1200 + i * 1550;
      const by = 480 + i * 510;
      return {
        id: b.id,
        tier: b.tier,
        name: b.name,
        spriteId: BOSS_SPRITE_MAP[b.tier] || "B-07",
        homeX: bx,
        homeY: by,
        x: bx,
        y: by,
        angle: Math.PI,
        hp: b.hp,
        maxHp: b.hp,
        atk: b.atk,
        def: b.def,
        spd: b.spd || 145,
        respawnSec: b.respawnSec || 300,
        alive: true,
        chestReady: false,
        respawnAt: 0,
        hitFlash: 0,
        biteCd: 0,
        anim: createFishAnimState(-1),
      };
    });

    this.monsters = [];
    this._spawnInitialMonsters();
    this.floats = [];
    this.rings = [];
    this.bubbles = [];

    this._renderLbWidget();
    this.running = true;
    if (this.store.audio) this.store.audio.playBgm("ocean");
  }

  stop() {
    this.running = false;
    this.dashing = false;
    this.mouseDown = false;
    this.keys.clear();
  }

  _spawnInitialMonsters() {
    for (let i = 0; i < 65; i++) {
      this._spawnMonsterNear(this.player.x + (Math.random() - 0.5) * 4200, 180 + Math.random() * 2600);
    }
  }

  _tierForDepth(y) {
    for (const z of DEPTH_ZONES) if (y <= z.maxY) return z.tier;
    return 7;
  }

  _spawnMonsterNear(x, y) {
    const cx = Math.max(120, Math.min(MAP_WIDTH - 120, x));
    const cy = Math.max(120, Math.min(MAP_HEIGHT - 120, y));
    const tier = Math.min(7, Math.max(0, this._tierForDepth(cy)));
    const pool = this.store.monstersByTier.get(tier) || this.store.data.monsterFish;
    const def = pool[Math.floor(Math.random() * pool.length)];
    const packId = String(def.behavior || "").includes("Bầy") ? `pk_${Math.floor(Math.random() * 1e6)}` : null;
    const count = packId ? 3 : 1;
    for (let k = 0; k < count; k++) {
      this.monsters.push({
        id: def.id,
        tier: def.tier,
        name: def.name,
        packId,
        autoAggro: !!def.autoAggro,
        aggro: false,
        x: Math.max(100, Math.min(MAP_WIDTH - 100, cx + (Math.random() - 0.5) * 90)),
        y: Math.max(100, Math.min(MAP_HEIGHT - 100, cy + (Math.random() - 0.5) * 70)),
        vx: (Math.random() - 0.5) * 80,
        vy: (Math.random() - 0.5) * 30,
        angle: Math.random() * Math.PI * 2,
        hp: def.hp,
        maxHp: def.hp,
        atk: def.atk,
        def: def.def,
        spd: def.spd || 125,
        score: def.score || 40,
        gold: def.gold || 20,
        exp: def.exp || 18,
        hitFlash: 0,
        biteCd: 0,
        wanderT: Math.random() * 2,
        anim: createFishAnimState(-1),
      });
    }
  }

  _renderLbWidget() {
    const top = this.store.getLeaderboard("score").filter((r) => Number(r.score || 0) > 0 || r.isMe).slice(0, 3);
    const el = document.getElementById("oc-lb");
    if (!el) return;
    if (top.length === 0) {
      el.innerHTML = `<b>TOP 3 ĐIỂM SỐ</b><br/><span style="color:#9fc2d4">Chưa có kỷ lục</span>`;
      return;
    }
    el.innerHTML =
      `<b>TOP 3 ĐIỂM SỐ</b><br/>` +
      top.map((r, i) => `#${i + 1} ${r.name}: <b>${formatNum(r.score)}</b>`).join("<br/>");
  }

  _addFloat(x, y, text, color = "#fde047", size = 16) {
    this.floats.push({ x, y, text, color, size, life: 0.9 });
  }

  _addRing(x, y, col, maxR = 46) {
    this.rings.push({ x, y, col, r: 10, maxR, life: 0.35 });
  }

  finishRun(safeReturn) {
    if (this.ended) return;
    this.ended = true;
    const res = this.store.finalizeRun(
      this.runScore,
      this.runGold,
      this.runExp,
      this.runStarfish,
      this.carriedChests,
      safeReturn,
      this.runMaxDepth
    );
    if (this.firebase) this.firebase.pushScore(this.store.state.best_score);

    document.getElementById("oc-sum-title").textContent = safeReturn ? "VỀ NHÀ AN TOÀN (BẢO TOÀN 100%)" : "BỊ HẠ GỤC DƯỚI BIỂN (GIỮ 60% ĐIỂM)";
    document.getElementById("oc-sum-body").innerHTML = `
      Điểm chuyến đi: <b>${formatNum(this.runScore)}</b> → Bảo toàn: <b style="color:#fde047">${formatNum(res.keptScore)}</b>${res.isRecord ? ' <b style="color:#4ade80">[KỶ LỤC MỚI!]</b>' : ""}<br/>
      Vàng thu được: <b style="color:#fde047">+${formatNum(res.runGold)}</b> • EXP: <b>+${formatNum(res.runExp)}</b><br/>
      Sao Biển nhặt được: <b style="color:#7dd3fc">+${res.runStarfish}</b><br/>
      Rương mang về cất vào Hồ: <b style="color:#4ade80">${res.storedChests}</b> ${res.lostChests > 0 ? `• Rơi/đầy slot: <b style="color:#f87171">${res.lostChests}</b>` : ""}
    `;
    document.getElementById("oc-summary-popup").classList.remove("hidden");
  }

  tick(dt) {
    if (!this.running) return;
    if (!this.ended) this._update(dt);
    this._draw();
    this._drawMinimap();
  }

  _update(dt) {
    this.t += dt;
    const p = this.player;
    p.biteCd = Math.max(0, p.biteCd - dt);
    p.biteSnap = Math.max(0, p.biteSnap - dt * 5);
    p.hitFlash = Math.max(0, p.hitFlash - dt * 4);

    // Determine steering vector (Keyboard > Joystick > Pointer > Auto)
    let ix = 0, iy = 0;
    if (this.keys.has("KeyA") || this.keys.has("ArrowLeft")) ix -= 1;
    if (this.keys.has("KeyD") || this.keys.has("ArrowRight")) ix += 1;
    if (this.keys.has("KeyW") || this.keys.has("ArrowUp")) iy -= 1;
    if (this.keys.has("KeyS") || this.keys.has("ArrowDown")) iy += 1;
    if (Math.hypot(this.joyVec.x, this.joyVec.y) > 0.1) {
      ix = this.joyVec.x;
      iy = this.joyVec.y;
    } else if (ix === 0 && iy === 0 && this.mouseDown) {
      const wx = this.cam.x - this.viewW * 0.5 + this.mouseScreen.x;
      const wy = this.cam.y - this.viewH * 0.5 + this.mouseScreen.y;
      const dx = wx - p.x, dy = wy - p.y;
      const d = Math.hypot(dx, dy);
      if (d > 14) { ix = dx / d; iy = dy / d; }
    } else if (ix === 0 && iy === 0 && this.autoOn) {
      const a = this.store.state.auto_settings;
      if ((p.hp / p.maxHp) * 100 <= (a.retreat_hp_pct || 25)) {
        this.finishRun(true);
        return;
      }
      let target = null, bestD = 900;
      if (a.prefer_starfish) {
        for (const sf of this.starfish) {
          if (sf.collected) continue;
          const d = Math.hypot(sf.x - p.x, sf.y - p.y);
          if (d < 420 && d < bestD) { bestD = d; target = { x: sf.x, y: sf.y }; }
        }
      }
      if (!target) {
        for (const m of this.monsters) {
          if (a.skip_pack && m.packId) continue;
          if (m.tier > this.pFish.tier + 1) continue;
          const d = Math.hypot(m.x - p.x, m.y - p.y);
          if (d < bestD) {
            bestD = d;
            const flankOff = a.flank_mode ? 54 : 0;
            target = { x: m.x - Math.cos(m.angle) * flankOff, y: m.y - Math.sin(m.angle) * flankOff };
          }
        }
      }
      if (!target && !a.skip_boss) {
        for (const b of this.bosses) {
          if (!b.alive) continue;
          const d = Math.hypot(b.x - p.x, b.y - p.y);
          if (d < 900) { target = { x: b.x, y: b.y }; break; }
        }
      }
      if (target) {
        const dx = target.x - p.x, dy = target.y - p.y, d = Math.hypot(dx, dy) || 1;
        ix = dx / d; iy = dy / d;
      } else {
        ix = Math.cos(this.t * 0.4); iy = Math.sin(this.t * 0.3) * 0.4;
      }
    }

    const mag = Math.hypot(ix, iy);
    if (mag > 0.01) { ix /= mag; iy /= mag; }

    let speed = this.pStats.spd * 1.45;
    if (this.dashing && p.stamina > 2 && mag > 0.05) {
      speed *= 1.72;
      p.stamina = Math.max(0, p.stamina - 34 * dt);
      if (Math.random() < 0.45) this.bubbles.push({ x: p.x - Math.cos(p.angle) * 34, y: p.y - Math.sin(p.angle) * 34, r: 4 + Math.random() * 4, life: 0.55 });
    } else {
      p.stamina = Math.min(100, p.stamina + 18 * dt);
    }

    const vxDamp = (Math.abs(ix) < 0.05 && Math.abs(iy) > 0.5) ? 13.5 : 8.5;
    const vyDamp = (Math.abs(iy) < 0.05 && Math.abs(ix) > 0.5) ? 13.5 : 8.5;
    p.vx += (ix * speed - p.vx) * Math.min(1, dt * vxDamp);
    p.vy += (iy * speed - p.vy) * Math.min(1, dt * vyDamp);
    p.x = Math.max(60, Math.min(MAP_WIDTH - 60, p.x + p.vx * dt));
    p.y = Math.max(70, Math.min(MAP_HEIGHT - 60, p.y + p.vy * dt));
    if (p.y > this.runMaxDepth) this.runMaxDepth = Math.round(p.y);
    if (Math.hypot(p.vx, p.vy) > 12) p.angle = Math.atan2(p.vy, p.vx);
    updateFishAnim(p.anim, p.vx, p.vy, dt, {
      turnDuration: 0.32,
      vTurnDuration: 0.34,
      flipDeadzone: 14,
      inputX: ix,
      inputY: iy,
    });
    if (p.anim.turnJustTriggered) {
      for (let k = 0; k < 5; k++) {
        this.bubbles.push({
          x: p.x + (p.anim.vTurning ? (Math.random() - 0.5) * 28 : -p.anim.facing * (24 + Math.random() * 20)),
          y: p.y + (p.anim.vTurning ? -p.anim.vTurnTo * (18 + Math.random() * 18) : (Math.random() - 0.5) * 24),
          r: 2.8 + Math.random() * 3.8,
          life: 0.5 + Math.random() * 0.35,
        });
      }
    }

    this.cam.x += (p.x - this.cam.x) * Math.min(1, dt * 7);
    this.cam.y += (p.y - this.cam.y) * Math.min(1, dt * 7);

    // Keep healthy nearby monster density
    let nearCount = 0;
    for (const m of this.monsters) if (Math.hypot(m.x - p.x, m.y - p.y) < 1200) nearCount++;
    if (nearCount < 16 && this.monsters.length < 95) {
      const ang = Math.random() * Math.PI * 2;
      this._spawnMonsterNear(p.x + Math.cos(ang) * 780, p.y + Math.sin(ang) * 520);
    }

    const compact = this.viewW < 460;
    const playerDrawSize = getFishSizeForTier(this.pFish ? this.pFish.tier : 0, compact);
    const starPickupDist = Math.max(38, playerDrawSize * 0.48);

    // Fixed Permanent Starfish pickups — saved immediately so re-entering never respawns them!
    for (const sf of this.starfish) {
      if (sf.collected) continue;
      if (Math.hypot(sf.x - p.x, sf.y - p.y) < starPickupDist) {
        sf.collected = true;
        this.store.collectStarfish(sf.id);
        const pts = sf.rare ? 250 : 80;
        this.runStarfish += 1;
        this.runScore += pts;
        this._addFloat(sf.x, sf.y - 16, `+1 Sao Biển (${this.store.state.starfish_total}/120) • +${pts}đ`, "#fde047", 15);
        this._addRing(sf.x, sf.y, "#fde047", 42);
        if (this.store.audio) this.store.audio.playSfx("starfish");
      }
    }

    // Update Monsters + 360° Directional Bite Combat
    for (let i = this.monsters.length - 1; i >= 0; i--) {
      const m = this.monsters[i];
      m.hitFlash = Math.max(0, m.hitFlash - dt * 4);
      m.biteCd = Math.max(0, m.biteCd - dt);
      const dx = p.x - m.x, dy = p.y - m.y;
      const dist = Math.hypot(dx, dy);
      if (dist > 2600) { this.monsters.splice(i, 1); continue; }

      if (!m.aggro && m.autoAggro && dist < 340 && Math.random() < dt * 0.45) m.aggro = true;
      if (m.aggro && dist < 680) {
        const tx = dx / (dist || 1), ty = dy / (dist || 1);
        m.vx += (tx * m.spd * 1.15 - m.vx) * Math.min(1, dt * 4);
        m.vy += (ty * m.spd * 1.15 - m.vy) * Math.min(1, dt * 4);
      } else {
        m.wanderT -= dt;
        if (m.wanderT <= 0) {
          m.wanderT = 1.8 + Math.random() * 2.5;
          const a = Math.random() * Math.PI * 2;
          m.vx = Math.cos(a) * m.spd * 0.6;
          m.vy = Math.sin(a) * m.spd * 0.35;
        }
      }
      m.x = Math.max(70, Math.min(MAP_WIDTH - 70, m.x + m.vx * dt));
      m.y = Math.max(70, Math.min(MAP_HEIGHT - 70, m.y + m.vy * dt));
      if (Math.hypot(m.vx, m.vy) > 6) m.angle = Math.atan2(m.vy, m.vx);
      if (m.anim) updateFishAnim(m.anim, m.vx, m.vy, dt, { turnDuration: 0.34, flipDeadzone: 8 });

      const mDrawSize = getFishSizeForTier(m.tier, compact);
      const biteDist = Math.max(46, (playerDrawSize + mDrawSize) * 0.34);
      if (dist < biteDist && p.biteCd <= 0) {
        this._resolveBite(m, false);
        if (m.hp <= 0) {
          this.runScore += m.score;
          this.runGold += m.gold;
          this.runExp += m.exp;
          this.store.state.quest_progress.kills = (this.store.state.quest_progress.kills || 0) + 1;
          if (!this.store.state.monsters_seen.includes(m.id)) this.store.state.monsters_seen.push(m.id);
          this._addFloat(m.x, m.y - 24, `+${m.score}đ • +${m.gold}V`, "#4ade80", 15);
          this._addRing(m.x, m.y, "#4ade80", 54);
          this.monsters.splice(i, 1);
        }
      }
    }

    // Update 7 Chest Guardian Bosses & Chest Drops
    const now = this.store.nowUnix();
    for (const b of this.bosses) {
      b.hitFlash = Math.max(0, b.hitFlash - dt * 4);
      b.biteCd = Math.max(0, b.biteCd - dt);
      if (!b.alive) {
        if (b.chestReady && Math.hypot(b.homeX - p.x, b.homeY - p.y) < 62) {
          b.chestReady = false;
          this.carriedChests.push(b.tier);
          this.runScore += b.tier * 600;
          this._addFloat(b.homeX, b.homeY - 24, `+Rương Bậc ${b.tier}!`, "#38f3ff", 18);
          this._addRing(b.homeX, b.homeY, "#38f3ff", 72);
          if (this.store.audio) this.store.audio.playSfx("chest");
        }
        if (now >= b.respawnAt) { b.alive = true; b.hp = b.maxHp; b.x = b.homeX; b.y = b.homeY; }
        continue;
      }
      const dx = p.x - b.x, dy = p.y - b.y, dist = Math.hypot(dx, dy);
      let bvx = 0, bvy = 0;
      if (dist < 540) {
        const sp = b.spd * 1.1;
        bvx = (dx / (dist || 1)) * sp;
        bvy = (dy / (dist || 1)) * sp;
        b.x += bvx * dt;
        b.y += bvy * dt;
        b.angle = Math.atan2(dy, dx);
      } else {
        bvx = (b.homeX - b.x) * 0.6;
        bvy = (b.homeY - b.y) * 0.6;
        b.x += bvx * dt;
        b.y += bvy * dt;
      }
      if (b.anim) {
        updateFishAnim(b.anim, bvx, bvy, dt, { turnDuration: 0.40, flipDeadzone: 10 });
        if (b.anim.turnJustTriggered) {
          for (let k = 0; k < 5; k++) {
            this.bubbles.push({
              x: b.x + (Math.random() - 0.5) * 60,
              y: b.y + (Math.random() - 0.5) * 45,
              r: 4 + Math.random() * 4.5,
              life: 0.65 + Math.random() * 0.4,
            });
          }
        }
      }
      const bDrawSize = Math.round(getFishSizeForTier(b.tier, compact) * 1.15);
      const bossBiteDist = Math.max(58, (playerDrawSize + bDrawSize) * 0.34);
      if (dist < bossBiteDist && p.biteCd <= 0) {
        this._resolveBite(b, true);
        if (b.hp <= 0) {
          b.alive = false;
          b.chestReady = true;
          b.respawnAt = now + b.respawnSec;
          this.runScore += b.tier * 1200;
          this.runGold += b.tier * 550;
          this.runExp += b.tier * 350;
          this.store.state.quest_progress.boss_kills = (this.store.state.quest_progress.boss_kills || 0) + 1;
          if (!this.store.state.bosses_defeated.includes(b.id)) this.store.state.bosses_defeated.push(b.id);
          this._addFloat(b.x, b.y - 34, `HẠ BOSS ${b.name}! RƯƠNG B${b.tier} ĐÃ MỞ!`, "#fde047", 18);
          this._addRing(b.x, b.y, "#fde047", 95);
        }
      }
    }

    // Decay VFX
    for (let i = this.floats.length - 1; i >= 0; i--) {
      this.floats[i].y -= 34 * dt;
      this.floats[i].life -= dt;
      if (this.floats[i].life <= 0) this.floats.splice(i, 1);
    }
    for (let i = this.rings.length - 1; i >= 0; i--) {
      const rg = this.rings[i];
      rg.life -= dt;
      rg.r += (rg.maxR - rg.r) * dt * 10;
      if (rg.life <= 0) this.rings.splice(i, 1);
    }
    for (let i = this.bubbles.length - 1; i >= 0; i--) {
      this.bubbles[i].y -= 38 * dt;
      this.bubbles[i].life -= dt;
      if (this.bubbles[i].life <= 0) this.bubbles.splice(i, 1);
    }

    // Update HUD DOM
    const z = DEPTH_ZONES.find((d) => p.y <= d.maxY) || DEPTH_ZONES[DEPTH_ZONES.length - 1];
    document.getElementById("oc-hp-fill").style.width = `${Math.max(0, (p.hp / p.maxHp) * 100)}%`;
    document.getElementById("oc-hp-txt").textContent = `${Math.ceil(p.hp)} / ${p.maxHp}`;
    document.getElementById("oc-st-fill").style.width = `${p.stamina}%`;
    document.getElementById("oc-score").textContent = `Điểm: ${formatNum(this.runScore)} • Vàng +${formatNum(this.runGold)}`;
    document.getElementById("oc-depth").textContent = `${Math.round(p.y)}m • ${z.name}`;
    document.getElementById("oc-bag").textContent = `Sao Biển: ${this.runStarfish} • Rương mang theo: ${this.carriedChests.length}`;
    document.getElementById("oc-zone-banner").textContent = z.name.toUpperCase();

    if (p.hp <= 0) this.finishRun(false);
  }

  _resolveBite(target, isBoss) {
    const p = this.player;
    p.biteCd = 0.28;
    p.biteSnap = 1.0;

    // 360° directional bite check: <= 55° facing each other => head-on clash; > 55° => clean flank (+20%)!
    const toPlayerAngle = Math.atan2(p.y - target.y, p.x - target.x);
    let diff = Math.abs(((toPlayerAngle - target.angle + Math.PI * 3) % (Math.PI * 2)) - Math.PI);
    const headOn = diff <= (55 * Math.PI) / 180;
    const isCrit = Math.random() * 100 < this.pStats.crit;
    const tMods = (this.pStats && this.pStats.titleMods) || {};

    let dmg = calcDamage(this.pStats.atk, target.def, tMods.armorPenPct || 0, !headOn);
    if (isBoss && tMods.bossDmgPct) dmg = Math.round(dmg * (1 + tMods.bossDmgPct / 100));
    if (!isBoss && tMods.monsterDmgPct) dmg = Math.round(dmg * (1 + tMods.monsterDmgPct / 100));
    if (isCrit) dmg = Math.round(dmg * 1.65);
    target.hp -= dmg;
    target.hitFlash = 1.0;
    target.aggro = true;
    // Pack aggro!
    if (target.packId) {
      for (const m of this.monsters) if (m.packId === target.packId) m.aggro = true;
    }

    this._addFloat(target.x, target.y - 24, `${isCrit ? "CHÍ MẠNG " : ""}-${formatNum(dmg)}`, isCrit ? "#fde047" : headOn ? "#fb923c" : "#6ef0ff", isCrit ? 19 : 15);
    this._addRing(target.x, target.y, isCrit ? "#fde047" : "#6ef0ff", 44);
    if (this.store.audio) this.store.audio.playSfx(isCrit ? "crit" : headOn ? "clash" : "bite");

    if (headOn) {
      const dodged = Math.random() * 100 < this.pStats.dodge;
      if (dodged) {
        this._addFloat(p.x, p.y - 30, "NÉ ĐÒN!", "#4ade80", 15);
      } else {
        let retDmg = calcDamage(target.atk, this.pStats.def, 0, false);
        if (tMods.dmgReducePct) retDmg = Math.max(1, Math.round(retDmg * (1 - Math.min(50, tMods.dmgReducePct) / 100)));
        p.hp = Math.max(0, p.hp - retDmg);
        p.hitFlash = 1.0;
        this._addFloat(p.x, p.y - 26, `-${formatNum(retDmg)}`, "#f87171", 15);
      }
    }
  }

  _drawFishSprite(img, x, y, angle, size, facingLeft, squashPhase, biteSnap, hitFlash, isBoss) {
    const ctx = this.ctx;
    ctx.save();
    ctx.translate(x, y);
    const normAng = ((angle + Math.PI) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2) - Math.PI;
    const flipY = Math.abs(normAng) > Math.PI * 0.5 ? -1 : 1;
    const baseDir = facingLeft ? -1 : 1;
    const sx = (1 + Math.sin(squashPhase) * 0.035 + biteSnap * 0.14) * baseDir;
    const sy = (1 - Math.sin(squashPhase) * 0.03 + biteSnap * 0.08) * flipY;
    ctx.rotate(angle);
    ctx.scale(sx, sy);
    if (hitFlash > 0.15) ctx.filter = "brightness(1.9)";
    if (img && img.complete && img.naturalWidth > 0) {
      ctx.drawImage(img, -size / 2, -size / 2, size, size);
    } else {
      ctx.fillStyle = "#38bdf8";
      ctx.beginPath();
      ctx.arc(0, 0, size * 0.35, 0, Math.PI * 2);
      ctx.fill();
    }
    if (isBoss) {
      ctx.filter = "none";
      ctx.fillStyle = "#fbbf24";
      ctx.beginPath();
      ctx.moveTo(-14, -size * 0.44);
      ctx.lineTo(-7, -size * 0.58);
      ctx.lineTo(0, -size * 0.48);
      ctx.lineTo(7, -size * 0.58);
      ctx.lineTo(14, -size * 0.44);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
  }

  _draw() {
    const ctx = this.ctx;
    const w = this.viewW, h = this.viewH;
    const ox = this.cam.x - w / 2;
    const oy = this.cam.y - h / 2;

    // Seamless mirrored parallax ocean backdrop across ANY phone/tablet/PC ratio (zero vertical seam!)
    if (this.bgImg.complete && this.bgImg.naturalWidth > 0) {
      const tileScale = h / this.bgImg.naturalHeight;
      const tileW = Math.max(256, Math.round(this.bgImg.naturalWidth * tileScale));
      const worldX = ox * 0.25;
      const firstIdx = Math.floor(worldX / tileW);
      const startX = -(worldX - firstIdx * tileW);
      let idx = firstIdx;
      for (let tx = startX; tx < w; tx += tileW, idx++) {
        const flip = ((idx % 2) + 2) % 2 === 1;
        if (!flip) {
          ctx.drawImage(this.bgImg, tx, 0, tileW + 1, h);
        } else {
          ctx.save();
          ctx.translate(tx + tileW + 1, 0);
          ctx.scale(-1, 1);
          ctx.drawImage(this.bgImg, 0, 0, tileW + 1, h);
          ctx.restore();
        }
      }
    } else {
      ctx.fillStyle = "#08344b";
      ctx.fillRect(0, 0, w, h);
    }
    const z = DEPTH_ZONES.find((d) => this.player.y <= d.maxY) || DEPTH_ZONES[DEPTH_ZONES.length - 1];
    ctx.fillStyle = z.tint;
    ctx.fillRect(0, 0, w, h);

    // Subtle world grid / depth ruler lines
    ctx.strokeStyle = "rgba(180, 235, 255, 0.08)";
    ctx.lineWidth = 1;
    for (let gy = Math.floor(oy / 500) * 500; gy < oy + h + 500; gy += 500) {
      if (gy < 0 || gy > MAP_HEIGHT) continue;
      ctx.beginPath();
      ctx.moveTo(0, gy - oy);
      ctx.lineTo(w, gy - oy);
      ctx.stroke();
    }

    // Kelp clusters
    for (const k of this.kelps) {
      const sx = k.x - ox, sy = k.y - oy;
      if (sx < -80 || sx > w + 80 || sy < -160 || sy > h + 160) continue;
      ctx.strokeStyle = k.col;
      ctx.lineWidth = 6;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(sx, sy);
      for (let i = 1; i <= 5; i++) {
        const f = i / 5;
        ctx.lineTo(sx + Math.sin(this.t * 1.5 + k.x * 0.01 + f * 3) * 16 * f, sy - k.h * f);
      }
      ctx.stroke();
    }

    // Starfish
    for (const sf of this.starfish) {
      if (sf.collected) continue;
      const sx = sf.x - ox, sy = sf.y - oy;
      if (sx < -40 || sx > w + 40 || sy < -40 || sy > h + 40) continue;
      const sz = sf.rare ? 32 : 24;
      ctx.save();
      ctx.translate(sx, sy);
      ctx.rotate(this.t * 0.8);
      if (this.starImg.complete) ctx.drawImage(this.starImg, -sz / 2, -sz / 2, sz, sz);
      ctx.restore();
    }

    // Bosses & Chests (tier-matched to Home Aquarium scale + subtle abyssal aura!)
    const compactView = w < 460;
    for (const b of this.bosses) {
      const sx = b.x - ox, sy = b.y - oy;
      if (sx < -180 || sx > w + 180 || sy < -180 || sy > h + 180) continue;
      if (b.alive) {
        const bSize = Math.round(getFishSizeForTier(b.tier, compactView) * 1.15);
        const pulse = 1 + Math.sin(this.t * 3.0 + b.tier) * 0.08;
        const auraR = Math.round(bSize * 0.54 * pulse);
        const ag = ctx.createRadialGradient(sx, sy, Math.max(10, bSize * 0.12), sx, sy, auraR);
        ag.addColorStop(0, b.tier >= 6 ? "rgba(255, 85, 110, 0.34)" : b.tier >= 4 ? "rgba(192, 110, 255, 0.30)" : "rgba(250, 204, 21, 0.26)");
        ag.addColorStop(1, "rgba(0, 0, 0, 0)");
        ctx.fillStyle = ag;
        ctx.beginPath();
        ctx.arc(sx, sy, auraR, 0, Math.PI * 2);
        ctx.fill();

        drawAnimatedFish(ctx, b.spriteId, b.anim, sx, sy, bSize, {
          isMonster: true,
          baseFacesLeft: true,
          hitFlash: b.hitFlash,
          shadowColor: "rgba(0, 8, 22, 0.65)",
          shadowBlur: 18,
          shadowOffsetY: 10,
        });
        // Boss crown above head scaled cleanly to boss size
        const crownY = -Math.round(bSize * 0.44);
        ctx.save();
        ctx.translate(sx, sy);
        ctx.fillStyle = "#fbbf24";
        ctx.beginPath();
        ctx.moveTo(-13, crownY);
        ctx.lineTo(-6, crownY - 13);
        ctx.lineTo(0, crownY - 4);
        ctx.lineTo(6, crownY - 13);
        ctx.lineTo(13, crownY);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
        const bw = Math.max(70, Math.round(bSize * 0.64));
        const barY = sy + crownY - 22;
        ctx.fillStyle = "rgba(0,0,0,0.72)";
        ctx.fillRect(sx - bw / 2, barY, bw, 7);
        ctx.fillStyle = "#fbbf24";
        ctx.fillRect(sx - bw / 2, barY, bw * Math.max(0, b.hp / b.maxHp), 7);
      } else if (b.chestReady) {
        const cx = b.homeX - ox, cy = b.homeY - oy;
        const ci = this.chestImgs[Math.min(7, Math.max(1, b.tier || 1))];
        if (ci && ci.complete) ctx.drawImage(ci, cx - 34, cy - 34, 68, 68);
      }
    }

    // Normal Monsters (exact same tier-based size as Home Aquarium!)
    for (const m of this.monsters) {
      const sx = m.x - ox, sy = m.y - oy;
      if (sx < -120 || sx > w + 120 || sy < -120 || sy > h + 120) continue;
      const mSize = getFishSizeForTier(m.tier, compactView);
      drawAnimatedFish(ctx, m.id, m.anim, sx, sy, mSize, { isMonster: true, baseFacesLeft: true, hitFlash: m.hitFlash });
      if (m.hp < m.maxHp) {
        const mbw = Math.max(36, Math.round(mSize * 0.48));
        const mby = sy - Math.round(mSize * 0.48);
        ctx.fillStyle = "rgba(0,0,0,0.68)";
        ctx.fillRect(sx - mbw / 2, mby, mbw, 5);
        ctx.fillStyle = "#ef4444";
        ctx.fillRect(sx - mbw / 2, mby, mbw * Math.max(0, m.hp / m.maxHp), 5);
      }
    }

    // Bubbles
    for (const b of this.bubbles) {
      ctx.beginPath();
      ctx.arc(b.x - ox, b.y - oy, b.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(200, 248, 255, ${b.life})`;
      ctx.fill();
    }

    // Player Fish (exact same tier-based size as Home Aquarium!) + Xianxia Overhead Title!
    const p = this.player;
    const pSize = getFishSizeForTier(this.pFish ? this.pFish.tier : 0, compactView);
    drawAnimatedFish(ctx, this.pFish.id, p.anim, p.x - ox, p.y - oy, pSize, {
      biteSnap: p.biteSnap,
      hitFlash: p.hitFlash,
      shadowColor: "rgba(0, 12, 26, 0.55)",
      shadowBlur: 14,
      shadowOffsetY: 8,
    });
    if (this.store.state.show_title_overhead !== false) {
      const td = this.store.getTitleDef(this.store.state.equipped_title);
      if (td) drawOverheadTitle(ctx, p.x - ox, p.y - oy - Math.round(pSize * 0.52) - 14, td, this.t, compactView ? 0.72 : 0.90);
    }

    // Shockwave Rings
    for (const rg of this.rings) {
      ctx.strokeStyle = rg.col;
      ctx.globalAlpha = Math.max(0, rg.life / 0.35);
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(rg.x - ox, rg.y - oy, rg.r, 0, Math.PI * 2);
      ctx.stroke();
      ctx.globalAlpha = 1;
    }

    // Crisp Floating Outlined Damage Numbers
    ctx.textAlign = "center";
    for (const fl of this.floats) {
      ctx.font = `800 ${fl.size}px KanitGame, sans-serif`;
      ctx.globalAlpha = Math.min(1, fl.life * 1.4);
      ctx.lineWidth = 3;
      ctx.strokeStyle = "#06141f";
      ctx.strokeText(fl.text, fl.x - ox, fl.y - oy);
      ctx.fillStyle = fl.color;
      ctx.fillText(fl.text, fl.x - ox, fl.y - oy);
      ctx.globalAlpha = 1;
    }
  }

  _drawMinimap() {
    const mc = this.miniCtx;
    const mw = 180, mh = 64;
    mc.clearRect(0, 0, mw, mh);
    mc.fillStyle = "#051926";
    mc.fillRect(0, 0, mw, mh);
    for (const b of this.bosses) {
      mc.fillStyle = b.alive ? "#ef4444" : b.chestReady ? "#38f3ff" : "#475569";
      mc.fillRect((b.x / MAP_WIDTH) * mw - 2, (b.y / MAP_HEIGHT) * mh - 2, 4, 4);
    }
    mc.fillStyle = "#fde047";
    mc.beginPath();
    mc.arc((this.player.x / MAP_WIDTH) * mw, (this.player.y / MAP_HEIGHT) * mh, 3.5, 0, Math.PI * 2);
    mc.fill();
  }
}
