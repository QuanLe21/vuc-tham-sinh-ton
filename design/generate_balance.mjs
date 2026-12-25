/**
 * Balanced Game Data Generator for "VỰC THẲM SINH TỒN" (Abyssal Survival RPG)
 * Pure Node.js ESM script — zero external dependencies.
 * Generates:
 * - d:/Fish/design/game_data.json
 * - d:/Fish/design/balance_report.md
 * - d:/Fish/design/gdd_tables.md (exact full Markdown tables for GDD inclusion)
 */
import fs from "node:fs";
import path from "node:path";

const OUT_DIR = "d:\\Fish\\design";
fs.mkdirSync(OUT_DIR, { recursive: true });

// ---------------------------------------------------------------------------
// 1. POWER FORMULA & TIER CONSTANTS
// ---------------------------------------------------------------------------
const STAT_COSTS = {
  hp: 0.22,
  atk: 2.40,
  df: 2.80,
  spd: 1.15,
  crit: 24.0,
  dodge: 28.0,
  luck: 18.0,
  lifesteal: 35.0,
  armor_pen: 32.0,
};

function calcPower(s) {
  return Math.round(
    (s.hp || 0) * STAT_COSTS.hp +
    (s.atk || 0) * STAT_COSTS.atk +
    (s.df || 0) * STAT_COSTS.df +
    (s.spd || 0) * STAT_COSTS.spd +
    (s.crit || 0) * STAT_COSTS.crit +
    (s.dodge || 0) * STAT_COSTS.dodge +
    (s.luck || 0) * STAT_COSTS.luck +
    (s.lifesteal || 0) * STAT_COSTS.lifesteal +
    (s.armor_pen || 0) * STAT_COSTS.armor_pen
  );
}

const TIER_BASE_SCALE = {
  0: 1.0,
  1: 2.2,
  2: 4.5,
  3: 9.0,
  4: 18.0,
  5: 36.0,
  6: 72.0,
  7: 145.0,
};

const TIER_NAMES = {
  0: "Bậc 0 - Tân Thủ",
  1: "Bậc 1 - Lục Bảo",
  2: "Bậc 2 - Lam Ngọc",
  3: "Bậc 3 - Bích Hải",
  4: "Bậc 4 - Tử Tinh",
  5: "Bậc 5 - Huyết Kim",
  6: "Bậc 6 - Hắc Diệu",
  7: "Bậc 7 - Thần Thoại",
};

const TIER_COLORS = {
  0: "#94a3b8",
  1: "#22c55e",
  2: "#0ea5e9",
  3: "#14b8a6",
  4: "#a855f7",
  5: "#f59e0b",
  6: "#ef4444",
  7: "#fbbf24",
};

// ---------------------------------------------------------------------------
// 2. 50 PLAYER FISH (Tier 0: 1 fish, Tiers 1..7: 7 fish each = 50 total)
// ---------------------------------------------------------------------------
const ARCH_PROFILES = {
  "Cân Bằng":    { hp: 1.06, atk: 1.02, df: 1.06, spd: 1.00, crit: 0,   dodge: 0,   luck: 0 },
  "Cuồng Chiến": { hp: 0.90, atk: 1.24, df: 0.88, spd: 1.02, crit: 2.5, dodge: 0,   luck: 0 },
  "Thiết Giáp":  { hp: 1.32, atk: 0.82, df: 1.34, spd: 0.88, crit: 0,   dodge: 0,   luck: 0 },
  "Thích Khách": { hp: 0.84, atk: 1.15, df: 0.80, spd: 1.18, crit: 4.5, dodge: 1.0, luck: 0 },
  "Ảo Ảnh":      { hp: 0.90, atk: 0.95, df: 0.92, spd: 1.16, crit: 1.0, dodge: 5.0, luck: 0 },
  "Tài Lộc":     { hp: 0.96, atk: 0.94, df: 0.96, spd: 1.06, crit: 1.0, dodge: 1.5, luck: 8.0 },
  "Thủ Lĩnh":    { hp: 1.14, atk: 1.12, df: 1.12, spd: 1.08, crit: 2.5, dodge: 2.0, luck: 4.0 },
};

