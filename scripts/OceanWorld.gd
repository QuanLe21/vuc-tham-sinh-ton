extends Node2D
## Giant 12,000 × 4,000m seamless 7-zone Ocean Survival Combat Scene.
## Features:
## - Directional 360° Bite Hitbox (Head-on <=55° = BOTH take dmg; Tail/Body >55° = ONLY enemy takes dmg + 20% flank)
## - Pack School Aggro AI (bite 1 fish in a pack -> whole school attacks!)
## - Random Auto-Aggro monsters
## - 7 Chest Guardian Bosses (5p, 15p, 30p, 1h, 2h, 4h, 8h UTC respawn timers)
## - 5 Hidden Dungeons & Hidden Bosses
## - 120 Collectible Starfish
## - Async Top 3 Leaderboard (NO other players swimming in the ocean)
## - Customizable Auto-Battle AI (skip pack, skip boss, flank, starfish, HP retreat threshold)
## - Safe HOME return = 100% score + store chests | DEATH = 60% score + keep gold/EXP/starfish + drop carried chests

const HEAD_CONE_RAD := deg_to_rad(55.0)
const PLAYER_RADIUS := 30.0
const SPAWN_RADIUS := 980.0
const DESPAWN_RADIUS := 1450.0
const TARGET_ACTIVE_MONSTERS := 34

var _t := 0.0
var _cam := Camera2D.new()
var _hud_layer := CanvasLayer.new()

# Player state
var _p_pos := Vector2(6000.0, 220.0)
var _p_vel := Vector2.ZERO
var _p_angle := 0.0
var _p_hp := 233.0
var _p_max_hp := 233.0
var _p_stamina := 100.0
var _p_stats: Dictionary = {}
var _p_fish: Dictionary = {}
var _p_bite_cd := 0.0
var _p_hurt_cd := 0.0
var _p_shake := 0.0
var _p_bite_snap := 0.0
var _dashing := false
var _dash_sfx_cd := 0.0
var _bg_tex: Texture2D
var _vfx_rings: Array = []
var _trail_bubbles: Array = []
var _kelp_list: Array = []

# Run progress
var _run_score := 0
var _run_gold := 0
var _run_exp := 0
var _run_starfish := 0
var _carried_chests: Array[int] = []
var _run_finished := false
var _auto_on := false

# World entities
var _monsters: Array = []       # Active dynamic monster instances
var _boss_nodes: Array = []     # 7 Chest Guardian Bosses + 5 Hidden Bosses
var _starfish_list: Array = []  # 120 Starfish across 12,000 × 4,000m
var _float_texts: Array = []    # Floating damage / reward popups
var _pack_counter := 1
var _spawn_timer := 0.0
var _aggro_tick := 0.0

# Mobile joystick / touch input
var _joy_active := false
var _joy_origin := Vector2.ZERO
var _joy_vec := Vector2.ZERO
var _joy_touch_idx := -1

# HUD widgets
var _hp_bar: ProgressBar
var _st_bar: ProgressBar
var _score_lbl: Label
var _depth_lbl: Label
var _bag_lbl: Label
var _auto_btn: Button
var _auto_panel: PanelContainer
var _summary_panel: PanelContainer
var _summary_lbl: Label
var _lb_lbl: Label
var _zone_banner_lbl: Label
var _hud_drawer: Control

func _ready() -> void:
	if ResourceLoader.exists("res://assets/backgrounds/bg_ocean.jpg"):
		_bg_tex = load("res://assets/backgrounds/bg_ocean.jpg")
	if AudioManager:
		AudioManager.play_bgm("ocean")
	var rng := RandomNumberGenerator.new()
	rng.seed = 777
	for ki in range(85):
		_kelp_list.append([Vector2(rng.randf_range(120, GameData.MAP_WIDTH - 120), rng.randf_range(420, 1450)), rng.randf_range(90, 210)])
	_p_fish = SaveManager.get_selected_fish_data()
	_p_stats = EconomyService.get_player_effective_stats()
	_p_max_hp = float(_p_stats["hp"])
	_p_hp = _p_max_hp

	add_child(_cam)
	_cam.enabled = true
	_cam.position = _p_pos
	_cam.position_smoothing_enabled = true
	_cam.position_smoothing_speed = 6.0

	_init_starfish()
	_init_bosses()
	for i in range(18):
		_spawn_monster_near_player()

	_build_hud()

func _init_starfish() -> void:
	var rng := RandomNumberGenerator.new()
	rng.seed = 20261225
	for i in range(120):
		var sx := rng.randf_range(260.0, GameData.MAP_WIDTH - 260.0)
		var sy := rng.randf_range(160.0, GameData.MAP_HEIGHT - 160.0)
		_starfish_list.append({"pos": Vector2(sx, sy), "collected": false, "rare": (i % 6 == 0)})

