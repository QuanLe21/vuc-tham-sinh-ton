import fs from "node:fs";
import { GameStore, FIXED_STARFISH_COORDS, SAFE_FLOORS, getSafeFloor, getStarFrameInfo, getResonanceTierInfo, calcDamage, SHOP_CHEST_PACKS, SHOP_STONE_PACKS, SHOP_GOLD_PACKS, SHOP_FOOD_PACKS, GUILD_AVATARS, MAX_TANK_FISH } from "../web_app/js/economy.js";
import { SPRITE_SHEET_FISH, SHEET_CELL, hasSpriteSheet, createFishAnimState, updateFishAnim, triggerVerticalTurn3D } from "../web_app/js/fish_animator.js";

let pass = 0, fail = 0;
const ok = (cond, msg) => {
  if (cond) { console.log("PASS:", msg); pass++; }
  else { console.error("FAIL:", msg); fail++; }
};

const raw = JSON.parse(fs.readFileSync("d:/Fish/web_app/data/game_data.json", "utf8"));
const store = new GameStore(raw, null);
store.resetSave();

ok(raw.playerFish.length === 22, "Loaded 22 player fish (B0:1 + B1-7:3 each)");
ok(raw.monsterFish.length === 19, "Loaded 19 monster fish (B0:5 + B1-7:2 each)");
ok(raw.equipmentSets.length === 28, "Loaded 28 equipment sets");
ok(raw.equipmentPieces.length === 168, "Loaded 168 equipment pieces");
ok(raw.equipmentSets.every(s => fs.existsSync(`d:/Fish/web_app/${s.crestImg}`)), "All 28 Set Crest PNGs exist on disk");
ok(raw.equipmentPieces.every(p => fs.existsSync(`d:/Fish/web_app/${p.img}`)), "All 168 Equipment Piece PNGs exist on disk");
ok(raw.playerFish.every(f => fs.existsSync(`d:/Fish/web_app/assets/fish/player/${f.id}.png`)), "All 22 Player Fish PNGs exist on disk");
ok(raw.monsterFish.every(m => fs.existsSync(`d:/Fish/web_app/assets/fish/monsters/${m.id}.png`)), "All 19 Monster Fish PNGs exist on disk");

// Verify all 7 Painted Casting Stones, 7 Painted Ocean Chests & 7 Painted UI Hero Props exist
ok([1,2,3,4,5,6,7].every(t => fs.existsSync(`d:/Fish/web_app/assets/ui/stones/stone_b${t}.png`)), "All 7 Painted Casting Stone PNGs (B1-B7) exist on disk");
ok([1,2,3,4,5,6,7].every(t => fs.existsSync(`d:/Fish/web_app/assets/ui/chests/chest_b${t}.png`)), "All 7 Painted Ocean Chest PNGs (B1-B7) exist on disk");
ok(["shop_gold_bag.png","anvil_painted.png","mail_winged.png","mail_gold.png","quest_scroll_painted.png","crown_gold.png","avatar_hunter.png","starfish_painted.png"].every(f => fs.existsSync(`d:/Fish/web_app/assets/ui/${f}`)), "All 8 Painted UI Hero Prop PNGs exist on disk");
ok([1,2,3,4,5,6,7,8,9,10].every(i => fs.existsSync(`d:/Fish/web_app/assets/ui/avatars/av_${String(i).padStart(2,"0")}.png`)), "All 10 Painted Hunter Avatar PNGs (av_01..av_10) exist on disk");
ok([0,1,2,3,4,5].every(t => fs.existsSync(`d:/Fish/web_app/assets/ui/frames/slot_star_${t}.svg`)), "All 6 Star-Evolution Slot Frame SVGs (0-2..15) exist on disk");
ok(["nav_shop","nav_forge","nav_equipment","nav_quests","nav_mail","nav_settings","nav_rank","nav_chat","nav_guild","nav_titles","nav_collection","nav_events","nav_fish"].every(n => fs.existsSync(`d:/Fish/web_app/assets/ui/icons/${n}.png`)), "All 13 New Circular-Gem Nav Icon PNGs exist on disk");
ok([1,2,3].every(r => fs.existsSync(`d:/Fish/web_app/assets/ui/rank/podium_${r}.png`) && fs.existsSync(`d:/Fish/web_app/assets/ui/rank/medal_${r}.png`)), "All 3 Dragon/Winged Podiums & 3 Winged Medals exist on disk");
ok(SHOP_CHEST_PACKS.length === 7 && SHOP_STONE_PACKS.length === 7 && SHOP_GOLD_PACKS.length === 2, "Shop contains all 7 chests, all 7 casting stones & 2 gold packs (no Diamond Top-Up)");
ok(
  getStarFrameInfo(0).tier === 0 && getStarFrameInfo(2).tier === 0 &&
  getStarFrameInfo(3).tier === 1 && getStarFrameInfo(5).tier === 1 &&
  getStarFrameInfo(6).tier === 2 && getStarFrameInfo(8).tier === 2 &&
  getStarFrameInfo(9).tier === 3 && getStarFrameInfo(11).tier === 3 &&
  getStarFrameInfo(12).tier === 4 && getStarFrameInfo(14).tier === 4 &&
  getStarFrameInfo(15).tier === 5,
  "Star frame evolution thresholds (0-2, 3-5, 6-8, 9-11, 12-14, 15) verified"
);
const jsBundle = ["ui_home.js","ui_modals.js","ocean_engine.js"].map(f => fs.readFileSync(`d:/Fish/web_app/js/${f}`, "utf8")).join("\n");
ok(!jsBundle.includes("stone_t") && !jsBundle.includes("chest_wood_v2"), "No legacy SVG stone or chest references remain in JS");

