extends Node
## Persistent local save state (user://save.json).
## Uses UTC UNIX timestamps for chest timers & boss respawns.
## Ready to be mirrored 1:1 to Firebase/Supabase cloud documents in Phase 4.

const SAVE_PATH := "user://save_v1.json"

signal data_changed

var state: Dictionary = {}

func _ready() -> void:
	load_game()
	if FirebaseClient:
		FirebaseClient.cloud_save_loaded.connect(_on_cloud_save_loaded)
		FirebaseClient.auth_ready.connect(func(_uid: String): FirebaseClient.download_save())

func _on_cloud_save_loaded(cloud_dict: Dictionary) -> void:
	# Keep newer/higher progress save
	var cloud_score := int(cloud_dict.get("best_score", 0))
	var cloud_lv := int(cloud_dict.get("level", 1))
	if cloud_lv > int(state.get("level", 1)) or cloud_score > int(state.get("best_score", 0)):
		state = _merge_defaults(_default_state(), cloud_dict)
		var f := FileAccess.open(SAVE_PATH, FileAccess.WRITE)
		if f:
			f.store_string(JSON.stringify(state, "\t"))
			f.close()
		data_changed.emit()

func _default_state() -> Dictionary:
	var now := int(Time.get_unix_time_from_system())
	return {
		"version": 1,
		"player_name": "Thợ Săn Mới",
		"level": 1,
		"exp": 0,
		"gold": 12000,
		"gems": 180,
		"best_score": 0,
		"starfish_total": 0,
		"starfish_collected_ids": [],
		"owned_fish": ["P0-01"],
		"selected_fish": "P0-01",
		"monsters_seen": [],
		"bosses_defeated": [],
		"equipped_title": "Tân Binh Biển Cả",
		"unlocked_titles": ["Tân Binh Biển Cả"],
		"stones": {"1": 15, "2": 0, "3": 0, "4": 0, "5": 0, "6": 0, "7": 0},
		"slot_stars": {"weapon": 0, "armor": 0, "tail": 0, "head": 0, "eye": 0, "relic": 0},
		"equipped_gear": {"weapon": "", "armor": "", "tail": "", "head": "", "eye": "", "relic": ""},
		"inventory_gear": ["S1-1-WE", "S1-2-AR"],
		# 4 chest slots at Home. Starter gives 1x Tier 1 ready/idle chest so player tries loop immediately!
		"chest_slots": [
			{"tier": 1, "status": "opening", "finish_unix": now + 1800},
			{"tier": 1, "status": "idle", "finish_unix": 0},
			{},
			{}
		],
		# Boss respawn finish timestamps (key = boss id like "B-01" or "HB-01")
		"boss_respawn_unix": {},
		"auto_settings": {
			"skip_pack": true,
			"skip_boss": true,
			"prefer_starfish": true,
			"flank_mode": true,
			"max_tier": 1,
			"retreat_hp_pct": 25,
		},
		"settings": {
			"sound_on": true,
			"graphics": "Trung bình",
			"show_joystick": true,
			"battery_saver": false,
		},
		"quest_progress": {
			"kills": 0,
			"starfish": 0,
			"chests_opened": 0,
			"boss_kills": 0,
			"claimed": [],
		},
		"mail_claimed": [],
		"guild_name": "",
		"guild_points": 0,
	}

func load_game() -> void:
	if FileAccess.file_exists(SAVE_PATH):
		var f := FileAccess.open(SAVE_PATH, FileAccess.READ)
		var txt := f.get_as_text()
		f.close()
		var parsed = JSON.parse_string(txt)
		if typeof(parsed) == TYPE_DICTIONARY:
			state = _merge_defaults(_default_state(), parsed)
			data_changed.emit()
			return
	state = _default_state()
	save_game()

func _merge_defaults(defs: Dictionary, loaded: Dictionary) -> Dictionary:
	var out := defs.duplicate(true)
	for k in loaded.keys():
		if typeof(loaded[k]) == TYPE_DICTIONARY and out.has(k) and typeof(out[k]) == TYPE_DICTIONARY:
			out[k] = _merge_defaults(out[k], loaded[k])
		else:
			out[k] = loaded[k]
	return out

func save_game() -> void:
	var f := FileAccess.open(SAVE_PATH, FileAccess.WRITE)
	if f:
		f.store_string(JSON.stringify(state, "\t"))
		f.close()
	if FirebaseClient and FirebaseClient.is_online():
		FirebaseClient.upload_save(state)
	data_changed.emit()

func reset_save() -> void:
	state = _default_state()
	save_game()

func get_now_unix() -> int:
	if FirebaseClient and FirebaseClient.is_online():
		return FirebaseClient.get_server_unix()
	return int(Time.get_unix_time_from_system())

func is_fish_owned(fish_id: String) -> bool:
	return fish_id in state.get("owned_fish", [])

func get_selected_fish_data() -> Dictionary:
	return GameData.get_fish(str(state.get("selected_fish", "P0-01")))

func add_gold(amount: int) -> void:
	state["gold"] = maxi(0, int(state.get("gold", 0)) + amount)

func add_gems(amount: int) -> void:
	state["gems"] = maxi(0, int(state.get("gems", 0)) + amount)

func add_stones(tier: int, amount: int) -> void:
	var key := str(clampi(tier, 1, 7))
	var stones: Dictionary = state["stones"]
	stones[key] = maxi(0, int(stones.get(key, 0)) + amount)

func get_stones(tier: int) -> int:
	return int(state["stones"].get(str(clampi(tier, 1, 7)), 0))

func get_active_opening_slot() -> int:
	var slots: Array = state.get("chest_slots", [])
	for i in range(slots.size()):
		var sl: Dictionary = slots[i]
		if not sl.is_empty() and str(sl.get("status", "")) == "opening":
			return i
	return -1

func mark_monster_seen(monster_id: String) -> void:
	var seen: Array = state["monsters_seen"]
	if not (monster_id in seen):
		seen.append(monster_id)

func mark_boss_defeated(boss_id: String, respawn_minutes: int) -> void:
	var defeated: Array = state["bosses_defeated"]
	if not (boss_id in defeated):
		defeated.append(boss_id)
	state["boss_respawn_unix"][boss_id] = get_now_unix() + respawn_minutes * 60
	var qp: Dictionary = state["quest_progress"]
	qp["boss_kills"] = int(qp.get("boss_kills", 0)) + 1

func is_boss_alive(boss_id: String) -> bool:
	var until := int(state["boss_respawn_unix"].get(boss_id, 0))
	return get_now_unix() >= until

func get_boss_remaining_sec(boss_id: String) -> int:
	var until := int(state["boss_respawn_unix"].get(boss_id, 0))
	return maxi(0, until - get_now_unix())