func _init_bosses() -> void:
	# 7 Chest Guardian Bosses
	for b in GameData.chest_bosses:
		var bid := str(b["id"])
		var mx := float(b.get("mapX", 50)) / 100.0 * GameData.MAP_WIDTH
		var my := float(b.get("mapY", 50)) / 100.0 * GameData.MAP_HEIGHT
		var alive := SaveManager.is_boss_alive(bid)
		_boss_nodes.append({
			"id": bid, "hidden": false, "tier": int(b["tier"]), "name": str(b["name"]),
			"pos": Vector2(mx, my), "home": Vector2(mx, my), "angle": 0.0,
			"hp": float(b["hp"]), "max_hp": float(b["hp"]),
			"atk": float(b["atk"]), "def": float(b["def"]),
			"score": int(b["score"]), "gold": int(b["gold"]), "exp": int(b["exp"]),
			"respawn_min": int(b["respawnMin"]),
			"alive": alive, "chest_ready": false, "chest_pos": Vector2(mx + 120.0, my),
			"bite_cd": 0.0, "aggro": false,
		})
	# 5 Hidden Dungeon Bosses
	for hb in GameData.hidden_bosses:
		var hid := str(hb["id"])
		var t := int(hb["tierEq"])
		var sc := pow(2.05, t)
		var hx := float(hb.get("mapX", 20)) / 100.0 * GameData.MAP_WIDTH
		var hy := float(hb.get("mapY", 40)) / 100.0 * GameData.MAP_HEIGHT
		_boss_nodes.append({
			"id": hid, "hidden": true, "tier": t, "name": "[ẨN] " + str(hb["name"]),
			"pos": Vector2(hx, hy), "home": Vector2(hx, hy), "angle": 0.0,
			"hp": 2600.0 * sc, "max_hp": 2600.0 * sc,
			"atk": 38.0 * sc, "def": 18.0 * sc,
			"score": int(1400 * pow(2.5, t)), "gold": int(1200 * pow(2.1, t)), "exp": int(1000 * pow(1.75, t)),
			"respawn_min": 60 * maxi(1, t),
			"alive": SaveManager.is_boss_alive(hid), "chest_ready": false, "chest_pos": Vector2(hx + 95.0, hy),
			"bite_cd": 0.0, "aggro": false,
		})

func _get_zone_tier_for_depth(y: float) -> int:
	var frac := clampf(y / GameData.MAP_HEIGHT, 0.0, 0.999)
	return clampi(int(floor(frac * 8.0)), 0, 7)

func _spawn_monster_near_player() -> void:
	var ang := randf() * TAU
	var dist := randf_range(420.0, SPAWN_RADIUS)
	var pos := _p_pos + Vector2(cos(ang), sin(ang)) * dist
	pos.x = clampf(pos.x, 120.0, GameData.MAP_WIDTH - 120.0)
	pos.y = clampf(pos.y, 90.0, GameData.MAP_HEIGHT - 120.0)
	var tier := _get_zone_tier_for_depth(pos.y)
	var pool := GameData.get_monsters_for_tier(tier)
	if pool.is_empty():
		return
	var def_m: Dictionary = pool[randi() % pool.size()]
	var is_pack := "Bầy đàn" in str(def_m.get("behavior", ""))
	var count := randi_range(3, 5) if is_pack else 1
	var pid := _pack_counter
	_pack_counter += 1
	for i in range(count):
		var offset := Vector2(randf_range(-55, 55), randf_range(-35, 35)) if is_pack else Vector2.ZERO
		_monsters.append({
			"id": str(def_m["id"]), "name": str(def_m["name"]), "tier": tier,
			"is_pack": is_pack, "pack_id": pid if is_pack else -1,
			"auto_aggro": bool(def_m.get("autoAggro", false)),
			"pos": (pos + offset).clamp(Vector2(80, 70), Vector2(GameData.MAP_WIDTH - 80, GameData.MAP_HEIGHT - 80)),
			"vel": Vector2.RIGHT.rotated(randf() * TAU) * float(def_m.get("spd", 120)) * 0.45,
			"angle": 0.0, "hp": float(def_m["hp"]), "max_hp": float(def_m["hp"]),
			"atk": float(def_m["atk"]), "def": float(def_m["def"]),
			"spd": float(def_m.get("spd", 120)),
			"score": int(def_m["score"]), "gold": int(def_m["gold"]), "exp": int(def_m["exp"]),
			"aggro": false, "wander_t": randf_range(1.0, 3.0), "bite_cd": 0.0,
		})

