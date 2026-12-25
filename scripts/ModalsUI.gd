class_name ModalsUI
extends PanelContainer
## All 13 Modal Screens redesigned to match the user's bronze-gold nautical design sheets:
## Image 2: Trang bị (6-slot radial fish paper-doll + 4 SET + ĐÁ ĐÚC T1-T7 + 15★ shield bar) & Rèn
## Image 3: Cửa hàng, Nhiệm vụ, Thư, Cài đặt, Bảng xếp hạng, Kênh chat, Bang Hội, Danh Hiệu, Bộ Sưu Tập, Cá, Sự kiện

signal closed
signal status_toast(msg: String)

var _title_lbl: Label
var _hdr_ic: TextureRect
var _body_box: VBoxContainer
var _current_feature := ""
var _forge_tab := 0
var _fish_filter_tier := -1
var _fish_selected_id := "P0-01"
var _quest_tab := 0
var _craft_tier := 1
var _craft_set_idx := 0
var _chat_channel := "Thế Giới"
var _selected_eq_slot := "weapon"

func _init() -> void:
	visible = false
	add_theme_stylebox_override("panel", NauticalUI.panel_bronze(16.0))
	var root := VBoxContainer.new()
	root.add_theme_constant_override("separation", 10)
	add_child(root)

	# Ornate bronze-rimmed header ribbon + red close X
	var hdr_pc := PanelContainer.new()
	var hs := StyleBoxFlat.new()
	hs.bg_color = Color("#133749")
	hs.border_color = NauticalUI.COL_BRONZE
	hs.set_border_width_all(2)
	hs.set_corner_radius_all(12)
	hs.content_margin_left = 12
	hs.content_margin_right = 8
	hs.content_margin_top = 6
	hs.content_margin_bottom = 6
	hdr_pc.add_theme_stylebox_override("panel", hs)
	root.add_child(hdr_pc)

	var hdr := HBoxContainer.new()
	hdr.add_theme_constant_override("separation", 10)
	hdr_pc.add_child(hdr)

	_hdr_ic = TextureRect.new()
	_hdr_ic.name = "HeaderIcon"
	_hdr_ic.custom_minimum_size = Vector2(36, 36)
	_hdr_ic.expand_mode = TextureRect.EXPAND_FIT_WIDTH_PROPORTIONAL
	_hdr_ic.stretch_mode = TextureRect.STRETCH_KEEP_ASPECT_CENTERED
	hdr.add_child(_hdr_ic)

	_title_lbl = Label.new()
	_title_lbl.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	ProceduralArt.style_arcade_label(_title_lbl, 22, Color("#fde047"), 4, true)
	hdr.add_child(_title_lbl)

	var close_btn := Button.new()
	close_btn.text = "X"
	close_btn.custom_minimum_size = Vector2(40, 34)
	NauticalUI.style_red_btn(close_btn, 16)
	close_btn.pressed.connect(func():
		visible = false
		closed.emit()
	)
	hdr.add_child(close_btn)

	var scroll := ScrollContainer.new()
	scroll.size_flags_vertical = Control.SIZE_EXPAND_FILL
	scroll.horizontal_scroll_mode = ScrollContainer.SCROLL_MODE_DISABLED
	root.add_child(scroll)

	_body_box = VBoxContainer.new()
	_body_box.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	_body_box.add_theme_constant_override("separation", 10)
	scroll.add_child(_body_box)

func open_feature(feature_name: String) -> void:
	_current_feature = feature_name
	_title_lbl.text = feature_name.to_upper()
	_hdr_ic.texture = NauticalUI.get_nav_icon(feature_name)
	if feature_name == "Cá":
		_fish_selected_id = str(SaveManager.state.get("selected_fish", "P0-01"))
	visible = true
	refresh()

func refresh() -> void:
	for c in _body_box.get_children():
		c.queue_free()
	match _current_feature:
		"Rèn": _build_forge()
		"Trang bị": _build_equipment()
		"Cá": _build_fish_roster()
		"Cửa hàng": _build_shop()
		"Nhiệm vụ": _build_quests()
		"Thư": _build_mail()
		"Bảng xếp hạng": _build_leaderboard()
		"Kênh chat": _build_chat()
		"Bang Hội": _build_guild()
		"Danh Hiệu": _build_titles()
		"Bộ Sưu Tập": _build_collection()
		"Sự kiện": _build_events()
		"Cài đặt": _build_settings()

func _add_info(txt: String, col := Color("#e8dfd0"), sz := 13, parent: Node = null) -> Label:
	var l := Label.new()
	l.text = txt
	l.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	l.add_theme_font_override("font", ProceduralArt.get_font_semibold())
	l.add_theme_font_size_override("font_size", sz)
	l.add_theme_color_override("font_color", col)
	(parent if parent else _body_box).add_child(l)
	return l

func _make_row_panel(parent: Node = null, border := Color("#466c7e")) -> HBoxContainer:
	var pc := PanelContainer.new()
	pc.add_theme_stylebox_override("panel", NauticalUI.panel_well(border, 10, 8))
	(parent if parent else _body_box).add_child(pc)
	var h := HBoxContainer.new()
	h.add_theme_constant_override("separation", 10)
	h.alignment = BoxContainer.ALIGNMENT_CENTER
	pc.add_child(h)
	return h

func _make_section_card(title: String, parent: Node) -> VBoxContainer:
	var pc := PanelContainer.new()
	pc.add_theme_stylebox_override("panel", NauticalUI.panel_bronze(10.0))
	pc.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	parent.add_child(pc)
	var v := VBoxContainer.new()
	v.add_theme_constant_override("separation", 8)
	pc.add_child(v)
	var hdr_c := CenterContainer.new()
	hdr_c.add_child(NauticalUI.make_section_banner(title))
	v.add_child(hdr_c)
	return v

