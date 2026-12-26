// Home Aquarium Lobby Renderer — Interactive 3-Fish Tank (Feed / Poke / Pet / Clean)
// + Live Winged Overhead Title Banner + 2x2 Chest Grid + Top HUD!
import { formatNum, formatDuration, MAX_CHEST_SLOTS, MAX_TANK_FISH, SLOT_LABELS } from "./economy.js?v=27";
import { createFishAnimState, updateFishAnim, drawAnimatedFish, triggerTurn3D } from "./fish_animator.js?v=25";

// Home Aquarium Tier-Based Sizing ONLY (Ocean Combat sizes stay untouched at 116 / 102 / 178!)
export function getFishSizeForTier(tier, compact = false) {
  const t = Math.max(0, Math.min(7, Number(tier) || 0));
  return compact ? Math.round(52 + t * 9) : Math.round(74 + t * 13);
}

const titleImgCache = new Map();
function getOverheadTitleImg(titleDef) {
  if (!titleDef || !titleDef.img) return null;
  const src = titleDef.img;
  if (!titleImgCache.has(src)) {
    const im = new Image();
    im.decoding = "async";
    im.src = src;
    titleImgCache.set(src, im);
  }
  return titleImgCache.get(src);
}

function chestImgForTier(tier) {
  const t = Math.min(7, Math.max(1, Number(tier) || 1));
  return `assets/ui/chests/chest_b${t}.png?v=13`;
}

