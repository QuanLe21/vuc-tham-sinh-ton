extends Node
## Server-ready authoritative economy & combat stat resolver.
## Implements all locked v1.0 design rules:
## - 1/4 active chest slot opening + instant gem skip
## - Stone merge (10 -> 1), deterministic craft (50 -> 1 chosen piece), salvage (5-10 stones/piece)
## - 15-star slot-bound enhancement with safe floors at 3, 6, 9, 12 + 6-slot resonance
## - Safe HOME return = 100% score + store chests | DEATH = 60% score + keep gold/EXP/starfish + drop carried chests

func get_player_effective_stats() -> Dictionary:
	var fish := SaveManager.get_selected_fish_data()
	var lv := int(SaveManager.state.get("level", 1))
	var exp_row := GameData.get_exp_row(lv)
	var hp := float(fish.get("hp", 233)) * (1.0 + float(exp_row.get("bonusHpPct", 0.0)) / 100.0)
	var atk := float(fish.get("atk", 29)) * (1.0 + float(exp_row.get("bonusAtkPct", 0.0)) / 100.0)
	var df := float(fish.get("def", 13)) * (1.0 + float(exp_row.get("bonusDefPct", 0.0)) / 100.0)
	var spd := float(fish.get("spd", 170))
	var crit := float(fish.get("crit", 5.0))
	var dodge := float(fish.get("dodge", 3.0))
	var luck := float(fish.get("luck", 5.0))
	var lifesteal := 0.0
	var armor_pen := 0.0

	var set_counts: Dictionary = {}
	var min_star := 15
	var slot_stars: Dictionary = SaveManager.state.get("slot_stars", {})
	var equipped: Dictionary = SaveManager.state.get("equipped_gear", {})

	for slot_key in GameData.SLOT_KEYS:
		var st := int(slot_stars.get(slot_key, 0))
		min_star = mini(min_star, st)
		var mult := 1.0 if st <= 0 else (1.0 + float(GameData.get_star_row(st).get("slotStatBonusPct", 0)) / 100.0)
		var pid := str(equipped.get(slot_key, ""))
		if pid.is_empty():
			continue
		var piece := GameData.get_piece(pid)
		if piece.is_empty():
			continue
		var ps: Dictionary = piece.get("stats", {})
		hp += float(ps.get("hp", 0)) * mult
		atk += float(ps.get("atk", 0)) * mult
		df += float(ps.get("df", 0)) * mult
		spd += float(ps.get("spd", 0)) * mult
		crit += float(ps.get("crit", 0)) * mult
		dodge += float(ps.get("dodge", 0)) * mult
		luck += float(ps.get("luck", 0)) * mult
		lifesteal += float(ps.get("lifesteal", 0)) * mult
		armor_pen += float(ps.get("armor_pen", 0)) * mult
		var sid := str(piece.get("setId", ""))
		set_counts[sid] = int(set_counts.get(sid, 0)) + 1

	# 6-slot same-star resonance multiplier
	var res_row := GameData.get_resonance_row(min_star)
	var res_mult := 1.0 + float(res_row.get("powerPct", 0)) / 100.0
	hp *= res_mult
	atk *= res_mult
	df *= res_mult

	var out := {
		"hp": int(round(hp)),
		"atk": int(round(atk)),
		"def": int(round(df)),
		"spd": int(round(minf(460.0, spd))),
		"crit": snappedf(minf(85.0, crit), 0.1),
		"dodge": snappedf(minf(65.0, dodge), 0.1),
		"luck": snappedf(luck, 0.1),
		"lifesteal": snappedf(minf(45.0, lifesteal), 0.1),
		"armor_pen": snappedf(minf(70.0, armor_pen), 0.1),
		"min_star_all_6": min_star,
		"resonance_pct": int(res_row.get("powerPct", 0)),
		"set_counts": set_counts,
	}
	out["power"] = GameData.calc_power(out)
	return out

func grant_exp(amount: int) -> int:
	if amount <= 0:
		return 0
	var levels_gained := 0
	var lv := int(SaveManager.state.get("level", 1))
	var xp := int(SaveManager.state.get("exp", 0)) + amount
	while lv < 100:
		var req := int(GameData.get_exp_row(lv).get("expToNext", 0))
		if req <= 0 or xp < req:
			break
		xp -= req
		lv += 1
		levels_gained += 1
		# Small milestone gem reward
		if lv % 10 == 0:
			SaveManager.add_gems(50 + lv * 2)
		SaveManager.add_gold(250 * lv)
	SaveManager.state["level"] = lv
	SaveManager.state["exp"] = xp if lv < 100 else 0
	if levels_gained > 0 and AudioManager:
		AudioManager.play_sfx("levelup")
	return levels_gained