# =========================================================================
# 1. TRANG BỊ — Exact match to Image 2 (6-slot radial + 4 SET + T1-T7 + 15★)
# =========================================================================
func _build_equipment() -> void:
	var eff := EconomyService.get_player_effective_stats()
	var equipped: Dictionary = SaveManager.state["equipped_gear"]
	var stars: Dictionary = SaveManager.state["slot_stars"]

	var top_split := HBoxContainer.new()
	top_split.add_theme_constant_override("separation", 14)
	_body_box.add_child(top_split)

	# LEFT: Radial 6-slot Fish Paper-Doll
	var left_v := _make_section_card("TRANG BỊ • 6 Ô", top_split)
	left_v.get_parent().custom_minimum_size = Vector2(460, 0)

	var grid := GridContainer.new()
	grid.columns = 3
	grid.add_theme_constant_override("h_separation", 10)
	grid.add_theme_constant_override("v_separation", 10)
	left_v.add_child(grid)

	# 3x3 layout matching Image 2:
	# [weapon] [head]   [eye]
	# [armor]  [FISH]   [tail]
	# [empty]  [relic]  [empty]
	var cells := ["weapon", "head", "eye", "armor", "FISH", "tail", "", "relic", ""]
	var short_labels := {"head": "MÃO", "weapon": "VŨ KHÍ", "eye": "NGỌC", "armor": "GIÁP", "tail": "VÂY", "relic": "ẤN"}
	for ck in cells:
		if ck == "":
			grid.add_child(Control.new())
		elif ck == "FISH":
			var fc := CenterContainer.new()
			fc.custom_minimum_size = Vector2(128, 128)
			var sil := TextureRect.new()
			sil.texture = NauticalUI.get_tex("fish_silhouette_glow")
			sil.custom_minimum_size = Vector2(120, 100)
			sil.expand_mode = TextureRect.EXPAND_FIT_WIDTH_PROPORTIONAL
			sil.stretch_mode = TextureRect.STRETCH_KEEP_ASPECT_CENTERED
			fc.add_child(sil)
			grid.add_child(fc)
		else:
			var sk: String = ck
			var st := int(stars.get(sk, 0))
			var pid := str(equipped.get(sk, ""))
			var selected := (_selected_eq_slot == sk)
			var slot_btn := Button.new()
			slot_btn.custom_minimum_size = Vector2(126, 108)
			slot_btn.add_theme_stylebox_override("normal", NauticalUI.panel_slot(selected, GameData.get_tier_color(int(GameData.get_piece(pid).get("tier", 1))) if (not pid.is_empty() and not selected) else Color(0, 0, 0, 0)))
			slot_btn.pressed.connect(func():
				_selected_eq_slot = sk
				refresh()
			)
			var sv := VBoxContainer.new()
			sv.set_anchors_preset(Control.PRESET_FULL_RECT)
			sv.alignment = BoxContainer.ALIGNMENT_CENTER
			sv.mouse_filter = Control.MOUSE_FILTER_IGNORE
			sv.add_theme_constant_override("separation", 2)
			slot_btn.add_child(sv)
			var slbl := Label.new()
			slbl.text = str(short_labels.get(sk, sk.to_upper()))
			slbl.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
			slbl.mouse_filter = Control.MOUSE_FILTER_IGNORE
			ProceduralArt.style_arcade_label(slbl, 10, Color("#f2e4c7"), 2, true)
			sv.add_child(slbl)
			var sic := TextureRect.new()
			sic.texture = NauticalUI.get_slot_tex(sk)
			sic.custom_minimum_size = Vector2(56, 56)
			sic.expand_mode = TextureRect.EXPAND_FIT_WIDTH_PROPORTIONAL
			sic.stretch_mode = TextureRect.STRETCH_KEEP_ASPECT_CENTERED
			sic.mouse_filter = Control.MOUSE_FILTER_IGNORE
			sv.add_child(sic)
			var star_pill := Label.new()
			star_pill.text = "+%d SAO" % st
			star_pill.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
			star_pill.mouse_filter = Control.MOUSE_FILTER_IGNORE
			ProceduralArt.style_arcade_label(star_pill, 11, Color("#fde047"), 2, true)
			sv.add_child(star_pill)
			grid.add_child(slot_btn)

	# Selected slot stats bar
	var spid := str(equipped.get(_selected_eq_slot, ""))
	var sinfo := "Trống — Chọn món bên dưới để mặc" if spid.is_empty() else "%s (B%d • PR %s)" % [
		str(GameData.get_piece(spid).get("name", spid)),
		int(GameData.get_piece(spid).get("tier", 1)),
		GameData.format_num(int(GameData.get_piece(spid).get("power", 0))),
	]
	_add_info("Ô [%s]: %s" % [GameData.SLOT_LABELS[_selected_eq_slot], sinfo], Color("#fde047"), 12, left_v)
	_add_info("Lực chiến: %s • HP %s • ATK %s • DEF %s • CRIT %.1f%% • Cộng hưởng %d Sao (+%d%%)" % [
		GameData.format_num(int(eff["power"])), GameData.format_num(int(eff["hp"])),
		GameData.format_num(int(eff["atk"])), GameData.format_num(int(eff["def"])),
		float(eff["crit"]), int(eff["min_star_all_6"]), int(eff["resonance_pct"]),
	], Color("#9be8ff"), 12, left_v)

	# RIGHT: 3 stacked Image-2 panels (4 SET | ĐÁ ĐÚC T1-T7 | NÂNG SAO)
	var right_v := VBoxContainer.new()
	right_v.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	right_v.add_theme_constant_override("separation", 10)
	top_split.add_child(right_v)

	# Box 1: 4 SET crests
	var set_card := _make_section_card("4 SET", right_v)
	var set_row := HBoxContainer.new()
	set_row.alignment = BoxContainer.ALIGNMENT_CENTER
	set_row.add_theme_constant_override("separation", 10)
	set_card.add_child(set_row)
	var set_names := ["SET A\nBão Biển", "SET B\nCuồng Sát", "SET C\nThành Lũy", "SET D\nLôi Thần"]
	for i in range(4):
		var sb := Button.new()
		sb.custom_minimum_size = Vector2(98, 92)
		sb.add_theme_stylebox_override("normal", NauticalUI.panel_slot(_craft_set_idx == i))
		var si := i
		sb.pressed.connect(func():
			_craft_set_idx = si
			_forge_tab = 1
			open_feature("Rèn")
		)
		var sv := VBoxContainer.new()
		sv.set_anchors_preset(Control.PRESET_FULL_RECT)
		sv.alignment = BoxContainer.ALIGNMENT_CENTER
		sv.mouse_filter = Control.MOUSE_FILTER_IGNORE
		sb.add_child(sv)
		var ic := TextureRect.new()
		ic.texture = NauticalUI.get_set_badge_tex(i)
		ic.custom_minimum_size = Vector2(54, 54)
		ic.expand_mode = TextureRect.EXPAND_FIT_WIDTH_PROPORTIONAL
		ic.stretch_mode = TextureRect.STRETCH_KEEP_ASPECT_CENTERED
		ic.mouse_filter = Control.MOUSE_FILTER_IGNORE
		sv.add_child(ic)
		var sl := Label.new()
		sl.text = set_names[i]
		sl.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
		sl.mouse_filter = Control.MOUSE_FILTER_IGNORE
		sl.add_theme_font_size_override("font_size", 9)
		sl.add_theme_color_override("font_color", NauticalUI.COL_TEXT)
		sv.add_child(sl)
		set_row.add_child(sb)

	# Box 2: ĐÁ ĐÚC T1-T7 chain (10->1 & 50=1)
	var st_card := _make_section_card("ĐÁ ĐÚC T1–T7", right_v)
	var st_row := HBoxContainer.new()
	st_row.alignment = BoxContainer.ALIGNMENT_CENTER
	st_row.add_theme_constant_override("separation", 3)
	st_card.add_child(st_row)
	for t in range(1, 8):
		var sv := VBoxContainer.new()
		sv.alignment = BoxContainer.ALIGNMENT_CENTER
		var ic := TextureRect.new()
		ic.texture = NauticalUI.get_stone_tex(t)
		ic.custom_minimum_size = Vector2(36, 36)
		ic.expand_mode = TextureRect.EXPAND_FIT_WIDTH_PROPORTIONAL
		ic.stretch_mode = TextureRect.STRETCH_KEEP_ASPECT_CENTERED
		sv.add_child(ic)
		var tl := Label.new()
		tl.text = "T%d\n%d" % [t, SaveManager.get_stones(t)]
		tl.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
		tl.add_theme_font_size_override("font_size", 10)
		tl.add_theme_color_override("font_color", GameData.get_tier_color(t))
		sv.add_child(tl)
		st_row.add_child(sv)
		if t < 7:
			var arr := Label.new()
			arr.text = "→\n10:1"
			arr.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
			arr.add_theme_font_size_override("font_size", 8)
			arr.add_theme_color_override("font_color", NauticalUI.COL_MUTED)
			st_row.add_child(arr)
	var craft_go := Button.new()
	craft_go.text = "50 ĐÁ = 1 MÓN (MỞ RÈN)"
	craft_go.custom_minimum_size = Vector2(0, 34)
	NauticalUI.style_cyan_btn(craft_go, 12)
	craft_go.pressed.connect(func():
		_forge_tab = 1
		open_feature("Rèn")
	)
	st_card.add_child(craft_go)

	# Box 3: NÂNG SAO 15★ Shield Bar + Gold NÂNG CẤP
	var star_card := _make_section_card("NÂNG SAO • %s" % GameData.SLOT_LABELS[_selected_eq_slot].to_upper(), right_v)
	var cur_st := int(stars.get(_selected_eq_slot, 0))
	var sr := HBoxContainer.new()
	sr.add_theme_constant_override("separation", 10)
	star_card.add_child(sr)
	var bar_w := NauticalUI.make_star_progress_bar(cur_st)
	bar_w.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	sr.add_child(bar_w)
	var up_b := Button.new()
	up_b.text = "MAX" if cur_st >= 15 else "NÂNG CẤP"
	up_b.disabled = cur_st >= 15
	up_b.custom_minimum_size = Vector2(118, 52)
	NauticalUI.style_gold_btn(up_b, 14)
	var slot_copy := _selected_eq_slot
	up_b.pressed.connect(func():
		var res := EconomyService.enhance_slot(slot_copy)
		status_toast.emit(str(res["msg"]))
		refresh()
	)
	sr.add_child(up_b)
	if cur_st < 15:
		var nr := GameData.get_star_row(cur_st + 1)
		_add_info("Tỉ lệ: %d%%  •  Phí: %s Vàng  •  Mốc an toàn: 3 / 6 / 9 / 12 Sao" % [int(nr["successRatePct"]), GameData.format_num(int(nr["goldPerTry"]))], NauticalUI.COL_MUTED, 11, star_card)

	# Bottom: Kho trang bị
	var inv_card := _make_section_card("KHO TRANG BỊ (%d MÓN)" % SaveManager.state["inventory_gear"].size(), _body_box)
	var inv: Array = SaveManager.state["inventory_gear"]
	if inv.is_empty():
		_add_info("Kho trống — Mở rương hoặc đúc ở Rèn để nhận trang bị mới!", NauticalUI.COL_MUTED, 12, inv_card)
	for i in range(inv.size()):
		var p := GameData.get_piece(str(inv[i]))
		if p.is_empty():
			continue
		var row := _make_row_panel(inv_card, GameData.get_tier_color(int(p["tier"])))
		var sic := TextureRect.new()
		sic.texture = NauticalUI.get_slot_tex(str(p["slot"]))
		sic.custom_minimum_size = Vector2(36, 36)
		sic.expand_mode = TextureRect.EXPAND_FIT_WIDTH_PROPORTIONAL
		sic.stretch_mode = TextureRect.STRETCH_KEEP_ASPECT_CENTERED
		row.add_child(sic)
		var l := Label.new()
		l.size_flags_horizontal = Control.SIZE_EXPAND_FILL
		l.text = "%s (B%d • %s • PR %s)" % [p["name"], int(p["tier"]), p["slotLabel"], GameData.format_num(int(p["power"]))]
		l.add_theme_color_override("font_color", GameData.get_tier_color(int(p["tier"])))
		row.add_child(l)
		var eb := Button.new()
		eb.text = "MẶC"
		eb.custom_minimum_size = Vector2(82, 34)
		NauticalUI.style_green_btn(eb, 13)
		var idx := i
		eb.pressed.connect(func():
			var res := EconomyService.equip_gear_index(idx)
			status_toast.emit(str(res["msg"]))
			refresh()
		)
		row.add_child(eb)