func _build_hud() -> void:
	add_child(_hud_layer)
	_hud_drawer = Control.new()
	_hud_drawer.set_anchors_preset(Control.PRESET_FULL_RECT)
	_hud_drawer.mouse_filter = Control.MOUSE_FILTER_IGNORE
	_hud_drawer.draw.connect(_draw_hud_overlay)
	_hud_layer.add_child(_hud_drawer)

	# Top-left vitals
	var tl := PanelContainer.new()
	tl.position = Vector2(14, 14)
	tl.custom_minimum_size = Vector2(280, 0)
	tl.add_theme_stylebox_override("panel", NauticalUI.panel_bronze(10.0))
	_hud_layer.add_child(tl)
	var tlv := VBoxContainer.new()
	tlv.add_theme_constant_override("separation", 4)
	tl.add_child(tlv)
	_hp_bar = ProgressBar.new()
	_hp_bar.min_value = 0; _hp_bar.max_value = _p_max_hp; _hp_bar.value = _p_hp
	_hp_bar.custom_minimum_size = Vector2(0, 22)
	_hp_bar.add_theme_stylebox_override("background", ProceduralArt.make_bar_bg(10))
	_hp_bar.add_theme_stylebox_override("fill", ProceduralArt.make_bar_fill(Color("#22c55e"), 10))
	tlv.add_child(_hp_bar)
	_st_bar = ProgressBar.new()
	_st_bar.min_value = 0; _st_bar.max_value = 100; _st_bar.value = 100
	_st_bar.custom_minimum_size = Vector2(0, 14)
	_st_bar.add_theme_stylebox_override("background", ProceduralArt.make_bar_bg(7))
	_st_bar.add_theme_stylebox_override("fill", ProceduralArt.make_bar_fill(Color("#22d3ee"), 7))
	tlv.add_child(_st_bar)
	_score_lbl = Label.new()
	ProceduralArt.style_arcade_label(_score_lbl, 16, Color("#fde047"), 4, true)
	tlv.add_child(_score_lbl)
	_depth_lbl = Label.new()
	ProceduralArt.style_arcade_label(_depth_lbl, 14, Color("#e0f2fe"), 3, false)
	tlv.add_child(_depth_lbl)
	_bag_lbl = Label.new()
	ProceduralArt.style_arcade_label(_bag_lbl, 12, Color("#86efac"), 3, false)
	tlv.add_child(_bag_lbl)

	# Top-right Async Leaderboard + HOME safe anchor button
	var tr := VBoxContainer.new()
	tr.set_anchors_preset(Control.PRESET_TOP_RIGHT)
	tr.offset_left = -280; tr.offset_right = -14; tr.offset_top = 14
	tr.add_theme_constant_override("separation", 6)
	_hud_layer.add_child(tr)

	var lb_panel := PanelContainer.new()
	lb_panel.add_theme_stylebox_override("panel", NauticalUI.panel_bronze(10.0))
	tr.add_child(lb_panel)
	_lb_lbl = Label.new()
	_lb_lbl.add_theme_font_size_override("font_size", 12)
	lb_panel.add_child(_lb_lbl)
	_refresh_lb_widget()

	var home_btn := Button.new()
	home_btn.text = "VỀ NHÀ (100% điểm)"
	home_btn.icon = ProceduralArt.get_ui_icon("btn_home_anchor")
	home_btn.expand_icon = true
	home_btn.custom_minimum_size = Vector2(0, 42)
	NauticalUI.style_green_btn(home_btn, 13)
	home_btn.pressed.connect(func(): _end_run(true))
	tr.add_child(home_btn)

	# Zone / status banner top-center
	_zone_banner_lbl = Label.new()
	_zone_banner_lbl.set_anchors_preset(Control.PRESET_TOP_WIDE)
	_zone_banner_lbl.offset_top = 14
	_zone_banner_lbl.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	_zone_banner_lbl.add_theme_font_size_override("font_size", 16)
	_zone_banner_lbl.add_theme_color_override("font_color", Color("#e0f2fe"))
	_hud_layer.add_child(_zone_banner_lbl)

	# Bottom-right controls: AUTO + Gear Settings + DASH
	var br := HBoxContainer.new()
	br.set_anchors_preset(Control.PRESET_BOTTOM_RIGHT)
	br.offset_left = -280; br.offset_right = -18; br.offset_top = -90; br.offset_bottom = -18
	br.add_theme_constant_override("separation", 10)
	_hud_layer.add_child(br)

	var gear_btn := Button.new()
	gear_btn.text = "TÙY CHỈNH"
	gear_btn.custom_minimum_size = Vector2(54, 58)
	gear_btn.add_theme_font_size_override("font_size", 22)
	gear_btn.pressed.connect(func(): _auto_panel.visible = not _auto_panel.visible)
	br.add_child(gear_btn)

	_auto_btn = Button.new()
	_auto_btn.text = "AUTO"
	_auto_btn.icon = ProceduralArt.get_ui_icon("btn_auto")
	_auto_btn.expand_icon = true
	_auto_btn.custom_minimum_size = Vector2(96, 60)
	_auto_btn.add_theme_font_override("font", ProceduralArt.get_font_extrabold())
	_auto_btn.pressed.connect(func():
		_auto_on = not _auto_on
		_update_auto_btn()
	)
	br.add_child(_auto_btn)
	_update_auto_btn()

	var dash_btn := Button.new()
	dash_btn.text = "LAO!"
	dash_btn.icon = ProceduralArt.get_ui_icon("btn_dash")
	dash_btn.expand_icon = true
	dash_btn.custom_minimum_size = Vector2(106, 60)
	NauticalUI.style_cyan_btn(dash_btn, 16)
	dash_btn.button_down.connect(func(): _dashing = true)
	dash_btn.button_up.connect(func(): _dashing = false)
	br.add_child(dash_btn)

	_build_auto_settings_panel()
	_build_summary_panel()

func _build_auto_settings_panel() -> void:
	_auto_panel = PanelContainer.new()
	_auto_panel.visible = false
	_auto_panel.set_anchors_preset(Control.PRESET_CENTER)
	_auto_panel.offset_left = -210; _auto_panel.offset_right = 210; _auto_panel.offset_top = -170; _auto_panel.offset_bottom = 170
	_auto_panel.add_theme_stylebox_override("panel", NauticalUI.panel_bronze(14.0))
	_hud_layer.add_child(_auto_panel)
	var v := VBoxContainer.new()
	v.add_theme_constant_override("separation", 8)
	_auto_panel.add_child(v)
	var hdr := Label.new()
	hdr.text = "Cài Đặt Chế Độ Tự Đánh (Auto-Battle)"
	hdr.add_theme_color_override("font_color", Color("#fde047"))
	v.add_child(hdr)

	var aset: Dictionary = SaveManager.state["auto_settings"]
	for pair in [
		["skip_pack", "Không tự đánh cá đi theo bầy đàn"],
		["skip_boss", "Không tự lao vào Boss & Boss Ẩn"],
		["prefer_starfish", "Ưu tiên nhặt Sao Biển & Rương mở sẵn"],
		["flank_mode", "Vòng ra sau lưng để cắn đuôi/thân"],
	]:
		var cb := CheckBox.new()
		cb.text = str(pair[1])
		cb.button_pressed = bool(aset.get(pair[0], true))
		var key := str(pair[0])
		cb.toggled.connect(func(on: bool):
			SaveManager.state["auto_settings"][key] = on
			SaveManager.save_game()
		)
		v.add_child(cb)

	var hp_lbl := Label.new()
	hp_lbl.text = "Tự về nhà khi HP dưới: %d%%" % int(aset.get("retreat_hp_pct", 25))
	v.add_child(hp_lbl)
	var sl := HSlider.new()
	sl.min_value = 0; sl.max_value = 60; sl.step = 5; sl.value = int(aset.get("retreat_hp_pct", 25))
	sl.value_changed.connect(func(val: float):
		SaveManager.state["auto_settings"]["retreat_hp_pct"] = int(val)
		hp_lbl.text = "Tự về nhà khi HP dưới: %d%%" % int(val)
		SaveManager.save_game()
	)
	v.add_child(sl)

	var close_b := Button.new()
	close_b.text = "Đóng"
	close_b.pressed.connect(func(): _auto_panel.visible = false)
	v.add_child(close_b)