// Strict chest rules: all 4 start idle -> click starts 1 -> blocks 2nd while running -> once finished, allows starting 2nd & claiming 1st!
ok(store.state.chest_slots.every(sl => sl && sl.status === "idle"), "All 4 starting chests begin idle (must click to start timer)");
const rStart0 = store.startOpeningChest(0);
ok(rStart0.ok && store.state.chest_slots[0].status === "opening", "Clicking Slot 0 starts its countdown");
const rBlock1 = store.startOpeningChest(1);
ok(!rBlock1.ok, "Blocked opening 2nd chest while Slot 0 countdown is still running");
ok(store.getChestOpenSec(1) === 1800 && store.getChestOpenSec(3) === 10800 && store.getChestOpenSec(5) === 43200, "Chest durations match 30p / 3h / 12h exactly");
// Simulate Slot 0 finishing its timer -> now Slot 1 CAN start & Slot 0 CAN be claimed!
store.state.chest_slots[0].finish_unix = store.nowUnix() - 2;
const rStart1AfterDone = store.startOpeningChest(1);
ok(rStart1AfterDone.ok, "Allowed starting Slot 1 once Slot 0 finished its countdown");
const claim0 = store.claimChest(0);
ok(claim0.ok && Number.isFinite(claim0.goldGain) && claim0.goldGain > 0 && Number.isFinite(claim0.stoneGain) && claim0.stoneGain > 0, "Clicking ready Slot 0 claims valid gold & stones");

// Salvage 5..10 stones
for (let t = 1; t <= 7; t++) {
  const y = store.getSalvageYield(t);
  ok(y >= 5 && y <= 10, `Salvage B${t} = ${y} stones (within 5..10)`);
}
const s1Before = store.getStones(1);
const sal = store.salvageGearIndex(0);
ok(sal.ok && store.getStones(1) === s1Before + 5, "Salvage B1 piece granted +5 stones");

// Merge 10 -> 1 & Craft 50 -> 1
store.addStones(1, 50);
const mRes = store.mergeStones(1, 1);
ok(mRes.ok && store.getStones(2) === 5, "Merged 10 B1 stones -> +1 B2 stone");
store.addStones(1, 50);
const cRes = store.craftPieceDeterministic("S1-4-RE");
ok(cRes.ok && store.state.inventory_gear.includes("S1-4-RE"), "Crafted exact piece S1-4-RE for 50 B1 stones");

// v15: NO safe floors at 3/6/9/12 — failing enhancement ALWAYS drops 1 star level!
ok(SAFE_FLOORS.length === 0 && raw.starTable.every(r => r.isSafeMilestone === false), "All 15 star rows have zero safe milestones (no protection at 3/6/9/12)");
ok([0, 2, 3, 5, 6, 9, 12, 14].every(s => getSafeFloor(s) === 0), "getSafeFloor always returns 0 (no milestone lock)");
const origRandom = Math.random;
try {
  Math.random = () => 0.9999; // Force enhancement failure
  store.state.gold = 5000000;
  for (const s of [3, 6, 9, 12, 1]) {
    store.state.slot_stars.weapon = s;
    const ef = store.enhanceSlot("weapon");
    ok(ef.ok && !ef.success && store.state.slot_stars.weapon === s - 1, `Forced fail at ${s}★ drops 1 level to ${s - 1}★`);
  }
  store.state.slot_stars.weapon = 0;
  // 0->1 is 100% success, test clamp sanity with math check
} finally {
  Math.random = origRandom;
}

// Slot-bound star persistence + Unequip preserves stars + Set count inspection
store.state.slot_stars.relic = 6;
const idx = store.state.inventory_gear.indexOf("S1-4-RE");
const eqRes = store.equipGearIndex(idx);
ok(eqRes.ok && store.state.slot_stars.relic === 6, "Equipping new relic preserves 6★ slot stars");
const setCntBefore = store.getSetEquippedCount("S1-1");
ok(setCntBefore === 2, "Detected 2/6 equipped pieces of Set S1-1 (Triều Cường Bậc 1)");
const uneqRes = store.unequipGearSlot("relic");
ok(uneqRes.ok && store.state.equipped_gear.relic === "" && store.state.slot_stars.relic === 6 && store.state.inventory_gear.includes("S1-4-RE"), "Unequipping relic returns piece to inventory while keeping 6★ slot stars");

