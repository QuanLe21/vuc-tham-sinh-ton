// Complete GameData, SaveManager, EconomyService & SocialService (100% locked v1.0 balance rules)
export const SAFE_FLOORS = [];
export const SALVAGE_BY_TIER = { 1: 5, 2: 6, 3: 7, 4: 8, 5: 9, 6: 9, 7: 10 };
export const SLOT_KEYS = ["weapon", "armor", "head", "tail", "eye", "relic"];
export const SLOT_LABELS = {
  weapon: "Vũ Khí",
  armor: "Giáp",
  head: "Mão",
  tail: "Vây",
  eye: "Ngọc",
  relic: "Ấn",
};
export const DEATH_SCORE_KEEP_RATIO = 0.60;
export const MAX_CHEST_SLOTS = 4;
export const MAX_ACTIVE_OPEN_CHESTS = 1;
export const MAX_FRIENDS = 50;
export const MAX_INVENTORY_SLOTS = 50;
export const MAX_TANK_FISH = 3;
export const TANK_DECAY_SEC_PER_PCT = 15; // Every 15s without cleaning, tank drops 1% cleanliness & yellows!
export const GUILD_CREATE_COST = 5000;
export const CRAFT_STONE_COST = 50;
export const MERGE_STONE_RATIO = 10;
export const MAP_WIDTH = 12000;
export const MAP_HEIGHT = 4000;
const SAVE_KEY_PREFIX = "vtst_save_v3_";

export const GUILD_AVATARS = [
  { id: "guild_01", name: "Thủy Kiếm Hoàng Kim", img: "assets/ui/guild/guild_01.png?v=13" },
  { id: "guild_02", name: "Bạch Tuộc Cổ Đại", img: "assets/ui/guild/guild_02.png?v=13" },
  { id: "guild_03", name: "Thanh Long Biển Sâu", img: "assets/ui/guild/guild_03.png?v=13" },
  { id: "guild_04", name: "Hải Tặc Đầu Lâu", img: "assets/ui/guild/guild_04.png?v=13" },
  { id: "guild_05", name: "Mỏ Neo Thiên Sứ", img: "assets/ui/guild/guild_05.png?v=13" },
  { id: "guild_06", name: "Đinh Ba Sóng Thần", img: "assets/ui/guild/guild_06.png?v=13" },
  { id: "guild_07", name: "Cá Mập Chiến Hạm", img: "assets/ui/guild/guild_07.png?v=13" },
  { id: "guild_08", name: "Thần Quy Lục Bảo", img: "assets/ui/guild/guild_08.png?v=13" },
  { id: "guild_09", name: "Huyết Mập Bạc", img: "assets/ui/guild/guild_09.png?v=13" },
  { id: "guild_10", name: "Ngọc Trai Vương Miện", img: "assets/ui/guild/guild_10.png?v=13" },
  { id: "guild_11", name: "Xà Long Đinh Ba", img: "assets/ui/guild/guild_11.png?v=13" },
  { id: "guild_12", name: "Cá Voi Sát Thủ", img: "assets/ui/guild/guild_12.png?v=13" },
  { id: "guild_13", name: "Xoáy Nước Cổ Ngữ", img: "assets/ui/guild/guild_13.png?v=13" },
  { id: "guild_14", name: "Trân Châu Hoàng Gia", img: "assets/ui/guild/guild_14.png?v=13" },
  { id: "guild_15", name: "Phượng Hoàng Lửa Biển", img: "assets/ui/guild/guild_15.png?v=13" },
  { id: "guild_16", name: "Hải Mã Hoàng Kim", img: "assets/ui/guild/guild_16.png?v=13" },
];

export const SAMPLE_GUILDS = [
  { name: "Hải Tặc Đại Dương", avatar: "guild_01", slogan: "Săn Boss Bang hằng tuần, đoàn kết chinh phục đại dương! Buff +5% Vàng & EXP!", mode: "Tự Do", reqLevel: 1, members: 32, maxMembers: 40, power: 185400 },
  { name: "Long Tộc Vực Sâu", avatar: "guild_03", slogan: "Quy tụ thợ săn tầng 3,000m — hỗ trợ nhau đúc Set Bậc 5–7!", mode: "Tự Do", reqLevel: 1, members: 27, maxMembers: 40, power: 152800 },
  { name: "Bạch Tuộc Hoàng Kim", avatar: "guild_02", slogan: "Chuyên săn rương ẩn & Boss Bậc 6–7 mỗi tối!", mode: "Cần Duyệt", reqLevel: 5, members: 36, maxMembers: 40, power: 218900 },
  { name: "Phượng Hoàng Lửa Biển", avatar: "guild_15", slogan: "Chiến hữu thân thiện, chia sẻ bí kíp đập 15 Sao!", mode: "Tự Do", reqLevel: 1, members: 19, maxMembers: 40, power: 98400 },
];

export const RESONANCE_TIERS = [
  { tier: 0, reqStar: 0, maxStar: 2, badge: "FULL SET +0", banner: "CỘNG HƯỞNG SET +0", frameLabel: "+0 Cơ bản", bonusPct: 0, statText: "+0% HP | +0% ATK", cls: "res-t0", color: "#a4becd", glow: "rgba(120, 175, 200, 0.25)" },
  { tier: 1, reqStar: 3, maxStar: 5, badge: "FULL SET +3", banner: "CỘNG HƯỞNG SET +3", frameLabel: "+3 Đồng", bonusPct: 5, statText: "+5% Toàn Chỉ Số", cls: "res-t3", color: "#f6be78", glow: "rgba(246, 174, 88, 0.42)" },
  { tier: 2, reqStar: 6, maxStar: 8, badge: "FULL SET +6", banner: "CỘNG HƯỞNG SET +6", frameLabel: "+6 Bạc", bonusPct: 12, statText: "+12% Toàn Chỉ Số", cls: "res-t6", color: "#c2ecff", glow: "rgba(130, 224, 255, 0.48)" },
  { tier: 3, reqStar: 9, maxStar: 11, badge: "FULL SET +9", banner: "CỘNG HƯỞNG SET +9", frameLabel: "+9 Vàng", bonusPct: 22, statText: "+22% Toàn Chỉ Số", cls: "res-t9", color: "#ffe26a", glow: "rgba(255, 214, 72, 0.54)" },
  { tier: 4, reqStar: 12, maxStar: 14, badge: "FULL SET +12", banner: "CỘNG HƯỞNG SET +12", frameLabel: "+12 Tử Kim", bonusPct: 35, statText: "+35% Toàn Chỉ Số", cls: "res-t12", color: "#e4a4ff", glow: "rgba(204, 118, 255, 0.56)" },
  { tier: 5, reqStar: 15, maxStar: 15, badge: "FULL SET +15", banner: "CỘNG HƯỞNG SET +15", frameLabel: "+15 Tối Cao", bonusPct: 55, statText: "+55% Toàn Chỉ Số", cls: "res-t15", color: "#fff5b8", glow: "rgba(255, 236, 138, 0.68)" },
];

export function getResonanceTierInfo(minStar) {
  const s = Math.max(0, Math.min(15, Number(minStar) || 0));
  if (s >= 15) return RESONANCE_TIERS[5];
  if (s >= 12) return RESONANCE_TIERS[4];
  if (s >= 9) return RESONANCE_TIERS[3];
  if (s >= 6) return RESONANCE_TIERS[2];
  if (s >= 3) return RESONANCE_TIERS[1];
  return RESONANCE_TIERS[0];
}

export const CHAT_EMOJIS = [
  "🦈", "🐠", "🐋", "🐙", "🐉", "🦀", "⭐", "🌊",
  "⚔️", "🛡️", "👑", "💎", "💰", "🎁", "🔥", "⚡",
  "😀", "😂", "😎", "😍", "🥳", "🤝", "👍", "👏",
  "❤️", "💪", "🏆", "✨", "😱", "😭", "🙏", "🎉",
];

export const CHAT_QUICK_STICKERS = [
  "🦈 Săn Boss không?",
  "⚔️ Vào vực sâu!",
  "💎 Đúc Set thôi!",
  "🔥 Đập sao 15★!",
  "🤝 Cảm ơn nhé!",
  "🏆 Quá đỉnh!",
];

function nowHHMM() {
  const d = new Date();
  return `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
}

export const SHOP_GOLD_PACKS = [
  { id: "gold_10k", name: "Túi 10,000 Vàng", gold: 10000, cost: 40, badge: "", desc: "Cộng thẳng vào ví" },
  { id: "gold_30k", name: "Túi 30,000 Vàng", gold: 30000, cost: 108, badge: "x3", desc: "Tiết kiệm 10% KC" },
];

export const SHOP_FOOD_PACKS = [
  { id: "food_10", name: "Gói 10 Thức Ăn Cá", food: 10, currency: "gold", cost: 500, badge: "x10", img: "assets/ui/tank/tank_feed.png?v=13", desc: "Tôm khô dinh dưỡng cho cá (+18% Độ no/lần)" },
  { id: "food_30", name: "Hũ 30 Thức Ăn Cá", food: 30, currency: "gold", cost: 1350, badge: "x30", img: "assets/ui/tank/tank_feed.png?v=13", desc: "Tiết kiệm 10% Vàng — chăm đàn cá mỗi ngày" },
  { id: "food_100", name: "Thùng 100 Thức Ăn VIP", food: 100, currency: "gold", cost: 4000, badge: "x100", img: "assets/ui/tank/tank_feed.png?v=13", desc: "Tiết kiệm 20% Vàng — nuôi đầy 3 cá thả ga" },
  { id: "food_250_kc", name: "Kho 250 Thức Ăn Hải Vương", food: 250, currency: "gems", cost: 25, badge: "x250", img: "assets/ui/tank/tank_feed.png?v=13", desc: "Siêu gói 250 phần thức ăn cho thợ săn bận rộn" },
];

export const SHOP_CHEST_PACKS = [
  { tier: 1, name: "Rương Gỗ Bậc 1", cost: 25, cls: "btn-gold" },
  { tier: 2, name: "Rương Đồng Bậc 2", cost: 55, cls: "btn-gold" },
  { tier: 3, name: "Rương Bạc Bậc 3", cost: 95, cls: "btn-gold" },
  { tier: 4, name: "Rương Vàng Bậc 4", cost: 150, cls: "btn-gold" },
  { tier: 5, name: "Rương Huyền Thuật Bậc 5", cost: 220, cls: "btn-green-gold" },
  { tier: 6, name: "Rương Thần Thoại Bậc 6", cost: 340, cls: "btn-green-gold" },
  { tier: 7, name: "Rương Tối Cao Bậc 7", cost: 520, cls: "btn-cyan-gold" },
];

export const SHOP_STONE_PACKS = [
  { tier: 1, qty: 20, name: "20 Đá Hải Tinh B1", cost: 45, cls: "btn-green-gold" },
  { tier: 2, qty: 10, name: "10 Đá Hải Tinh B2", cost: 120, cls: "btn-green-gold" },
  { tier: 3, qty: 5, name: "5 Đá Hải Tinh B3", cost: 220, cls: "btn-green-gold" },
  { tier: 4, qty: 3, name: "3 Đá Hải Tinh B4", cost: 360, cls: "btn-cyan-gold" },
  { tier: 5, qty: 2, name: "2 Đá Hải Tinh B5", cost: 540, cls: "btn-cyan-gold" },
  { tier: 6, qty: 1, name: "1 Đá Hải Tinh B6", cost: 720, cls: "btn-gold" },
  { tier: 7, qty: 1, name: "1 Đá Hải Tinh B7", cost: 1100, cls: "btn-gold" },
];

export function formatNum(n) {
  const num = Math.round(Number(n) || 0);
  return num.toLocaleString("en-US");
}

export function formatDuration(sec) {
  const s = Math.max(0, Math.floor(sec));
  const d = Math.floor(s / 86400);
  const h = Math.floor((s % 86400) / 3600);
  const m = Math.floor((s % 3600) / 60);
  const r = s % 60;
  if (d > 0) return `${d}d ${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}:${String(r).padStart(2, "0")}`;
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}:${String(r).padStart(2, "0")}`;
}

export function calcDamage(atk, def, armorPenPct = 0, flankBonus = false) {
  const defEff = Math.max(0, def * (1 - armorPenPct / 100));
  const base = atk * (atk / Math.max(1, atk + 1.15 * defEff));
  return Math.max(1, Math.round(base * (flankBonus ? 1.2 : 1.0)));
}

export function getSafeFloor(_curStar) {
  return 0;
}

export const STAR_FRAME_TIERS = [
  { tier: 0, minStar: 0, maxStar: 2, label: "Cấp 0 → 2", badge: "Viền Mặc Định", short: "Mặc Định", color: "#9fb6c6", img: "assets/ui/frames/slot_star_0.svg", note: "Viền cơ bản" },
  { tier: 1, minStar: 3, maxStar: 5, label: "Cấp 3 → 5", badge: "Viền +3 Đồng", short: "+3 Đồng", color: "#e8a26b", img: "assets/ui/frames/slot_star_1.svg", note: "Mốc viền Đồng" },
  { tier: 2, minStar: 6, maxStar: 8, label: "Cấp 6 → 8", badge: "Viền +6 Bạc", short: "+6 Bạc", color: "#d8ebf8", img: "assets/ui/frames/slot_star_2.svg", note: "Mốc viền Bạc" },
  { tier: 3, minStar: 9, maxStar: 11, label: "Cấp 9 → 11", badge: "Viền +9 Vàng", short: "+9 Vàng", color: "#ffd24d", img: "assets/ui/frames/slot_star_3.svg", note: "Mốc viền Vàng" },
  { tier: 4, minStar: 12, maxStar: 14, label: "Cấp 12 → 14", badge: "Viền +12 Tử Kim", short: "+12 Tử Kim", color: "#dfa1ff", img: "assets/ui/frames/slot_star_4.svg", note: "Mốc viền Tử Kim" },
  { tier: 5, minStar: 15, maxStar: 15, label: "Cấp 15", badge: "Viền +15 Tối Cao", short: "+15 Tối Cao", color: "#fff3a6", img: "assets/ui/frames/slot_star_5.svg", note: "Đỉnh cao 15★" },
];

export function getStarFrameInfo(star) {
  const s = Math.max(0, Math.min(15, Number(star) || 0));
  if (s >= 15) return STAR_FRAME_TIERS[5];
  if (s >= 12) return STAR_FRAME_TIERS[4];
  if (s >= 9) return STAR_FRAME_TIERS[3];
  if (s >= 6) return STAR_FRAME_TIERS[2];
  if (s >= 3) return STAR_FRAME_TIERS[1];
  return STAR_FRAME_TIERS[0];
}