# =========================================================================
# 2. RÈN — Image 2 & Image 3 Card 2 (Anvil + 10->1 + 50->1 + Salvage + 15★)
# =========================================================================
func _build_forge() -> void:
	var tab_bar := HBoxContainer.new()
	tab_bar.alignment = BoxContainer.ALIGNMENT_CENTER
	tab_bar.add_theme_constant_override("separation", 10)
	_body_box.add_child(tab_bar)
	var tabs := ["CƯỜNG HÓA 15 SAO", "GHÉP ĐÁ & ĐÚC 50→1", "PHÂN GIẢI (5–10 ĐÁ)"]
	for i in range(tabs.size()):
		var b := Button.new()
		b.text = tabs[i]
		b.custom_minimum_size = Vector2(190, 38)
		NauticalUI.style_tab_btn(b, _forge_tab == i, 13)
		var idx := i
		b.pressed.connect(func():
			_forge_tab = idx
			refresh()
		)
		tab_bar.add_child(b)

	if _forge_tab == 0:
		var split := HBoxContainer.new()
		split.add_theme_constant_override("separation", 14)
		_body_box.add_child(split)
		var anvil_c := _make_section_card("LÒ RÈN CỔ ĐẠI", split)
		anvil_c.get_parent().custom_minimum_size = Vector2(260, 0)
		var aic := TextureRect.new()
		aic.texture = NauticalUI.get_tex("anvil_forge")
		aic.custom_minimum_size = Vector2(140, 140)
		aic.expand_mode = TextureRect.EXPAND_FIT_WIDTH_PROPORTIONAL
		aic.stretch_mode = TextureRect.STRETCH_KEEP_ASPECT_CENTERED
		anvil_c.add_child(aic)
		var stats := EconomyService.get_player_effective_stats()
		_add_info("Cộng hưởng 6 ô: %d Sao → +%d%% sức mạnh!\nMốc khóa an toàn: 3, 6, 9, 12 Sao." % [int(stats["min_star_all_6"]), int(stats["resonance_pct"])], Color("#fde047"), 12, anvil_c)

		var list_c := _make_section_card("6 Ô TRANG BỊ", split)
		var slot_stars: Dictionary = SaveManager.state["slot_stars"]
		for sk in GameData.SLOT_KEYS:
			var st := int(slot_stars.get(sk, 0))
			var row := _make_row_panel(list_c)
			var ic := TextureRect.new()
			ic.texture = NauticalUI.get_slot_tex(sk)
			ic.custom_minimum_size = Vector2(40, 40)
			ic.expand_mode = TextureRect.EXPAND_FIT_WIDTH_PROPORTIONAL
			ic.stretch_mode = TextureRect.STRETCH_KEEP_ASPECT_CENTERED
			row.add_child(ic)
			var lbl := Label.new()
			lbl.size_flags_horizontal = Control.SIZE_EXPAND_FILL
			lbl.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
			if st >= 15:
				lbl.text = "%s — TỐI ĐA 15 SAO (+230%%)" % GameData.SLOT_LABELS[sk]
			else:
				var next_r := GameData.get_star_row(st + 1)
				var safe_note := " [An toàn]" if (st in GameData.SAFE_FLOORS) else ""
				lbl.text = "%s: %d → %d Sao  |  %d%%  |  %s Vàng%s" % [GameData.SLOT_LABELS[sk], st, st + 1, int(next_r["successRatePct"]), GameData.format_num(int(next_r["goldPerTry"])), safe_note]
			row.add_child(lbl)
			if st < 15:
				var up_btn := Button.new()
				up_btn.text = "NÂNG CẤP"
				up_btn.custom_minimum_size = Vector2(114, 38)
				NauticalUI.style_gold_btn(up_btn, 13)
				var slot_copy := sk
				up_btn.pressed.connect(func():
					var res := EconomyService.enhance_slot(slot_copy)
					status_toast.emit(str(res["msg"]))
					refresh()
				)
				row.add_child(up_btn)
	elif _forge_tab == 1:
		var merge_c := _make_section_card("GHÉP ĐÁ HẢI TINH (10 → 1)", _body_box)
		var st_row := HFlowContainer.new()
		st_row.add_theme_constant_override("h_separation", 8)
		st_row.add_theme_constant_override("v_separation", 8)
		merge_c.add_child(st_row)
		for t in range(1, 8):
			var box := PanelContainer.new()
			box.add_theme_stylebox_override("panel", NauticalUI.panel_well(GameData.get_tier_color(t), 10, 6))
			var bv := VBoxContainer.new()
			bv.alignment = BoxContainer.ALIGNMENT_CENTER
			box.add_child(bv)
			var ic := TextureRect.new()
			ic.texture = NauticalUI.get_stone_tex(t)
			ic.custom_minimum_size = Vector2(40, 40)
			ic.expand_mode = TextureRect.EXPAND_FIT_WIDTH_PROPORTIONAL
			ic.stretch_mode = TextureRect.STRETCH_KEEP_ASPECT_CENTERED
			bv.add_child(ic)
			var tl := Label.new()
			tl.text = "B%d: %d" % [t, SaveManager.get_stones(t)]
			tl.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
			tl.add_theme_font_size_override("font_size", 11)
			bv.add_child(tl)
			if t < 7:
				var mb := Button.new()
				mb.text = "10→B%d" % (t + 1)
				NauticalUI.style_cyan_btn(mb, 11)
				var tt: int = int(t)
				mb.pressed.connect(func():
					var res := EconomyService.merge_stones(tt, 1)
					status_toast.emit(str(res["msg"]))
					refresh()
				)
				bv.add_child(mb)
			st_row.add_child(box)

		var craft_c := _make_section_card("ĐÚC TRANG BỊ CHỌN LỌC (50 ĐÁ = 1 MÓN)", _body_box)
		var tier_bar := HFlowContainer.new()
		tier_bar.add_theme_constant_override("h_separation", 6)
		craft_c.add_child(tier_bar)
		for t in range(1, 8):
			var tb := Button.new()
			tb.text = "Bậc %d" % t
			NauticalUI.style_tab_btn(tb, _craft_tier == t, 12)
			var tt: int = int(t)
			tb.pressed.connect(func():
				_craft_tier = tt
				_craft_set_idx = 0
				refresh()
			)
			tier_bar.add_child(tb)

		var sets := GameData.get_sets_for_tier(_craft_tier)
		var set_bar := HFlowContainer.new()
		set_bar.add_theme_constant_override("h_separation", 8)
		craft_c.add_child(set_bar)
		for i in range(sets.size()):
			var sb := Button.new()
			sb.text = str(sets[i]["archetypeLabel"])
			sb.icon = NauticalUI.get_set_badge_tex(i)
			sb.expand_icon = true
			sb.custom_minimum_size = Vector2(142, 42)
			NauticalUI.style_tab_btn(sb, _craft_set_idx == i, 12)
			var si := i
			sb.pressed.connect(func():
				_craft_set_idx = si
				refresh()
			)
			set_bar.add_child(sb)

		if _craft_set_idx < sets.size():
			var sel_set: Dictionary = sets[_craft_set_idx]
			_add_info("%s (PR %s) — %s | %s" % [sel_set["name"], GameData.format_num(int(sel_set["totalPower"])), sel_set["bonus2"], sel_set["bonus4"]], Color("#9be8ff"), 12, craft_c)
			var pgrid := GridContainer.new()
			pgrid.columns = 2
			pgrid.add_theme_constant_override("h_separation", 8)
			pgrid.add_theme_constant_override("v_separation", 8)
			craft_c.add_child(pgrid)
			for p in GameData.get_pieces_for_set(str(sel_set["id"])):
				var row := _make_row_panel(pgrid, GameData.get_tier_color(_craft_tier))
				row.get_parent().size_flags_horizontal = Control.SIZE_EXPAND_FILL
				var ic := TextureRect.new()
				ic.texture = NauticalUI.get_slot_tex(str(p["slot"]))
				ic.custom_minimum_size = Vector2(36, 36)
				ic.expand_mode = TextureRect.EXPAND_FIT_WIDTH_PROPORTIONAL
				ic.stretch_mode = TextureRect.STRETCH_KEEP_ASPECT_CENTERED
				row.add_child(ic)
				var l := Label.new()
				l.size_flags_horizontal = Control.SIZE_EXPAND_FILL
				l.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
				l.text = "%s\nPR %s • 50 Đá B%d" % [p["name"], GameData.format_num(int(p["power"])), _craft_tier]
				l.add_theme_font_size_override("font_size", 11)
				row.add_child(l)
				var cb := Button.new()
				cb.text = "ĐÚC"
				cb.custom_minimum_size = Vector2(72, 36)
				NauticalUI.style_gold_btn(cb, 12)
				var pid := str(p["id"])
				cb.pressed.connect(func():
					var res := EconomyService.craft_piece_deterministic(pid)
					status_toast.emit(str(res["msg"]))
					refresh()
				)
				row.add_child(cb)
	else:
		var sal_c := _make_section_card("PHÂN GIẢI ĐỒ DƯ (B1=5 .. B7=10 ĐÁ)", _body_box)
		var inv: Array = SaveManager.state["inventory_gear"]
		if inv.is_empty():
			_add_info("Túi trang bị đang trống. Mở rương hoặc đi săn Boss để nhặt thêm!", NauticalUI.COL_MUTED, 13, sal_c)
		for i in range(inv.size()):
			var p := GameData.get_piece(str(inv[i]))
			if p.is_empty():
				continue
			var t := int(p["tier"])
			var row := _make_row_panel(sal_c, GameData.get_tier_color(t))
			var ic := TextureRect.new()
			ic.texture = NauticalUI.get_slot_tex(str(p["slot"]))
			ic.custom_minimum_size = Vector2(36, 36)
			ic.expand_mode = TextureRect.EXPAND_FIT_WIDTH_PROPORTIONAL
			ic.stretch_mode = TextureRect.STRETCH_KEEP_ASPECT_CENTERED
			row.add_child(ic)
			var l := Label.new()
			l.size_flags_horizontal = Control.SIZE_EXPAND_FILL
			l.text = "%s (B%d • %s) → +%d Đá B%d" % [p["name"], t, p["slotLabel"], GameData.get_salvage_yield(t), t]
			row.add_child(l)
			var sb := Button.new()
			sb.text = "PHÂN GIẢI"
			NauticalUI.style_red_btn(sb, 12)
			var idx := i
			sb.pressed.connect(func():
				var res := EconomyService.salvage_gear_index(idx)
				status_toast.emit(str(res["msg"]))
				refresh()
			)
			row.add_child(sb)