# ---------------- CHEST SLOTS (4 slots, 1 opening at a time) ----------------
func add_chest_to_home(tier: int) -> bool:
	var slots: Array = SaveManager.state["chest_slots"]
	for i in range(GameData.MAX_CHEST_SLOTS):
		var sl: Dictionary = slots[i]
		if sl.is_empty():
			slots[i] = {"tier": clampi(tier, 1, 7), "status": "idle", "finish_unix": 0}
			return true
	return false

func start_opening_chest(slot_idx: int) -> Dictionary:
	if slot_idx < 0 or slot_idx >= GameData.MAX_CHEST_SLOTS:
		return {"ok": false, "msg": "Ô rương không hợp lệ."}
	var slots: Array = SaveManager.state["chest_slots"]
	var sl: Dictionary = slots[slot_idx]
	if sl.is_empty():
		return {"ok": false, "msg": "Ô rương trống."}
	if str(sl.get("status", "")) == "opening":
		return {"ok": false, "msg": "Rương đang mở."}
	# Enforce locked rule: 1 / 4 slot opening at a time!
	if SaveManager.get_active_opening_slot() != -1:
		return {"ok": false, "msg": "Mặc định chỉ mở 1 rương cùng lúc. Hãy nhận xong hoặc tăng tốc bằng Kim cương!"}
	var cdef := GameData.get_chest_def(int(sl["tier"]))
	var mins := int(cdef.get("openMinutes", 30))
	sl["status"] = "opening"
	sl["finish_unix"] = SaveManager.get_now_unix() + mins * 60
	SaveManager.save_game()
	return {"ok": true, "msg": "Đã bắt đầu mở Rương Bậc %d (%s)." % [int(sl["tier"]), str(cdef.get("openLabel", ""))]}

func get_chest_skip_gem_cost(slot_idx: int) -> int:
	var slots: Array = SaveManager.state["chest_slots"]
	if slot_idx < 0 or slot_idx >= slots.size():
		return 0
	var sl: Dictionary = slots[slot_idx]
	if sl.is_empty() or str(sl.get("status", "")) != "opening":
		return 0
	var rem_sec := maxi(0, int(sl.get("finish_unix", 0)) - SaveManager.get_now_unix())
	if rem_sec <= 0:
		return 0
	var rem_min := int(ceil(float(rem_sec) / 60.0))
	var cdef := GameData.get_chest_def(int(sl["tier"]))
	var max_gem := int(cdef.get("gemSkipMax", 15))
	return clampi(int(ceil(float(rem_min) / 2.0)), 1, max_gem)

func skip_chest_with_gems(slot_idx: int) -> Dictionary:
	var cost := get_chest_skip_gem_cost(slot_idx)
	if cost <= 0:
		return {"ok": false, "msg": "Rương đã sẵn sàng nhận!"}
	if int(SaveManager.state.get("gems", 0)) < cost:
		return {"ok": false, "msg": "Không đủ Kim cương (cần %d KC)." % cost}
	SaveManager.add_gems(-cost)
	SaveManager.state["chest_slots"][slot_idx]["finish_unix"] = SaveManager.get_now_unix() - 1
	SaveManager.save_game()
	return claim_chest(slot_idx)

func claim_chest(slot_idx: int) -> Dictionary:
	var slots: Array = SaveManager.state["chest_slots"]
	if slot_idx < 0 or slot_idx >= slots.size():
		return {"ok": false, "msg": "Ô rương không hợp lệ."}
	var sl: Dictionary = slots[slot_idx]
	if sl.is_empty():
		return {"ok": false, "msg": "Ô trống."}
	if str(sl.get("status", "")) != "opening":
		return {"ok": false, "msg": "Rương chưa bắt đầu mở."}
	if SaveManager.get_now_unix() < int(sl.get("finish_unix", 0)):
		return {"ok": false, "msg": "Rương chưa hết thời gian mở."}

	var tier := int(sl["tier"])
	var cdef := GameData.get_chest_def(tier)
	var gold_gain := int(round(float(cdef.get("goldAvg", 900)) * randf_range(0.85, 1.20)))
	var gem_gain := int(cdef.get("gemsBonus", 4))
	var stone_min := 6 + (tier - 1) * 4
	var stone_max := stone_min + 6 + tier
	var stone_gain := randi_range(stone_min, stone_max)

	SaveManager.add_gold(gold_gain)
	SaveManager.add_gems(gem_gain)
	SaveManager.add_stones(tier, stone_gain)

	var gear_count := 1 if tier <= 2 else (2 if tier <= 5 else 3)
	var gear_names: Array[String] = []
	for i in range(gear_count):
		var drop_tier := tier
		if tier < 7 and randf() < (0.20 + tier * 0.02):
			drop_tier = tier + 1
		var sets := GameData.get_sets_for_tier(drop_tier)
		var chosen_set: Dictionary = sets[randi() % sets.size()]
		var pieces := GameData.get_pieces_for_set(str(chosen_set["id"]))
		var chosen_piece: Dictionary = pieces[randi() % pieces.size()]
		SaveManager.state["inventory_gear"].append(str(chosen_piece["id"]))
		gear_names.append("%s (B%d)" % [str(chosen_piece["name"]), drop_tier])

	slots[slot_idx] = {}
	var qp: Dictionary = SaveManager.state["quest_progress"]
	qp["chests_opened"] = int(qp.get("chests_opened", 0)) + 1
	SaveManager.save_game()
	if AudioManager:
		AudioManager.play_sfx("chest")
	return {
		"ok": true,
		"msg": "🎁 Rương B%d: +%s Vàng, +%d KC, +%d Đá B%d\nTrang bị: %s" % [
			tier, GameData.format_num(gold_gain), gem_gain, stone_gain, tier, ", ".join(gear_names)
		],
	}