export class GameStore {
  constructor(rawData, audio = null) {
    this.data = rawData;
    this.audio = audio;
    this.serverOffsetSec = 0;
    this.accountKey = "guest";
    this.listeners = new Set();

    // Fast lookup indexes
    this.playerById = new Map(rawData.playerFish.map((f) => [f.id, f]));
    this.monsterById = new Map(rawData.monsterFish.map((m) => [m.id, m]));
    this.monstersByTier = new Map();
    for (const m of rawData.monsterFish) {
      if (!this.monstersByTier.has(m.tier)) this.monstersByTier.set(m.tier, []);
      this.monstersByTier.get(m.tier).push(m);
    }
    this.pieceById = new Map(rawData.equipmentPieces.map((p) => [p.id, p]));
    this.setById = new Map(rawData.equipmentSets.map((s) => [s.id, s]));
    this.chestByTier = new Map(rawData.chests.map((c) => [c.tier, c]));
    this.tierColors = (rawData.meta && rawData.meta.tierColors) || {
      0: "#94a3b8", 1: "#22c55e", 2: "#38bdf8", 3: "#2dd4bf",
      4: "#a855f7", 5: "#f59e0b", 6: "#f43f5e", 7: "#fbbf24",
    };

    // Social defaults
    this.leaderboard = [
      { name: "CáMậpBạcVN", score: 4820500, fish: "Thủy Hoàng Giao Long", starfish: 112 },
      { name: "DeepHunter99", score: 3190200, fish: "Cự Kình Tinh Nguyệt", starfish: 96 },
      { name: "LeviathanX", score: 2455800, fish: "Cá Mập Hồng Ngọc Gai", starfish: 84 },
      { name: "BaoBienPro", score: 842000, fish: "Cá Mập Đầu Búa Lôi Điện", starfish: 62 },
      { name: "SanBossDem", score: 215400, fish: "Cá Lam Tinh Băng Giá", starfish: 41 },
      { name: "NgoiSaoBien", score: 48600, fish: "Cá Bò Hoa Văn Ngọc", starfish: 25 },
    ];
    this.chatMessages = {
      "Thế Giới": [
        { sender: "Hệ Thống", text: "Chào mừng tới Vực Thẳm Sinh Tồn! Săn Boss Bậc 7 để nhận rương Tối Cao! 👑", system: true, time: "14:00" },
        { sender: "DeepHunter99", avatar_id: "av_04", text: "Ai săn Boss Bậc 5 chưa, mang Set B San Hô Huyết hút máu cực khỏe! 🦈🔥", time: "14:12" },
        { sender: "CáMậpBạcVN", avatar_id: "av_03", text: "Đập đủ 6 ô lên 12 sao kích cộng hưởng Full Set +12 vào vực sâu cực khỏe! ⚡", time: "14:18" },
      ],
      "Bang Hội": [
        { sender: "Bang Chủ", avatar_id: "av_09", text: "Tham gia Bang Hội để nhận Buff +5% Vàng/EXP và mở Boss Bang hằng tuần! 🏆", time: "14:05" },
      ],
      "Hệ Thống": [
        { sender: "Hệ Thống", text: "[Chúc Mừng] CáMậpBạcVN vừa mở Rương B7 nhận Vũ Khí Lôi Vương Tối Cao! ✨", system: true, time: "14:10" },
        { sender: "Hệ Thống", text: "[Chúc Mừng] LeviathanX vừa cường hóa Vũ Khí đạt 12 Sao Tử Kim! ⭐", system: true, time: "14:15" },
      ],
      "Riêng": [],
    };
    this.recentOceanPlayers = [
      { id: "rec_haivuong", name: "HaiVuongPro", avatar_id: "av_08", level: 27, power: 5880, fish: "Cá Đuối Điện Quang", guild: "Hải Quân Sâu", online: true, status_text: "Trực tuyến" },
      { id: "rec_camaptrang", name: "CaMapTrang", avatar_id: "av_10", level: 15, power: 2840, fish: "Cá Mập Hổ Bãi Đá", guild: "Chưa gia nhập", online: false, status_text: "Gặp 15 phút trước" },
      { id: "rec_longngu", name: "LongNguVuong", avatar_id: "av_01", level: 21, power: 4120, fish: "Cá Chép Rồng Ngọc", guild: "Long Tộc", online: true, status_text: "Trực tuyến" },
      { id: "rec_sanho", name: "SanHoDo99", avatar_id: "av_02", level: 33, power: 7620, fish: "Cá Hồng Ngọc Gai", guild: "Hải Tặc Đại Dương", online: false, status_text: "Gặp 1 giờ trước" },
    ];
    this.questDefs = [
      { id: "q_kills_10", tab: 0, title: "Hạ 10 cá quái dưới biển", key: "kills", target: 10, gold: 4500, gems: 15 },
      { id: "q_star_5", tab: 0, title: "Thu thập 5 Sao Biển", key: "starfish", target: 5, gold: 3500, gems: 15 },
      { id: "q_open_1", tab: 0, title: "Mở 1 Rương Báu tại nhà", key: "chests_opened", target: 1, gold: 5000, gems: 20 },
      { id: "q_boss_1", tab: 1, title: "Hạ gục 1 Boss Canh Rương", key: "boss_kills", target: 1, gold: 18000, gems: 50 },
      { id: "q_enh_3", tab: 1, title: "Cường hóa trang bị 3 lần", key: "enhances", target: 3, gold: 12000, gems: 30 },
      { id: "q_score_10k", tab: 2, title: "Đạt 10,000 điểm kỷ lục bản đồ", key: "best_score", target: 10000, gold: 35000, gems: 80 },
    ];
    this.mailList = [
      { id: "m_welcome", title: "Quà Chào Mừng Tân Thủ Vực Thẳm", body: "Tặng 10,000 Vàng, 80 Kim cương và 15 Đá Bậc 1 khởi nghiệp săn đại dương!", gold: 10000, gems: 80, stones1: 15 },
      { id: "m_v2_equip", title: "Cập Nhật 168 Trang Bị & 28 Huy Hiệu Set", body: "Tặng thêm 1 Rương Bậc 2 và 10 Đá Bậc 1 để trải nghiệm bộ trang bị mới!", gold: 6000, gems: 40, stones1: 10 },
    ];
    this.titleDefs = [
      // ==================== NHÓM 1: KHÁM PHÁ (01 - 16) ====================
      { id: "t_01", num: 1,  name: "Người Nhặt Sao Biển",     cat: "explore", quality: "Thường",      bonus: "HP +1.5%",                    desc: "Thu thập 10/120 Sao Biển",                           img: "assets/ui/titles/overhead/t_01.png?v=21", stats: { hpPct: 1.5 }, reqStarfish: 10 },
      { id: "t_02", num: 2,  name: "Thợ Lặn Ánh Sao",         cat: "explore", quality: "Thường",      bonus: "Tốc Độ Bơi +2%",              desc: "Thu thập 30/120 Sao Biển",                           img: "assets/ui/titles/overhead/t_02.png?v=21", stats: { spdPct: 2 }, reqStarfish: 30 },
      { id: "t_03", num: 3,  name: "Nhà Sưu Tập San Hô",      cat: "explore", quality: "Hiếm",        bonus: "Vàng +3%",                    desc: "Thu thập 60/120 Sao Biển",                           img: "assets/ui/titles/overhead/t_03.png?v=21", stats: { goldPct: 3 }, reqStarfish: 60 },
      { id: "t_04", num: 4,  name: "Kẻ Săn Tinh Tú",          cat: "explore", quality: "Sử Thi",      bonus: "HP +4% | Tốc Độ Bơi +2%",     desc: "Thu thập 90/120 Sao Biển",                           img: "assets/ui/titles/overhead/t_04.png?v=21", stats: { hpPct: 4, spdPct: 2 }, reqStarfish: 90 },
      { id: "t_05", num: 5,  name: "Tinh Hải Chí Tôn",        cat: "explore", quality: "Huyền Thoại", bonus: "Toàn Chỉ Số +5%",             desc: "Thu thập đủ 120/120 Sao Biển dưới 7 tầng biển",      img: "assets/ui/titles/overhead/t_05.png?v=21", stats: { allPct: 5 }, reqStarfish: 120 },
      { id: "t_06", num: 6,  name: "Lính Mới Biển Nông",      cat: "explore", quality: "Thường",      bonus: "Tốc Độ Bơi +1.5%",            desc: "Chạm độ sâu 1,000m",                                 img: "assets/ui/titles/overhead/t_06.png?v=21", stats: { spdPct: 1.5 }, reqDepth: 1000 },
      { id: "t_07", num: 7,  name: "Thợ Săn Vực Sâu",         cat: "explore", quality: "Hiếm",        bonus: "Rơi Rương +3%",               desc: "Chạm độ sâu 2,500m dưới vực thẳm",                   img: "assets/ui/titles/overhead/t_07.png?v=21", stats: { chestDropPct: 3 }, reqDepth: 2500 },
      { id: "t_08", num: 8,  name: "Kẻ Xuyên Màn Đêm",        cat: "explore", quality: "Sử Thi",      bonus: "Kháng Sát Thương +4%",        desc: "Chạm độ sâu 4,000m",                                 img: "assets/ui/titles/overhead/t_08.png?v=21", stats: { dmgReducePct: 4 }, reqDepth: 4000 },
      { id: "t_09", num: 9,  name: "Thống Trị Vực Thẳm",      cat: "explore", quality: "Huyền Thoại", bonus: "Sát Thương Boss +5%",         desc: "Đạt độ sâu 5,000m & hạ Boss sâu",                    img: "assets/ui/titles/overhead/t_09.png?v=21", stats: { bossDmgPct: 5 }, reqDepth: 5000, reqBossId: "B-07" },
      { id: "t_10", num: 10, name: "Thợ Mở Rương",            cat: "explore", quality: "Thường",      bonus: "Vàng +1.5%",                  desc: "Mở 20 Rương Kho Báu",                                img: "assets/ui/titles/overhead/t_10.png?v=21", stats: { goldPct: 1.5 }, reqChestsOpened: 20 },
      { id: "t_11", num: 11, name: "Kẻ Săn Kho Báu",          cat: "explore", quality: "Hiếm",        bonus: "Vàng +3%",                    desc: "Mở 100 Rương Kho Báu Bậc 4+",                        img: "assets/ui/titles/overhead/t_11.png?v=21", stats: { goldPct: 3 }, reqChestsB4: 100 },
      { id: "t_12", num: 12, name: "Vua Phá Khóa Đại Dương",  cat: "explore", quality: "Sử Thi",      bonus: "Vàng +4% | Rơi Đá +2%",       desc: "Mở 500 Rương Kho Báu",                               img: "assets/ui/titles/overhead/t_12.png?v=21", stats: { goldPct: 4, stoneDropPct: 2 }, reqChestsOpened: 500 },
      { id: "t_13", num: 13, name: "Bá Chủ Hang Hải Tặc",     cat: "explore", quality: "Sử Thi",      bonus: "Sát Thương Lan +4%",          desc: "Vượt ải Hang Hải Tặc Bậc 6",                         img: "assets/ui/titles/overhead/t_13.png?v=21", stats: { splashPct: 4 }, reqBossId: "B-06" },
      { id: "t_14", num: 14, name: "Người Đi Qua Bảy Biển",   cat: "explore", quality: "Sử Thi",      bonus: "HP +3% | Tốc Độ Bơi +3%",     desc: "Mở khóa & thám hiểm cả 7 tầng biển sâu",             img: "assets/ui/titles/overhead/t_14.png?v=21", stats: { hpPct: 3, spdPct: 3 }, reqDepth: 3350 },
      { id: "t_15", num: 15, name: "Hải Đồ Thám Hiểm",        cat: "explore", quality: "Thường",      bonus: "Tầm Nhìn +2%",                desc: "Khám phá 50% bản đồ vùng nước nông",                 img: "assets/ui/titles/overhead/t_15.png?v=21", stats: { visionPct: 2 }, reqDepth: 350 },
      { id: "t_16", num: 16, name: "Sứ Giả Hải Vực",          cat: "explore", quality: "Hiếm",        bonus: "EXP +3%",                     desc: "Hoàn thành 10 nhiệm vụ thám hiểm hàng ngày",         img: "assets/ui/titles/overhead/t_16.png?v=21", stats: { expPct: 3 }, reqDailyQuests: 10 },

      // ==================== NHÓM 2: CHIẾN ĐẤU (17 - 32) ====================
      { id: "t_17", num: 17, name: "Kẻ Phá Rạn Thiết",        cat: "combat",  quality: "Thường",      bonus: "ATK +2%",                     desc: "Hạ gục Boss Cá Mập Thiết Hòm Gai (Bậc 1)",           img: "assets/ui/titles/overhead/t_17.png?v=21", stats: { atkPct: 2 }, reqBossId: "B-01" },
      { id: "t_18", num: 18, name: "Khắc Tinh Quỷ Nóc",       cat: "combat",  quality: "Thường",      bonus: "DEF +2%",                     desc: "Hạ gục Boss Quỷ Nóc Bảo Khố (Bậc 2)",                img: "assets/ui/titles/overhead/t_18.png?v=21", stats: { defPct: 2 }, reqBossId: "B-02" },
      { id: "t_19", num: 19, name: "Trảm Xà Trầm Bảo",        cat: "combat",  quality: "Hiếm",        bonus: "ATK +3%",                     desc: "Hạ gục Boss Hải Xà Trầm Bảo (Bậc 3)",                img: "assets/ui/titles/overhead/t_19.png?v=21", stats: { atkPct: 3 }, reqBossId: "B-03" },
      { id: "t_20", num: 20, name: "Đoạt Đèn Vực Thẳm",       cat: "combat",  quality: "Hiếm",        bonus: "CRIT +3.5%",                  desc: "Hạ gục Boss Ngư Ma Vực Thẳm (Bậc 4)",                img: "assets/ui/titles/overhead/t_20.png?v=21", stats: { critPct: 3.5 }, reqBossId: "B-04" },
      { id: "t_21", num: 21, name: "Cự Kình Phá Bảo",         cat: "combat",  quality: "Sử Thi",      bonus: "HP +4% | ATK +2%",            desc: "Hạ gục Boss Cự Kình Trấn Bảo (Bậc 5)",               img: "assets/ui/titles/overhead/t_21.png?v=21", stats: { hpPct: 4, atkPct: 2 }, reqBossId: "B-05" },
      { id: "t_22", num: 22, name: "Phục Quy Long Hải",       cat: "combat",  quality: "Sử Thi",      bonus: "DEF +4% | Kháng CRIT +2%",    desc: "Hạ gục Boss Hải Vương Long Quy (Bậc 6)",             img: "assets/ui/titles/overhead/t_22.png?v=21", stats: { defPct: 4, critResPct: 2 }, reqBossId: "B-06" },
      { id: "t_23", num: 23, name: "Đồ Long Trấn Hải",        cat: "combat",  quality: "Huyền Thoại", bonus: "ATK +5% | Sát Thương Boss +3%", desc: "Hạ gục Boss Thần Long Trấn Hải (Bậc 7)",           img: "assets/ui/titles/overhead/t_23.png?v=21", stats: { atkPct: 5, bossDmgPct: 3 }, reqBossId: "B-07" },
      { id: "t_24", num: 24, name: "Thợ Săn Đủ Bộ Boss",      cat: "combat",  quality: "Huyền Thoại", bonus: "Sát Thương Boss +5% | Rơi Rương +3%", desc: "Hạ gục trọn bộ 7/7 Boss Canh Rương (B1 → B7)", img: "assets/ui/titles/overhead/t_24.png?v=21", stats: { bossDmgPct: 5, chestDropPct: 3 }, reqBosses: 7 },
      { id: "t_25", num: 25, name: "Thợ Săn Tân Thủ",         cat: "combat",  quality: "Thường",      bonus: "ATK +1.5%",                   desc: "Hoàn thành chuyến đi săn đầu tiên (Mặc định mở)",    img: "assets/ui/titles/overhead/t_25.png?v=21", stats: { atkPct: 1.5 }, defaultUnlocked: true },
      { id: "t_26", num: 26, name: "Sát Thủ Đại Dương",       cat: "combat",  quality: "Sử Thi",      bonus: "ATK +4%",                     desc: "Hạ gục 50 Boss Đại Dương Bậc 3+",                    img: "assets/ui/titles/overhead/t_26.png?v=21", stats: { atkPct: 4 }, reqBossB3Kills: 50 },
      { id: "t_27", num: 27, name: "Chiến Thần Vực Thẳm",     cat: "combat",  quality: "Sử Thi",      bonus: "Sát Thương Boss +4%",         desc: "Săn đủ 100 Boss Canh Rương bất kỳ",                  img: "assets/ui/titles/overhead/t_27.png?v=21", stats: { bossDmgPct: 4 }, reqBossKills: 100 },
      { id: "t_28", num: 28, name: "Kẻ Hủy Diệt Chớp Nhoáng", cat: "combat",  quality: "Hiếm",        bonus: "Tốc Độ Đánh +3%",             desc: "Hạ 1 Boss Canh Rương trong vòng 30 giây",            img: "assets/ui/titles/overhead/t_28.png?v=21", stats: { atkSpdPct: 3 }, reqBoss30s: true },
      { id: "t_29", num: 29, name: "Đấu Sĩ Bất Khuất",        cat: "combat",  quality: "Hiếm",        bonus: "DEF +3%",                     desc: "Sống sót & hạ Boss khi HP dưới 15%",                 img: "assets/ui/titles/overhead/t_29.png?v=21", stats: { defPct: 3 }, reqLowHpBoss: true },
      { id: "t_30", num: 30, name: "Thợ Săn Không Vết Xước",  cat: "combat",  quality: "Huyền Thoại", bonus: "Né Tránh +5%",                desc: "Solo hạ 1 Boss B5+ mà không mất quá 10% HP",         img: "assets/ui/titles/overhead/t_30.png?v=21", stats: { dodgePct: 5 }, reqCleanBossB5: true },
      { id: "t_31", num: 31, name: "Kẻ Quét Sạch Đáy Bùn",    cat: "combat",  quality: "Thường",      bonus: "Sát Thương Quái +1.5%",       desc: "Hạ 500 cá quái biển thường",                         img: "assets/ui/titles/overhead/t_31.png?v=21", stats: { monsterDmgPct: 1.5 }, reqKills: 500 },
      { id: "t_32", num: 32, name: "Thợ Săn Cổ Thần",         cat: "combat",  quality: "Huyền Thoại", bonus: "Xuyên Giáp +5%",              desc: "Hạ gục Huyết Ngư Vực Thẳm & Hắc Thiết Cổ Thần Ngư (B7)", img: "assets/ui/titles/overhead/t_32.png?v=21", stats: { armorPenPct: 5 }, reqMonsters: ["M7-01", "M7-02"] },

      // ==================== NHÓM 3: THU THẬP (33 - 48) ====================
      { id: "t_33", num: 33, name: "Bách Khoa Hải Tộc",       cat: "collect", quality: "Huyền Thoại", bonus: "Toàn Chỉ Số +5%",             desc: "Sưu tập đủ 41/41 loài cá (22 người chơi + 19 quái)", img: "assets/ui/titles/overhead/t_33.png?v=21", stats: { allPct: 5 }, reqAllSpecies: 41 },
      { id: "t_34", num: 34, name: "Chủ Nhân Vạn Bộ",         cat: "collect", quality: "Huyền Thoại", bonus: "HP +5% | ATK +3%",            desc: "Mở khóa đủ 28 bộ Set (168 món trang bị)",            img: "assets/ui/titles/overhead/t_34.png?v=21", stats: { hpPct: 5, atkPct: 3 }, reqUniqueGear: 168 },
      { id: "t_35", num: 35, name: "Đại Tông Sư Rèn",         cat: "collect", quality: "Sử Thi",      bonus: "Chỉ Số Trang Bị +4%",         desc: "Ghép đá & đúc thành công trang bị Bậc 7 (50 đá)",    img: "assets/ui/titles/overhead/t_35.png?v=21", stats: { gearPct: 4 }, reqCraftedB7: true },
      { id: "t_36", num: 36, name: "Người Yêu Cá",            cat: "collect", quality: "Thường",      bonus: "EXP +1.5%",                   desc: "Sưu tập 10 loài cá bất kỳ",                          img: "assets/ui/titles/overhead/t_36.png?v=21", stats: { expPct: 1.5 }, reqSpecies: 10 },
      { id: "t_37", num: 37, name: "Chuyên Gia Thủy Sinh",    cat: "collect", quality: "Hiếm",        bonus: "HP +3%",                      desc: "Sưu tập 20 loài cá bất kỳ",                          img: "assets/ui/titles/overhead/t_37.png?v=21", stats: { hpPct: 3 }, reqSpecies: 20 },
      { id: "t_38", num: 38, name: "Ngư Thủ Lão Luyện",       cat: "collect", quality: "Hiếm",        bonus: "Kháng Hiệu Ứng +3%",          desc: "Sưu tập 30 loài cá khác nhau",                       img: "assets/ui/titles/overhead/t_38.png?v=21", stats: { ccResPct: 3 }, reqSpecies: 30 },
      { id: "t_39", num: 39, name: "Đế Vương Thủy Tộc",       cat: "collect", quality: "Sử Thi",      bonus: "ATK +4% | Tốc Độ Bơi +2%",    desc: "Sở hữu đủ 22/22 Cá Người Chơi (B0 → B7)",            img: "assets/ui/titles/overhead/t_39.png?v=21", stats: { atkPct: 4, spdPct: 2 }, reqPlayerFishCount: 22 },
      { id: "t_40", num: 40, name: "Nhà Hải Dương Học",       cat: "collect", quality: "Sử Thi",      bonus: "Sát Thương Quái Biển +4%",    desc: "Chạm trán & ghi nhận đủ 19/19 Cá Quái Biển",         img: "assets/ui/titles/overhead/t_40.png?v=21", stats: { monsterDmgPct: 4 }, reqMonsterCount: 19 },
      { id: "t_41", num: 41, name: "Bá Chủ San Hô",           cat: "collect", quality: "Thường",      bonus: "DEF +1.5%",                   desc: "Kích hoạt cộng hưởng Full Set 6 ô +3 Đồng",           img: "assets/ui/titles/overhead/t_41.png?v=21", stats: { defPct: 1.5 }, reqResStar: 3 },
      { id: "t_42", num: 42, name: "Chiến Binh Ngân Giáp",    cat: "collect", quality: "Hiếm",        bonus: "DEF +3%",                     desc: "Kích hoạt cộng hưởng Full Set 6 ô +6 Bạc",            img: "assets/ui/titles/overhead/t_42.png?v=21", stats: { defPct: 3 }, reqResStar: 6 },
      { id: "t_43", num: 43, name: "Kiêu Hãnh Hoàng Kim",     cat: "collect", quality: "Sử Thi",      bonus: "ATK +4%",                     desc: "Kích hoạt cộng hưởng Full Set 6 ô +9 Vàng",           img: "assets/ui/titles/overhead/t_43.png?v=21", stats: { atkPct: 4 }, reqResStar: 9 },
      { id: "t_44", num: 44, name: "Tông Sư Tử Kim",          cat: "collect", quality: "Sử Thi",      bonus: "HP +4% | DEF +2%",            desc: "Kích hoạt cộng hưởng Full Set 6 ô +12 Tử Kim",        img: "assets/ui/titles/overhead/t_44.png?v=21", stats: { hpPct: 4, defPct: 2 }, reqResStar: 12 },
      { id: "t_45", num: 45, name: "Thần Biển Khải Hoàn",     cat: "collect", quality: "Huyền Thoại", bonus: "Toàn Chỉ Số +5%",             desc: "Kích hoạt cộng hưởng Full Set 6 ô +15 Tối Cao",       img: "assets/ui/titles/overhead/t_45.png?v=21", stats: { allPct: 5 }, reqResStar: 15 },
      { id: "t_46", num: 46, name: "Chúa Tể Lôi Vương",       cat: "collect", quality: "Sử Thi",      bonus: "Tốc Độ Đánh +4%",             desc: "Sở hữu trọn bộ 6 món Set D: Lôi Vương Bậc 5+",       img: "assets/ui/titles/overhead/t_46.png?v=21", stats: { atkSpdPct: 4 }, reqFullSetCode: "4", reqSetMinTier: 5 },
      { id: "t_47", num: 47, name: "Chủ Nhân Triều Cường",    cat: "collect", quality: "Hiếm",        bonus: "Tốc Độ Bơi +3%",              desc: "Sở hữu trọn bộ 6 món Set A: Triều Cường bất kỳ",     img: "assets/ui/titles/overhead/t_47.png?v=21", stats: { spdPct: 3 }, reqFullSetCode: "1", reqSetMinTier: 1 },
      { id: "t_48", num: 48, name: "Huyết San Hô Bất Tử",     cat: "collect", quality: "Hiếm",        bonus: "Hồi Phục HP +3%",             desc: "Sở hữu trọn bộ 6 món Set B: San Hô Huyết bất kỳ",    img: "assets/ui/titles/overhead/t_48.png?v=21", stats: { regenPct: 3 }, reqFullSetCode: "2", reqSetMinTier: 1 },

      // ==================== NHÓM 4: ĐẶC BIỆT (49 - 64) ====================
      { id: "t_49", num: 49, name: "Độc Tôn Ngai Vàng",       cat: "special", quality: "Huyền Thoại", bonus: "ATK +5% | HP +3%",            desc: "Đạt Top 1 Bảng Xếp Hạng",                            img: "assets/ui/titles/overhead/t_49.png?v=21", stats: { atkPct: 5, hpPct: 3 }, reqRank: 1 },
      { id: "t_50", num: 50, name: "Chí Tôn Vô Thượng",       cat: "special", quality: "Huyền Thoại", bonus: "Toàn Chỉ Số +6%",             desc: "Đồng thời đạt Full Set +15 và Top 1 Bảng Xếp Hạng",  img: "assets/ui/titles/overhead/t_50.png?v=21", stats: { allPct: 6 }, reqResStar: 15, reqRank: 1 },
      { id: "t_51", num: 51, name: "Thủy Tổ Bang Hội",        cat: "special", quality: "Sử Thi",      bonus: "HP +4%",                      desc: "Chi 5,000 Vàng sáng lập Bang & dẫn dắt trên 20 thành viên", img: "assets/ui/titles/overhead/t_51.png?v=21", stats: { hpPct: 4 }, reqGuildFounder: true },
      { id: "t_52", num: 52, name: "Người Nuôi Cá Tận Tâm",   cat: "special", quality: "Hiếm",        bonus: "EXP +3%",                     desc: "Giữ đủ 3 cá trong Bể đạt Độ vui 100% & Độ no 100%",  img: "assets/ui/titles/overhead/t_52.png?v=21", stats: { expPct: 3 }, reqTankPerfect: true },
      { id: "t_53", num: 53, name: "Chủ Bể Mới Mở",           cat: "special", quality: "Thường",      bonus: "Vàng +1.5%",                  desc: "Thả đầy 3 con cá vào Bể Cá",                         img: "assets/ui/titles/overhead/t_53.png?v=21", stats: { goldPct: 1.5 }, reqTankFull: true },
      { id: "t_54", num: 54, name: "Thợ Dọn Bể Gương Mẫu",    cat: "special", quality: "Thường",      bonus: "EXP +1.5%",                   desc: "Dọn bể cá 30 lần",                                   img: "assets/ui/titles/overhead/t_54.png?v=21", stats: { expPct: 1.5 }, reqTankCleans: 30 },
      { id: "t_55", num: 55, name: "Kẻ Chọc Cá Nghịch Ngợm",  cat: "special", quality: "Thường",      bonus: "CRIT +1.5%",                  desc: "Chọc cá trong bể 50 lần",                            img: "assets/ui/titles/overhead/t_55.png?v=21", stats: { critPct: 1.5 }, reqTankPokes: 50 },
      { id: "t_56", num: 56, name: "Tân Binh Bang Hội",       cat: "special", quality: "Thường",      bonus: "HP +1.5%",                    desc: "Gia nhập một Bang Hội",                              img: "assets/ui/titles/overhead/t_56.png?v=21", stats: { hpPct: 1.5 }, reqGuild: true },
      { id: "t_57", num: 57, name: "Dũng Sĩ Săn Boss Bang",   cat: "special", quality: "Hiếm",        bonus: "Sát Thương Boss +3%",         desc: "Tham gia đánh Boss Bang hằng tuần đủ 4 tuần",        img: "assets/ui/titles/overhead/t_57.png?v=21", stats: { bossDmgPct: 3 }, reqGuildBossWeeks: 4 },
      { id: "t_58", num: 58, name: "Tri Kỷ Đại Dương",        cat: "special", quality: "Thường",      bonus: "Tốc Độ Bơi +2%",              desc: "Kết bạn đủ 10 người & chat riêng với bạn bè",        img: "assets/ui/titles/overhead/t_58.png?v=21", stats: { spdPct: 2 }, reqFriendsDm: 10 },
      { id: "t_59", num: 59, name: "Chiến Tướng Đồng Triều",  cat: "special", quality: "Sử Thi",      bonus: "Toàn Chỉ Số +4%",             desc: "Đạt Top 3 Bảng Xếp Hạng",                            img: "assets/ui/titles/overhead/t_59.png?v=21", stats: { allPct: 4 }, reqRank: 3 },
      { id: "t_60", num: 60, name: "Á Quân Ngân Hải",         cat: "special", quality: "Huyền Thoại", bonus: "Toàn Chỉ Số +5%",             desc: "Đạt Top 2 Bảng Xếp Hạng",                            img: "assets/ui/titles/overhead/t_60.png?v=21", stats: { allPct: 5 }, reqRank: 2 },
      { id: "t_61", num: 61, name: "Hải Vương Tối Cao",       cat: "special", quality: "Huyền Thoại", bonus: "ATK +5% | CRIT +2%",          desc: "Sở hữu cá Bậc 7 & cộng hưởng 12 Sao",                img: "assets/ui/titles/overhead/t_61.png?v=21", stats: { atkPct: 5, critPct: 2 }, reqFishTier7: true, reqResStar: 12 },
      { id: "t_62", num: 62, name: "Cú Đêm Đáy Biển",         cat: "special", quality: "Hiếm",        bonus: "Né Tránh +3%",                desc: "Đăng nhập & đi săn khung giờ 00:00 - 03:00 đủ 7 ngày", img: "assets/ui/titles/overhead/t_62.png?v=21", stats: { dodgePct: 3 }, reqNightDays: 7 },
      { id: "t_63", num: 63, name: "Minh Chủ Biển Sâu",       cat: "special", quality: "Sử Thi",      bonus: "Kháng Sát Thương +4%",        desc: "Dẫn dắt Bang Hội đạt Top 1 Lực Chiến Bang",          img: "assets/ui/titles/overhead/t_63.png?v=21", stats: { dmgReducePct: 4 }, reqGuildRank1: true },
      { id: "t_64", num: 64, name: "Huyền Thoại Bất Diệt",    cat: "special", quality: "Huyền Thoại", bonus: "Toàn Chỉ Số +5%",             desc: "Duy trì Top 10 Bảng Xếp Hạng liên tục trong 30 ngày", img: "assets/ui/titles/overhead/t_64.png?v=21", stats: { allPct: 5 }, reqTop10Days: 30 },
    ];
    this.eventList = [
      { name: "Săn Boss Hàn Trường", time: "Còn 2 ngày 14:30:00", desc: "Tăng x2 tỉ lệ rơi Rương Bậc 4–7 từ Boss Canh Rương & Boss Ẩn.", img: "assets/fish/monsters/M7-02.png", rewards: ["50 KC", "Rương B4"] },
      { name: "X2 Vàng & EXP Cuối Tuần", time: "Còn 1 ngày 08:15:00", desc: "Nhận gấp đôi lượng Vàng và EXP khi săn quái dưới độ sâu 500m.", img: "assets/fish/player/P7-03.png", rewards: ["x2 Vàng", "x2 EXP"] },
      { name: "Check-In Đại Dương 7 Ngày", time: "Đang diễn ra", desc: "Điểm danh mỗi ngày nhận ngay Đá Đúc Bậc 1–5 và Cá Bậc 2 miễn phí.", img: "assets/equip/sets/S7-4.png", rewards: ["30 Đá B1", "100 KC"] },
    ];
    this.avatarDefs = [
      { id: "av_01", name: "Thợ Săn Tân Thủ", frame: "Vỏ Sò Đồng", unlockCost: 0 },
      { id: "av_02", name: "Nữ Thợ Săn San Hô", frame: "Vỏ Sò Lam", unlockCost: 0 },
      { id: "av_03", name: "Thợ Lặn Vực Sâu", frame: "Đồng Cổ Đinh Tán", unlockCost: 0 },
      { id: "av_04", name: "Chiến Binh Long Tộc", frame: "Long Văn Ngọc", unlockCost: 5000 },
      { id: "av_05", name: "Pháp Sư Đại Dương", frame: "Trân Châu Băng", unlockCost: 8000 },
      { id: "av_06", name: "Đại Úy Hải Quân", frame: "Mỏ Neo Hải Quân", unlockCost: 0 },
      { id: "av_07", name: "Thợ Săn Thủy Quái", frame: "San Hô Huyết", unlockCost: 0 },
      { id: "av_08", name: "Kỹ Sư Cơ Khí", frame: "Hợp Kim Tàu Ngầm", unlockCost: 12000 },
      { id: "av_09", name: "Hải Vương Điện Hạ", frame: "Vương Miện Thủy Thần", unlockCost: 20000 },
      { id: "av_10", name: "Nhà Thám Hiểm", frame: "Rong Rêu Cổ Đại", unlockCost: 0 },
    ];
    this.frameDefs = [
      { id: "fr_default", name: "Khung Nguyên Bản", desc: "Hiển thị khung vỏ sò đặc trưng của từng Avatar.", unlockCost: 0, cssClass: "frame-default" },
      { id: "fr_cyan", name: "Hào Quang Hải Lam", desc: "Vòng phát sáng lam ngọc rực rỡ của đại dương sâu.", unlockCost: 0, cssClass: "frame-cyan" },
      { id: "fr_gold", name: "Hoàng Kim Hải Vương", desc: "Ánh kim hoàng gia tỏa sáng quanh chân dung thợ săn.", unlockCost: 0, cssClass: "frame-gold" },
      { id: "fr_crimson", name: "San Hô Huyết Chiến", desc: "Hào quang đỏ rực dành cho kẻ chinh phục Boss Biển.", unlockCost: 3000, cssClass: "frame-crimson" },
      { id: "fr_violet", name: "Tinh Vân Vực Thẳm", desc: "Ánh tím cổ tự huyền bí từ độ sâu 3,000m.", unlockCost: 6000, cssClass: "frame-violet" },
      { id: "fr_prism", name: "Thần Long Tối Cao", desc: "Vòng hào quang cầu vồng của bậc tối thượng.", unlockCost: 15000, cssClass: "frame-prism" },
    ];

    this.state = this.loadState();
    this.syncAudioPrefs();
  }

