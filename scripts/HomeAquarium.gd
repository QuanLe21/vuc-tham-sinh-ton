extends Control
## Home Aquarium Main Lobby — Redesigned to match user's bronze-gold nautical mockup:
## - Top bar: Circular LV avatar + EXP bar | 6-icon center menu tray | Gold & Diamond pills
## - Left panel: Ornate chest crest + 2x2 grid of 4 square chest slots (timers / cyan MỞ / gold NHẬN)
## - Right stage: Riveted bronze-gold Aquarium viewport w/ cyan inner glow, live fish & ornate gold CHIẾN button
## - Bottom bar: 7-icon dock (XẾP HẠNG, CHAT, BANG HỘI, DANH HIỆU, SƯU TẬP, SỰ KIỆN, CÁ)

var _t := 0.0
var _bubbles: Array = []
var _lv_lbl: Label
var _exp_bar: ProgressBar
var _gold_lbl: Label
var _gem_lbl: Label
var _fish_name_lbl: Label
var _fish_pr_lbl: Label
var _fish_passive_lbl: Label
var _chest_grid: GridContainer
var _toast_lbl: Label
var _toast_timer := 0.0
var _modal: ModalsUI
var _tank_clip: Control
var _bg_tex: Texture2D
var _chest_tick := 0.0

func _ready() -> void:
	if ResourceLoader.exists("res://assets/backgrounds/bg_home.jpg"):
		_bg_tex = load("res://assets/backgrounds/bg_home.jpg")
	for i in range(28):
		_bubbles.append([randf(), randf(), randf_range(3.0, 8.0), randf_range(0.04, 0.11)])
	_build_ui()
	if AudioManager:
		AudioManager.play_bgm("home")
	SaveManager.data_changed.connect(_refresh_hud)
	if FirebaseClient:
		FirebaseClient.status_changed.connect(_show_toast)
		if FirebaseClient.is_online():
			_show_toast("Đã kết nối Firebase Online (%s)!" % FirebaseClient.uid.left(8))
	_refresh_hud()
	_refresh_chests()