# =========================================================================
# 3. CÁ — Image 3 Card 11 (2-col Pokédex: 4-col grid | Featured preview card)
# =========================================================================
func _build_fish_roster() -> void:
	var bar := HFlowContainer.new()
	bar.add_theme_constant_override("h_separation", 6)
	bar.add_theme_constant_override("v_separation", 6)
	_body_box.add_child(bar)
	for t in [-1, 0, 1, 2, 3, 4, 5, 6, 7]:
		var b := Button.new()
		b.text = "Tất cả" if t == -1 else "B%d" % t
		NauticalUI.style_tab_btn(b, _fish_filter_tier == t, 12)
		var tt: int = int(t)
		b.pressed.connect(func():
			_fish_filter_tier = tt
			refresh()
		)
		bar.add_child(b)

	var split := HBoxContainer.new()
	split.add_theme_constant_override("separation", 14)
	_body_box.add_child(split)

	var grid_pc := PanelContainer.new()
	grid_pc.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	grid_pc.add_theme_stylebox_override("panel", NauticalUI.panel_well(NauticalUI.COL_BRONZE, 12, 10))
	split.add_child(grid_pc)

	var grid := GridContainer.new()
	grid.columns = 4
	grid.add_theme_constant_override("h_separation", 8)
	grid.add_theme_constant_override("v_separation", 8)
	grid_pc.add_child(grid)

	var sel_id := str(SaveManager.state.get("selected_fish", "P0-01"))
	var featured: Dictionary = GameData.get_fish(_fish_selected_id)
	for f in GameData.player_fish:
		if _fish_filter_tier != -1 and int(f["tier"]) != _fish_filter_tier:
			continue
		var fid := str(f["id"])
		var owned := SaveManager.is_fish_owned(fid)
		var tile := Button.new()
		tile.custom_minimum_size = Vector2(124, 118)
		var active := (fid == _fish_selected_id)
		tile.add_theme_stylebox_override("normal", NauticalUI.panel_slot(active, GameData.get_tier_color(int(f["tier"])) if not active else Color(0, 0, 0, 0)))
		tile.pressed.connect(func():
			_fish_selected_id = fid
			refresh()
		)
		var tv := VBoxContainer.new()
		tv.set_anchors_preset(Control.PRESET_FULL_RECT)
		tv.alignment = BoxContainer.ALIGNMENT_CENTER
		tv.mouse_filter = Control.MOUSE_FILTER_IGNORE
		tv.add_theme_constant_override("separation", 2)
		tile.add_child(tv)
		var badge := Label.new()
		badge.text = ("CÓ • B%d" if owned else "KHÓA • B%d") % int(f["tier"])
		badge.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
		badge.mouse_filter = Control.MOUSE_FILTER_IGNORE
		badge.add_theme_font_size_override("font_size", 10)
		badge.add_theme_color_override("font_color", Color("#86efac") if owned else GameData.get_tier_color(int(f["tier"])))
		tv.add_child(badge)
		var ftex := TextureRect.new()
		ftex.texture = ProceduralArt.get_fish_texture(fid, false)
		ftex.custom_minimum_size = Vector2(68, 68)
		ftex.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
		ftex.stretch_mode = TextureRect.STRETCH_KEEP_ASPECT_CENTERED
		ftex.mouse_filter = Control.MOUSE_FILTER_IGNORE
		ftex.modulate = Color.WHITE if owned else Color(0.75, 0.80, 0.85, 0.90)
		tv.add_child(ftex)
		var nl := Label.new()
		nl.text = str(f["name"])
		nl.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
		nl.text_overrun_behavior = TextServer.OVERRUN_TRIM_ELLIPSIS
		nl.mouse_filter = Control.MOUSE_FILTER_IGNORE
		nl.add_theme_font_size_override("font_size", 9)
		nl.add_theme_color_override("font_color", NauticalUI.COL_TEXT)
		tv.add_child(nl)
		grid.add_child(tile)

	# RIGHT: Featured Preview Card matching Image 3!
	var prev_v := _make_section_card("BẬC %d • %s" % [int(featured["tier"]), str(featured["archetype"]).to_upper()], split)
	prev_v.get_parent().custom_minimum_size = Vector2(310, 0)
	var ptex := TextureRect.new()
	ptex.texture = ProceduralArt.get_fish_texture(str(featured["id"]), false)
	ptex.custom_minimum_size = Vector2(126, 126)
	ptex.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
	ptex.stretch_mode = TextureRect.STRETCH_KEEP_ASPECT_CENTERED
	prev_v.add_child(ptex)
	var fnl := Label.new()
	fnl.text = str(featured["name"])
	fnl.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	ProceduralArt.style_arcade_label(fnl, 18, GameData.get_tier_color(int(featured["tier"])), 3, true)
	prev_v.add_child(fnl)
	var st_box := PanelContainer.new()
	st_box.add_theme_stylebox_override("panel", NauticalUI.panel_well(Color("#3a6375"), 8, 8))
	prev_v.add_child(st_box)
	_add_info("Lực chiến: %s\nHP: %s   •   ATK: %s\nDEF: %s   •   SPD: %d\nCRIT: %.1f%%   •   NÉ: %.1f%%" % [
		GameData.format_num(int(featured["power"])),
		GameData.format_num(int(featured["hp"])), GameData.format_num(int(featured["atk"])),
		GameData.format_num(int(featured["def"])), int(featured["spd"]),
		float(featured["crit"]), float(featured["dodge"]),
	], NauticalUI.COL_TEXT, 12, st_box)
	_add_info("Nội tại — %s:\n%s" % [featured["passiveName"], featured["passiveDesc"]], Color("#9be8ff"), 12, prev_v)

	var fid_sel := str(featured["id"])
	var owned_sel := SaveManager.is_fish_owned(fid_sel)
	var act := Button.new()
	act.custom_minimum_size = Vector2(0, 44)
	if fid_sel == sel_id:
		act.text = "ĐANG BƠI"
		act.disabled = true
		NauticalUI.style_tab_btn(act, true, 14)
	elif owned_sel:
		act.text = "CHỌN BƠI"
		NauticalUI.style_cyan_btn(act, 15)
	else:
		act.text = str(featured["unlock"]).to_upper()
		NauticalUI.style_gold_btn(act, 13)
	act.pressed.connect(func():
		var res := EconomyService.unlock_fish(fid_sel)
		status_toast.emit(str(res["msg"]))
		refresh()
	)
	prev_v.add_child(act)