  onChange(fn) {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }

  emit() {
    for (const fn of this.listeners) fn(this.state);
  }

  nowUnix() {
    return Math.floor(Date.now() / 1000) + this.serverOffsetSec;
  }

  defaultState() {
    const now = Math.floor(Date.now() / 1000);
    return {
      player_name: "Thợ Săn Biển",
      player_uid: "882491",
      avatar_id: "av_01",
      unlocked_avatars: ["av_01", "av_02", "av_03", "av_06", "av_07", "av_10"],
      avatar_frame: "fr_default",
      unlocked_frames: ["fr_default", "fr_cyan", "fr_gold"],
      level: 1,
      exp: 40,
      gold: 12450,
      gems: 320,
      best_score: 0,
      max_depth_m: 0,
      starfish_total: 0,
      selected_fish: "P0-01",
      owned_fish: ["P0-01"],
      monsters_seen: [],
      bosses_defeated: [],
      stones: { 1: 25, 2: 4, 3: 0, 4: 0, 5: 0, 6: 0, 7: 0 },
      equipped_gear: {
        weapon: "S1-1-WE",
        armor: "S1-1-AR",
        head: "",
        tail: "",
        eye: "",
        relic: "",
      },
      slot_stars: { weapon: 0, armor: 0, head: 0, tail: 0, eye: 0, relic: 0 },
      inventory_gear: ["S1-2-WE", "S1-3-HE", "S1-4-TA", "S1-1-EY", "S1-2-RE"],
      chest_slots: [
        { tier: 1, status: "idle", finish_unix: 0 },
        { tier: 3, status: "idle", finish_unix: 0 },
        { tier: 5, status: "idle", finish_unix: 0 },
        { tier: 7, status: "idle", finish_unix: 0 },
      ],
      quest_progress: {
        kills: 0, starfish: 0, chests_opened: 0, chests_b4_opened: 0, boss_kills: 0, boss_b3_kills: 0,
        enhances: 0, tank_cleans: 0, tank_pokes: 0, crafted_b7: false, daily_quests_done: 0,
        dm_friends_sent: 0, tank_perfect_reached: false, claimed: [],
      },
      mail_claimed: [],
      guild_name: "",
      guild_slogan: "",
      guild_avatar: "guild_01",
      guild_join_mode: "Tự Do",
      guild_req_level: 1,
      guild_role: "",
      guild_points: 0,
      equipped_title: "Thợ Săn Tân Thủ",
      show_title_overhead: true,
      tank_fish: [],
      tank_happiness: 85,
      tank_hunger: 70,
      tank_food: 12,
      tank_cleanliness: 92,
      tank_last_cleaned_unix: now - 120,
      tank_dirt_extra: 0,
      friends: [
        { id: "f_camap", name: "CáMậpBạcVN", avatar_id: "av_03", level: 42, power: 12480, fish: "Thủy Hoàng Giao Long", guild: "Hải Tặc Đại Dương", online: true, status_text: "Trực tuyến", unread: 0 },
        { id: "f_deep", name: "DeepHunter99", avatar_id: "av_04", level: 38, power: 9850, fish: "Cự Kình Tinh Nguyệt", guild: "Hải Tặc Đại Dương", online: true, status_text: "Trực tuyến", unread: 2 },
        { id: "f_levi", name: "LeviathanX", avatar_id: "av_05", level: 35, power: 8210, fish: "Cá Mập Hồng Ngọc Gai", guild: "Long Tộc Vực Sâu", online: false, status_text: "Ngoại tuyến • 2 giờ trước", unread: 0 },
        { id: "f_baobien", name: "BaoBienPro", avatar_id: "av_06", level: 29, power: 6420, fish: "Cá Mập Đầu Búa Lôi Điện", guild: "Bão Biển", online: false, status_text: "Ngoại tuyến • Hôm qua", unread: 0 },
        { id: "f_sanboss", name: "SanBossDem", avatar_id: "av_07", level: 24, power: 4910, fish: "Cá Lam Tinh Băng Giá", guild: "Thợ Săn Đêm", online: true, status_text: "Trực tuyến", unread: 0 },
      ],
      friend_requests: [
        { id: "req_ngoisao", name: "NgoiSaoBien", avatar_id: "av_02", level: 18, power: 3420, fish: "Cá Bò Hoa Văn Ngọc", guild: "San Hô Xanh", online: true, note: "Kết bạn săn Boss Bậc 3 cùng mình nhé! 🦈" },
        { id: "req_thuythan", name: "ThuyThan99", avatar_id: "av_09", level: 31, power: 7150, fish: "Cá Kiếm Hoàng Kim", guild: "Thủy Thần Điện", online: true, note: "Giao lưu cách đúc Set D Lôi Vương ⚡" },
      ],
      dm_threads: {
        f_camap: [
          { sender: "CáMậpBạcVN", avatar_id: "av_03", text: "Chào bạn, bạn đã săn Boss Bậc 3 chưa?", time: "14:20", mine: false },
          { sender: "Bạn", avatar_id: "av_01", text: "Mình mới lên cấp, đang gom đá đúc Set A!", time: "14:21", mine: true },
          { sender: "CáMậpBạcVN", avatar_id: "av_03", text: "Đợi xíu mình vào săn Boss giúp bạn nha 🦈", time: "14:22", mine: false },
        ],
        f_deep: [
          { sender: "DeepHunter99", avatar_id: "av_04", text: "Vừa mở được Rương Bậc 6! 🎁✨", time: "13:55", mine: false },
          { sender: "DeepHunter99", avatar_id: "av_04", text: "Ra ngay Giáp Huyết San Hô siêu đẹp luôn!", time: "13:56", mine: false },
        ],
        f_levi: [
          { sender: "LeviathanX", avatar_id: "av_05", text: "Cảm ơn bạn nhiều nha 🤝", time: "11:40", mine: false },
        ],
        f_baobien: [
          { sender: "BaoBienPro", avatar_id: "av_06", text: "Tối nay đi hang ẩn nhé 🌊", time: "Hôm qua", mine: false },
        ],
        f_sanboss: [
          { sender: "SanBossDem", avatar_id: "av_07", text: "Boss Bậc 5 sắp hồi sinh rồi đó!", time: "10:15", mine: false },
        ],
      },
      auto_settings: { skip_pack: true, skip_boss: true, prefer_starfish: true, flank_mode: true, retreat_hp_pct: 25 },
      prefs: { sfxVol: 0.75, bgmVol: 0.45, enabled: true, fps: 60, touchControls: true },
    };
  }