func _build_ui() -> void:
	var root_vbox := VBoxContainer.new()
	root_vbox.set_anchors_preset(Control.PRESET_FULL_RECT)
	root_vbox.add_theme_constant_override("separation", 0)
	add_child(root_vbox)

	# --- TOP BAR (Avatar+EXP | Recessed 6-icon Tray | Currency Pills) ---
	var top_panel := PanelContainer.new()
	top_panel.add_theme_stylebox_override("panel", NauticalUI.panel_bar_navy(true))
	root_vbox.add_child(top_panel)

	var top_bar := HBoxContainer.new()
	top_bar.add_theme_constant_override("separation", 12)
	top_panel.add_child(top_bar)

	# Avatar Medallion + LV pill + EXP bar
	var av_wrap := HBoxContainer.new()
	av_wrap.add_theme_constant_override("separation", 8)
	av_wrap.alignment = BoxContainer.ALIGNMENT_CENTER
	top_bar.add_child(av_wrap)

	var av_box := Control.new()
	av_box.custom_minimum_size = Vector2(56, 56)
	av_wrap.add_child(av_box)
	var av_img := TextureRect.new()
	av_img.texture = NauticalUI.get_tex("avatar_badge")
	av_img.set_anchors_preset(Control.PRESET_FULL_RECT)
	av_img.expand_mode = TextureRect.EXPAND_FIT_WIDTH_PROPORTIONAL
	av_img.stretch_mode = TextureRect.STRETCH_KEEP_ASPECT_CENTERED
	av_box.add_child(av_img)
	var lv_pill := PanelContainer.new()
	lv_pill.set_anchors_preset(Control.PRESET_BOTTOM_WIDE)
	lv_pill.offset_top = -18
	lv_pill.offset_left = 2
	lv_pill.offset_right = -2
	var lps := StyleBoxFlat.new()
	lps.bg_color = Color("#1b3545")
	lps.border_color = NauticalUI.COL_BRONZE
	lps.set_border_width_all(1)
	lps.set_corner_radius_all(6)
	lv_pill.add_theme_stylebox_override("panel", lps)
	av_box.add_child(lv_pill)
	_lv_lbl = Label.new()
	_lv_lbl.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	_lv_lbl.add_theme_font_override("font", ProceduralArt.get_font_extrabold())
	_lv_lbl.add_theme_font_size_override("font_size", 10)
	_lv_lbl.add_theme_color_override("font_color", Color("#fde047"))
	lv_pill.add_child(_lv_lbl)

	var exp_col := VBoxContainer.new()
	exp_col.alignment = BoxContainer.ALIGNMENT_CENTER
	av_wrap.add_child(exp_col)
	_exp_bar = ProgressBar.new()
	_exp_bar.custom_minimum_size = Vector2(96, 12)
	_exp_bar.show_percentage = false
	_exp_bar.add_theme_stylebox_override("background", ProceduralArt.make_bar_bg(6))
	_exp_bar.add_theme_stylebox_override("fill", ProceduralArt.make_bar_fill(NauticalUI.COL_CYAN, 6))
	exp_col.add_child(_exp_bar)

	var sp1 := Control.new()
	sp1.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	top_bar.add_child(sp1)

	# Trapezoid bronze center menu tray (6 unboxed cream-gold/steel icons)
	var tray := Control.new()
	tray.custom_minimum_size = Vector2(592, 64)
	top_bar.add_child(tray)
	var tray_bg := TextureRect.new()
	tray_bg.texture = NauticalUI.get_tex("tray_top_menu")
	tray_bg.set_anchors_preset(Control.PRESET_FULL_RECT)
	tray_bg.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
	tray_bg.stretch_mode = TextureRect.STRETCH_SCALE
	tray_bg.mouse_filter = Control.MOUSE_FILTER_IGNORE
	tray.add_child(tray_bg)

	var tray_h := HBoxContainer.new()
	tray_h.set_anchors_preset(Control.PRESET_FULL_RECT)
	tray_h.offset_left = 36
	tray_h.offset_right = -36
	tray_h.offset_top = 2
	tray_h.offset_bottom = -6
	tray_h.alignment = BoxContainer.ALIGNMENT_CENTER
	tray_h.add_theme_constant_override("separation", 4)
	tray.add_child(tray_h)
	for mname in ["Cửa hàng", "Rèn", "Trang bị", "Nhiệm vụ", "Thư", "Cài đặt"]:
		var fn: String = str(mname)
		tray_h.add_child(NauticalUI.make_nav_tile(fn, fn, func(): _modal.open_feature(fn), 82))

	var sp2 := Control.new()
	sp2.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	top_bar.add_child(sp2)

	# Right currency pills (Gold & Diamond)
	var cur_h := HBoxContainer.new()
	cur_h.add_theme_constant_override("separation", 10)
	cur_h.alignment = BoxContainer.ALIGNMENT_CENTER
	top_bar.add_child(cur_h)

	for pair in [["cur_gold_coin", "gold"], ["cur_diamond_gem", "gem"]]:
		var pill := PanelContainer.new()
		pill.add_theme_stylebox_override("panel", NauticalUI.panel_currency_pill())
		var ph := HBoxContainer.new()
		ph.add_theme_constant_override("separation", 6)
		pill.add_child(ph)
		var ci := TextureRect.new()
		ci.texture = NauticalUI.get_tex(str(pair[0]))
		ci.custom_minimum_size = Vector2(28, 28)
		ci.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
		ci.stretch_mode = TextureRect.STRETCH_KEEP_ASPECT_CENTERED
		ph.add_child(ci)
		var cl := Label.new()
		cl.add_theme_font_override("font", ProceduralArt.get_font_extrabold())
		cl.add_theme_font_size_override("font_size", 18)
		cl.add_theme_color_override("font_color", Color.WHITE)
		cl.add_theme_color_override("font_shadow_color", Color(0, 0, 0, 0.75))
		cl.add_theme_constant_override("shadow_offset_y", 1)
		cl.custom_minimum_size = Vector2(72, 0)
		cl.horizontal_alignment = HORIZONTAL_ALIGNMENT_RIGHT
		ph.add_child(cl)
		if pair[1] == "gold":
			_gold_lbl = cl
		else:
			_gem_lbl = cl
		cur_h.add_child(pill)

	# --- MIDDLE SPLIT: LEFT 2x2 CHEST PANEL | RIGHT FRAMED AQUARIUM + CHIẾN ---
	var pad := MarginContainer.new()
	pad.size_flags_vertical = Control.SIZE_EXPAND_FILL
	pad.add_theme_constant_override("margin_left", 22)
	pad.add_theme_constant_override("margin_right", 22)
	pad.add_theme_constant_override("margin_top", 24)
	pad.add_theme_constant_override("margin_bottom", 20)
	root_vbox.add_child(pad)

	var mid := HBoxContainer.new()
	mid.size_flags_vertical = Control.SIZE_EXPAND_FILL
	mid.add_theme_constant_override("separation", 24)
	pad.add_child(mid)

	# LEFT: Chest 2x2 grid w/ crest overlapping top border
	var left_wrap := Control.new()
	left_wrap.custom_minimum_size = Vector2(360, 0)
	left_wrap.size_flags_vertical = Control.SIZE_EXPAND_FILL
	mid.add_child(left_wrap)

	var left_panel := PanelContainer.new()
	left_panel.set_anchors_preset(Control.PRESET_FULL_RECT)
	left_panel.offset_top = 14
	left_panel.add_theme_stylebox_override("panel", NauticalUI.panel_chest_ornate(16.0))
	left_wrap.add_child(left_panel)

	var left_v := VBoxContainer.new()
	left_v.add_theme_constant_override("separation", 10)
	left_panel.add_child(left_v)

	var crest_sp := Control.new()
	crest_sp.custom_minimum_size = Vector2(0, 18)
	left_v.add_child(crest_sp)

	var ch_sub := Label.new()
	ch_sub.text = "4 SLOT RƯƠNG  •  MỞ 1 / 4"
	ch_sub.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	ProceduralArt.style_arcade_label(ch_sub, 12, Color("#d8ccb2"), 2, false)
	left_v.add_child(ch_sub)

	_chest_grid = GridContainer.new()
	_chest_grid.columns = 2
	_chest_grid.size_flags_vertical = Control.SIZE_EXPAND_FILL
	_chest_grid.add_theme_constant_override("h_separation", 12)
	_chest_grid.add_theme_constant_override("v_separation", 12)
	left_v.add_child(_chest_grid)

	var crest := TextureRect.new()
	crest.texture = NauticalUI.get_tex("chest_crest")
	crest.custom_minimum_size = Vector2(92, 54)
	crest.set_anchors_preset(Control.PRESET_CENTER_TOP)
	crest.offset_left = -46
	crest.offset_right = 46
	crest.offset_top = -8
	crest.offset_bottom = 46
	crest.expand_mode = TextureRect.EXPAND_FIT_WIDTH_PROPORTIONAL
	crest.stretch_mode = TextureRect.STRETCH_KEEP_ASPECT_CENTERED
	left_wrap.add_child(crest)

	# RIGHT: Riveted Bronze-Gold Aquarium Viewport + overlapping Gold CHIẾN button
	var right_wrap := Control.new()
	right_wrap.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	right_wrap.size_flags_vertical = Control.SIZE_EXPAND_FILL
	mid.add_child(right_wrap)

	_tank_clip = Control.new()
	_tank_clip.set_anchors_preset(Control.PRESET_FULL_RECT)
	_tank_clip.offset_left = 10
	_tank_clip.offset_right = -10
	_tank_clip.offset_top = 10
	_tank_clip.offset_bottom = -20
	_tank_clip.clip_contents = true
	_tank_clip.draw.connect(_draw_aquarium)
	right_wrap.add_child(_tank_clip)

	# Compact top-center fish info pill (keeps coral reef & hero fish unobstructed!)
	var info_c := CenterContainer.new()
	info_c.set_anchors_preset(Control.PRESET_TOP_WIDE)
	info_c.offset_top = 12
	info_c.mouse_filter = Control.MOUSE_FILTER_IGNORE
	_tank_clip.add_child(info_c)
	var info_pill := PanelContainer.new()
	var ips := StyleBoxFlat.new()
	ips.bg_color = Color(0.03, 0.14, 0.21, 0.56)
	ips.border_color = Color(0.45, 0.85, 0.95, 0.42)
	ips.set_border_width_all(1)
	ips.set_corner_radius_all(16)
	ips.content_margin_left = 18
	ips.content_margin_right = 18
	ips.content_margin_top = 4
	ips.content_margin_bottom = 4
	info_pill.add_theme_stylebox_override("panel", ips)
	info_c.add_child(info_pill)

	var info_v := VBoxContainer.new()
	info_v.add_theme_constant_override("separation", 0)
	info_pill.add_child(info_v)
	_fish_name_lbl = Label.new()
	_fish_name_lbl.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	ProceduralArt.style_arcade_label(_fish_name_lbl, 19, Color("#fde047"), 2, true)
	info_v.add_child(_fish_name_lbl)
	_fish_pr_lbl = Label.new()
	_fish_pr_lbl.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	ProceduralArt.style_arcade_label(_fish_pr_lbl, 12, Color("#f1f8ff"), 0, false)
	info_v.add_child(_fish_pr_lbl)

	# Passive bar tucked cleanly at bottom of aquarium above CHIẾN
	_fish_passive_lbl = Label.new()
	_fish_passive_lbl.set_anchors_preset(Control.PRESET_BOTTOM_WIDE)
	_fish_passive_lbl.offset_left = 20
	_fish_passive_lbl.offset_right = -20
	_fish_passive_lbl.offset_bottom = -38
	_fish_passive_lbl.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	_fish_passive_lbl.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	ProceduralArt.style_arcade_label(_fish_passive_lbl, 12, Color("#ccf2ff"), 3, false)
	_tank_clip.add_child(_fish_passive_lbl)

	# Ornate hollow frame on top of tank edges
	var aq_frame := Panel.new()
	aq_frame.set_anchors_preset(Control.PRESET_FULL_RECT)
	aq_frame.offset_bottom = -12
	aq_frame.mouse_filter = Control.MOUSE_FILTER_IGNORE
	aq_frame.add_theme_stylebox_override("panel", NauticalUI.frame_aquarium())
	right_wrap.add_child(aq_frame)

	# Signature octagonal gold CHIẾN button with baked-in bronze swords!
	var battle_btn := Button.new()
	battle_btn.text = "CHIẾN"
	battle_btn.custom_minimum_size = Vector2(288, 66)
	battle_btn.set_anchors_preset(Control.PRESET_CENTER_BOTTOM)
	battle_btn.offset_left = -144
	battle_btn.offset_right = 144
	battle_btn.offset_top = -50
	battle_btn.offset_bottom = 16
	NauticalUI.style_battle_hex_btn(battle_btn)
	battle_btn.pressed.connect(func(): get_tree().change_scene_to_file("res://scenes/OceanWorld.tscn"))
	right_wrap.add_child(battle_btn)

	# --- BOTTOM NAVIGATION DOCK (7 vertical icon-over-text tabs) ---
	var dock_panel := PanelContainer.new()
	dock_panel.add_theme_stylebox_override("panel", NauticalUI.panel_bar_navy(false))
	root_vbox.add_child(dock_panel)
	var dock := HBoxContainer.new()
	dock.alignment = BoxContainer.ALIGNMENT_CENTER
	dock.add_theme_constant_override("separation", 22)
	dock_panel.add_child(dock)
	var dock_defs := [
		["Xếp hạng", "Bảng xếp hạng"],
		["Chat", "Kênh chat"],
		["Bang Hội", "Bang Hội"],
		["Danh Hiệu", "Danh Hiệu"],
		["Sưu Tập", "Bộ Sưu Tập"],
		["Sự Kiện", "Sự kiện"],
		["Cá", "Cá"],
	]
	for pair in dock_defs:
		var lbl_short: String = str(pair[0])
		var feat: String = str(pair[1])
		dock.add_child(NauticalUI.make_nav_tile(lbl_short, feat, func(): _modal.open_feature(feat), 92))

	# Toast banner
	_toast_lbl = Label.new()
	_toast_lbl.visible = false
	_toast_lbl.set_anchors_preset(Control.PRESET_TOP_WIDE)
	_toast_lbl.offset_top = 74
	_toast_lbl.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	ProceduralArt.style_arcade_label(_toast_lbl, 15, Color("#fef08a"), 4, true)
	add_child(_toast_lbl)

	# Modal Layer — strictly framed BETWEEN top bar and bottom dock (zero overlap!)
	_modal = ModalsUI.new()
	_modal.set_anchors_preset(Control.PRESET_FULL_RECT)
	_modal.offset_left = 40
	_modal.offset_right = -40
	_modal.offset_top = 80
	_modal.offset_bottom = -74
	_modal.status_toast.connect(_show_toast)
	add_child(_modal)

