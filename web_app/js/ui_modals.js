// All 16 Modal Screens — 1-to-1 Fidelity:
// 13 New Circular Menu Icons, Equipment Unequip & Set A/B/C/D Inspector, Full 7-Chest/7-Stone/VietQR Shop,
// Dragon-Winged Leaderboard, Profile & 10 Avatars, and Admin-Only GM Panel!
import {
  SLOT_KEYS,
  SLOT_LABELS,
  STAR_FRAME_TIERS,
  RESONANCE_TIERS,
  SHOP_CHEST_PACKS,
  SHOP_STONE_PACKS,
  SHOP_GOLD_PACKS,
  SHOP_FOOD_PACKS,
  MAX_CHEST_SLOTS,
  GUILD_AVATARS,
  GUILD_CREATE_COST,
  SAMPLE_GUILDS,
  MAX_FRIENDS,
  MAX_INVENTORY_SLOTS,
  CHAT_EMOJIS,
  CHAT_QUICK_STICKERS,
  getStarFrameInfo,
  getResonanceTierInfo,
  formatNum,
  formatDuration,
} from "./economy.js?v=23";
import {
  hasSpriteSheet,
  createFishAnimState,
  updateFishAnim,
  drawAnimatedFish,
  triggerTurn3D,
  triggerVerticalTurn3D,
} from "./fish_animator.js?v=25";

const NAV_ICON_MAP = {
  "Cửa hàng": "assets/ui/icons/nav_shop.png?v=11",
  "Rèn": "assets/ui/icons/nav_forge.png?v=11",
  "Trang bị": "assets/ui/icons/nav_equipment.png?v=11",
  "Nhiệm vụ": "assets/ui/icons/nav_quests.png?v=11",
  "Thư": "assets/ui/icons/nav_mail.png?v=11",
  "Cài đặt": "assets/ui/icons/nav_settings.png?v=11",
  "Bảng xếp hạng": "assets/ui/icons/nav_rank.png?v=11",
  "Kênh chat": "assets/ui/icons/nav_chat.png?v=11",
  "Bạn bè": "assets/ui/icons/nav_friends.png?v=11",
  "Bang Hội": "assets/ui/icons/nav_guild.png?v=11",
  "Danh Hiệu": "assets/ui/icons/nav_titles.png?v=11",
  "Bộ Sưu Tập": "assets/ui/icons/nav_collection.png?v=11",
  "Sự kiện": "assets/ui/icons/nav_events.png?v=11",
  "Cá": "assets/ui/icons/nav_fish.png?v=11",
  "Hồ sơ": "",
  "Đổi Avatar": "",
  "GM Panel": "",
};

const SVG_TRASH = `<svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor"><path d="M6 19a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2V7H6v12ZM19 4h-3.5l-1-1h-5l-1 1H5v2h14V4Z"/></svg>`;
const SVG_SEARCH = `<svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor"><path d="M15.5 14h-.79l-.28-.27A6.47 6.47 0 0 0 16 9.5 6.5 6.5 0 1 0 9.5 16c1.61 0 3.09-.59 4.23-1.57l.27.28v.79l5 4.99L20.49 19l-4.99-5Zm-6 0C7.01 14 5 11.99 5 9.5S7.01 5 9.5 5 14 7.01 14 9.5 11.99 14 9.5 14Z"/></svg>`;

function pieceImg(piece) {
  if (!piece || !piece.img) return "";
  return `${piece.img}?v=11`;
}

const SVG_LOCK = `<svg viewBox="0 0 24 24" width="14" height="14" fill="currentColor"><path d="M17 10h-1V7a4 4 0 0 0-8 0v3H7a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-8a2 2 0 0 0-2-2Zm-7-3a2 2 0 1 1 4 0v3h-4V7Z"/></svg>`;
const SVG_PEN = `<svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor"><path d="M3 17.25V21h3.75L17.81 9.94l-3.75-3.75L3 17.25Zm18.71-11.04a1 1 0 0 0 0-1.41l-2.5-2.5a1 1 0 0 0-1.41 0l-1.83 1.83 3.75 3.75 1.99-1.67Z"/></svg>`;

const STONE_MERGE_BORDER = {
  1: "#42ba7c", 2: "#3b82d6", 3: "#2bc2b3", 4: "#9456e8", 5: "#d99e34", 6: "#df485e", 7: "#f5d061",
};

const TITLE_NAME_COLORS = ["#fde047", "#fb923c", "#4ade80", "#fde047", "#fde047", "#e2f6ff"];

function stoneImg(tier) {
  const t = Math.min(7, Math.max(1, Number(tier) || 1));
  return `assets/ui/stones/stone_b${t}.png?v=13`;
}

function chestImg(tier) {
  const t = Math.min(7, Math.max(1, Number(tier) || 1));
  return `assets/ui/chests/chest_b${t}.png?v=13`;
}