func _build_summary_panel() -> void:
	_summary_panel = PanelContainer.new()
	_summary_panel.visible = false
	_summary_panel.set_anchors_preset(Control.PRESET_CENTER)
	_summary_panel.offset_left = -240; _summary_panel.offset_right = 240; _summary_panel.offset_top = -170; _summary_panel.offset_bottom = 170
	_summary_panel.add_theme_stylebox_override("panel", NauticalUI.panel_bronze(16.0))
	_hud_layer.add_child(_summary_panel)
	var v := VBoxContainer.new()
	v.add_theme_constant_override("separation", 12)
	_summary_panel.add_child(v)
	_summary_lbl = Label.new()
	_summary_lbl.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	_summary_lbl.add_theme_font_size_override("font_size", 15)
	v.add_child(_summary_lbl)
	var back_b := Button.new()
	back_b.text = "Quay về Hồ Cá Tại Gia"
	back_b.custom_minimum_size = Vector2(0, 48)
	NauticalUI.style_gold_btn(back_b, 16)
	back_b.pressed.connect(func(): get_tree().change_scene_to_file("res://scenes/HomeAquarium.tscn"))
	v.add_child(back_b)

func _update_auto_btn() -> void:
	_auto_btn.text = "AUTO\nBẬT" if _auto_on else "AUTO\nTẮT"
	if _auto_on:
		NauticalUI.style_green_btn(_auto_btn, 13)
	else:
		NauticalUI.style_tab_btn(_auto_btn, false, 13)

func _refresh_lb_widget() -> void:
	var top := AsyncSocialService.get_top_3()
	var s := "TOP 3 MAP (Async)\n"
	for i in range(top.size()):
		s += "#%d %s: %s\n" % [i + 1, str(top[i]["name"]), GameData.format_num(int(top[i]["score"]))]
	_lb_lbl.text = s.strip_edges()

func _unhandled_input(event: InputEvent) -> void:
	if _run_finished:
		return
	if event.is_action_pressed("toggle_auto"):
		_auto_on = not _auto_on
		_update_auto_btn()
	elif event is InputEventScreenTouch:
		var et := event as InputEventScreenTouch
		var vp_sz := get_viewport_rect().size
		if et.pressed and et.position.x < vp_sz.x * 0.45 and _joy_touch_idx == -1:
			_joy_active = true
			_joy_touch_idx = et.index
			_joy_origin = et.position
			_joy_vec = Vector2.ZERO
		elif not et.pressed and et.index == _joy_touch_idx:
			_joy_active = false
			_joy_touch_idx = -1
			_joy_vec = Vector2.ZERO
	elif event is InputEventScreenDrag and _joy_active and (event as InputEventScreenDrag).index == _joy_touch_idx:
		var d := (event as InputEventScreenDrag).position - _joy_origin
		_joy_vec = d / 65.0
		if _joy_vec.length() > 1.0:
			_joy_vec = _joy_vec.normalized()

func _process(delta: float) -> void:
	if _run_finished:
		return
	_t += delta
	_p_bite_cd = maxf(0.0, _p_bite_cd - delta)
	_p_hurt_cd = maxf(0.0, _p_hurt_cd - delta)
	_p_shake = maxf(0.0, _p_shake - delta * 3.0)
	_p_bite_snap = maxf(0.0, _p_bite_snap - delta * 4.5)
	_dash_sfx_cd = maxf(0.0, _dash_sfx_cd - delta)
	_spawn_timer += delta
	_aggro_tick += delta

	# Movement input (Manual vs Auto-Battle AI)
	var move_dir := Vector2.ZERO
	if _auto_on:
		move_dir = _compute_auto_dir()
	else:
		var kb := Input.get_vector("move_left", "move_right", "move_up", "move_down")
		if kb.length() > 0.05:
			move_dir = kb
		elif _joy_active and _joy_vec.length() > 0.05:
			move_dir = _joy_vec
		elif Input.is_mouse_button_pressed(MOUSE_BUTTON_LEFT):
			var vp_pos := get_viewport().get_mouse_position()
			var vp_sz := get_viewport_rect().size
			if vp_pos.y > 110 and vp_pos.y < vp_sz.y - 100:
				var world_m := get_global_mouse_position()
				var to_m := world_m - _p_pos
				if to_m.length() > 24.0:
					move_dir = to_m.normalized()

	var want_dash := _dashing or Input.is_action_pressed("dash")
	var speed_mult := 1.0
	if want_dash and _p_stamina > 8.0 and move_dir.length() > 0.05:
		speed_mult = 1.85
		_p_stamina = maxf(0.0, _p_stamina - 36.0 * delta)
		if _dash_sfx_cd <= 0.0 and AudioManager:
			AudioManager.play_sfx("dash", 0.06)
			_dash_sfx_cd = 0.45
		if randf() < 0.65:
			_trail_bubbles.append({"pos": _p_pos - Vector2.RIGHT.rotated(_p_angle) * 28.0 + Vector2(randf_range(-8, 8), randf_range(-8, 8)), "r": randf_range(3.0, 7.0), "life": 0.65})
	else:
		_p_stamina = minf(100.0, _p_stamina + 20.0 * delta)

	var base_spd := float(_p_stats["spd"]) * speed_mult
	_p_vel = _p_vel.lerp(move_dir * base_spd, clampf(delta * 8.0, 0.0, 1.0))
	_p_pos += _p_vel * delta
	_p_pos.x = clampf(_p_pos.x, 60.0, GameData.MAP_WIDTH - 60.0)
	_p_pos.y = clampf(_p_pos.y, 45.0, GameData.MAP_HEIGHT - 60.0)
	if _p_vel.length() > 14.0:
		_p_angle = lerp_angle(_p_angle, _p_vel.angle(), clampf(delta * 12.0, 0.0, 1.0))

	_cam.position = _p_pos + (Vector2(randf_range(-7, 7), randf_range(-7, 7)) * _p_shake if _p_shake > 0.01 else Vector2.ZERO)

	# Auto retreat threshold check
	if _auto_on:
		var retreat_pct := int(SaveManager.state["auto_settings"].get("retreat_hp_pct", 25))
		if retreat_pct > 0 and (_p_hp / _p_max_hp * 100.0) < float(retreat_pct):
			_end_run(true)
			return

	# Maintain monster density
	if _spawn_timer > 1.2:
		_spawn_timer = 0.0
		if _monsters.size() < TARGET_ACTIVE_MONSTERS:
			_spawn_monster_near_player()
	if _aggro_tick > 6.0:
		_aggro_tick = 0.0
		for m in _monsters:
			if bool(m["auto_aggro"]) and not bool(m["aggro"]) and m["pos"].distance_to(_p_pos) < 340.0:
				if randf() < 0.25 + float(m["tier"]) * 0.07:
					m["aggro"] = true
					_spawn_float(m["pos"] + Vector2(0, -30), "!", Color("#ef4444"))

	_update_monsters(delta)
	_update_bosses(delta)
	_update_starfish()
	_update_floats(delta)
	_update_vfx(delta)
	_update_hud_labels()
	queue_redraw()
	_hud_drawer.queue_redraw()

