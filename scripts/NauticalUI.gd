class_name NauticalUI
extends RefCounted
## Unified Nautical Bronze-Gold & Abyssal Slate-Teal UI Kit
## Matching the 3 user-uploaded design sheets across Home, Equipment/Forge, and all 11 Modals.

const COL_BG_DARK := Color("#0b1d28")
const COL_BG_PANEL := Color("#12303e")
const COL_BG_WELL := Color("#0b202b")
const COL_BRONZE := Color("#c49652")
const COL_BRONZE_DARK := Color("#6a4a22")
const COL_GOLD := Color("#f2c85b")
const COL_GOLD_TEXT := Color("#2a1605")
const COL_CYAN := Color("#39d8ef")
const COL_TEXT := Color("#f4ecda")
const COL_MUTED := Color("#b6c6cf")
const COL_GREEN := Color("#2ba482")
const COL_RED := Color("#a83b36")

static var _tex_cache: Dictionary = {}

static func get_tex(name: String) -> Texture2D:
	if _tex_cache.has(name):
		return _tex_cache[name]
	var p := "res://assets/ui/nautical/%s.svg" % name
	var t: Texture2D = load(p) if ResourceLoader.exists(p) else null
	_tex_cache[name] = t
	return t

static func get_nav_icon(feature: String) -> Texture2D:
	match feature:
		"Cửa hàng": return get_tex("nav_shop")
		"Rèn": return get_tex("nav_forge")
		"Trang bị": return get_tex("nav_equipment")
		"Nhiệm vụ": return get_tex("nav_quests")
		"Thư": return get_tex("nav_mail")
		"Cài đặt": return get_tex("nav_settings")
		"Bảng xếp hạng": return get_tex("nav_rank")
		"Kênh chat": return get_tex("nav_chat")
		"Bang Hội": return get_tex("nav_guild")
		"Danh Hiệu": return get_tex("nav_titles")
		"Bộ Sưu Tập": return get_tex("nav_collection")
		"Sự kiện": return get_tex("nav_events")
		"Cá": return get_tex("nav_fish")
	return get_tex("nav_fish")

static func get_chest_tex(tier: int) -> Texture2D:
	if tier >= 7: return get_tex("chest_cyan_v2")
	if tier >= 5: return get_tex("chest_gold_v2")
	if tier >= 3: return get_tex("chest_silver_v2")
	return get_tex("chest_wood_v2")

static func get_stone_tex(tier: int) -> Texture2D:
	return get_tex("stone_t%d" % clampi(tier, 1, 7))

static func get_set_badge_tex(idx: int) -> Texture2D:
	var keys := ["set_a", "set_b", "set_c", "set_d"]
	return get_tex(keys[clampi(idx, 0, 3)])

static func get_slot_tex(slot_key: String) -> Texture2D:
	match slot_key:
		"head": return get_tex("eq_helm")
		"weapon": return get_tex("eq_weapon")
		"eye": return get_tex("eq_gem")
		"armor": return get_tex("eq_armor")
		"tail": return get_tex("eq_fin")
		"relic": return get_tex("eq_seal")
	return get_tex("eq_seal")

static func _make_9slice(svg_name: String, margin: float, content_pad := 14.0) -> StyleBoxTexture:
	var sb := StyleBoxTexture.new()
	sb.texture = get_tex(svg_name)
	sb.texture_margin_left = margin
	sb.texture_margin_right = margin
	sb.texture_margin_top = margin
	sb.texture_margin_bottom = margin
	sb.content_margin_left = content_pad
	sb.content_margin_right = content_pad
	sb.content_margin_top = content_pad
	sb.content_margin_bottom = content_pad
	return sb

static func panel_bronze(content_pad := 20.0) -> StyleBox:
	if get_tex("panel_bronze") != null:
		return _make_9slice("panel_bronze", 40.0, maxf(content_pad, 20.0))
	return ProceduralArt.make_panel_style(COL_BG_PANEL, COL_BRONZE, 14, 2)

static func panel_chest_ornate(content_pad := 16.0) -> StyleBox:
	if get_tex("panel_chest_ornate") != null:
		return _make_9slice("panel_chest_ornate", 56.0, content_pad)
	return panel_bronze(content_pad)

static func frame_aquarium() -> StyleBox:
	if get_tex("frame_aquarium") != null:
		return _make_9slice("frame_aquarium", 60.0, 0.0)
	return ProceduralArt.make_panel_style(Color(0, 0, 0, 0), COL_BRONZE, 14, 4)

