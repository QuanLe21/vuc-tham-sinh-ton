extends Node
## Single source of truth loader for res://data/game_data.json
## Provides O(1) lookups, power calculation, scale-invariant damage formula, and constants.

const SAFE_FLOORS: Array[int] = [0, 3, 6, 9, 12]
const SALVAGE_BY_TIER := {1: 5, 2: 6, 3: 7, 4: 8, 5: 9, 6: 9, 7: 10}
const SLOT_KEYS: Array[String] = ["weapon", "armor", "tail", "head", "eye", "relic"]
const SLOT_LABELS := {
	"weapon": "Hàm Nanh",
	"armor": "Vảy Giáp",
	"tail": "Vây Đuôi",
	"head": "Mão Sừng",
	"eye": "Mắt Ngọc",
	"relic": "Hải Châu",
}
const DEATH_SCORE_KEEP_RATIO := 0.60
const MAX_CHEST_SLOTS := 4
const MAX_ACTIVE_OPEN_CHESTS := 1
const CRAFT_STONE_COST := 50
const MERGE_STONE_RATIO := 10
const MAP_WIDTH := 12000.0
const MAP_HEIGHT := 4000.0

var raw: Dictionary = {}
var zones: Array = []
var chests: Array = []
var player_fish: Array = []
var monster_fish: Array = []
var chest_bosses: Array = []
var hidden_bosses: Array = []
var equipment_sets: Array = []
var equipment_pieces: Array = []
var star_table: Array = []
var resonance_table: Array = []
var exp_table: Array = []
var tier_colors: Dictionary = {}

var _player_fish_by_id: Dictionary = {}
var _monster_fish_by_id: Dictionary = {}
var _monster_by_tier: Dictionary = {}
var _piece_by_id: Dictionary = {}
var _set_by_id: Dictionary = {}
var _chest_by_tier: Dictionary = {}

func _ready() -> void:
	_load_game_data()

func _load_game_data() -> void:
	var path := "res://data/game_data.json"
	if not FileAccess.file_exists(path):
		push_error("GameData missing: %s" % path)
		return
	var file := FileAccess.open(path, FileAccess.READ)
	var text := file.get_as_text()
	file.close()
	var parsed = JSON.parse_string(text)
	if typeof(parsed) != TYPE_DICTIONARY:
		push_error("GameData JSON parse error!")
		return
	raw = parsed
	zones = raw.get("zones", [])
	chests = raw.get("chests", [])
	player_fish = raw.get("playerFish", [])
	monster_fish = raw.get("monsterFish", [])
	chest_bosses = raw.get("chestBosses", [])
	hidden_bosses = raw.get("hiddenBosses", [])
	equipment_sets = raw.get("equipmentSets", [])
	equipment_pieces = raw.get("equipmentPieces", [])
	star_table = raw.get("starTable", [])
	resonance_table = raw.get("resonanceTable", [])
	exp_table = raw.get("expTable", [])
	var meta: Dictionary = raw.get("meta", {})
	tier_colors = meta.get("tierColors", {})

	for f in player_fish:
		_player_fish_by_id[str(f["id"])] = f
	for m in monster_fish:
		_monster_fish_by_id[str(m["id"])] = m
		var t := int(m["tier"])
		if not _monster_by_tier.has(t):
			_monster_by_tier[t] = []
		_monster_by_tier[t].append(m)
	for p in equipment_pieces:
		_piece_by_id[str(p["id"])] = p
	for s in equipment_sets:
		_set_by_id[str(s["id"])] = s
	for c in chests:
		_chest_by_tier[int(c["tier"])] = c

func get_tier_color(tier: int) -> Color:
	var hex := str(tier_colors.get(str(tier), "#94a3b8"))
	return Color.from_string(hex, Color(0.58, 0.64, 0.72))

func get_fish(fish_id: String) -> Dictionary:
	return _player_fish_by_id.get(fish_id, player_fish[0] if player_fish.size() > 0 else {})