func _compute_auto_dir() -> Vector2:
	var aset: Dictionary = SaveManager.state["auto_settings"]
	var skip_pack := bool(aset.get("skip_pack", true))
	var skip_boss := bool(aset.get("skip_boss", true))
	var prefer_star := bool(aset.get("prefer_starfish", true))
	var flank := bool(aset.get("flank_mode", true))
	var max_t := int(SaveManager.get_selected_fish_data().get("tier", 0)) + 1

	# 1. Pick up ready unlocked Boss chest first!
	for b in _boss_nodes:
		if bool(b["chest_ready"]) and b["chest_pos"].distance_to(_p_pos) < 600.0:
			return (b["chest_pos"] - _p_pos).normalized()

	# 2. Optional starfish preference
	if prefer_star:
		var best_s: Vector2 = Vector2.ZERO
		var best_sd := 420.0
		for sf in _starfish_list:
			if not bool(sf["collected"]):
				var d := _p_pos.distance_to(sf["pos"])
				if d < best_sd:
					best_sd = d
					best_s = sf["pos"]
		if best_sd < 420.0:
			return (best_s - _p_pos).normalized()

	# 3. Hunt best monster target respecting filters
	var target_m: Dictionary = {}
	var best_md := 720.0
	for m in _monsters:
		if skip_pack and bool(m["is_pack"]):
			continue
		if int(m["tier"]) > max_t:
			continue
		var d := _p_pos.distance_to(m["pos"])
		if d < best_md:
			best_md = d
			target_m = m
	if not target_m.is_empty():
		var goal: Vector2 = target_m["pos"]
		if flank:
			goal -= Vector2.RIGHT.rotated(float(target_m["angle"])) * 58.0
		return (goal - _p_pos).normalized()

	if not skip_boss:
		for b in _boss_nodes:
			if bool(b["alive"]) and int(b["tier"]) <= max_t:
				return (b["pos"] - _p_pos).normalized()

	return Vector2(cos(_t * 0.5), sin(_t * 0.7)).normalized()

func _trigger_pack_aggro(pack_id: int) -> void:
	if pack_id < 0:
		return
	for m in _monsters:
		if int(m["pack_id"]) == pack_id:
			m["aggro"] = true

func _update_monsters(delta: float) -> void:
	for i in range(_monsters.size() - 1, -1, -1):
		var m: Dictionary = _monsters[i]
		var dist := _p_pos.distance_to(m["pos"])
		if dist > DESPAWN_RADIUS:
			_monsters.remove_at(i)
			continue
		m["bite_cd"] = maxf(0.0, float(m["bite_cd"]) - delta)
		if bool(m["aggro"]):
			var dir: Vector2 = (_p_pos - m["pos"]).normalized()
			m["vel"] = m["vel"].lerp(dir * float(m["spd"]) * 1.15, clampf(delta * 5.0, 0.0, 1.0))
		else:
			m["wander_t"] = float(m["wander_t"]) - delta
			if float(m["wander_t"]) <= 0.0:
				m["wander_t"] = randf_range(1.6, 3.8)
				var w_ang := randf() * TAU
				m["vel"] = Vector2(cos(w_ang), sin(w_ang)) * float(m["spd"]) * 0.5
		m["pos"] += m["vel"] * delta
		m["pos"] = m["pos"].clamp(Vector2(60, 60), Vector2(GameData.MAP_WIDTH - 60, GameData.MAP_HEIGHT - 60))
		if m["vel"].length() > 6.0:
			m["angle"] = lerp_angle(float(m["angle"]), m["vel"].angle(), clampf(delta * 7.0, 0.0, 1.0))

		# Collision & Directional Bite Check!
		var hit_dist := PLAYER_RADIUS + 26.0
		if dist < hit_dist and _p_bite_cd <= 0.0:
			SaveManager.mark_monster_seen(str(m["id"]))
			_resolve_bite_vs_entity(m, false, i)