static func panel_well(border := Color("#466e80"), radius := 10, pad := 8) -> StyleBoxFlat:
	var s := StyleBoxFlat.new()
	s.bg_color = COL_BG_WELL
	s.border_color = border
	s.set_border_width_all(2)
	s.set_corner_radius_all(radius)
	s.content_margin_left = pad
	s.content_margin_right = pad
	s.content_margin_top = pad
	s.content_margin_bottom = pad
	return s

static func panel_slot(active_cyan := false, border_override := Color(0, 0, 0, 0)) -> StyleBoxFlat:
	var s := StyleBoxFlat.new()
	s.bg_color = Color("#133647") if active_cyan else Color("#102937")
	s.border_color = border_override if border_override.a > 0.0 else (COL_CYAN if active_cyan else Color("#8f7144"))
	s.set_border_width_all(3 if active_cyan else 2)
	s.set_corner_radius_all(12)
	s.shadow_color = Color(0.22, 0.85, 0.95, 0.35) if active_cyan else Color(0, 0, 0, 0.38)
	s.shadow_size = 8 if active_cyan else 3
	s.content_margin_left = 8
	s.content_margin_right = 8
	s.content_margin_top = 8
	s.content_margin_bottom = 8
	return s

static func panel_bar_navy(bottom_border := true) -> StyleBoxFlat:
	var s := StyleBoxFlat.new()
	s.bg_color = Color("#0c202c")
	s.border_color = COL_BRONZE
	if bottom_border:
		s.border_width_bottom = 3
	else:
		s.border_width_top = 3
	s.content_margin_left = 12
	s.content_margin_right = 12
	s.content_margin_top = 6
	s.content_margin_bottom = 6
	return s

static func panel_currency_pill() -> StyleBoxFlat:
	var s := StyleBoxFlat.new()
	s.bg_color = Color("#081721")
	s.border_color = Color("#a8834a")
	s.set_border_width_all(2)
	s.set_corner_radius_all(18)
	s.content_margin_left = 10
	s.content_margin_right = 12
	s.content_margin_top = 4
	s.content_margin_bottom = 4
	return s

static func style_gold_btn(btn: Button, font_sz := 16) -> void:
	if get_tex("btn_gold") != null:
		var sb := _make_9slice("btn_gold", 32.0, 8.0)
		sb.content_margin_left = 16
		sb.content_margin_right = 16
		btn.add_theme_stylebox_override("normal", sb)
		var sh := sb.duplicate() as StyleBoxTexture
		sh.modulate_color = Color(1.08, 1.06, 0.96)
		btn.add_theme_stylebox_override("hover", sh)
		var sp := sb.duplicate() as StyleBoxTexture
		sp.modulate_color = Color(0.90, 0.86, 0.78)
		btn.add_theme_stylebox_override("pressed", sp)
	else:
		btn.add_theme_stylebox_override("normal", ProceduralArt.make_btn_style(COL_GOLD, Color("#fff2b3"), 10))
	btn.add_theme_font_override("font", ProceduralArt.get_font_extrabold())
	btn.add_theme_font_size_override("font_size", font_sz)
	btn.add_theme_color_override("font_color", Color("#241203"))
	btn.add_theme_color_override("font_hover_color", Color("#170b01"))
	btn.add_theme_color_override("font_pressed_color", Color("#170b01"))
	btn.add_theme_constant_override("outline_size", 0)

static func style_battle_hex_btn(btn: Button) -> void:
	var tex := get_tex("btn_battle_hex")
	if tex != null:
		var sb := StyleBoxTexture.new()
		sb.texture = tex
		sb.content_margin_left = 20
		sb.content_margin_right = 20
		btn.add_theme_stylebox_override("normal", sb)
		var sh := sb.duplicate() as StyleBoxTexture
		sh.modulate_color = Color(1.08, 1.06, 0.96)
		btn.add_theme_stylebox_override("hover", sh)
		var sp := sb.duplicate() as StyleBoxTexture
		sp.modulate_color = Color(0.90, 0.86, 0.78)
		btn.add_theme_stylebox_override("pressed", sp)
	else:
		style_gold_btn(btn, 28)
		return
	btn.add_theme_font_override("font", ProceduralArt.get_font_extrabold())
	btn.add_theme_font_size_override("font_size", 28)
	btn.add_theme_color_override("font_color", Color("#2b1704"))
	btn.add_theme_color_override("font_hover_color", Color("#180c01"))
	btn.add_theme_color_override("font_pressed_color", Color("#180c01"))
	btn.add_theme_constant_override("outline_size", 0)