func get_monster_fish(monster_id: String) -> Dictionary:
	return _monster_fish_by_id.get(monster_id, {})

func get_monsters_for_tier(tier: int) -> Array:
	return _monster_by_tier.get(tier, [])

func get_piece(piece_id: String) -> Dictionary:
	return _piece_by_id.get(piece_id, {})

func get_set(set_id: String) -> Dictionary:
	return _set_by_id.get(set_id, {})

func get_chest_def(tier: int) -> Dictionary:
	return _chest_by_tier.get(clampi(tier, 1, 7), {})

func get_sets_for_tier(tier: int) -> Array:
	var out: Array = []
	for s in equipment_sets:
		if int(s["tier"]) == tier:
			out.append(s)
	return out

func get_pieces_for_set(set_id: String) -> Array:
	var out: Array = []
	for p in equipment_pieces:
		if str(p["setId"]) == set_id:
			out.append(p)
	return out

func get_salvage_yield(tier: int) -> int:
	return int(SALVAGE_BY_TIER.get(clampi(tier, 1, 7), 5))

func get_safe_floor(curr_star: int) -> int:
	var floor_star := 0
	for f in SAFE_FLOORS:
		if f <= curr_star:
			floor_star = f
	return floor_star

func get_star_row(target_star: int) -> Dictionary:
	var idx := clampi(target_star - 1, 0, star_table.size() - 1)
	if star_table.is_empty():
		return {}
	return star_table[idx]

func get_resonance_row(min_star_all_6: int) -> Dictionary:
	if min_star_all_6 <= 0 or resonance_table.is_empty():
		return {"allStar": 0, "powerPct": 0, "extra": "Đồng bộ cả 6 ô lên 1★ để kích hoạt cộng hưởng."}
	var idx := clampi(min_star_all_6 - 1, 0, resonance_table.size() - 1)
	return resonance_table[idx]

func get_exp_row(level: int) -> Dictionary:
	if exp_table.is_empty():
		return {"level": 1, "expToNext": 200, "bonusHpPct": 0.0, "bonusAtkPct": 0.0, "bonusDefPct": 0.0}
	return exp_table[clampi(level - 1, 0, exp_table.size() - 1)]

func calc_damage(atk: float, target_def: float, armor_pen_pct: float = 0.0, is_flank: bool = false, is_crit: bool = false) -> float:
	var def_eff := maxf(0.0, target_def * (1.0 - armor_pen_pct / 100.0))
	var base_dmg := maxf(1.0, atk * (atk / (atk + 1.15 * def_eff)))
	if is_flank:
		base_dmg *= 1.20
	if is_crit:
		base_dmg *= 1.65
	return base_dmg

func calc_power(stats: Dictionary) -> int:
	return int(round(
		float(stats.get("hp", 0)) * 0.22 +
		float(stats.get("atk", 0)) * 2.40 +
		float(stats.get("def", stats.get("df", 0))) * 2.80 +
		float(stats.get("spd", 0)) * 1.15 +
		float(stats.get("crit", 0)) * 24.0 +
		float(stats.get("dodge", 0)) * 28.0 +
		float(stats.get("luck", 0)) * 18.0 +
		float(stats.get("lifesteal", 0)) * 35.0 +
		float(stats.get("armor_pen", 0)) * 32.0
	))

func format_num(n: int) -> String:
	var s := str(absi(n))
	var out := ""
	var count := 0
	for i in range(s.length() - 1, -1, -1):
		if count > 0 and count % 3 == 0:
			out = "," + out
		out = s[i] + out
		count += 1
	return ("-" if n < 0 else "") + out

func format_duration(seconds: int) -> String:
	seconds = maxi(0, seconds)
	var d := seconds / 86400
	var h := (seconds % 86400) / 3600
	var m := (seconds % 3600) / 60
	var s := seconds % 60
	if d > 0:
		return "%dn %dg %dp" % [d, h, m]
	if h > 0:
		return "%dg %dp %ds" % [h, m, s]
	if m > 0:
		return "%dp %ds" % [m, s]
	return "%ds" % s