  _saveStorageKey() {
    return `${SAVE_KEY_PREFIX}${this.accountKey || "guest"}`;
  }

  switchAccount(username, displayName = "", cloudSaveJson = "") {
    this.accountKey = String(username || "guest").toLowerCase().replace(/[^a-z0-9_]/g, "") || "guest";
    let loaded = null;
    if (cloudSaveJson && cloudSaveJson.length > 2) {
      try {
        loaded = this._mergeParsedSave(JSON.parse(cloudSaveJson));
      } catch (_) {}
    }
    if (!loaded) loaded = this.loadState();
    if (displayName && (!loaded.player_name || loaded.player_name === "Thợ Săn Biển")) {
      loaded.player_name = displayName;
    }
    this.state = loaded;
    this.syncAudioPrefs();
    this.save();
  }

  _mergeParsedSave(parsed) {
    const def = this.defaultState();
    const merged = { ...def, ...(parsed || {}) };
    if (!this.playerById.has(merged.selected_fish)) merged.selected_fish = "P0-01";
    merged.owned_fish = (merged.owned_fish || ["P0-01"]).filter((id) => this.playerById.has(id));
    if (!merged.owned_fish.includes("P0-01")) merged.owned_fish.unshift("P0-01");
    merged.quest_progress = { ...def.quest_progress, ...(parsed?.quest_progress || {}) };
    merged.prefs = { ...def.prefs, ...(parsed?.prefs || {}) };
    merged.auto_settings = { ...def.auto_settings, ...(parsed?.auto_settings || {}) };
    merged.slot_stars = { ...def.slot_stars, ...(parsed?.slot_stars || {}) };
    merged.equipped_gear = { ...def.equipped_gear, ...(parsed?.equipped_gear || {}) };
    if (!this.avatarDefs.some((a) => a.id === merged.avatar_id)) merged.avatar_id = "av_01";
    if (!Array.isArray(merged.unlocked_avatars) || merged.unlocked_avatars.length === 0) {
      merged.unlocked_avatars = [...def.unlocked_avatars];
    }
    if (!this.frameDefs.some((f) => f.id === merged.avatar_frame)) merged.avatar_frame = "fr_default";
    if (!Array.isArray(merged.unlocked_frames) || merged.unlocked_frames.length === 0) {
      merged.unlocked_frames = [...def.unlocked_frames];
    }
    if (!merged.player_uid) merged.player_uid = def.player_uid;
    if (typeof merged.max_depth_m !== "number") merged.max_depth_m = 0;
    if (!Array.isArray(merged.friends)) merged.friends = def.friends;
    if (!Array.isArray(merged.friend_requests)) merged.friend_requests = def.friend_requests;
    if (!merged.dm_threads || typeof merged.dm_threads !== "object") merged.dm_threads = def.dm_threads;
    if (!merged.guild_avatar) merged.guild_avatar = "guild_01";
    if (!merged.guild_join_mode) merged.guild_join_mode = "Tự Do";
    if (typeof merged.guild_req_level !== "number") merged.guild_req_level = 1;
    if (typeof merged.show_title_overhead !== "boolean") merged.show_title_overhead = true;
    if (!Array.isArray(merged.tank_fish)) merged.tank_fish = [];
    merged.tank_fish = merged.tank_fish.filter((id) => id !== merged.selected_fish && merged.owned_fish.includes(id)).slice(0, MAX_TANK_FISH - 1);
    if (typeof merged.tank_happiness !== "number") merged.tank_happiness = 85;
    if (typeof merged.tank_hunger !== "number") merged.tank_hunger = 70;
    if (typeof merged.tank_food !== "number") merged.tank_food = 12;
    if (typeof merged.tank_cleanliness !== "number") merged.tank_cleanliness = 92;
    if (typeof merged.tank_last_cleaned_unix !== "number" || merged.tank_last_cleaned_unix <= 0) {
      merged.tank_last_cleaned_unix = Math.floor(Date.now() / 1000) - Math.round((100 - merged.tank_cleanliness) * TANK_DECAY_SEC_PER_PCT);
    }
    if (typeof merged.tank_dirt_extra !== "number") merged.tank_dirt_extra = 0;
    if (Array.isArray(merged.chest_slots)) {
      const now = Math.floor(Date.now() / 1000);
      let sawRunning = false;
      merged.chest_slots = merged.chest_slots.slice(0, MAX_CHEST_SLOTS).map((sl) => {
        if (!sl || !sl.tier) return null;
        if (sl.status === "opening" && sl.finish_unix > now) {
          if (sawRunning) return { tier: sl.tier, status: "idle", finish_unix: 0 };
          sawRunning = true;
        }
        return sl;
      });
      while (merged.chest_slots.length < MAX_CHEST_SLOTS) merged.chest_slots.push(null);
    }
    return merged;
  }