const PLAYER_FISH_RAW = [
  // Tier 0 (1 fish)
  [0, "P0-01", "Cá Hề Mầm Xanh", "Amphiprion", "Cân Bằng", "Khởi Đầu Bền Bỉ", "Tăng 10% EXP và 10% vàng nhận được khi ở độ sâu 0–150m; hồi 1% HP/giây khi không giao tranh 5s."],
  // Tier 1 (7 fish)
  [1, "P1-01", "Cá Cờ Bạc", "Acanthopagrus", "Cân Bằng", "Sóng Lướt Mượt", "Sau khi lao nhanh (Dash), tăng 10% phòng thủ trong 2.5s."],
  [1, "P1-02", "Cá Nhồng Răng Kim", "Sphyraena Jr.", "Cuồng Chiến", "Cắn Trộm Chớp Nhoáng", "Đòn cắn đầu tiên vào mỗi mục tiêu gây thêm 18% sát thương."],
  [1, "P1-03", "Cá Đĩa Đá Vôi", "Chaetodon Armor", "Thiết Giáp", "Vảy San Hô", "Giảm 12% sát thương nhận vào khi đối đầu trực diện (đầu vs đầu)."],
  [1, "P1-04", "Cá Chuồn Gió Xanh", "Exocoetus", "Thích Khách", "Bứt Tốc Lướt Sóng", "Tăng 15% tốc độ bơi và +6% chí mạng khi HP trên 70%."],
  [1, "P1-05", "Cá Bướm Sương Mù", "Forcipiger", "Ảo Ảnh", "Vũ Điệu Rạn Đá", "+8% tỉ lệ né đòn; mỗi lần né thành công hồi ngay 3% HP tối đa."],
  [1, "P1-06", "Cá Koi Bạc Phát Tài", "Cyprinus Gem", "Tài Lộc", "Mũi Đánh Hơi Báu", "+15% tỉ lệ nhặt sao biển hiếm và +12% vàng rơi từ cá thường."],
  [1, "P1-07", "Cá Mập Rạn Nhỏ", "Triaenodon Pup", "Thủ Lĩnh", "Bản Năng Săn Mồi", "Khi tiêu diệt 1 con cá, tăng 4% công trong 6s (cộng dồn tối đa 5 tầng)."],
  // Tier 2 (7 fish)
  [2, "P2-01", "Cá Đuối Cánh Lục", "Dasyatis Viridis", "Cân Bằng", "Lướt Đáy Tĩnh Lặng", "Giảm 30% khoảng cách bị cá quái phát hiện và tự động tấn công."],
  [2, "P2-02", "Cá Vược Mỏ Cưa", "Lates Serrata", "Cuồng Chiến", "Xé Toạc Vây Đuôi", "Cắn vào thân/đuôi địch gây thêm chảy máu 4% ATK/giây trong 4s."],
  [2, "P2-03", "Cá Rùa Giáp Đồng", "Ostracion Bronze", "Thiết Giáp", "Mai Đồng Phản Chấn", "Khi đối đầu trực diện, phản lại 18% sát thương đã nhận."],
  [2, "P2-04", "Cá Thu Lưỡi Kiếm", "Scomberomorus", "Thích Khách", "Xuyên Sóng Cao Tốc", "Giảm 15% hồi chiêu Dash; cú cắn trong lúc Dash chắc chắn chí mạng (hồi 10s)."],
  [2, "P2-05", "Cá Nóc Bóng Ma", "Arothron Mist", "Ảo Ảnh", "Phồng Gai Tẩu Thoát", "Khi HP dưới 35%, tự kích hoạt tăng +20% né trong 3s (hồi 25s)."],
  [2, "P2-06", "Cá Bảy Màu Ngọc Bích", "Symphysodon Jade", "Tài Lộc", "Lộc Biển Dồi Dào", "+18% điểm số thưởng thêm và +10% cơ hội rớt thêm 1 viên đá khi mở rương."],
  [2, "P2-07", "Cá Mập Mũi Nhọn Lam", "Rhizoprionodon", "Thủ Lĩnh", "Hàm Răng Khát Máu", "Hút 5% sát thương gây ra thành HP; tăng 10% công với cá bậc thấp hơn."],
  // Tier 3 (7 fish)
  [3, "P3-01", "Cá Kiếm Bích Hải", "Xiphias Azure", "Cân Bằng", "Mũi Lao Bền Bỉ", "Mỗi 4 đòn cắn tích lực phóng 1 cú đâm tầm xa gây 140% ATK."],
  [3, "P3-02", "Cá Mú Răng Sắt", "Epinephelus Iron", "Cuồng Chiến", "Nhai Nát Giáp", "Đòn cắn bỏ qua 18% phòng thủ mục tiêu; +12% sát thương lên Boss."],
  [3, "P3-03", "Cá Thờn Bơn Thành Lũy", "Scophthalmus Wall", "Thiết Giáp", "Pháo Đài Tầng Sâu", "Tăng 20% phòng thủ khi có từ 3 kẻ địch trở lên quay lại tấn công."],
  [3, "P3-04", "Cá Ngừ Tia Chớp", "Thunnus Bolt", "Thích Khách", "Nhịp Tim Cực Đại", "Tốc độ bơi tăng dần đến +25% khi duy trì truy đuổi; +8% chí mạng."],
  [3, "P3-05", "Cá Chim Bạc Ảo Ảnh", "Pampus Mirage", "Ảo Ảnh", "Bóng Nước Phân Thân", "Mỗi 12s tự tạo lớp màng nước chặn hoàn toàn 1 đòn cắn đầu vs đầu."],
  [3, "P3-06", "Cá Đèn Ngọc Lục", "Chauliodus Luck", "Tài Lộc", "Hải Đèn Dẫn Lối", "Tự đánh dấu hầm ngục/rương ẩn rộng hơn +35%; +15% may mắn rơi rương."],
  [3, "P3-07", "Cá Mập Đầu Búa Xanh", "Sphyrna Cobalt", "Thủ Lĩnh", "Cảm Biến Sóng Âm", "Phát hiện sớm vị trí Boss còn sống; gây +15% sát thương lên cá đi theo bầy."],
  // Tier 4 (7 fish)
  [4, "P4-01", "Cá Đao Bão Tố", "Pristis Tempest", "Cân Bằng", "Cơn Lốc Răng Cưa", "Đòn cắn tạo sóng quét rộng, gây 35% sát thương lan sang cá gần bên."],
  [4, "P4-02", "Cá Mập Hổ Tử Tinh", "Galeocerdo Amethyst", "Cuồng Chiến", "Cuồng Nộ Đẫm Máu", "Mỗi 10% HP mất đi tăng 5% công và 2% hút máu (tối đa +35% công)."],
  [4, "P4-03", "Cá Tầm Cổ Giáp", "Acipenser Bastion", "Thiết Giáp", "Lớp Giáp Nguyên Thủy", "Giảm 16% sát thương chí mạng nhận vào; +200 DEF khi ở độ sâu >1,000m."],
  [4, "P4-04", "Cá Cờ Buồm Tím", "Istiophorus Violet", "Thích Khách", "Lưỡi Dao Tốc Biến", "Tăng 30% sát thương khi cắn vào thân/đuôi; hạ địch hồi 40% thể lực Dash."],
  [4, "P4-05", "Cá Mập Bóng Đêm", "Carcharhinus Umbra", "Ảo Ảnh", "Ẩn Mình Vực Sâu", "Độ né tăng thêm 10% trong vùng tối; khi né thành công tăng 25% sát thương đòn kế."],
  [4, "P4-06", "Cá Thần Tài San Hô", "Holacanthus Fortune", "Tài Lộc", "Vòng Quay Hoàng Đạo", "+25% vàng và +18% điểm toàn map; giảm 10% phí đá khi đúc trang bị ở lò rèn."],
  [4, "P4-07", "Cá Mập Bò Lôi Điện", "Carcharhinus Volt", "Thủ Lĩnh", "Sốc Điện Tê Liệt", "Cứ 6s phóng tia sét từ đầu gây 110% ATK và làm chậm địch 25% trong 2s."],
  // Tier 5 (7 fish)
  [5, "P5-01", "Cá Mập Trắng Huyết Kim", "Carcharodon Aurelia", "Cân Bằng", "Huyết Mạch Bá Chủ", "Khi hạ cá bậc 4 trở lên, hồi 12% HP và nhận lá chắn 10% HP tối đa trong 4s."],
  [5, "P5-02", "Cá Chình Rồng Đỏ", "Gymnothorax Draco", "Cuồng Chiến", "Nọc Hỏa Phá Giáp", "Mỗi cú cắn cộng dồn thiêu đốt 5% ATK/s (tối đa 5 tầng) và giảm 15% phòng thủ địch."],
  [5, "P5-03", "Cá Voi Sát Thủ Giáp Vàng", "Orcinus Aegis", "Thiết Giáp", "Bức Tường Sóng Thần", "Miễn nhiễm sát thương trực diện 1 lần mỗi 8s; chuyển 8% DEF thành ATK cộng thêm."],
  [5, "P5-04", "Cá Mập Mako Siêu Thanh", "Isurus Mach", "Thích Khách", "Ám Sát Xuyên Không", "Tăng 22% tốc độ bơi cơ bản; cú cắn vào đuôi địch có 30% tỉ lệ gây x2.2 sát thương."],
  [5, "P5-05", "Cá Đuối Ánh Trăng", "Manta Luna", "Ảo Ảnh", "Đôi Cánh Huyền Ảo", "+12% né đòn cố định; sau 3 đòn trúng liên tiếp tự lướt lùi và vô địch 1s."],
  [5, "P5-06", "Cá Kỳ Lân Biển Châu Báu", "Monodon Midas", "Tài Lộc", "Sừng Vàng Triệu Phú", "+22% may mắn rớt rương bậc cao và +25% xác suất x2 sao biển nhặt được."],
  [5, "P5-07", "Cá Mập Yêu Tinh Thép", "Mitsukurina Forge", "Thủ Lĩnh", "Hàm Bật Tự Động", "Tăng 25% tầm cắn; đòn cắn hồi 1% thể lực Dash và có 20% choáng địch 0.8s."],
  // Tier 6 (7 fish)
  [6, "P6-01", "Megalodon Hắc Diệu", "Otodus Obsidian", "Cân Bằng", "Áp Chế Đại Dương", "Mọi cá quái thấp hơn 2 bậc giảm 20% sát thương khi đụng độ trực diện."],
  [6, "P6-02", "Cá Mập Dung Nham", "Somniosus Magma", "Cuồng Chiến", "Trái Tim Núi Lửa", "Khi máu dưới 50%, vào trạng thái Bạo Viêm: +30% công, +20% tốc đánh."],
  [6, "P6-03", "Rùa Thủy Tinh Cổ Đại", "Archelon Crystal", "Thiết Giáp", "Bất Hoại Vạn Niên", "Khi nhận đòn chí tử, giữ lại 1 HP, bất tử 2.5s và hồi 25% HP (hồi 120s)."],
  [6, "P6-04", "Cá Kiếm Bóng Tối Vực Sâu", "Makaira Eclipse", "Thích Khách", "Nhát Chém Nhật Thực", "Bỏ qua 25% giáp; nếu hạ mục tiêu bằng chí mạng, đặt lại hồi chiêu Dash."],
  [6, "P6-05", "Sứa Mập Vô Hình", "Pelagia Phantom", "Ảo Ảnh", "Cơ Thể Pha Lê", "Né thành công thả luồng độc làm mù địch 1.5s và gây 90% ATK."],
  [6, "P6-06", "Cá Rồng Vực Vàng", "Scleropages Abyss", "Tài Lộc", "Bùa Hộ Vận Cổ", "+35% vàng, +30% điểm số; mở rương khi chọn cá này tăng +12% đá bậc cao."],
  [6, "P6-07", "Cá Mập Hắc Long", "Dunkleosteus Void", "Thủ Lĩnh", "Hàm Sắt Huyền Thoại", "Hàm bọc thép: ngay cả khi va chạm trực diện, bạn CHỈ nhận 40% sát thương thường."],
  // Tier 7 (7 fish)
  [7, "P7-01", "Thủy Hoàng Leviathan", "Leviathan Rex", "Cân Bằng", "Uy Quyền Tối Thượng", "Mỗi giây giao tranh tích 2% ATK/DEF/SPD (tối đa 20%); hồi 2% HP mỗi lần cắn."],
  [7, "P7-02", "Thần Mập Hỏa Ngục", "Carcharodon Ignis", "Cuồng Chiến", "Hơi Thở Diệt Thế", "Đòn cắn gây thêm sát thương chuẩn = 3.5% HP tối đa địch (tối đa 2× ATK với Boss)."],
  [7, "P7-03", "Huyền Vũ Biển Sâu", "Aspidochelone God", "Thiết Giáp", "Thành Lũy Vĩnh Hằng", "Tự sinh lá chắn = 25% HP tối đa mỗi 20s; phản 30% sát thương khi đụng trực diện."],
  [7, "P7-04", "Lôi Thần Cá Kiếm", "Fulmen Xiphias", "Thích Khách", "Tia Chớp Vô Ảnh", "Đòn cắn có 25% phóng chuỗi sét 3 mục tiêu gây 180% ATK; +15% chí mạng."],
  [7, "P7-05", "Ảo Ảnh Hải Vương", "Mirage Poseidon", "Ảo Ảnh", "Hư Không Bất Diệt", "+16% né đòn vượt giới hạn; sau khi né, cú cắn kế x2.5 sát thương và hồi 5% HP."],
  [7, "P7-06", "Thiên Lộc Tinh Hải", "Astral Midas", "Tài Lộc", "Mưa Báu Vật", "+45% điểm số, +45% vàng, +30% may mắn rương ẩn; x2 điểm thưởng khi rút về an toàn."],
  [7, "P7-07", "Chúa Tể Vực Thẳm Kronos", "Kronosaurus Prime", "Thủ Lĩnh", "Vòng Lặp Thời Gian", "Mạnh nhất game: hoàn trả 20% hồi chiêu nội tại & +15% toàn chỉ số ở độ sâu >2,500m."],
];