func _show_toast(msg: String) -> void:
	_toast_lbl.text = msg
	_toast_lbl.visible = true
	_toast_timer = 4.0
	_refresh_hud()
	_refresh_chests()

func _refresh_hud() -> void:
	var lv := int(SaveManager.state.get("level", 1))
	var exp_val := int(SaveManager.state.get("exp", 0))
	var eff := EconomyService.get_player_effective_stats()
	var fish := SaveManager.get_selected_fish_data()
	_lv_lbl.text = "LV.%d" % lv
	_exp_bar.max_value = maxf(100.0, float(lv * 180))
	_exp_bar.value = float(exp_val % int(_exp_bar.max_value))
	_gold_lbl.text = GameData.format_num(int(SaveManager.state.get("gold", 0)))
	_gem_lbl.text = GameData.format_num(int(SaveManager.state.get("gems", 0)))
	_fish_name_lbl.text = "%s (Bậc %d)" % [str(fish.get("name", "")), int(fish.get("tier", 0))]
	_fish_name_lbl.add_theme_color_override("font_color", GameData.get_tier_color(int(fish.get("tier", 0))))
	_fish_pr_lbl.text = "Lực chiến %s  •  HP %s  •  ATK %s  •  DEF %s  •  Cộng hưởng %d Sao (+%d%%)" % [
		GameData.format_num(int(eff["power"])), GameData.format_num(int(eff["hp"])),
		GameData.format_num(int(eff["atk"])), GameData.format_num(int(eff["def"])),
		int(eff["min_star_all_6"]), int(eff["resonance_pct"])
	]
	_fish_passive_lbl.text = "Nội tại — %s: %s" % [str(fish.get("passiveName", "")), str(fish.get("passiveDesc", ""))]