// Death = 60% score + drop carried chests; HOME = 100% score + store carried chests
store.resetSave();
store.state.chest_slots = [null, null, null, null];
const g0 = store.state.gold;
const die = store.finalizeRun(10000, 500, 120, 4, [2, 3], false);
ok(die.keptScore === 6000 && store.state.gold === g0 + 500 && store.state.starfish_total === 4 && die.lostChests === 2 && die.storedChests === 0, "Death keeps 60% score + 100% gold/starfish and drops chests");
const safe = store.finalizeRun(15000, 300, 80, 2, [2], true);
ok(safe.keptScore === 15000 && safe.storedChests === 1, "Safe HOME return keeps 100% score and stores chests");

// Avatar & Frame picker + Max depth persistence
const av2 = store.selectOrUnlockAvatar("av_02");
ok(av2.ok && store.state.avatar_id === "av_02", "Switched to unlocked avatar av_02 (Nữ Thợ Săn San Hô)");
const gPreAv = store.state.gold;
const av4 = store.selectOrUnlockAvatar("av_04");
ok(av4.ok && store.state.avatar_id === "av_04" && store.state.gold === gPreAv - 5000, "Unlocked & equipped locked avatar av_04 for 5,000 Gold");
const frC = store.selectOrUnlockFrame("fr_cyan");
ok(frC.ok && store.state.avatar_frame === "fr_cyan", "Equipped cyan prestige avatar frame");
store.finalizeRun(1200, 100, 50, 1, [], true, 1850);
ok(store.state.max_depth_m === 1850, "Persisted max ocean depth (1850m) for Profile stats");

// Read-only Hệ Thống chat & damage formula sanity
ok(!store.sendChat("Hệ Thống", "test").ok, "Blocked writing to read-only Hệ Thống chat");
ok(calcDamage(100, 100, 0, true) > calcDamage(100, 100, 0, false), "Flank bite deals +20% bonus damage");

// v11 Assets: Friends icon + Forge Runic Chamber/Ring/Vortex/Anvil
ok(fs.existsSync("d:/Fish/web_app/assets/ui/icons/nav_friends.png"), "Friends circular-gem nav icon PNG exists on disk");
ok(
  ["forge_runic_ring.png", "forge_chamber_bg.jpg", "stone_vortex_portal.png", "forge_furnace_anvil.png"]
    .every((f) => fs.existsSync(`d:/Fish/web_app/assets/ui/forge/${f}`)),
  "All 4 Forge Runic/Vortex/Anvil visual props exist on disk"
);

// v11 Friends & Friends-Only Private DM enforcement (Real players only — ZERO AI bots!)
ok(store.leaderboard.every((x) => x.isMe) && store.state.friends.length === 0 && store.state.friend_requests.length === 0, "All fake AI bots removed from Leaderboard, Chat & Friends defaults");
ok(["Thế Giới", "Bang Hội", "Hệ Thống", "Riêng"].every((ch) => store.chatMessages[ch].length === 0), "All fake AI bot messages removed from all chat channels");
ok(!store.sendChat("Bang Hội", "hello").ok, "Blocked chatting in Bang Hội channel when not in a Guild");
ok(store.sendChat("Thế Giới", "Xin chào thế giới").ok, "Allowed chatting in Thế Giới channel");
const dmStranger = store.sendPrivateMessage("not_a_friend_xyz", "Xin chao");
ok(!dmStranger.ok, "Blocked private DM to non-friend user");
const addedReal = store.addFriend("NguoiChoiThat01");
ok(addedReal.ok && store.isFriend(addedReal.friendId), "Added real player friend by username");
const dmFriend = store.sendPrivateMessage(addedReal.friendId, "Đi săn Boss nha 🦈");
ok(dmFriend.ok && store.state.dm_threads[addedReal.friendId].some((m) => m.text.includes("🦈")), "Sent private DM with emoji icon to added friend");
const addNew = store.addFriend("ThuLinhBien99");
ok(addNew.ok && store.isFriend(addNew.friendId), "Added second friend by username");
const remNew = store.removeFriend(addNew.friendId);
ok(remNew.ok && !store.isFriend(addNew.friendId) && !store.sendPrivateMessage(addNew.friendId, "test").ok, "Removed friend and immediately blocked private DM");

// v11 Sortable & Filterable Equipment Bag + Multi-batch Stone Merge
const sortedPr = store.getSortedInventoryEntries("all", "pr_desc");
ok(sortedPr.length >= 2 && sortedPr[0].piece.power >= sortedPr[1].piece.power, "Inventory sorts descending by PR");
const onlyWeapon = store.getSortedInventoryEntries("weapon", "pr_desc");
ok(onlyWeapon.every((e) => e.piece.slot === "weapon"), "Inventory filters strictly by weapon slot");
store.state.stones[1] = 35;
const prevB2 = store.getStones(2);
const batchMerge = store.mergeStones(1, 3);
ok(batchMerge.ok && store.getStones(1) === 5 && store.getStones(2) === prevB2 + 3, "Multi-batch stone merge (30 B1 -> +3 B2) verified");