  loadState() {
    try {
      const raw = typeof localStorage !== "undefined" ? localStorage.getItem(this._saveStorageKey()) : null;
      if (!raw) return this.defaultState();
      return this._mergeParsedSave(JSON.parse(raw));
    } catch (_) {
      return this.defaultState();
    }
  }

  save() {
    try {
      if (typeof localStorage !== "undefined") {
        localStorage.setItem(this._saveStorageKey(), JSON.stringify(this.state));
      }
    } catch (_) {}
    this.emit();
  }

  resetSave() {
    this.state = this.defaultState();
    this.syncAudioPrefs();
    this.save();
  }

  syncAudioPrefs() {
    if (this.audio && this.state && this.state.prefs) {
      this.audio.loadPrefs(this.state.prefs);
    }
  }

  getTierColor(t) {
    return this.tierColors[String(t)] || this.tierColors[t] || "#94a3b8";
  }

  getSelectedFish() {
    return this.playerById.get(this.state.selected_fish) || this.data.playerFish[0];
  }

  getAvatarDef(id) {
    return this.avatarDefs.find((a) => a.id === id) || this.avatarDefs[0];
  }

  getAvatarImg(id) {
    const def = this.getAvatarDef(id || this.state.avatar_id);
    return `assets/ui/avatars/${def.id}.png`;
  }

  getFrameDef(id) {
    return this.frameDefs.find((f) => f.id === id) || this.frameDefs[0];
  }

  selectOrUnlockAvatar(id) {
    const av = this.getAvatarDef(id);
    if (!av) return { ok: false, msg: "Avatar không tồn tại!" };
    const unlocked = this.state.unlocked_avatars || [];
    if (unlocked.includes(av.id)) {
      this.state.avatar_id = av.id;
      this.save();
      return { ok: true, msg: `Đã đổi sang Avatar: ${av.name}!` };
    }
    if (this.state.gold < av.unlockCost) {
      return { ok: false, msg: `Cần ${formatNum(av.unlockCost)} Vàng để mở khóa ${av.name}!` };
    }
    this.state.gold -= av.unlockCost;
    unlocked.push(av.id);
    this.state.unlocked_avatars = unlocked;
    this.state.avatar_id = av.id;
    if (this.audio) this.audio.playSfx("levelup");
    this.save();
    return { ok: true, msg: `Đã mở khóa & sử dụng Avatar ${av.name}!` };
  }

  selectOrUnlockFrame(id) {
    const fr = this.getFrameDef(id);
    if (!fr) return { ok: false, msg: "Khung viền không tồn tại!" };
    const unlocked = this.state.unlocked_frames || [];
    if (unlocked.includes(fr.id)) {
      this.state.avatar_frame = fr.id;
      this.save();
      return { ok: true, msg: `Đã trang bị khung: ${fr.name}!` };
    }
    if (this.state.gold < fr.unlockCost) {
      return { ok: false, msg: `Cần ${formatNum(fr.unlockCost)} Vàng để mở khóa khung ${fr.name}!` };
    }
    this.state.gold -= fr.unlockCost;
    unlocked.push(fr.id);
    this.state.unlocked_frames = unlocked;
    this.state.avatar_frame = fr.id;
    if (this.audio) this.audio.playSfx("upgrade_ok");
    this.save();
    return { ok: true, msg: `Đã mở khóa & trang bị khung ${fr.name}!` };
  }

  getStones(t) {
    return Number(this.state.stones[t] || this.state.stones[String(t)] || 0);
  }

  addStones(t, amt) {
    this.state.stones[t] = Math.max(0, this.getStones(t) + amt);
  }

  getSalvageYield(t) {
    return SALVAGE_BY_TIER[t] || 5;
  }

  getStarRow(star) {
    return this.data.starTable.find((r) => r.star === star) || this.data.starTable[0];
  }

  getSetsForTier(t) {
    return this.data.equipmentSets.filter((s) => s.tier === t);
  }

  getPiecesForSet(setId) {
    return this.data.equipmentPieces.filter((p) => p.setId === setId);
  }

  getEffectiveStats() {
    const fish = this.getSelectedFish();
    const lv = this.state.level || 1;
    let baseHp = fish.hp * (1 + (lv - 1) * 0.03);
    let baseAtk = fish.atk * (1 + (lv - 1) * 0.03);
    let baseDef = fish.def * (1 + (lv - 1) * 0.03);
    let spd = fish.spd;
    let crit = fish.crit;
    let dodge = fish.dodge;
    let luck = fish.luck;

    // STRICTLY NON-STACKING TITLE BONUS: activate ONLY the single currently equipped title!
    const activeTitle = this.state.equipped_title ? this.getTitleDef(this.state.equipped_title) : null;
    const titleMods = (activeTitle && this.isTitleUnlocked(activeTitle) && activeTitle.stats) ? { ...activeTitle.stats } : {};
    const gearMult = 1 + (titleMods.gearPct || 0) / 100;

    let minStar = 15;
    let gearHp = 0, gearAtk = 0, gearDef = 0;
    const setCounts = new Map();
    for (const sk of SLOT_KEYS) {
      const st = Number(this.state.slot_stars[sk] || 0);
      minStar = Math.min(minStar, st);
      const pid = this.state.equipped_gear[sk];
      if (!pid) continue;
      const p = this.pieceById.get(pid);
      if (!p) continue;
      const starMult = 1 + (st > 0 ? (this.getStarRow(st)?.slotStatBonusPct || 0) / 100 : 0);
      gearHp += (p.hp || 0) * starMult * gearMult;
      gearAtk += (p.atk || 0) * starMult * gearMult;
      gearDef += (p.def || 0) * starMult * gearMult;
      spd += p.spd || 0;
      crit += p.crit || 0;
      dodge += p.dodge || 0;
      luck += p.luck || 0;
      setCounts.set(p.setId, (setCounts.get(p.setId) || 0) + 1);
    }

    let resPct = 0;
    for (const r of this.data.resonanceTable) {
      if (minStar >= r.minStar) resPct = r.bonusPct;
    }
    const resTierInfo = getResonanceTierInfo(minStar);
    if (resTierInfo.bonusPct > resPct) resPct = resTierInfo.bonusPct;
    const resMult = 1 + resPct / 100;
    let hp = (baseHp + gearHp) * resMult;
    let atk = (baseAtk + gearAtk) * resMult;
    let def = (baseDef + gearDef) * resMult;

    // Apply ONLY the single equipped title's stat modifiers (NEVER sum unlocked titles!)
    const allMult = 1 + (titleMods.allPct || 0) / 100;
    hp = Math.round(hp * (1 + (titleMods.hpPct || 0) / 100) * allMult);
    atk = Math.round(atk * (1 + (titleMods.atkPct || 0) / 100) * allMult);
    def = Math.round(def * (1 + (titleMods.defPct || 0) / 100) * allMult);
    spd = Math.round(spd * (1 + (titleMods.spdPct || 0) / 100) * allMult);
    crit = Number(((crit + (titleMods.critPct || 0)) * allMult).toFixed(1));
    dodge = Number(((dodge + (titleMods.dodgePct || 0)) * allMult).toFixed(1));
    luck = Number((luck * allMult).toFixed(1));
    const power = Math.round(hp * 0.45 + atk * 12 + def * 8 + spd * 0.8 + crit * 14 + dodge * 12);

    const activeSets = [];
    for (const [sid, cnt] of setCounts.entries()) {
      const sdef = this.setById.get(sid);
      if (sdef && cnt >= 2) activeSets.push({ set: sdef, count: cnt });
    }
    return {
      hp, atk, def, spd, crit, dodge, luck, power, minStar, resPct, resTierInfo, activeSets,
      equippedTitle: (activeTitle && this.isTitleUnlocked(activeTitle)) ? activeTitle : null,
      titleMods,
    };
  }

  getActiveTitleMods() {
    const t = this.state.equipped_title ? this.getTitleDef(this.state.equipped_title) : null;
    if (!t || !this.isTitleUnlocked(t) || !t.stats) return {};
    return { ...t.stats };
  }

  getFishInspectStats(fishId) {
    const fid = fishId && this.playerById.has(fishId) ? fishId : this.state.selected_fish;
    const fish = this.playerById.get(fid) || this.getSelectedFish();
    const isMain = fish.id === this.state.selected_fish;
    if (isMain) {
      const eff = this.getEffectiveStats();
      return {
        isMain: true,
        roleLabel: "CÁ CHÍNH",
        fish,
        hp: eff.hp,
        atk: eff.atk,
        def: eff.def,
        spd: eff.spd,
        crit: eff.crit,
        dodge: eff.dodge,
        luck: eff.luck,
        power: eff.power,
        minStar: eff.minStar,
        resPct: eff.resPct,
        equippedTitle: eff.equippedTitle,
      };
    }
    const lv = this.state.level || 1;
    const hp = Math.round(fish.hp * (1 + (lv - 1) * 0.03));
    const atk = Math.round(fish.atk * (1 + (lv - 1) * 0.03));
    const def = Math.round(fish.def * (1 + (lv - 1) * 0.03));
    const spd = Math.round(fish.spd);
    const crit = Number(fish.crit || 0);
    const dodge = Number(fish.dodge || 0);
    const luck = Number(fish.luck || 0);
    const power = Math.round(hp * 0.45 + atk * 12 + def * 8 + spd * 0.8 + crit * 14 + dodge * 12);
    return {
      isMain: false,
      roleLabel: "CÁ ĐỒNG HÀNH",
      fish,
      hp, atk, def, spd, crit, dodge, luck, power,
      minStar: 0,
      resPct: 0,
      equippedTitle: null,
    };
  }

  addExp(amount) {
    this.state.exp += amount;
    let leveled = false;
    while (this.state.level < 100) {
      const row = this.data.expTable[this.state.level] || { expToNext: this.state.level * 220 };
      const need = row.expToNext || this.state.level * 220;
      if (this.state.exp < need) break;
      this.state.exp -= need;
      this.state.level += 1;
      leveled = true;
    }
    if (leveled && this.audio) this.audio.playSfx("levelup");
    return leveled;
  }

  // --- CHESTS (4 slots; click to start countdown; strictly 1 running at a time; claim when finished!) ---
  getRunningOpeningIndex() {
    const now = this.nowUnix();
    return this.state.chest_slots.findIndex((sl) => sl && sl.status === "opening" && sl.finish_unix > now);
  }

  getActiveOpeningIndex() {
    return this.getRunningOpeningIndex();
  }

  getEmptyChestSlotCount() {
    return this.state.chest_slots.filter((sl) => !sl || !sl.tier).length;
  }

  addChestToHome(tier) {
    const idx = this.state.chest_slots.findIndex((sl) => !sl || !sl.tier);
    if (idx === -1) return { ok: false, msg: "Cả 4 slot rương đều đầy!" };
    this.state.chest_slots[idx] = { tier, status: "idle", finish_unix: 0 };
    this.save();
    return { ok: true, msg: `Đã đưa Rương Bậc ${tier} vào Slot ${idx + 1}!` };
  }