static func style_cyan_btn(btn: Button, font_sz := 15) -> void:
	if get_tex("btn_cyan") != null:
		var sb := _make_9slice("btn_cyan", 20.0, 6.0)
		sb.content_margin_left = 14
		sb.content_margin_right = 14
		btn.add_theme_stylebox_override("normal", sb)
		var sh := sb.duplicate() as StyleBoxTexture
		sh.modulate_color = Color(1.08, 1.08, 1.08)
		btn.add_theme_stylebox_override("hover", sh)
	else:
		btn.add_theme_stylebox_override("normal", ProceduralArt.make_btn_style(Color("#1f9eb3"), Color("#9bf6ff"), 10))
	btn.add_theme_font_override("font", ProceduralArt.get_font_extrabold())
	btn.add_theme_font_size_override("font_size", font_sz)
	btn.add_theme_color_override("font_color", Color.WHITE)
	btn.add_theme_color_override("font_outline_color", Color("#062936"))
	btn.add_theme_constant_override("outline_size", 2)

static func style_green_btn(btn: Button, font_sz := 14) -> void:
	if get_tex("btn_green") != null:
		var sb := _make_9slice("btn_green", 28.0, 6.0)
		sb.content_margin_left = 12
		sb.content_margin_right = 12
		btn.add_theme_stylebox_override("normal", sb)
	else:
		btn.add_theme_stylebox_override("normal", ProceduralArt.make_btn_style(COL_GREEN, Color("#99f6e4"), 10))
	btn.add_theme_font_override("font", ProceduralArt.get_font_bold())
	btn.add_theme_font_size_override("font_size", font_sz)
	btn.add_theme_color_override("font_color", Color.WHITE)
	btn.add_theme_constant_override("outline_size", 0)

static func style_red_btn(btn: Button, font_sz := 14) -> void:
	var s := StyleBoxFlat.new()
	s.bg_color = Color("#9b2e2a")
	s.border_color = Color("#f0857c")
	s.set_border_width_all(2)
	s.set_corner_radius_all(8)
	s.content_margin_left = 12
	s.content_margin_right = 12
	s.content_margin_top = 5
	s.content_margin_bottom = 5
	btn.add_theme_stylebox_override("normal", s)
	btn.add_theme_font_override("font", ProceduralArt.get_font_bold())
	btn.add_theme_font_size_override("font_size", font_sz)
	btn.add_theme_color_override("font_color", Color.WHITE)

static func style_tab_btn(btn: Button, active: bool, font_sz := 13) -> void:
	var s := StyleBoxFlat.new()
	s.bg_color = Color("#24596f") if active else Color("#0e2736")
	s.border_color = COL_GOLD if active else Color("#5e4d35")
	s.set_border_width_all(2)
	s.set_corner_radius_all(9)
	s.content_margin_left = 12
	s.content_margin_right = 12
	s.content_margin_top = 5
	s.content_margin_bottom = 5
	btn.add_theme_stylebox_override("normal", s)
	btn.add_theme_font_override("font", ProceduralArt.get_font_bold())
	btn.add_theme_font_size_override("font_size", font_sz)
	btn.add_theme_color_override("font_color", Color("#fef08a") if active else COL_MUTED)
	btn.add_theme_color_override("font_disabled_color", Color("#fef08a") if active else Color("#a7bac6"))

static func make_section_banner(title: String) -> PanelContainer:
	var pc := PanelContainer.new()
	var s := StyleBoxFlat.new()
	s.bg_color = Color("#133749")
	s.border_color = COL_BRONZE
	s.set_border_width_all(2)
	s.set_corner_radius_all(12)
	s.content_margin_left = 16
	s.content_margin_right = 16
	s.content_margin_top = 3
	s.content_margin_bottom = 3
	pc.add_theme_stylebox_override("panel", s)
	var l := Label.new()
	l.text = title
	l.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	ProceduralArt.style_arcade_label(l, 15, Color("#f7edd8"), 3, true)
	pc.add_child(l)
	return pc