// UNIFORM OVERHEAD TITLE RENDERER (All 64 titles draw at EXACT identical sprite dimensions!)
export function drawOverheadTitle(ctx, cx, cy, titleDef, timeSec = 0, scale = 1) {
  if (!titleDef || !titleDef.name) return;
  const q = titleDef.quality || "Thường";
  const im = getOverheadTitleImg(titleDef);
  const bob = Math.sin(timeSec * 3.1) * 2.0;

  ctx.save();
  ctx.translate(cx, cy + bob);
  if (scale !== 1) ctx.scale(scale, scale);

  if (im && im.complete && im.naturalWidth > 0) {
    // All 64 Xianxia t_XX.png are 360x102 with exact 256x42 sword-plaque centered at (180, 61)!
    const drawW = 228;
    const drawH = 64.6;
    const anchorY = 61 / 102;

    // Live Kiếm Hiệp Tu Tiên animated aura & floating sword-qi sparks around the overhead plaque
    if (q === "Huyền Thoại") {
      const pulse = 0.72 + Math.sin(timeSec * 3.8) * 0.28;
      const g = ctx.createRadialGradient(0, -4, 12, 0, -4, 114);
      g.addColorStop(0, `rgba(255, 228, 108, ${(0.38 * pulse).toFixed(3)})`);
      g.addColorStop(0.55, `rgba(255, 138, 42, ${(0.20 * pulse).toFixed(3)})`);
      g.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.ellipse(0, -4, 112, 38, 0, 0, Math.PI * 2);
      ctx.fill();
      // Orbiting golden celestial flame sparks
      for (let i = 0; i < 4; i++) {
        const ph = timeSec * 2.6 + i * 1.57;
        const sx = Math.cos(ph) * 86;
        const sy = -6 + Math.sin(ph * 1.5) * 16;
        const al = 0.45 + Math.abs(Math.sin(ph * 1.9)) * 0.55;
        ctx.fillStyle = i % 2 === 0 ? `rgba(255, 246, 178, ${al.toFixed(2)})` : `rgba(142, 244, 255, ${al.toFixed(2)})`;
        ctx.beginPath();
        ctx.arc(sx, sy, 2.3, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (q === "Sử Thi") {
      // Drifting amethyst-gold sword-qi motes
      for (let i = 0; i < 4; i++) {
        const ph = timeSec * 2.9 + i * 1.65;
        const sx = Math.sin(ph) * 78;
        const sy = -12 + Math.cos(ph * 1.4) * 12;
        const alpha = 0.42 + Math.abs(Math.sin(ph * 1.7)) * 0.55;
        ctx.fillStyle = i % 2 === 0 ? `rgba(255, 232, 136, ${alpha.toFixed(2)})` : `rgba(222, 136, 255, ${alpha.toFixed(2)})`;
        ctx.beginPath();
        ctx.arc(sx, sy, 2.1, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (q === "Hiếm") {
      // Gentle rising spirit-jade qi pearls
      const by = 10 - ((timeSec * 15) % 28);
      ctx.fillStyle = "rgba(155, 252, 255, 0.38)";
      ctx.strokeStyle = "rgba(218, 255, 255, 0.72)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(68 + Math.sin(timeSec * 3.2) * 5, by, 2.8, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }

    ctx.drawImage(im, -drawW * 0.5, -drawH * anchorY, drawW, drawH);
    ctx.restore();
    return;
  }

  // Minimal fallback while image loads
  const text = titleDef.name;
  ctx.font = '700 11px "KanitGame", "Segoe UI", sans-serif';
  const boxW = 148;
  const boxH = 24;
  ctx.fillStyle = q === "Huyền Thoại" ? "#925c0b" : q === "Sử Thi" ? "#4b2273" : q === "Hiếm" ? "#0d576c" : "#102838";
  ctx.strokeStyle = q === "Huyền Thoại" ? "#ffe77a" : q === "Sử Thi" ? "#dfa1ff" : q === "Hiếm" ? "#6ef0ff" : "#caa059";
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.roundRect(-boxW / 2, -boxH / 2, boxW, boxH, 12);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = "#fff8dc";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(text, 0, 0.5);
  ctx.restore();
}

export class HomeUI {
  constructor(store, onToast) {
    this.store = store;
    this.onToast = onToast;
    this.canvas = document.getElementById("home-tank-canvas");
    this.ctx = this.canvas.getContext("2d");
    this.bgImg = new Image();
    this.bgImg.src = "assets/backgrounds/bg_home.jpg";
    this.fishImgCache = new Map();
    this.bubbles = Array.from({ length: 28 }, () => ({
      x: Math.random(),
      y: Math.random(),
      r: 2.5 + Math.random() * 5.5,
      vy: 0.035 + Math.random() * 0.075,
    }));
    // Organic yellow-olive algae stains normalized (0..1) so they fit ANY tank aspect ratio!
    this.algaePatches = [
      { fx: 0.06, fy: 0.10, frx: 0.17, fry: 0.18 },
      { fx: 0.94, fy: 0.11, frx: 0.18, fry: 0.19 },
      { fx: 0.09, fy: 0.91, frx: 0.22, fry: 0.20 },
      { fx: 0.92, fy: 0.90, frx: 0.23, fry: 0.21 },
      { fx: 0.50, fy: 0.96, frx: 0.33, fry: 0.16 },
      { fx: 0.29, fy: 0.07, frx: 0.16, fry: 0.11 },
      { fx: 0.72, fy: 0.07, frx: 0.16, fry: 0.11 },
      { fx: 0.02, fy: 0.51, frx: 0.08, fry: 0.31 },
      { fx: 0.98, fy: 0.52, frx: 0.08, fry: 0.31 },
    ];
    this.dirtMotes = Array.from({ length: 34 }, () => ({
      fx: Math.random(),
      fy: Math.random(),
      r: 1.5 + Math.random() * 3.0,
      vx: (Math.random() - 0.5) * 0.022,
      vy: -0.012 + Math.random() * 0.028,
      ph: Math.random() * Math.PI * 2,
    }));

    this.viewW = 856;
    this.viewH = 514;
    // Live interactive aquarium state (up to 3 freely swimming fish!)
    this.swimmers = [];
    this.pellets = [];
    this.fxParticles = []; // hearts, sparkles, splash bubbles, floating text
    this.ripples = [];     // expanding poke water rings
    this.cleanWave = 0;    // 0..1 sweeping sparkle wave
    this.inspectedFishId = null; // null => follow selected_fish
    this.showFishStatsPill = true;
    this.chestAnimating = false;
    this.chestRevealTimer = null;
    this.t = 0;
    this.active = true;

    this._syncCanvasSize();
    this._bindTankControls();
    this._bindChestOverlays();
    this._syncSwimmers();
  }

  getSwimmerDrawSize(sw) {
    const fdef = sw ? this.store.playerById.get(sw.id) : this.store.getSelectedFish();
    return getFishSizeForTier(fdef ? fdef.tier : 0, this.viewW < 460);
  }

  getTankFishSize() {
    return this.getSwimmerDrawSize(null);
  }

  getTankBounds() {
    const compact = this.viewW < 460;
    const minX = compact ? 74 : 152;
    const maxX = Math.max(minX + 60, this.viewW - (compact ? 78 : 148));
    const minY = compact ? 116 : 186;
    const maxY = Math.max(minY + 60, this.viewH - (compact ? 94 : 112));
    return { minX, maxX, minY, maxY, compact };
  }

  syncViewport() {
    this._syncCanvasSize();
    const { minX, maxX, minY, maxY } = this.getTankBounds();
    for (const sw of this.swimmers) {
      sw.x = Math.max(minX, Math.min(maxX, sw.x));
      sw.y = Math.max(minY, Math.min(maxY, sw.y));
      sw.tx = Math.max(minX, Math.min(maxX, sw.tx));
      sw.ty = Math.max(minY, Math.min(maxY, sw.ty));
    }
  }

  _bindTankControls() {
    const feedBtn = document.getElementById("btn-tank-feed");
    const pokeBtn = document.getElementById("btn-tank-poke");
    const petBtn = document.getElementById("btn-tank-pet");
    const cleanBtn = document.getElementById("btn-tank-clean");
    const pickerClose = document.getElementById("tank-picker-close");
    const pickerPop = document.getElementById("tank-picker-pop");

    if (feedBtn) feedBtn.onclick = () => this.triggerFeed();
    if (pokeBtn) pokeBtn.onclick = () => this.triggerPoke();
    if (petBtn) petBtn.onclick = () => this.triggerPet();
    if (cleanBtn) cleanBtn.onclick = () => this.triggerClean();
    if (pickerClose && pickerPop) {
      pickerClose.onclick = () => pickerPop.classList.add("hidden");
      pickerPop.onclick = (e) => { if (e.target === pickerPop) pickerPop.classList.add("hidden"); };
    }

    const hidePillBtn = document.getElementById("btn-hide-fish-pill");
    const showPillBtn = document.getElementById("btn-show-fish-pill");
    if (hidePillBtn) {
      hidePillBtn.onclick = () => {
        this.showFishStatsPill = false;
        this.renderFishStatsPill();
      };
    }
    if (showPillBtn) {
      showPillBtn.onclick = () => {
        this.showFishStatsPill = true;
        this.renderFishStatsPill();
      };
    }

    // Direct tap/click on ANY swimming fish inside the aquarium selects its stats pill & pokes it!
    if (this.canvas) {
      this.canvas.style.cursor = "pointer";
      this.canvas.addEventListener("pointerdown", (e) => {
        const rect = this.canvas.getBoundingClientRect();
        const x = ((e.clientX - rect.left) / Math.max(1, rect.width)) * this.viewW;
        const y = ((e.clientY - rect.top) / Math.max(1, rect.height)) * this.viewH;
        this._handleTankCanvasTap(x, y);
      });
    }
  }

  _bindChestOverlays() {
    const dlg = document.getElementById("chest-dialog-overlay");
    const cancelBtn = document.getElementById("cd-btn-cancel");
    const rev = document.getElementById("chest-reveal-overlay");
    const doneBtn = document.getElementById("cr-btn-done");

    if (cancelBtn && dlg) cancelBtn.onclick = () => dlg.classList.add("hidden");
    if (dlg) dlg.onclick = (e) => { if (e.target === dlg) dlg.classList.add("hidden"); };
    if (doneBtn && rev) {
      doneBtn.onclick = () => {
        rev.classList.add("hidden");
        const stage = document.getElementById("chest-anim-stage");
        if (stage) stage.classList.remove("phase-opening", "phase-revealed");
        this.chestAnimating = false;
      };
    }
  }

  openChestConfirm(action, slotIdx) {
    if (this.chestAnimating) return;
    const sl = this.store.state.chest_slots[slotIdx];
    if (!sl || !sl.tier) return;
    const dlg = document.getElementById("chest-dialog-overlay");
    const titleEl = document.getElementById("cd-title");
    const imgEl = document.getElementById("cd-chest-img");
    const msgEl = document.getElementById("cd-msg");
    const subEl = document.getElementById("cd-sub");
    const okBtn = document.getElementById("cd-btn-ok");
    if (!dlg || !okBtn) return;

    const tier = sl.tier;
    const tc = this.store.getTierColor(tier);
    const openSec = this.store.getChestOpenSec(tier);
    if (imgEl) imgEl.src = chestImgForTier(tier);

    if (action === "start") {
      if (titleEl) { titleEl.textContent = `BẮT ĐẦU MỞ RƯƠNG BẬC ${tier}`; titleEl.style.color = tc; }
      if (msgEl) msgEl.textContent = `Bạn có muốn mở Rương Bậc ${tier} không?`;
      if (subEl) subEl.textContent = `Thời gian chạy: ${formatDuration(openSec)} (mỗi lần chỉ mở 1 rương)`;
      okBtn.textContent = "BẮT ĐẦU MỞ";
      okBtn.className = "btn-gold full";
      okBtn.onclick = () => {
        dlg.classList.add("hidden");
        const res = this.store.startOpeningChest(slotIdx);
        this.onToast(res.msg);
      };
    } else {
      if (titleEl) { titleEl.textContent = `XÁC NHẬN MỞ RƯƠNG BẬC ${tier}`; titleEl.style.color = "#6ef0ff"; }
      if (msgEl) msgEl.textContent = `Rương Bậc ${tier} đã chạy xong thời gian! Xác nhận mở để nhận thưởng?`;
      if (subEl) subEl.textContent = "Nhận ngẫu nhiên Vàng, Đá Đúc & Trang Bị cùng bậc!";
      okBtn.textContent = "XÁC NHẬN MỞ";
      okBtn.className = "btn-cyan full";
      okBtn.onclick = () => {
        dlg.classList.add("hidden");
        this.playChestOpenSequence(slotIdx);
      };
    }
    dlg.classList.remove("hidden");
  }

  playChestOpenSequence(slotIdx, claimedRes = null) {
    if (this.chestAnimating) return;
    const res = claimedRes || this.store.claimChest(slotIdx);
    if (!res || !res.ok) {
      if (res && res.msg) this.onToast(res.msg);
      return;
    }

    const rev = document.getElementById("chest-reveal-overlay");
    const stage = document.getElementById("chest-anim-stage");
    const sprite = document.getElementById("cr-chest-sprite");
    const statusLbl = document.getElementById("cr-status-lbl");
    const lootTitle = document.getElementById("cr-loot-title");
    const lootList = document.getElementById("cr-loot-list");
    if (!rev || !stage || !lootList) {
      this.onToast(res.msg);
      return;
    }

    this.chestAnimating = true;
    const tier = res.tier || 1;
    const tc = this.store.getTierColor(tier);
    if (sprite) sprite.src = chestImgForTier(tier);
    stage.style.setProperty("--chest-glow-col", tc);
    if (statusLbl) statusLbl.textContent = `ĐANG MỞ RƯƠNG BẬC ${tier}...`;
    if (lootTitle) {
      lootTitle.textContent = `🎉 PHẦN THƯỞNG RƯƠNG BẬC ${tier}`;
      lootTitle.style.color = tc;
    }

    // Build rich staggered loot item list!
    const items = [];
    items.push(`
      <div class="cr-loot-item" style="animation-delay:0.06s;border-color:#d4a74a">
        <div class="cr-item-ic"><img src="assets/ui/cur_gold_coin.svg" alt="Vàng" /></div>
        <div class="cr-item-info">
          <div class="cr-item-name" style="color:#fde047">+${formatNum(res.goldGain)} Vàng</div>
          <div class="cr-item-sub">Tiền tệ cường hóa &amp; nâng cấp</div>
        </div>
      </div>
    `);
    items.push(`
      <div class="cr-loot-item" style="animation-delay:0.16s;border-color:${tc}">
        <div class="cr-item-ic"><img src="assets/ui/stones/stone_b${tier}.png?v=13" alt="Đá B${tier}" /></div>
        <div class="cr-item-info">
          <div class="cr-item-name" style="color:${tc}">+${formatNum(res.stoneGain)} Đá Hải Tinh Bậc ${tier}</div>
          <div class="cr-item-sub">Dùng ghép đá (10→1) hoặc đúc đồ (50→1)</div>
        </div>
      </div>
    `);
    if (res.dropped) {
      const p = res.dropped;
      const s = res.droppedSet || this.store.setById.get(p.setId);
      const ptc = this.store.getTierColor(p.tier);
      items.push(`
        <div class="cr-loot-item highlight" style="animation-delay:0.28s;border-color:${ptc}">
          <div class="cr-item-ic"><img src="${p.img}?v=11" alt="${p.name}" /></div>
          <div class="cr-item-info">
            <div class="cr-item-name" style="color:${ptc}">${p.name}</div>
            <div class="cr-item-sub">Bậc ${p.tier} • ${SLOT_LABELS[p.slot] || p.slot} • <b style="color:${s?.color || "#fde047"}">${s ? `Set ${s.setCode}: ${s.name}` : ""}</b> • PR +${formatNum(p.power)}</div>
          </div>
        </div>
      `);
    }
    lootList.innerHTML = items.join("");

    // Reset & trigger shake + glow ramp animation!
    stage.classList.remove("phase-opening", "phase-revealed");
    rev.classList.remove("hidden");
    void stage.offsetWidth; // Force CSS reflow so keyframes replay cleanly every time
    stage.classList.add("phase-opening");

    clearTimeout(this.chestRevealTimer);
    this.chestRevealTimer = setTimeout(() => {
      stage.classList.remove("phase-opening");
      stage.classList.add("phase-revealed");
      if (this.store.audio) this.store.audio.playSfx("levelup");
    }, 1350);
  }

  _handleTankCanvasTap(x, y) {
    const { minX, maxX, minY, maxY } = this.getTankBounds();
    // Find closest swimmer using each fish's real tier-scaled hit radius!
    let hit = null;
    let bestD = Infinity;
    for (const sw of this.swimmers) {
      const swSize = this.getSwimmerDrawSize(sw);
      const hitR = Math.max(46, swSize * 0.58);
      const d = Math.hypot(sw.x - x, sw.y - y);
      if (d < hitR && d < bestD) { bestD = d; hit = sw; }
    }
    this.ripples.push({ x, y, r: 8, maxR: 64, life: 1, col: "rgba(110, 240, 255, 0.85)" });
    if (hit) {
      this.inspectFish(hit.id);
      this._pokeSwimmer(hit);
    } else {
      // Gently lure fish toward tapped ripple!
      for (const sw of this.swimmers) {
        sw.tx = Math.max(minX, Math.min(maxX, x + (Math.random() - 0.5) * 80));
        sw.ty = Math.max(minY, Math.min(maxY, y + (Math.random() - 0.5) * 50));
      }
    }
  }

  inspectFish(fishId) {
    this.inspectedFishId = fishId;
    this.showFishStatsPill = true;
    this.renderFishStatsPill();
  }

  _pokeSwimmer(sw) {
    const { minX, maxX, minY, maxY } = this.getTankBounds();
    const fSize = this.getSwimmerDrawSize(sw);
    const fdef = this.store.playerById.get(sw.id);
    const res = this.store.pokeTankFish(fdef ? fdef.name : "");
    sw.pokeTimer = 0.72;
    sw.vx = (sw.x < this.viewW * 0.5 ? 1 : -1) * (205 + Math.random() * 75);
    sw.vy = (Math.random() - 0.5) * 120;
    sw.facing = sw.vx >= 0 ? 1 : -1;
    if (sw.anim) triggerTurn3D(sw.anim, sw.facing);
    sw.tx = Math.max(minX, Math.min(maxX, sw.x + sw.vx * 0.65));
    sw.ty = Math.max(minY, Math.min(maxY, sw.y + sw.vy * 0.55));
    this.ripples.push({ x: sw.x, y: sw.y, r: 10, maxR: fSize * 0.82, life: 1, col: "rgba(96, 242, 255, 0.92)" });
    this.fxParticles.push({ type: "emoji", txt: "😆", x: sw.x, y: sw.y - fSize * 0.42, vy: -36, life: 1.15 });
    for (let i = 0; i < 6; i++) {
      this.fxParticles.push({
        type: "spark",
        x: sw.x + (Math.random() - 0.5) * fSize * 0.5,
        y: sw.y + (Math.random() - 0.5) * fSize * 0.35,
        vx: (Math.random() - 0.5) * 85,
        vy: -22 - Math.random() * 58,
        r: 2.5 + Math.random() * 3.0,
        col: "#7fefff",
        life: 0.75 + Math.random() * 0.35,
      });
    }
    if (res.ok) this.onToast(res.msg);
  }

  triggerFeed() {
    const res = this.store.feedTankFish();
    if (!res.ok || res.bought) {
      this.onToast(res.msg);
      return;
    }
    this.onToast(res.msg);
    const { minX, maxX, minY } = this.getTankBounds();
    const span = Math.max(80, maxX - minX);
    const count = 6;
    for (let i = 0; i < count; i++) {
      this.pellets.push({
        x: minX + 16 + Math.random() * (span - 32),
        y: Math.max(66, minY - 36) + Math.random() * 24,
        vy: 34 + Math.random() * 24,
        vx: (Math.random() - 0.5) * 16,
        r: 4.8,
        eaten: false,
      });
    }
    this.fxParticles.push({ type: "label", txt: "+15 EXP • +30 Vàng", x: this.viewW * 0.5, y: Math.max(100, minY + 12), vy: -30, life: 1.4, col: "#fde047" });
  }

  triggerPoke() {
    if (this.swimmers.length === 0) return;
    const sw = this.swimmers[Math.floor(Math.random() * this.swimmers.length)];
    this._pokeSwimmer(sw);
  }

  triggerPet() {
    const res = this.store.petTankFish();
    this.onToast(res.msg);
    for (const sw of this.swimmers) {
      sw.happyTimer = 1.6;
      for (let i = 0; i < 3; i++) {
        this.fxParticles.push({
          type: "emoji",
          txt: i === 0 ? "❤️" : "✨",
          x: sw.x + (Math.random() - 0.5) * 76,
          y: sw.y - 34 - Math.random() * 26,
          vy: -34 - Math.random() * 18,
          life: 1.2 + Math.random() * 0.45,
        });
      }
    }
  }

  triggerClean() {
    const res = this.store.cleanTank();
    this.onToast(res.msg);
    this.cleanWave = 0.01;
    for (let i = 0; i < 24; i++) {
      this.fxParticles.push({
        type: "spark",
        x: 130 + Math.random() * 600,
        y: 140 + Math.random() * 290,
        vx: 30 + Math.random() * 55,
        vy: -40 - Math.random() * 55,
        r: 3 + Math.random() * 4.5,
        col: i % 2 === 0 ? "#a5f3fc" : "#fef08a",
        life: 1.1 + Math.random() * 0.5,
      });
    }
  }

  _syncSwimmers() {
    const ids = this.store.getTankFishIds();
    const { minX, maxX, minY, maxY } = this.getTankBounds();
    const spanX = Math.max(40, maxX - minX);
    const spanY = Math.max(40, maxY - minY);
    // Remove swimmers no longer in tank
    this.swimmers = this.swimmers.filter((sw) => ids.includes(sw.id));
    // Add missing swimmers evenly spaced inside visible aquarium
    ids.forEach((id, idx) => {
      let sw = this.swimmers.find((s) => s.id === id);
      if (!sw) {
        const startPos = [
          { x: minX + spanX * 0.52, y: minY + spanY * 0.56, facing: 1 },
          { x: minX + spanX * 0.22, y: minY + spanY * 0.28, facing: 1 },
          { x: minX + spanX * 0.80, y: minY + spanY * 0.72, facing: -1 },
        ][idx % 3];
        sw = {
          id,
          isMain: idx === 0,
          x: startPos.x,
          y: startPos.y,
          vx: startPos.facing * (42 + idx * 4),
          vy: (idx - 1) * 8,
          tx: minX + Math.random() * spanX,
          ty: minY + Math.random() * spanY,
          facing: startPos.facing,
          anim: createFishAnimState(startPos.facing),
          phase: Math.random() * Math.PI * 2,
          curvePhase: Math.random() * Math.PI * 2,
          glideTimer: 0,
          pokeTimer: 0,
          happyTimer: 0,
        };
        this.swimmers.push(sw);
      } else {
        sw.isMain = idx === 0;
      }
    });
  }

  _openTankPicker() {
    const pop = document.getElementById("tank-picker-pop");
    const grid = document.getElementById("tank-picker-grid");
    if (!pop || !grid) return;
    const inTank = this.store.getTankFishIds();
    const owned = this.store.state.owned_fish || [];
    const avail = owned.filter((id) => !inTank.includes(id));

    let html = "";
    if (avail.length > 0) {
      html += avail.map((id) => {
        const f = this.store.playerById.get(id);
        if (!f) return "";
        return `
          <button class="tp-fish-btn" data-add-tank="${f.id}">
            <img src="assets/fish/player/${f.id}.png" alt="${f.name}" />
            <div style="font-size:12px;font-weight:800;color:${this.store.getTierColor(f.tier)}">${f.name}</div>
            <div style="font-size:10.5px;color:#9fc2d4">Bậc ${f.tier} • Nhấn để thả vào bể</div>
          </button>
        `;
      }).join("");
    } else {
      // Offer quick unlock of affordable B1 fish right from the aquarium!
      const b1Choices = this.store.data.playerFish.filter((f) => f.tier === 1 && !owned.includes(f.id));
      html = `
        <div style="grid-column:1/-1;font-size:12px;color:#9ee8ff;text-align:center;margin-bottom:4px">
          Bạn đang thả hết cá sở hữu! Mở khóa thêm cá Bậc 1 (3,000 Vàng) để thả cùng bơi trong bể:
        </div>
        ${b1Choices.map((f) => `
          <button class="tp-fish-btn" data-quick-unlock-tank="${f.id}">
            <img src="assets/fish/player/${f.id}.png" alt="${f.name}" />
            <div style="font-size:12px;font-weight:800;color:${this.store.getTierColor(f.tier)}">${f.name}</div>
            <div style="font-size:10.5px;color:#fde047">Mở &amp; Thả • 3,000 Vàng</div>
          </button>
        `).join("")}
      `;
    }
    grid.innerHTML = html;
    pop.classList.remove("hidden");

    grid.querySelectorAll("[data-add-tank]").forEach((b) => {
      b.onclick = () => {
        const res = this.store.addFishToTank(b.dataset.addTank);
        this.onToast(res.msg);
        if (res.ok) pop.classList.add("hidden");
      };
    });
    grid.querySelectorAll("[data-quick-unlock-tank]").forEach((b) => {
      b.onclick = () => {
        const fid = b.dataset.quickUnlockTank;
        const f = this.store.playerById.get(fid);
        const cost = this.store.getFishUnlockCost(f);
        if (this.store.state.gold < cost) return this.onToast(`Cần ${formatNum(cost)} Vàng để mở khóa ${f.name}!`);
        this.store.state.gold -= cost;
        if (!this.store.state.owned_fish.includes(fid)) this.store.state.owned_fish.push(fid);
        const res = this.store.addFishToTank(fid);
        this.onToast(res.ok ? `Mở khóa & thả ${f.name} vào Bể Cá!` : res.msg);
        if (res.ok) pop.classList.add("hidden");
      };
    });
  }

  renderTankDock() {
    this._syncSwimmers();
    const ids = this.store.getTankFishIds();
    const titleEl = document.getElementById("tank-dock-title");
    const listEl = document.getElementById("tank-slot-list");
    const foodEl = document.getElementById("tank-food-badge");
    const happyEl = document.getElementById("hud-tank-happy");
    const happyBar = document.getElementById("hud-tank-happy-bar");
    const hungerEl = document.getElementById("hud-tank-hunger");
    const hungerBar = document.getElementById("hud-tank-hunger-bar");

    const happy = Math.round(this.store.state.tank_happiness ?? 85);
    const hunger = Math.round(this.store.state.tank_hunger ?? 70);
    if (happyEl) happyEl.textContent = `${happy}%`;
    if (happyBar) happyBar.style.width = `${happy}%`;
    if (hungerEl) hungerEl.textContent = `${hunger}%`;
    if (hungerBar) hungerBar.style.width = `${hunger}%`;
    if (foodEl) foodEl.textContent = `x${this.store.state.tank_food ?? 0}`;
    if (titleEl) titleEl.textContent = `BỂ CÁ ${ids.length}/${MAX_TANK_FISH}`;
    this.renderCleanlinessMeter();

    if (!listEl) return;
    listEl.innerHTML = "";
    for (let i = 0; i < MAX_TANK_FISH; i++) {
      const fid = ids[i];
      if (fid) {
        const f = this.store.playerById.get(fid);
        const card = document.createElement("div");
        const activeInspectId = this._resolveInspectedFishId();
        card.className = `tank-slot-card ${i === 0 ? "main" : ""} ${fid === activeInspectId && this.showFishStatsPill ? "inspected" : ""}`;
        card.title = i === 0 ? `Cá chính: ${f?.name || fid} (Nhấn để xem thông số!)` : `Cá đồng hành: ${f?.name || fid} (Nhấn để xem thông số!)`;
        card.innerHTML = `
          <img src="assets/fish/player/${fid}.png" alt="" />
          <span class="ts-tier" style="color:${this.store.getTierColor(f?.tier || 0)}">B${f?.tier || 0}</span>
          ${i > 0 ? `<button class="ts-rem-btn" type="button" title="Đưa khỏi bể">✕</button>` : ""}
        `;
        card.onclick = () => {
          this.inspectFish(fid);
          const sw = this.swimmers.find((s) => s.id === fid);
          if (sw) this._pokeSwimmer(sw);
        };
        const rem = card.querySelector(".ts-rem-btn");
        if (rem) rem.onclick = (e) => {
          e.stopPropagation();
          const res = this.store.removeFishFromTank(fid);
          this.onToast(res.msg);
        };
        listEl.appendChild(card);
      } else {
        const addBtn = document.createElement("button");
        addBtn.type = "button";
        addBtn.className = "tank-slot-add";
        addBtn.innerHTML = `<span class="plus">+</span><span>Thêm</span>`;
        addBtn.onclick = () => this._openTankPicker();
        listEl.appendChild(addBtn);
      }
    }
  }

  renderCleanlinessMeter() {
    const info = this.store.getTankDirtInfo();
    const cleanEl = document.getElementById("hud-tank-clean");
    const cleanBar = document.getElementById("hud-tank-clean-bar");
    const cleanBtn = document.getElementById("btn-tank-clean");
    const dirtyBadge = document.getElementById("tank-dirty-badge");

    if (cleanEl) {
      cleanEl.textContent = `${info.cleanliness}%`;
      cleanEl.style.color = info.status === "clean" ? "#7fefff" : info.status === "yellowing" ? "#fde047" : "#fb923c";
    }
    if (cleanBar) {
      cleanBar.style.width = `${info.cleanliness}%`;
      cleanBar.className = `aq-m-fill clean ${info.status}`;
    }
    const needClean = info.cleanliness < 70;
    if (cleanBtn) cleanBtn.classList.toggle("dirty-pulse", needClean);
    if (dirtyBadge) {
      dirtyBadge.classList.toggle("hidden", !needClean);
      dirtyBadge.textContent = info.cleanliness < 40 ? "Ố VÀNG!" : "CẦN DỌN";
    }
  }

  _getFishImg(id) {
    if (!this.fishImgCache.has(id)) {
      const im = new Image();
      im.src = `assets/fish/player/${id}.png`;
      this.fishImgCache.set(id, im);
    }
    return this.fishImgCache.get(id);
  }

  _syncCanvasSize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2.5);
    const parent = this.canvas.parentElement;
    const cw = (parent && parent.clientWidth) || this.canvas.clientWidth || 856;
    const ch = (parent && parent.clientHeight) || this.canvas.clientHeight || 514;
    const w = Math.max(240, Math.round(cw));
    const h = Math.max(200, Math.round(ch));
    this.viewW = w;
    this.viewH = h;
    const bw = Math.round(w * dpr);
    const bh = Math.round(h * dpr);
    if (this.canvas.width !== bw || this.canvas.height !== bh) {
      this.canvas.width = bw;
      this.canvas.height = bh;
      this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
  }

  _resolveInspectedFishId() {
    const inTank = this.store.getTankFishIds();
    if (this.inspectedFishId && inTank.includes(this.inspectedFishId)) return this.inspectedFishId;
    return this.store.state.selected_fish || inTank[0] || "P0-01";
  }

  renderFishStatsPill() {
    const pillEl = document.getElementById("aq-fish-pill");
    const showBtn = document.getElementById("btn-show-fish-pill");
    const roleEl = document.getElementById("hud-fish-role");
    const nameEl = document.getElementById("hud-fish-name");
    const statsEl = document.getElementById("hud-fish-stats");
    const passiveEl = document.getElementById("hud-fish-passive");

    if (pillEl) pillEl.classList.toggle("hidden", !this.showFishStatsPill);
    if (showBtn) showBtn.classList.toggle("hidden", this.showFishStatsPill);
    if (passiveEl) passiveEl.classList.toggle("hidden", !this.showFishStatsPill);

    const fid = this._resolveInspectedFishId();
    const info = this.store.getFishInspectStats(fid);
    const fish = info.fish;
    if (roleEl) {
      roleEl.textContent = info.roleLabel;
      roleEl.className = `aq-fish-role ${info.isMain ? "main" : "buddy"}`;
    }
    if (nameEl) {
      nameEl.textContent = `${fish.name} (Bậc ${fish.tier})`;
      nameEl.style.color = this.store.getTierColor(fish.tier);
    }
    if (statsEl) {
      if (info.isMain) {
        statsEl.textContent =
          `Lực chiến ${formatNum(info.power)} • HP ${formatNum(info.hp)} • ATK ${formatNum(info.atk)} • DEF ${formatNum(info.def)} • CH ${info.minStar}★ (+${info.resPct}%)`;
      } else {
        statsEl.textContent =
          `Lực chiến ${formatNum(info.power)} • HP ${formatNum(info.hp)} • ATK ${formatNum(info.atk)} • DEF ${formatNum(info.def)} • Tốc ${info.spd} • CRIT ${info.crit}%`;
      }
    }
    if (passiveEl) {
      passiveEl.textContent = `Nội tại — ${fish.passiveName}: ${fish.passiveDesc}`;
    }

    // Sync active highlight inside Tank Dock cards
    const listEl = document.getElementById("tank-slot-list");
    if (listEl) {
      const ids = this.store.getTankFishIds();
      listEl.querySelectorAll(".tank-slot-card").forEach((card, idx) => {
        card.classList.toggle("inspected", this.showFishStatsPill && ids[idx] === fid);
      });
    }
  }

  renderHud() {
    const st = this.store.state;
    const expRow = this.store.data.expTable[st.level] || { expToNext: st.level * 220 };
    const pct = Math.min(100, Math.max(4, Math.round((st.exp / Math.max(1, expRow.expToNext || 200)) * 100)));

    document.getElementById("hud-lv").textContent = `LV.${st.level}`;
    document.getElementById("hud-exp-fill").style.width = `${pct}%`;
    document.getElementById("hud-player-name").textContent = st.player_name || "Thợ Săn Biển";
    document.getElementById("hud-gold").textContent = formatNum(st.gold);
    document.getElementById("hud-gems").textContent = formatNum(st.gems);

    const avImg = document.getElementById("hud-avatar-img");
    if (avImg) {
      const targetSrc = this.store.getAvatarImg();
      if (!avImg.src.endsWith(targetSrc)) avImg.src = targetSrc;
    }
    const avWrap = document.getElementById("hud-avatar-wrap");
    if (avWrap) {
      const fr = this.store.getFrameDef(st.avatar_frame);
      avWrap.className = `avatar-ring ${fr.cssClass}`;
    }

    this.renderFishStatsPill();
    this.renderTankDock();
  }

  renderChests() {
    const grid = document.getElementById("chest-grid");
    const slots = this.store.state.chest_slots;
    const now = this.store.nowUnix();
    grid.innerHTML = "";

    for (let i = 0; i < MAX_CHEST_SLOTS; i++) {
      const sl = slots[i];
      const card = document.createElement("div");

      if (!sl || !sl.tier) {
        card.className = "chest-card empty";
        card.innerHTML = `<div class="plus">+</div><div class="empty-lbl">Slot ${i + 1}<br/>Trống</div>`;
        grid.appendChild(card);
        continue;
      }

      const tier = sl.tier;
      const isOpening = sl.status === "opening";
      const rem = isOpening ? sl.finish_unix - now : 0;
      const readyClaim = isOpening && rem <= 0;
      const isCounting = isOpening && rem > 0;
      const tierColor = this.store.getTierColor(tier);

      card.className = "chest-card clickable" + (readyClaim ? " glow-cyan" : isCounting ? " glow-gold" : "");
      card.innerHTML = `
        ${isCounting ? `<span class="chest-state-tag">ĐANG MỞ</span>` : ""}
        <span class="chest-tier-tag" style="color:${tierColor}">B${tier}</span>
        <img class="chest-img" src="${chestImgForTier(tier)}" alt="Rương Bậc ${tier}" />
      `;

      if (readyClaim) {
        const doClaim = () => this.openChestConfirm("claim", i);
        card.onclick = doClaim;
        const btn = document.createElement("button");
        btn.className = "btn-cyan full";
        btn.textContent = "MỞ";
        btn.onclick = (e) => { e.stopPropagation(); doClaim(); };
        card.appendChild(btn);
      } else if (isCounting) {
        const gemCost = this.store.getChestSkipGemCost(i);
        const row = document.createElement("div");
        row.className = "chest-timer-row";
        const clock = document.createElement("div");
        clock.className = "chest-clock-pill";
        clock.textContent = formatDuration(rem);
        const skipBtn = document.createElement("button");
        skipBtn.className = "chest-skip-btn";
        skipBtn.textContent = `» ${gemCost} KC`;
        skipBtn.title = `Mở ngay lập tức bằng ${gemCost} Kim cương`;
        skipBtn.onclick = (e) => {
          e.stopPropagation();
          const res = this.store.skipChestWithGems(i);
          if (res.ok) this.playChestOpenSequence(i, res);
          else this.onToast(res.msg);
        };
        card.onclick = () => this.onToast(`Rương B${tier} đang chạy thời gian — còn ${formatDuration(rem)}!`);
        row.appendChild(clock);
        row.appendChild(skipBtn);
        card.appendChild(row);
      } else {
        const openSec = this.store.getChestOpenSec(tier);
        const doStart = () => this.openChestConfirm("start", i);
        card.onclick = doStart;
        const btn = document.createElement("button");
        btn.className = "chest-timer-btn";
        btn.innerHTML = `<span>${formatDuration(openSec)}</span>`;
        btn.title = "Nhấn để hỏi xác nhận mở rương";
        btn.onclick = (e) => { e.stopPropagation(); doStart(); };
        card.appendChild(btn);
      }
      grid.appendChild(card);
    }
  }

  tick(dt) {
    if (!this.active) return;
    this.t += dt;
    this._syncCanvasSize();
    const ctx = this.ctx;
    const w = this.viewW;
    const h = this.viewH;
    const { minX, maxX, minY, maxY, compact } = this.getTankBounds();
    const activeInspectId = this._resolveInspectedFishId();

    if (this.bgImg.complete && this.bgImg.naturalWidth > 0) {
      // Aspect-preserving COVER crop so background never stretches on tall phones or wide screens!
      const iw = this.bgImg.naturalWidth;
      const ih = this.bgImg.naturalHeight;
      const sc = Math.max(w / iw, h / ih);
      const dw = iw * sc;
      const dh = ih * sc;
      ctx.drawImage(this.bgImg, (w - dw) * 0.5, (h - dh) * 0.5, dw, dh);
      ctx.fillStyle = "rgba(4, 24, 38, 0.12)";
      ctx.fillRect(0, 0, w, h);
    } else {
      const grad = ctx.createLinearGradient(0, 0, 0, h);
      grad.addColorStop(0, "#106785");
      grad.addColorStop(1, "#062535");
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);
    }

    // Animated volumetric underwater sunbeams
    ctx.save();
    for (let i = 0; i < 4; i++) {
      const rx = w * (0.16 + i * 0.22) + Math.sin(this.t * 0.45 + i * 1.4) * 20;
      const g = ctx.createLinearGradient(rx, 0, rx + 70, h);
      g.addColorStop(0, "rgba(215, 252, 255, 0.12)");
      g.addColorStop(1, "rgba(215, 252, 255, 0.0)");
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.moveTo(rx - 22, 0);
      ctx.lineTo(rx + 42, 0);
      ctx.lineTo(rx + 130, h);
      ctx.lineTo(rx + 18, h);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();

    // Clean sparkle wave sweep
    if (this.cleanWave > 0) {
      this.cleanWave += dt * 1.15;
      const wx = this.cleanWave * (w + 180) - 90;
      const wg = ctx.createLinearGradient(wx - 70, 0, wx + 70, 0);
      wg.addColorStop(0, "rgba(125,248,255,0)");
      wg.addColorStop(0.5, "rgba(165,252,255,0.34)");
      wg.addColorStop(1, "rgba(125,248,255,0)");
      ctx.fillStyle = wg;
      ctx.fillRect(wx - 70, 0, 140, h);
      if (this.cleanWave >= 1.2) this.cleanWave = 0;
    }

    // Rising translucent bubbles
    for (const b of this.bubbles) {
      b.y -= b.vy * dt;
      if (b.y < -0.05) { b.y = 1.05; b.x = Math.random(); }
      const bx = b.x * w + Math.sin(this.t * 2 + b.r) * 6;
      const by = b.y * h;
      ctx.beginPath();
      ctx.arc(bx, by, b.r, 0, Math.PI * 2);
      ctx.fillStyle = "rgba(205, 248, 255, 0.24)";
      ctx.fill();
      ctx.strokeStyle = "rgba(255, 255, 255, 0.48)";
      ctx.lineWidth = 1;
      ctx.stroke();
    }

    // Update & draw falling food pellets
    for (const p of this.pellets) {
      if (p.eaten) continue;
      p.y += p.vy * dt;
      p.x += Math.sin(this.t * 4 + p.y * 0.05) * 14 * dt + p.vx * dt;
      if (p.y > Math.min(h - 46, maxY + 34)) p.eaten = true;
      ctx.save();
      ctx.fillStyle = "#facc15";
      ctx.strokeStyle = "#854d0e";
      ctx.lineWidth = 1.5;
      ctx.shadowColor = "rgba(253, 224, 71, 0.7)";
      ctx.shadowBlur = 8;
      ctx.beginPath();
      ctx.ellipse(p.x, p.y, p.r * 1.15, p.r * 0.85, 0.3, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }
    this.pellets = this.pellets.filter((p) => !p.eaten);

    // Update & draw all 1–3 swimming fish in the aquarium!
    const eff = this.store.getEffectiveStats();
    const resTier = eff.resTierInfo;
    const activeTitle = this.store.state.show_title_overhead !== false
      ? this.store.getTitleDef(this.store.state.equipped_title)
      : null;

    // Sort so companions draw behind main fish
    const ordered = [...this.swimmers].sort((a, b) => (a.isMain ? 1 : 0) - (b.isMain ? 1 : 0));
    for (const sw of ordered) {
      const drawSize = this.getSwimmerDrawSize(sw); // Tier-based size in Home Aquarium ONLY!
      if (sw.pokeTimer > 0) sw.pokeTimer = Math.max(0, sw.pokeTimer - dt);
      if (sw.happyTimer > 0) sw.happyTimer = Math.max(0, sw.happyTimer - dt);
      if (sw.glideTimer > 0) sw.glideTimer = Math.max(0, sw.glideTimer - dt);

      // Seek nearest food pellet if any!
      let targetX = sw.tx;
      let targetY = sw.ty;
      let seekingPellet = null;
      let minPD = 9999;
      for (const p of this.pellets) {
        const d = Math.hypot(p.x - sw.x, p.y - sw.y);
        if (d < minPD) { minPD = d; seekingPellet = p; }
      }
      if (seekingPellet) {
        sw.glideTimer = 0;
        targetX = seekingPellet.x;
        targetY = seekingPellet.y;
        if (minPD < drawSize * 0.36) {
          seekingPellet.eaten = true;
          sw.happyTimer = 1.1;
          this.fxParticles.push({ type: "emoji", txt: "❤️", x: sw.x, y: sw.y - drawSize * 0.42, vy: -34, life: 1.0 });
        }
      } else if (Math.hypot(sw.tx - sw.x, sw.ty - sw.y) < 34) {
        // Pick opposite-side cruise waypoint for graceful full-tank swimming & natural 3D turns!
        if (sw.glideTimer <= 0 && Math.random() < 0.36) {
          sw.glideTimer = 0.9 + Math.random() * 1.4;
        }
        const midX = (minX + maxX) * 0.5;
        const goRight = sw.x < midX ? (Math.random() < 0.78) : (Math.random() < 0.22);
        const half = Math.max(24, (maxX - minX) * 0.46);
        sw.tx = goRight ? (midX + 12 + Math.random() * half) : (midX - 12 - Math.random() * half);
        sw.tx = Math.max(minX, Math.min(maxX, sw.tx));
        sw.ty = minY + Math.random() * Math.max(20, maxY - minY);
      }

      const dx = targetX - sw.x;
      const dy = targetY - sw.y;
      const dist = Math.max(1, Math.hypot(dx, dy));
      const isHovering = !seekingPellet && sw.pokeTimer <= 0 && sw.glideTimer > 0;
      const baseSpeed = sw.pokeTimer > 0 ? 220 : seekingPellet ? 170 : isHovering ? 15 : (compact ? 58 : 72);
      const steer = sw.pokeTimer > 0 ? 4.4 : seekingPellet ? 3.8 : 2.1;

      // Subtle natural S-curve undulation perpendicular to cruising path
      const curveWave = (!seekingPellet && !isHovering) ? Math.sin(this.t * 1.6 + (sw.curvePhase || 0)) * 16 : 0;
      const ux = dx / dist;
      const uy = dy / dist;
      const goalVx = ux * baseSpeed - uy * curveWave * 0.25;
      const goalVy = uy * baseSpeed + ux * curveWave * 0.55;

      sw.vx += (goalVx - sw.vx) * Math.min(1, dt * steer);
      sw.vy += (goalVy - sw.vy) * Math.min(1, dt * steer);
      sw.x = Math.max(minX, Math.min(maxX, sw.x + sw.vx * dt));
      sw.y = Math.max(minY, Math.min(maxY, sw.y + sw.vy * dt));
      if (Math.abs(sw.vx) > 7) sw.facing = sw.vx >= 0 ? 1 : -1;
      if (!sw.anim) sw.anim = createFishAnimState(sw.facing);
      updateFishAnim(sw.anim, sw.vx, sw.vy, dt, { turnDuration: 0.46, flipDeadzone: 11 });

      // Spawn delicate hydrodynamic tail-swirl bubbles whenever a fish executes a 3D turn or dart!
      if (sw.anim.turnJustTriggered || (sw.pokeTimer > 0.2 && Math.random() < dt * 10)) {
        const count = sw.anim.turnJustTriggered ? 3 : 1;
        for (let k = 0; k < count; k++) {
          this.fxParticles.push({
            type: "bubble",
            x: sw.x - sw.facing * (drawSize * 0.22 + Math.random() * 14) + (Math.random() - 0.5) * 12,
            y: sw.y + (Math.random() - 0.5) * 18,
            vx: -sw.facing * (14 + Math.random() * 20),
            vy: -24 - Math.random() * 24,
            r: 2.0 + Math.random() * 2.6,
            life: 0.65 + Math.random() * 0.45,
          });
        }
      }

      // Subtle glowing floor ripple beneath main fish (proportioned to uniform smaller size!)
      if (sw.isMain) {
        ctx.save();
        const rp = 1 + Math.sin(this.t * 2.4) * 0.06;
        ctx.strokeStyle = resTier && resTier.reqStar >= 3 ? resTier.color : "rgba(116, 240, 255, 0.55)";
        ctx.lineWidth = 1.8;
        ctx.globalAlpha = 0.6;
        ctx.beginPath();
        ctx.ellipse(sw.x, sw.y + drawSize * 0.36, drawSize * 0.34 * rp, drawSize * 0.08 * rp, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.beginPath();
        ctx.ellipse(sw.x, sw.y + drawSize * 0.36, drawSize * 0.22 * rp, drawSize * 0.05 * rp, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();

        // Resonance halo behind main fish when Full Set >= +3★
        if (eff.minStar >= 3 && resTier) {
          const haloR = drawSize * 0.68;
          const rg = ctx.createRadialGradient(sw.x, sw.y, drawSize * 0.1, sw.x, sw.y, haloR);
          rg.addColorStop(0, resTier.glow);
          rg.addColorStop(1, "rgba(0,0,0,0)");
          ctx.fillStyle = rg;
          ctx.beginPath();
          ctx.arc(sw.x, sw.y, haloR, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      drawAnimatedFish(
        ctx,
        sw.id,
        sw.anim,
        sw.x,
        sw.y + Math.sin(this.t * 2.6 + sw.phase) * 3.5,
        drawSize,
        {
          shadowColor: sw.happyTimer > 0 ? "rgba(255, 165, 205, 0.55)" : "rgba(0, 15, 30, 0.55)",
          shadowBlur: sw.happyTimer > 0 ? 18 : 12,
          shadowOffsetY: 6,
          extraAngle: sw.pokeTimer > 0 ? Math.sin(this.t * 26) * 0.16 : 0,
        }
      );

      // Subtle glowing selection halo around currently inspected fish (when stats pill is visible & >1 fish in tank)
      if (this.showFishStatsPill && this.swimmers.length > 1 && sw.id === activeInspectId) {
        ctx.save();
        const sp = 1 + Math.sin(this.t * 4.2) * 0.06;
        ctx.strokeStyle = "rgba(110, 240, 255, 0.85)";
        ctx.lineWidth = 2;
        ctx.setLineDash([6, 4]);
        ctx.beginPath();
        ctx.ellipse(sw.x, sw.y, drawSize * 0.56 * sp, drawSize * 0.42 * sp, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      // Winged Overhead Title Banner (uniform size across ALL 64 titles!) floating above the Main Fish!
      if (sw.isMain && activeTitle) {
        drawOverheadTitle(ctx, sw.x, sw.y - drawSize * 0.52 - 12, activeTitle, this.t, compact ? 0.72 : 0.90);
      }
    }

    // Expanding Poke Water Ripples
    for (const r of this.ripples) {
      r.life -= dt * 1.4;
      r.r += (r.maxR - r.r) * Math.min(1, dt * 6);
      if (r.life <= 0) continue;
      ctx.save();
      ctx.globalAlpha = Math.max(0, r.life);
      ctx.strokeStyle = r.col;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(r.x, r.y, r.r, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }
    this.ripples = this.ripples.filter((r) => r.life > 0);

    // Interactive Hearts / Sparkles / Floating Care Labels
    for (const pt of this.fxParticles) {
      pt.life -= dt;
      if (pt.life <= 0) continue;
      pt.x += (pt.vx || 0) * dt;
      pt.y += (pt.vy || 0) * dt;
      ctx.save();
      ctx.globalAlpha = Math.min(1, pt.life * 1.4);
      if (pt.type === "emoji") {
        ctx.font = '22px "Segoe UI Emoji", sans-serif';
        ctx.textAlign = "center";
        ctx.fillText(pt.txt, pt.x, pt.y);
      } else if (pt.type === "label") {
        ctx.font = '800 13px "KanitGame", sans-serif';
        ctx.textAlign = "center";
        ctx.fillStyle = pt.col || "#fde047";
        ctx.shadowColor = "#000";
        ctx.shadowBlur = 4;
        ctx.fillText(pt.txt, pt.x, pt.y);
      } else if (pt.type === "bubble") {
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, pt.r || 3, 0, Math.PI * 2);
        ctx.fillStyle = "rgba(195, 248, 255, 0.28)";
        ctx.fill();
        ctx.strokeStyle = "rgba(255, 255, 255, 0.65)";
        ctx.lineWidth = 1;
        ctx.stroke();
      } else {
        ctx.fillStyle = pt.col || "#7fefff";
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, pt.r || 3, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
    this.fxParticles = this.fxParticles.filter((pt) => pt.life > 0);

    // Real-time Aquarium Yellowing & Algae Stains Overlay when left uncleaned!
    const dirtInfo = this.store.getTankDirtInfo();
    const dirt = dirtInfo.dirt; // 0.0 (sparkling) -> 1.0 (heavily yellowed & grimy!)
    if (dirt > 0.08) {
      const k = Math.min(1, (dirt - 0.08) / 0.92);
      ctx.save();

      // 1. Murky yellow-amber water film across the glass (stronger toward bottom)
      const murky = ctx.createLinearGradient(0, 0, 0, h);
      murky.addColorStop(0, `rgba(176, 152, 28, ${(k * 0.24).toFixed(3)})`);
      murky.addColorStop(0.65, `rgba(154, 134, 22, ${(k * 0.34).toFixed(3)})`);
      murky.addColorStop(1, `rgba(118, 98, 16, ${(k * 0.46).toFixed(3)})`);
      ctx.fillStyle = murky;
      ctx.fillRect(0, 0, w, h);

      // 2. Organic yellowed algae / grime blotches clinging to the aquarium glass edges & corners
      for (const ap of this.algaePatches) {
        const sc = 0.65 + k * 0.55;
        const rx = ap.frx * w * sc;
        const ry = ap.fry * h * sc;
        ctx.save();
        ctx.translate(ap.fx * w, ap.fy * h);
        ctx.scale(1, ry / Math.max(1, rx));
        const ag = ctx.createRadialGradient(0, 0, rx * 0.1, 0, 0, rx);
        ag.addColorStop(0, `rgba(148, 128, 18, ${(k * 0.58).toFixed(3)})`);
        ag.addColorStop(0.55, `rgba(130, 118, 22, ${(k * 0.30).toFixed(3)})`);
        ag.addColorStop(1, "rgba(120, 110, 18, 0)");
        ctx.fillStyle = ag;
        ctx.beginPath();
        ctx.arc(0, 0, rx, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // 3. Drifting murky yellow sediment / algae specks inside the tank
      if (k > 0.14) {
        const count = Math.floor(this.dirtMotes.length * Math.min(1, k * 1.25));
        for (let i = 0; i < count; i++) {
          const dm = this.dirtMotes[i];
          dm.fx = (dm.fx + (dm.vx + Math.sin(this.t * 1.2 + dm.ph) * 0.008) * dt + 1) % 1;
          dm.fy = (dm.fy + dm.vy * dt + 1) % 1;
          ctx.fillStyle = i % 2 === 0
            ? `rgba(210, 186, 56, ${(0.22 + k * 0.45).toFixed(3)})`
            : `rgba(142, 134, 34, ${(0.22 + k * 0.48).toFixed(3)})`;
          ctx.beginPath();
          ctx.arc(dm.fx * w, dm.fy * h, dm.r * (0.75 + k * 0.55), 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // 4. Subtle glass warning badge when clearly yellowed (< 65% clean)
      if (dirtInfo.cleanliness < 65) {
        const bw = Math.min(w - 24, 276), bh = 24, bx = (w - bw) / 2, by = compact ? 76 : 112;
        ctx.fillStyle = "rgba(62, 42, 6, 0.86)";
        ctx.strokeStyle = dirtInfo.cleanliness < 40 ? "#fb923c" : "#facc15";
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.roundRect(bx, by, bw, bh, 13);
        ctx.fill();
        ctx.stroke();
        ctx.font = '800 11.5px "KanitGame", sans-serif';
        ctx.fillStyle = "#fef08a";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(`⚠ Bể cá đang ố vàng (${dirtInfo.cleanliness}%) — Hãy bấm DỌN BỂ!`, w / 2, by + bh / 2);
      }

      ctx.restore();
    }
  }
}