func _update_bosses(delta: float) -> void:
	for b in _boss_nodes:
		if bool(b["alive"]):
			b["bite_cd"] = maxf(0.0, float(b["bite_cd"]) - delta)
			var dist := _p_pos.distance_to(b["pos"])
			if dist < 440.0 or bool(b["aggro"]):
				b["aggro"] = true
				var dir: Vector2 = (_p_pos - b["pos"]).normalized()
				if _p_pos.distance_to(b["home"]) > 900.0:
					b["aggro"] = false
				else:
					b["pos"] += dir * 130.0 * delta
					b["angle"] = lerp_angle(float(b["angle"]), dir.angle(), clampf(delta * 4.0, 0.0, 1.0))
			else:
				b["pos"] = b["pos"].lerp(b["home"] + Vector2(sin(_t + float(b["tier"])) * 80.0, cos(_t * 0.7) * 40.0), delta * 1.5)
			if dist < PLAYER_RADIUS + 46.0 and _p_bite_cd <= 0.0:
				_resolve_bite_vs_entity(b, true, -1)
		elif bool(b["chest_ready"]):
			if _p_pos.distance_to(b["chest_pos"]) < 58.0:
				b["chest_ready"] = false
				var ct := int(b["tier"])
				_carried_chests.append(ct)
				_spawn_float(b["chest_pos"] + Vector2(0, -24), "+Rương B%d!" % ct, Color("#fde047"))
				_vfx_rings.append({"pos": b["chest_pos"], "r": 12.0, "max_r": 95.0, "col": Color("#fbbf24"), "life": 0.45})
				if AudioManager:
					AudioManager.play_sfx("chest")

func _resolve_bite_vs_entity(enemy: Dictionary, is_boss: bool, monster_idx: int) -> void:
	_p_bite_cd = 0.28
	_p_bite_snap = 1.0
	var to_player: Vector2 = (_p_pos - enemy["pos"]).normalized()
	var enemy_fwd := Vector2.RIGHT.rotated(float(enemy["angle"]))
	var angle_diff := absf(enemy_fwd.angle_to(to_player))
	var is_head_on := angle_diff <= HEAD_CONE_RAD

	var is_crit := randf() * 100.0 < float(_p_stats["crit"])
	var dmg_to_enemy := GameData.calc_damage(float(_p_stats["atk"]), float(enemy["def"]), float(_p_stats["armor_pen"]), not is_head_on, is_crit)
	enemy["hp"] = float(enemy["hp"]) - dmg_to_enemy
	enemy["hit_flash"] = 1.0
	enemy["aggro"] = true
	if not is_boss and bool(enemy.get("is_pack", false)):
		_trigger_pack_aggro(int(enemy["pack_id"]))

	_vfx_rings.append({"pos": (enemy["pos"] + _p_pos) * 0.5, "r": 12.0, "max_r": 72.0 if is_crit else 48.0, "col": Color("#ef4444") if is_head_on else (Color("#fde047") if is_crit else Color("#4ade80")), "life": 0.30})
	if AudioManager:
		AudioManager.play_sfx("clash" if is_head_on else ("crit" if is_crit else "bite"))

	# Lifesteal
	var ls := float(_p_stats["lifesteal"])
	if ls > 0.0:
		_p_hp = minf(_p_max_hp, _p_hp + dmg_to_enemy * (ls / 100.0))

	_spawn_float(enemy["pos"] + Vector2(0, -28), ("CRIT " if is_crit else "") + "-%s" % GameData.format_num(int(dmg_to_enemy)), Color("#fde047") if is_crit else Color("#4ade80"))

	# HEAD-ON => BOTH take damage | TAIL/BODY => Player takes 0!
	if is_head_on and _p_hurt_cd <= 0.0:
		_p_hurt_cd = 0.35
		var dodged := randf() * 100.0 < float(_p_stats["dodge"])
		if dodged:
			_spawn_float(_p_pos + Vector2(0, -34), "NÉ!", Color("#38bdf8"))
		else:
			var dmg_to_p := GameData.calc_damage(float(enemy["atk"]), float(_p_stats["def"]), 0.0, false, false)
			_p_hp -= dmg_to_p
			_p_shake = 1.0
			_spawn_float(_p_pos + Vector2(0, -34), "-%s" % GameData.format_num(int(dmg_to_p)), Color("#fb7185"))
			if _p_hp <= 0.0:
				_p_hp = 0.0
				_end_run(false)
				return

	# Check enemy defeated
	if float(enemy["hp"]) <= 0.0:
		_run_score += int(enemy["score"])
		_run_gold += int(enemy["gold"])
		_run_exp += int(enemy["exp"])
		if is_boss:
			enemy["alive"] = false
			enemy["chest_ready"] = true
			enemy["chest_pos"] = enemy["pos"] + Vector2(0, 20)
			SaveManager.mark_boss_defeated(str(enemy["id"]), int(enemy["respawn_min"]))
			_spawn_float(enemy["pos"], "HẠ BOSS! +%s đ" % GameData.format_num(int(enemy["score"])), Color("#fbbf24"))
		else:
			var qp: Dictionary = SaveManager.state["quest_progress"]
			qp["kills"] = int(qp.get("kills", 0)) + 1
			_spawn_float(enemy["pos"], "+%s đ" % GameData.format_num(int(enemy["score"])), Color("#fde047"))
			if monster_idx >= 0 and monster_idx < _monsters.size():
				_monsters.remove_at(monster_idx)

func _update_starfish() -> void:
	for sf in _starfish_list:
		if not bool(sf["collected"]) and _p_pos.distance_to(sf["pos"]) < PLAYER_RADIUS + 26.0:
			sf["collected"] = true
			var gain := 2 if bool(sf["rare"]) else 1
			_run_starfish += gain
			_run_score += 250 * gain
			_run_gold += 120 * gain
			var qp: Dictionary = SaveManager.state["quest_progress"]
			qp["starfish"] = int(qp.get("starfish", 0)) + gain
			_spawn_float(sf["pos"], "+%d ⭐" % gain, Color("#facc15"))
			_vfx_rings.append({"pos": sf["pos"], "r": 8.0, "max_r": 54.0, "col": Color("#fde047"), "life": 0.36})
			if AudioManager:
				AudioManager.play_sfx("starfish")