# =========================================================================
# 4. CỬA HÀNG — Image 3 Card 1 (Grid of blue-slate cards + MUA)
# =========================================================================
func _build_shop() -> void:
	_add_info("Cửa hàng vật phẩm cân bằng — Kim cương & Rương báu đưa thẳng vào Slot trống!", Color("#9be8ff"), 13)
	var grid := GridContainer.new()
	grid.columns = 3
	grid.add_theme_constant_override("h_separation", 12)
	grid.add_theme_constant_override("v_separation", 12)
	_body_box.add_child(grid)
	var items := [
		["Túi 10,000 Vàng", 40, NauticalUI.get_tex("cur_gold_coin"), func(): SaveManager.add_gold(10000), true],
		["Rương Gỗ Bậc 1", 25, NauticalUI.get_chest_tex(1), func(): EconomyService.add_chest_to_home(1), true],
		["Rương Bạc Bậc 3", 95, NauticalUI.get_chest_tex(3), func(): EconomyService.add_chest_to_home(3), true],
		["Rương Vàng Bậc 5", 220, NauticalUI.get_chest_tex(5), func(): EconomyService.add_chest_to_home(5), false],
		["20 Đá Hải Tinh B1", 45, NauticalUI.get_stone_tex(1), func(): SaveManager.add_stones(1, 20), false],
		["10 Đá Hải Tinh B2", 120, NauticalUI.get_stone_tex(2), func(): SaveManager.add_stones(2, 10), false],
	]
	for it in items:
		var card := PanelContainer.new()
		card.size_flags_horizontal = Control.SIZE_EXPAND_FILL
		card.add_theme_stylebox_override("panel", NauticalUI.panel_slot(false))
		grid.add_child(card)
		var v := VBoxContainer.new()
		v.alignment = BoxContainer.ALIGNMENT_CENTER
		v.add_theme_constant_override("separation", 8)
		card.add_child(v)
		var ic := TextureRect.new()
		ic.texture = it[2]
		ic.custom_minimum_size = Vector2(72, 72)
		ic.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
		ic.stretch_mode = TextureRect.STRETCH_KEEP_ASPECT_CENTERED
		v.add_child(ic)
		var nl := Label.new()
		nl.text = str(it[0])
		nl.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
		ProceduralArt.style_arcade_label(nl, 13, NauticalUI.COL_TEXT, 2, true)
		v.add_child(nl)
		var pl := Label.new()
		pl.text = "%d KC" % int(it[1])
		pl.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
		ProceduralArt.style_arcade_label(pl, 13, Color("#7dd3fc"), 2, true)
		v.add_child(pl)
		var b := Button.new()
		b.text = "MUA"
		b.custom_minimum_size = Vector2(0, 38)
		if bool(it[4]):
			NauticalUI.style_gold_btn(b, 14)
		else:
			NauticalUI.style_green_btn(b, 14)
		var cost := int(it[1])
		var fn: Callable = it[3]
		var iname := str(it[0])
		b.pressed.connect(func():
			if int(SaveManager.state["gems"]) < cost:
				status_toast.emit("Không đủ Kim cương!")
				return
			SaveManager.add_gems(-cost)
			fn.call()
			SaveManager.save_game()
			status_toast.emit("Mua thành công: %s" % iname)
			refresh()
		)
		v.add_child(b)

# =========================================================================
# 5. NHIỆM VỤ — Image 3 Card 4 (Tabs NGÀY | TUẦN | THÀNH TỰU + Progress Bar)
# =========================================================================
func _build_quests() -> void:
	var tab_bar := HBoxContainer.new()
	tab_bar.alignment = BoxContainer.ALIGNMENT_CENTER
	tab_bar.add_theme_constant_override("separation", 10)
	_body_box.add_child(tab_bar)
	var tabs := ["NGÀY", "TUẦN", "THÀNH TỰU"]
	for i in range(tabs.size()):
		var b := Button.new()
		b.text = tabs[i]
		b.custom_minimum_size = Vector2(140, 36)
		NauticalUI.style_tab_btn(b, _quest_tab == i, 13)
		var idx := i
		b.pressed.connect(func():
			_quest_tab = idx
			refresh()
		)
		tab_bar.add_child(b)

	var qp: Dictionary = SaveManager.state["quest_progress"]
	var claimed: Array = qp.get("claimed", [])
	for q in AsyncSocialService.quest_defs:
		var curr := mini(int(qp.get(str(q["key"]), 0)), int(q["target"]))
		var target := int(q["target"])
		var row := _make_row_panel()
		var ic := TextureRect.new()
		ic.texture = ProceduralArt.get_ui_icon("icon_quests")
		ic.custom_minimum_size = Vector2(40, 40)
		ic.expand_mode = TextureRect.EXPAND_FIT_WIDTH_PROPORTIONAL
		ic.stretch_mode = TextureRect.STRETCH_KEEP_ASPECT_CENTERED
		row.add_child(ic)
		var mid_v := VBoxContainer.new()
		mid_v.size_flags_horizontal = Control.SIZE_EXPAND_FILL
		mid_v.add_theme_constant_override("separation", 4)
		row.add_child(mid_v)
		var tl := Label.new()
		tl.text = "%s  (%d/%d)" % [q["title"], curr, target]
		tl.add_theme_color_override("font_color", NauticalUI.COL_TEXT)
		mid_v.add_child(tl)
		var pb := ProgressBar.new()
		pb.max_value = maxf(1.0, float(target))
		pb.value = float(curr)
		pb.show_percentage = false
		pb.custom_minimum_size = Vector2(0, 10)
		pb.add_theme_stylebox_override("background", ProceduralArt.make_bar_bg(5))
		pb.add_theme_stylebox_override("fill", ProceduralArt.make_bar_fill(NauticalUI.COL_CYAN, 5))
		mid_v.add_child(pb)
		var rw := Label.new()
		rw.text = "%s Vàng  •  %d KC" % [GameData.format_num(int(q["gold"])), int(q["gems"])]
		rw.add_theme_font_size_override("font_size", 12)
		rw.add_theme_color_override("font_color", Color("#fde047"))
		row.add_child(rw)
		var b := Button.new()
		b.custom_minimum_size = Vector2(96, 36)
		var qid := str(q["id"])
		if qid in claimed:
			b.text = "ĐÃ NHẬN"
			b.disabled = true
			NauticalUI.style_tab_btn(b, false, 12)
		else:
			b.text = "NHẬN"
			NauticalUI.style_green_btn(b, 13)
		b.pressed.connect(func():
			var res := AsyncSocialService.claim_quest(qid)
			status_toast.emit(str(res["msg"]))
			refresh()
		)
		row.add_child(b)