// v13 Assets: 16 Guild Emblems + 4 Tank Action Buttons + 12 Title Crests
ok(GUILD_AVATARS.length === 16 && GUILD_AVATARS.every((a) => fs.existsSync(`d:/Fish/web_app/${a.img.split("?")[0]}`)), "All 16 Guild Avatar emblem PNGs exist on disk");
ok(["tank_feed.png", "tank_poke.png", "tank_pet.png", "tank_clean.png"].every((f) => fs.existsSync(`d:/Fish/web_app/assets/ui/tank/${f}`)), "All 4 Tank interactive action button PNGs exist on disk");
ok(Array.from({ length: 12 }, (_, i) => `d:/Fish/web_app/assets/ui/titles/title_${String(i + 1).padStart(2, "0")}.png`).every((p) => fs.existsSync(p)), "All 12 Painted Title emblem PNGs exist on disk");

// v13 Full Set Resonance Thresholds (+0, +3, +6, +9, +12, +15)
store.state.slot_stars = { weapon: 3, armor: 4, head: 5, tail: 3, eye: 4, relic: 5 };
ok(store.getEffectiveStats().resTierInfo.badge === "FULL SET +3", "Mixed +3/+4/+5 across all 6 slots activates FULL SET +3");
store.state.slot_stars = { weapon: 6, armor: 7, head: 8, tail: 6, eye: 8, relic: 7 };
ok(store.getEffectiveStats().resTierInfo.badge === "FULL SET +6", "Mixed +6/+7/+8 across all 6 slots activates FULL SET +6");
store.state.slot_stars = { weapon: 9, armor: 10, head: 11, tail: 9, eye: 11, relic: 9 };
ok(store.getEffectiveStats().resTierInfo.badge === "FULL SET +9", "Mixed +9/+10/+11 across all 6 slots activates FULL SET +9");
store.state.slot_stars = { weapon: 12, armor: 13, head: 14, tail: 12, eye: 14, relic: 13 };
ok(store.getEffectiveStats().resTierInfo.badge === "FULL SET +12", "Mixed +12/+13/+14 across all 6 slots activates FULL SET +12");
store.state.slot_stars = { weapon: 15, armor: 15, head: 15, tail: 15, eye: 15, relic: 15 };
ok(store.getEffectiveStats().resTierInfo.badge === "FULL SET +15" && getResonanceTierInfo(2).badge === "FULL SET +0", "All 15★ activates FULL SET +15 and <3★ stays FULL SET +0");

// v13 Create Guild + Guild chat unlocked + Switch 16 Avatars + Leave Guild
store.state.gold = 20000;
const cg = store.createGuild({ name: "Long Tộc Biển", slogan: "Săn Boss B7", avatarId: "guild_03", joinMode: "Tự Do", reqLevel: 10 });
ok(cg.ok && store.state.guild_name === "Long Tộc Biển" && store.state.guild_avatar === "guild_03" && store.state.gold === 15000, "Created custom Guild with chosen emblem for 5,000 Gold");
ok(store.sendChat("Bang Hội", "Chào cả bang!").ok, "Allowed chatting in Bang Hội channel once inside a Guild");
ok(store.updateGuildAvatar("guild_15").ok && store.state.guild_avatar === "guild_15", "Switched Guild Avatar to guild_15");
ok(store.leaveGuild().ok && store.state.guild_name === "" && !store.sendChat("Bang Hội", "test").ok, "Left Guild cleanly and Bang Hội chat re-locked");