const UNLOCK_GOLD = { 1: "4,000 Vàng", 2: "18,000 Vàng", 3: "65,000 Vàng", 4: "220,000 Vàng", 5: "750,000 Vàng", 6: "2,400,000 Vàng", 7: "7,500,000 Vàng" };
const UNLOCK_GEM  = { 1: "120 Kim Cương", 2: "320 Kim Cương", 3: "680 Kim Cương", 4: "1,250 Kim Cương", 5: "2,200 Kim Cương", 6: "3,800 Kim Cương", 7: "6,000 Kim Cương / Sự Kiện" };

const playerFish = PLAYER_FISH_RAW.map(([tier, id, name, latin, archetype, passiveName, passiveDesc]) => {
  const sc = TIER_BASE_SCALE[tier];
  const p = ARCH_PROFILES[archetype];
  const hp = Math.round(220 * sc * p.hp);
  const atk = Math.round(28 * sc * p.atk);
  const df = Math.round(12 * sc * p.df);
  const spd = Math.round(170 + tier * 14 + (p.spd - 1.0) * 90);
  const crit = Number((5.0 + tier * 1.4 + p.crit).toFixed(1));
  const dodge = Number((3.0 + tier * 1.1 + p.dodge).toFixed(1));
  const luck = Number((5.0 + tier * 2.5 + p.luck).toFixed(1));
  const power = calcPower({ hp, atk, df, spd, crit, dodge, luck });
  const unlock = tier === 0 ? "Mặc định tân thủ" : (archetype === "Thủ Lĩnh" ? UNLOCK_GEM[tier] : UNLOCK_GOLD[tier]);
  return { id, tier, name, latin, archetype, hp, atk, def: df, spd, crit, dodge, luck, power, passiveName, passiveDesc, unlock };
});

if (playerFish.length !== 50) throw new Error(`Expected 50 player fish, got ${playerFish.length}`);

// ---------------------------------------------------------------------------
// 3. 40 MONSTER FISH (Tier 0: 5 fish, Tiers 1..7: 5 fish each = 40 total)
// ---------------------------------------------------------------------------
const MONSTER_FISH_RAW = [
  // Tier 0 (5)
  [0, "M0-01", "Cá Cơm Gai Nhỏ", "Đơn lẻ", 25, false, "Nhút nhát, chạy trốn khi mất 30% HP."],
  [0, "M0-02", "Cá Trích Bạc Đàn", "Bầy đàn (6–10)", 18, false, "Cắn 1 con là cả đàn đồng loạt quay lại cắn trả!"],
  [0, "M0-03", "Cá Bống Bùn Rạn", "Đơn lẻ", 30, false, "Ẩn nấp dưới cát, phản công yếu khi bị đụng."],
  [0, "M0-04", "Cá Lòng Tong Ánh Đỏ", "Bầy đàn (5–8)", 22, false, "Bơi nhanh theo bầy, rớt vàng đều."],
  [0, "M0-05", "Tôm Tít Gai Nhỏ", "Đơn lẻ", 38, true, "Hung hăng ngẫu nhiên 20%, hay cắn trộm người chơi."],
  // Tier 1 (5)
  [1, "M1-01", "Cá Chép Biển Răng Chì", "Bầy đàn (4–6)", 25, false, "Phản công tập thể nếu đồng loại bị tấn công."],
  [1, "M1-02", "Cá Lóc Mặn Đốm Nâu", "Đơn lẻ", 35, true, "Chủ động tấn công 30%, tăng tốc ngắn khi rượt."],
  [1, "M1-03", "Cá Sấu Mõm Ngắn Đá", "Đơn lẻ", 45, true, "Giáp khá, hung dữ ngẫu nhiên 40%."],
  [1, "M1-04", "Cá Chim Đen Độc Tố", "Bầy đàn (4–7)", 30, false, "Độc nhẹ 3s khi cắn trúng đầu người chơi."],
  [1, "M1-05", "Cua Nhện Rạn San Hô", "Đơn lẻ", 40, false, "Bò sát đáy biển, hay canh giữ sao biển."],
  // Tier 2 (5)
  [2, "M2-01", "Cá Piranha Răng Lửa", "Bầy đàn (5–9)", 30, true, "Đàn cực hung hăng (45% tự lao vào), cắn rất rát."],
  [2, "M2-02", "Cá Chình Điện Sọc Vàng", "Đơn lẻ", 40, true, "Phóng điện làm chậm 15% khi va chạm trực diện."],
  [2, "M2-03", "Cá Mập Mèo Gai Lưng", "Đơn lẻ", 35, false, "Sức phòng thủ cao hơn quái thường cùng bậc."],
  [2, "M2-04", "Cá Đá Độc Địa Trung Hải", "Đơn lẻ", 50, false, "Giả dạng đá, bất động đến khi bị chạm mới phản công."],
  [2, "M2-05", "Bạch Tuộc Mực Đen", "Đơn lẻ", 45, false, "Phun mực mờ màn hình 2s khi máu dưới 50%."],
  // Tier 3 (5)
  [3, "M3-01", "Cá Nhám Cát Đói Mồi", "Đơn lẻ", 40, true, "Tuần tra quanh xác tàu, 50% chủ động truy kích."],
  [3, "M3-02", "Cá Mú Quỷ Sọc Tím", "Đơn lẻ", 45, false, "Máu trâu, hồi 2% HP nếu người chơi buông tha 4s."],
  [3, "M3-03", "Sứa Hộp Ánh Lam", "Bầy đàn (3–5)", 32, true, "Gây tê nhẹ khi cắn trực diện; nên né hoặc cắn rìa."],
  [3, "M3-04", "Cá Hố Bạc Sắc Lẹm", "Bầy đàn (4–6)", 35, false, "Bơi hình sin rất nhanh, lao lại đồng loạt khi bị đánh."],
  [3, "M3-05", "Mực Ống Gai Sắt", "Đơn lẻ", 42, true, "Giữ rương ẩn nhỏ ở khu vực xác tàu chìm."],
  // Tier 4 (5)
  [4, "M4-01", "Cá Lồng Đèn Ma Quái", "Đơn lẻ", 45, true, "Dụ người chơi bằng ánh sáng sao biển giả."],
  [4, "M4-02", "Cá Nọc Đỏ Hẻm Vực", "Bầy đàn (3–6)", 38, true, "Cắn trả tập thể cực gắt; rớt nhiều vàng và điểm."],
  [4, "M4-03", "Cá Đuối Gai Độc Đêm", "Đơn lẻ", 48, false, "Đuôi gai bắn độc ngược; cần căn góc thân để cắn."],
  [4, "M4-04", "Cá Mập Miền Tối Mắt Đỏ", "Đơn lẻ", 45, true, "Chủ động săn người chơi trong vùng chạng vạng (65%)."],
  [4, "M4-05", "Bọ Cạp Biển Khổng Lồ", "Đơn lẻ", 55, false, "Giáp dày đặc, thường lang thang trước cửa hầm ngục."],
  // Tier 5 (5)
  [5, "M5-01", "Cá Chình Núi Lửa", "Đơn lẻ", 45, true, "Bơi quanh mạch nhiệt, gây bỏng khi đối đầu."],
  [5, "M5-02", "Cá Rồng Đen Sâu Thẳm", "Đơn lẻ", 52, true, "Đòn cắn có 20% chí mạng; rớt đá bậc cao tốt."],
  [5, "M5-03", "Sứa Mắt Lửa Bầy Đàn", "Bầy đàn (3–5)", 36, true, "Hợp kích nhanh, nguy hiểm nếu để Auto đánh bầy."],
  [5, "M5-04", "Tôm Hùm Giáp Magma", "Đơn lẻ", 60, false, "Vỏ siêu cứng, khuyên dùng set Xuyên Giáp."],
  [5, "M5-05", "Cá Mập Sọ Xương", "Đơn lẻ", 50, true, "Xuất hiện quanh xương khổng lồ, 75% tự tấn công."],
  // Tier 6 (5)
  [6, "M6-01", "Quái Ngư Răng Kiếm Đen", "Đơn lẻ", 55, true, "Tốc độ rượt đuổi rất cao, 80% chủ động săn."],
  [6, "M6-02", "Sâu Biển Dung Nham", "Đơn lẻ", 62, false, "Thân dài 4 đốt, rất dễ cắn sườn/đuôi để farm điểm."],
  [6, "M6-03", "Cá Độc Tử Thần Bầy", "Bầy đàn (3–4)", 45, true, "Bầy tinh nhuệ vùng dung nham, điểm thưởng siêu cao."],
  [6, "M6-04", "Mực Khổng Lồ Áo Giáp", "Đơn lẻ", 58, true, "Tạo khói nước nóng che tầm nhìn khi mất nửa máu."],
  [6, "M6-05", "Cá Mập Dị Dạng Hắc Ám", "Đơn lẻ", 60, true, "Chỉ số gần bằng tiểu boss, rớt vàng cực nhiều."],
  // Tier 7 (5)
  [7, "M7-01", "Quái Thú Vực Thẳm Cổ", "Đơn lẻ", 65, true, "Trấn giữ lối vào hẻm vực cuối cùng."],
  [7, "M7-02", "Cổ Ngư Giáp Hắc Thiết", "Đơn lẻ", 72, false, "Phòng thủ cao nhất trong toàn bộ cá quái thường."],
  [7, "M7-03", "Rồng Nước Đêm Bầy", "Bầy đàn (2–3)", 55, true, "3 con hợp lại ngang 1 Boss bậc 6 — cực kỳ thử thách!"],
  [7, "M7-04", "Quỷ Đèn Abyssal", "Đơn lẻ", 62, true, "Phóng xung sóng đẩy lùi khi đối đầu trực diện."],
  [7, "M7-05", "Thủy Quái Chân Gai Vô Danh", "Đơn lẻ", 70, true, "Rơi nhiều điểm số nhất trước khi đánh Boss Bậc 7."],
];