# ---------------- FORGE: STONES & 15-STAR ENHANCEMENT ----------------
func merge_stones(from_tier: int, count_high: int = 1) -> Dictionary:
	if from_tier < 1 or from_tier >= 7:
		return {"ok": false, "msg": "Không thể ghép bậc đá này."}
	var need := GameData.MERGE_STONE_RATIO * maxi(1, count_high)
	if SaveManager.get_stones(from_tier) < need:
		return {"ok": false, "msg": "Cần %d Đá B%d (đang có %d)." % [need, from_tier, SaveManager.get_stones(from_tier)]}
	SaveManager.add_stones(from_tier, -need)
	SaveManager.add_stones(from_tier + 1, count_high)
	SaveManager.save_game()
	return {"ok": true, "msg": "Ghép thành công: %d Đá B%d → %d Đá B%d!" % [need, from_tier, count_high, from_tier + 1]}

func craft_piece_deterministic(piece_id: String) -> Dictionary:
	var piece := GameData.get_piece(piece_id)
	if piece.is_empty():
		return {"ok": false, "msg": "Không tìm thấy món trang bị."}
	var tier := int(piece["tier"])
	var cost := GameData.CRAFT_STONE_COST
	if SaveManager.get_stones(tier) < cost:
		return {"ok": false, "msg": "Cần %d Đá B%d để đúc (đang có %d)." % [cost, tier, SaveManager.get_stones(tier)]}
	SaveManager.add_stones(tier, -cost)
	SaveManager.state["inventory_gear"].append(piece_id)
	SaveManager.save_game()
	return {"ok": true, "msg": "🔨 Đúc thành công: %s (B%d)!" % [str(piece["name"]), tier]}

func salvage_gear_index(inv_index: int) -> Dictionary:
	var inv: Array = SaveManager.state["inventory_gear"]
	if inv_index < 0 or inv_index >= inv.size():
		return {"ok": false, "msg": "Món không tồn tại."}
	var pid := str(inv[inv_index])
	var piece := GameData.get_piece(pid)
	if piece.is_empty():
		return {"ok": false, "msg": "Dữ liệu món lỗi."}
	var tier := int(piece["tier"])
	var gain := GameData.get_salvage_yield(tier)
	inv.remove_at(inv_index)
	SaveManager.add_stones(tier, gain)
	SaveManager.save_game()
	return {"ok": true, "msg": "Tách %s → +%d Đá B%d!" % [str(piece["name"]), gain, tier]}

func equip_gear_index(inv_index: int) -> Dictionary:
	var inv: Array = SaveManager.state["inventory_gear"]
	if inv_index < 0 or inv_index >= inv.size():
		return {"ok": false, "msg": "Món không tồn tại."}
	var pid := str(inv[inv_index])
	var piece := GameData.get_piece(pid)
	if piece.is_empty():
		return {"ok": false, "msg": "Lỗi trang bị."}
	var slot_key := str(piece["slot"])
	var old_pid := str(SaveManager.state["equipped_gear"].get(slot_key, ""))
	SaveManager.state["equipped_gear"][slot_key] = pid
	inv.remove_at(inv_index)
	if not old_pid.is_empty():
		inv.append(old_pid)
	SaveManager.save_game()
	var st := int(SaveManager.state["slot_stars"].get(slot_key, 0))
	return {"ok": true, "msg": "Đã mặc %s vào ô %s (giữ nguyên %d★)!" % [str(piece["name"]), str(GameData.SLOT_LABELS[slot_key]), st]}