# =========================================================================
# 6. THƯ — Image 3 Card 5 (Envelope rows + Unread badge + NHẬN TẤT CẢ)
# =========================================================================
func _build_mail() -> void:
	var claimed: Array = SaveManager.state["mail_claimed"]
	for m in AsyncSocialService.mail_list:
		var mid := str(m["id"])
		var is_claimed := mid in claimed
		var row := _make_row_panel(null, Color("#4f7486") if is_claimed else NauticalUI.COL_GOLD)
		var ic := TextureRect.new()
		ic.texture = ProceduralArt.get_ui_icon("icon_mail")
		ic.custom_minimum_size = Vector2(44, 44)
		ic.expand_mode = TextureRect.EXPAND_FIT_WIDTH_PROPORTIONAL
		ic.stretch_mode = TextureRect.STRETCH_KEEP_ASPECT_CENTERED
		row.add_child(ic)
		var l := Label.new()
		l.size_flags_horizontal = Control.SIZE_EXPAND_FILL
		l.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
		l.text = ("%s%s\n%s") % ["" if is_claimed else "[MỚI] ", m["title"], m["body"]]
		l.add_theme_color_override("font_color", NauticalUI.COL_MUTED if is_claimed else NauticalUI.COL_TEXT)
		row.add_child(l)
		var b := Button.new()
		b.custom_minimum_size = Vector2(106, 36)
		if is_claimed:
			b.text = "ĐÃ NHẬN"
			b.disabled = true
			NauticalUI.style_tab_btn(b, false, 12)
		else:
			b.text = "NHẬN QUÀ"
			NauticalUI.style_gold_btn(b, 12)
		b.pressed.connect(func():
			var res := AsyncSocialService.claim_mail(mid)
			status_toast.emit(str(res["msg"]))
			refresh()
		)
		row.add_child(b)

	var all_b := Button.new()
	all_b.text = "NHẬN TẤT CẢ THƯ"
	all_b.custom_minimum_size = Vector2(220, 42)
	NauticalUI.style_gold_btn(all_b, 14)
	all_b.pressed.connect(func():
		var cnt := 0
		for m in AsyncSocialService.mail_list:
			var r := AsyncSocialService.claim_mail(str(m["id"]))
			if bool(r.get("ok", false)): cnt += 1
		status_toast.emit("Đã nhận %d thư!" % cnt if cnt > 0 else "Không còn thư mới.")
		refresh()
	)
	var cc := CenterContainer.new()
	cc.add_child(all_b)
	_body_box.add_child(cc)

# =========================================================================
# 7. BẢNG XẾP HẠNG — Image 3 Card 7 (Top-3 Podium + Ranked Table)
# =========================================================================
func _build_leaderboard() -> void:
	AsyncSocialService.submit_score(int(SaveManager.state.get("best_score", 0)))
	var lb: Array = AsyncSocialService.leaderboard
	var podium := HBoxContainer.new()
	podium.alignment = BoxContainer.ALIGNMENT_CENTER
	podium.add_theme_constant_override("separation", 18)
	_body_box.add_child(podium)
	# Order: #2 left, #1 center tallest, #3 right
	var order := [[1, Color("#cbd5e1"), 118], [0, Color("#fde047"), 142], [2, Color("#d99a62"), 108]]
	for entry in order:
		var idx: int = int(entry[0])
		if idx >= lb.size():
			continue
		var r: Dictionary = lb[idx]
		var card := PanelContainer.new()
		card.custom_minimum_size = Vector2(200, int(entry[2]))
		card.add_theme_stylebox_override("panel", NauticalUI.panel_slot(idx == 0, entry[1]))
		podium.add_child(card)
		var v := VBoxContainer.new()
		v.alignment = BoxContainer.ALIGNMENT_CENTER
		card.add_child(v)
		var rk := Label.new()
		rk.text = "#%d" % (idx + 1)
		rk.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
		ProceduralArt.style_arcade_label(rk, 24 if idx == 0 else 18, entry[1], 3, true)
		v.add_child(rk)
		var nm := Label.new()
		nm.text = str(r["name"])
		nm.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
		ProceduralArt.style_arcade_label(nm, 14, NauticalUI.COL_TEXT, 2, true)
		v.add_child(nm)
		var sc := Label.new()
		sc.text = GameData.format_num(int(r["score"]))
		sc.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
		ProceduralArt.style_arcade_label(sc, 15, Color("#fde047"), 2, true)
		v.add_child(sc)
		var fi := Label.new()
		fi.text = str(r["fish"])
		fi.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
		fi.add_theme_font_size_override("font_size", 10)
		fi.add_theme_color_override("font_color", Color("#9be8ff"))
		v.add_child(fi)

	for i in range(lb.size()):
		var r: Dictionary = lb[i]
		var row := _make_row_panel(null, NauticalUI.COL_GOLD if i < 3 else Color("#3b6073"))
		var l := Label.new()
		l.size_flags_horizontal = Control.SIZE_EXPAND_FILL
		l.text = "#%d   %s   —   %s điểm   (%s)" % [i + 1, r["name"], GameData.format_num(int(r["score"])), r["fish"]]
		if i < 3:
			l.add_theme_color_override("font_color", Color("#fde047"))
		row.add_child(l)

# =========================================================================
# 8. KÊNH CHAT — Image 3 Card 8 (Tabs + Bubbles + Gold GỬI)
# =========================================================================
func _build_chat() -> void:
	var ch_bar := HBoxContainer.new()
	ch_bar.alignment = BoxContainer.ALIGNMENT_CENTER
	ch_bar.add_theme_constant_override("separation", 8)
	_body_box.add_child(ch_bar)
	for ch in ["Thế Giới", "Bang Hội", "Hệ Thống", "Riêng"]:
		var b := Button.new()
		b.text = ch.to_upper()
		b.custom_minimum_size = Vector2(128, 36)
		NauticalUI.style_tab_btn(b, _chat_channel == ch, 12)
		var ccopy: String = str(ch)
		b.pressed.connect(func():
			_chat_channel = ccopy
			refresh()
		)
		ch_bar.add_child(b)

	var feed := PanelContainer.new()
	feed.custom_minimum_size = Vector2(0, 260)
	feed.add_theme_stylebox_override("panel", NauticalUI.panel_well(Color("#476b7d"), 10, 10))
	_body_box.add_child(feed)
	var fv := VBoxContainer.new()
	fv.add_theme_constant_override("separation", 8)
	feed.add_child(fv)
	for msg in AsyncSocialService.chat_messages.get(_chat_channel, []):
		var bub := PanelContainer.new()
		bub.add_theme_stylebox_override("panel", NauticalUI.panel_well(Color("#2f586b"), 10, 7))
		var bl := Label.new()
		bl.text = str(msg)
		bl.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
		bl.add_theme_font_size_override("font_size", 13)
		bl.add_theme_color_override("font_color", NauticalUI.COL_TEXT)
		bub.add_child(bl)
		fv.add_child(bub)

	if _chat_channel == "Hệ Thống":
		_add_info("[Chỉ đọc] Kênh Hệ Thống chỉ nhận thông báo tự động từ máy chủ.", NauticalUI.COL_MUTED, 12)
		return
	var input_row := HBoxContainer.new()
	input_row.add_theme_constant_override("separation", 8)
	_body_box.add_child(input_row)
	var le := LineEdit.new()
	le.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	le.custom_minimum_size = Vector2(0, 42)
	le.placeholder_text = "Nhập tin nhắn vào kênh %s..." % _chat_channel
	le.add_theme_stylebox_override("normal", NauticalUI.panel_well(NauticalUI.COL_BRONZE, 8, 8))
	input_row.add_child(le)
	var send_b := Button.new()
	send_b.text = "GỬI"
	send_b.custom_minimum_size = Vector2(104, 42)
	NauticalUI.style_gold_btn(send_b, 14)
	send_b.pressed.connect(func():
		AsyncSocialService.send_chat(_chat_channel, le.text)
		refresh()
	)
	input_row.add_child(send_b)