func _spawn_float(pos: Vector2, txt: String, col: Color) -> void:
	_float_texts.append({"pos": pos, "txt": txt, "col": col, "life": 0.9})

func _update_floats(delta: float) -> void:
	for i in range(_float_texts.size() - 1, -1, -1):
		var f: Dictionary = _float_texts[i]
		f["pos"] += Vector2(0, -45.0 * delta)
		f["life"] = float(f["life"]) - delta
		if float(f["life"]) <= 0.0:
			_float_texts.remove_at(i)

func _update_vfx(delta: float) -> void:
	for i in range(_vfx_rings.size() - 1, -1, -1):
		var rg: Dictionary = _vfx_rings[i]
		rg["life"] = float(rg["life"]) - delta
		rg["r"] = lerpf(float(rg["r"]), float(rg["max_r"]), clampf(delta * 10.0, 0.0, 1.0))
		if float(rg["life"]) <= 0.0:
			_vfx_rings.remove_at(i)
	for i in range(_trail_bubbles.size() - 1, -1, -1):
		var tb: Dictionary = _trail_bubbles[i]
		tb["pos"] += Vector2(0, -26.0 * delta)
		tb["life"] = float(tb["life"]) - delta
		if float(tb["life"]) <= 0.0:
			_trail_bubbles.remove_at(i)
	for m in _monsters:
		m["hit_flash"] = maxf(0.0, float(m.get("hit_flash", 0.0)) - delta * 6.0)
	for b in _boss_nodes:
		b["hit_flash"] = maxf(0.0, float(b.get("hit_flash", 0.0)) - delta * 6.0)

func _update_hud_labels() -> void:
	_hp_bar.value = _p_hp
	_st_bar.value = _p_stamina
	_score_lbl.text = "Điểm: %s  |  Vàng +%s" % [GameData.format_num(_run_score), GameData.format_num(_run_gold)]
	var zi := clampi(int(floor(_p_pos.y / GameData.MAP_HEIGHT * 7.0)), 0, GameData.zones.size() - 1)
	var zname := str(GameData.zones[zi]["name"]) if zi < GameData.zones.size() else "Biển"
	_depth_lbl.text = "Độ sâu: -%dm  |  ⭐ %d" % [int(_p_pos.y), _run_starfish]
	_bag_lbl.text = "Rương đang mang: %d (về nhà an toàn để giữ!)" % _carried_chests.size()
	_zone_banner_lbl.text = "%s (%s)" % [zname, str(GameData.zones[zi]["fishTiers"]) if zi < GameData.zones.size() else ""]

func _end_run(survived: bool) -> void:
	if _run_finished:
		return
	_run_finished = true
	var res := EconomyService.finalize_run(_run_score, _run_gold, _run_exp, _run_starfish, _carried_chests, survived)
	_summary_panel.visible = true
	if survived:
		_summary_lbl.text = "✅ RÚT VỀ NHÀ AN TOÀN!\n\n• Điểm bảo toàn (100%%): %s%s\n• Vàng giữ: +%s  |  EXP: +%s (+%d Lv)\n• Sao Biển: +%d\n• Rương đã cất vào Nhà: %d  (Đầy slot/rơi: %d)" % [
			GameData.format_num(int(res["kept_score"])),
			"  [KỶ LỤC MỚI!]" if bool(res["is_record"]) else "",
			GameData.format_num(int(res["gold"])), GameData.format_num(int(res["exp"])),
			int(res["levels_gained"]), int(res["starfish"]), int(res["stored_chests"]), int(res["lost_chests"])
		]
	else:
		_summary_lbl.text = "☠️ BẠN ĐÃ TỬ TRẬN DƯỚI BIỂN\n\n• Điểm chuyến đi: %s → Giữ 60%%: %s\n• Vàng giữ (100%%): +%s  |  EXP: +%s (+%d Lv)\n• Sao Biển giữ (100%%): +%d\n• Rương chưa rút về bị rơi mất: %d" % [
			GameData.format_num(int(res["raw_score"])), GameData.format_num(int(res["kept_score"])),
			GameData.format_num(int(res["gold"])), GameData.format_num(int(res["exp"])),
			int(res["levels_gained"]), int(res["starfish"]), int(res["lost_chests"])
		]