func enhance_slot(slot_key: String) -> Dictionary:
	var stars: Dictionary = SaveManager.state["slot_stars"]
	var curr := int(stars.get(slot_key, 0))
	if curr >= 15:
		return {"ok": false, "msg": "Ô này đã đạt tối đa 15★!"}
	var row := GameData.get_star_row(curr + 1)
	var cost := int(row.get("goldPerTry", 1000))
	var rate_pct := int(row.get("successRatePct", 100))
	if int(SaveManager.state.get("gold", 0)) < cost:
		return {"ok": false, "msg": "Không đủ Vàng (cần %s Vàng)." % GameData.format_num(cost)}
	SaveManager.add_gold(-cost)
	var roll := randf() * 100.0
	if roll < float(rate_pct):
		stars[slot_key] = curr + 1
		var is_safe := (curr + 1) in GameData.SAFE_FLOORS
		SaveManager.save_game()
		if AudioManager:
			AudioManager.play_sfx("upgrade_ok")
		return {"ok": true, "success": true, "msg": "✨ THÀNH CÔNG! Ô %s lên %d★%s" % [GameData.SLOT_LABELS[slot_key], curr + 1, " (MỐC AN TOÀN 🔒)" if is_safe else ""]}
	else:
		var floor_star := GameData.get_safe_floor(curr)
		var next_star := maxi(floor_star, curr - 1)
		stars[slot_key] = next_star
		SaveManager.save_game()
		if AudioManager:
			AudioManager.play_sfx("upgrade_fail")
		if next_star == curr:
			return {"ok": true, "success": false, "msg": "🛡️ THẤT BẠI nhưng mốc an toàn giữ nguyên %d★!" % curr}
		return {"ok": true, "success": false, "msg": "❌ THẤT BẠI — ô %s rớt từ %d★ về %d★." % [GameData.SLOT_LABELS[slot_key], curr, next_star]}

# ---------------- RUN COMPLETION (SAFE HOME VS DEATH 60%) ----------------
func finalize_run(run_score: int, run_gold: int, run_exp: int, run_starfish: int, carried_chests: Array, survived: bool) -> Dictionary:
	var kept_score := run_score if survived else int(round(float(run_score) * GameData.DEATH_SCORE_KEEP_RATIO))
	SaveManager.add_gold(run_gold)
	var lv_up := grant_exp(run_exp)
	SaveManager.state["starfish_total"] = int(SaveManager.state.get("starfish_total", 0)) + run_starfish
	var is_record := false
	if kept_score > int(SaveManager.state.get("best_score", 0)):
		SaveManager.state["best_score"] = kept_score
		is_record = true
		AsyncSocialService.submit_score(kept_score)

	var stored_chests := 0
	var lost_chests := 0
	if survived:
		for ch_tier in carried_chests:
			if add_chest_to_home(int(ch_tier)):
				stored_chests += 1
			else:
				lost_chests += 1
	else:
		lost_chests = carried_chests.size()

	# Also award bonus chest by score threshold on safe return if room exists
	var score_chest_tier := 0
	if survived:
		for c in GameData.chests:
			if kept_score >= int(c.get("scoreThreshold", 999999999)):
				score_chest_tier = int(c["tier"])
		if score_chest_tier > 0 and add_chest_to_home(score_chest_tier):
			stored_chests += 1

	SaveManager.save_game()
	return {
		"survived": survived,
		"raw_score": run_score,
		"kept_score": kept_score,
		"gold": run_gold,
		"exp": run_exp,
		"levels_gained": lv_up,
		"starfish": run_starfish,
		"stored_chests": stored_chests,
		"lost_chests": lost_chests,
		"is_record": is_record,
	}

# ---------------- BUY / UNLOCK FISH ----------------
func unlock_fish(fish_id: String) -> Dictionary:
	if SaveManager.is_fish_owned(fish_id):
		SaveManager.state["selected_fish"] = fish_id
		SaveManager.save_game()
		return {"ok": true, "msg": "Đã chọn cá ra bơi!"}
	var fish := GameData.get_fish(fish_id)
	if fish.is_empty():
		return {"ok": false, "msg": "Không tìm thấy cá."}
	var unlock_txt := str(fish.get("unlock", ""))
	if "Kim Cương" in unlock_txt:
		var gem_cost := int(unlock_txt.replace(",", "").split(" ")[0])
		if int(SaveManager.state.get("gems", 0)) < gem_cost:
			return {"ok": false, "msg": "Cần %d Kim cương." % gem_cost}
		SaveManager.add_gems(-gem_cost)
	else:
		var gold_cost := int(unlock_txt.replace(",", "").split(" ")[0])
		if int(SaveManager.state.get("gold", 0)) < gold_cost:
			return {"ok": false, "msg": "Cần %s Vàng." % GameData.format_num(gold_cost)}
		SaveManager.add_gold(-gold_cost)
	SaveManager.state["owned_fish"].append(fish_id)
	SaveManager.state["selected_fish"] = fish_id
	SaveManager.save_game()
	return {"ok": true, "msg": "🎉 Đã mở khóa & chọn %s!" % str(fish["name"])}