func _process(delta: float) -> void:
	_t += delta
	_chest_tick += delta
	if _toast_timer > 0.0:
		_toast_timer -= delta
		if _toast_timer <= 0.0:
			_toast_lbl.visible = false
	if _chest_tick >= 1.0:
		_chest_tick = 0.0
		_refresh_chests()
	for b in _bubbles:
		b[1] -= b[3] * delta
		if b[1] < -0.05:
			b[1] = 1.05
			b[0] = randf()
	if _tank_clip:
		_tank_clip.queue_redraw()
	queue_redraw()

func _refresh_chests() -> void:
	for c in _chest_grid.get_children():
		c.queue_free()
	var slots: Array = SaveManager.state.get("chest_slots", [])
	var now := SaveManager.get_now_unix()
	for i in range(GameData.MAX_CHEST_SLOTS):
		var sl: Dictionary = slots[i] if i < slots.size() else {}
		var tier := int(sl.get("tier", 0))
		var status := str(sl.get("status", "idle"))
		var rem := int(sl.get("finish_unix", 0)) - now if status == "opening" else 0
		var is_glow := (tier > 0 and (status == "idle" or (status == "opening" and rem <= 0)))

		var card := PanelContainer.new()
		card.size_flags_horizontal = Control.SIZE_EXPAND_FILL
		card.size_flags_vertical = Control.SIZE_EXPAND_FILL
		card.custom_minimum_size = Vector2(148, 178)
		card.clip_contents = true
		card.add_theme_stylebox_override("panel", NauticalUI.panel_slot(is_glow))
		_chest_grid.add_child(card)

		var v := VBoxContainer.new()
		v.alignment = BoxContainer.ALIGNMENT_CENTER
		v.add_theme_constant_override("separation", 6)
		card.add_child(v)

		if sl.is_empty():
			var empty_ic := Label.new()
			empty_ic.text = "+"
			empty_ic.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
			empty_ic.add_theme_font_override("font", ProceduralArt.get_font_extrabold())
			empty_ic.add_theme_font_size_override("font_size", 38)
			empty_ic.add_theme_color_override("font_color", Color(0.45, 0.65, 0.75, 0.45))
			v.add_child(empty_ic)
			var el := Label.new()
			el.text = "Slot %d\nTrống" % (i + 1)
			el.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
			el.add_theme_font_size_override("font_size", 11)
			el.add_theme_color_override("font_color", Color("#7c9dad"))
			v.add_child(el)
			continue

		var ch_ic := TextureRect.new()
		ch_ic.texture = NauticalUI.get_chest_tex(tier)
		ch_ic.custom_minimum_size = Vector2(0, 96)
		ch_ic.size_flags_horizontal = Control.SIZE_EXPAND_FILL
		ch_ic.size_flags_vertical = Control.SIZE_EXPAND_FILL
		ch_ic.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
		ch_ic.stretch_mode = TextureRect.STRETCH_KEEP_ASPECT_CENTERED
		v.add_child(ch_ic)

		if status == "opening":
			if rem <= 0:
				var btn := Button.new()
				btn.text = "NHẬN"
				btn.custom_minimum_size = Vector2(118, 36)
				NauticalUI.style_gold_btn(btn, 15)
				var si := i
				btn.pressed.connect(func():
					var res := EconomyService.claim_chest(si)
					_show_toast(str(res["msg"]))
				)
				v.add_child(btn)
			else:
				var gem_cost := EconomyService.get_chest_skip_gem_cost(i)
				var skip_b := Button.new()
				skip_b.text = "%s  •  >> %d KC" % [GameData.format_duration(rem), gem_cost]
				skip_b.custom_minimum_size = Vector2(124, 34)
				skip_b.add_theme_stylebox_override("normal", NauticalUI.panel_well(Color("#476b7d"), 8, 4))
				skip_b.add_theme_font_override("font", ProceduralArt.get_font_bold())
				skip_b.add_theme_font_size_override("font_size", 11)
				skip_b.add_theme_color_override("font_color", NauticalUI.COL_TEXT)
				var si := i
				skip_b.pressed.connect(func():
					var res := EconomyService.skip_chest_with_gems(si)
					_show_toast(str(res["msg"]))
				)
				v.add_child(skip_b)
		else:
			var open_b := Button.new()
			open_b.text = "MỞ"
			open_b.custom_minimum_size = Vector2(118, 36)
			NauticalUI.style_cyan_btn(open_b, 15)
			var si := i
			open_b.pressed.connect(func():
				var res := EconomyService.start_opening_chest(si)
				_show_toast(str(res["msg"]))
			)
			v.add_child(open_b)