static func make_nav_tile(label_txt: String, feature_name: String, cb: Callable, min_w := 86) -> Button:
	var btn := Button.new()
	btn.custom_minimum_size = Vector2(min_w, 58)
	btn.flat = true
	var h := StyleBoxFlat.new()
	h.bg_color = Color(0.22, 0.50, 0.64, 0.30)
	h.border_color = COL_GOLD
	h.set_border_width_all(1)
	h.set_corner_radius_all(8)
	btn.add_theme_stylebox_override("hover", h)
	btn.add_theme_stylebox_override("pressed", h)
	btn.pressed.connect(cb)

	var v := VBoxContainer.new()
	v.set_anchors_preset(Control.PRESET_FULL_RECT)
	v.alignment = BoxContainer.ALIGNMENT_CENTER
	v.mouse_filter = Control.MOUSE_FILTER_IGNORE
	v.add_theme_constant_override("separation", 1)
	btn.add_child(v)

	var ic_c := CenterContainer.new()
	ic_c.mouse_filter = Control.MOUSE_FILTER_IGNORE
	v.add_child(ic_c)
	var ic := TextureRect.new()
	ic.texture = get_nav_icon(feature_name)
	ic.custom_minimum_size = Vector2(36, 36)
	ic.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
	ic.stretch_mode = TextureRect.STRETCH_KEEP_ASPECT_CENTERED
	ic.mouse_filter = Control.MOUSE_FILTER_IGNORE
	ic_c.add_child(ic)

	var lbl := Label.new()
	lbl.text = label_txt.to_upper()
	lbl.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	lbl.mouse_filter = Control.MOUSE_FILTER_IGNORE
	lbl.add_theme_font_override("font", ProceduralArt.get_font_bold())
	lbl.add_theme_font_size_override("font_size", 11)
	lbl.add_theme_color_override("font_color", Color("#f7f1e3"))
	lbl.add_theme_color_override("font_shadow_color", Color(0.0, 0.0, 0.0, 0.85))
	lbl.add_theme_constant_override("shadow_offset_y", 1)
	lbl.add_theme_constant_override("outline_size", 0)
	v.add_child(lbl)
	return btn

static func make_star_progress_bar(cur_star: int) -> VBoxContainer:
	var wrap := VBoxContainer.new()
	wrap.add_theme_constant_override("separation", 2)
	var row := HBoxContainer.new()
	row.add_theme_constant_override("separation", 2)
	row.alignment = BoxContainer.ALIGNMENT_CENTER
	wrap.add_child(row)
	for s in range(1, 16):
		var lit := s <= cur_star
		var star := TextureRect.new()
		star.texture = get_tex("star_lit" if lit else "star_dim")
		star.custom_minimum_size = Vector2(20, 20) if s == 15 else Vector2(15, 15)
		star.expand_mode = TextureRect.EXPAND_FIT_WIDTH_PROPORTIONAL
		star.stretch_mode = TextureRect.STRETCH_KEEP_ASPECT_CENTERED
		row.add_child(star)
	var bar := ProgressBar.new()
	bar.min_value = 0
	bar.max_value = 15
	bar.value = cur_star
	bar.show_percentage = false
	bar.custom_minimum_size = Vector2(0, 12)
	bar.add_theme_stylebox_override("background", ProceduralArt.make_bar_bg(6))
	bar.add_theme_stylebox_override("fill", ProceduralArt.make_bar_fill(COL_CYAN, 6))
	wrap.add_child(bar)
	var marks := HBoxContainer.new()
	marks.alignment = BoxContainer.ALIGNMENT_CENTER
	marks.add_theme_constant_override("separation", 0)
	wrap.add_child(marks)
	for s in range(1, 16):
		var cell := CenterContainer.new()
		cell.size_flags_horizontal = Control.SIZE_EXPAND_FILL
		if s in [3, 6, 9, 12]:
			var sh := HBoxContainer.new()
			sh.add_theme_constant_override("separation", 1)
			var ic := TextureRect.new()
			ic.texture = get_tex("shield_safe")
			ic.custom_minimum_size = Vector2(14, 16)
			ic.expand_mode = TextureRect.EXPAND_FIT_WIDTH_PROPORTIONAL
			ic.stretch_mode = TextureRect.STRETCH_KEEP_ASPECT_CENTERED
			sh.add_child(ic)
			var tl := Label.new()
			tl.text = "%d" % s
			tl.add_theme_font_size_override("font_size", 9)
			tl.add_theme_color_override("font_color", COL_GOLD if cur_star >= s else COL_MUTED)
			sh.add_child(tl)
			cell.add_child(sh)
		elif s == 15:
			var t15 := Label.new()
			t15.text = "15"
			t15.add_theme_font_size_override("font_size", 10)
			t15.add_theme_color_override("font_color", Color("#fde047"))
			cell.add_child(t15)
		marks.add_child(cell)
	return wrap