  buyShopItem(kind, idx, qty = 1) {
    const q = Math.floor(Number(qty) || 0);
    if (q < 1 || q > 99) return { ok: false, msg: "Số lượng mua phải từ 1 đến 99!" };

    if (kind === "chest") {
      const pack = SHOP_CHEST_PACKS[idx];
      if (!pack) return { ok: false, msg: "Không tìm thấy gói rương!" };
      const empty = this.getEmptyChestSlotCount();
      if (empty <= 0) return { ok: false, msg: "Cả 4 slot rương tại nhà đều đầy! Hãy mở bớt rương trước." };
      if (q > empty) return { ok: false, msg: `Chỉ còn ${empty} slot rương trống — tối đa mua ${empty} rương!` };
      const totalCost = pack.cost * q;
      if (this.state.gems < totalCost) {
        return { ok: false, msg: `Cần ${formatNum(totalCost)} Kim cương (hiện có ${formatNum(this.state.gems)} KC)!` };
      }
      this.state.gems -= totalCost;
      for (let i = 0; i < q; i++) {
        const slotIdx = this.state.chest_slots.findIndex((sl) => !sl || !sl.tier);
        if (slotIdx !== -1) this.state.chest_slots[slotIdx] = { tier: pack.tier, status: "idle", finish_unix: 0 };
      }
      if (this.audio) this.audio.playSfx("chest");
      this.save();
      return { ok: true, qty: q, totalCost, msg: `Mua thành công x${q} ${pack.name} (-${formatNum(totalCost)} KC)!` };
    }

    if (kind === "stone") {
      const pack = SHOP_STONE_PACKS[idx];
      if (!pack) return { ok: false, msg: "Không tìm thấy gói đá đúc!" };
      const totalCost = pack.cost * q;
      const totalStones = pack.qty * q;
      if (this.state.gems < totalCost) {
        return { ok: false, msg: `Cần ${formatNum(totalCost)} Kim cương (hiện có ${formatNum(this.state.gems)} KC)!` };
      }
      this.state.gems -= totalCost;
      this.addStones(pack.tier, totalStones);
      if (this.audio) this.audio.playSfx("pickup");
      this.save();
      return { ok: true, qty: q, totalStones, totalCost, msg: `Mua thành công x${q} gói → +${formatNum(totalStones)} Đá Bậc ${pack.tier} (-${formatNum(totalCost)} KC)!` };
    }

    if (kind === "gold") {
      const pack = SHOP_GOLD_PACKS[idx];
      if (!pack) return { ok: false, msg: "Không tìm thấy gói vàng!" };
      const totalCost = pack.cost * q;
      const totalGold = pack.gold * q;
      if (this.state.gems < totalCost) {
        return { ok: false, msg: `Cần ${formatNum(totalCost)} Kim cương (hiện có ${formatNum(this.state.gems)} KC)!` };
      }
      this.state.gems -= totalCost;
      this.state.gold += totalGold;
      if (this.audio) this.audio.playSfx("pickup");
      this.save();
      return { ok: true, qty: q, totalGold, totalCost, msg: `Mua thành công x${q} ${pack.name} → +${formatNum(totalGold)} Vàng (-${formatNum(totalCost)} KC)!` };
    }

    if (kind === "food") {
      const pack = SHOP_FOOD_PACKS[idx];
      if (!pack) return { ok: false, msg: "Không tìm thấy gói thức ăn cá!" };
      const totalCost = pack.cost * q;
      const totalFood = pack.food * q;
      if (pack.currency === "gold") {
        if (this.state.gold < totalCost) {
          return { ok: false, msg: `Cần ${formatNum(totalCost)} Vàng (hiện có ${formatNum(this.state.gold)} Vàng)!` };
        }
        this.state.gold -= totalCost;
      } else {
        if (this.state.gems < totalCost) {
          return { ok: false, msg: `Cần ${formatNum(totalCost)} Kim cương (hiện có ${formatNum(this.state.gems)} KC)!` };
        }
        this.state.gems -= totalCost;
      }
      this.state.tank_food = (this.state.tank_food || 0) + totalFood;
      if (this.audio) this.audio.playSfx("pickup");
      this.save();
      const unitLbl = pack.currency === "gold" ? "Vàng" : "KC";
      return { ok: true, qty: q, totalFood, totalCost, msg: `Mua thành công x${q} ${pack.name} → +${formatNum(totalFood)} Thức Ăn Cá (-${formatNum(totalCost)} ${unitLbl})!` };
    }

    return { ok: false, msg: "Loại vật phẩm không hợp lệ!" };
  }

  getChestOpenSec(tier) {
    const cdef = this.chestByTier.get(tier);
    if (!cdef) return 1800;
    if (typeof cdef.openSec === "number") return cdef.openSec;
    if (typeof cdef.openMinutes === "number") return cdef.openMinutes * 60;
    return 1800;
  }

  startOpeningChest(slotIdx) {
    const sl = this.state.chest_slots[slotIdx];
    if (!sl || !sl.tier) return { ok: false, msg: "Slot trống!" };
    if (sl.status === "opening") {
      if (sl.finish_unix <= this.nowUnix()) return { ok: false, msg: "Rương đã chạy xong, nhấn MỞ để nhận quà!" };
      return { ok: false, msg: "Rương này đang chạy thời gian rồi!" };
    }
    const running = this.getRunningOpeningIndex();
    if (running !== -1) {
      return { ok: false, msg: `Đang mở Rương tại Slot ${running + 1}! Chờ chạy xong thời gian mới được mở rương khác.` };
    }
    const sec = this.getChestOpenSec(sl.tier);
    sl.status = "opening";
    sl.finish_unix = this.nowUnix() + sec;
    this.save();
    return { ok: true, msg: `Bắt đầu đếm giờ Rương Bậc ${sl.tier} (${formatDuration(sec)})!` };
  }

  getChestSkipGemCost(slotIdx) {
    const sl = this.state.chest_slots[slotIdx];
    if (!sl || sl.status !== "opening") return 0;
    const rem = Math.max(0, sl.finish_unix - this.nowUnix());
    return Math.max(1, Math.ceil(rem / 600));
  }

  skipChestWithGems(slotIdx) {
    const sl = this.state.chest_slots[slotIdx];
    if (!sl || sl.status !== "opening") return { ok: false, msg: "Rương chưa bắt đầu mở!" };
    const cost = this.getChestSkipGemCost(slotIdx);
    if (this.state.gems < cost) return { ok: false, msg: `Cần ${cost} Kim cương để mở ngay!` };
    this.state.gems -= cost;
    sl.finish_unix = this.nowUnix() - 1;
    this.save();
    return this.claimChest(slotIdx);
  }

  claimChest(slotIdx) {
    const sl = this.state.chest_slots[slotIdx];
    if (!sl || !sl.tier) return { ok: false, msg: "Slot trống!" };
    if (sl.status !== "opening" || sl.finish_unix > this.nowUnix()) {
      return { ok: false, msg: "Rương chưa mở xong!" };
    }
    const tier = sl.tier;
    const tMods = this.getActiveTitleMods();
    const cdef = this.chestByTier.get(tier) || { goldAvg: 900, stonesDrop: "6–12" };
    const gAvg = Number(cdef.goldAvg || 900);
    const goldGain = Math.round(gAvg * (0.85 + Math.random() * 0.3) * (1 + (tMods.goldPct || 0) / 100));
    const sm = String(cdef.stonesDrop || "6-12").match(/(\d+)\D+(\d+)/);
    const sMin = sm ? Number(sm[1]) : 6;
    const sMax = sm ? Number(sm[2]) : 12;
    const stoneGain = Math.round((sMin + Math.random() * (sMax - sMin)) * (1 + (tMods.stoneDropPct || 0) / 100));
    const pool = this.data.equipmentPieces.filter((p) => p.tier === tier);
    const dropped = pool[Math.floor(Math.random() * pool.length)] || null;
    const droppedSet = dropped ? (this.setById.get(dropped.setId) || null) : null;

    this.state.gold += goldGain;
    this.addStones(tier, stoneGain);
    if (dropped) this.state.inventory_gear.push(dropped.id);
    this.state.chest_slots[slotIdx] = null;
    this.state.quest_progress.chests_opened = (this.state.quest_progress.chests_opened || 0) + 1;
    if (tier >= 4) {
      this.state.quest_progress.chests_b4_opened = (this.state.quest_progress.chests_b4_opened || 0) + 1;
    }
    if (this.audio) this.audio.playSfx("chest");
    this.save();
    return {
      ok: true,
      tier,
      goldGain,
      stoneGain,
      dropped,
      droppedSet,
      msg: `Mở Rương B${tier}: +${formatNum(goldGain)} Vàng, +${stoneGain} Đá B${tier}${dropped ? `, nhận [${dropped.name}]` : ""}!`,
    };
  }

  // --- EQUIPMENT & FORGE (15★ slot-bound, unequip, set count, 10->1 merge, 50->1 craft, 5-10 salvage) ---
  getSetEquippedCount(setId) {
    let cnt = 0;
    for (const sk of SLOT_KEYS) {
      const pid = this.state.equipped_gear[sk];
      if (!pid) continue;
      const p = this.pieceById.get(pid);
      if (p && p.setId === setId) cnt++;
    }
    return cnt;
  }

  unequipGearSlot(slotKey) {
    const pid = this.state.equipped_gear[slotKey];
    if (!pid) return { ok: false, msg: "Ô trang bị này đang trống!" };
    const p = this.pieceById.get(pid);
    this.state.equipped_gear[slotKey] = "";
    this.state.inventory_gear.push(pid);
    this.save();
    return {
      ok: true,
      msg: `Đã tháo [${p ? p.name : pid}] về Kho (giữ nguyên ${this.state.slot_stars[slotKey] || 0} Sao của ô ${SLOT_LABELS[slotKey]})!`,
    };
  }

  equipGearIndex(invIdx) {
    const pid = this.state.inventory_gear[invIdx];
    if (!pid) return { ok: false, msg: "Không tìm thấy trang bị!" };
    const p = this.pieceById.get(pid);
    if (!p) return { ok: false, msg: "Trang bị không hợp lệ!" };
    const prev = this.state.equipped_gear[p.slot];
    this.state.inventory_gear.splice(invIdx, 1);
    if (prev) this.state.inventory_gear.push(prev);
    this.state.equipped_gear[p.slot] = pid;
    this.save();
    return { ok: true, msg: `Đã mặc ${p.name} (giữ nguyên ${this.state.slot_stars[p.slot] || 0} Sao của ô ${SLOT_LABELS[p.slot]})!` };
  }

  salvageGearIndex(invIdx) {
    const pid = this.state.inventory_gear[invIdx];
    const p = this.pieceById.get(pid);
    if (!p) return { ok: false, msg: "Không tìm thấy trang bị!" };
    const yieldAmt = this.getSalvageYield(p.tier);
    this.state.inventory_gear.splice(invIdx, 1);
    this.addStones(p.tier, yieldAmt);
    this.save();
    return { ok: true, yieldAmt, msg: `Phân giải ${p.name} → +${yieldAmt} Đá Bậc ${p.tier}!` };
  }

  mergeStones(fromTier, count = 1) {
    if (fromTier < 1 || fromTier >= 7) return { ok: false, msg: "Không thể ghép bậc này!" };
    const need = count * MERGE_STONE_RATIO;
    if (this.getStones(fromTier) < need) {
      return { ok: false, msg: `Cần ${need} Đá Bậc ${fromTier} (hiện có ${this.getStones(fromTier)})!` };
    }
    this.addStones(fromTier, -need);
    this.addStones(fromTier + 1, count);
    if (this.audio) this.audio.playSfx("upgrade_ok");
    this.save();
    return { ok: true, msg: `Ghép thành công ${need} Đá B${fromTier} → +${count} Đá B${fromTier + 1}!` };
  }

  craftPieceDeterministic(pieceId) {
    const p = this.pieceById.get(pieceId);
    if (!p) return { ok: false, msg: "Trang bị không tồn tại!" };
    if (this.getStones(p.tier) < CRAFT_STONE_COST) {
      return { ok: false, msg: `Cần ${CRAFT_STONE_COST} Đá Bậc ${p.tier} (hiện có ${this.getStones(p.tier)})!` };
    }
    this.addStones(p.tier, -CRAFT_STONE_COST);
    this.state.inventory_gear.push(pieceId);
    if (p.tier >= 7) this.state.quest_progress.crafted_b7 = true;
    if (this.audio) this.audio.playSfx("upgrade_ok");
    this.save();
    return { ok: true, msg: `Đúc thành công [${p.name}] bằng 50 Đá Bậc ${p.tier}!` };
  }

  enhanceSlot(slotKey) {
    const cur = Number(this.state.slot_stars[slotKey] || 0);
    if (cur >= 15) return { ok: false, msg: "Ô này đã đạt tối đa 15 Sao!" };
    const nextRow = this.getStarRow(cur + 1);
    const cost = nextRow.goldPerTry;
    if (this.state.gold < cost) {
      return { ok: false, msg: `Cần ${formatNum(cost)} Vàng để cường hóa!` };
    }
    this.state.gold -= cost;
    this.state.quest_progress.enhances = (this.state.quest_progress.enhances || 0) + 1;
    const roll = Math.random() * 100;
    if (roll < nextRow.successRatePct) {
      this.state.slot_stars[slotKey] = cur + 1;
      if (this.audio) this.audio.playSfx("upgrade_ok");
      this.save();
      return { ok: true, success: true, msg: `THÀNH CÔNG! Ô ${SLOT_LABELS[slotKey]} lên ${cur + 1} Sao!` };
    }
    const nextStar = Math.max(0, cur - 1);
    this.state.slot_stars[slotKey] = nextStar;
    if (this.audio) this.audio.playSfx("upgrade_fail");
    this.save();
    return {
      ok: true,
      success: false,
      msg: cur === 0
        ? `Thất bại — Ô ${SLOT_LABELS[slotKey]} giữ nguyên 0 Sao!`
        : `Thất bại — Ô ${SLOT_LABELS[slotKey]} tụt 1 cấp xuống ${nextStar} Sao!`,
    };
  }