// v21: 64 Balanced Overhead Titles (4 PNG sheets x 16 = 64 uniform 360x102 banners, STRICTLY NON-STACKING!)
ok(store.titleDefs.length === 64, "Loaded ALL 64 distinct balanced Ocean Titles (danh_hieu.txt)");
ok(
  ["explore", "combat", "collect", "special"].every((cat) => store.titleDefs.filter((t) => t.cat === cat).length === 16),
  "All 4 title groups contain exact 16 titles each (16×4 = 64)"
);
let allTitlesPngValid = true;
for (let i = 1; i <= 64; i++) {
  const p = `d:/Fish/web_app/assets/ui/titles/overhead/t_${String(i).padStart(2, "0")}.png`;
  if (!fs.existsSync(p)) { allTitlesPngValid = false; break; }
  const b = fs.readFileSync(p);
  if (b.readUInt32BE(16) !== 360 || b.readUInt32BE(20) !== 102) { allTitlesPngValid = false; break; }
}
ok(allTitlesPngValid, "All 64 overhead title PNGs exist on disk with identical 360×102 dimensions");
ok(
  ["titles_group1_khampha.png", "titles_group2_chiendau.png", "titles_group3_thuthap.png", "titles_group4_dacbiet.png"]
    .every((f) => fs.existsSync(`d:/Fish/design/titles/${f}`)),
  "All 4 generated 16-title PNG group sheets exist on disk"
);
ok(!store.equipTitle("Hải Vương Tối Cao").ok, "Locked Huyền Thoại title cannot be equipped before meeting conditions");
// Test non-stacking strictly! Unlock #01 (HP +1.5%) & #25 (ATK +1.5% default) & #53 (Gold +1.5%) & #05 (All +5%)
store.state.starfish_total = 120;
store.state.owned_fish = ["P0-01", "P1-01", "P1-02"];
store.state.tank_fish = ["P1-01", "P1-02"];
store.state.equipped_title = "";
const effNoTitle = store.getEffectiveStats();
store.equipTitle("Người Nhặt Sao Biển"); // #01: HP +1.5% only
const eff01 = store.getEffectiveStats();
ok(eff01.hp > effNoTitle.hp && eff01.atk === effNoTitle.atk, "Wearing #01 activates ONLY HP +1.5% (no ATK bleed/stacking)");
store.equipTitle("Thợ Săn Tân Thủ"); // #25: ATK +1.5% only
const eff25 = store.getEffectiveStats();
ok(eff25.atk > effNoTitle.atk && eff25.hp === effNoTitle.hp, "Switching to #25 replaces #01 cleanly (ATK +1.5% only, HP reverts!)");
store.equipTitle("Tinh Hải Chí Tôn"); // #05: All +5% only (NOT +5% + 1.5% + 1.5%!)
const eff05 = store.getEffectiveStats();
ok(eff05.hp > eff01.hp && eff05.atk > eff25.atk && eff05.def > effNoTitle.def, "Wearing #05 boosts ALL stats solely by #05 (+5%, never stacks unlocked #01/#25)");
ok(Math.abs((eff05.atk / effNoTitle.atk) - 1.05) < 0.03, `Non-stacking math verified: ATK ratio=${(eff05.atk / effNoTitle.atk).toFixed(4)} (~1.05, NOT 1.065)`);
store.setShowTitleOverhead(false);
ok(store.state.show_title_overhead === false, "Toggled overhead title display off");
store.setShowTitleOverhead(true);
// Reset starfish/fish after title math test
store.state.starfish_total = 0;
store.state.tank_fish = [];
store.state.equipped_title = "Thợ Săn Tân Thủ";

// v13 Interactive 3-Fish Aquarium (max 3 fish + Feed / Poke / Pet / Clean)
store.state.owned_fish = ["P0-01", "P1-01", "P1-02", "P1-03"];
store.state.selected_fish = "P0-01";
store.state.tank_fish = [];
ok(store.addFishToTank("P1-01").ok && store.addFishToTank("P1-02").ok && store.getTankFishIds().length === MAX_TANK_FISH, "Added 2 companion fish to reach max 3 fish in Aquarium");
ok(!store.addFishToTank("P1-03").ok, "Blocked adding 4th fish past Aquarium max capacity (3)");
const preFood = store.state.tank_food;
const feedRes = store.feedTankFish();
ok(feedRes.ok && store.state.tank_food === preFood - 1 && store.state.tank_hunger > 70, "Feeding tank fish consumes pellet and increases hunger & happiness");
ok(store.pokeTankFish("Cá Hề").ok && store.petTankFish().ok && store.cleanTank().ok, "Poke, Pet & Clean tank interactions all succeed");
ok(store.removeFishFromTank("P1-02").ok && store.getTankFishIds().length === 2, "Removed companion fish from Aquarium cleanly");

// v15: Shop Quantity Selector + Diamond Top-Up cleanly removed from HTML/JS
const htmlSrc = fs.readFileSync("d:/Fish/web_app/index.html", "utf8");
const modalsSrc = fs.readFileSync("d:/Fish/web_app/js/ui_modals.js", "utf8");
ok(!htmlSrc.includes("btn-buy-gems-hud") && !modalsSrc.includes("NẠP KIM CƯƠNG") && !modalsSrc.includes("DUYỆT NẠP VIETQR"), "Diamond Top-Up UI & VietQR GM tab cleanly removed");
store.state.chest_slots = [{ tier: 1, status: "idle", finish_unix: 0 }, null, null, { tier: 3, status: "idle", finish_unix: 0 }];
store.state.gems = 1000;
const buy2Chests = store.buyShopItem("chest", 0, 2);
ok(buy2Chests.ok && store.getEmptyChestSlotCount() === 0 && store.state.gems === 950, "Bulk shop purchase of x2 B1 chests fills 2 empty slots for 50 KC");
const buyOverflowChest = store.buyShopItem("chest", 0, 1);
ok(!buyOverflowChest.ok, "Blocked buying chests when all 4 home slots are full");
const prevS1 = store.getStones(1);
const buy5Stones = store.buyShopItem("stone", 0, 5);
ok(buy5Stones.ok && store.getStones(1) === prevS1 + 100 && store.state.gems === 950 - 225, "Bulk shop purchase of x5 B1 stone packs grants +100 stones for 225 KC");
const prevGold = store.state.gold;
const buy3Gold = store.buyShopItem("gold", 0, 3);
ok(buy3Gold.ok && store.state.gold === prevGold + 30000 && store.state.gems === 950 - 225 - 120, "Bulk shop purchase of x3 Gold bags grants +30,000 Gold for 120 KC");