func _draw() -> void:
	# Deep nautical slate backdrop surrounding left chests & right aquarium frame
	draw_rect(Rect2(0, 0, size.x, size.y), Color("#0c202d"), true)
	draw_rect(Rect2(0, 0, size.x, size.y * 0.55), Color(0.11, 0.28, 0.38, 0.45), true)

func _draw_aquarium() -> void:
	var w := _tank_clip.size.x
	var h := _tank_clip.size.y
	if _bg_tex:
		_tank_clip.draw_texture_rect(_bg_tex, Rect2(0, 0, w, h), false)
		_tank_clip.draw_rect(Rect2(0, 0, w, h), Color(0.01, 0.08, 0.14, 0.14), true)
	else:
		_tank_clip.draw_rect(Rect2(0, 0, w, h), Color("#093f56"), true)

	# Sunlit volumetric god-rays inside aquarium viewport
	for i in range(4):
		var rx := w * (0.18 + i * 0.22) + sin(_t * 0.45 + i) * 18.0
		var ray := PackedVector2Array([
			Vector2(rx - 18, 0), Vector2(rx + 42, 0),
			Vector2(rx + 128, h), Vector2(rx + 28, h),
		])
		_tank_clip.draw_colored_polygon(ray, Color(0.92, 0.99, 1.0, 0.06))

	# Rising aquarium bubbles
	for b in _bubbles:
		_tank_clip.draw_circle(Vector2(b[0] * w, b[1] * h), b[2], Color(0.86, 0.98, 1.0, 0.34))

	# Hero swimming player fish (uniform 256x256 PNG scaled generously in center!)
	var fish := SaveManager.get_selected_fish_data()
	var eff := EconomyService.get_player_effective_stats()
	var fx := w * 0.50 + sin(_t * 0.85) * 24.0
	var fy := h * 0.54 + cos(_t * 1.2) * 12.0
	ProceduralArt.draw_player_fish(
		_tank_clip, Vector2(fx, fy), 2.55, int(fish.get("tier", 0)),
		str(fish.get("archetype", "Cân Bằng")), _t, sin(_t * 1.05) * 0.04,
		int(eff["min_star_all_6"]), 0.0, str(fish.get("id", "P0-01"))
	)