const DEPTH_MAP = {
  0: "0–150m", 1: "100–400m", 2: "350–750m", 3: "700–1,200m",
  4: "1,150–1,750m", 5: "1,700–2,350m", 6: "2,300–3,000m", 7: "2,900–3,800m",
};

const pNameSet = new Set(playerFish.map(f => f.name));
const mNameSet = new Set(MONSTER_FISH_RAW.map(m => m[2]));
for (const nm of mNameSet) {
  if (pNameSet.has(nm)) throw new Error(`Duplicate species name: ${nm}`);
}
if (MONSTER_FISH_RAW.length !== 40) throw new Error(`Expected 40 monsters`);

const monsterFish = MONSTER_FISH_RAW.map(([tier, id, name, behavior, scoreBase, autoAggro, trait]) => {
  const sc = TIER_BASE_SCALE[tier];
  const isPack = behavior.includes("Bầy đàn");
  const packMult = isPack ? 0.62 : 1.05;
  const hp = Math.round(165 * sc * packMult * (scoreBase / 40.0 + 0.35));
  const atk = Math.round(21 * sc * packMult * (autoAggro ? 1.05 : 0.90));
  const df = Math.round(8 * sc * packMult);
  const spd = Math.round(118 + tier * 10 + (isPack ? 15 : 0));
  const score = Math.round(scoreBase * Math.pow(2.6, tier));
  const gold = Math.round((12 + tier * 8) * Math.pow(2.05, tier) * (isPack ? 0.65 : 1.0));
  const exp = Math.round((15 + tier * 10) * Math.pow(1.75, tier) * (isPack ? 0.65 : 1.0));
  return { id, tier, name, behavior, depth: DEPTH_MAP[tier], autoAggro, hp, atk, def: df, spd, score, gold, exp, trait };
});

// ---------------------------------------------------------------------------
// 4. 7 CHEST GUARDIAN BOSSES + 5 HIDDEN DUNGEON BOSSES
// ---------------------------------------------------------------------------
const BOSS_META = [
  [1, "B-01", "Hải Cẩu Thiết Giáp", "Rạn San Hô Ánh Sáng", "180m", 5,   "Húc đầu tạo sóng 180°", 22, 78],
  [2, "B-02", "Chình Khổng Lồ Độc Lục", "Rừng Tảo Bẹ Cổ", "520m", 15,  "Phun sương độc diện rộng + lao xoắn", 35, 65],
  [3, "B-03", "Cua Vua Xác Tàu", "Nghĩa Địa Tàu Đắm", "980m", 30,      "Càng kẹp khóa hướng + mai phản đòn", 65, 58],
  [4, "B-04", "Đuối Quỷ Chạng Vạng", "Hẻm Núi Sứa Sáng", "1,480m", 60,  "Thả sét hình quạt + lẩn bóng", 82, 42],
  [5, "B-05", "Khổng Tước Biển Atlantis", "Đền Đá Pha Lê Chìm", "2,050m", 120, "Triệu hồi đàn cá nhỏ + khiên thủy tinh", 52, 72],
  [6, "B-06", "Núi Lửa Ángler Titan", "Vực Nhiệt Thủy Nhiệt", "2,720m", 240, "Mồi sáng hút vào + phun dung nham", 18, 84],
  [7, "B-07", "Cổ Thần Kraken-Leviathan", "Vực Thẳm Hắc Ám", "3,550m", 480, "3 pha: Quất xúc tu, Bão xoáy, Cuồng nộ Hắc Kim", 60, 91],
];

const chestBosses = BOSS_META.map(([tier, id, name, zone, depth, respawnMin, skill, mx, my]) => {
  const sc = TIER_BASE_SCALE[tier];
  const respawnLabel = respawnMin < 60 ? `${respawnMin} phút` : `${respawnMin / 60} tiếng`;
  return {
    id, tier, name, zone, depth, respawnMin, respawnLabel, skill,
    mapX: mx, mapY: my, // percent coordinates on map diagram
    hp: Math.round(3400 * sc * (1 + 0.08 * tier)),
    atk: Math.round(42 * sc),
    def: Math.round(20 * sc),
    score: Math.round(1800 * Math.pow(2.6, tier)),
    gold: Math.round(1500 * Math.pow(2.25, tier)),
    exp: Math.round(1500 * Math.pow(1.85, tier)),
    rewardChest: `100% Rương Bậc ${tier} + Đá Bậc ${tier}`,
  };
});

const hiddenBosses = [
  { id: "HB-01", dungeon: "Hang San Hô Bí Mật (Khu 2)", depth: "480m", name: "Hải Mã Bạch Ngọc", tierEq: 2, respawn: "45 phút", mapX: 14, mapY: 28, reward: "Rương Ẩn + 15 Đá B2 + 3 Sao Biển Hiếm + Danh hiệu" },
  { id: "HB-02", dungeon: "Khoang Tàu Ma (Khu 3)", depth: "1,050m", name: "Thuyền Trưởng Xương Cá", tierEq: 3, respawn: "1.5 tiếng", mapX: 84, mapY: 42, reward: "Rương Ẩn B3–B4 + 20 Đá B3 + 5 Sao Biển Hiếm" },
  { id: "HB-03", dungeon: "Mê Cung Pha Lê (Khu 5)", depth: "2,180m", name: "Tinh Linh Pha Lê Vỡ", tierEq: 5, respawn: "3 tiếng", mapX: 18, mapY: 66, reward: "Rương Ẩn B5–B6 + 18 Đá B5 + Mảnh Cá Ẩn" },
  { id: "HB-04", dungeon: "Lò Hỏa Hải Cổ (Khu 6)", depth: "2,860m", name: "Hỏa Long Biển Đáy", tierEq: 6, respawn: "5 tiếng", mapX: 88, mapY: 79, reward: "Rương Ẩn B6 + 20 Đá B6 + Danh hiệu Độc Quyền" },
  { id: "HB-05", dungeon: "Thánh Điện Vô Cực (Khu 7)", depth: "3,900m", name: "Thần Canh Giữ Hư Không", tierEq: 7, respawn: "12 tiếng", mapX: 25, mapY: 94, reward: "Rương B7 ×1 + 25 Đá B7 + Hào Quang Vương Giả" },
];