// v19: All 48 3D Fish Sprite Sheets (22 player + 19 monster + 7 Chest Guardian Bosses B-01..B-07) at HD 1280x960 (8x6 @ 160px)!
ok(SPRITE_SHEET_FISH.size === 48 && SHEET_CELL === 160, "Registered ALL 48 HD 160px 3D Fish Sprite Sheets (22 player + 19 monster + 7 Chest Bosses)");
ok(raw.playerFish.every(f => hasSpriteSheet(f.id)), "100% of all 22 player fish have 3D Sprite Sheets registered");
ok(raw.monsterFish.every(m => hasSpriteSheet(m.id)), "100% of all 19 monster fish have 3D Sprite Sheets registered");
ok(raw.chestBosses.every(b => hasSpriteSheet(b.id) && fs.existsSync(`d:/Fish/web_app/assets/fish/bosses/${b.id}.png`)), "100% of all 7 Chest Guardian Bosses (B-01..B-07) have 3D Sprite Sheets & thumbnails");
let allSheetsValid = true;
for (const fid of SPRITE_SHEET_FISH) {
  const p = `d:/Fish/web_app/assets/fish/sheets/${fid}_sheet.png`;
  if (!fs.existsSync(p)) { allSheetsValid = false; break; }
  const buf = fs.readFileSync(p);
  const w = buf.readUInt32BE(16);
  const h = buf.readUInt32BE(20);
  if (w !== 1280 || h !== 960) { allSheetsValid = false; break; }
}
ok(allSheetsValid, "All 48 HD 3D Fish Sprite Sheet PNGs exist on disk with exact 1280x960 (8x6 @ 160px) dimensions");

// v18: Shop Fish Food packs (Gold + Gems with Quantity Picker) & Aquarium Yellowing Decay
ok(SHOP_FOOD_PACKS.length === 4, "Shop includes 4 Fish Food packs (Gold + Diamond tiers)");
store.state.gold = 10000;
store.state.gems = 200;
const foodPre = store.state.tank_food;
const buyFoodGold = store.buyShopItem("food", 0, 3);
ok(buyFoodGold.ok && store.state.tank_food === foodPre + 30 && store.state.gold === 10000 - 1500, "Bulk shop purchase of x3 Gold Fish Food packs grants +30 food for 1,500 Gold");
const buyFoodKc = store.buyShopItem("food", 3, 2);
ok(buyFoodKc.ok && store.state.tank_food === foodPre + 30 + 500 && store.state.gems === 200 - 50, "Bulk shop purchase of x2 Diamond Fish Food packs grants +500 food for 50 KC");

// Aquarium turns yellow over time when uncleaned & resets to 100% on cleanTank()
const nowSec = store.nowUnix();
store.state.tank_last_cleaned_unix = nowSec - 1050; // 17.5 minutes uncleaned -> ~30% clean!
store.state.tank_dirt_extra = 0;
const dirtBefore = store.getTankDirtInfo(nowSec);
ok(dirtBefore.cleanliness <= 35 && dirtBefore.status === "dirty" && dirtBefore.dirt >= 0.65, `Uncleaned aquarium decays to yellowed/dirty state (${dirtBefore.cleanliness}% clean)`);
const cleanRes = store.cleanTank();
const dirtAfter = store.getTankDirtInfo();
ok(cleanRes.ok && dirtAfter.cleanliness === 100 && dirtAfter.status === "clean" && dirtAfter.dirt === 0, "Cleaning aquarium clears yellowing & restores 100% cleanliness");
const testAnim = createFishAnimState(1);
updateFishAnim(testAnim, -120, 0, 0.05);
ok(testAnim.turning && testAnim.turnJustTriggered && testAnim.turnFrom === 1 && testAnim.facing === -1, "FishAnimator triggers 3D Right->Left turn & wake pulse on horizontal reversal");
for (let i = 0; i < 10; i++) updateFishAnim(testAnim, -120, 0, 0.05);
ok(!testAnim.turning && testAnim.facing === -1, "FishAnimator completes 3D turn cleanly into steady SwimLeft");
// Pure Vertical Straight Up (-90°) / Straight Down (+90°) + 3D Vertical Turn-Around + Diagonal Up/Down+Left/Right
updateFishAnim(testAnim, 0, -160, 0.05, { inputX: 0, inputY: -1 });
for (let i = 0; i < 12; i++) updateFishAnim(testAnim, 0, -160, 0.05, { inputX: 0, inputY: -1 });
ok(testAnim.pitchMode === -2 && Math.abs(testAnim.pitchAngle + Math.PI * 0.5) < 0.08, "Pure UP input points nose straight UP (-90°, zero sideways lean)");

// Reversing pure UP -> pure DOWN triggers true 3D Vertical Turn-Around!
const facingBeforeVTurn = testAnim.facing;
updateFishAnim(testAnim, 0, 160, 0.05, { inputX: 0, inputY: 1 });
ok(testAnim.vTurning && testAnim.turnJustTriggered && testAnim.vTurnFrom === -1 && testAnim.vTurnTo === 1, "Pure UP->DOWN reversal triggers true 3D Vertical Turn-Around");
for (let i = 0; i < 15; i++) updateFishAnim(testAnim, 0, 160, 0.05, { inputX: 0, inputY: 1 });
ok(!testAnim.vTurning && testAnim.facing === -facingBeforeVTurn && testAnim.pitchMode === 2 && Math.abs(testAnim.pitchAngle - Math.PI * 0.5) < 0.08, "3D Vertical Turn completes seamlessly into straight DOWN (+90°)");