func _draw() -> void:
	# Draw visible 7-zone cutaway background around camera
	var half := Vector2(1000, 620)
	var top_y := maxf(0.0, _cam.position.y - half.y)
	var bot_y := minf(GameData.MAP_HEIGHT, _cam.position.y + half.y)
	var left_x := maxf(0.0, _cam.position.x - half.x)
	var right_x := minf(GameData.MAP_WIDTH, _cam.position.x + half.x)
	# Painted ambient ocean backdrop parallax + 7-zone depth color tint!
	if _bg_tex:
		var vp_sz := get_viewport_rect().size
		var par_x := -fmod(_cam.position.x * 0.12, vp_sz.x)
		var bg_top := _cam.position.y - vp_sz.y * 0.55
		draw_texture_rect(_bg_tex, Rect2(Vector2(_cam.position.x - vp_sz.x * 0.65 + par_x * 0.2, bg_top), vp_sz * 1.35), false)
	for zi in range(GameData.zones.size()):
		var z: Dictionary = GameData.zones[zi]
		var y0 := float(z["yTop"]) / 100.0 * GameData.MAP_HEIGHT
		var y1 := float(z["yBot"]) / 100.0 * GameData.MAP_HEIGHT
		if y1 < top_y or y0 > bot_y:
			continue
		var zcol := Color(str(z["color"]))
		zcol.a = 0.42 if _bg_tex else 1.0
		draw_rect(Rect2(left_x, y0, right_x - left_x, y1 - y0 + 2.0), zcol, true)

	# Swaying underwater kelp silhouettes
	for kl in _kelp_list:
		var kp: Vector2 = kl[0]
		if kp.distance_to(_cam.position) < 980.0:
			ProceduralArt.draw_kelp(self, kp, float(kl[1]), _t, Color(0.05, 0.34, 0.28, 0.65))

	# Dash bubble trail
	for tb in _trail_bubbles:
		var a := clampf(float(tb["life"]) / 0.65, 0.0, 1.0)
		draw_circle(tb["pos"], float(tb["r"]), Color(0.80, 0.96, 1.0, 0.45 * a))

	# World border outline
	draw_rect(Rect2(0, 0, GameData.MAP_WIDTH, GameData.MAP_HEIGHT), Color("#38bdf8"), false, 8.0)

	# Starfish collectibles
	for sf in _starfish_list:
		if not bool(sf["collected"]) and sf["pos"].distance_to(_cam.position) < 920.0:
			ProceduralArt.draw_starfish(self, sf["pos"], 13.0 if bool(sf["rare"]) else 9.0, _t)

	# Bosses & Chests
	for b in _boss_nodes:
		if b["pos"].distance_to(_cam.position) > 1050.0 and b["chest_pos"].distance_to(_cam.position) > 1050.0:
			continue
		if bool(b["alive"]):
			ProceduralArt.draw_monster_fish(self, b["pos"], 1.52, int(b["tier"]), true, _t, float(b["angle"]), float(b.get("hit_flash", 0.0)), str(b["id"]))
			# Boss HP bar
			var bw := 90.0
			var ratio := clampf(float(b["hp"]) / float(b["max_hp"]), 0.0, 1.0)
			draw_rect(Rect2(b["pos"] + Vector2(-bw * 0.5, -62), Vector2(bw, 8)), Color(0, 0, 0, 0.7), true)
			draw_rect(Rect2(b["pos"] + Vector2(-bw * 0.5, -62), Vector2(bw * ratio, 8)), Color("#fbbf24"), true)
		elif bool(b["chest_ready"]):
			ProceduralArt.draw_chest_icon(self, b["chest_pos"], int(b["tier"]), false, _t)
		else:
			ProceduralArt.draw_chest_icon(self, b["home"], int(b["tier"]), true, _t)

	# Dynamic monsters (uniform size across all tiers per v2 design)
	for m in _monsters:
		if m["pos"].distance_to(_cam.position) > 980.0:
			continue
		var m_sc := 1.0
		ProceduralArt.draw_monster_fish(self, m["pos"], m_sc, int(m["tier"]), false, _t, float(m["angle"]), float(m.get("hit_flash", 0.0)), str(m["id"]))
		if float(m["hp"]) < float(m["max_hp"]):
			var r := clampf(float(m["hp"]) / float(m["max_hp"]), 0.0, 1.0)
			draw_rect(Rect2(m["pos"] + Vector2(-22, -46), Vector2(44, 5)), Color(0, 0, 0, 0.65), true)
			draw_rect(Rect2(m["pos"] + Vector2(-22, -46), Vector2(44 * r, 5)), Color("#ef4444"), true)

	# Player fish with uniform 256x256 PNG sprite & jaw-snap lunge!
	ProceduralArt.draw_player_fish(
		self, _p_pos, 1.04, int(_p_fish.get("tier", 0)),
		str(_p_fish.get("archetype", "Cân Bằng")), _t * 1.6, _p_angle,
		int(_p_stats["min_star_all_6"]), _p_bite_snap, str(_p_fish.get("id", "P0-01"))
	)

	# Bite & pickup shockwave rings
	for rg in _vfx_rings:
		var c: Color = rg["col"]
		c.a = clampf(float(rg["life"]) / 0.35, 0.0, 1.0)
		draw_arc(rg["pos"], float(rg["r"]), 0.0, TAU, 24, c, 3.0)

	# Bold Hungry-Shark outlined floating combat texts
	var font := ProceduralArt.get_font_extrabold()
	for ft in _float_texts:
		draw_string_outline(font, ft["pos"], str(ft["txt"]), HORIZONTAL_ALIGNMENT_CENTER, -1, 20, 5, Color("#06131f"))
		draw_string(font, ft["pos"], str(ft["txt"]), HORIZONTAL_ALIGNMENT_CENTER, -1, 20, ft["col"])

func _draw_hud_overlay() -> void:
	var vp := get_viewport_rect().size
	# Compact minimap radar bottom-left-center
	var mw := 150.0; var mh := 56.0
	var mp := Vector2(16, vp.y - mh - 14)
	_hud_drawer.draw_rect(Rect2(mp, Vector2(mw, mh)), Color(0.02, 0.09, 0.15, 0.80), true)
	_hud_drawer.draw_rect(Rect2(mp, Vector2(mw, mh)), Color(0.84, 0.68, 0.28, 0.75), false, 1.5)
	for b in _boss_nodes:
		var bp := mp + Vector2(b["pos"].x / GameData.MAP_WIDTH * mw, b["pos"].y / GameData.MAP_HEIGHT * mh)
		var dot_col := Color("#e879f9") if bool(b["hidden"]) else (Color("#fde047") if bool(b["alive"]) else Color("#64748b"))
		_hud_drawer.draw_circle(bp, 2.5, dot_col)
	var pp := mp + Vector2(_p_pos.x / GameData.MAP_WIDTH * mw, _p_pos.y / GameData.MAP_HEIGHT * mh)
	_hud_drawer.draw_circle(pp, 3.5, Color("#22d3ee"))

	# Mobile virtual joystick feedback
	if _joy_active:
		_hud_drawer.draw_circle(_joy_origin, 54.0, Color(1, 1, 1, 0.15))
		_hud_drawer.draw_circle(_joy_origin + _joy_vec * 54.0, 22.0, Color(0.4, 0.9, 1.0, 0.55))