  // --- FISH UNLOCK & SELECT + INTERACTIVE 3-FISH HOME AQUARIUM ---
  unlockOrSelectFish(fishId) {
    const f = this.playerById.get(fishId);
    if (!f) return { ok: false, msg: "Không tìm thấy cá!" };
    if (this.state.owned_fish.includes(fishId)) {
      this.state.selected_fish = fishId;
      this.state.tank_fish = (this.state.tank_fish || []).filter((id) => id !== fishId);
      this.save();
      return { ok: true, msg: `Đã chọn bơi cùng ${f.name}!` };
    }
    const goldCost = f.tier === 0 ? 0 : Math.round(3000 * Math.pow(3.2, f.tier - 1));
    if (this.state.gold < goldCost) {
      return { ok: false, msg: `Cần ${formatNum(goldCost)} Vàng để mở khóa ${f.name}!` };
    }
    this.state.gold -= goldCost;
    this.state.owned_fish.push(fishId);
    this.state.selected_fish = fishId;
    this.state.tank_fish = (this.state.tank_fish || []).filter((id) => id !== fishId);
    if (this.audio) this.audio.playSfx("levelup");
    this.save();
    return { ok: true, msg: `Mở khóa thành công ${f.name} (Bậc ${f.tier})!` };
  }

  getTankFishIds() {
    const main = this.state.selected_fish || "P0-01";
    const extras = (this.state.tank_fish || []).filter((id) => id !== main && this.state.owned_fish.includes(id));
    return [main, ...extras].slice(0, MAX_TANK_FISH);
  }

  addFishToTank(fishId) {
    if (!this.state.owned_fish.includes(fishId)) return { ok: false, msg: "Bạn chưa sở hữu loài cá này!" };
    const current = this.getTankFishIds();
    if (current.includes(fishId)) return { ok: false, msg: "Con cá này đã đang bơi trong bể!" };
    if (current.length >= MAX_TANK_FISH) return { ok: false, msg: `Bể cá tối đa ${MAX_TANK_FISH} con cùng lúc!` };
    this.state.tank_fish = [...(this.state.tank_fish || []), fishId];
    const f = this.playerById.get(fishId);
    this.save();
    return { ok: true, msg: `Đã thả ${f ? f.name : fishId} vào Bể Cá (${this.getTankFishIds().length}/${MAX_TANK_FISH})!` };
  }

  removeFishFromTank(fishId) {
    if (fishId === this.state.selected_fish) {
      return { ok: false, msg: "Không thể bỏ cá chính! Đổi cá chính tại mục Cá." };
    }
    const before = (this.state.tank_fish || []).length;
    this.state.tank_fish = (this.state.tank_fish || []).filter((id) => id !== fishId);
    if (this.state.tank_fish.length === before) return { ok: false, msg: "Cá không có trong bể!" };
    const f = this.playerById.get(fishId);
    this.save();
    return { ok: true, msg: `Đã đưa ${f ? f.name : fishId} rời khỏi Bể Cá.` };
  }

  syncTankCleanliness(customNow = null) {
    const now = customNow !== null ? customNow : this.nowUnix();
    const last = this.state.tank_last_cleaned_unix || now;
    const elapsed = Math.max(0, now - last);
    const timeLoss = elapsed / TANK_DECAY_SEC_PER_PCT;
    const extraDirt = Number(this.state.tank_dirt_extra || 0);
    const clean = Math.max(0, Math.min(100, Math.round(100 - timeLoss - extraDirt)));
    const changed = clean !== this.state.tank_cleanliness;
    this.state.tank_cleanliness = clean;
    if (clean < 35 && this.state.tank_happiness > 45 && changed) {
      this.state.tank_happiness = Math.max(30, this.state.tank_happiness - 1);
    }
    return clean;
  }

  getTankDirtInfo(customNow = null) {
    const cleanliness = this.syncTankCleanliness(customNow);
    const dirt = Math.max(0, Math.min(1, (100 - cleanliness) / 100));
    const status = cleanliness >= 75 ? "clean" : cleanliness >= 40 ? "yellowing" : "dirty";
    const label = cleanliness >= 75 ? "Trong sạch" : cleanliness >= 40 ? "Đang ố vàng" : "Ố vàng nặng!";
    return { cleanliness, dirt, status, label };
  }

  feedTankFish() {
    if ((this.state.tank_food || 0) <= 0) {
      return { ok: false, needFood: true, msg: "Hết thức ăn cá! Hãy vào Cửa Hàng → tab Thức Ăn Cá để mua thêm." };
    }
    this.state.tank_food -= 1;
    this.state.tank_hunger = Math.min(100, (this.state.tank_hunger || 0) + 18);
    this.state.tank_happiness = Math.min(100, (this.state.tank_happiness || 0) + 6);
    this.state.tank_dirt_extra = Math.min(50, (this.state.tank_dirt_extra || 0) + 4);
    this.syncTankCleanliness();
    this.state.gold += 30;
    this.addExp(15);
    if (this.getTankFishIds().length >= MAX_TANK_FISH && this.state.tank_happiness >= 100 && this.state.tank_hunger >= 100) {
      this.state.quest_progress.tank_perfect_reached = true;
    }
    if (this.audio) this.audio.playSfx("pickup");
    this.save();
    return { ok: true, msg: "Đã cho cá ăn! Độ no +18%, Độ vui +6%, +30 Vàng & +15 EXP!" };
  }

  pokeTankFish(fishName = "") {
    this.state.tank_happiness = Math.min(100, (this.state.tank_happiness || 0) + 8);
    this.state.quest_progress.tank_pokes = (this.state.quest_progress.tank_pokes || 0) + 1;
    if (this.getTankFishIds().length >= MAX_TANK_FISH && this.state.tank_happiness >= 100 && this.state.tank_hunger >= 100) {
      this.state.quest_progress.tank_perfect_reached = true;
    }
    if (this.audio) this.audio.playSfx("click");
    this.save();
    return { ok: true, msg: `${fishName || "Cá trong bể"} giật mình bơi vọt thích thú! Độ vui +8%!` };
  }

  petTankFish() {
    this.state.tank_happiness = Math.min(100, (this.state.tank_happiness || 0) + 14);
    this.state.gold += 25;
    if (this.audio) this.audio.playSfx("pickup");
    this.save();
    return { ok: true, msg: "Đã vuốt ve đàn cá! Độ vui +14% ❤️ (+25 Vàng)" };
  }

  cleanTank() {
    this.state.tank_last_cleaned_unix = this.nowUnix();
    this.state.tank_dirt_extra = 0;
    this.state.tank_cleanliness = 100;
    this.state.tank_happiness = Math.min(100, (this.state.tank_happiness || 0) + 10);
    this.state.quest_progress.tank_cleans = (this.state.quest_progress.tank_cleans || 0) + 1;
    this.state.gold += 50;
    if (this.audio) this.audio.playSfx("chest");
    this.save();
    return { ok: true, msg: "Đã dọn sạch vết ố vàng! Bể cá trong xanh lấp lánh ✨ (+10% Độ vui, +50 Vàng)" };
  }

  // --- GUILD CREATE / JOIN / AVATAR ---
  getGuildAvatarDef(id) {
    return GUILD_AVATARS.find((a) => a.id === id) || GUILD_AVATARS[0];
  }

  createGuild({ name, slogan, avatarId, joinMode, reqLevel }) {
    const cleanName = String(name || "").trim().slice(0, 20);
    if (cleanName.length < 3) return { ok: false, msg: "Tên Bang Hội cần từ 3 đến 20 ký tự!" };
    if (this.state.gold < GUILD_CREATE_COST) {
      return { ok: false, msg: `Cần ${formatNum(GUILD_CREATE_COST)} Vàng để tạo Bang Hội!` };
    }
    this.state.gold -= GUILD_CREATE_COST;
    this.state.guild_name = cleanName;
    this.state.guild_slogan = String(slogan || "Đoàn kết săn Boss Đại Dương!").trim().slice(0, 120);
    this.state.guild_avatar = this.getGuildAvatarDef(avatarId).id;
    this.state.guild_join_mode = ["Tự Do", "Cần Duyệt", "Đóng"].includes(joinMode) ? joinMode : "Tự Do";
    this.state.guild_req_level = Math.max(1, Math.min(100, Number(reqLevel) || 1));
    this.state.guild_role = "Bang Chủ";
    this.state.guild_points = Math.max(this.state.guild_points || 0, 100);
    if (this.audio) this.audio.playSfx("levelup");
    this.save();
    return { ok: true, msg: `Thành lập Bang Hội [${cleanName}] thành công!` };
  }

  joinGuild(guildObj) {
    if (!guildObj || !guildObj.name) return { ok: false, msg: "Bang Hội không hợp lệ!" };
    if ((this.state.level || 1) < (guildObj.reqLevel || 1)) {
      return { ok: false, msg: `Bang này yêu cầu tối thiểu LV.${guildObj.reqLevel}!` };
    }
    this.state.guild_name = guildObj.name;
    this.state.guild_slogan = guildObj.slogan || "";
    this.state.guild_avatar = this.getGuildAvatarDef(guildObj.avatar).id;
    this.state.guild_join_mode = guildObj.mode || "Tự Do";
    this.state.guild_req_level = guildObj.reqLevel || 1;
    this.state.guild_role = "Thành Viên";
    if (this.audio) this.audio.playSfx("upgrade_ok");
    this.save();
    return { ok: true, msg: `Đã gia nhập Bang Hội [${guildObj.name}]!` };
  }

  updateGuildAvatar(avatarId) {
    if (!this.state.guild_name) return { ok: false, msg: "Bạn chưa ở trong Bang Hội nào!" };
    const av = this.getGuildAvatarDef(avatarId);
    this.state.guild_avatar = av.id;
    this.save();
    return { ok: true, msg: `Đã đổi Avatar Bang Hội sang [${av.name}]!` };
  }

  leaveGuild() {
    if (!this.state.guild_name) return { ok: false, msg: "Bạn chưa tham gia Bang Hội nào!" };
    const old = this.state.guild_name;
    this.state.guild_name = "";
    this.state.guild_slogan = "";
    this.state.guild_role = "";
    this.save();
    return { ok: true, msg: `Đã rời khỏi Bang Hội [${old}].` };
  }

  // --- TITLES (64 Balanced Titles — STRICTLY NON-STACKING: only active equipped title applies!) ---
  getTitleById(id) {
    return this.titleDefs.find((t) => t.id === id) || null;
  }

  getTitleDef(nameOrId) {
    return this.titleDefs.find((t) => t.name === nameOrId || t.id === nameOrId)
      || this.titleDefs.find((t) => t.id === "t_25")
      || this.titleDefs[0];
  }

  _getUniqueGearIds() {
    const ids = new Set();
    for (const sk of SLOT_KEYS) {
      if (this.state.equipped_gear[sk]) ids.add(this.state.equipped_gear[sk]);
    }
    for (const pid of this.state.inventory_gear || []) if (pid) ids.add(pid);
    return ids;
  }

  _hasFullSet(setCode, minTier = 1) {
    const owned = this._getUniqueGearIds();
    for (const s of this.data.equipmentSets) {
      if (s.tier < minTier) continue;
      if (!String(s.id).endsWith(`-${setCode}`)) continue;
      const pieces = this.getPiecesForSet(s.id);
      if (pieces.length === 6 && pieces.every((p) => owned.has(p.id))) return true;
    }
    return false;
  }

  _getMyRank() {
    const me = this.state.player_name || "Thợ Săn Biển";
    const idx = this.leaderboard.findIndex((x) => x.isMe || x.name === me);
    return idx === -1 ? 999 : idx + 1;
  }

  _calcMinSlotStar() {
    let m = 15;
    for (const sk of SLOT_KEYS) m = Math.min(m, Number(this.state.slot_stars[sk] || 0));
    return m;
  }

  isTitleUnlocked(td) {
    if (!td) return false;
    if (td.defaultUnlocked) return true;
    const st = this.state;
    const qp = st.quest_progress || {};
    const bosses = st.bosses_defeated || [];
    const seenM = st.monsters_seen || [];
    const ownedF = st.owned_fish || [];
    const minStar = this._calcMinSlotStar();
    const speciesCount = ownedF.length + seenM.length;

    // Compound checks must ALL pass when present on a single title definition!
    if (td.reqStarfish && (st.starfish_total || 0) < td.reqStarfish) return false;
    if (td.reqDepth && (st.max_depth_m || 0) < td.reqDepth) return false;
    if (td.reqBossId && !bosses.includes(td.reqBossId)) return false;
    if (td.reqBosses && bosses.length < td.reqBosses) return false;
    if (td.reqBossKills && (qp.boss_kills || 0) < td.reqBossKills) return false;
    if (td.reqBossB3Kills && (qp.boss_b3_kills || 0) < td.reqBossB3Kills) return false;
    if (td.reqBoss30s && !qp.boss_30s_killed) return false;
    if (td.reqLowHpBoss && !qp.low_hp_boss_killed) return false;
    if (td.reqCleanBossB5 && !qp.clean_boss_b5_killed) return false;
    if (td.reqKills && (qp.kills || 0) < td.reqKills) return false;
    if (td.reqMonsters && !td.reqMonsters.every((mid) => seenM.includes(mid))) return false;
    if (td.reqChestsOpened && (qp.chests_opened || 0) < td.reqChestsOpened) return false;
    if (td.reqChestsB4 && (qp.chests_b4_opened || 0) < td.reqChestsB4) return false;
    if (td.reqDailyQuests && (qp.daily_quests_done || 0) < td.reqDailyQuests) return false;
    if (td.reqSpecies && speciesCount < td.reqSpecies) return false;
    if (td.reqAllSpecies && speciesCount < td.reqAllSpecies) return false;
    if (td.reqPlayerFishCount && ownedF.length < td.reqPlayerFishCount) return false;
    if (td.reqMonsterCount && seenM.length < td.reqMonsterCount) return false;
    if (td.reqUniqueGear && this._getUniqueGearIds().size < td.reqUniqueGear) return false;
    if (td.reqCraftedB7 && !qp.crafted_b7) return false;
    if (td.reqResStar && minStar < td.reqResStar) return false;
    if (td.reqFullSetCode && !this._hasFullSet(td.reqFullSetCode, td.reqSetMinTier || 1)) return false;
    if (td.reqFishTier7 && !ownedF.some((id) => (this.playerById.get(id)?.tier || 0) >= 7)) return false;
    if (td.reqRank && (this._getMyRank() > td.reqRank || (st.best_score || 0) <= 0)) return false;
    if (td.reqGuild && !st.guild_name) return false;
    if (td.reqGuildFounder && !(st.guild_name && st.guild_role === "Bang Chủ" && (qp.guild_members || 1) > 20)) return false;
    if (td.reqGuildBossWeeks && (qp.guild_boss_weeks || 0) < td.reqGuildBossWeeks) return false;
    if (td.reqGuildRank1 && !qp.guild_rank1) return false;
    if (td.reqTankFull && this.getTankFishIds().length < MAX_TANK_FISH) return false;
    if (td.reqTankPerfect && !qp.tank_perfect_reached) return false;
    if (td.reqTankCleans && (qp.tank_cleans || 0) < td.reqTankCleans) return false;
    if (td.reqTankPokes && (qp.tank_pokes || 0) < td.reqTankPokes) return false;
    if (td.reqFriendsDm && !((st.friends || []).length >= td.reqFriendsDm && (qp.dm_friends_sent || 0) > 0)) return false;
    if (td.reqNightDays && (qp.night_hunt_days || 0) < td.reqNightDays) return false;
    if (td.reqTop10Days && (qp.top10_days || 0) < td.reqTop10Days) return false;
    return true;
  }