// Reversing pure DOWN -> pure UP triggers 3D Vertical Turn-Around back upward!
updateFishAnim(testAnim, 0, -160, 0.05, { inputX: 0, inputY: -1 });
ok(testAnim.vTurning && testAnim.vTurnFrom === 1 && testAnim.vTurnTo === -1, "Pure DOWN->UP reversal triggers 3D Vertical Turn-Around back upward");
for (let i = 0; i < 15; i++) updateFishAnim(testAnim, 0, -160, 0.05, { inputX: 0, inputY: -1 });

// Diagonal UP+RIGHT & DOWN+LEFT tilt diagonally toward that side (~±45°)
const diagAnim = createFishAnimState(1);
for (let i = 0; i < 14; i++) updateFishAnim(diagAnim, 110, -110, 0.05, { inputX: 0.707, inputY: -0.707 });
ok(diagAnim.facing === 1 && diagAnim.pitchMode === -1 && Math.abs(diagAnim.pitchAngle + Math.PI * 0.25) < 0.08, "UP+RIGHT leans cleanly diagonally right (-45°)");
for (let i = 0; i < 16; i++) updateFishAnim(diagAnim, -110, 110, 0.05, { inputX: -0.707, inputY: 0.707 });
ok(diagAnim.facing === -1 && diagAnim.pitchMode === 1 && Math.abs(diagAnim.pitchAngle - Math.PI * 0.25) < 0.08, "DOWN+LEFT turns and leans cleanly diagonally left (+45°)");

// Direct triggerVerticalTurn3D showcase helper works cleanly
const vShow = createFishAnimState(1);
triggerVerticalTurn3D(vShow, 1);
ok(vShow.vTurning && vShow.vTurnRow === 5 && vShow.vTurnAngle === -Math.PI * 0.5, "triggerVerticalTurn3D locks seamless vertical 3D half-loop parameters");

// v20+v21: Full-screen iOS/Android mobile support, Home Aquarium tier-based fish sizing, inspect pill & chest animation!
const manifestPath = "d:/Fish/web_app/manifest.json";
ok(fs.existsSync(manifestPath) && JSON.parse(fs.readFileSync(manifestPath, "utf8")).display === "fullscreen", "PWA manifest.json exists with display: fullscreen");
const idxHtmlV21 = fs.readFileSync("d:/Fish/web_app/index.html", "utf8");
ok(idxHtmlV21.includes("viewport-fit=cover") && idxHtmlV21.includes("apple-mobile-web-app-capable"), "index.html enables viewport-fit=cover & iOS/Android fullscreen meta");
const homeJsV21 = fs.readFileSync("d:/Fish/web_app/js/ui_home.js", "utf8");
ok(homeJsV21.includes("export function getFishSizeForTier(") && homeJsV21.includes("const drawSize = this.getSwimmerDrawSize(sw);"), "Home Aquarium scales fish sizes by tier (lower tier smaller, higher tier larger)");
ok(idxHtmlV21.includes("btn-hide-fish-pill") && idxHtmlV21.includes("btn-show-fish-pill") && homeJsV21.includes("inspectFish("), "Home Aquarium fish stats pill supports click-to-inspect & hide/show toggle");
ok(idxHtmlV21.includes("chest-dialog-overlay") && idxHtmlV21.includes("chest-reveal-overlay") && homeJsV21.includes("playChestOpenSequence("), "Chest confirmation dialogs & animated opening reveal overlay wired");
const cssV21 = fs.readFileSync("d:/Fish/web_app/css/style.css", "utf8");
ok(cssV21.includes("body.mobile-portrait") && cssV21.includes("100dvh") && cssV21.includes("env(safe-area-inset-top)"), "style.css includes full-screen mobile portrait/landscape & safe-area rules");
ok(cssV21.includes("@keyframes chestShakeGrow") && cssV21.includes("@keyframes lootItemPop"), "style.css includes chest shake/glow opening & staggered loot list keyframes");
const oceanJsV21 = fs.readFileSync("d:/Fish/web_app/js/ocean_engine.js", "utf8");
ok(oceanJsV21.includes("syncViewport()") && oceanJsV21.includes("const w = this.viewW, h = this.viewH;"), "OceanEngine dynamically matches real viewport dimensions across portrait & landscape");
ok(oceanJsV21.includes("getFishSizeForTier(this.pFish ? this.pFish.tier : 0") && oceanJsV21.includes("getFishSizeForTier(m.tier") && oceanJsV21.includes("getFishSizeForTier(b.tier"), "Ocean combat fish sizes match Home Aquarium tier-based sizing (player, monsters & bosses)");
// Verify inspect helper returns real companion stats vs equipped main stats
store.state.owned_fish = ["P0-01", "P1-02"];
const insMain = store.getFishInspectStats("P0-01");
const insBuddy = store.getFishInspectStats("P1-02");
ok(insMain.isMain === true && insMain.roleLabel === "CÁ CHÍNH" && insBuddy.isMain === false && insBuddy.roleLabel === "CÁ ĐỒNG HÀNH", "getFishInspectStats distinguishes main fish vs companion tank fish");
// Verify claimChest returns full rich loot payload for reveal modal
store.state.chest_slots[0] = { tier: 3, status: "opening", finish_unix: store.nowUnix() - 5 };
const richClaim = store.claimChest(0);
ok(richClaim.ok && richClaim.tier === 3 && richClaim.goldGain > 0 && richClaim.stoneGain > 0 && richClaim.dropped && richClaim.droppedSet, "claimChest returns rich reward details (tier, goldGain, stoneGain, dropped, droppedSet)");