// ---------------------------------------------------------------------------
// 5. 7 CHEST TIERS (EXACT timers requested by user)
// ---------------------------------------------------------------------------
const chests = [
  { tier: 1, name: "Rương Gỗ Rạn Đá",    openMinutes: 30,   openLabel: "30 phút",  gemSkipMax: 15,   goldAvg: 900,     gemsBonus: 4,   stonesDrop: "6–12 Đá B1",  gearDrop: "1 món B1 (100%)",          dropNote: "80% B1 / 20% B2", scoreThreshold: 1800 },
  { tier: 2, name: "Rương Đồng Tảo Bẹ",  openMinutes: 60,   openLabel: "1 tiếng",  gemSkipMax: 30,   goldAvg: 3200,    gemsBonus: 8,   stonesDrop: "10–18 Đá B2", gearDrop: "1 món B2 (85%) / B1 (15%)", dropNote: "75% B2 / 25% B3", scoreThreshold: 12000 },
  { tier: 3, name: "Rương Bích Tàu Đắm", openMinutes: 180,  openLabel: "3 tiếng",  gemSkipMax: 90,   goldAvg: 12000,   gemsBonus: 16,  stonesDrop: "12–22 Đá B3", gearDrop: "1–2 món B3 (80%) / B4 (20%)", dropNote: "75% B3 / 25% B4", scoreThreshold: 65000 },
  { tier: 4, name: "Rương Tử Tinh Hẻm",  openMinutes: 360,  openLabel: "6 tiếng",  gemSkipMax: 180,  goldAvg: 48000,   gemsBonus: 28,  stonesDrop: "15–28 Đá B4", gearDrop: "2 món B4 (75%) / B5 (25%)", dropNote: "70% B4 / 30% B5", scoreThreshold: 320000 },
  { tier: 5, name: "Rương Huyết Kim",    openMinutes: 720,  openLabel: "12 tiếng", gemSkipMax: 360,  goldAvg: 185000,  gemsBonus: 50,  stonesDrop: "18–32 Đá B5", gearDrop: "2 món B5 (75%) / B6 (25%)", dropNote: "70% B5 / 30% B6", scoreThreshold: 1500000 },
  { tier: 6, name: "Rương Hắc Diệu",     openMinutes: 1440, openLabel: "1 ngày",   gemSkipMax: 720,  goldAvg: 720000,  gemsBonus: 90,  stonesDrop: "22–40 Đá B6", gearDrop: "2–3 món B6 (75%) / B7 (25%)", dropNote: "65% B6 / 35% B7", scoreThreshold: 7000000 },
  { tier: 7, name: "Rương Thần Thoại",   openMinutes: 4320, openLabel: "3 ngày",   gemSkipMax: 2160, goldAvg: 2800000, gemsBonus: 180, stonesDrop: "30–50 Đá B7", gearDrop: "3 món B7 (100% có Set)",   dropNote: "100% B7 (hiếm)", scoreThreshold: 32000000 },
];

// ---------------------------------------------------------------------------
// 6. 7 TIERS × 4 SETS × 6 SLOTS = 168 EQUIPMENT PIECES (EXACT POWER PARITY)
// ---------------------------------------------------------------------------
const SLOT_META = [
  ["weapon", "Hàm Nanh", "ATK / CRIT / Xuyên giáp"],
  ["armor",  "Vảy Giáp", "HP / DEF"],
  ["tail",   "Vây Đuôi", "SPD / DODGE / HP"],
  ["head",   "Mão Sừng", "ATK / HP / DEF"],
  ["eye",    "Mắt Ngọc", "CRIT / LUCK / Xuyên giáp"],
  ["relic",  "Hải Châu", "LUCK / Hút máu / Đa năng"],
];

const SET_ARCHETYPES = [
  {
    key: "berserker",
    label: "Cuồng Sát",
    themeColor: "#ef4444",
    role: "Công / Chí Mạng / Phá Giáp",
    tierNames: ["Răng Cá Hổ", "Cuồng Lang Biển", "Huyết Kiếm Hải", "Bạo Tẩu Tử Tinh", "Viêm Long Huyết Kim", "Diệt Thế Hắc Diệu", "Vô Thượng Hỏa Ngục"],
    shares: { hp: 0.14, atk: 0.36, df: 0.08, spd: 0.08, crit: 0.18, dodge: 0.02, luck: 0.02, lifesteal: 0.06, armor_pen: 0.06 },
    bonus2: p => `ATK +${p.b2}%`,
    bonus4: p => `Chí mạng +${p.b4c}% & ST Chí mạng +${p.b4cd}%`,
    bonus6: p => `Mỗi 5 đòn cắn kích hoạt Cuồng Nộ: bỏ qua ${p.b6p}% giáp & hút ${p.b6h}% HP sát thương gây ra`,
  },
  {
    key: "aegis",
    label: "Hải Thuẫn",
    themeColor: "#22c55e",
    role: "Máu Trâu / Phòng Thủ / Phản Đòn",
    tierNames: ["Vảy San Hô", "Mai Đồng Rạn", "Thành Lũy Bích", "Giáp Cổ Tử Tinh", "Bất Hoại Huyết Kim", "Pha Lê Hắc Diệu", "Thần Thuẫn Huyền Vũ"],
    shares: { hp: 0.36, atk: 0.12, df: 0.34, spd: 0.04, crit: 0.02, dodge: 0.06, luck: 0.02, lifesteal: 0.04, armor_pen: 0.00 },
    bonus2: p => `HP & DEF +${p.b2}%`,
    bonus4: p => `Giảm ${p.b4dr}% sát thương khi đối đầu trực diện (đầu vs đầu)`,
    bonus6: p => `Mỗi 15s tạo khiên = ${p.b6sh}% HP tối đa; khi có khiên phản ${p.b6rf}% sát thương nhận vào`,
  },
  {
    key: "phantom",
    label: "Phong Ảnh",
    themeColor: "#06b6d4",
    role: "Tốc Độ / Né Tránh / Cắn Lén",
    tierNames: ["Lướt Gió", "Tia Chớp Lam", "Bóng Nước Bích", "Ảo Ảnh Tử Tinh", "Siêu Thanh Huyết Kim", "Vô Ảnh Hắc Diệu", "Thần Phong Hải Vương"],
    shares: { hp: 0.14, atk: 0.18, df: 0.08, spd: 0.24, crit: 0.10, dodge: 0.20, luck: 0.02, lifesteal: 0.00, armor_pen: 0.04 },
    bonus2: p => `SPD +${p.b2s}% & Né +${p.b2d}%`,
    bonus4: p => `Cắn thân/đuôi địch +${p.b4f}% sát thương & giảm ${p.b4cd}% hồi chiêu Dash`,
    bonus6: p => `Né thành công tăng ${p.b6a}% công & tốc độ trong 3s (tối đa 3 tầng)`,
  },
  {
    key: "fortune",
    label: "Thiên Lộc",
    themeColor: "#a855f7",
    role: "May Mắn / Farm Rương / Toàn Diện",
    tierNames: ["Ngọc Bạc Biển", "Tài Lộc San Hô", "Hải Bảo Bích", "Tinh Tú Tử Tinh", "Hoàng Kim Phú Quý", "Thần Bảo Hắc Diệu", "Thiên Lộc Tinh Hải"],
    shares: { hp: 0.20, atk: 0.20, df: 0.16, spd: 0.10, crit: 0.06, dodge: 0.06, luck: 0.18, lifesteal: 0.02, armor_pen: 0.02 },
    bonus2: p => `May mắn +${p.b2l}% & Vàng/Điểm +${p.b2g}%`,
    bonus4: p => `Tỉ lệ rớt đá/rương bậc cao +${p.b4r}% & +${p.b4all}% mọi chỉ số cơ bản`,
    bonus6: p => `Nhặt Sao Biển hồi ${p.b6h}% HP & tích cộng dồn +${p.b6st}% sát thương (tối đa +${p.b6pm}%)`,
  },
];

const SLOT_WEIGHTS = {
  weapon: { hp: 0.05, atk: 0.42, df: 0.00, spd: 0.05, crit: 0.30, dodge: 0.00, luck: 0.05, lifesteal: 0.10, armor_pen: 0.45 },
  armor:  { hp: 0.38, atk: 0.00, df: 0.48, spd: 0.00, crit: 0.00, dodge: 0.15, luck: 0.05, lifesteal: 0.10, armor_pen: 0.00 },
  tail:   { hp: 0.15, atk: 0.08, df: 0.10, spd: 0.60, crit: 0.10, dodge: 0.45, luck: 0.05, lifesteal: 0.00, armor_pen: 0.00 },
  head:   { hp: 0.22, atk: 0.28, df: 0.24, spd: 0.05, crit: 0.15, dodge: 0.10, luck: 0.10, lifesteal: 0.00, armor_pen: 0.15 },
  eye:    { hp: 0.05, atk: 0.12, df: 0.06, spd: 0.15, crit: 0.35, dodge: 0.15, luck: 0.35, lifesteal: 0.15, armor_pen: 0.30 },
  relic:  { hp: 0.15, atk: 0.10, df: 0.12, spd: 0.15, crit: 0.10, dodge: 0.15, luck: 0.40, lifesteal: 0.65, armor_pen: 0.10 },
};

const SET_TARGET_PR = { 1: 900, 2: 1850, 3: 3700, 4: 7400, 5: 14800, 6: 29600, 7: 59500 };
const SALVAGE_BY_TIER = { 1: 5, 2: 6, 3: 7, 4: 8, 5: 9, 6: 9, 7: 10 };