# =========================================================================
# 9. BANG HỘI — Image 3 Card 9 (Banner + Members | Boss Bang)
# =========================================================================
func _build_guild() -> void:
	var gn := str(SaveManager.state.get("guild_name", ""))
	if gn.is_empty():
		var c := _make_section_card("GIA NHẬP BANG HỘI", _body_box)
		_add_info("Tham gia Bang Hội để mở Boss Bang hằng tuần và nhận Buff +5% Vàng & EXP!", Color("#9be8ff"), 14, c)
		var b := Button.new()
		b.text = "GIA NHẬP 'HẢI TẶC ĐẠI DƯƠNG' (32/40)"
		b.custom_minimum_size = Vector2(300, 44)
		NauticalUI.style_gold_btn(b, 14)
		b.pressed.connect(func():
			SaveManager.state["guild_name"] = "Hải Tặc Đại Dương"
			SaveManager.save_game()
			status_toast.emit("Đã gia nhập Bang Hội Hải Tặc Đại Dương!")
			refresh()
		)
		c.add_child(b)
		return
	var banner := _make_row_panel(null, NauticalUI.COL_GOLD)
	var gic := TextureRect.new()
	gic.texture = ProceduralArt.get_ui_icon("icon_guild")
	gic.custom_minimum_size = Vector2(54, 54)
	gic.expand_mode = TextureRect.EXPAND_FIT_WIDTH_PROPORTIONAL
	gic.stretch_mode = TextureRect.STRETCH_KEEP_ASPECT_CENTERED
	banner.add_child(gic)
	var info := VBoxContainer.new()
	info.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	banner.add_child(info)
	var gnl := Label.new()
	gnl.text = "%s  •  LV.01  •  Xu Bang: %d" % [gn, int(SaveManager.state.get("guild_points", 0))]
	ProceduralArt.style_arcade_label(gnl, 16, Color("#fde047"), 3, true)
	info.add_child(gnl)
	var expb := ProgressBar.new()
	expb.max_value = 100
	expb.value = 62
	expb.show_percentage = false
	expb.custom_minimum_size = Vector2(0, 10)
	expb.add_theme_stylebox_override("background", ProceduralArt.make_bar_bg(5))
	expb.add_theme_stylebox_override("fill", ProceduralArt.make_bar_fill(NauticalUI.COL_CYAN, 5))
	info.add_child(expb)
	var don := Button.new()
	don.text = "CỐNG HIẾN"
	NauticalUI.style_gold_btn(don, 13)
	don.pressed.connect(func():
		SaveManager.state["guild_points"] = int(SaveManager.state.get("guild_points", 0)) + 10
		SaveManager.save_game()
		status_toast.emit("+10 Xu Bang Hội!")
		refresh()
	)
	banner.add_child(don)

	var split := HBoxContainer.new()
	split.add_theme_constant_override("separation", 12)
	_body_box.add_child(split)
	var mem_c := _make_section_card("THÀNH VIÊN ONLINE (14/32)", split)
	for row_d in [["CáMậpBạcVN", "94K"], ["DeepHunter99", "68K"], ["LeviathanX", "51K"], [str(SaveManager.state.get("player_name", "Bạn")), "Mới"]]:
		var mr := _make_row_panel(mem_c)
		var ml := Label.new()
		ml.size_flags_horizontal = Control.SIZE_EXPAND_FILL
		ml.text = str(row_d[0])
		mr.add_child(ml)
		var pl := Label.new()
		pl.text = str(row_d[1])
		pl.add_theme_color_override("font_color", Color("#fde047"))
		mr.add_child(pl)
	var boss_c := _make_section_card("BOSS BANG TUẦN", split)
	var btex := TextureRect.new()
	btex.texture = ProceduralArt.get_fish_texture("M7-02", true)
	btex.custom_minimum_size = Vector2(130, 130)
	btex.expand_mode = TextureRect.EXPAND_FIT_WIDTH_PROPORTIONAL
	btex.stretch_mode = TextureRect.STRETCH_KEEP_ASPECT_CENTERED
	boss_c.add_child(btex)
	_add_info("Hắc Thiết Cổ Thần Ngư\nCòn 75% HP • Thưởng Rương Bang B5!", Color("#fca5a5"), 12, boss_c)

# =========================================================================
# 10. DANH HIỆU — Image 3 Card 10 (3x2 ornate crest grid + TRANG BỊ)
# =========================================================================
func _build_titles() -> void:
	var grid := GridContainer.new()
	grid.columns = 3
	grid.add_theme_constant_override("h_separation", 12)
	grid.add_theme_constant_override("v_separation", 12)
	_body_box.add_child(grid)
	var eq_t := str(SaveManager.state.get("equipped_title", ""))
	for i in range(AsyncSocialService.title_defs.size()):
		var td: Dictionary = AsyncSocialService.title_defs[i]
		var tn := str(td["name"])
		var active := (tn == eq_t)
		var card := PanelContainer.new()
		card.size_flags_horizontal = Control.SIZE_EXPAND_FILL
		card.add_theme_stylebox_override("panel", NauticalUI.panel_slot(active))
		grid.add_child(card)
		var v := VBoxContainer.new()
		v.alignment = BoxContainer.ALIGNMENT_CENTER
		v.add_theme_constant_override("separation", 6)
		card.add_child(v)
		var ic := TextureRect.new()
		ic.texture = NauticalUI.get_set_badge_tex(i % 4)
		ic.custom_minimum_size = Vector2(56, 56)
		ic.expand_mode = TextureRect.EXPAND_FIT_WIDTH_PROPORTIONAL
		ic.stretch_mode = TextureRect.STRETCH_KEEP_ASPECT_CENTERED
		v.add_child(ic)
		var nl := Label.new()
		nl.text = tn
		nl.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
		ProceduralArt.style_arcade_label(nl, 13, Color("#fde047") if active else NauticalUI.COL_TEXT, 2, true)
		v.add_child(nl)
		var bl := Label.new()
		bl.text = "%s\n%s" % [td["bonus"], td["desc"]]
		bl.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
		bl.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
		bl.add_theme_font_size_override("font_size", 10)
		bl.add_theme_color_override("font_color", Color("#9be8ff"))
		v.add_child(bl)
		var b := Button.new()
		b.text = "ĐANG ĐEO" if active else "TRANG BỊ"
		b.disabled = active
		if active: NauticalUI.style_tab_btn(b, true, 12)
		else: NauticalUI.style_cyan_btn(b, 12)
		b.pressed.connect(func():
			SaveManager.state["equipped_title"] = tn
			SaveManager.save_game()
			status_toast.emit("Đã đeo danh hiệu: %s" % tn)
			refresh()
		)
		v.add_child(b)