function esc(s) {
  return String(s ?? "").replace(/[&<>"']/g, (m) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[m]));
}

function fmtTime(unixSec) {
  if (!unixSec) return "—";
  const d = new Date(unixSec * 1000);
  return `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")} ${String(d.getDate()).padStart(2, "0")}/${String(d.getMonth() + 1).padStart(2, "0")}`;
}

export class ModalsController {
  constructor(store, firebase, onToast) {
    this.store = store;
    this.firebase = firebase;
    this.onToast = onToast;
    this.backdrop = document.getElementById("modal-backdrop");
    this.winEl = document.getElementById("modal-window");
    this.backBtn = document.getElementById("modal-back");
    this.iconEl = document.getElementById("modal-icon");
    this.titleEl = document.getElementById("modal-title");
    this.bodyEl = document.getElementById("modal-body");

    this.current = null;
    this.selectedSlot = "weapon";
    this.inspectedInvIdx = -1; // -1 means inspecting selectedSlot; >=0 means inspecting inventory_gear[idx]
    this.eqFilterSlot = "all";
    this.eqSortMode = "pr_desc";
    this.forgeTab = 0;
    this.forgeEnhanceSlot = "weapon";
    this.forgeMergeTier = 1;
    this.forgeMergeBatch = 1; // how many output stones (each needs 10 input stones)
    this.craftTier = 1;
    this.craftSetIdx = 0;
    this.craftSelectedPieceId = "";
    this.shopTab = 0; // 0 = 7 Rương + Vàng, 1 = 7 Đá + Vàng
    this.shopBuyModal = null; // { kind: "chest"|"stone"|"gold", idx, qty }
    this.fishFilterTier = -1;
    this.fishSortMode = "default"; // default | owned_first | tier_desc | power_desc
    this.fishSelectedId = "P0-01";
    this.fishPreviewMode = "auto"; // auto | left | right | up | down | turn
    this.fishPreviewAnim = createFishAnimState(1);
    this.fishPreviewRaf = 0;
    this.lbTab = "score"; // score | power | level
    this.questTab = 0;
    this.chatChannel = "Thế Giới";
    this.chatEmojiOpen = false;
    this.dmFriendId = "";
    this.dmSearch = "";
    this.friendsTab = 0; // 0 = Danh sách, 1 = Lời mời, 2 = Tìm bạn, 3 = Gần đây
    this.friendsSearch = "";
    this.inspectingFriend = null;
    this.guildTab = 1; // 0 = Gia nhập bang, 1 = Tạo bang hội
    this.guildDraftName = "HẢI TẶC ĐẠI DƯƠNG";
    this.guildDraftSlogan = "Săn Boss Bang hằng tuần, đoàn kết chinh phục đại dương! Nhận Buff +5% Vàng & EXP!";
    this.guildDraftAvatar = "guild_01";
    this.guildDraftMode = "Tự Do";
    this.guildDraftLevel = 1;
    this.guildEditAvatarMode = false;
    this.titleCat = "all"; // all, combat, explore, collect, special
    this.titleSort = "quality";
    this.previewTitleName = "";
    this.eqResPreviewTier = -1; // -1 = live actual resonance tier; 0..5 = preview mode!
    this.profileRenaming = false;
    this.avatarTab = 0;
    this.previewAvatarId = "av_01";
    this.previewFrameId = "fr_default";
    this.gmTab = 0; // 0 = Quà Server, 1 = Tài Khoản, 2 = Quản Lý Chat

    document.getElementById("modal-close").onclick = () => this.close();
    if (this.backBtn) {
      this.backBtn.onclick = () => {
        if (this.current === "Đổi Avatar") this.open("Hồ sơ");
      };
    }
    this.backdrop.addEventListener("click", (e) => {
      if (e.target === this.backdrop) this.close();
    });
  }

  _syncActiveNav(featureName) {
    document.querySelectorAll(".nav-tile[data-modal]").forEach((btn) => {
      btn.classList.toggle("active", Boolean(featureName && btn.dataset.modal === featureName));
    });
  }

  open(featureName) {
    if (featureName === "GM Panel" && (!this.firebase || !this.firebase.isAdmin())) {
      this.onToast("Chỉ tài khoản Admin mới được mở GM Panel!");
      return;
    }
    this.current = featureName;
    const titleMap = {
      "Hồ sơ": "HỒ SƠ NHÂN VẬT",
      "Đổi Avatar": "ĐỔI AVATAR",
      "GM Panel": "GM PANEL — QUẢN TRỊ SERVER",
    };
    this.titleEl.textContent = titleMap[featureName] || featureName.toUpperCase();
    const iconSrc = NAV_ICON_MAP[featureName];
    if (iconSrc) {
      this.iconEl.src = iconSrc;
      this.iconEl.style.display = "";
    } else {
      this.iconEl.style.display = "none";
    }
    if (featureName === "Cá") this.fishSelectedId = this.store.state.selected_fish;
    if (featureName === "Bảng xếp hạng" && this.firebase && this.firebase.loggedIn) {
      this.firebase.fetchLeaderboard().then(() => {
        if (this.current === "Bảng xếp hạng") this.render();
      }).catch(() => {});
    }
    if (featureName === "Hồ sơ") this.profileRenaming = false;
    if (featureName === "Trang bị") {
      this.inspectedInvIdx = -1;
      this.eqResPreviewTier = -1;
    }
    if (featureName === "Danh Hiệu") {
      this.previewTitleName = this.store.state.equipped_title || "Thợ Săn Tân Thủ";
    }
    if (featureName === "Bang Hội") {
      this.guildEditAvatarMode = false;
    }
    if (featureName === "Kênh chat") {
      this.chatEmojiOpen = false;
      this.inspectingFriend = null;
      const fl = this.store.state.friends || [];
      if (fl.length > 0 && !fl.some((f) => f.id === this.dmFriendId)) this.dmFriendId = fl[0].id;
    }
    if (featureName === "Bạn bè") this.inspectingFriend = null;
    if (featureName === "Đổi Avatar") {
      this.previewAvatarId = this.store.state.avatar_id || "av_01";
      this.previewFrameId = this.store.state.avatar_frame || "fr_default";
    }
    this._syncActiveNav(featureName);
    this.backdrop.classList.remove("hidden");
    this.bodyEl.scrollTop = 0;
    this.render();
  }

  _stopFishPreview() {
    if (this.fishPreviewRaf) {
      cancelAnimationFrame(this.fishPreviewRaf);
      this.fishPreviewRaf = 0;
    }
  }

  close() {
    this._stopFishPreview();
    this.current = null;
    this.profileRenaming = false;
    this.shopBuyModal = null;
    if (this.backBtn) this.backBtn.classList.add("hidden");
    this._syncActiveNav(null);
    this.backdrop.classList.add("hidden");
  }

  render() {
    this._stopFishPreview();
    if (!this.current) return;
    if (this.shopTab > 2) this.shopTab = 0;
    if (this.gmTab > 2) this.gmTab = 0;
    const useWinged =
      this.current === "Cửa hàng" ||
      this.current === "Rèn" ||
      this.current === "Bạn bè" ||
      this.current === "Hồ sơ" ||
      this.current === "Đổi Avatar" ||
      this.current === "GM Panel";
    if (this.winEl) this.winEl.classList.toggle("header-winged", useWinged);
    if (this.backBtn) {
      if (this.current === "Đổi Avatar") {
        this.backBtn.textContent = "‹ HỒ SƠ";
        this.backBtn.classList.remove("hidden");
      } else {
        this.backBtn.classList.add("hidden");
      }
    }
    if (this.current === "Cửa hàng") this.titleEl.textContent = "CỬA HÀNG";

    this.bodyEl.innerHTML = "";
    switch (this.current) {
      case "Trang bị": this._renderEquipment(); break;
      case "Rèn": this._renderForge(); break;
      case "Cá": this._renderFish(); break;
      case "Cửa hàng": this._renderShop(); break;
      case "Nhiệm vụ": this._renderQuests(); break;
      case "Thư": this._renderMail(); break;
      case "Bảng xếp hạng": this._renderLeaderboard(); break;
      case "Kênh chat": this._renderChat(); break;
      case "Bạn bè": this._renderFriends(); break;
      case "Bang Hội": this._renderGuild(); break;
      case "Danh Hiệu": this._renderTitles(); break;
      case "Bộ Sưu Tập": this._renderCollection(); break;
      case "Sự kiện": this._renderEvents(); break;
      case "Cài đặt": this._renderSettings(); break;
      case "Hồ sơ": this._renderProfile(); break;
      case "Đổi Avatar": this._renderAvatarPicker(); break;
      case "GM Panel": this._renderGmPanel(); break;
    }
  }

  _starBarHtml(curStar) {
    let stars = "";
    for (let s = 1; s <= 15; s++) {
      stars += `<img src="assets/ui/${s <= curStar ? "star_lit" : "star_dim"}.svg" class="${s === 15 ? "star-15" : ""}" alt="" />`;
    }
    let milestones = "";
    for (let s = 1; s <= 15; s++) {
      if (s === 3 || s === 6 || s === 9 || s === 12 || s === 15) {
        milestones += `<div class="shield-cell">+${s}</div>`;
      } else {
        milestones += `<div class="shield-cell"></div>`;
      }
    }
    return `
      <div class="star-bar-wrap">
        <div class="star-icons-row">${stars}</div>
        <div class="star-track"><div class="star-track-fill" style="width:${(curStar / 15) * 100}%"></div></div>
        <div class="shield-row">${milestones}</div>
      </div>
    `;
  }

  // =========================================================================
  // 1. TRANG BỊ — 1-to-1 Image 4:
  //    Left: 6 Slots + Live Fish (UNCHANGED) | Right: Sortable & Filterable Inventory Bag!
  //    Bottom: Live Set A/B/C/D Inspector + Unequip Strip!
  // =========================================================================
  _renderEquipment() {
    const eff = this.store.getEffectiveStats();
    const fish = this.store.getSelectedFish();
    const eq = this.store.state.equipped_gear;
    const stars = this.store.state.slot_stars;
    const inv = this.store.state.inventory_gear;

    if (this.inspectedInvIdx >= inv.length) this.inspectedInvIdx = -1;
    const inspectingInv = this.inspectedInvIdx >= 0;
    const inspPid = inspectingInv ? inv[this.inspectedInvIdx] : eq[this.selectedSlot];
    const inspPiece = inspPid ? this.store.pieceById.get(inspPid) : null;
    const inspSet = inspPiece ? this.store.setById.get(inspPiece.setId) : null;
    const inspSlotStar = inspPiece ? Number(stars[inspPiece.slot] || 0) : Number(stars[this.selectedSlot] || 0);
    const inspFrame = getStarFrameInfo(inspectingInv ? 0 : inspSlotStar);

    const renderSlotBtn = (ck) => {
      const pid = eq[ck];
      const piece = pid ? this.store.pieceById.get(pid) : null;
      const st = Number(stars[ck] || 0);
      const fr = getStarFrameInfo(st);
      const isSelected = !inspectingInv && this.selectedSlot === ck;
      return `
        <button class="eq-slot star-tier-${fr.tier} ${piece ? "" : "empty-slot"} ${isSelected ? "selected" : ""}" data-slot="${ck}" title="${piece ? `${esc(piece.name)} • ${fr.badge}` : `${SLOT_LABELS[ck]} (Trống) • ${fr.badge}`}">
          <img class="slot-frame-bg" src="${fr.img}" alt="" />
          <span class="eq-slot-lbl">${SLOT_LABELS[ck].toUpperCase()}</span>
          ${piece ? `<img class="eq-slot-img" src="${pieceImg(piece)}" alt="${esc(piece.name)}" />` : ""}
          <span class="eq-slot-star">+${st}</span>
        </button>
      `;
    };

    const realRes = eff.resTierInfo || getResonanceTierInfo(eff.minStar);
    const showRes = this.eqResPreviewTier >= 0 ? (RESONANCE_TIERS[this.eqResPreviewTier] || realRes) : realRes;
    const isPreviewingRes = this.eqResPreviewTier >= 0 && this.eqResPreviewTier !== realRes.tier;
    const fishRarityLbl = fish.tier === 0 ? "Cá Thường" : fish.tier <= 2 ? "Cá Hiếm" : fish.tier <= 4 ? "Cá Sử Thi" : fish.tier <= 6 ? "Cá Thần Thoại" : "Cá Tối Cao";

    const pdHtml = `
      <div class="equip-paperdoll-v2">
        <div class="equip-col">${["weapon", "armor", "head"].map(renderSlotBtn).join("")}</div>
        <div class="eq-center-showcase ${showRes.cls}">
          <div class="res-rays"></div>
          <div class="res-sparkles"></div>
          <div class="res-top-row">
            <span class="res-tier-ribbon">BẬC ${fish.tier}<small>${fishRarityLbl}</small></span>
            <button type="button" class="res-crest-badge" id="eq-cycle-res" title="Nhấn để xem thử hiệu ứng Full Set +0 / +3 / +6 / +9 / +12 / +15">
              <span class="res-stars-mini">${showRes.reqStar >= 15 ? "👑" : showRes.reqStar >= 3 ? "★★★" : "☆☆☆"}</span>
              <b>${showRes.badge}</b>
            </button>
          </div>
          <div class="res-center-plaque">◈ ${showRes.banner} ◈</div>
          <div class="res-fish-stage">
            <div class="res-halo-ring"></div>
            <img class="eq-center-fish-img" src="assets/fish/player/${fish.id}.png" alt="${esc(fish.name)}" />
            <div class="res-water-ripple"></div>
          </div>
          <div class="eq-center-fish-tag" style="color:${this.store.getTierColor(fish.tier)}">${esc(fish.name)} • B${fish.tier}</div>
          <div class="res-status-box">
            <div class="res-st-line1" style="color:${showRes.color}">
              ${showRes.reqStar > 0 ? "★★★" : "☆☆☆"} ${showRes.badge} ${isPreviewingRes ? "(Xem thử)" : (showRes.reqStar > 0 ? "Kích Hoạt" : "(Cơ bản)")}
            </div>
            <div class="res-st-line2">Thuộc tính: <b style="color:#6ef0ff">${showRes.statText}</b> • Viền: <b style="color:${showRes.color}">${showRes.frameLabel}</b></div>
          </div>
        </div>
        <div class="equip-col">${["eye", "tail", "relic"].map(renderSlotBtn).join("")}</div>
      </div>
    `;

    const selSlotPiece = eq[this.selectedSlot] ? this.store.pieceById.get(eq[this.selectedSlot]) : null;
    const selSlotLine = selSlotPiece
      ? `Ô [${SLOT_LABELS[this.selectedSlot]}]: ${esc(selSlotPiece.name)} (B${selSlotPiece.tier} • PR ${formatNum(selSlotPiece.power)})`
      : `Ô [${SLOT_LABELS[this.selectedSlot]}]: Trống (+${Number(stars[this.selectedSlot] || 0)}★)`;

    // Right Bag Panel (1-to-1 Image 4: Filter tabs + Sort Dropdown + 2-col Grid + Empty dashed slots!)
    const filterTabs = [
      { key: "all", lbl: "TẤT CẢ" },
      { key: "weapon", lbl: "VŨ KHÍ" },
      { key: "armor", lbl: "GIÁP" },
      { key: "head", lbl: "MÃO" },
      { key: "eye", lbl: "NGỌC" },
      { key: "tail", lbl: "VÂY" },
      { key: "relic", lbl: "ẤN" },
    ];
    const sortedEntries = this.store.getSortedInventoryEntries(this.eqFilterSlot, this.eqSortMode);
    const minSlotsToShow = Math.max(8, Math.ceil(sortedEntries.length / 2) * 2);
    const emptySlotCount = Math.max(0, minSlotsToShow - sortedEntries.length);

    const bagCardsHtml = sortedEntries.map(({ invIdx, piece: p, set: s }) => {
      const tc = this.store.getTierColor(p.tier);
      const isInsp = inspectingInv && this.inspectedInvIdx === invIdx;
      return `
        <div class="bag-item-card ${isInsp ? "selected" : ""}" data-inspect-inv="${invIdx}" style="border-color:${isInsp ? "#5ef0ff" : tc}">
          <img class="bag-thumb" src="${pieceImg(p)}" alt="${esc(p.name)}" />
          <div class="bag-info">
            <div class="bag-name" style="color:${tc}">${esc(p.name)}</div>
            <div class="bag-sub">Bậc ${p.tier} • ${SLOT_LABELS[p.slot]} • <b style="color:${s?.color || "#fde047"}">Set ${s?.setCode || "?"}</b> • PR ${formatNum(p.power)}</div>
          </div>
          <button class="btn-green-gold bag-equip-btn" data-equip-idx="${invIdx}">MẶC</button>
        </div>
      `;
    }).join("") + Array.from({ length: emptySlotCount }).map(() => `
      <div class="bag-empty-slot"><span>+</span><span>[ Trống ]</span></div>
    `).join("");

    // Detailed Equipment & Set A/B/C/D Inspector Strip (keeps Unequip & Full Set Breakdown!)
    let inspectorHtml = "";
    if (inspPiece && inspSet) {
      const setCount = this.store.getSetEquippedCount(inspSet.id);
      const starMult = !inspectingInv && inspSlotStar > 0 ? 1 + (this.store.getStarRow(inspSlotStar)?.slotStatBonusPct || 0) / 100 : 1;
      const chips = [];
      if (inspPiece.hp) chips.push(`<span class="eq-stat-chip">HP: <b>+${formatNum(Math.round(inspPiece.hp * starMult))}</b></span>`);
      if (inspPiece.atk) chips.push(`<span class="eq-stat-chip">ATK: <b>+${formatNum(Math.round(inspPiece.atk * starMult))}</b></span>`);
      if (inspPiece.def) chips.push(`<span class="eq-stat-chip">DEF: <b>+${formatNum(Math.round(inspPiece.def * starMult))}</b></span>`);
      if (inspPiece.spd) chips.push(`<span class="eq-stat-chip">Tốc độ: <b>+${inspPiece.spd}</b></span>`);
      if (inspPiece.crit) chips.push(`<span class="eq-stat-chip">CRIT: <b>+${inspPiece.crit}%</b></span>`);
      if (inspPiece.dodge) chips.push(`<span class="eq-stat-chip">Né: <b>+${inspPiece.dodge}%</b></span>`);
      if (inspPiece.luck) chips.push(`<span class="eq-stat-chip">May mắn: <b>+${inspPiece.luck}%</b></span>`);

      const tc = this.store.getTierColor(inspPiece.tier);
      inspectorHtml = `
        <div class="equip-inspector">
          <div class="eq-ins-left">
            <div class="eq-ins-head">
              <div class="eq-ins-icon">
                <img class="slot-frame-bg" src="${inspFrame.img}" alt="" />
                <img class="piece-img" src="${pieceImg(inspPiece)}" alt="" />
              </div>
              <div style="flex:1;min-width:0">
                <div style="font-size:15px;font-weight:800;color:${tc}">${esc(inspPiece.name)}</div>
                <div style="font-size:11.5px;color:#cde3ef">
                  Bậc ${inspPiece.tier} • Ô <b>${SLOT_LABELS[inspPiece.slot]}</b> • PR <b style="color:#fde047">${formatNum(inspPiece.power)}</b>
                  ${!inspectingInv ? ` • <span style="color:${inspFrame.color}">+${inspSlotStar}★ (${inspFrame.short})</span>` : " • [Trong Kho]"}
                </div>
              </div>
            </div>
            <div class="eq-stat-chips">${chips.join("")}</div>
            <div style="display:flex;gap:8px;margin-top:2px;align-items:center">
              ${inspectingInv
                ? `<button class="btn-green-gold" id="ins-equip-btn" style="padding:5px 15px;font-size:12px">MẶC VÀO Ô ${SLOT_LABELS[inspPiece.slot].toUpperCase()}</button>
                   <button class="btn-red-fire" id="ins-salvage-btn" style="padding:5px 13px;font-size:12px">PHÂN GIẢI (+${this.store.getSalvageYield(inspPiece.tier)} Đá B${inspPiece.tier})</button>`
                : `<button class="btn-red-fire" id="ins-unequip-btn" style="padding:5px 16px;font-size:12px">THÁO TRANG BỊ</button>
                   <span style="font-size:11px;color:#9fc2d4">Tháo đồ giữ nguyên +${inspSlotStar}★ ô này!</span>`}
            </div>
          </div>

          <div class="eq-ins-right">
            <div class="eq-set-head">
              <img src="${inspSet.crestImg}" alt="" />
              <div>
                <div style="font-size:14px;font-weight:800;color:${inspSet.color}">
                  SET ${inspSet.setCode} • ${esc(inspSet.name)}
                </div>
                <div style="font-size:11px;color:#8ee4ff">
                  Chủ đề: <b>${esc(inspSet.themeName)}</b> • Đang mặc: <b style="color:#fde047">${setCount} / 6 món</b> (PR cả bộ: ${formatNum(inspSet.totalPower)})
                </div>
              </div>
            </div>
            <div class="eq-set-bonus-line ${setCount >= 2 ? "active" : ""}">
              <b>[2/6]${setCount >= 2 ? " ✓" : ""}:</b> ${esc(inspSet.bonus2)}
            </div>
            <div class="eq-set-bonus-line ${setCount >= 4 ? "active" : ""}">
              <b>[4/6]${setCount >= 4 ? " ✓" : ""}:</b> ${esc(inspSet.bonus4)}
            </div>
            <div class="eq-set-bonus-line ${setCount >= 6 ? "active-max" : ""}">
              <b>[6/6 — ĐỦ SET]${setCount >= 6 ? " ★" : ""}:</b> ${esc(inspSet.bonus6)}
            </div>
          </div>
        </div>
      `;
    }

    this.bodyEl.innerHTML = `
      <div class="equip-top-split-v4">
        <div class="section-card equip-left-panel">
          <div class="section-divider"><span>TRANG BỊ • 6 Ô</span></div>
          ${pdHtml}
          <div class="equip-left-summary">
            <div style="font-size:12.5px;font-weight:800;color:#fde047">${selSlotLine}</div>
            <div style="font-size:11.5px;color:#8ee8ff">
              Lực chiến <b>${formatNum(eff.power)}</b> • HP ${formatNum(eff.hp)} • ATK ${formatNum(eff.atk)} • DEF ${formatNum(eff.def)} • CRIT ${eff.crit.toFixed(1)}% • Cộng hưởng ${eff.minStar} Sao (+${eff.resPct}%)
            </div>
          </div>
        </div>

        <div class="section-card equip-bag-panel">
          <div class="section-divider"><span>KHO TRANG BỊ (${inv.length} MÓN)</span></div>
          <div class="bag-cap-sub">Sức chứa: ${inv.length} / ${MAX_INVENTORY_SLOTS}</div>
          <div class="bag-toolbar">
            <div class="bag-filter-pills">
              ${filterTabs.map((ft) => `
                <button class="bag-pill ${this.eqFilterSlot === ft.key ? "active" : ""}" data-eq-filter="${ft.key}">${ft.lbl}</button>
              `).join("")}
            </div>
            <select class="bag-sort-select" id="eq-sort-select" aria-label="Sắp xếp kho trang bị">
              <option value="pr_desc" ${this.eqSortMode === "pr_desc" ? "selected" : ""}>Sắp xếp: Theo PR ▼</option>
              <option value="pr_asc" ${this.eqSortMode === "pr_asc" ? "selected" : ""}>Sắp xếp: Theo PR ▲</option>
              <option value="tier_desc" ${this.eqSortMode === "tier_desc" ? "selected" : ""}>Sắp xếp: Bậc B7→B1</option>
              <option value="set_asc" ${this.eqSortMode === "set_asc" ? "selected" : ""}>Sắp xếp: Theo Set A→D</option>
              <option value="slot_asc" ${this.eqSortMode === "slot_asc" ? "selected" : ""}>Sắp xếp: Theo Loại Ô</option>
            </select>
          </div>
          <div class="bag-grid-2">${bagCardsHtml}</div>
          <div class="bag-footer-bar">
            Tổng: <b>${inv.length}</b> món trang bị • Đang hiển thị: <b>${sortedEntries.length}</b> • Dung lượng: ${inv.length}/${MAX_INVENTORY_SLOTS}
          </div>
        </div>
      </div>
      ${inspectorHtml}
    `;

    this.bodyEl.querySelectorAll("[data-slot]").forEach((b) => {
      b.onclick = () => {
        this.selectedSlot = b.dataset.slot;
        this.inspectedInvIdx = -1;
        this.render();
      };
    });
    const resCycleBtn = this.bodyEl.querySelector("#eq-cycle-res");
    if (resCycleBtn) resCycleBtn.onclick = () => {
      const curIdx = this.eqResPreviewTier < 0 ? realRes.tier : this.eqResPreviewTier;
      const nxt = (curIdx + 1) % RESONANCE_TIERS.length;
      this.eqResPreviewTier = nxt === realRes.tier ? -1 : nxt;
      this.render();
    };
    this.bodyEl.querySelectorAll("[data-eq-filter]").forEach((b) => {
      b.onclick = () => {
        this.eqFilterSlot = b.dataset.eqFilter;
        this.render();
      };
    });
    const sortSel = this.bodyEl.querySelector("#eq-sort-select");
    if (sortSel) sortSel.onchange = () => {
      this.eqSortMode = sortSel.value;
      this.render();
    };
    this.bodyEl.querySelectorAll("[data-inspect-inv]").forEach((row) => {
      row.onclick = () => {
        this.inspectedInvIdx = Number(row.dataset.inspectInv);
        this.render();
      };
    });
    this.bodyEl.querySelectorAll("[data-equip-idx]").forEach((b) => {
      b.onclick = (e) => {
        e.stopPropagation();
        const res = this.store.equipGearIndex(Number(b.dataset.equipIdx));
        this.inspectedInvIdx = -1;
        this.onToast(res.msg);
        this.render();
      };
    });
    const uneqBtn = this.bodyEl.querySelector("#ins-unequip-btn");
    if (uneqBtn) uneqBtn.onclick = () => {
      const res = this.store.unequipGearSlot(this.selectedSlot);
      this.onToast(res.msg);
      this.render();
    };
    const insEqBtn = this.bodyEl.querySelector("#ins-equip-btn");
    if (insEqBtn) insEqBtn.onclick = () => {
      const p = inspPiece;
      const res = this.store.equipGearIndex(this.inspectedInvIdx);
      if (p) this.selectedSlot = p.slot;
      this.inspectedInvIdx = -1;
      this.onToast(res.msg);
      this.render();
    };
    const insSalBtn = this.bodyEl.querySelector("#ins-salvage-btn");
    if (insSalBtn) insSalBtn.onclick = () => {
      const res = this.store.salvageGearIndex(this.inspectedInvIdx);
      this.inspectedInvIdx = -1;
      this.onToast(res.msg);
      this.render();
    };
  }

  // =========================================================================
  // 2. RÈN — 1-to-1 Image 5 (Runic Enhance Chamber) & Image 6 (Stone Vortex + Anvil Craft!)
  // =========================================================================
  _renderForge() {
    const tabs = ["CƯỜNG HÓA 15 SAO", "GHÉP ĐÁ & ĐÚC 50→1", "PHÂN GIẢI (5–10 ĐÁ)"];
    let body = "";

    if (this.forgeTab === 0) {
      // --- TAB 1: CƯỜNG HÓA 15 SAO (1-to-1 Image 5!) ---
      const eff = this.store.getEffectiveStats();
      const sk = this.forgeEnhanceSlot || "weapon";
      const curStar = Number(this.store.state.slot_stars[sk] || 0);
      const nextStar = Math.min(15, curStar + 1);
      const curFrame = getStarFrameInfo(curStar);
      const nextFrame = getStarFrameInfo(nextStar);
      const curRow = curStar > 0 ? this.store.getStarRow(curStar) : { slotStatBonusPct: 0 };
      const nextRow = curStar < 15 ? this.store.getStarRow(curStar + 1) : null;
      const pid = this.store.state.equipped_gear[sk];
      const piece = pid ? this.store.pieceById.get(pid) : null;

      const ratePct = nextRow ? nextRow.successRatePct : 100;
      const goldCost = nextRow ? nextRow.goldPerTry : 0;
      const hasGold = this.store.state.gold >= goldCost;
      const failNextStar = Math.max(0, curStar - 1);
      const ringCirc = 2 * Math.PI * 22;
      const ringDash = (ringCirc * (100 - ratePct)) / 100;

      // 15 stars strip
      let starsHtml = "";
      for (let s = 1; s <= 15; s++) {
        const isNext = s === curStar + 1 && curStar < 15;
        starsHtml += `<img src="assets/ui/${s <= curStar ? "star_lit" : "star_dim"}.svg" class="${isNext ? "star-next-pulse" : ""} ${s === 15 ? "star-15" : ""}" alt="" />`;
      }

      // Left Sidebar 6 Slot Cards
      const sidebarRows = SLOT_KEYS.map((slotKey) => {
        const st = Number(this.store.state.slot_stars[slotKey] || 0);
        const fr = getStarFrameInfo(st);
        const spid = this.store.state.equipped_gear[slotKey];
        const sp = spid ? this.store.pieceById.get(spid) : null;
        const active = slotKey === sk;
        return `
          <button class="forge-side-row ${active ? "active" : ""}" data-enh-sel="${slotKey}" style="${active ? `border-color:${fr.color}` : ""}">
            <div class="forge-icon-box sm">
              <img class="slot-frame-bg" src="${fr.img}" alt="" />
              ${sp ? `<img class="item-art" src="${pieceImg(sp)}" alt="" />` : ""}
              <span class="mini-st">+${st}</span>
            </div>
            <div class="fside-txt">
              <div class="fside-name">${SLOT_LABELS[slotKey]} — ${st} Sao</div>
              <div class="fside-sub" style="color:${fr.color}">${sp ? esc(sp.name) : fr.badge}</div>
            </div>
            ${active ? `<span class="fside-pill">Đang rèn</span>` : ""}
          </button>
        `;
      }).join("");

      // Current vs Next stat preview (shows actual primary stat of equipped piece or % boost!)
      const curPct = curRow ? (curRow.slotStatBonusPct || 0) : 0;
      const nextPct = nextRow ? (nextRow.slotStatBonusPct || curPct) : curPct;
      let curStatTxt = `Tăng chỉ số ô: +${curPct}%`;
      let nextStatTxt = curStar < 15 ? `Tăng chỉ số ô: +${nextPct}%` : `Đạt TỐI ĐA (+${curPct}%)`;
      if (piece) {
        const basePrimary = piece.atk || piece.hp || piece.def || piece.power;
        const lblPrimary = piece.atk ? "Tấn công" : piece.hp ? "Máu (HP)" : piece.def ? "Phòng thủ" : "Lực chiến";
        const curVal = Math.round(basePrimary * (1 + curPct / 100));
        const nxtVal = Math.round(basePrimary * (1 + nextPct / 100));
        curStatTxt = `${lblPrimary}: +${formatNum(curVal)} (+${curPct}%)`;
        nextStatTxt = curStar < 15 ? `${lblPrimary}: +${formatNum(nxtVal)} (+${nextPct}%)` : `Tối đa: +${formatNum(curVal)}`;
      }

      body = `
        <div class="forge-enhance-layout">
          <div class="section-card forge-sidebar">
            <div class="section-divider"><span>CHỌN TRANG BỊ CƯỜNG HÓA</span></div>
            <div class="forge-side-list">${sidebarRows}</div>
            <div class="forge-res-box">
              <div style="font-size:12px;font-weight:800;color:#fde047">Cộng hưởng 6 ô: ${eff.minStar} Sao (+${eff.resPct}%)</div>
              <div style="font-size:10px;color:#9fc2d4;margin-bottom:4px">Đổi món/bậc giữ nguyên sao &amp; viền ô</div>
              <div class="forge-legend-2col">
                ${STAR_FRAME_TIERS.map((tf) => `
                  <span style="color:${tf.color}">● ${tf.label}: ${tf.short}</span>
                `).join("")}
              </div>
            </div>
          </div>

          <div class="forge-chamber">
            <div class="section-divider chamber-banner"><span>CƯỜNG HÓA TRANG BỊ</span></div>

            <div class="forge-chamber-grid">
              <!-- Left: Runic Arcane Portal with Floating Selected Gear -->
              <div class="forge-portal-col">
                <div class="portal-cap-pill">Ô ĐẶT TRANG BỊ</div>
                <div class="runic-portal-stage">
                  <img class="runic-ring-bg" src="assets/ui/forge/forge_runic_ring.png?v=11" alt="" />
                  ${piece
                    ? `<img class="runic-gear-float" src="${pieceImg(piece)}" alt="${esc(piece.name)}" />`
                    : `<div class="runic-empty-lbl">${SLOT_LABELS[sk].toUpperCase()}<br/><small>(Chưa mặc)</small></div>`}
                </div>
                <div class="portal-piece-name" style="color:${piece ? this.store.getTierColor(piece.tier) : "#9fc2d4"}">
                  ${piece ? esc(piece.name) : `Ô ${SLOT_LABELS[sk]} (+${curStar}★)`}
                </div>
              </div>

              <!-- Right: 15 Stars, Stat Diff, Rate Ring, Cost Box & Winged Upgrade CTA -->
              <div class="forge-info-col">
                <div class="forge-up-title">
                  ${SLOT_LABELS[sk]} — ${curStar} Sao ${curStar < 15 ? `→ ${nextStar} Sao` : "(TỐI ĐA)"}
                  <span style="color:${nextFrame.color}">[${nextFrame.badge}]</span>
                </div>

                <div class="forge-15-stars">${starsHtml}</div>

                <div class="forge-compare-card">
                  <div class="fc-side">
                    <div class="fc-hd">HIỆN TẠI: ${curStar} Sao</div>
                    <div class="fc-val">${curStatTxt}</div>
                    <div class="fc-frame" style="color:${curFrame.color}">${curFrame.badge}</div>
                  </div>
                  <div class="fc-arrow">➔</div>
                  <div class="fc-side next">
                    <div class="fc-hd" style="color:#86efac">KẾ LEVEL: ${nextStar} Sao</div>
                    <div class="fc-val" style="color:#fde047">${nextStatTxt}</div>
                    <div class="fc-frame" style="color:${nextFrame.color}">${nextFrame.badge}</div>
                  </div>
                </div>

                <div class="forge-rate-row">
                  <span style="font-size:13px;font-weight:700;color:#cde4f0">Tỉ lệ thành công:</span>
                  <div class="rate-ring-wrap">
                    <svg viewBox="0 0 54 54" width="52" height="52">
                      <circle cx="27" cy="27" r="22" fill="rgba(8,24,36,0.9)" stroke="#294c60" stroke-width="5" />
                      <circle cx="27" cy="27" r="22" fill="none" stroke="${ratePct >= 60 ? "#4ade80" : ratePct >= 30 ? "#facc15" : "#fb923c"}" stroke-width="5"
                        stroke-linecap="round" stroke-dasharray="${ringCirc.toFixed(1)}" stroke-dashoffset="${ringDash.toFixed(1)}" transform="rotate(-90 27 27)" />
                    </svg>
                    <span class="rate-ring-txt">${curStar >= 15 ? "MAX" : `${ratePct}%`}</span>
                  </div>
                  <span class="forge-warn-badge">
                    ⚠ ${curStar === 0 ? "0★ giữ nguyên khi trượt" : `Thất bại: Tụt 1 cấp về ${failNextStar}★`}
                  </span>
                </div>

                <div class="forge-cost-box">
                  <div class="fcost-tag">TIÊU TỐN</div>
                  <div class="fcost-row">
                    <div class="fcost-item">
                      <img src="assets/ui/cur_gold_coin.svg" alt="Vàng" />
                      <div>
                        <div style="font-size:14px;font-weight:800;color:#fde047">${curStar >= 15 ? "Đạt đỉnh 15★" : `${formatNum(goldCost)} Vàng`}</div>
                        <div style="font-size:11px;color:${hasGold ? "#86efac" : "#fca5a5"}">Sở hữu: ${formatNum(this.store.state.gold)} / ${formatNum(goldCost)} ${hasGold ? "✓" : ""}</div>
                      </div>
                    </div>
                    <div class="fcost-item warn">
                      <div class="fcost-warn-ic">⚠</div>
                      <div>
                        <div style="font-size:12.5px;font-weight:800;color:#fca5a5">Không bảo vệ mốc sao</div>
                        <div style="font-size:11px;color:#fecaca">${curStar === 0 ? "Giữ nguyên 0★" : `Thất bại sẽ tụt 1 cấp xuống ${failNextStar}★`}</div>
                      </div>
                    </div>
                  </div>
                </div>

                <button class="btn-gold-oct lg forge-upgrade-cta" id="forge-do-enhance" ${curStar >= 15 ? "disabled" : ""}>
                  ${curStar >= 15 ? "ĐÃ ĐẠT 15 SAO TỐI CAO" : "NÂNG CẤP"}
                </button>
              </div>
            </div>
          </div>
        </div>
      `;
    } else if (this.forgeTab === 1) {
      // --- TAB 2: GHÉP ĐÁ & ĐÚC 50→1 (1-to-1 Image 6: Visual Stone Vortex + Fiery Anvil!) ---
      const mt = Math.max(1, Math.min(6, this.forgeMergeTier || 1));
      const ownedMerge = this.store.getStones(mt);
      const maxBatches = Math.max(1, Math.floor(ownedMerge / 10));
      if (this.forgeMergeBatch < 1) this.forgeMergeBatch = 1;
      if (this.forgeMergeBatch > maxBatches) this.forgeMergeBatch = maxBatches;
      const batch = this.forgeMergeBatch;
      const needStones = batch * 10;
      const canMerge = ownedMerge >= needStones;

      const stoneChainHtml = [1, 2, 3, 4, 5, 6, 7].map((t) => {
        const cnt = this.store.getStones(t);
        const sel = t === mt;
        return `
          <button class="chain-stone-tile ${sel ? "active" : ""} ${t === 7 ? "max-tier" : ""}" data-pick-merge="${t}" style="border-color:${sel ? "#5ef0ff" : STONE_MERGE_BORDER[t]}" title="${t < 7 ? `Nhấn để nhét Đá B${t} ghép lên B${t + 1}` : "Đá Bậc 7 tối cao"}">
            <img src="${stoneImg(t)}" alt="Đá B${t}" />
            <span style="color:${this.store.getTierColor(t)}">B${t} (${cnt})</span>
          </button>
        `;
      }).join("");

      const sets = this.store.getSetsForTier(this.craftTier);
      const selSet = sets[this.craftSetIdx] || sets[0];
      const pieces = this.store.getPiecesForSet(selSet.id);
      let selPiece = pieces.find((p) => p.id === this.craftSelectedPieceId) || pieces[0];
      this.craftSelectedPieceId = selPiece ? selPiece.id : "";
      const ownedCraft = this.store.getStones(this.craftTier);
      const canCraft = ownedCraft >= 50;

      const tierPills = [1, 2, 3, 4, 5, 6, 7].map((t) => `
        <button class="craft-tier-pill ${this.craftTier === t ? "active" : ""}" data-ct="${t}">Bậc ${t} (${this.store.getStones(t)} Đá)</button>
      `).join("");

      const setTabs = sets.map((s, i) => `
        <button class="craft-set-pill ${this.craftSetIdx === i ? "active" : ""}" data-cs="${i}" style="${this.craftSetIdx === i ? `border-color:${s.color};box-shadow:0 0 12px ${s.color}55` : ""}">
          <img src="${s.crestImg}" alt="" />
          <div>
            <div style="font-size:10px;color:#b8d4e3">SET ${s.setCode}:</div>
            <div style="font-size:11.5px;font-weight:800;color:${s.color}">${esc(s.themeName)}</div>
          </div>
        </button>
      `).join("");

      const pieceGrid = pieces.map((p) => {
        const isSel = selPiece && p.id === selPiece.id;
        return `
          <button class="craft-piece-tile ${isSel ? "active" : ""}" data-pick-craft="${p.id}" style="border-color:${isSel ? "#fde047" : "#446e82"}">
            <img src="${pieceImg(p)}" alt="${esc(p.name)}" />
            <div class="cp-info">
              <div class="cp-name" style="color:${this.store.getTierColor(p.tier)}">${esc(p.name)}</div>
              <div class="cp-sub">${SLOT_LABELS[p.slot]} • PR ${formatNum(p.power)}</div>
              ${isSel ? `<div class="cp-sel-tag">ĐANG CHỌN ĐỂ ĐÚC</div>` : ""}
            </div>
          </button>
        `;
      }).join("");

      body = `
        <div class="forge-v6-wrap">
          <!-- TOP SECTION: GHÉP ĐÁ HẢI TINH (NHÉT 10 ĐÁ THẤP -> LÊN 1 ĐÁ CAO) -->
          <div class="section-card forge-v6-panel">
            <div class="section-divider"><span>GHÉP ĐÁ HẢI TINH (NHÉT 10 ĐÁ THẤP → LÊN 1 ĐÁ CAO)</span></div>
            <div class="merge-altar-grid">
              <div class="merge-chain-col">
                <div class="merge-chain-row">${stoneChainHtml}</div>
                <div style="font-size:11.5px;color:#9fc2d4;text-align:center">
                  Nhấn chọn viên đá (B1 → B6) để đưa vào <b>Ô Nhét Đá Nguyên Liệu</b> bên phải
                </div>
              </div>

              <div class="merge-machine-col">
                <div class="altar-flow-row">
                  <div class="altar-socket">
                    <div class="altar-lbl">Ô NHÉT ĐÁ NGUYÊN LIỆU</div>
                    <div class="socket-circle ${canMerge ? "ready" : ""}">
                      <img src="${stoneImg(mt)}" alt="Đá B${mt}" />
                      <span class="socket-qty">x${needStones}</span>
                    </div>
                    <div class="socket-sub"><b>Đá Bậc ${mt}</b><br/>Cần nhét ${needStones} • Có ${ownedMerge}</div>
                    <div class="batch-stepper">
                      <button class="step-mini" id="merge-dec" type="button">−10</button>
                      <button class="step-mini" id="merge-inc" type="button">+10</button>
                      <button class="step-mini max" id="merge-max" type="button">MAX</button>
                    </div>
                  </div>

                  <div class="altar-center-fx">
                    <span class="energy-arrow cyan">➔</span>
                    <img class="vortex-art" src="assets/ui/forge/stone_vortex_portal.png?v=11" alt="Vòng xoáy ghép đá" />
                    <span class="energy-arrow cyan">➔</span>
                  </div>

                  <div class="altar-socket">
                    <div class="altar-lbl">ĐÁ KẾT QUẢ</div>
                    <div class="socket-circle result">
                      <img src="${stoneImg(mt + 1)}" alt="Đá B${mt + 1}" />
                      <span class="socket-qty gold">+${batch}</span>
                    </div>
                    <div class="socket-sub"><b style="color:${this.store.getTierColor(mt + 1)}">${batch} Đá Bậc ${mt + 1}</b><br/>Hiện có: ${this.store.getStones(mt + 1)}</div>
                  </div>
                </div>

                <div class="altar-action-bar">
                  <div class="altar-act-txt">
                    <b>Nhét ${needStones} Đá B${mt} → Ghép thành ${batch} Đá B${mt + 1}</b>
                    <span>Tiêu tốn: <b style="color:${canMerge ? "#4ade80" : "#fca5a5"}">${needStones} / ${ownedMerge} Đá B${mt}</b></span>
                  </div>
                  <button class="btn-cyan-gold" id="do-merge-btn" style="min-width:136px;height:40px;font-size:14px">GHÉP ĐÁ</button>
                </div>
              </div>
            </div>
          </div>

          <!-- BOTTOM SECTION: ĐÚC TRANG BỊ CHỌN LỌC (BỎ 50 VIÊN ĐÁ -> ĐÚC 1 MÓN TRANG BỊ) -->
          <div class="section-card forge-v6-panel">
            <div class="section-divider"><span>ĐÚC TRANG BỊ CHỌN LỌC (BỎ 50 VIÊN ĐÁ → ĐÚC 1 MÓN TRANG BỊ)</span></div>
            <div class="craft-station-grid">
              <div class="craft-picker-col">
                <div class="craft-tier-row">${tierPills}</div>
                <div class="craft-set-row">${setTabs}</div>
                <div style="font-size:11px;color:#9ee8ff;line-height:1.3">
                  <b style="color:${selSet.color}">${esc(selSet.name)}</b> (PR Set: ${formatNum(selSet.totalPower)}) — [2/6] ${esc(selSet.bonus2)} • [6/6] ${esc(selSet.bonus6)}
                </div>
                <div class="craft-piece-grid">${pieceGrid}</div>
              </div>

              <div class="craft-machine-col">
                <div class="altar-flow-row">
                  <div class="altar-socket">
                    <div class="altar-lbl">Ô BỎ ĐÁ ĐÚC</div>
                    <div class="socket-circle ${canCraft ? "ready" : ""}">
                      <img src="${stoneImg(this.craftTier)}" alt="Đá B${this.craftTier}" />
                      <span class="socket-qty ${canCraft ? "ok" : "warn"}">${ownedCraft}/50</span>
                    </div>
                    <div class="socket-sub">
                      <b style="color:${canCraft ? "#4ade80" : "#fde047"}">${ownedCraft} / 50 Đá B${this.craftTier}</b><br/>
                      Cần bỏ 50 viên • Hiện có ${ownedCraft}
                    </div>
                  </div>

                  <div class="altar-center-fx">
                    <span class="energy-arrow fire">➔</span>
                    <img class="anvil-furnace-art" src="assets/ui/forge/forge_furnace_anvil.png?v=11" alt="Lò đe đúc trang bị" />
                    <span class="energy-arrow fire">➔</span>
                  </div>

                  <div class="altar-socket">
                    <div class="altar-lbl">Ô ĐÚC TRANG BỊ</div>
                    <div class="socket-square-result" style="border-color:${selPiece ? this.store.getTierColor(selPiece.tier) : "#d4a74a"}">
                      ${selPiece ? `<img src="${pieceImg(selPiece)}" alt="${esc(selPiece.name)}" />` : ""}
                    </div>
                    <div class="socket-sub">
                      <b style="color:${selPiece ? this.store.getTierColor(selPiece.tier) : "#fff"}">${selPiece ? esc(selPiece.name) : "Chọn món"}</b><br/>
                      ${selPiece ? `${SLOT_LABELS[selPiece.slot]} • PR ${formatNum(selPiece.power)}` : ""}
                    </div>
                  </div>
                </div>

                <div class="altar-action-bar">
                  <div class="altar-act-txt">
                    <b>Bỏ 50 Đá B${this.craftTier} → Đúc 1 Món: ${selPiece ? esc(selPiece.name) : ""}</b>
                    <span>Tiêu tốn: <b style="color:${canCraft ? "#4ade80" : "#fca5a5"}">50 Đá B${this.craftTier} (Sở hữu: ${ownedCraft}/50)</b></span>
                  </div>
                  <button class="btn-gold" id="do-craft-btn" style="min-width:146px;height:40px;font-size:14px">ĐÚC TRANG BỊ</button>
                </div>
              </div>
            </div>
          </div>
        </div>
      `;
    } else {
      const inv = this.store.state.inventory_gear;
      body = `
        <div class="section-card" style="flex:1">
          <div class="section-divider"><span>PHÂN GIẢI ĐỒ DƯ (B1=5 .. B7=10 ĐÁ)</span></div>
          ${inv.length === 0
            ? `<div style="font-size:13.5px;color:#9db6c4;text-align:center;padding:28px">Kho trang bị trống — mở thêm rương hoặc đúc đồ để phân giải!</div>`
            : `<div class="inv-grid">${inv.map((pid, idx) => {
                const p = this.store.pieceById.get(pid);
                if (!p) return "";
                const y = this.store.getSalvageYield(p.tier);
                return `
                  <div class="salvage-row">
                    <img class="thumb" src="${pieceImg(p)}" alt="" />
                    <div class="info">
                      <div class="name" style="color:${this.store.getTierColor(p.tier)}">${esc(p.name)}</div>
                      <div class="sub">Bậc ${p.tier} • ${SLOT_LABELS[p.slot]} → +${y} Đá B${p.tier}</div>
                    </div>
                    <button class="btn-red-fire" data-sal="${idx}">PHÂN GIẢI</button>
                  </div>
                `;
              }).join("")}</div>`}
        </div>
      `;
    }

    this.bodyEl.innerHTML = `
      <div class="tab-bar" style="margin-bottom:2px">${tabs.map((t, i) => {
        const cls = this.forgeTab === i ? "active-gold" : "";
        return `<button class="btn-tab ${cls}" data-ftab="${i}" style="min-width:176px;height:36px">${t}</button>`;
      }).join("")}</div>
      ${body}
    `;

    this.bodyEl.querySelectorAll("[data-ftab]").forEach((b) => (b.onclick = () => {
      this.forgeTab = Number(b.dataset.ftab);
      this.bodyEl.scrollTop = 0;
      this.render();
    }));
    // Tab 1 handlers
    this.bodyEl.querySelectorAll("[data-enh-sel]").forEach((b) => (b.onclick = () => {
      this.forgeEnhanceSlot = b.dataset.enhSel;
      this.render();
    }));
    const doEnh = this.bodyEl.querySelector("#forge-do-enhance");
    if (doEnh) doEnh.onclick = () => {
      const res = this.store.enhanceSlot(this.forgeEnhanceSlot || "weapon");
      this.onToast(res.msg);
      this.render();
    };
    // Tab 2 handlers
    this.bodyEl.querySelectorAll("[data-pick-merge]").forEach((b) => (b.onclick = () => {
      const t = Number(b.dataset.pickMerge);
      if (t >= 7) return this.onToast("Đá Bậc 7 đã là bậc tối cao!");
      this.forgeMergeTier = t;
      this.forgeMergeBatch = 1;
      this.render();
    }));
    const mDec = this.bodyEl.querySelector("#merge-dec");
    const mInc = this.bodyEl.querySelector("#merge-inc");
    const mMax = this.bodyEl.querySelector("#merge-max");
    if (mDec) mDec.onclick = () => { this.forgeMergeBatch = Math.max(1, this.forgeMergeBatch - 1); this.render(); };
    if (mInc) mInc.onclick = () => {
      const mx = Math.max(1, Math.floor(this.store.getStones(this.forgeMergeTier) / 10));
      this.forgeMergeBatch = Math.min(mx, this.forgeMergeBatch + 1);
      this.render();
    };
    if (mMax) mMax.onclick = () => {
      this.forgeMergeBatch = Math.max(1, Math.floor(this.store.getStones(this.forgeMergeTier) / 10));
      this.render();
    };
    const doMerge = this.bodyEl.querySelector("#do-merge-btn");
    if (doMerge) doMerge.onclick = () => {
      const res = this.store.mergeStones(this.forgeMergeTier, this.forgeMergeBatch);
      this.onToast(res.msg);
      this.render();
    };
    this.bodyEl.querySelectorAll("[data-ct]").forEach((b) => (b.onclick = () => {
      this.craftTier = Number(b.dataset.ct);
      this.craftSetIdx = 0;
      this.craftSelectedPieceId = "";
      this.render();
    }));
    this.bodyEl.querySelectorAll("[data-cs]").forEach((b) => (b.onclick = () => {
      this.craftSetIdx = Number(b.dataset.cs);
      this.craftSelectedPieceId = "";
      this.render();
    }));
    this.bodyEl.querySelectorAll("[data-pick-craft]").forEach((b) => (b.onclick = () => {
      this.craftSelectedPieceId = b.dataset.pickCraft;
      this.render();
    }));
    const doCraft = this.bodyEl.querySelector("#do-craft-btn");
    if (doCraft) doCraft.onclick = () => {
      if (!this.craftSelectedPieceId) return this.onToast("Vui lòng chọn 1 món trang bị cần đúc!");
      const res = this.store.craftPieceDeterministic(this.craftSelectedPieceId);
      this.onToast(res.msg);
      this.render();
    };
    // Tab 3 handler
    this.bodyEl.querySelectorAll("[data-sal]").forEach((b) => (b.onclick = () => {
      this.onToast(this.store.salvageGearIndex(Number(b.dataset.sal)).msg);
      this.render();
    }));
  }

  // =========================================================================
  // 3. CÁ (22 Player Fish + Live 60fps 3D Sprite Sheet Swim & Turn Showcase!)
  // =========================================================================
  _startFishPreviewLoop(fishId) {
    this._stopFishPreview();
    const canvas = this.bodyEl.querySelector("#fish-3d-canvas");
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    const dpr = Math.min(window.devicePixelRatio || 1, 2.5);
    const W = 248, H = 118;
    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = "high";

    const anim = createFishAnimState(1);
    const pBubbles = Array.from({ length: 10 }, () => ({
      x: 34 + Math.random() * (W - 68),
      y: Math.random() * H,
      r: 1.4 + Math.random() * 2.4,
      vy: 14 + Math.random() * 18,
    }));
    this.fishPreviewAnim = anim;
    let lastTs = performance.now();
    let autoT = 0;

    const loop = (ts) => {
      if (this.current !== "Cá" || !document.body.contains(canvas)) {
        this.fishPreviewRaf = 0;
        return;
      }
      const dt = Math.min(0.05, (ts - lastTs) / 1000);
      lastTs = ts;
      autoT += dt;

      const mode = this.fishPreviewMode || "auto";
      let vx = 0, vy = 0, forceRow = null, forceMirrorX = false, forceAngle = null;
      if (mode === "left") {
        anim.turning = false;
        anim.vTurning = false;
        anim.facing = -1;
        anim.pitchMode = 0;
        anim.pitchAngle = 0;
        vx = -95; vy = 0;
        forceRow = 0;
      } else if (mode === "right") {
        anim.turning = false;
        anim.vTurning = false;
        anim.facing = 1;
        anim.pitchMode = 0;
        anim.pitchAngle = 0;
        vx = 95; vy = 0;
        forceRow = 1;
      } else if (mode === "up") {
        // Pure Straight UP (-90° nose straight upward, zero sideways lean!)
        anim.turning = false;
        anim.vTurning = false;
        anim.facing = 1;
        anim.pitchMode = -2;
        anim.pitchAngle = -Math.PI * 0.5;
        vx = 0; vy = -95;
        forceRow = 1;
        forceAngle = -Math.PI * 0.5;
      } else if (mode === "down") {
        // Pure Straight DOWN (+90° nose straight downward, zero sideways lean!)
        anim.turning = false;
        anim.vTurning = false;
        anim.facing = 1;
        anim.pitchMode = 2;
        anim.pitchAngle = Math.PI * 0.5;
        vx = 0; vy = 95;
        forceRow = 1;
        forceAngle = Math.PI * 0.5;
      } else if (mode === "turn") {
        // Continuous showcase of slow 3D Horizontal Turn Left <-> Right
        anim.vTurning = false;
        if (!anim.turning) triggerTurn3D(anim);
        updateFishAnim(anim, 0, 0, dt, { turnDuration: 1.05, fps: 10 });
      } else if (mode === "vturn") {
        // Continuous showcase of slow 3D Vertical Turn Straight UP <-> Straight DOWN!
        anim.turning = false;
        if (!anim.vTurning) triggerVerticalTurn3D(anim);
        updateFishAnim(anim, 0, 0, dt, { vTurnDuration: 1.05, fps: 10 });
      } else {
        // Auto cinematic loop: Right -> 3D Turn H -> Left -> Straight Up -> 3D Turn V -> Straight Down -> 3D Turn V -> Diag Up-Right!
        const cyc = autoT % 9.2;
        if (cyc < 1.6) { vx = 95; vy = 0; }
        else if (cyc < 3.2) { vx = -95; vy = 0; }
        else if (cyc < 4.7) { vx = 0; vy = -95; }
        else if (cyc < 6.4) { vx = 0; vy = 95; }
        else if (cyc < 7.8) { vx = 0; vy = -95; }
        else { vx = 85; vy = -75; }
        updateFishAnim(anim, vx, vy, dt, { turnDuration: 0.72, vTurnDuration: 0.76, flipDeadzone: 10, fps: 10.5, inputX: vx, inputY: vy });
      }

      if (mode !== "auto" && mode !== "turn" && mode !== "vturn") {
        updateFishAnim(anim, vx, vy, dt, { turnDuration: 0.72, vTurnDuration: 0.76, flipDeadzone: 10, fps: 10.5, inputX: vx, inputY: vy });
      }

      ctx.clearRect(0, 0, W, H);
      // Underwater radial spotlight backdrop
      const bg = ctx.createRadialGradient(W * 0.5, H * 0.45, 12, W * 0.5, H * 0.5, 125);
      bg.addColorStop(0, "rgba(70, 215, 250, 0.28)");
      bg.addColorStop(0.65, "rgba(12, 54, 78, 0.55)");
      bg.addColorStop(1, "rgba(6, 24, 38, 0.85)");
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, W, H);

      // Subtle rising underwater micro-bubbles behind the 3D showcase fish
      for (const b of pBubbles) {
        b.y -= b.vy * dt;
        if (b.y < -4) { b.y = H + 4; b.x = 34 + Math.random() * (W - 68); }
        ctx.beginPath();
        ctx.arc(b.x + Math.sin(autoT * 2.4 + b.r) * 3, b.y, b.r, 0, Math.PI * 2);
        ctx.fillStyle = "rgba(195, 248, 255, 0.25)";
        ctx.fill();
      }

      // Subtle animated water rings beneath fish
      ctx.strokeStyle = "rgba(116, 240, 255, 0.35)";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.ellipse(W * 0.5, H * 0.87, 48 + Math.sin(autoT * 2.5) * 4, 8, 0, 0, Math.PI * 2);
      ctx.stroke();

      const bobY = Math.sin(autoT * 3.1) * 2.6;
      const drawOpts = {
        isMonster: fishId.startsWith("M") || fishId.startsWith("B-"),
        shadowColor: "rgba(0, 14, 28, 0.65)",
        shadowBlur: 12,
        shadowOffsetY: 6,
      };
      if (forceRow !== null && hasSpriteSheet(fishId)) {
        drawOpts.forceRow = forceRow;
        drawOpts.forceMirrorX = forceMirrorX;
        if (forceAngle !== null) drawOpts.forceAngle = forceAngle;
      }
      drawAnimatedFish(ctx, fishId, anim, W * 0.5, H * 0.52 + bobY, 108, drawOpts);

      // Live animation state tag top-center inside canvas
      const lbl = anim.vTurning
        ? (anim.vTurnTo > 0 ? "QUAY ĐẦU 3D: LÊN → XUỐNG" : "QUAY ĐẦU 3D: XUỐNG → LÊN")
        : anim.turning
          ? (anim.turnFrom < 0 ? "QUAY ĐẦU 3D: TRÁI → PHẢI" : "QUAY ĐẦU 3D: PHẢI → TRÁI")
          : mode === "up" || anim.pitchMode === -2
            ? "BƠI THẲNG LÊN (-90°)"
            : mode === "down" || anim.pitchMode === 2
              ? "BƠI THẲNG XUỐNG (+90°)"
              : anim.pitchMode === -1
                ? "BƠI CHÉO LÊN"
                : anim.pitchMode === 1
                  ? "BƠI CHÉO XUỐNG"
                  : (forceRow === 0 || anim.facing < 0)
                    ? "BƠI SANG TRÁI"
                    : "BƠI SANG PHẢI";
      ctx.font = '700 10px "KanitGame", sans-serif';
      ctx.fillStyle = (anim.turning || anim.vTurning) ? "#fde047" : "#9ee8ff";
      ctx.textAlign = "center";
      ctx.fillText(lbl, W * 0.5, 16);

      this.fishPreviewRaf = requestAnimationFrame(loop);
    };
    this.fishPreviewRaf = requestAnimationFrame(loop);
  }

  _renderFish() {
    // Filter modes: -1 = All Player Fish (22), -4 = Owned Player Fish, 0..7 = Player Tiers, -2 = Monster Fish (19), -3 = Chest Guardian Bosses (7)!
    const ownedCount = (this.store.state.owned_fish || []).length;
    const filterItems = [
      { v: -1, lbl: "Tất cả (22)" },
      { v: -4, lbl: `Đã sở hữu (${ownedCount})` },
      { v: 0, lbl: "B0" }, { v: 1, lbl: "B1" }, { v: 2, lbl: "B2" }, { v: 3, lbl: "B3" },
      { v: 4, lbl: "B4" }, { v: 5, lbl: "B5" }, { v: 6, lbl: "B6" }, { v: 7, lbl: "B7" },
      { v: -2, lbl: "Quái (19)" },
      { v: -3, lbl: "Boss Rương (7)" },
    ];

    const isMonsterTab = this.fishFilterTier === -2;
    const isBossTab = this.fishFilterTier === -3;
    const isOwnedTab = this.fishFilterTier === -4;

    let list = [];
    if (isBossTab) {
      list = this.store.data.chestBosses.map((b) => ({
        ...b,
        kind: "boss",
        thumb: `assets/fish/bosses/${b.id}.png?v=19`,
        archetype: `Boss Canh Rương • ${b.respawnLabel}`,
        passiveName: `Kỹ năng Boss (${b.depth})`,
        passiveDesc: `${b.skill} — Rơi: ${b.rewardChest}`,
        power: Math.round(b.hp * 0.45 + b.atk * 12 + b.def * 8),
        spd: 145,
        crit: 10,
        dodge: 5,
      }));
    } else if (isMonsterTab) {
      list = this.store.data.monsterFish.map((m) => ({
        ...m,
        kind: "monster",
        thumb: `assets/fish/monsters/${m.id}.png`,
        archetype: `${m.behavior} • ${m.depth}`,
        passiveName: "Đặc tính quái biển",
        passiveDesc: m.trait || "Quái vật đại dương.",
        power: Math.round(m.hp * 0.45 + m.atk * 12 + m.def * 8),
        crit: 6,
        dodge: 4,
      }));
    } else {
      const ownedSet = new Set(this.store.state.owned_fish || []);
      list = this.store.data.playerFish
        .filter((f) => isOwnedTab ? ownedSet.has(f.id) : (this.fishFilterTier === -1 || f.tier === this.fishFilterTier))
        .map((f) => ({ ...f, kind: "player", thumb: `assets/fish/player/${f.id}.png` }));
    }

    // Sort fish cleanly according to user's selected sort mode
    const ownedSetAll = new Set(this.store.state.owned_fish || []);
    const sortMode = this.fishSortMode || "default";
    if (sortMode === "owned_first") {
      list.sort((a, b) => {
        const oa = a.kind === "player" && ownedSetAll.has(a.id) ? 1 : 0;
        const ob = b.kind === "player" && ownedSetAll.has(b.id) ? 1 : 0;
        return (ob - oa) || (b.tier - a.tier) || ((b.power || 0) - (a.power || 0));
      });
    } else if (sortMode === "tier_desc") {
      list.sort((a, b) => (b.tier - a.tier) || ((b.power || 0) - (a.power || 0)));
    } else if (sortMode === "power_desc") {
      list.sort((a, b) => ((b.power || 0) - (a.power || 0)) || (b.tier - a.tier));
    }

    let feat = list.find((x) => x.id === this.fishSelectedId) || list[0];
    if (feat) this.fishSelectedId = feat.id;

    const isPlayer = feat.kind === "player";
    const ownedSel = isPlayer && this.store.state.owned_fish.includes(feat.id);
    const isUsing = isPlayer && this.store.state.selected_fish === feat.id;
    const cost = isPlayer ? this.store.getFishUnlockCost(feat) : 0;
    const is3dSheet = hasSpriteSheet(feat.id);
    const previewBtns = [
      { k: "auto", lbl: "Auto" },
      { k: "left", lbl: "◀ Trái" },
      { k: "right", lbl: "▶ Phải" },
      { k: "up", lbl: "▲ Thẳng Lên" },
      { k: "down", lbl: "▼ Thẳng Xuống" },
      { k: "turn", lbl: "🔄 Quay L↔R" },
      { k: "vturn", lbl: "🔃 Quay ↑↔↓" },
    ];

    this.bodyEl.innerHTML = `
      <div class="fish-toolbar-row">
        <div class="tab-bar" style="justify-content:flex-start;gap:5px;flex:1;flex-wrap:wrap">
          ${filterItems.map((fi) => {
            const actCls = this.fishFilterTier === fi.v ? (fi.v === -3 ? "active-cyan" : fi.v === -4 ? "active-cyan" : "active-gold") : "";
            return `<button class="btn-tab ${actCls}" data-ft="${fi.v}" style="padding:5px 9px;font-size:11px">${fi.lbl}</button>`;
          }).join("")}
        </div>
        <select class="bag-sort-select" id="fish-sort-sel" aria-label="Sắp xếp danh sách cá">
          <option value="default" ${sortMode === "default" ? "selected" : ""}>Sắp xếp: B0 → B7</option>
          <option value="owned_first" ${sortMode === "owned_first" ? "selected" : ""}>Sắp xếp: Đã sở hữu trước</option>
          <option value="tier_desc" ${sortMode === "tier_desc" ? "selected" : ""}>Sắp xếp: Bậc cao → thấp</option>
          <option value="power_desc" ${sortMode === "power_desc" ? "selected" : ""}>Sắp xếp: Lực chiến ▼</option>
        </select>
      </div>
      <div class="fish-split">
        <div class="fish-grid-box">
          ${list.map((f) => {
            const owned = f.kind === "player"
              ? this.store.state.owned_fish.includes(f.id)
              : f.kind === "boss"
                ? (this.store.state.bosses_defeated || []).includes(f.id)
                : (this.store.state.monsters_seen || []).includes(f.id);
            const tc = this.store.getTierColor(f.tier);
            const has3d = hasSpriteSheet(f.id);
            const tagTxt = f.kind === "boss"
              ? `BOSS • B${f.tier}`
              : f.kind === "monster"
                ? `QUÁI • B${f.tier}`
                : (owned ? `CÓ • B${f.tier}` : `KHÓA • B${f.tier}`);
            return `
              <button class="fish-tile ${feat.id === f.id ? "selected" : ""}" data-fid="${f.id}" style="${feat.id === f.id ? "" : `border-color:${f.kind === "boss" ? "#f59e0b" : owned ? tc : "#446a7d"}`}">
                ${f.kind === "player" && !owned ? `<span class="lock-ic">${SVG_LOCK}</span>` : ""}
                ${has3d ? `<span class="fish-3d-pill">3D</span>` : ""}
                <span class="ftag" style="color:${f.kind === "boss" ? "#fde047" : owned ? "#86efac" : "#b8d0dc"}">${tagTxt}</span>
                <img src="${f.thumb}" alt="${esc(f.name)}" style="${f.kind !== "player" || owned ? "" : "filter:brightness(0.86)"}" />
                <span class="fname">${esc(f.name)}</span>
              </button>
            `;
          }).join("")}
        </div>
        <div class="section-card fish-stage-card">
          <div class="section-divider"><span>BẬC ${feat.tier} • ${esc(feat.archetype).toUpperCase()}</span></div>
          <div class="fish-3d-stage">
            <canvas id="fish-3d-canvas" width="248" height="118"></canvas>
            <div class="fish-3d-badge ${is3dSheet ? "real" : ""}">
              ${is3dSheet ? "✨ SPRITE SHEET 3D HD (160px • 6×8 = 48 KHUNG)" : "🌊 HOẠT ẢNH 3D MÔ PHỎNG"}
            </div>
            <div class="fish-anim-controls">
              ${previewBtns.map((pb) => `<button type="button" class="fish-anim-btn ${this.fishPreviewMode === pb.k ? "active" : ""}" data-fmode="${pb.k}">${pb.lbl}</button>`).join("")}
            </div>
          </div>
          <div style="text-align:center;font-size:16.5px;font-weight:800;color:${this.store.getTierColor(feat.tier)};text-shadow:0 2px 4px #000;line-height:1.15">${esc(feat.name)}</div>
          <div class="stat-kv-grid" style="padding:6px 10px;font-size:11.5px;gap:3px 10px">
            <div>Lực chiến: <b>${formatNum(feat.power)}</b></div>
            <div>HP: <b>${formatNum(feat.hp)}</b></div>
            <div>ATK: <b>${formatNum(feat.atk)}</b></div>
            <div>DEF: <b>${formatNum(feat.def)}</b></div>
            <div>${isPlayer ? `Tốc độ: <b>${feat.spd}</b>` : `Khu vực: <b>${esc(feat.depth || "Biển")}</b>`}</div>
            <div>${isPlayer ? `CRIT / Né: <b>${feat.crit}% / ${feat.dodge}%</b>` : `Điểm: <b>${formatNum(feat.score || 0)}</b>`}</div>
          </div>
          <div style="font-size:11px;color:#cde8f5;line-height:1.32">
            <b style="color:#9ee8ff">${esc(feat.passiveName)}:</b> ${esc(feat.passiveDesc)}
          </div>
          ${isPlayer
            ? `<button class="${isUsing ? "btn-gold" : ownedSel ? "btn-cyan" : "btn-gold"} full" id="fish-act-btn" ${isUsing ? "disabled" : ""} style="height:38px;font-size:13.5px;margin-top:auto">
                ${isUsing ? "ĐANG BƠI" : ownedSel ? "CHỌN BƠI" : `MỞ KHÓA (${formatNum(cost)} VÀNG)`}
              </button>`
            : `<div class="boss-info-strip">
                ${feat.kind === "boss"
                  ? `⚔️ Săn tại <b>${esc(feat.zone)}</b> (${esc(feat.depth)}) • Hồi sinh ${esc(feat.respawnLabel)}`
                  : `🌊 Quái biển tự nhiên (${esc(feat.behavior)}) • Thưởng +${formatNum(feat.gold || 0)} Vàng`}
              </div>`}
        </div>
      </div>
    `;
    this.bodyEl.querySelectorAll("[data-ft]").forEach((b) => (b.onclick = () => { this.fishFilterTier = Number(b.dataset.ft); this.render(); }));
    const fishSortSel = this.bodyEl.querySelector("#fish-sort-sel");
    if (fishSortSel) fishSortSel.onchange = () => { this.fishSortMode = fishSortSel.value; this.render(); };
    this.bodyEl.querySelectorAll("[data-fid]").forEach((b) => (b.onclick = () => { this.fishSelectedId = b.dataset.fid; this.render(); }));
    this.bodyEl.querySelectorAll("[data-fmode]").forEach((b) => (b.onclick = () => {
      this.fishPreviewMode = b.dataset.fmode;
      this.bodyEl.querySelectorAll("[data-fmode]").forEach((x) => x.classList.toggle("active", x.dataset.fmode === this.fishPreviewMode));
      if (this.fishPreviewMode === "turn" && this.fishPreviewAnim) triggerTurn3D(this.fishPreviewAnim);
      if (this.fishPreviewMode === "vturn" && this.fishPreviewAnim) triggerVerticalTurn3D(this.fishPreviewAnim);
    }));
    const actBtn = this.bodyEl.querySelector("#fish-act-btn");
    if (actBtn) actBtn.onclick = () => {
      const res = this.store.unlockOrSelectFish(feat.id);
      this.onToast(res.msg);
      this.render();
    };
    this._startFishPreviewLoop(feat.id);
  }

  // =========================================================================
  // 4. CỬA HÀNG (Full 7 Chests + Full 7 Stones + Gold Bags + Fish Food + Quantity Selector!)
  // =========================================================================
  _getShopItemMeta(kind, idx) {
    if (kind === "chest") {
      const it = SHOP_CHEST_PACKS[idx];
      if (!it) return null;
      const empty = this.store.getEmptyChestSlotCount();
      return {
        kind, idx,
        name: it.name,
        img: chestImg(it.tier),
        color: this.store.getTierColor(it.tier),
        currency: "gems",
        currencyLbl: "KC",
        unitCost: it.cost,
        maxQty: Math.max(1, empty),
        emptySlots: empty,
        sub: `Mở: ${formatDuration(this.store.getChestOpenSec(it.tier))} • Slot trống: ${empty}/${MAX_CHEST_SLOTS}`,
        rewardText: (q) => `${q} Rương Bậc ${it.tier} (vào Slot trống tại nhà)`,
      };
    }
    if (kind === "stone") {
      const it = SHOP_STONE_PACKS[idx];
      if (!it) return null;
      return {
        kind, idx,
        name: it.name,
        img: stoneImg(it.tier),
        color: this.store.getTierColor(it.tier),
        currency: "gems",
        currencyLbl: "KC",
        unitCost: it.cost,
        maxQty: 99,
        sub: `Mỗi gói gồm ${it.qty} Đá Đúc Bậc ${it.tier} (đang có ${formatNum(this.store.getStones(it.tier))})`,
        rewardText: (q) => `+${formatNum(it.qty * q)} Đá Hải Tinh Bậc ${it.tier}`,
      };
    }
    if (kind === "food") {
      const it = SHOP_FOOD_PACKS[idx];
      if (!it) return null;
      const isGold = it.currency === "gold";
      return {
        kind, idx,
        name: it.name,
        img: it.img,
        color: isGold ? "#4ade80" : "#7fe4ff",
        currency: it.currency,
        currencyLbl: isGold ? "Vàng" : "KC",
        unitCost: it.cost,
        maxQty: 99,
        sub: `${it.desc} (hiện có x${formatNum(this.store.state.tank_food || 0)} thức ăn)`,
        rewardText: (q) => `+${formatNum(it.food * q)} Phần Thức Ăn Cá`,
      };
    }
    const it = SHOP_GOLD_PACKS[idx];
    if (!it) return null;
    return {
      kind, idx,
      name: it.name,
      img: "assets/ui/shop_gold_bag.png?v=9",
      color: "#fde047",
      currency: "gems",
      currencyLbl: "KC",
      unitCost: it.cost,
      maxQty: 99,
      sub: `${it.desc} (đang có ${formatNum(this.store.state.gold)} Vàng)`,
      rewardText: (q) => `+${formatNum(it.gold * q)} Vàng`,
    };
  }

  _shopQtyModalHtml() {
    if (!this.shopBuyModal) return "";
    const meta = this._getShopItemMeta(this.shopBuyModal.kind, this.shopBuyModal.idx);
    if (!meta) return "";
    const qty = Math.max(1, Math.min(meta.maxQty, Math.floor(Number(this.shopBuyModal.qty) || 1)));
    this.shopBuyModal.qty = qty;
    const totalCost = meta.unitCost * qty;
    const bal = meta.currency === "gold" ? (this.store.state.gold || 0) : (this.store.state.gems || 0);
    const canAfford = bal >= totalCost;
    const chestFull = meta.kind === "chest" && meta.emptySlots <= 0;
    const presets = meta.kind === "chest" ? [1, 2, 3, 4] : [1, 5, 10];
    const costCol = meta.currency === "gold" ? "#fde047" : "#7fe4ff";

    return `
      <div class="shop-qty-overlay" id="shop-qty-overlay">
        <div class="ornate-card shop-qty-card">
          <div class="sq-head">
            <span style="font-size:15px;font-weight:800;color:#fde047">CHỌN SỐ LƯỢNG MUA</span>
            <button type="button" class="btn-close-red" id="sq-close" style="width:28px;height:26px;font-size:13px">✕</button>
          </div>

          <div class="sq-item-row">
            <div class="sq-art-box"><img src="${meta.img}" alt="${esc(meta.name)}" /></div>
            <div style="flex:1;min-width:0">
              <div style="font-size:16px;font-weight:800;color:${meta.color}">${esc(meta.name)}</div>
              <div style="font-size:11.5px;color:#9fc2d4;margin-top:2px">${meta.sub}</div>
              <div style="font-size:12.5px;font-weight:800;color:${costCol};margin-top:4px">
                Đơn giá: ${formatNum(meta.unitCost)} ${meta.currencyLbl} / lượt
              </div>
            </div>
          </div>

          ${chestFull ? `<div class="sq-warn-box">⚠ Cả 4 slot rương tại nhà đều đang đầy! Hãy mở bớt rương trước khi mua thêm.</div>` : ""}

          <div class="sq-stepper-row">
            <button type="button" class="sq-step-btn" id="sq-dec">−</button>
            <input class="sq-qty-input" id="sq-qty-in" type="number" min="1" max="${meta.maxQty}" value="${qty}" />
            <button type="button" class="sq-step-btn" id="sq-inc">+</button>
          </div>

          <div class="sq-presets">
            ${presets.map((n) => `
              <button type="button" class="sq-pre-btn ${qty === n ? "active" : ""}" data-sq-set="${n}" ${n > meta.maxQty ? "disabled" : ""}>x${n}</button>
            `).join("")}
            <button type="button" class="sq-pre-btn max" id="sq-max">MAX</button>
          </div>

          <div class="sq-summary">
            <div class="sq-sum-line">
              <span>Nhận được:</span>
              <b id="sq-reward-txt" style="color:#4ade80">${meta.rewardText(qty)}</b>
            </div>
            <div class="sq-sum-line">
              <span>Tổng thanh toán:</span>
              <b id="sq-cost-txt" style="color:${canAfford ? costCol : "#fca5a5"}">${formatNum(totalCost)} ${meta.currencyLbl}</b>
            </div>
            <div class="sq-sum-sub">
              Số dư hiện có: <b style="color:${costCol}">${formatNum(bal)} ${meta.currencyLbl}</b>
            </div>
          </div>

          <div class="sq-actions">
            <button type="button" class="btn-gold full" id="sq-confirm" ${chestFull || !canAfford ? "disabled" : ""} style="height:42px;font-size:14.5px">
              XÁC NHẬN MUA (x${qty})
            </button>
            <button type="button" class="btn-tab" id="sq-cancel" style="min-width:94px;height:42px">HỦY</button>
          </div>
        </div>
      </div>
    `;
  }

  _renderShop() {
    const tabs = ["RƯƠNG BÁU (7 BẬC)", "ĐÁ ĐÚC (7 BẬC) & VÀNG", "THỨC ĂN CÁ"];
    const emptySlots = this.store.getEmptyChestSlotCount();
    const curFood = this.store.state.tank_food || 0;
    let contentHtml = "";

    if (this.shopTab === 0) {
      contentHtml = `
        <div class="shop-info-bar">
          <span>Đủ 7 loại Rương Báu Đại Dương (B1 → B7) — Chọn số lượng mua &amp; đưa thẳng vào Slot trống tại Hồ riêng!</span>
          <span class="shop-slot-pill">Slot rương trống: <b>${emptySlots}/${MAX_CHEST_SLOTS}</b></span>
        </div>
        <div class="shop-grid-4">
          ${SHOP_CHEST_PACKS.map((it, idx) => `
            <div class="ornate-card shop-card">
              <div class="sname" style="color:${this.store.getTierColor(it.tier)}">${it.name}</div>
              <div class="shop-art-wrap"><img src="${chestImg(it.tier)}" alt="${esc(it.name)}" /></div>
              <div style="font-size:11px;color:#9fc2d4">Mở: ${formatDuration(this.store.getChestOpenSec(it.tier))}</div>
              <div class="sprice"><img src="assets/ui/cur_diamond_gem.svg" alt="" /> ${formatNum(it.cost)} KC</div>
              <button class="${it.cls} full" data-open-buy="chest:${idx}">MUA</button>
            </div>
          `).join("")}
          <div class="ornate-card shop-card">
            <div class="sname" style="color:#fde047">${SHOP_GOLD_PACKS[0].name}</div>
            <div class="shop-art-wrap"><img src="assets/ui/shop_gold_bag.png?v=9" alt="Túi Vàng" /></div>
            <div style="font-size:11px;color:#9fc2d4">${SHOP_GOLD_PACKS[0].desc}</div>
            <div class="sprice"><img src="assets/ui/cur_diamond_gem.svg" alt="" /> ${SHOP_GOLD_PACKS[0].cost} KC</div>
            <button class="btn-gold full" data-open-buy="gold:0">MUA</button>
          </div>
        </div>
      `;
    } else if (this.shopTab === 1) {
      contentHtml = `
        <div class="shop-info-bar">
          <span>Đủ 7 bậc Đá Hải Tinh (B1 → B7) — Nhấn MUA để chọn số lượng mua nhanh nhiều gói cùng lúc!</span>
        </div>
        <div class="shop-grid-4">
          ${SHOP_STONE_PACKS.map((it, idx) => `
            <div class="ornate-card shop-card">
              <div class="sname" style="color:${this.store.getTierColor(it.tier)}">${it.name}</div>
              <div class="shop-art-wrap">
                <img src="${stoneImg(it.tier)}" alt="${esc(it.name)}" />
                <span class="shop-qty-badge">x${it.qty}</span>
              </div>
              <div style="font-size:11px;color:#9fc2d4">Đá Đúc Bậc ${it.tier}</div>
              <div class="sprice"><img src="assets/ui/cur_diamond_gem.svg" alt="" /> ${formatNum(it.cost)} KC</div>
              <button class="${it.cls} full" data-open-buy="stone:${idx}">MUA</button>
            </div>
          `).join("")}
          <div class="ornate-card shop-card">
            <div class="sname" style="color:#fde047">${SHOP_GOLD_PACKS[1].name}</div>
            <div class="shop-art-wrap"><img src="assets/ui/shop_gold_bag.png?v=9" alt="Túi Vàng Lớn" /><span class="shop-qty-badge">${SHOP_GOLD_PACKS[1].badge}</span></div>
            <div style="font-size:11px;color:#9fc2d4">${SHOP_GOLD_PACKS[1].desc}</div>
            <div class="sprice"><img src="assets/ui/cur_diamond_gem.svg" alt="" /> ${SHOP_GOLD_PACKS[1].cost} KC</div>
            <button class="btn-gold full" data-open-buy="gold:1">MUA</button>
          </div>
        </div>
      `;
    } else {
      contentHtml = `
        <div class="shop-info-bar">
          <span>Thức Ăn Dinh Dưỡng cho đàn cá trong Bể Cá tại gia — Cho cá ăn tăng Độ no, Độ vui, Vàng &amp; EXP!</span>
          <span class="shop-slot-pill">Thức ăn hiện có: <b style="color:#4ade80">x${formatNum(curFood)}</b></span>
        </div>
        <div class="shop-grid-4">
          ${SHOP_FOOD_PACKS.map((it, idx) => {
            const isGold = it.currency === "gold";
            return `
              <div class="ornate-card shop-card">
                <div class="sname" style="color:${isGold ? "#86efac" : "#7fe4ff"}">${it.name}</div>
                <div class="shop-art-wrap">
                  <img src="${it.img}" alt="${esc(it.name)}" />
                  <span class="shop-qty-badge">${it.badge}</span>
                </div>
                <div style="font-size:11px;color:#9fc2d4;text-align:center;line-height:1.3">${it.desc}</div>
                <div class="sprice">
                  <img src="assets/ui/${isGold ? "cur_gold_coin" : "cur_diamond_gem"}.svg" alt="" />
                  <span style="color:${isGold ? "#fde047" : "#7fe4ff"}">${formatNum(it.cost)} ${isGold ? "Vàng" : "KC"}</span>
                </div>
                <button class="${isGold ? "btn-green-gold" : "btn-cyan-gold"} full" data-open-buy="food:${idx}">MUA</button>
              </div>
            `;
          }).join("")}
        </div>
      `;
    }

    this.bodyEl.innerHTML = `
      <div class="tab-bar">
        ${tabs.map((t, i) => `<button class="btn-tab ${this.shopTab === i ? (i === 2 ? "active-cyan" : "active-gold") : ""}" data-stab="${i}" style="min-width:186px;height:36px">${t}</button>`).join("")}
      </div>
      ${contentHtml}
      ${this._shopQtyModalHtml()}
    `;

    this.bodyEl.querySelectorAll("[data-stab]").forEach((b) => (b.onclick = () => {
      this.shopTab = Number(b.dataset.stab);
      this.shopBuyModal = null;
      this.bodyEl.scrollTop = 0;
      this.render();
    }));

    this.bodyEl.querySelectorAll("[data-open-buy]").forEach((b) => (b.onclick = () => {
      const [kind, idxStr] = b.dataset.openBuy.split(":");
      this.shopBuyModal = { kind, idx: Number(idxStr), qty: 1 };
      this.render();
    }));

    // Bind Shop Quantity Picker modal if open
    const overlay = this.bodyEl.querySelector("#shop-qty-overlay");
    if (overlay && this.shopBuyModal) {
      const meta = this._getShopItemMeta(this.shopBuyModal.kind, this.shopBuyModal.idx);
      const closePop = () => { this.shopBuyModal = null; this.render(); };
      overlay.onclick = (e) => { if (e.target === overlay) closePop(); };
      overlay.querySelector("#sq-close").onclick = closePop;
      overlay.querySelector("#sq-cancel").onclick = closePop;

      const qtyIn = overlay.querySelector("#sq-qty-in");
      const rewardTxt = overlay.querySelector("#sq-reward-txt");
      const costTxt = overlay.querySelector("#sq-cost-txt");
      const confirmBtn = overlay.querySelector("#sq-confirm");

      const getBal = () => (meta.currency === "gold" ? (this.store.state.gold || 0) : (this.store.state.gems || 0));
      const costCol = meta.currency === "gold" ? "#fde047" : "#7fe4ff";

      const syncLiveQty = (rawVal) => {
        const q = Math.max(1, Math.min(meta.maxQty, Math.floor(Number(rawVal) || 1)));
        this.shopBuyModal.qty = q;
        if (qtyIn && Number(qtyIn.value) !== q) qtyIn.value = String(q);
        const tot = meta.unitCost * q;
        const bal = getBal();
        const ok = bal >= tot && !(meta.kind === "chest" && meta.emptySlots <= 0);
        if (rewardTxt) rewardTxt.textContent = meta.rewardText(q);
        if (costTxt) {
          costTxt.textContent = `${formatNum(tot)} ${meta.currencyLbl}`;
          costTxt.style.color = bal >= tot ? costCol : "#fca5a5";
        }
        if (confirmBtn) {
          confirmBtn.textContent = `XÁC NHẬN MUA (x${q})`;
          confirmBtn.disabled = !ok;
        }
        overlay.querySelectorAll("[data-sq-set]").forEach((pb) => {
          pb.classList.toggle("active", Number(pb.dataset.sqSet) === q);
        });
      };

      overlay.querySelector("#sq-dec").onclick = () => syncLiveQty(this.shopBuyModal.qty - 1);
      overlay.querySelector("#sq-inc").onclick = () => syncLiveQty(this.shopBuyModal.qty + 1);
      overlay.querySelector("#sq-max").onclick = () => {
        const affordMax = Math.max(1, Math.floor(getBal() / Math.max(1, meta.unitCost)));
        syncLiveQty(Math.min(meta.maxQty, affordMax));
      };
      overlay.querySelectorAll("[data-sq-set]").forEach((pb) => {
        pb.onclick = () => syncLiveQty(Number(pb.dataset.sqSet));
      });
      if (qtyIn) qtyIn.oninput = () => syncLiveQty(qtyIn.value);

      if (confirmBtn) confirmBtn.onclick = () => {
        const res = this.store.buyShopItem(meta.kind, meta.idx, this.shopBuyModal.qty);
        this.onToast(res.msg);
        if (res.ok) this.shopBuyModal = null;
        this.render();
      };
    }
  }

  // =========================================================================
  // 5. NHIỆM VỤ
  // =========================================================================
  _renderQuests() {
    const tabs = ["NGÀY", "TUẦN", "THÀNH TỰU"];
    const qp = this.store.state.quest_progress;
    const claimed = qp.claimed || [];
    const list = this.store.questDefs.filter((q) => q.tab === this.questTab);
    this.bodyEl.innerHTML = `
      <div class="tab-bar">${tabs.map((t, i) => `<button class="btn-tab ${this.questTab === i ? "active-gold" : ""}" data-qt="${i}" style="min-width:142px;height:38px;font-size:13.5px">${t}</button>`).join("")}</div>
      ${list.map((q) => {
        const curr = Math.min(q.target, q.key === "best_score" ? this.store.state.best_score : (qp[q.key] || 0));
        const pct = Math.round((curr / q.target) * 100);
        const done = claimed.includes(q.id);
        return `
          <div class="ornate-card quest-row">
            <div class="quest-icon-box"><img src="assets/ui/quest_scroll_painted.png" alt="" /></div>
            <div class="quest-mid">
              <div class="quest-top-line">
                <div class="quest-title">${esc(q.title)} (${formatNum(curr)} / ${formatNum(q.target)})</div>
                <div class="quest-reward-pill">
                  <img src="assets/ui/cur_gold_coin.svg" alt="" />
                  <span>${formatNum(q.gold)} Vàng •</span>
                  <img src="assets/ui/cur_diamond_gem.svg" alt="" />
                  <span class="kc-val">${q.gems} KC</span>
                </div>
              </div>
              <div class="quest-bar-track"><div class="quest-bar-fill" style="width:${pct}%"></div></div>
            </div>
            <button class="${done ? "btn-equipped-muted" : "btn-green-gold"}" data-qclaim="${q.id}" ${done ? "disabled" : ""} style="min-width:128px;height:46px;width:auto;font-size:15px">${done ? "ĐÃ NHẬN" : "NHẬN"}</button>
          </div>
        `;
      }).join("")}
    `;
    this.bodyEl.querySelectorAll("[data-qt]").forEach((b) => (b.onclick = () => { this.questTab = Number(b.dataset.qt); this.render(); }));
    this.bodyEl.querySelectorAll("[data-qclaim]").forEach((b) => (b.onclick = () => { this.onToast(this.store.claimQuest(b.dataset.qclaim).msg); this.render(); }));
  }

  // =========================================================================
  // 6. THƯ
  // =========================================================================
  _renderMail() {
    const claimed = this.store.state.mail_claimed || [];
    this.bodyEl.innerHTML = `
      ${this.store.mailList.map((m, idx) => {
        const isDone = claimed.includes(m.id);
        const art = idx === 0 && !isDone ? "assets/ui/mail_winged.png" : "assets/ui/mail_gold.png";
        return `
          <div class="ornate-card mail-row ${isDone ? "" : "unread"}">
            <img class="mail-art" src="${art}" alt="" />
            <div class="mail-info">
              <div class="mail-title" style="color:${isDone ? "#9fb6c4" : "#fff"}">${isDone ? "" : '<span class="mail-new">[MỚI] </span>'}${esc(m.title)}</div>
              <div class="mail-body">${esc(m.body)}</div>
            </div>
            <button class="${isDone ? "btn-equipped-muted" : "btn-gold-oct"}" data-mclaim="${m.id}" ${isDone ? "disabled" : ""} style="min-width:168px;height:44px;width:auto">${isDone ? "ĐÃ NHẬN" : "NHẬN QUÀ"}</button>
          </div>
        `;
      }).join("")}
      <div style="display:flex;justify-content:center;margin-top:auto;padding-top:16px">
        <button class="btn-gold-oct lg" id="mail-claim-all" style="min-width:256px;height:48px">NHẬN TẤT CẢ THƯ</button>
      </div>
    `;
    this.bodyEl.querySelectorAll("[data-mclaim]").forEach((b) => (b.onclick = () => { this.onToast(this.store.claimMail(b.dataset.mclaim).msg); this.render(); }));
    this.bodyEl.querySelector("#mail-claim-all").onclick = () => {
      let c = 0;
      for (const m of this.store.mailList) if (this.store.claimMail(m.id).ok) c++;
      this.onToast(c > 0 ? `Đã nhận toàn bộ ${c} thư quà!` : "Không còn thư chưa nhận.");
      this.render();
    };
  }

  // =========================================================================
  // 7. BẢNG XẾP HẠNG (3 Categories: Điểm Số / Lực Chiến / Level — Real Players Only!)
  // =========================================================================
  _renderLeaderboard() {
    const mode = ["score", "power", "level"].includes(this.lbTab) ? this.lbTab : "score";
    const lb = this.store.getLeaderboard(mode);
    const fmtMetric = (r) => {
      if (mode === "power") return `${formatNum(r.power || 0)} PR`;
      if (mode === "level") return `LV.${Math.max(1, Number(r.level) || 1)}`;
      return `${formatNum(r.score || 0)} điểm`;
    };
    const fmtShort = (r) => {
      if (mode === "power") return `${formatNum(r.power || 0)} PR`;
      if (mode === "level") return `LV.${Math.max(1, Number(r.level) || 1)}`;
      return formatNum(r.score || 0);
    };

    const tabs = [
      { key: "score", lbl: "🏆 ĐIỂM SỐ" },
      { key: "power", lbl: "⚔️ LỰC CHIẾN" },
      { key: "level", lbl: "⭐ LEVEL" },
    ];

    const order = [1, 0, 2]; // #2 Left, #1 Center (Tall Gold Dragon), #3 Right
    const podiumHtml = order.map((idx) => {
      const r = lb[idx];
      if (!r) return `<div class="podium-col rank-${idx + 1} empty-podium"></div>`;
      const rank = idx + 1;
      return `
        <div class="podium-col rank-${rank}">
          <div class="podium-beam"></div>
          <div class="podium-head">
            <img class="podium-medal-img" src="assets/ui/rank/medal_${rank}.png?v=9" alt="#${rank}" />
            <div class="podium-name">${esc(r.name)}${r.isMe ? " ★" : ""}</div>
            <div class="podium-score">${fmtShort(r)}</div>
            <div class="podium-fish">${esc(r.fish || "")}</div>
          </div>
          <img class="podium-art" src="assets/ui/rank/podium_${rank}.png?v=9" alt="" />
        </div>
      `;
    }).join("");

    const rowsHtml = lb.length === 0
      ? `<div style="text-align:center;color:#9fc2d4;padding:24px">Chưa có người chơi nào trên bảng xếp hạng.</div>`
      : lb.map((r, i) => {
          const rank = i + 1;
          const rowCls = `${rank <= 5 ? `rank-${rank}` : ""} ${r.isMe ? "is-me" : ""}`.trim();
          const badgeHtml = rank <= 3
            ? `<img class="lb-row-medal" src="assets/ui/rank/medal_${rank}.png?v=9" alt="#${rank}" />`
            : `<div class="lb-badge ${rank <= 5 ? `b${rank}` : "bn"}">${rank}</div>`;
          return `
            <div class="lb-row ${rowCls}">
              ${badgeHtml}
              <div class="lb-info">
                <div class="lb-name">${esc(r.name)} ${r.isMe ? `<span class="lb-me-tag">BẠN</span>` : ""}</div>
                <div class="lb-fish">${esc(r.fish || "")} • LV.${Math.max(1, Number(r.level) || 1)} • ${formatNum(r.power || 0)} PR</div>
              </div>
              <div class="lb-score">${fmtMetric(r)}</div>
            </div>
          `;
        }).join("");

    this.bodyEl.innerHTML = `
      <div class="tab-bar lb-tabs-bar">
        ${tabs.map((t) => `<button type="button" class="btn-tab ${mode === t.key ? "active-gold" : ""}" data-lbtab="${t.key}" style="min-width:154px;height:36px">${t.lbl}</button>`).join("")}
      </div>
      <div class="lb-wrap">
        <div class="podium-stage">${podiumHtml}</div>
        <div class="lb-rows">${rowsHtml}</div>
      </div>
    `;
    this.bodyEl.querySelectorAll("[data-lbtab]").forEach((b) => (b.onclick = () => {
      this.lbTab = b.dataset.lbtab;
      this.render();
    }));
  }

  // =========================================================================
  // 8. KÊNH CHAT — 1-to-1 Image 3: Avatars + Emoji/Icon Picker + Private Friend Chat!
  // =========================================================================
  _friendProfileCardHtml(f) {
    if (!f) return "";
    return `
      <div class="friend-profile-pop" id="friend-prof-pop">
        <div class="ornate-card fp-card">
          <div class="fp-head">
            <div class="fp-av-wrap">
              <img src="${this.store.getAvatarImg(f.avatar_id || "av_01")}" alt="" />
              <span class="status-dot ${f.online ? "on" : "off"}"></span>
            </div>
            <div style="flex:1;min-width:0">
              <div style="font-size:18px;font-weight:800;color:#fde047">${esc(f.name)}</div>
              <div style="font-size:12px;color:${f.online ? "#4ade80" : "#9db6c4"}">${esc(f.status_text || (f.online ? "Trực tuyến" : "Ngoại tuyến"))}</div>
              <div style="font-size:12.5px;color:#cde4f0;margin-top:2px">LV.${f.level || 1} • Lực chiến: <b style="color:#fde047">${formatNum(f.power || 1200)}</b></div>
            </div>
          </div>
          <div class="fp-meta">
            <div>🐟 Cá đang bơi: <b style="color:#7fe4ff">${esc(f.fish || "Cá Bảy Màu Xanh")}</b></div>
            <div>🛡️ Bang Hội: <b style="color:#f6e7c6">${esc(f.guild || "Chưa gia nhập")}</b></div>
          </div>
          <div style="display:flex;gap:8px;margin-top:4px">
            ${this.store.isFriend(f.id)
              ? `<button class="btn-gold full" id="fp-dm-btn">NHẮN TIN RIÊNG</button>`
              : `<button class="btn-gold full" id="fp-add-btn">+ KẾT BẠN</button>`}
            <button class="btn-tab" id="fp-close-btn" style="min-width:86px">ĐÓNG</button>
          </div>
        </div>
      </div>
    `;
  }

  _emojiPopoverHtml() {
    return `
      <div class="chat-emoji-pop ${this.chatEmojiOpen ? "" : "hidden"}" id="chat-emoji-pop">
        <div class="emoji-grid">
          ${CHAT_EMOJIS.map((em) => `<button type="button" class="emoji-btn" data-em="${em}">${em}</button>`).join("")}
        </div>
        <div class="sticker-row">
          ${CHAT_QUICK_STICKERS.map((st) => `<button type="button" class="sticker-pill" data-sticker="${esc(st)}">${esc(st)}</button>`).join("")}
        </div>
      </div>
    `;
  }

  _renderChat() {
    const channels = ["Thế Giới", "Bang Hội", "Hệ Thống", "Riêng"];
    const isAdmin = this.firebase && this.firebase.isAdmin();
    const friends = this.store.state.friends || [];
    const totalUnread = friends.reduce((s, f) => s + (f.unread || 0), 0);

    const tabsHtml = `
      <div class="tab-bar" style="margin-bottom:2px">
        ${channels.map((ch) => {
          const isAct = this.chatChannel === ch;
          const badge = ch === "Riêng" && totalUnread > 0 ? `<span class="tab-red-badge">${totalUnread}</span>` : "";
          return `<button class="btn-tab ${isAct ? "active-gold" : ""}" data-ch="${ch}" style="min-width:136px;height:36px;position:relative">${ch.toUpperCase()}${badge}</button>`;
        }).join("")}
        ${isAdmin && this.chatChannel !== "Riêng" ? `<button class="btn-red-fire" id="chat-admin-clear" style="padding:6px 12px;font-size:11.5px">XÓA KÊNH NÀY</button>` : ""}
      </div>
    `;

    // --- PRIVATE FRIEND CHAT TAB ("Riêng" — 1-to-1 Image 3!) ---
    if (this.chatChannel === "Riêng") {
      if (friends.length > 0 && !friends.some((f) => f.id === this.dmFriendId)) {
        this.dmFriendId = friends[0].id;
      }
      const activeFriend = friends.find((f) => f.id === this.dmFriendId) || null;
      if (activeFriend && activeFriend.unread) {
        activeFriend.unread = 0;
        this.store.save();
      }
      const q = (this.dmSearch || "").trim().toLowerCase();
      const filteredFriends = friends.filter((f) => !q || f.name.toLowerCase().includes(q));
      const thread = activeFriend ? (this.store.state.dm_threads[activeFriend.id] || []) : [];

      this.bodyEl.innerHTML = `
        ${tabsHtml}
        <div class="chat-dm-split">
          <!-- Left Sidebar: Friends List -->
          <div class="dm-left-col">
            <div class="dm-left-head">
              <span>BẠN BÈ (${friends.length})</span>
              <button class="btn-gold" id="dm-go-add" style="padding:4px 11px;font-size:11.5px">+ Thêm</button>
            </div>
            <div class="dm-search-wrap">
              ${SVG_SEARCH}
              <input class="dm-search-in" id="dm-search-in" value="${esc(this.dmSearch)}" placeholder="Tìm bạn..." />
            </div>
            <div class="dm-friend-list">
              ${filteredFriends.length === 0
                ? `<div style="font-size:12px;color:#8cb0c4;text-align:center;padding:20px">Không tìm thấy bạn bè nào.</div>`
                : filteredFriends.map((f) => {
                    const lastMsgs = this.store.state.dm_threads[f.id] || [];
                    const lastTxt = lastMsgs.length > 0 ? lastMsgs[lastMsgs.length - 1].text : "Bắt đầu trò chuyện...";
                    const isSel = activeFriend && f.id === activeFriend.id;
                    return `
                      <button class="dm-friend-item ${isSel ? "active" : ""}" data-dm-pick="${esc(f.id)}">
                        <div class="dm-av-wrap">
                          <img src="${this.store.getAvatarImg(f.avatar_id)}" alt="" />
                          <span class="status-dot ${f.online ? "on" : "off"}"></span>
                        </div>
                        <div class="dm-f-info">
                          <div class="dm-f-name">${esc(f.name)}</div>
                          <div class="dm-f-prev">${esc(lastTxt)}</div>
                        </div>
                        ${f.unread > 0 ? `<span class="dm-unread-badge">${f.unread}</span>` : ""}
                      </button>
                    `;
                  }).join("")}
            </div>
          </div>

          <!-- Right Column: Active Friend Conversation -->
          <div class="dm-right-col">
            ${activeFriend ? `
              <div class="dm-chat-header">
                <div class="dm-av-wrap lg">
                  <img src="${this.store.getAvatarImg(activeFriend.avatar_id)}" alt="" />
                  <span class="status-dot ${activeFriend.online ? "on" : "off"}"></span>
                </div>
                <div style="flex:1;min-width:0">
                  <div style="font-size:16px;font-weight:800;color:#fff">${esc(activeFriend.name)}</div>
                  <div style="font-size:12px;color:${activeFriend.online ? "#4ade80" : "#9db6c4"}">${activeFriend.online ? "Trực tuyến" : esc(activeFriend.status_text || "Ngoại tuyến")} • LV.${activeFriend.level}</div>
                </div>
                <button class="btn-cyan-gold" id="dm-view-prof" style="padding:5px 16px;font-size:12.5px">HỒ SƠ</button>
              </div>

              <div class="dm-rule-banner">Chỉ trò chuyện riêng với bạn bè đã kết bạn.</div>

              <div class="dm-messages-area" id="chat-feed">
                ${thread.length === 0
                  ? `<div style="font-size:13px;color:#8cb0c4;text-align:center;padding:30px">Hãy gửi lời chào đến ${esc(activeFriend.name)}! 👋</div>`
                  : thread.map((m) => `
                    <div class="dm-msg-row ${m.mine ? "mine" : "theirs"}">
                      ${!m.mine ? `<img class="dm-msg-av" src="${this.store.getAvatarImg(m.avatar_id || activeFriend.avatar_id)}" alt="" />` : ""}
                      <div class="dm-msg-col">
                        <div class="dm-bubble ${m.mine ? "mine" : "theirs"}">${esc(m.text)}</div>
                        <div class="dm-time">${esc(m.time || "")}</div>
                      </div>
                      ${m.mine ? `<img class="dm-msg-av" src="${this.store.getAvatarImg(this.store.state.avatar_id)}" alt="" />` : ""}
                    </div>
                  `).join("")}
              </div>

              <div class="chat-compose-wrap">
                ${this._emojiPopoverHtml()}
                <div class="chat-input-row">
                  <div class="chat-in-box">
                    <input class="chat-in-bare" id="chat-in" maxlength="180" placeholder="Nhập tin nhắn cho ${esc(activeFriend.name)}..." />
                    <button type="button" class="chat-emoji-toggle ${this.chatEmojiOpen ? "active" : ""}" id="chat-emoji-btn" title="Chọn Icon & Biểu cảm">😊</button>
                  </div>
                  <button class="btn-gold" id="chat-send" style="min-width:104px;height:40px;font-size:15px">GỬI</button>
                </div>
              </div>
            ` : `
              <div class="dm-empty-state">
                <img src="assets/ui/icons/nav_friends.png?v=11" alt="" style="width:82px;height:82px" />
                <div style="font-size:15px;font-weight:800;color:#fde047">Bạn chưa có bạn bè nào để nhắn tin riêng!</div>
                <div style="font-size:12.5px;color:#9fc2d4">Chỉ có thể trò chuyện riêng với những người chơi đã kết bạn.</div>
                <button class="btn-gold" id="dm-empty-add">MỞ DANH SÁCH BẠN BÈ (+ KẾT BẠN)</button>
              </div>
            `}
          </div>
        </div>
        ${this._friendProfileCardHtml(this.inspectingFriend)}
      `;

      const feed = this.bodyEl.querySelector("#chat-feed");
      if (feed) feed.scrollTop = feed.scrollHeight;

      this.bodyEl.querySelectorAll("[data-ch]").forEach((b) => (b.onclick = () => {
        this.chatChannel = b.dataset.ch;
        this.chatEmojiOpen = false;
        this.render();
      }));
      const goAdd = this.bodyEl.querySelector("#dm-go-add") || this.bodyEl.querySelector("#dm-empty-add");
      if (goAdd) goAdd.onclick = () => { this.friendsTab = 2; this.open("Bạn bè"); };
      const sIn = this.bodyEl.querySelector("#dm-search-in");
      if (sIn) sIn.oninput = () => {
        this.dmSearch = sIn.value;
        const pos = sIn.selectionStart;
        this.render();
        const fresh = this.bodyEl.querySelector("#dm-search-in");
        if (fresh) { fresh.focus(); fresh.setSelectionRange(pos, pos); }
      };
      this.bodyEl.querySelectorAll("[data-dm-pick]").forEach((b) => (b.onclick = () => {
        this.dmFriendId = b.dataset.dmPick;
        this.chatEmojiOpen = false;
        this.store.markDmRead(this.dmFriendId);
        this.render();
      }));
      const profBtn = this.bodyEl.querySelector("#dm-view-prof");
      if (profBtn && activeFriend) profBtn.onclick = () => { this.inspectingFriend = activeFriend; this.render(); };

      this._bindChatInputAndEmoji(async (text) => {
        if (!activeFriend) return;
        const res = this.store.sendPrivateMessage(activeFriend.id, text);
        if (!res.ok) return this.onToast(res.msg);
        this.chatEmojiOpen = false;
        this.render();
      });
      this._bindFriendProfilePopup();
      return;
    }

    // --- PUBLIC CHANNELS (Thế Giới / Bang Hội [gated on guild] / Hệ Thống [read-only for players!]) ---
    const msgs = this.store.chatMessages[this.chatChannel] || [];
    const needGuild = this.chatChannel === "Bang Hội" && !this.store.state.guild_name;
    const isSystemChannel = this.chatChannel === "Hệ Thống";
    const readOnly = isSystemChannel || needGuild;

    this.bodyEl.innerHTML = `
      ${tabsHtml}
      <div class="chat-panel" id="chat-feed">
        ${needGuild
          ? `<div class="chat-lock-box">
              <div style="font-size:15px;font-weight:800;color:#fde047">Bạn chưa tham gia Bang Hội</div>
              <div style="font-size:12.5px;color:#b8d4e3">Hãy gia nhập hoặc tạo Bang Hội để mở kênh chat Bang Hội!</div>
              <button type="button" class="btn-gold" id="chat-open-guild" style="padding:7px 20px">MỞ BANG HỘI</button>
            </div>`
          : msgs.length === 0
            ? `<div style="font-size:13px;color:#8cb0c4;text-align:center;padding:28px">${isSystemChannel ? "Chưa có thông báo hệ thống nào." : "Chưa có tin nhắn nào. Hãy là người đầu tiên trò chuyện!"}</div>`
            : msgs.map((m, idx) => {
                const isSys = !!m.system;
                const isMine = !!m.mine;
                const senderLabel = isSys ? `[${esc(m.sender)}]` : esc(m.sender);
                const avSrc = isSys ? "assets/ui/icons/nav_events.png?v=11" : this.store.getAvatarImg(m.avatar_id || (isMine ? this.store.state.avatar_id : "av_01"));
                return `
                  <div class="chat-bar-v2 ${isSys ? "sys" : isMine ? "mine" : ""}">
                    <img class="chat-av" src="${avSrc}" alt="" />
                    <div class="chat-bar-body">
                      <div class="chat-bar-top">
                        <span class="sender ${!isSys && !isMine ? "gold-name" : ""}">${senderLabel}</span>
                        <span class="chat-ts">${esc(m.time || "")}</span>
                        ${isAdmin ? `<button class="chat-del-btn" data-del-chat="${idx}" data-del-id="${esc(m.id || "")}" title="Admin xóa tin nhắn">✕ Xóa</button>` : ""}
                      </div>
                      <div class="chat-msg-txt">${esc(m.text)}</div>
                    </div>
                  </div>
                `;
              }).join("")}
      </div>
      ${readOnly
        ? `<div class="chat-readonly-bar">${isSystemChannel ? "🔒 Kênh Hệ Thống chỉ hiển thị thông báo máy chủ — người chơi không thể nhắn tin." : "🔒 Gia nhập hoặc tạo Bang Hội để mở khung chat Bang Hội."}</div>`
        : `<div class="chat-compose-wrap">
            ${this._emojiPopoverHtml()}
            <div class="chat-input-row">
              <div class="chat-in-box">
                <input class="chat-in-bare" id="chat-in" maxlength="180" placeholder="Nhập tin nhắn vào kênh ${this.chatChannel}..." />
                <button type="button" class="chat-emoji-toggle ${this.chatEmojiOpen ? "active" : ""}" id="chat-emoji-btn" title="Chọn Icon & Biểu cảm">😊</button>
              </div>
              <button class="btn-gold" id="chat-send" style="min-width:104px;height:40px;font-size:15px">GỬI</button>
            </div>
          </div>`}
    `;

    const feed = this.bodyEl.querySelector("#chat-feed");
    if (feed) feed.scrollTop = feed.scrollHeight;
    const goGuildBtn = this.bodyEl.querySelector("#chat-open-guild");
    if (goGuildBtn) goGuildBtn.onclick = () => this.open("Bang Hội");
    this.bodyEl.querySelectorAll("[data-ch]").forEach((b) => (b.onclick = () => {
      this.chatChannel = b.dataset.ch;
      this.chatEmojiOpen = false;
      this.render();
    }));
    this.bodyEl.querySelectorAll("[data-del-chat]").forEach((b) => (b.onclick = async () => {
      const res = await this.firebase.adminDeleteChatMessage(b.dataset.delId, this.chatChannel, Number(b.dataset.delChat));
      this.onToast(res.msg);
      this.render();
    }));
    const clearBtn = this.bodyEl.querySelector("#chat-admin-clear");
    if (clearBtn) clearBtn.onclick = async () => {
      const res = await this.firebase.adminClearChatChannel(this.chatChannel);
      this.onToast(res.msg);
      this.render();
    };
    this._bindChatInputAndEmoji(async (text) => {
      const res = this.store.sendChat(this.chatChannel, text);
      if (!res.ok) return this.onToast(res.msg);
      if (this.firebase) await this.firebase.pushChat(this.chatChannel, res.text);
      this.chatEmojiOpen = false;
      this.render();
    });
  }

  _bindChatInputAndEmoji(onSend) {
    const inp = this.bodyEl.querySelector("#chat-in");
    const sendBtn = this.bodyEl.querySelector("#chat-send");
    const emBtn = this.bodyEl.querySelector("#chat-emoji-btn");
    const emPop = this.bodyEl.querySelector("#chat-emoji-pop");
    if (emBtn && emPop) {
      emBtn.onclick = (e) => {
        e.stopPropagation();
        this.chatEmojiOpen = !this.chatEmojiOpen;
        emPop.classList.toggle("hidden", !this.chatEmojiOpen);
        emBtn.classList.toggle("active", this.chatEmojiOpen);
      };
      emPop.querySelectorAll("[data-em]").forEach((b) => {
        b.onclick = () => {
          if (!inp) return;
          inp.value = `${inp.value}${b.dataset.em}`.slice(0, 180);
          inp.focus();
        };
      });
      emPop.querySelectorAll("[data-sticker]").forEach((b) => {
        b.onclick = () => onSend(b.dataset.sticker);
      });
    }
    if (sendBtn && inp) {
      const doSend = () => onSend(inp.value);
      sendBtn.onclick = doSend;
      inp.onkeydown = (e) => { if (e.key === "Enter") doSend(); };
    }
  }

  _bindFriendProfilePopup() {
    const pop = this.bodyEl.querySelector("#friend-prof-pop");
    if (!pop || !this.inspectingFriend) return;
    const f = this.inspectingFriend;
    const closeBtn = pop.querySelector("#fp-close-btn");
    if (closeBtn) closeBtn.onclick = () => { this.inspectingFriend = null; this.render(); };
    pop.onclick = (e) => { if (e.target === pop) { this.inspectingFriend = null; this.render(); } };
    const dmBtn = pop.querySelector("#fp-dm-btn");
    if (dmBtn) dmBtn.onclick = () => {
      this.inspectingFriend = null;
      this.dmFriendId = f.id;
      this.chatChannel = "Riêng";
      this.open("Kênh chat");
    };
    const addBtn = pop.querySelector("#fp-add-btn");
    if (addBtn) addBtn.onclick = () => {
      const res = this.store.addFriend(f);
      this.onToast(res.msg);
      this.inspectingFriend = null;
      this.render();
    };
  }

  // =========================================================================
  // 8B. BẠN BÈ — 1-to-1 Image 2 (Danh Sách / Lời Mời / Tìm Bạn / Gần Đây!)
  // =========================================================================
  _renderFriends() {
    const friends = this.store.state.friends || [];
    const reqs = this.store.state.friend_requests || [];
    const recents = this.store.recentOceanPlayers || [];
    const q = (this.friendsSearch || "").trim().toLowerCase();

    let listHtml = "";
    if (this.friendsTab === 0) {
      const filtered = friends.filter((f) => !q || f.name.toLowerCase().includes(q) || f.id.toLowerCase().includes(q));
      listHtml = filtered.length === 0
        ? `<div class="friends-empty">Không có bạn bè nào khớp tìm kiếm. Nhấn <b>+ KẾT BẠN</b> để thêm bạn mới!</div>`
        : filtered.map((f) => `
          <div class="friend-row-card">
            <div class="dm-av-wrap lg">
              <img src="${this.store.getAvatarImg(f.avatar_id)}" alt="" />
              <span class="status-dot ${f.online ? "on" : "off"}"></span>
            </div>
            <div class="fr-info">
              <div class="fr-name">${esc(f.name)}</div>
              <div class="fr-status ${f.online ? "on" : "off"}">${esc(f.status_text || (f.online ? "Trực tuyến" : "Ngoại tuyến"))}</div>
              <div class="fr-meta">LV.${f.level} • Lực chiến: <b>${formatNum(f.power)}</b></div>
            </div>
            <div class="fr-actions">
              <button class="btn-gold" data-fr-dm="${esc(f.id)}" style="min-width:102px;height:36px">NHẮN TIN</button>
              <button class="btn-cyan-gold" data-fr-prof="${esc(f.id)}" style="min-width:90px;height:36px">HỒ SƠ</button>
              <button class="btn-trash-red" data-fr-del="${esc(f.id)}" title="Xóa bạn bè">${SVG_TRASH}</button>
            </div>
          </div>
        `).join("");
    } else if (this.friendsTab === 1) {
      listHtml = reqs.length === 0
        ? `<div class="friends-empty">Hiện không có lời mời kết bạn nào đang chờ.</div>`
        : reqs.map((r) => `
          <div class="friend-row-card">
            <div class="dm-av-wrap lg">
              <img src="${this.store.getAvatarImg(r.avatar_id)}" alt="" />
              <span class="status-dot on"></span>
            </div>
            <div class="fr-info">
              <div class="fr-name">${esc(r.name)}</div>
              <div class="fr-status on">${esc(r.note || "Muốn kết bạn với bạn!")}</div>
              <div class="fr-meta">LV.${r.level} • Lực chiến: <b>${formatNum(r.power)}</b></div>
            </div>
            <div class="fr-actions">
              <button class="btn-green-gold" data-req-ok="${esc(r.id)}" style="min-width:112px;height:36px">CHẤP NHẬN</button>
              <button class="btn-red-fire" data-req-no="${esc(r.id)}" style="min-width:92px;height:36px">TỪ CHỐI</button>
            </div>
          </div>
        `).join("");
    } else if (this.friendsTab === 2) {
      // Combine recentOceanPlayers + leaderboard entries not already friends
      const candidates = [...recents];
      for (const lb of this.store.leaderboard) {
        if (lb.isMe || lb.name === this.store.state.player_name) continue;
        if (!candidates.some((c) => c.name.toLowerCase() === lb.name.toLowerCase())) {
          candidates.push({
            id: `cand_${lb.name.toLowerCase().replace(/[^a-z0-9]/g, "")}`,
            name: lb.name,
            avatar_id: "av_06",
            level: 25,
            power: Math.min(18000, Math.round((lb.score || 10000) / 350)),
            fish: lb.fish || "Cá Đại Dương",
            guild: "Hải Tặc Đại Dương",
            online: true,
            status_text: "Đang hoạt động",
          });
        }
      }
      const filtered = candidates.filter((c) => !q || c.name.toLowerCase().includes(q));
      listHtml = `
        ${q ? `<div class="friend-row-card" style="border-color:#fde047">
          <div class="fr-info">
            <div class="fr-name" style="color:#fde047">Kết bạn trực tiếp với "${esc(this.friendsSearch.trim())}"</div>
            <div class="fr-meta">Nhập chính xác tên hoặc ID người chơi rồi bấm + KẾT BẠN!</div>
          </div>
          <button class="btn-gold" id="fr-direct-add" style="min-width:128px;height:36px">+ KẾT BẠN NGAY</button>
        </div>` : ""}
        ${filtered.map((c) => {
          const already = friends.some((f) => f.name.toLowerCase() === c.name.toLowerCase());
          return `
            <div class="friend-row-card">
              <div class="dm-av-wrap lg">
                <img src="${this.store.getAvatarImg(c.avatar_id)}" alt="" />
                <span class="status-dot ${c.online ? "on" : "off"}"></span>
              </div>
              <div class="fr-info">
                <div class="fr-name">${esc(c.name)}</div>
                <div class="fr-status ${c.online ? "on" : "off"}">${esc(c.status_text || "Trực tuyến")} • ${esc(c.fish)}</div>
                <div class="fr-meta">LV.${c.level} • Lực chiến: <b>${formatNum(c.power)}</b></div>
              </div>
              <div class="fr-actions">
                ${already
                  ? `<span class="gm-badge approved" style="padding:7px 14px;font-size:12px">ĐÃ LÀ BẠN ✓</span>`
                  : `<button class="btn-gold" data-cand-add="${esc(c.name)}" style="min-width:118px;height:36px">+ KẾT BẠN</button>`}
              </div>
            </div>
          `;
        }).join("")}
      `;
    } else {
      listHtml = recents.map((c) => {
        const already = friends.some((f) => f.name.toLowerCase() === c.name.toLowerCase());
        return `
          <div class="friend-row-card">
            <div class="dm-av-wrap lg">
              <img src="${this.store.getAvatarImg(c.avatar_id)}" alt="" />
              <span class="status-dot ${c.online ? "on" : "off"}"></span>
            </div>
            <div class="fr-info">
              <div class="fr-name">${esc(c.name)}</div>
              <div class="fr-status ${c.online ? "on" : "off"}">${esc(c.status_text)} • ${esc(c.fish)}</div>
              <div class="fr-meta">LV.${c.level} • Lực chiến: <b>${formatNum(c.power)}</b></div>
            </div>
            <div class="fr-actions">
              ${already
                ? `<button class="btn-gold" data-rec-dm="${esc(c.name)}" style="min-width:102px;height:36px">NHẮN TIN</button>`
                : `<button class="btn-gold" data-cand-add="${esc(c.name)}" style="min-width:118px;height:36px">+ KẾT BẠN</button>`}
              <button class="btn-cyan-gold" data-rec-prof="${esc(c.id)}" style="min-width:90px;height:36px">HỒ SƠ</button>
            </div>
          </div>
        `;
      }).join("");
    }

    this.bodyEl.innerHTML = `
      <div class="friends-top-bar">
        <div class="friends-tabs-left">
          <button class="btn-tab ${this.friendsTab === 0 ? "active-gold" : ""}" data-frtab="0" style="min-width:146px;height:36px">DANH SÁCH (${friends.length})</button>
          <button class="btn-tab ${this.friendsTab === 1 ? "active-gold" : ""}" data-frtab="1" style="min-width:140px;height:36px;position:relative">
            LỜI MỜI (${reqs.length})
            ${reqs.length > 0 ? `<span class="tab-red-badge">${reqs.length}</span>` : ""}
          </button>
          <button class="btn-tab ${this.friendsTab === 2 ? "active-gold" : ""}" data-frtab="2" style="min-width:124px;height:36px">TÌM BẠN</button>
          <button class="btn-tab ${this.friendsTab === 3 ? "active-gold" : ""}" data-frtab="3" style="min-width:124px;height:36px">GẦN ĐÂY</button>
        </div>
        <div class="friends-cap-pill"><b>${friends.length} / ${MAX_FRIENDS}</b> Bạn bè</div>
      </div>

      <div class="friends-search-bar">
        <div class="friends-search-input-wrap">
          ${SVG_SEARCH}
          <input class="friends-search-in" id="fr-search-in" value="${esc(this.friendsSearch)}" placeholder="Nhập tên hoặc ID người chơi..." />
        </div>
        <button class="btn-cyan-gold" id="fr-search-btn" style="min-width:116px;height:38px">TÌM KIẾM</button>
        <button class="btn-gold" id="fr-add-btn" style="min-width:126px;height:38px">+ KẾT BẠN</button>
      </div>

      <div class="friends-list-scroll">${listHtml}</div>
      ${this._friendProfileCardHtml(this.inspectingFriend)}
    `;

    this.bodyEl.querySelectorAll("[data-frtab]").forEach((b) => (b.onclick = () => {
      this.friendsTab = Number(b.dataset.frtab);
      this.render();
    }));
    const sIn = this.bodyEl.querySelector("#fr-search-in");
    const doSearch = () => {
      this.friendsSearch = sIn ? sIn.value : "";
      this.render();
    };
    const sBtn = this.bodyEl.querySelector("#fr-search-btn");
    if (sBtn) sBtn.onclick = doSearch;
    if (sIn) sIn.onkeydown = (e) => { if (e.key === "Enter") doSearch(); };

    const addBtn = this.bodyEl.querySelector("#fr-add-btn");
    if (addBtn) addBtn.onclick = () => {
      const val = (sIn ? sIn.value : "").trim();
      if (!val) {
        this.friendsTab = 2;
        this.render();
        return this.onToast("Nhập tên hoặc ID người chơi vào ô tìm kiếm để kết bạn!");
      }
      const res = this.store.addFriend(val);
      this.onToast(res.msg);
      if (res.ok) { this.friendsSearch = ""; this.friendsTab = 0; }
      this.render();
    };
    const directAdd = this.bodyEl.querySelector("#fr-direct-add");
    if (directAdd) directAdd.onclick = () => {
      const res = this.store.addFriend(this.friendsSearch);
      this.onToast(res.msg);
      if (res.ok) { this.friendsSearch = ""; this.friendsTab = 0; }
      this.render();
    };
    this.bodyEl.querySelectorAll("[data-fr-dm]").forEach((b) => (b.onclick = () => {
      this.dmFriendId = b.dataset.frDm;
      this.chatChannel = "Riêng";
      this.open("Kênh chat");
    }));
    this.bodyEl.querySelectorAll("[data-rec-dm]").forEach((b) => (b.onclick = () => {
      const found = friends.find((f) => f.name.toLowerCase() === b.dataset.recDm.toLowerCase());
      if (found) { this.dmFriendId = found.id; this.chatChannel = "Riêng"; this.open("Kênh chat"); }
    }));
    this.bodyEl.querySelectorAll("[data-fr-prof]").forEach((b) => (b.onclick = () => {
      this.inspectingFriend = friends.find((f) => f.id === b.dataset.frProf) || null;
      this.render();
    }));
    this.bodyEl.querySelectorAll("[data-rec-prof]").forEach((b) => (b.onclick = () => {
      this.inspectingFriend = recents.find((r) => r.id === b.dataset.recProf) || null;
      this.render();
    }));
    this.bodyEl.querySelectorAll("[data-fr-del]").forEach((b) => (b.onclick = () => {
      const res = this.store.removeFriend(b.dataset.frDel);
      this.onToast(res.msg);
      this.render();
    }));
    this.bodyEl.querySelectorAll("[data-req-ok]").forEach((b) => (b.onclick = () => {
      this.onToast(this.store.acceptFriendRequest(b.dataset.reqOk).msg);
      this.render();
    }));
    this.bodyEl.querySelectorAll("[data-req-no]").forEach((b) => (b.onclick = () => {
      this.onToast(this.store.declineFriendRequest(b.dataset.reqNo).msg);
      this.render();
    }));
    this.bodyEl.querySelectorAll("[data-cand-add]").forEach((b) => (b.onclick = () => {
      const nm = b.dataset.candAdd;
      const prof = recents.find((r) => r.name === nm) || nm;
      this.onToast(this.store.addFriend(prof).msg);
      this.render();
    }));
    this._bindFriendProfilePopup();
  }

  // =========================================================================
  // 9. BANG HỘI — 1-to-1 Image 4 (Tạo Bang Hội + 16 Avatar Bang + Gia Nhập Bang!)
  // =========================================================================
  _renderGuild() {
    const st = this.store.state;
    const gn = st.guild_name;
    const myAv = this.store.getGuildAvatarDef(st.guild_avatar);

    if (!gn) {
      const selAv = this.store.getGuildAvatarDef(this.guildDraftAvatar);
      const joinHtml = `
        <div class="guild-join-list-wrap">
          <div class="section-divider"><span>CHỌN BANG HỘI ĐỂ GIA NHẬP (BUFF +5% VÀNG &amp; EXP)</span></div>
          <div class="guild-sample-list">
            ${SAMPLE_GUILDS.map((g, idx) => {
              const av = this.store.getGuildAvatarDef(g.avatar);
              return `
                <div class="friend-row-card">
                  <img src="${av.img}" alt="${esc(g.name)}" style="width:54px;height:54px;object-fit:contain;flex-shrink:0" />
                  <div class="fr-info">
                    <div class="fr-name" style="color:#fde047">${esc(g.name)} <span style="font-size:11.5px;color:#7fe4ff;font-weight:700">(${g.members}/${g.maxMembers})</span></div>
                    <div class="fr-status on" style="color:#cbe2ee">${esc(g.slogan)}</div>
                    <div class="fr-meta">Chế độ: <b>${esc(g.mode)}</b> • Yêu cầu: <b>LV.${g.reqLevel}</b> • Tổng lực chiến: <b>${formatNum(g.power)}</b></div>
                  </div>
                  <button class="btn-gold" data-join-guild="${idx}" style="min-width:118px;height:38px">GIA NHẬP</button>
                </div>
              `;
            }).join("")}
          </div>
        </div>
      `;

      const createHtml = `
        <div class="guild-create-split">
          <!-- Left: THÔNG TIN BANG -->
          <div class="section-card guild-info-col">
            <div class="section-divider"><span>THÔNG TIN BANG</span></div>
            <div class="gc-field">
              <label>Tên Bang Hội</label>
              <div class="gc-in-wrap">
                <input class="gc-input" id="gc-name" maxlength="20" value="${esc(this.guildDraftName)}" placeholder="Nhập tên Bang Hội (3–20 ký tự)..." />
                <span class="gc-cnt" id="gc-name-cnt">${this.guildDraftName.length}/20</span>
              </div>
            </div>
            <div class="gc-field">
              <label>Khẩu hiệu / Mô tả</label>
              <textarea class="gc-textarea" id="gc-slogan" maxlength="120" rows="2" placeholder="Nhập khẩu hiệu Bang Hội...">${esc(this.guildDraftSlogan)}</textarea>
            </div>
            <div class="gc-row-inline">
              <label>Chế độ tham gia</label>
              <div class="gc-mode-group">
                ${["Tự Do", "Cần Duyệt", "Đóng"].map((m) => `
                  <button type="button" class="gc-mode-btn ${this.guildDraftMode === m ? "active" : ""}" data-gc-mode="${m}">${m}</button>
                `).join("")}
              </div>
            </div>
            <div class="gc-row-inline">
              <label>Cấp độ yêu cầu</label>
              <select class="bag-sort-select" id="gc-req-lv" style="min-width:138px">
                ${[1, 5, 10, 20, 30].map((lv) => `<option value="${lv}" ${this.guildDraftLevel === lv ? "selected" : ""}>Cấp độ: Lv.${lv}</option>`).join("")}
              </select>
            </div>
            <div class="gc-cost-line">
              Chi phí tạo bang: <img src="assets/ui/cur_gold_coin.svg" alt="" style="width:18px;height:18px" />
              <b style="color:${st.gold >= GUILD_CREATE_COST ? "#fde047" : "#fca5a5"}">${formatNum(GUILD_CREATE_COST)}</b>
              <span style="font-size:11px;color:#9fc2d4">(Hiện có: ${formatNum(st.gold)})</span>
            </div>
            <button class="btn-gold-oct full" id="gc-create-submit" style="height:44px;font-size:15px">
              TẠO BANG HỘI • ${formatNum(GUILD_CREATE_COST)} VÀNG
            </button>
            <div style="font-size:11px;color:#9ee8ff;text-align:center">
              Tham gia Bang Hội để mở Boss Bang hằng tuần và nhận Buff <b style="color:#fde047">+5% Vàng &amp; EXP!</b>
            </div>
          </div>

          <!-- Right: THIẾT KẾ AVATAR BANG (16 Biểu tượng!) -->
          <div class="section-card guild-avatar-col">
            <div class="section-divider"><span>THIẾT KẾ AVATAR BANG</span></div>
            <div class="guild-av-preview-stage">
              <div style="font-size:11px;font-weight:800;color:#fde047;letter-spacing:0.6px">XEM TRƯỚC AVATAR</div>
              <div class="guild-av-pedestal">
                <img src="${selAv.img}" alt="${esc(selAv.name)}" />
              </div>
              <div style="font-size:12px;font-weight:700;color:#8ee4ff">${esc(selAv.name)}</div>
            </div>
            <div class="section-divider"><span>CHỌN BIỂU TƯỢNG BANG (16)</span></div>
            <div class="guild-emblem-grid-8">
              ${GUILD_AVATARS.map((av) => `
                <button type="button" class="guild-emblem-tile ${this.guildDraftAvatar === av.id ? "active" : ""}" data-gc-av="${av.id}" title="${esc(av.name)}">
                  <img src="${av.img}" alt="${esc(av.name)}" />
                </button>
              `).join("")}
            </div>
          </div>
        </div>
      `;

      this.bodyEl.innerHTML = `
        <div class="tab-bar" style="margin-bottom:2px">
          <button class="btn-tab ${this.guildTab === 0 ? "active-cyan" : ""}" data-gtab="0" style="min-width:176px;height:36px">GIA NHẬP BANG</button>
          <button class="btn-tab ${this.guildTab === 1 ? "active-cyan" : ""}" data-gtab="1" style="min-width:176px;height:36px">TẠO BANG HỘI</button>
        </div>
        ${this.guildTab === 0 ? joinHtml : createHtml}
      `;

      this.bodyEl.querySelectorAll("[data-gtab]").forEach((b) => (b.onclick = () => {
        this.guildTab = Number(b.dataset.gtab);
        this.render();
      }));
      this.bodyEl.querySelectorAll("[data-join-guild]").forEach((b) => (b.onclick = () => {
        const g = SAMPLE_GUILDS[Number(b.dataset.joinGuild)];
        const res = this.store.joinGuild(g);
        this.onToast(res.msg);
        this.render();
      }));

      const nIn = this.bodyEl.querySelector("#gc-name");
      const nCnt = this.bodyEl.querySelector("#gc-name-cnt");
      if (nIn) nIn.oninput = () => {
        this.guildDraftName = nIn.value;
        if (nCnt) nCnt.textContent = `${nIn.value.length}/20`;
      };
      const sIn = this.bodyEl.querySelector("#gc-slogan");
      if (sIn) sIn.oninput = () => { this.guildDraftSlogan = sIn.value; };
      this.bodyEl.querySelectorAll("[data-gc-mode]").forEach((b) => (b.onclick = () => {
        this.guildDraftMode = b.dataset.gcMode;
        this.render();
      }));
      const lvSel = this.bodyEl.querySelector("#gc-req-lv");
      if (lvSel) lvSel.onchange = () => { this.guildDraftLevel = Number(lvSel.value); };
      this.bodyEl.querySelectorAll("[data-gc-av]").forEach((b) => (b.onclick = () => {
        this.guildDraftAvatar = b.dataset.gcAv;
        this.render();
      }));
      const createBtn = this.bodyEl.querySelector("#gc-create-submit");
      if (createBtn) createBtn.onclick = () => {
        const res = this.store.createGuild({
          name: this.guildDraftName,
          slogan: this.guildDraftSlogan,
          avatarId: this.guildDraftAvatar,
          joinMode: this.guildDraftMode,
          reqLevel: this.guildDraftLevel,
        });
        this.onToast(res.msg);
        this.render();
      };
      return;
    }

    // Already in a Guild — HQ view with chosen Avatar, Change Avatar (16), Donate & Leave!
    this.bodyEl.innerHTML = `
      <div class="ornate-card item-row" style="padding:12px 16px">
        <img class="thumb" src="${myAv.img}" alt="" style="width:66px;height:66px" />
        <div class="info">
          <div class="name" style="font-size:18px;color:#fde047">${esc(gn)} <span class="gm-badge approved" style="vertical-align:middle">${esc(st.guild_role || "Thành Viên")}</span> • Xu Bang: ${st.guild_points}</div>
          <div style="font-size:12px;color:#cde4f0;margin-top:2px">${esc(st.guild_slogan || "Buff +5% Vàng & EXP toàn Bang Hội!")}</div>
          <div style="font-size:11px;color:#8ee4ff;margin-top:2px">Chế độ: <b>${esc(st.guild_join_mode)}</b> • Yêu cầu: <b>LV.${st.guild_req_level}</b> • Biểu tượng: <b>${esc(myAv.name)}</b></div>
        </div>
        <div style="display:flex;gap:8px;flex-shrink:0">
          <button class="btn-cyan-gold" id="guild-toggle-av">ĐỔI AVATAR BANG</button>
          <button class="btn-gold-oct" id="guild-donate">CỐNG HIẾN</button>
          <button class="btn-red-fire" id="guild-leave" style="padding:7px 14px">RỜI BANG</button>
        </div>
      </div>
      ${this.guildEditAvatarMode ? `
        <div class="section-card">
          <div class="section-divider"><span>CHỌN AVATAR BANG HỘI MỚI (16 BIỂU TƯỢNG)</span></div>
          <div class="guild-emblem-grid-8">
            ${GUILD_AVATARS.map((av) => `
              <button type="button" class="guild-emblem-tile ${st.guild_avatar === av.id ? "active" : ""}" data-set-gav="${av.id}" title="${esc(av.name)}">
                <img src="${av.img}" alt="${esc(av.name)}" />
              </button>
            `).join("")}
          </div>
        </div>
      ` : `
        <div style="display:grid;grid-template-columns:1fr 320px;gap:14px">
          <div class="section-card">
            <div class="section-divider"><span>THÀNH VIÊN BANG HỘI</span></div>
            <div class="item-row"><div class="info"><div class="name">${esc(st.player_name)}</div></div><b style="color:#fde047">${esc(st.guild_role || "Thành Viên")} • Online</b></div>
          </div>
          <div class="section-card" style="align-items:center;text-align:center">
            <div class="section-divider"><span>BOSS BANG TUẦN</span></div>
            <img src="assets/fish/monsters/M7-02.png" style="width:136px;height:136px;object-fit:contain" alt="" />
            <div style="font-size:15px;font-weight:800;color:#fca5a5">Hắc Thiết Cổ Thần Ngư</div>
            <div style="font-size:12px;color:#b8cdd9">Còn 75% HP • Thưởng Rương Bang B5!</div>
          </div>
        </div>
      `}
    `;
    this.bodyEl.querySelector("#guild-donate").onclick = () => {
      this.store.state.guild_points += 10;
      this.store.save();
      this.onToast("+10 Xu Bang Hội!");
      this.render();
    };
    this.bodyEl.querySelector("#guild-toggle-av").onclick = () => {
      this.guildEditAvatarMode = !this.guildEditAvatarMode;
      this.render();
    };
    this.bodyEl.querySelector("#guild-leave").onclick = () => {
      const res = this.store.leaveGuild();
      this.guildTab = 1;
      this.onToast(res.msg);
      this.render();
    };
    this.bodyEl.querySelectorAll("[data-set-gav]").forEach((b) => (b.onclick = () => {
      const res = this.store.updateGuildAvatar(b.dataset.setGav);
      this.guildEditAvatarMode = false;
      this.onToast(res.msg);
      this.render();
    }));
  }

  // =========================================================================
  // 10. DANH HIỆU — 64 Uniform Overhead Fish Banners (NO Stacking!)
  // =========================================================================
  _renderTitles() {
    const allTitles = this.store.titleDefs;
    const eqName = this.store.state.equipped_title;
    const eqDef = this.store.getTitleDef(eqName);
    const prevDef = this.store.getTitleDef(this.previewTitleName || eqName);
    const fish = this.store.getSelectedFish();
    const showOverhead = this.store.state.show_title_overhead !== false;

    const unlockedCount = allTitles.filter((t) => this.store.isTitleUnlocked(t)).length;
    const colPct = Math.round((unlockedCount / Math.max(1, allTitles.length)) * 100);

    const qRank = { "Huyền Thoại": 4, "Sử Thi": 3, "Hiếm": 2, "Thường": 1 };
    const qCss = { "Thường": "q-common", "Hiếm": "q-rare", "Sử Thi": "q-epic", "Huyền Thoại": "q-legend" };

    let list = allTitles.filter((t) => this.titleCat === "all" || t.cat === this.titleCat);
    if (this.titleSort === "quality") {
      list = [...list].sort((a, b) => (qRank[b.quality] - qRank[a.quality]) || (this.store.isTitleUnlocked(b) - this.store.isTitleUnlocked(a)) || ((a.num || 0) - (b.num || 0)));
    } else if (this.titleSort === "unlocked") {
      list = [...list].sort((a, b) => (this.store.isTitleUnlocked(b) - this.store.isTitleUnlocked(a)) || (qRank[b.quality] - qRank[a.quality]) || ((a.num || 0) - (b.num || 0)));
    } else if (this.titleSort === "num") {
      list = [...list].sort((a, b) => (a.num || 0) - (b.num || 0));
    }

    const cats = [
      { key: "all", lbl: `TẤT CẢ (${allTitles.length})` },
      { key: "explore", lbl: "KHÁM PHÁ (16)" },
      { key: "combat", lbl: "CHIẾN ĐẤU (16)" },
      { key: "collect", lbl: "THU THẬP (16)" },
      { key: "special", lbl: "ĐẶC BIỆT (16)" },
    ];

    this.bodyEl.innerHTML = `
      <div class="titles-v2-top">
        <div class="titles-progress-box">
          <div style="display:flex;justify-content:space-between;font-size:12.5px;font-weight:700">
            <span>Bộ sưu tập danh hiệu: <b style="color:#fde047">${unlockedCount} / ${allTitles.length}</b></span>
            <b style="color:#7fe4ff">${colPct}%</b>
          </div>
          <div class="quest-bar-track" style="height:8px"><div class="quest-bar-fill" style="width:${colPct}%"></div></div>
          <div style="font-size:11.5px;color:#cde4f0">Đang kích hoạt duy nhất: <b style="color:#4ade80">${esc(eqDef.name)} (${esc(eqDef.bonus)})</b></div>
        </div>

        <div class="titles-filter-bar">
          ${cats.map((c) => `
            <button type="button" class="bag-pill ${this.titleCat === c.key ? "active" : ""}" data-tcat="${c.key}" style="padding:5px 10px;font-size:11px">${c.lbl}</button>
          `).join("")}
          <select class="bag-sort-select" id="title-sort-sel">
            <option value="quality" ${this.titleSort === "quality" ? "selected" : ""}>Sắp xếp: Phẩm chất ▼</option>
            <option value="unlocked" ${this.titleSort === "unlocked" ? "selected" : ""}>Sắp xếp: Đã mở khóa</option>
            <option value="num" ${this.titleSort === "num" ? "selected" : ""}>Sắp xếp: #01 → #64</option>
          </select>
        </div>
      </div>

      <div class="titles-v2-split">
        <!-- Left: Live Uniform Overhead PNG Sprite Preview on Player's Equipped Fish! -->
        <div class="section-card title-preview-col">
          <div class="section-divider"><span>🐟 XEM TRƯỚC TRÊN ĐẦU CÁ</span></div>
          <div class="title-fish-viewport">
            <img class="overhead-sprite-preview ${showOverhead ? "" : "dimmed"}" src="${prevDef.img}" alt="${esc(prevDef.name)}" />
            <img class="title-preview-fish" src="assets/fish/player/${fish.id}.png" alt="${esc(fish.name)}" />
            <div class="tp-lv-pill">Lv.${this.store.state.level} • ${esc(fish.name)} • <b style="color:#fde047">${esc(prevDef.bonus)}</b></div>
          </div>
          <div class="title-toggle-row">
            <span style="font-size:11.5px;color:#cde4f0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">Đang đeo: <b style="color:#fde047">${esc(eqDef.name)}</b></span>
            <label style="display:inline-flex;align-items:center;gap:5px;font-size:11.5px;cursor:pointer;white-space:nowrap;color:#8ee4ff">
              <input type="checkbox" id="chk-show-overhead" ${showOverhead ? "checked" : ""} /> Hiện trên đầu cá
            </label>
          </div>
        </div>

        <!-- Right: 3-Column Scrollable Grid of ALL 64 Designed Uniform Titles -->
        <div class="section-card title-list-col">
          <div class="section-divider"><span>DANH SÁCH 64 DANH HIỆU (${list.length}) • ĐỒNG KÍCH THƯỚC</span></div>
          <div class="titles-v2-grid">
            ${list.map((td) => {
              const unlocked = this.store.isTitleUnlocked(td);
              const isEq = td.name === eqName;
              const isPrev = td.name === prevDef.name;
              const qc = qCss[td.quality] || "q-common";
              return `
                <div class="title-v2-card v21 ${qc} ${isEq ? "equipped" : ""} ${isPrev ? "previewing" : ""} ${unlocked ? "" : "locked"}" data-tprev="${esc(td.name)}">
                  <span class="tv2-qbadge ${qc}">#${String(td.num || 0).padStart(2, "0")} • ${esc(td.quality)}</span>
                  ${isEq ? `<span class="tv2-eqtag">ĐANG ĐEO</span>` : ""}
                  <div class="tv2-banner-wrap">
                    <img class="tv2-banner-img" src="${td.img}" alt="${esc(td.name)}" loading="lazy" />
                  </div>
                  <div class="tv2-meta-line">
                    <div class="tv2-bonus">${esc(td.bonus)}</div>
                    <div class="tv2-desc">${esc(td.desc)}</div>
                  </div>
                  ${isEq
                    ? `<button type="button" class="btn-gold full tv2-btn" disabled>ĐANG KÍCH HOẠT</button>`
                    : unlocked
                    ? `<button type="button" class="btn-cyan-gold full tv2-btn" data-tequip="${esc(td.name)}">TRANG BỊ</button>`
                    : `<button type="button" class="btn-equipped-muted tv2-btn" disabled>🔒 CHƯA MỞ</button>`}
                </div>
              `;
            }).join("")}
          </div>
        </div>
      </div>
    `;

    this.bodyEl.querySelectorAll("[data-tcat]").forEach((b) => (b.onclick = () => {
      this.titleCat = b.dataset.tcat;
      this.render();
    }));
    const sortSel = this.bodyEl.querySelector("#title-sort-sel");
    if (sortSel) sortSel.onchange = () => { this.titleSort = sortSel.value; this.render(); };
    const chk = this.bodyEl.querySelector("#chk-show-overhead");
    if (chk) chk.onchange = () => {
      this.store.setShowTitleOverhead(chk.checked);
      this.onToast(chk.checked ? "Đã bật hiển thị Danh hiệu trên đầu cá!" : "Đã ẩn Danh hiệu trên đầu cá.");
      this.render();
    };
    this.bodyEl.querySelectorAll("[data-tprev]").forEach((card) => {
      card.onclick = () => {
        this.previewTitleName = card.dataset.tprev;
        this.render();
      };
    });
    this.bodyEl.querySelectorAll("[data-tequip]").forEach((b) => {
      b.onclick = (e) => {
        e.stopPropagation();
        const res = this.store.equipTitle(b.dataset.tequip);
        this.previewTitleName = b.dataset.tequip;
        this.onToast(res.msg);
        this.render();
      };
    });
  }

  // =========================================================================
  // 11. BỘ SƯU TẬP — 1-to-1 Image 1 (Deep Ocean Filigree 3 Columns!)
  // =========================================================================
  _renderCollection() {
    const pc = this.store.data.playerFish.length;
    const mc = this.store.data.monsterFish.length;
    const ownedC = this.store.state.owned_fish.length;
    const seenC = this.store.state.monsters_seen.length;
    const bossC = this.store.state.bosses_defeated.length;
    const starC = this.store.state.starfish_total;
    const pct = Math.max(2, Math.round(((ownedC + seenC) / (pc + mc)) * 100));

    this.bodyEl.innerHTML = `
      <div class="col-3grid v13">
        <div class="ornate-card col-card v13">
          <div class="section-divider"><span>CÁ (${ownedC + seenC}/${pc + mc})</span></div>
          <div class="mini-fish-grid v13">
            ${this.store.data.playerFish.slice(0, 9).map((f) => `<img src="assets/fish/player/${f.id}.png" alt="${esc(f.name)}" title="${esc(f.name)} (Bậc ${f.tier})" />`).join("")}
          </div>
          <div style="width:100%;display:flex;flex-direction:column;gap:6px">
            <div style="font-size:21px;font-weight:800;color:#6ef0ff">${pct}%</div>
            <div class="quest-bar-track" style="height:10px"><div class="quest-bar-fill" style="width:${pct}%"></div></div>
            <div style="font-size:12.5px;color:#c2dce9">Sở hữu: ${ownedC}/${pc} • Quái gặp: ${seenC}/${mc}</div>
          </div>
        </div>

        <div class="ornate-card col-card v13">
          <div class="section-divider"><span>SAO BIỂN</span></div>
          <img class="col-starfish-art v13" src="assets/ui/starfish_painted.png?v=9" alt="Sao Biển" />
          <div>
            <div style="font-size:30px;font-weight:800;color:#fde047;text-shadow:0 2px 6px rgba(0,0,0,0.85)">${starC} / 120</div>
            <div style="font-size:12.5px;color:#c2dce9;margin-top:4px">Thu thập dưới 7 tầng biển sâu để mở danh hiệu hiếm!</div>
          </div>
        </div>

        <div class="ornate-card col-card v13">
          <div class="section-divider"><span>BOSS &amp; CỔ VẬT</span></div>
          <div class="col-chest-grid v13">
            <img src="${chestImg(1)}" alt="Rương B1" />
            <img src="${chestImg(3)}" alt="Rương B3" />
            <img src="${chestImg(5)}" alt="Rương B5" />
            <img src="${chestImg(7)}" alt="Rương B7" />
          </div>
          <div>
            <div style="font-size:21px;font-weight:800;color:#fde047">Boss đã hạ: ${bossC} / 7</div>
            <div style="font-size:12.5px;color:#c2dce9;margin-top:4px">168 món trang bị &amp; 28 bộ Set từ B1 → B7</div>
          </div>
        </div>
      </div>
    `;
  }

  // =========================================================================
  // 12. SỰ KIỆN
  // =========================================================================
  _renderEvents() {
    this.bodyEl.innerHTML = this.store.eventList.map((ev) => `
      <div class="ornate-card item-row" style="padding:16px 20px;gap:18px;background:radial-gradient(ellipse at 90% 50%, rgba(75,232,255,0.14), transparent 55%), linear-gradient(180deg, rgba(24,62,82,0.88), rgba(12,35,48,0.94))">
        <img class="thumb" src="${ev.img}" alt="" style="width:92px;height:92px" />
        <div class="info">
          <div class="name" style="font-size:19px;color:#fde047;letter-spacing:0.4px">${esc(ev.name).toUpperCase()}</div>
          <div class="sub" style="font-size:14px;color:#eef6fa;margin:4px 0 6px 0">${esc(ev.desc)}</div>
          <div style="font-size:12.5px;color:#7fe4ff;font-weight:600">Thời gian: ${esc(ev.time)} • Quà: ${ev.rewards.join(" + ")}</div>
        </div>
        <button class="btn-gold" data-ev="${esc(ev.name)}" style="min-width:136px;height:44px;font-size:15px">THAM GIA</button>
      </div>
    `).join("");
    this.bodyEl.querySelectorAll("[data-ev]").forEach((b) => (b.onclick = () => this.onToast(`Đã ghi danh sự kiện: ${b.dataset.ev}!`)));
  }

  // =========================================================================
  // 13. CÀI ĐẶT (+ Đăng Xuất & GM Panel shortcut for Admin)
  // =========================================================================
  _renderSettings() {
    const p = this.store.state.prefs;
    const sfxPct = Math.round(p.sfxVol * 100);
    const bgmPct = Math.round(p.bgmVol * 100);
    const isAdmin = this.firebase && this.firebase.isAdmin();
    this.bodyEl.innerHTML = `
      <div class="section-card" style="padding:14px 18px;gap:11px">
        <div class="section-divider"><span>THIẾT LẬP HỆ THỐNG</span></div>
        <div class="setting-row">
          <span>Âm thanh hiệu ứng (SFX): <b id="sfx-v">${sfxPct}%</b></span>
          <input class="cyan-slider" type="range" id="set-sfx" min="0" max="100" value="${sfxPct}" style="--pct:${sfxPct}%" />
        </div>
        <div class="setting-row">
          <span>Nhạc nền (BGM): <b id="bgm-v">${bgmPct}%</b></span>
          <input class="cyan-slider" type="range" id="set-bgm" min="0" max="100" value="${bgmPct}" style="--pct:${bgmPct}%" />
        </div>
        <div class="setting-row">
          <span>Tốc độ khung hình</span>
          <div style="display:flex;gap:8px">
            <button class="btn-setting-pill ${p.fps === 30 ? "active" : ""}" data-fps="30">30 FPS</button>
            <button class="btn-setting-pill ${p.fps !== 30 ? "active" : ""}" data-fps="60">60 FPS</button>
          </div>
        </div>
        <div class="setting-row">
          <span>Joystick ảo cảm ứng dưới biển</span>
          <div style="display:flex;gap:8px">
            <button class="btn-setting-pill ${p.touchControls ? "active" : ""}" data-touch="1">BẬT</button>
            <button class="btn-setting-pill ${!p.touchControls ? "active" : ""}" data-touch="0">TẮT</button>
          </div>
        </div>
        <div class="setting-row">
          <span>Tên hiển thị (${esc(this.firebase?.username || "khách")}):</span>
          <div style="display:flex;gap:10px;flex:1;max-width:440px">
            <input class="text-input" id="set-name" maxlength="24" value="${esc(this.store.state.player_name)}" />
            <button class="btn-cyan" id="set-name-save" style="min-width:86px">LƯU</button>
          </div>
        </div>
        <div style="font-size:12px;color:#8ee4ff;text-align:center">
          PC: WASD / Mũi tên hoặc giữ chuột trái để bơi • SPACE: Lao • Q: Tự đánh | Điện thoại: Joystick trái + nút Lao/Auto phải
        </div>
        <div style="display:flex;justify-content:center;gap:12px;margin-top:4px;flex-wrap:wrap">
          <button class="btn-red-fire" id="set-reset" style="min-width:260px;height:42px;font-size:13px">ĐẶT LẠI DỮ LIỆU CHƠI THỬ (RESET)</button>
          <button class="btn-cyan-gold" id="set-logout" style="min-width:168px;height:42px;font-size:13.5px">ĐĂNG XUẤT</button>
          ${isAdmin ? `<button class="btn-gold" id="set-open-gm" style="min-width:154px;height:42px;font-size:13.5px">MỞ GM PANEL</button>` : ""}
        </div>
      </div>
    `;
    const sfxEl = this.bodyEl.querySelector("#set-sfx");
    const bgmEl = this.bodyEl.querySelector("#set-bgm");
    sfxEl.oninput = () => {
      const v = Number(sfxEl.value) / 100;
      sfxEl.style.setProperty("--pct", `${sfxEl.value}%`);
      this.store.state.prefs.sfxVol = v;
      this.bodyEl.querySelector("#sfx-v").textContent = `${sfxEl.value}%`;
      if (this.store.audio) this.store.audio.setSfxVol(v);
      this.store.save();
    };
    bgmEl.oninput = () => {
      const v = Number(bgmEl.value) / 100;
      bgmEl.style.setProperty("--pct", `${bgmEl.value}%`);
      this.store.state.prefs.bgmVol = v;
      this.bodyEl.querySelector("#bgm-v").textContent = `${bgmEl.value}%`;
      if (this.store.audio) this.store.audio.setBgmVol(v);
      this.store.save();
    };
    this.bodyEl.querySelectorAll("[data-fps]").forEach((b) => (b.onclick = () => {
      this.store.state.prefs.fps = Number(b.dataset.fps);
      this.store.save();
      this.onToast(`Đã đặt giới hạn ${b.dataset.fps} FPS!`);
      this.render();
    }));
    this.bodyEl.querySelectorAll("[data-touch]").forEach((b) => (b.onclick = () => {
      this.store.state.prefs.touchControls = b.dataset.touch === "1";
      this.store.save();
      this.render();
    }));
    this.bodyEl.querySelector("#set-name-save").onclick = () => {
      const clean = this.bodyEl.querySelector("#set-name").value.trim().slice(0, 24) || "Thợ Săn Biển";
      this.store.state.player_name = clean;
      this.store.save();
      this.onToast("Đã lưu tên hiển thị!");
    };
    this.bodyEl.querySelector("#set-reset").onclick = () => {
      this.store.resetSave();
      this.onToast("Đã đặt lại toàn bộ dữ liệu!");
      this.render();
    };
    this.bodyEl.querySelector("#set-logout").onclick = () => {
      this.firebase.logout("Đã đăng xuất khỏi tài khoản!");
    };
    const gmShortcut = this.bodyEl.querySelector("#set-open-gm");
    if (gmShortcut) gmShortcut.onclick = () => this.open("GM Panel");
  }

  // =========================================================================
  // 14. HỒ SƠ NHÂN VẬT
  // =========================================================================
  _renderProfile() {
    const st = this.store.state;
    const eff = this.store.getEffectiveStats();
    const fr = this.store.getFrameDef(st.avatar_frame);
    const expRow = this.store.data.expTable[st.level] || { expToNext: st.level * 220 };
    const needExp = expRow.expToNext || 200;
    const expPct = Math.min(100, Math.max(4, Math.round((st.exp / Math.max(1, needExp)) * 100)));
    const equippedCnt = SLOT_KEYS.filter((k) => Boolean(st.equipped_gear[k])).length;

    const ic = {
      power: `<svg class="pstat-ic" viewBox="0 0 24 24" fill="#fb923c"><path d="M13.5 2s.5 3.5-2 6c-1.5 1.5-1.5 3.5 0 5 1 1 2.5 1 3.5 0 .8-.8 1-2 1-2s2.5 2 2.5 5.2A6.5 6.5 0 1 1 6 14.5C6 10.5 9.5 6.8 13.5 2Z"/></svg>`,
      hp: `<svg class="pstat-ic" viewBox="0 0 24 24" fill="#facc15"><path d="M12 21.35 10.55 20C5.4 15.36 2 12.28 2 8.5A5.5 5.5 0 0 1 7.5 3c1.74 0 3.41.81 4.5 2.09A5.99 5.99 0 0 1 16.5 3 5.5 5.5 0 0 1 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35Z"/></svg>`,
      atk: `<svg class="pstat-ic" viewBox="0 0 24 24" fill="#fde047"><path d="M21 3 13 11l-2-2-2 2 2 2-6 6 2 2 6-6 2 2 2-2-2-2 8-8V3Z"/></svg>`,
      def: `<svg class="pstat-ic" viewBox="0 0 24 24" fill="#e5b869"><path d="M12 2 4 5v6c0 5.55 3.84 10.74 8 12 4.16-1.26 8-6.45 8-12V5l-8-3Z"/></svg>`,
      spd: `<svg class="pstat-ic" viewBox="0 0 24 24" fill="#f5d08a"><path d="M6 2h12v4l-4 5 4 5v6H6v-6l4-5-4-5V2Zm2 2v1.2L12 10l4-4.8V4H8Zm0 16h8v-1.2L12 14l-4 4.8V20Z"/></svg>`,
      crit: `<svg class="pstat-ic" viewBox="0 0 24 24" fill="#facc15"><path d="M13 2 3 14h7l-1 8 10-12h-7l1-8Z"/></svg>`,
      dodge: `<svg class="pstat-ic" viewBox="0 0 24 24" fill="#fbbf24"><path d="M13.5 5.5a2 2 0 1 0 0-4 2 2 0 0 0 0 4ZM9.8 8.9 7 23h2.1l1.8-8 2.1 2v6h2v-7.5l-2.1-2 .6-3A7.3 7.3 0 0 0 19 13v-2a5 5 0 0 1-4.3-2.4l-1-1.6a2 2 0 0 0-2.5-.8L6 8.3V13h2V9.6l1.8-.7Z"/></svg>`,
      luck: `<svg class="pstat-ic" viewBox="0 0 24 24" fill="#4ade80"><path d="M12 2a3.5 3.5 0 0 0-3.5 3.5c0 1.4.8 2.6 2 3.2A3.5 3.5 0 0 0 5.5 12c0 1.9 1.6 3.5 3.5 3.5 1.4 0 2.6-.8 3.2-2l-.7 8.5h1.5l.7-8.5c.6 1.2 1.8 2 3.3 2a3.5 3.5 0 1 0-1.5-6.7c1.2-.6 2-1.8 2-3.3A3.5 3.5 0 0 0 12 2Z"/></svg>`,
      depth: `<svg class="pach-ic" viewBox="0 0 32 32" fill="none"><path d="M16 5v20m0 0-7-7m7 7 7-7" stroke="#f5d08a" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/><path d="M8 27h16" stroke="#7dd3fc" stroke-width="2.5" stroke-linecap="round"/></svg>`,
      boss: `<svg class="pach-ic" viewBox="0 0 32 32" fill="#f5d08a"><path d="M6 12 10 6l6 4 6-4 4 6-2 4H8l-2-4Zm4 5h12v4a6 6 0 0 1-12 0v-4Zm3 1.5a1.5 1.5 0 1 0 0 3 1.5 1.5 0 0 0 0-3Zm6 0a1.5 1.5 0 1 0 0 3 1.5 1.5 0 0 0 0-3Z"/></svg>`,
    };

    this.bodyEl.innerHTML = `
      <div class="profile-split">
        <div class="ornate-card profile-left-card">
          <div class="profile-avatar-stage ${fr.cssClass}" id="prof-go-av-1" title="Nhấn để đổi Avatar">
            <img src="${this.store.getAvatarImg()}" alt="Avatar" />
            <span class="avatar-edit-fab">${SVG_PEN}</span>
          </div>
          <div>
            <div class="profile-name-row">
              <span>${esc(st.player_name)}</span>
              <button class="inline-pen-btn" id="prof-pen-name" title="Chỉnh tên hiển thị">${SVG_PEN}</button>
            </div>
            <div class="profile-uid">TK: ${esc(this.firebase?.username || "guest")} • ID: ${esc(st.player_uid || "882491")}</div>
          </div>
          <div class="profile-title-pill">${esc(st.equipped_title || "Thợ Săn Tân Thủ")}</div>
          <div class="profile-guild-line">
            <img src="assets/ui/icons/nav_guild.png?v=9" style="width:20px;height:20px" alt="" />
            <span>Bang hội: ${esc(st.guild_name || "Chưa gia nhập")}</span>
          </div>
          <div class="profile-exp-track">
            <div class="profile-exp-fill" style="width:${expPct}%"></div>
            <span class="profile-exp-txt">${formatNum(st.exp)} / ${formatNum(needExp)} EXP</span>
          </div>
          <button class="btn-gold full" id="prof-go-av-2" style="height:42px;font-size:14.5px">ĐỔI AVATAR</button>
        </div>

        <div class="profile-right-col">
          <div class="section-card">
            <div class="profile-box-title">CHỈ SỐ CHIẾN ĐẤU</div>
            <div class="pstat-grid">
              <div class="pstat-pill">${ic.power}<span>Lực chiến: <b>${formatNum(eff.power)}</b></span></div>
              <div class="pstat-pill">${ic.hp}<span>HP: <b>${formatNum(eff.hp)}</b></span></div>
              <div class="pstat-pill">${ic.atk}<span>ATK: <b>${formatNum(eff.atk)}</b></span></div>
              <div class="pstat-pill">${ic.def}<span>DEF: <b>${formatNum(eff.def)}</b></span></div>
              <div class="pstat-pill">${ic.spd}<span>Tốc độ: <b>${eff.spd}</b></span></div>
              <div class="pstat-pill">${ic.crit}<span>CRIT: <b>${eff.crit.toFixed(0)}%</b></span></div>
              <div class="pstat-pill">${ic.dodge}<span>Né: <b>${eff.dodge.toFixed(0)}%</b></span></div>
              <div class="pstat-pill">${ic.luck}<span>May mắn: <b>${eff.luck.toFixed(0)}%</b></span></div>
            </div>
          </div>

          <div class="section-card">
            <div class="profile-box-title">THÀNH TÍCH SINH TỒN</div>
            <div class="pach-grid">
              <div class="pach-card">
                <img class="pach-ic" src="assets/ui/icons/nav_rank.png?v=9" alt="" />
                <div>
                  <div class="pach-lbl">Điểm cao nhất</div>
                  <div class="pach-val">${formatNum(st.best_score)}</div>
                </div>
              </div>
              <div class="pach-card">
                ${ic.depth}
                <div>
                  <div class="pach-lbl">Độ sâu tối đa</div>
                  <div class="pach-val">${formatNum(st.max_depth_m || 0)}m</div>
                </div>
              </div>
              <div class="pach-card">
                ${ic.boss}
                <div>
                  <div class="pach-lbl">Boss đã hạ</div>
                  <div class="pach-val">${st.bosses_defeated.length} / 7</div>
                </div>
              </div>
              <div class="pach-card">
                <img class="pach-ic" src="assets/ui/starfish_painted.png?v=9" alt="" />
                <div>
                  <div class="pach-lbl">Sao biển</div>
                  <div class="pach-val">${st.starfish_total} / 120</div>
                </div>
              </div>
            </div>
          </div>

          <div class="section-card">
            <div class="profile-box-title">TỔNG QUAN</div>
            <div class="profile-overview-row">
              <div class="profile-ov-metrics">
                <span style="display:inline-flex;align-items:center;gap:6px">
                  <img src="assets/ui/icons/nav_fish.png?v=9" style="width:22px;height:22px" alt="" />
                  Cá sở hữu: <b>${st.owned_fish.length} / ${this.store.data.playerFish.length}</b>
                </span>
                <span style="color:#456e83">|</span>
                <span style="display:inline-flex;align-items:center;gap:6px">
                  <img src="assets/ui/icons/nav_equipment.png?v=9" style="width:22px;height:22px" alt="" />
                  Trang bị: <b>${equippedCnt} / 6 ô (+${eff.minStar})</b>
                </span>
              </div>
              <div style="display:flex;gap:8px">
                <button class="btn-cyan-gold" id="prof-toggle-rename" style="min-width:110px;height:36px">CHỈNH TÊN</button>
                <button class="btn-red-fire" id="prof-logout-btn" style="padding:6px 14px;height:36px">ĐĂNG XUẤT</button>
              </div>
            </div>
            ${this.profileRenaming ? `
              <div class="profile-rename-bar">
                <input class="text-input" id="prof-name-in" maxlength="24" value="${esc(st.player_name)}" placeholder="Nhập tên thợ săn mới..." />
                <button class="btn-gold" id="prof-name-ok" style="height:40px">LƯU TÊN</button>
                <button class="btn-tab" id="prof-name-cancel" style="height:40px">HỦY</button>
              </div>
            ` : ""}
          </div>
        </div>
      </div>
    `;

    this.bodyEl.querySelector("#prof-go-av-1").onclick = () => this.open("Đổi Avatar");
    this.bodyEl.querySelector("#prof-go-av-2").onclick = () => this.open("Đổi Avatar");
    this.bodyEl.querySelector("#prof-logout-btn").onclick = () => this.firebase.logout("Đã đăng xuất khỏi tài khoản!");
    const toggleRename = () => { this.profileRenaming = !this.profileRenaming; this.render(); };
    this.bodyEl.querySelector("#prof-pen-name").onclick = toggleRename;
    this.bodyEl.querySelector("#prof-toggle-rename").onclick = toggleRename;
    const saveBtn = this.bodyEl.querySelector("#prof-name-ok");
    const cancelBtn = this.bodyEl.querySelector("#prof-name-cancel");
    const inp = this.bodyEl.querySelector("#prof-name-in");
    if (saveBtn && inp) {
      inp.focus();
      const doSave = () => {
        const clean = inp.value.trim().slice(0, 24) || "Thợ Săn Biển";
        this.store.state.player_name = clean;
        this.profileRenaming = false;
        this.store.save();
        this.onToast(`Đã đổi tên thành: ${clean}!`);
        this.render();
      };
      saveBtn.onclick = doSave;
      inp.onkeydown = (e) => { if (e.key === "Enter") doSave(); };
    }
    if (cancelBtn) cancelBtn.onclick = () => { this.profileRenaming = false; this.render(); };
  }

  // =========================================================================
  // 15. ĐỔI AVATAR & KHUNG VIỀN
  // =========================================================================
  _renderAvatarPicker() {
    const st = this.store.state;
    const unlockedAvs = st.unlocked_avatars || [];
    const unlockedFrs = st.unlocked_frames || [];
    const activeFrameDef = this.store.getFrameDef(st.avatar_frame);

    let mainHtml = "";
    if (this.avatarTab === 0) {
      const selAv = this.store.getAvatarDef(this.previewAvatarId);
      const isUnlocked = unlockedAvs.includes(selAv.id);
      const isEquipped = st.avatar_id === selAv.id;

      const gridHtml = this.store.avatarDefs.map((av) => {
        const own = unlockedAvs.includes(av.id);
        const cur = st.avatar_id === av.id;
        const sel = selAv.id === av.id;
        return `
          <button class="avatar-cell ${sel ? "selected" : ""} ${own ? "" : "locked"}" data-pick-av="${av.id}">
            ${cur ? `<span class="av-used-tag">ĐANG DÙNG</span>` : ""}
            ${own ? "" : `<span class="av-lock-badge">${SVG_LOCK}</span>`}
            <img src="${this.store.getAvatarImg(av.id)}" alt="${esc(av.name)}" />
            <span class="av-name">${esc(av.name)}</span>
          </button>
        `;
      }).join("");

      mainHtml = `
        <div class="avatar-picker-split">
          <div class="avatar-grid-wrap">${gridHtml}</div>
          <div class="ornate-card avatar-preview-card">
            <img class="${activeFrameDef.cssClass}" src="${this.store.getAvatarImg(selAv.id)}" alt="${esc(selAv.name)}" />
            <div>
              <div style="font-size:19px;font-weight:800;color:#fff;margin-bottom:6px">${esc(selAv.name)}</div>
              <span class="av-status-pill ${isUnlocked ? "ok" : "locked"}">
                ${isEquipped ? "Đang sử dụng" : isUnlocked ? "Đã mở khóa" : `Mở khóa: ${formatNum(selAv.unlockCost)} Vàng`}
              </span>
              <div style="font-size:12.5px;color:#b8d4e3;margin-top:8px">Khung: ${esc(selAv.frame)}</div>
            </div>
            <div class="av-preview-actions">
              <button class="btn-gold" id="av-confirm-btn" ${isEquipped ? "disabled" : ""} style="height:42px;font-size:14px">
                ${isEquipped ? "ĐANG DÙNG" : isUnlocked ? "SỬ DỤNG" : "MỞ KHÓA"}
              </button>
              <button class="btn-cyan-gold" id="av-cancel-btn" style="height:42px;font-size:14px">HỦY</button>
            </div>
          </div>
        </div>
      `;
    } else {
      const selFr = this.store.getFrameDef(this.previewFrameId);
      const isUnlocked = unlockedFrs.includes(selFr.id);
      const isEquipped = st.avatar_frame === selFr.id;
      const curAvSrc = this.store.getAvatarImg(st.avatar_id);

      const frameGrid = this.store.frameDefs.map((fr) => {
        const own = unlockedFrs.includes(fr.id);
        const cur = st.avatar_frame === fr.id;
        const sel = selFr.id === fr.id;
        return `
          <button class="frame-cell ${sel ? "selected" : ""}" data-pick-fr="${fr.id}">
            ${cur ? `<span class="av-used-tag">ĐANG DÙNG</span>` : ""}
            ${own ? "" : `<span class="av-lock-badge">${SVG_LOCK}</span>`}
            <img class="${fr.cssClass}" src="${curAvSrc}" alt="${esc(fr.name)}" />
            <span style="font-size:12.5px;font-weight:800;color:#fff">${esc(fr.name)}</span>
            <span style="font-size:10.5px;color:#9cc2d6">${own ? "Đã sở hữu" : `${formatNum(fr.unlockCost)} Vàng`}</span>
          </button>
        `;
      }).join("");

      mainHtml = `
        <div class="avatar-picker-split">
          <div class="frame-grid-3x2">${frameGrid}</div>
          <div class="ornate-card avatar-preview-card">
            <img class="${selFr.cssClass}" src="${curAvSrc}" alt="${esc(selFr.name)}" />
            <div>
              <div style="font-size:18px;font-weight:800;color:#fff;margin-bottom:6px">${esc(selFr.name)}</div>
              <span class="av-status-pill ${isUnlocked ? "ok" : "locked"}">
                ${isEquipped ? "Đang trang bị" : isUnlocked ? "Đã mở khóa" : `Mở khóa: ${formatNum(selFr.unlockCost)} Vàng`}
              </span>
              <div style="font-size:12px;color:#b8d4e3;margin-top:8px;line-height:1.4">${esc(selFr.desc)}</div>
            </div>
            <div class="av-preview-actions">
              <button class="btn-gold" id="fr-confirm-btn" ${isEquipped ? "disabled" : ""} style="height:42px;font-size:14px">
                ${isEquipped ? "ĐANG DÙNG" : isUnlocked ? "SỬ DỤNG" : "MỞ KHÓA"}
              </button>
              <button class="btn-cyan-gold" id="av-cancel-btn" style="height:42px;font-size:14px">HỦY</button>
            </div>
          </div>
        </div>
      `;
    }

    this.bodyEl.innerHTML = `
      <div class="tab-bar">
        <button class="btn-tab ${this.avatarTab === 0 ? "active-gold" : ""}" data-avtab="0" style="min-width:166px;height:38px;font-size:13.5px">AVATAR (${this.store.avatarDefs.length})</button>
        <button class="btn-tab ${this.avatarTab === 1 ? "active-gold" : ""}" data-avtab="1" style="min-width:166px;height:38px;font-size:13.5px">KHUNG VIỀN</button>
      </div>
      ${mainHtml}
    `;

    this.bodyEl.querySelectorAll("[data-avtab]").forEach((b) => (b.onclick = () => { this.avatarTab = Number(b.dataset.avtab); this.render(); }));
    this.bodyEl.querySelectorAll("[data-pick-av]").forEach((b) => (b.onclick = () => { this.previewAvatarId = b.dataset.pickAv; this.render(); }));
    this.bodyEl.querySelectorAll("[data-pick-fr]").forEach((b) => (b.onclick = () => { this.previewFrameId = b.dataset.pickFr; this.render(); }));
    const avBtn = this.bodyEl.querySelector("#av-confirm-btn");
    if (avBtn) avBtn.onclick = () => { this.onToast(this.store.selectOrUnlockAvatar(this.previewAvatarId).msg); this.render(); };
    const frBtn = this.bodyEl.querySelector("#fr-confirm-btn");
    if (frBtn) frBtn.onclick = () => { this.onToast(this.store.selectOrUnlockFrame(this.previewFrameId).msg); this.render(); };
    const cancelBtn = this.bodyEl.querySelector("#av-cancel-btn");
    if (cancelBtn) cancelBtn.onclick = () => this.open("Hồ sơ");
  }

  // =========================================================================
  // 16. GM PANEL (ADMIN ONLY: Quà Toàn Server, Chặn/Xóa TK, Xóa Chat)
  // =========================================================================
  _renderGmPanel() {
    if (!this.firebase || !this.firebase.isAdmin()) {
      this.bodyEl.innerHTML = `<div style="text-align:center;color:#fca5a5;padding:40px">Không có quyền truy cập GM Panel!</div>`;
      return;
    }
    const tabs = ["QUÀ TOÀN SERVER", "QUẢN LÝ TÀI KHOẢN", "QUẢN LÝ CHAT"];
    if (this.gmTab > 2) this.gmTab = 0;
    this.bodyEl.innerHTML = `
      <div class="tab-bar">
        ${tabs.map((t, i) => `<button class="btn-tab ${this.gmTab === i ? "active-gold" : ""}" data-gmtab="${i}" style="min-width:186px;height:36px">${t}</button>`).join("")}
      </div>
      <div id="gm-stage" style="display:flex;flex-direction:column;gap:10px;flex:1">
        <div style="text-align:center;color:#8ee4ff;padding:20px">Đang đồng bộ dữ liệu Quản Trị Viên...</div>
      </div>
    `;
    this.bodyEl.querySelectorAll("[data-gmtab]").forEach((b) => (b.onclick = () => {
      this.gmTab = Number(b.dataset.gmtab);
      this.render();
    }));

    const stage = this.bodyEl.querySelector("#gm-stage");
    if (this.gmTab === 0) {
      stage.innerHTML = `
        <div class="ornate-card section-card" style="padding:18px 22px;gap:12px">
          <div class="section-divider"><span>PHÁT QUÀ VÀNG &amp; KIM CƯƠNG TOÀN SERVER</span></div>
          <div style="font-size:13px;color:#9ee8ff;text-align:center">Mọi tài khoản (kể cả đang online hoặc đăng nhập sau) sẽ tự động nhận đủ Vàng &amp; Kim Cương và thấy thông báo trên Kênh Hệ Thống!</div>
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px">
            <div class="auth-field">
              <label>Số Vàng tặng mỗi người</label>
              <input class="text-input" id="gm-gift-gold" type="number" min="0" value="50000" />
            </div>
            <div class="auth-field">
              <label>Số Kim Cương tặng mỗi người</label>
              <input class="text-input" id="gm-gift-gems" type="number" min="0" value="200" />
            </div>
          </div>
          <div class="auth-field">
            <label>Lời nhắn thông báo toàn server</label>
            <input class="text-input" id="gm-gift-msg" maxlength="160" value="Admin tặng quà tri ân toàn server Vực Thẳm Sinh Tồn!" />
          </div>
          <div style="display:flex;justify-content:center;margin-top:4px">
            <button class="btn-gold-oct lg" id="gm-send-gift" style="min-width:300px;height:48px">TẶNG QUÀ TOÀN SERVER</button>
          </div>
        </div>
      `;
      stage.querySelector("#gm-send-gift").onclick = async () => {
        const g = Number(stage.querySelector("#gm-gift-gold").value || 0);
        const k = Number(stage.querySelector("#gm-gift-gems").value || 0);
        const m = stage.querySelector("#gm-gift-msg").value;
        const res = await this.firebase.adminBroadcastServerGift(g, k, m);
        this.onToast(res.msg);
        this.render();
      };
    } else if (this.gmTab === 1) {
      this.firebase.adminListAccounts().then((accs) => {
        if (!stage) return;
        const now = this.store.nowUnix();
        stage.innerHTML = `
          <div class="section-card">
            <div class="section-divider"><span>DANH SÁCH TÀI KHOẢN (${accs.length}) — TẶNG QUÀ / CHẶN PHÚT / XÓA TK</span></div>
            ${accs.map((a, i) => {
              const isAdm = a.username === "admin" || a.role === "admin";
              const remBan = a.banned_until && a.banned_until > now ? Math.ceil((a.banned_until - now) / 60) : 0;
              return `
                <div class="gm-acc-row">
                  <div style="min-width:220px;flex:1">
                    <div style="font-size:14px;font-weight:800;color:${isAdm ? "#fde047" : "#fff"}">
                      ${esc(a.username)} (${esc(a.player_name)})
                      ${isAdm ? `<span class="gm-badge approved">ADMIN</span>` : remBan > 0 ? `<span class="gm-badge banned">CHẶN: ${remBan} PHÚT</span>` : `<span class="gm-badge approved">HOẠT ĐỘNG</span>`}
                    </div>
                    <div style="font-size:11.5px;color:#b8d4e3">
                      LV.${a.level || 1} • Vàng: ${formatNum(a.gold || 0)} • KC: ${formatNum(a.gems || 0)} • Kỷ lục: ${formatNum(a.best_score || 0)}
                    </div>
                  </div>
                  <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap">
                    <input class="gm-mini-in" id="gm-g-${i}" type="number" placeholder="Vàng" value="10000" title="Vàng tặng" />
                    <input class="gm-mini-in" id="gm-k-${i}" type="number" placeholder="KC" value="100" title="KC tặng" />
                    <button class="btn-green-gold" data-gm-grant="${i}" style="padding:5px 10px;font-size:11px">TẶNG</button>
                    ${!isAdm ? `
                      <input class="gm-mini-in" id="gm-b-${i}" type="number" min="1" value="30" style="width:58px" title="Số phút chặn" />
                      <button class="btn-gold" data-gm-ban="${i}" style="padding:5px 10px;font-size:11px">CHẶN (P)</button>
                      ${remBan > 0 ? `<button class="btn-cyan" data-gm-unban="${i}" style="padding:5px 9px;font-size:11px">GỠ</button>` : ""}
                      <button class="btn-red-fire" data-gm-del="${i}" style="padding:5px 10px;font-size:11px">XÓA TK</button>
                    ` : ""}
                  </div>
                </div>
              `;
            }).join("")}
          </div>
        `;
        stage.querySelectorAll("[data-gm-grant]").forEach((b) => (b.onclick = async () => {
          const i = Number(b.dataset.gmGrant);
          const a = accs[i];
          const g = Number(stage.querySelector(`#gm-g-${i}`).value || 0);
          const k = Number(stage.querySelector(`#gm-k-${i}`).value || 0);
          const res = await this.firebase.adminGrantAccount(a.uid, a.username, g, k);
          this.onToast(res.msg);
          this.render();
        }));
        stage.querySelectorAll("[data-gm-ban]").forEach((b) => (b.onclick = async () => {
          const i = Number(b.dataset.gmBan);
          const a = accs[i];
          const mins = Number(stage.querySelector(`#gm-b-${i}`).value || 30);
          const res = await this.firebase.adminBanAccount(a.uid, a.username, mins, `Bị Admin khóa ${mins} phút`);
          this.onToast(res.msg);
          this.render();
        }));
        stage.querySelectorAll("[data-gm-unban]").forEach((b) => (b.onclick = async () => {
          const a = accs[Number(b.dataset.gmUnban)];
          const res = await this.firebase.adminBanAccount(a.uid, a.username, 0, "");
          this.onToast(res.msg);
          this.render();
        }));
        stage.querySelectorAll("[data-gm-del]").forEach((b) => (b.onclick = async () => {
          const a = accs[Number(b.dataset.gmDel)];
          const res = await this.firebase.adminDeleteAccount(a.uid, a.username);
          this.onToast(res.msg);
          this.render();
        }));
      });
    } else {
      const channels = ["Thế Giới", "Bang Hội", "Hệ Thống", "Riêng"];
      const msgs = this.store.chatMessages[this.chatChannel] || [];
      stage.innerHTML = `
        <div class="section-card">
          <div class="section-divider"><span>QUẢN LÝ &amp; XÓA TIN NHẮN KÊNH CHAT</span></div>
          <div class="tab-bar">
            ${channels.map((ch) => `<button class="btn-tab ${this.chatChannel === ch ? "active-cyan" : ""}" data-gmch="${ch}">${ch}</button>`).join("")}
            <button class="btn-red-fire" id="gm-wipe-ch" style="padding:6px 14px;font-size:12px">XÓA SẠCH KÊNH [${this.chatChannel.toUpperCase()}]</button>
          </div>
          ${msgs.length === 0 ? `<div style="text-align:center;color:#9fc2d4;padding:18px">Kênh [${this.chatChannel}] đang trống.</div>` : msgs.map((m, i) => `
            <div class="gm-acc-row">
              <div style="flex:1;min-width:0">
                <div style="font-size:13px;font-weight:800;color:#7fe4ff">${esc(m.sender)}</div>
                <div style="font-size:12.5px;color:#e6f4fa">${esc(m.text)}</div>
              </div>
              <button class="btn-red-fire" data-gm-delm="${i}" data-gm-delid="${esc(m.id || "")}" style="padding:5px 12px;font-size:11.5px">XÓA</button>
            </div>
          `).join("")}
        </div>
      `;
      stage.querySelectorAll("[data-gmch]").forEach((b) => (b.onclick = () => { this.chatChannel = b.dataset.gmch; this.render(); }));
      stage.querySelector("#gm-wipe-ch").onclick = async () => {
        const res = await this.firebase.adminClearChatChannel(this.chatChannel);
        this.onToast(res.msg);
        this.render();
      };
      stage.querySelectorAll("[data-gm-delm]").forEach((b) => (b.onclick = async () => {
        const res = await this.firebase.adminDeleteChatMessage(b.dataset.gmDelid, this.chatChannel, Number(b.dataset.gmDelm));
        this.onToast(res.msg);
        this.render();
      }));
    }
  }
}