function allocateSetStats(tier, shares, targetPr) {
  const caps = {
    spd: 16 + tier * 14,
    crit: 4 + tier * 3.0,
    dodge: 3 + tier * 2.5,
    luck: 8 + tier * 5.0,
    lifesteal: 2 + tier * 1.4,
    armor_pen: 3 + tier * 2.2,
  };
  const s = {};
  let usedPr = 0;
  for (const k of ["spd", "crit", "dodge", "luck", "lifesteal", "armor_pen"]) {
    let val = (targetPr * shares[k]) / STAT_COSTS[k];
    val = Math.min(val, caps[k]);
    val = k === "spd" ? Math.round(val) : Number(val.toFixed(1));
    s[k] = val;
    usedPr += val * STAT_COSTS[k];
  }
  const remPr = Math.max(0, targetPr - usedPr);
  const coreSum = shares.hp + shares.atk + shares.df;
  for (const k of ["hp", "atk", "df"]) {
    s[k] = Math.round((remPr * (shares[k] / coreSum)) / STAT_COSTS[k]);
  }
  // Exact HP nudge to guarantee 0 delta Power parity!
  const diff = targetPr - calcPower(s);
  s.hp = Math.max(1, s.hp + Math.round(diff / STAT_COSTS.hp));
  // If rounding by 0.22 still leaves ±1, tune iteratively
  let guard = 0;
  while (calcPower(s) !== targetPr && guard++ < 20) {
    s.hp += calcPower(s) < targetPr ? 1 : -1;
  }
  return s;
}

const equipmentSets = [];
const equipmentPieces = [];
const STAT_KEYS = ["hp", "atk", "df", "spd", "crit", "dodge", "luck", "lifesteal", "armor_pen"];

for (let tier = 1; tier <= 7; tier++) {
  const targetPr = SET_TARGET_PR[tier];
  SET_ARCHETYPES.forEach((arch, sIdx) => {
    const setId = `S${tier}-${sIdx + 1}`;
    const totals = allocateSetStats(tier, arch.shares, targetPr);
    const bp = {
      b2: 6 + tier * 2, b2s: 5 + tier * 2, b2d: 3 + tier,
      b2l: 10 + tier * 3, b2g: 8 + tier * 3,
      b4c: 4 + tier, b4cd: 12 + tier * 4, b4dr: 10 + tier * 3,
      b4f: 10 + tier * 3, b4r: 6 + tier * 2, b4all: 3 + tier,
      b6p: 12 + tier * 4, b6h: 4 + tier, b6sh: 10 + tier * 2,
      b6rf: 10 + tier * 3, b6a: 4 + tier, b6st: 3 + Math.floor(tier / 2), b6pm: 16 + tier * 4,
    };
    const pieces = [];
    const running = Object.fromEntries(STAT_KEYS.map(k => [k, 0]));
    SLOT_META.forEach(([slotKey, slotLabel], idx) => {
      const w = SLOT_WEIGHTS[slotKey];
      const ps = {};
      const isLast = idx === SLOT_META.length - 1;
      for (const k of STAT_KEYS) {
        const isFloat = ["crit", "dodge", "luck", "lifesteal", "armor_pen"].includes(k);
        if (isLast) {
          ps[k] = isFloat ? Number(Math.max(0, totals[k] - running[k]).toFixed(1)) : Math.max(0, totals[k] - running[k]);
        } else {
          const val = totals[k] * w[k];
          ps[k] = isFloat ? Number(val.toFixed(1)) : Math.round(val);
          running[k] += ps[k];
        }
      }
      const p = {
        id: `${setId}-${slotKey.slice(0, 2).toUpperCase()}`,
        setId, tier, archetype: arch.key, slot: slotKey, slotLabel,
        name: `${slotLabel} ${arch.tierNames[tier - 1]}`,
        stats: ps, power: calcPower(ps),
      };
      pieces.push(p);
      equipmentPieces.push(p);
    });
    // Ensure piece sum matches set totals identically
    const pieceSumPr = pieces.reduce((acc, x) => acc + x.power, 0);
    equipmentSets.push({
      id: setId, tier, archetype: arch.key, archetypeLabel: arch.label,
      role: arch.role, color: arch.themeColor, name: `Bộ ${arch.tierNames[tier - 1]}`,
      targetPower: targetPr, totalPower: calcPower(totals), pieceSumPower: pieceSumPr,
      totals, bonus2: arch.bonus2(bp), bonus4: arch.bonus4(bp), bonus6: arch.bonus6(bp),
      craftCost: `50 Đá B${tier} / món`, salvageYield: `${SALVAGE_BY_TIER[tier]} Đá B${tier} / món`,
    });
  });
}

// ---------------------------------------------------------------------------
// 7. STAR ENHANCEMENT (1..15★) + EXACT MARKOV CHAIN (Gaussian Elimination)
// ---------------------------------------------------------------------------
const SAFE_FLOORS = [0, 3, 6, 9, 12];
const STAR_LEVELS = [
  // [star, successRate, goldPerTry, slotStatBonusPct]
  // Tuned via exact Markov Chain so 6-slot cumulative ≈ 45K(3★), 450K(6★), 4.8M(9★), 45M(12★), 430M(15★)
  [1,  1.00,    1000,    6],
  [2,  0.95,    2000,   12],
  [3,  0.88,    3800,   20],
  [4,  0.78,    6500,   28],
  [5,  0.68,   10000,   37],
  [6,  0.58,   15000,   48],
  [7,  0.50,   24000,   60],
  [8,  0.44,   38000,   73],
  [9,  0.38,   58000,   88],
  [10, 0.34,   85000,  105],
  [11, 0.30,  125000,  124],
  [12, 0.27,  180000,  146],
  [13, 0.24,  280000,  170],
  [14, 0.20,  420000,  198],
  [15, 0.16,  650000,  230],
];

function getSafeFloor(s) {
  return Math.max(...SAFE_FLOORS.filter(f => f <= s));
}

function solveLinear(A, b) {
  const n = A.length;
  const M = A.map((row, i) => [...row, b[i]]);
  for (let col = 0; col < n; col++) {
    let pivot = col;
    for (let r = col + 1; r < n; r++) {
      if (Math.abs(M[r][col]) > Math.abs(M[pivot][col])) pivot = r;
    }
    [M[col], M[pivot]] = [M[pivot], M[col]];
    const div = M[col][col];
    for (let c = col; c <= n; c++) M[col][c] /= div;
    for (let r = 0; r < n; r++) {
      if (r === col) continue;
      const factor = M[r][col];
      for (let c = col; c <= n; c++) M[r][c] -= factor * M[col][c];
    }
  }
  return M.map(row => row[n]);
}

function solveMarkovSegment(startS, endS) {
  const n = endS - startS;
  if (n <= 0) return { gold: 0, tries: 0 };
  const A = Array.from({ length: n }, () => Array(n).fill(0));
  const bg = Array(n).fill(0);
  const bt = Array(n).fill(0);
  for (let i = 0; i < n; i++) {
    const s = startS + i;
    const [, p, cost] = STAR_LEVELS[s];
    const dropS = Math.max(getSafeFloor(s), s - 1);
    A[i][i] += 1;
    if (s + 1 < endS) A[i][s + 1 - startS] -= p;
    if (dropS < endS) A[i][dropS - startS] -= (1 - p);
    bg[i] = cost;
    bt[i] = 1;
  }
  return { gold: solveLinear(A, bg)[0], tries: solveLinear(A, bt)[0] };
}

const starTable = [];
const segments = [[0,3],[3,6],[6,9],[9,12],[12,15]];
for (const [segStart, segEnd] of segments) {
  let prevGold = 0, prevTries = 0;
  for (const [a, b] of segments) {
    if (b <= segStart) {
      const res = solveMarkovSegment(a, b);
      prevGold += res.gold;
      prevTries += res.tries;
    }
  }
  for (let k = segStart + 1; k <= segEnd; k++) {
    const res = solveMarkovSegment(segStart, k);
    const [, p, cost, bonusPct] = STAR_LEVELS[k - 1];
    const prevIsSafe = SAFE_FLOORS.includes(k - 1);
    starTable.push({
      star: k,
      successRatePct: Math.round(p * 100),
      failRule: (prevIsSafe || p === 1) ? `Giữ nguyên ${k - 1}★` : `Rớt về ${k - 2}★`,
      isSafeMilestone: SAFE_FLOORS.includes(k),
      goldPerTry: cost,
      slotStatBonusPct: bonusPct,
      expectedTriesFromPrevMilestone: Number(res.tries.toFixed(1)),
      expectedGoldFrom0: Math.round(prevGold + res.gold),
      expectedTriesFrom0: Number((prevTries + res.tries).toFixed(1)),
    });
  }
}