# =========================================================================
# 11. BỘ SƯU TẬP — Image 3 Card 11 (3 tall showcase cards: CÁ | SAO BIỂN | BOSS)
# =========================================================================
func _build_collection() -> void:
	var pc := GameData.player_fish.size()
	var mc := GameData.monster_fish.size()
	var owned_c := int(SaveManager.state["owned_fish"].size())
	var seen_c := int(SaveManager.state["monsters_seen"].size())
	var boss_c := int(SaveManager.state["bosses_defeated"].size())
	var star_c := int(SaveManager.state.get("starfish_total", 0))

	var row := HBoxContainer.new()
	row.add_theme_constant_override("separation", 14)
	_body_box.add_child(row)

	# Card 1: CÁ
	var c1 := _make_section_card("CÁ (%d/%d)" % [owned_c + seen_c, pc + mc], row)
	var mini_g := GridContainer.new()
	mini_g.columns = 3
	mini_g.add_theme_constant_override("h_separation", 4)
	mini_g.add_theme_constant_override("v_separation", 4)
	c1.add_child(mini_g)
	for i in range(mini(9, GameData.player_fish.size())):
		var it := TextureRect.new()
		it.texture = ProceduralArt.get_fish_texture(str(GameData.player_fish[i]["id"]), false)
		it.custom_minimum_size = Vector2(54, 54)
		it.expand_mode = TextureRect.EXPAND_FIT_WIDTH_PROPORTIONAL
		it.stretch_mode = TextureRect.STRETCH_KEEP_ASPECT_CENTERED
		mini_g.add_child(it)
	var pbf := ProgressBar.new()
	pbf.max_value = maxf(1.0, float(pc + mc))
	pbf.value = float(owned_c + seen_c)
	pbf.custom_minimum_size = Vector2(0, 12)
	pbf.add_theme_stylebox_override("background", ProceduralArt.make_bar_bg(6))
	pbf.add_theme_stylebox_override("fill", ProceduralArt.make_bar_fill(NauticalUI.COL_CYAN, 6))
	c1.add_child(pbf)
	_add_info("Sở hữu: %d/%d • Quái đã gặp: %d/%d" % [owned_c, pc, seen_c, mc], Color("#9be8ff"), 11, c1)

	# Card 2: SAO BIỂN
	var c2 := _make_section_card("SAO BIỂN", row)
	var sfic := TextureRect.new()
	sfic.texture = ProceduralArt.get_ui_icon("cur_starfish")
	sfic.custom_minimum_size = Vector2(128, 128)
	sfic.expand_mode = TextureRect.EXPAND_FIT_WIDTH_PROPORTIONAL
	sfic.stretch_mode = TextureRect.STRETCH_KEEP_ASPECT_CENTERED
	c2.add_child(sfic)
	var sfl := Label.new()
	sfl.text = "%d / 120" % star_c
	sfl.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	ProceduralArt.style_arcade_label(sfl, 20, Color("#fde047"), 3, true)
	c2.add_child(sfl)
	_add_info("Thu thập dưới 7 tầng biển sâu để mở danh hiệu hiếm!", NauticalUI.COL_MUTED, 11, c2)

	# Card 3: BOSS & CỔ VẬT
	var c3 := _make_section_card("BOSS & CỔ VẬT", row)
	var bg := GridContainer.new()
	bg.columns = 2
	bg.add_theme_constant_override("h_separation", 8)
	bg.add_theme_constant_override("v_separation", 8)
	c3.add_child(bg)
	for tier in [1, 3, 5, 7]:
		var ct := TextureRect.new()
		ct.texture = NauticalUI.get_chest_tex(tier)
		ct.custom_minimum_size = Vector2(68, 68)
		ct.expand_mode = TextureRect.EXPAND_FIT_WIDTH_PROPORTIONAL
		ct.stretch_mode = TextureRect.STRETCH_KEEP_ASPECT_CENTERED
		bg.add_child(ct)
	var bsl := Label.new()
	bsl.text = "Boss đã hạ: %d / 7" % boss_c
	bsl.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	ProceduralArt.style_arcade_label(bsl, 15, Color("#fde047"), 3, true)
	c3.add_child(bsl)

# =========================================================================
# 12. SỰ KIỆN — Image 3 Card 12 (Banner cards + THAM GIA)
# =========================================================================
func _build_events() -> void:
	var icons := ["M7-02", "P7-03", "P5-01"]
	for i in range(AsyncSocialService.event_list.size()):
		var ev: Dictionary = AsyncSocialService.event_list[i]
		var row := _make_row_panel(null, NauticalUI.COL_GOLD if i == 0 else Color("#4a7284"))
		var ic := TextureRect.new()
		ic.texture = ProceduralArt.get_fish_texture(icons[i % icons.size()], i == 0)
		ic.custom_minimum_size = Vector2(84, 84)
		ic.expand_mode = TextureRect.EXPAND_FIT_WIDTH_PROPORTIONAL
		ic.stretch_mode = TextureRect.STRETCH_KEEP_ASPECT_CENTERED
		row.add_child(ic)
		var mid := VBoxContainer.new()
		mid.size_flags_horizontal = Control.SIZE_EXPAND_FILL
		row.add_child(mid)
		var tl := Label.new()
		tl.text = str(ev["name"]).to_upper()
		ProceduralArt.style_arcade_label(tl, 16, Color("#fde047"), 3, true)
		mid.add_child(tl)
		_add_info("%s\nThời gian: %s" % [ev["desc"], ev["time"]], NauticalUI.COL_TEXT, 12, mid)
		var jb := Button.new()
		jb.text = "THAM GIA"
		jb.custom_minimum_size = Vector2(124, 42)
		NauticalUI.style_gold_btn(jb, 13)
		jb.pressed.connect(func():
			status_toast.emit("Đã ghi danh sự kiện: %s" % ev["name"])
		)
		row.add_child(jb)

# =========================================================================
# 13. CÀI ĐẶT — Image 3 Card 6 (Clean toggles + Name + Red RESET button)
# =========================================================================
func _build_settings() -> void:
	var card := _make_section_card("THIẾT LẬP HỆ THỐNG", _body_box)
	var snd_row := _make_row_panel(card)
	var snd_cb := CheckBox.new()
	snd_cb.text = "Bật Âm Thanh (Nhạc nền & Hiệu ứng SFX)"
	snd_cb.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	snd_cb.button_pressed = AudioManager.is_sound_on() if AudioManager else true
	snd_cb.toggled.connect(func(on: bool):
		if AudioManager:
			AudioManager.set_sound_on(on)
	)
	snd_row.add_child(snd_cb)

	var fps_row := _make_row_panel(card)
	var fl := Label.new()
	fl.text = "Tốc độ khung hình:"
	fl.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	fps_row.add_child(fl)
	for fv in [30, 60]:
		var fb := Button.new()
		fb.text = "%d FPS" % fv
		fb.custom_minimum_size = Vector2(90, 34)
		NauticalUI.style_tab_btn(fb, Engine.max_fps == fv or (fv == 60 and Engine.max_fps == 0), 12)
		var fps_val: int = fv
		fb.pressed.connect(func():
			Engine.max_fps = fps_val
			status_toast.emit("Đã đặt giới hạn %d FPS" % fps_val)
			refresh()
		)
		fps_row.add_child(fb)

	var name_row := _make_row_panel(card)
	var nl := Label.new()
	nl.text = "Tên hiển thị:"
	name_row.add_child(nl)
	var ne := LineEdit.new()
	ne.max_length = 24
	ne.text = str(SaveManager.state.get("player_name", "Thợ Săn Mới"))
	ne.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	ne.add_theme_stylebox_override("normal", NauticalUI.panel_well(NauticalUI.COL_BRONZE, 6, 6))
	name_row.add_child(ne)
	var save_b := Button.new()
	save_b.text = "LƯU TÊN"
	NauticalUI.style_cyan_btn(save_b, 12)
	save_b.pressed.connect(func():
		SaveManager.state["player_name"] = ne.text.strip_edges() if not ne.text.strip_edges().is_empty() else "Thợ Săn Mới"
		SaveManager.save_game()
		status_toast.emit("Đã lưu tên hiển thị!")
	)
	name_row.add_child(save_b)

	_add_info("Điều khiển PC: WASD / Phím mũi tên hoặc giữ chuột trái để bơi, SPACE để Dash, Q bật/tắt Tự Đánh.", Color("#9be8ff"), 12, card)
	_add_info("Điều khiển Điện thoại (iOS/Android): Joystick ảo góc trái, nút Dash & Auto góc phải.", Color("#9be8ff"), 12, card)

	var reset_b := Button.new()
	reset_b.text = "ĐẶT LẠI DỮ LIỆU CHƠI THỬ (RESET SAVE)"
	reset_b.custom_minimum_size = Vector2(300, 42)
	NauticalUI.style_red_btn(reset_b, 13)
	reset_b.pressed.connect(func():
		SaveManager.reset_save()
		status_toast.emit("Đã đặt lại toàn bộ dữ liệu!")
		refresh()
	)
	var cc := CenterContainer.new()
	cc.add_child(reset_b)
	card.add_child(cc)