  equipTitle(name) {
    const td = this.titleDefs.find((t) => t.name === name || t.id === name);
    if (!td) return { ok: false, msg: "Không tìm thấy danh hiệu!" };
    if (!this.isTitleUnlocked(td)) return { ok: false, msg: `Chưa đạt điều kiện mở khóa: ${td.desc}` };
    this.state.equipped_title = td.name;
    if (this.audio) this.audio.playSfx("upgrade_ok");
    this.save();
    return { ok: true, msg: `Đã đeo [${td.name}] (${td.bonus}) — Chỉ kích hoạt danh hiệu đang đeo!` };
  }

  setShowTitleOverhead(flag) {
    this.state.show_title_overhead = Boolean(flag);
    this.save();
  }

  getFishUnlockCost(fish) {
    return fish.tier === 0 ? 0 : Math.round(3000 * Math.pow(3.2, fish.tier - 1));
  }

  // --- RUN FINALIZATION (60% death score + drop carried chests; 100% HOME return) ---
  finalizeRun(runScore, runGold, runExp, runStarfish, carriedChests, safeReturn, maxDepthM = 0) {
    const tMods = this.getActiveTitleMods();
    const keptScore = safeReturn ? runScore : Math.floor(runScore * DEATH_SCORE_KEEP_RATIO);
    const boostedGold = Math.round(runGold * (1 + (tMods.goldPct || 0) / 100));
    const boostedExp = Math.round(runExp * (1 + (tMods.expPct || 0) / 100));
    this.state.gold += boostedGold;
    this.state.starfish_total += runStarfish;
    this.state.max_depth_m = Math.max(this.state.max_depth_m || 0, Math.round(maxDepthM || 0));
    this.state.quest_progress.starfish = (this.state.quest_progress.starfish || 0) + runStarfish;
    this.addExp(boostedExp);

    let isRecord = false;
    if (keptScore > this.state.best_score) {
      this.state.best_score = keptScore;
      isRecord = true;
    }

    let storedChests = 0;
    let lostChests = 0;
    if (safeReturn) {
      for (const ct of carriedChests) {
        const res = this.addChestToHome(ct);
        if (res.ok) storedChests++;
        else lostChests++;
      }
    } else {
      lostChests = carriedChests.length;
    }

    this.submitLeaderboardScore(this.state.best_score);
    this.save();
    return { keptScore, runGold: boostedGold, runExp: boostedExp, runStarfish, storedChests, lostChests, isRecord };
  }

  // --- SOCIAL ---
  submitLeaderboardScore(score) {
    const name = this.state.player_name || "Thợ Săn Biển";
    const fishName = this.getSelectedFish().name;
    const existing = this.leaderboard.find((x) => x.isMe || x.name === name);
    if (existing) {
      existing.score = Math.max(existing.score, score);
      existing.fish = fishName;
      existing.starfish = this.state.starfish_total;
    } else if (score > 0) {
      this.leaderboard.push({ name, score, fish: fishName, starfish: this.state.starfish_total, isMe: true });
    }
    this.leaderboard.sort((a, b) => b.score - a.score);
  }

  claimQuest(qid) {
    const q = this.questDefs.find((x) => x.id === qid);
    if (!q) return { ok: false, msg: "Không tìm thấy nhiệm vụ!" };
    const claimed = this.state.quest_progress.claimed || [];
    if (claimed.includes(qid)) return { ok: false, msg: "Đã nhận nhiệm vụ này!" };
    const curr = q.key === "best_score" ? this.state.best_score : (this.state.quest_progress[q.key] || 0);
    if (curr < q.target) return { ok: false, msg: `Chưa hoàn thành (${curr}/${q.target})!` };
    claimed.push(qid);
    this.state.quest_progress.claimed = claimed;
    if (q.tab === 0) {
      this.state.quest_progress.daily_quests_done = (this.state.quest_progress.daily_quests_done || 0) + 1;
    }
    this.state.gold += q.gold;
    this.state.gems += q.gems;
    if (this.audio) this.audio.playSfx("chest");
    this.save();
    return { ok: true, msg: `Nhận thưởng: +${formatNum(q.gold)} Vàng, +${q.gems} KC!` };
  }

  claimMail(mid) {
    const m = this.mailList.find((x) => x.id === mid);
    if (!m) return { ok: false, msg: "Không tìm thấy thư!" };
    if (this.state.mail_claimed.includes(mid)) return { ok: false, msg: "Đã nhận thư này!" };
    this.state.mail_claimed.push(mid);
    this.state.gold += m.gold || 0;
    this.state.gems += m.gems || 0;
    if (m.stones1) this.addStones(1, m.stones1);
    if (this.audio) this.audio.playSfx("chest");
    this.save();
    return { ok: true, msg: `Đã nhận quà thư: +${formatNum(m.gold)} Vàng, +${m.gems} KC, +${m.stones1} Đá B1!` };
  }

  getSortedInventoryEntries(filterSlot = "all", sortMode = "pr_desc") {
    const slotOrder = { weapon: 0, armor: 1, head: 2, eye: 3, tail: 4, relic: 5 };
    const entries = [];
    this.state.inventory_gear.forEach((pid, invIdx) => {
      const piece = this.pieceById.get(pid);
      if (!piece) return;
      if (filterSlot && filterSlot !== "all" && piece.slot !== filterSlot) return;
      const set = this.setById.get(piece.setId);
      entries.push({ invIdx, piece, set });
    });
    entries.sort((a, b) => {
      if (sortMode === "pr_asc") return (a.piece.power - b.piece.power) || (a.piece.tier - b.piece.tier);
      if (sortMode === "tier_desc") return (b.piece.tier - a.piece.tier) || (b.piece.power - a.piece.power);
      if (sortMode === "set_asc") {
        const sa = String(a.piece.setId || "").split("-")[1] || "9";
        const sb = String(b.piece.setId || "").split("-")[1] || "9";
        return sa.localeCompare(sb) || (b.piece.tier - a.piece.tier) || (b.piece.power - a.piece.power);
      }
      if (sortMode === "slot_asc") {
        return ((slotOrder[a.piece.slot] ?? 9) - (slotOrder[b.piece.slot] ?? 9)) || (b.piece.power - a.piece.power);
      }
      // Default: pr_desc
      return (b.piece.power - a.piece.power) || (b.piece.tier - a.piece.tier);
    });
    return entries;
  }

  // --- FRIENDS & PRIVATE DM (Strictly friends-only private chat!) ---
  isFriend(friendId) {
    return (this.state.friends || []).some((f) => f.id === friendId);
  }

  getFriendById(friendId) {
    return (this.state.friends || []).find((f) => f.id === friendId) || null;
  }

  acceptFriendRequest(reqId) {
    const reqs = this.state.friend_requests || [];
    const idx = reqs.findIndex((r) => r.id === reqId);
    if (idx === -1) return { ok: false, msg: "Không tìm thấy lời mời kết bạn!" };
    if ((this.state.friends || []).length >= MAX_FRIENDS) {
      return { ok: false, msg: `Danh sách bạn bè đã đầy (${MAX_FRIENDS}/${MAX_FRIENDS})!` };
    }
    const req = reqs[idx];
    reqs.splice(idx, 1);
    const fid = `f_${req.name.toLowerCase().replace(/[^a-z0-9]/g, "") || Date.now()}`;
    if (!this.state.friends.some((f) => f.id === fid || f.name.toLowerCase() === req.name.toLowerCase())) {
      this.state.friends.unshift({
        id: fid,
        name: req.name,
        avatar_id: req.avatar_id || "av_01",
        level: req.level || 1,
        power: req.power || 1200,
        fish: req.fish || "Cá Bảy Màu Xanh",
        guild: req.guild || "Chưa gia nhập",
        online: req.online !== false,
        status_text: req.online !== false ? "Trực tuyến" : "Ngoại tuyến",
        unread: 0,
      });
      if (!this.state.dm_threads[fid]) {
        this.state.dm_threads[fid] = [
          { sender: req.name, avatar_id: req.avatar_id || "av_01", text: req.note || "Rất vui được kết bạn với bạn! 🤝", time: nowHHMM(), mine: false },
        ];
      }
    }
    this.save();
    return { ok: true, msg: `Đã chấp nhận kết bạn với ${req.name}!` };
  }

  declineFriendRequest(reqId) {
    const reqs = this.state.friend_requests || [];
    const idx = reqs.findIndex((r) => r.id === reqId);
    if (idx === -1) return { ok: false, msg: "Không tìm thấy lời mời!" };
    const [removed] = reqs.splice(idx, 1);
    this.save();
    return { ok: true, msg: `Đã từ chối lời mời của ${removed.name}.` };
  }

  addFriend(profileOrName) {
    if ((this.state.friends || []).length >= MAX_FRIENDS) {
      return { ok: false, msg: `Danh sách bạn bè đã đầy (${MAX_FRIENDS}/${MAX_FRIENDS})!` };
    }
    let prof = null;
    if (typeof profileOrName === "string") {
      const clean = profileOrName.trim().slice(0, 24);
      if (!clean) return { ok: false, msg: "Vui lòng nhập tên hoặc ID người chơi!" };
      if (clean.toLowerCase() === (this.state.player_name || "").toLowerCase()) {
        return { ok: false, msg: "Không thể tự kết bạn với chính mình!" };
      }
      const foundRecent = this.recentOceanPlayers.find((p) => p.name.toLowerCase() === clean.toLowerCase() || p.id.toLowerCase() === clean.toLowerCase());
      prof = foundRecent || {
        id: `f_${clean.toLowerCase().replace(/[^a-z0-9]/g, "")}_${Math.floor(10 + Math.random() * 89)}`,
        name: clean,
        avatar_id: `av_${String(1 + (clean.length % 10)).padStart(2, "0")}`,
        level: 5 + (clean.length * 3) % 35,
        power: 1800 + (clean.length * 730) % 9000,
        fish: "Cá Mập Hổ Bãi Đá",
        guild: "Chưa gia nhập",
        online: true,
        status_text: "Trực tuyến",
      };
    } else if (profileOrName && profileOrName.name) {
      prof = profileOrName;
    }
    if (!prof) return { ok: false, msg: "Thông tin người chơi không hợp lệ!" };
    if (this.state.friends.some((f) => f.id === prof.id || f.name.toLowerCase() === prof.name.toLowerCase())) {
      return { ok: false, msg: `${prof.name} đã có trong danh sách bạn bè!` };
    }
    const fid = prof.id && prof.id.startsWith("f_") ? prof.id : `f_${prof.name.toLowerCase().replace(/[^a-z0-9]/g, "") || Date.now()}`;
    this.state.friends.unshift({
      id: fid,
      name: prof.name,
      avatar_id: prof.avatar_id || "av_01",
      level: prof.level || 1,
      power: prof.power || 1500,
      fish: prof.fish || "Cá Bảy Màu Xanh",
      guild: prof.guild || "Chưa gia nhập",
      online: prof.online !== false,
      status_text: prof.online !== false ? "Trực tuyến" : (prof.status_text || "Ngoại tuyến"),
      unread: 0,
    });
    if (!this.state.dm_threads[fid]) {
      this.state.dm_threads[fid] = [
        { sender: prof.name, avatar_id: prof.avatar_id || "av_01", text: `Chào ${this.state.player_name}! Đã trở thành bạn bè — nhắn mình khi đi săn Boss nhé! 🦈`, time: nowHHMM(), mine: false },
      ];
    }
    this.save();
    return { ok: true, friendId: fid, msg: `Đã kết bạn thành công với ${prof.name}!` };
  }

  removeFriend(friendId) {
    const idx = (this.state.friends || []).findIndex((f) => f.id === friendId);
    if (idx === -1) return { ok: false, msg: "Không tìm thấy bạn bè!" };
    const [removed] = this.state.friends.splice(idx, 1);
    this.save();
    return { ok: true, msg: `Đã xóa ${removed.name} khỏi danh sách bạn bè.` };
  }

  markDmRead(friendId) {
    const f = this.getFriendById(friendId);
    if (f && f.unread) {
      f.unread = 0;
      this.save();
    }
  }

  sendPrivateMessage(friendId, text) {
    const friend = this.getFriendById(friendId);
    if (!friend) {
      return { ok: false, msg: "Chỉ được trò chuyện riêng với bạn bè đã kết bạn!" };
    }
    const clean = String(text || "").trim().slice(0, 180);
    if (!clean) return { ok: false, msg: "Tin nhắn trống!" };
    if (!this.state.dm_threads[friendId]) this.state.dm_threads[friendId] = [];
    this.state.dm_threads[friendId].push({
      sender: this.state.player_name || "Bạn",
      avatar_id: this.state.avatar_id || "av_01",
      text: clean,
      time: nowHHMM(),
      mine: true,
    });
    if (this.state.dm_threads[friendId].length > 60) this.state.dm_threads[friendId].shift();
    this.state.quest_progress.dm_friends_sent = (this.state.quest_progress.dm_friends_sent || 0) + 1;
    friend.unread = 0;
    this.save();
    return { ok: true, text: clean };
  }

  sendChat(channel, text) {
    if (channel === "Hệ Thống") return { ok: false, msg: "Kênh Hệ Thống chỉ đọc!" };
    const clean = String(text || "").trim().slice(0, 180);
    if (!clean) return { ok: false, msg: "Tin nhắn trống!" };
    if (!this.chatMessages[channel]) this.chatMessages[channel] = [];
    this.chatMessages[channel].push({
      sender: this.state.player_name || "Bạn",
      avatar_id: this.state.avatar_id || "av_01",
      text: clean,
      time: nowHHMM(),
      mine: true,
    });
    if (this.chatMessages[channel].length > 40) this.chatMessages[channel].shift();
    this.emit();
    return { ok: true, text: clean };
  }
}