// v23: Fixed permanent 120 starfish + 3-mode Leaderboard + Removed note banner + Fish Owned filter/sort
ok(FIXED_STARFISH_COORDS.length === 120 && new Set(FIXED_STARFISH_COORDS.map((s) => s.id)).size === 120, "Generated 120 unique fixed ocean starfish positions (SF-001..SF-120)");
store.state.collected_starfish = [];
store.state.starfish_total = 0;
const sfFirst = store.collectStarfish("SF-001");
const sfDup = store.collectStarfish("SF-001");
const oceanSfAfter = store.getOceanStarfish();
ok(sfFirst === true && sfDup === false && store.state.starfish_total === 1 && oceanSfAfter.find((s) => s.id === "SF-001").collected === true, "Collected fixed starfish SF-001 persists permanently and never respawns");
// 3-category Leaderboard sorting (score / power / level)
store.leaderboard = [
  { name: "P_ScoreTop", score: 50000, power: 1000, level: 5 },
  { name: "P_PowerTop", score: 1000, power: 99000, level: 12 },
  { name: "P_LevelTop", score: 2000, power: 3000, level: 88 },
];
ok(store.getLeaderboard("score")[0].name === "P_ScoreTop", "Leaderboard sorts accurately by score");
ok(store.getLeaderboard("power")[0].name === "P_PowerTop", "Leaderboard sorts accurately by power");
ok(store.getLeaderboard("level")[0].name === "P_LevelTop", "Leaderboard sorts accurately by level");
ok(!modalsSrc.includes("title-nostack-note"), "Removed requested balance note line from DANH HIỆU modal");
ok(modalsSrc.includes("Đã sở hữu (") && modalsSrc.includes("fish-sort-sel") && modalsSrc.includes("owned_first"), "CÁ modal includes Owned fish filter & sort dropdown");

// v25: Official iOS App Icon & PWA Logo + Larger Auth UI + Vertical 3D Turn Preview button
ok([
  "d:/Fish/web_app/apple-touch-icon.png",
  "d:/Fish/web_app/apple-touch-icon-precomposed.png",
  "d:/Fish/web_app/assets/ui/logo/apple-touch-icon.png",
  "d:/Fish/web_app/assets/ui/logo/apple-touch-icon-167.png",
  "d:/Fish/web_app/assets/ui/logo/apple-touch-icon-152.png",
  "d:/Fish/web_app/assets/ui/logo/apple-touch-icon-120.png",
  "d:/Fish/web_app/assets/ui/logo/icon-192.png",
  "d:/Fish/web_app/assets/ui/logo/icon-512.png",
  "d:/Fish/web_app/assets/ui/logo/icon-1024.png",
].every((p) => fs.existsSync(p)), "All iOS apple-touch-icon & PWA logo PNGs exist on disk");
ok(idxHtmlV21.includes('sizes="180x180" href="assets/ui/logo/apple-touch-icon.png') && idxHtmlV21.includes('assets/ui/logo/icon-512.png'), "index.html links official iOS apple-touch-icon sizes & Auth logo");
const manifestObj = JSON.parse(fs.readFileSync(manifestPath, "utf8"));
ok(manifestObj.icons.some((ic) => ic.src.includes("assets/ui/logo/icon-512.png")), "manifest.json uses official 512px logo icon");
ok(cssV21.includes("width: 648px;") && cssV21.includes("font-size: 36px;") && cssV21.includes("font-size: 17.5px;"), "Auth screen card & typography enlarged for PC and Mobile");
ok(modalsSrc.includes('k: "vturn"') && modalsSrc.includes("QUAY ĐẦU 3D: LÊN → XUỐNG"), "CÁ showcase includes 3D Vertical Turn-Around preview mode");
ok(cssV21.includes("body.mobile-portrait .equip-paperdoll-v2") && cssV21.includes("body.mobile-portrait .forge-side-list") && cssV21.includes("body.mobile-landscape .modal-backdrop"), "Mobile full-screen responsive CSS covers Trang Bị, Rèn & all modals with zero overflow");
ok(store.titleDefs.every((t) => String(t.img || "").includes("?v=27")), "All 64 Kiếm Hiệp Tu Tiên overhead title assets bumped to v27");

console.log(`HTML5 ENGINE TESTS DONE — PASS: ${pass}, FAIL: ${fail}`);
process.exit(fail);