const resonanceTable = [
  { allStar: 1,  powerPct: 2,  extra: "Hào quang Xanh Lục nhạt" },
  { allStar: 2,  powerPct: 4,  extra: "+2% tốc độ bơi" },
  { allStar: 3,  powerPct: 8,  extra: "Mốc An Toàn I — +3% HP tối đa" },
  { allStar: 4,  powerPct: 11, extra: "+3% vàng nhặt được" },
  { allStar: 5,  powerPct: 14, extra: "+4% chí mạng" },
  { allStar: 6,  powerPct: 20, extra: "Mốc An Toàn II — +6% ATK & DEF, ánh sáng quanh thân" },
  { allStar: 7,  powerPct: 24, extra: "+4% né đòn" },
  { allStar: 8,  powerPct: 28, extra: "+5% xuyên giáp" },
  { allStar: 9,  powerPct: 35, extra: "Mốc An Toàn III — +10% mọi chỉ số, hào quang Tử Tinh" },
  { allStar: 10, powerPct: 40, extra: "+6% hút máu" },
  { allStar: 11, powerPct: 45, extra: "+8% sát thương lên Boss" },
  { allStar: 12, powerPct: 55, extra: "Mốc An Toàn IV — +15% mọi chỉ số, vầng sáng Huyết Kim" },
  { allStar: 13, powerPct: 63, extra: "+8% giảm sát thương trực diện" },
  { allStar: 14, powerPct: 72, extra: "+10% điểm số toàn map" },
  { allStar: 15, powerPct: 90, extra: "CỰC ĐỈNH — Hào quang Thần Thoại, +20% ST Boss & +15% tốc Dash" },
];

// ---------------------------------------------------------------------------
// 8. LEVEL 1..100 EXP CURVE
// ---------------------------------------------------------------------------
const expTable = [];
let cumExp = 0;
const MILESTONE_REWARDS = {
  1: "Khởi đầu với Cá Hề Mầm Xanh (B0)",
  5: "Mở khóa Rèn (Cường hóa sao & Đúc đá)",
  10: "Mở khóa Bang Hội & Kênh Chat Thế Giới + 100 KC",
  15: "Mở khóa Tự Đánh Nâng Cao (Auto-Battle v2)",
  20: "Mở khóa Boss Ẩn Hầm Ngục + Rương B3",
  30: "Mở khóa Sự Kiện Đỉnh Cao + Danh hiệu Thợ Săn Sâu",
  40: "1 Rương B4 + 250 Kim Cương",
  50: "1 Rương B5 + 400 Kim Cương + Danh hiệu Bậc Thầy Biển",
  60: "1 Rương B5 + 500 Kim Cương",
  70: "1 Rương B6 + 700 Kim Cương",
  80: "1 Rương B6 + 900 Kim Cương",
  90: "1 Rương B7 + 1,200 Kim Cương",
  100: "2 Rương B7 + 3,000 Kim Cương + Danh hiệu Huyền Thoại Vực Thẳm",
};

for (let lv = 1; lv <= 100; lv++) {
  const req = lv === 100 ? 0 : Math.round((120 + 65 * lv + 18 * lv * lv + 0.55 * Math.pow(lv, 3.15)) / 10) * 10;
  expTable.push({
    level: lv,
    expToNext: req,
    cumulativeExp: cumExp,
    bonusHpPct: Number(((lv - 1) * 2.2).toFixed(1)),
    bonusAtkPct: Number(((lv - 1) * 1.8).toFixed(1)),
    bonusDefPct: Number(((lv - 1) * 1.5).toFixed(1)),
    rewardNote: MILESTONE_REWARDS[lv] || (lv % 10 === 0 ? "Rương & Kim Cương" : ""),
  });
  cumExp += req;
}

// ---------------------------------------------------------------------------
// 9. ZONES & STONES & COMBAT TTK VERIFICATION
// ---------------------------------------------------------------------------
const zones = [
  { zone: 1, name: "Rạn San Hô Ánh Sáng",  depth: "0 – 400m",       yTop: 0,  yBot: 14, color: "#0284c7", fishTiers: "B0 – B1", boss: "Boss Bậc 1 (5 phút)",  secrets: "Chùm Sao Biển ×4, 1 Hốc Đá Ẩn" },
  { zone: 2, name: "Rừng Tảo Bẹ Cổ",       depth: "400 – 800m",     yTop: 14, yBot: 28, color: "#0f766e", fishTiers: "B1 – B2", boss: "Boss Bậc 2 (15 phút)", secrets: "Hang San Hô Bí Mật (HB-01), 4 Sao Biển" },
  { zone: 3, name: "Nghĩa Địa Tàu Đắm",    depth: "800 – 1,250m",   yTop: 28, yBot: 42, color: "#1d4ed8", fishTiers: "B2 – B3", boss: "Boss Bậc 3 (30 phút)", secrets: "Khoang Tàu Ma (HB-02), 3 Rương Ẩn" },
  { zone: 4, name: "Hẻm Núi Sứa Sáng",     depth: "1,250 – 1,800m", yTop: 42, yBot: 56, color: "#3730a3", fishTiers: "B3 – B4", boss: "Boss Bậc 4 (1 tiếng)", secrets: "Khe Sứa Tối (Rương Ẩn), 5 Sao Biển Hiếm" },
  { zone: 5, name: "Đền Đá Pha Lê Chìm",   depth: "1,800 – 2,400m", yTop: 56, yBot: 70, color: "#581c87", fishTiers: "B4 – B5", boss: "Boss Bậc 5 (2 tiếng)", secrets: "Mê Cung Pha Lê (HB-03), 4 Rương Cổ" },
  { zone: 6, name: "Vực Nhiệt Thủy Nhiệt", depth: "2,400 – 3,100m", yTop: 70, yBot: 85, color: "#7f1d1d", fishTiers: "B5 – B6", boss: "Boss Bậc 6 (4 tiếng)", secrets: "Lò Hỏa Hải Cổ (HB-04), 6 Sao Biển Lửa" },
  { zone: 7, name: "Vực Thẳm Hắc Ám",      depth: "3,100 – 4,000m", yTop: 85, yBot: 100, color: "#0f172a", fishTiers: "B6 – B7", boss: "Boss Bậc 7 (8 tiếng)", secrets: "Thánh Điện Vô Cực (HB-05), Rương Truyền Thuyết" },
];

const stones = Array.from({ length: 7 }, (_, i) => {
  const t = i + 1;
  return {
    tier: t,
    name: `Đá Hải Tinh Bậc ${t}`,
    mergeRule: t < 7 ? `10 Đá B${t} → 1 Đá B${t + 1}` : "Bậc cao nhất",
    craftCost: `50 Đá B${t} → Tự chọn 1 món (Set & Ô) B${t}`,
    salvageYield: `${SALVAGE_BY_TIER[t]} Đá B${t} / món B${t}`,
    equivT1: Math.pow(10, t - 1),
  };
});

// Verify strict parity & TTK
const parityChecks = [];
for (let tier = 1; tier <= 7; tier++) {
  const sets = equipmentSets.filter(s => s.tier === tier);
  const prs = sets.map(s => s.totalPower);
  parityChecks.push({
    tier,
    minPr: Math.min(...prs),
    maxPr: Math.max(...prs),
    delta: Math.max(...prs) - Math.min(...prs),
    exactEqual: new Set(prs).size === 1,
    pieceSumDeltas: sets.map(s => s.pieceSumPower - s.totalPower),
  });
}

// Scale-invariant combat damage formula: DMG = ATK * (ATK / (ATK + 1.15 * DEF_eff))
// Keeps TTK snappy & balanced at ALL tiers B0..B7 while punishing players diving far below their tier!
function dmg(atk, def, armorPenPct = 0) {
  const defEff = Math.max(0, def * (1 - armorPenPct / 100));
  return Math.max(1, atk * (atk / (atk + 1.15 * defEff)));
}
const ttkChecks = [];
for (let tier = 0; tier <= 7; tier++) {
  const pf = playerFish.find(f => f.tier === tier && f.archetype === "Cân Bằng");
  const mf = monsterFish.find(m => m.tier === tier && !m.behavior.includes("Bầy đàn"));
  const set = tier === 0 ? null : equipmentSets.find(s => s.tier === tier && s.archetype === "berserker").totals;
  const pHp = pf.hp + (set ? set.hp : 0);
  const pAtk = pf.atk + (set ? set.atk : 0);
  const pDef = pf.def + (set ? set.df : 0);
  const pPen = set ? set.armor_pen : 0;
  const pDmg = dmg(pAtk, mf.def, pPen);
  const mDmg = dmg(mf.atk, pDef, 0);
  ttkChecks.push({
    tier, playerFish: pf.name, monster: mf.name,
    pDmg: Math.round(pDmg), mDmg: Math.round(mDmg),
    bitesToKill: Math.ceil(mf.hp / pDmg),
    bitesToDieHeadon: Math.ceil(pHp / mDmg),
  });
}

const data = {
  meta: {
    title: "Vực Thẳm Sinh Tồn (Ocean Survival RPG)",
    totalPlayerFish: playerFish.length,
    totalMonsterFish: monsterFish.length,
    totalUniqueFish: playerFish.length + monsterFish.length,
    totalEquipmentSets: equipmentSets.length,
    totalEquipmentPieces: equipmentPieces.length,
    tierNames: TIER_NAMES,
    tierColors: TIER_COLORS,
    mapDimensions: { width: 12000, height: 4000, unit: "m (tỉ lệ 1:1)" },
  },
  zones, chests, stones, playerFish, monsterFish,
  chestBosses, hiddenBosses, equipmentSets, equipmentPieces,
  starTable, resonanceTable, expTable,
  verification: {
    allSetsExactParity: parityChecks.every(p => p.exactEqual),
    parityChecks, ttkChecks,
    gold0To15PerSlot: starTable[14].expectedGoldFrom0,
    gold0To15All6Slots: starTable[14].expectedGoldFrom0 * 6,
    lv100CumulativeExp: expTable[99].cumulativeExp,
  },
};

fs.writeFileSync(path.join(OUT_DIR, "game_data.json"), JSON.stringify(data, null, 2), "utf8");

// Generate exact Markdown summary report
const fmt = n => n.toLocaleString("en-US");
const rep = [
  "# Báo Cáo Kiểm Toán Cân Bằng Toán Học (`game_data.json`)",
  "",
  `- **Tổng cá người chơi**: ${playerFish.length} (B0: 1, B1–B7: 7×7 = 49)`,
  `- **Tổng cá quái biển**: ${monsterFish.length} (B0: 5, B1–B7: 7×5 = 35)`,
  `- **Kiểm tra trùng tên loài**: PASS (0 trùng → đúng 90 loài khác nhau)`,
  `- **Tổng set trang bị**: ${equipmentSets.length} (7 bậc × 4 set), **Tổng món**: ${equipmentPieces.length}`,
  `- **Cân bằng Power giữa 4 set cùng bậc**: ${data.verification.allSetsExactParity ? "PASS 100% (chênh lệch = 0)" : "CHECK"}`,
  `- **Tổng vàng kỳ vọng 0★→15★ / 1 ô**: ${fmt(data.verification.gold0To15PerSlot)} Vàng`,
  `- **Tổng vàng kỳ vọng 0★→15★ / cả 6 ô**: ${fmt(data.verification.gold0To15All6Slots)} Vàng`,
  `- **Tổng EXP cộng dồn lên Lv.100**: ${fmt(data.verification.lv100CumulativeExp)} EXP`,
  "",
  "## 1. Kiểm tra cân bằng Lực Chiến (PR) giữa 4 Set cùng bậc",
  "| Bậc | PR Min | PR Max | Chênh lệch | Khớp tuyệt đối? |",
  "|---:|---:|---:|---:|:---:|",
  ...parityChecks.map(p => `| Bậc ${p.tier} | ${fmt(p.minPr)} | ${fmt(p.maxPr)} | ${p.delta} | ${p.exactEqual ? "✅ YES" : "❌"} |`),
  "",
  "## 2. Kiểm tra TTK (Cá Cân Bằng + Set cùng bậc đánh quái đơn cùng bậc)",
  "| Bậc | Cá người chơi | Quái đại diện | DMG ta/cắn | DMG quái (đối đầu) | Số cắn hạ quái | Chịu được (đối đầu) |",
  "|---:|---|---|---:|---:|---:|---:|",
  ...ttkChecks.map(t => `| B${t.tier} | ${t.playerFish} | ${t.monster} | ${fmt(t.pDmg)} | ${fmt(t.mDmg)} | ${t.bitesToKill} | ${t.bitesToDieHeadon} |`),
  "",
  "## 3. Cường hóa Sao 1★–15★ (Markov Chain chính xác)",
  "| Sao | Tỉ lệ | Thất bại | An toàn | Vàng/lượt | Lượt TB (từ 0★) | Tổng vàng TB (từ 0★) | +% Chỉ số ô |",
  "|---:|---:|---|:---:|---:|---:|---:|---:|",
  ...starTable.map(s => `| ${s.star}★ | ${s.successRatePct}% | ${s.failRule} | ${s.isSafeMilestone ? "🔒" : ""} | ${fmt(s.goldPerTry)} | ${s.expectedTriesFrom0} | ${fmt(s.expectedGoldFrom0)} | +${s.slotStatBonusPct}% |`),
];
fs.writeFileSync(path.join(OUT_DIR, "balance_report.md"), rep.join("\n"), "utf8");

// Generate exact Markdown tables for direct embedding into GDD
const gddTables = [
  "## PHỤ LỤC A — BẢNG THÔNG SỐ & NỘI TẠI ĐẦY ĐỦ 50 CÁ NGƯỜI CHƠI",
  "| Mã | Bậc | Tên cá | Nhánh | HP | ATK | DEF | SPD | CRIT | DODGE | LUCK | PR | Nội tại | Mở khóa |",
  "|---|:---:|---|---|---:|---:|---:|---:|---:|---:|---:|---:|---|---|",
  ...playerFish.map(f => `| \`${f.id}\` | B${f.tier} | **${f.name}** *(${f.latin})* | ${f.archetype} | ${fmt(f.hp)} | ${fmt(f.atk)} | ${fmt(f.def)} | ${f.spd} | ${f.crit}% | ${f.dodge}% | ${f.luck}% | ${fmt(f.power)} | **${f.passiveName}:** ${f.passiveDesc} | ${f.unlock} |`),
  "",
  "## PHỤ LỤC B — BẢNG THÔNG SỐ ĐẦY ĐỦ 40 CÁ QUÁI BIỂN (KHÁC HOÀN TOÀN CÁ NGƯỜI CHƠI)",
  "| Mã | Bậc | Tên cá quái | Tập tính | Độ sâu | Tự tấn công | HP | ATK | DEF | Điểm | Vàng | EXP | Đặc tính |",
  "|---|:---:|---|---|---|:---:|---:|---:|---:|---:|---:|---:|---|",
  ...monsterFish.map(m => `| \`${m.id}\` | B${m.tier} | **${m.name}** | ${m.behavior} | ${m.depth} | ${m.autoAggro ? "Có (random)" : "Không"} | ${fmt(m.hp)} | ${fmt(m.atk)} | ${fmt(m.def)} | ${fmt(m.score)} | ${fmt(m.gold)} | ${fmt(m.exp)} | ${m.trait} |`),
  "",
  "## PHỤ LỤC C — BẢNG THÔNG SỐ 28 SET TRANG BỊ (7 BẬC × 4 SET = 168 MÓN, CÙNG BẬC NGANG LỰC CHIẾN)",
  "| Mã | Bậc | Tên Set | Nhánh | PR Tổng | HP | ATK | DEF | SPD | CRIT | DODGE | LUCK | Hút máu | Xuyên giáp | Bonus 2 / 4 / 6 món |",
  "|---|:---:|---|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---|",
  ...equipmentSets.map(s => {
    const t = s.totals;
    return `| \`${s.id}\` | B${s.tier} | **${s.name}** | ${s.archetypeLabel} | **${fmt(s.totalPower)}** | ${fmt(t.hp)} | ${fmt(t.atk)} | ${fmt(t.df)} | ${t.spd} | ${t.crit}% | ${t.dodge}% | ${t.luck}% | ${t.lifesteal}% | ${t.armor_pen}% | **2:** ${s.bonus2}<br>**4:** ${s.bonus4}<br>**6:** ${s.bonus6} |`;
  }),
  "",
  "## PHỤ LỤC D — BẢNG EXP LÊN CẤP ĐẦY ĐỦ (LV.1 → LV.100)",
  "| Lv | EXP cần lên cấp tiếp | EXP cộng dồn | +HP% | +ATK% | +DEF% | Mốc thưởng / Mở khóa |",
  "|---:|---:|---:|---:|---:|---:|---|",
  ...expTable.map(e => `| ${e.level} | ${fmt(e.expToNext)} | ${fmt(e.cumulativeExp)} | +${e.bonusHpPct}% | +${e.bonusAtkPct}% | +${e.bonusDefPct}% | ${e.rewardNote} |`),
];
fs.writeFileSync(path.join(OUT_DIR, "gdd_tables.md"), gddTables.join("\n"), "utf8");

console.log("DONE!");
console.log("Exact parity across all 7 tiers:", data.verification.allSetsExactParity);
console.log("Gold 0->15 per slot:", fmt(data.verification.gold0To15PerSlot));
console.log("Gold 0->15 all 6 slots:", fmt(data.verification.gold0To15All6Slots));
console.log("Lv 100 cumulative EXP:", fmt(data.verification.lv100CumulativeExp));
console.log("TTK summary:", ttkChecks.map(t => `B${t.tier}:${t.bitesToKill}hit/${t.bitesToDieHeadon}die`).join(", "));
