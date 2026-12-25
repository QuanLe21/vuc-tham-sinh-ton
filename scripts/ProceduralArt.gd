class_name ProceduralArt
extends RefCounted
## Upgraded visual library combining:
## - 41 uniform 256x256 transparent PNG sprites (22 player + 19 monster, 0 SVG fallback)
## - Automatic facing normalization (player right, monster left -> always snout-first in ocean)
## - Equal visual scale across tiers (compact near-square proportions)
## - 23 V2 3D metallic-glass UI icons (res://assets/ui/icons/*.svg)
## - Bold Vietnamese game fonts (Kanit SemiBold / Bold / ExtraBold) w/ dark arcade outline
## - Cohesive Royal Abyssal Teal-Glass & Burnished Gold StyleBoxes

static var _fish_tex_cache: Dictionary = {}
static var _icon_tex_cache: Dictionary = {}
static var _font_extrabold: Font = null
static var _font_bold: Font = null
static var _font_semibold: Font = null

static func get_font_extrabold() -> Font:
	if _font_extrabold == null and ResourceLoader.exists("res://assets/fonts/GameUI-Kanit-ExtraBold.ttf"):
		_font_extrabold = load("res://assets/fonts/GameUI-Kanit-ExtraBold.ttf")
	return _font_extrabold if _font_extrabold else ThemeDB.fallback_font

static func get_font_bold() -> Font:
	if _font_bold == null and ResourceLoader.exists("res://assets/fonts/GameUI-Kanit-Bold.ttf"):
		_font_bold = load("res://assets/fonts/GameUI-Kanit-Bold.ttf")
	return _font_bold if _font_bold else ThemeDB.fallback_font

static func get_font_semibold() -> Font:
	if _font_semibold == null and ResourceLoader.exists("res://assets/fonts/GameUI-Kanit-SemiBold.ttf"):
		_font_semibold = load("res://assets/fonts/GameUI-Kanit-SemiBold.ttf")
	return _font_semibold if _font_semibold else ThemeDB.fallback_font

static func style_arcade_label(lbl: Label, size_px := 18, color := Color("#fde047"), outline_px := 4, use_extra_bold := true) -> void:
	lbl.add_theme_font_override("font", get_font_extrabold() if use_extra_bold else get_font_bold())
	lbl.add_theme_font_size_override("font_size", size_px)
	lbl.add_theme_color_override("font_color", color)
	var clean_outline := 0 if size_px <= 12 else (mini(outline_px, 1) if size_px <= 15 else mini(outline_px, 3))
	lbl.add_theme_color_override("font_outline_color", Color("#06131f"))
	lbl.add_theme_constant_override("outline_size", clean_outline)
	lbl.add_theme_color_override("font_shadow_color", Color(0.0, 0.0, 0.0, 0.72))
	lbl.add_theme_constant_override("shadow_offset_y", 1 if size_px <= 15 else 2)
	lbl.add_theme_constant_override("shadow_offset_x", 0)

static func get_ui_icon(icon_name: String) -> Texture2D:
	if _icon_tex_cache.has(icon_name):
		return _icon_tex_cache[icon_name]
	var p := "res://assets/ui/icons/%s.svg" % icon_name
	var tex: Texture2D = load(p) if ResourceLoader.exists(p) else null
	_icon_tex_cache[icon_name] = tex
	return tex

static func get_chest_icon_name(tier: int) -> String:
	if tier >= 6: return "chest_t7"
	if tier >= 4: return "chest_t5"
	if tier >= 2: return "chest_t3"
	return "chest_t1"

static func get_feature_icon_name(feature: String) -> String:
	match feature:
		"Cửa hàng": return "icon_shop"
		"Rèn": return "icon_forge"
		"Trang bị": return "icon_equipment"
		"Nhiệm vụ": return "icon_quests"
		"Thư": return "icon_mail"
		"Cài đặt": return "icon_settings"
		"Bảng xếp hạng": return "icon_rank"
		"Kênh chat": return "icon_chat"
		"Bang Hội": return "icon_guild"
		"Danh Hiệu": return "icon_titles"
		"Bộ Sưu Tập": return "icon_collection"
		"Sự kiện": return "icon_events"
		"Cá": return "icon_fish"
	return "icon_fish"

static func get_fish_texture(fish_id: String, is_monster: bool) -> Texture2D:
	var key := ("M:" if is_monster else "P:") + fish_id
	if _fish_tex_cache.has(key):
		return _fish_tex_cache[key]
	var folder := "monsters" if is_monster else "player"
	var p_png := "res://assets/fish/%s/%s.png" % [folder, fish_id]
	var p_svg := "res://assets/fish/%s/%s.svg" % [folder, fish_id]
	var tex: Texture2D = null
	if ResourceLoader.exists(p_png):
		tex = load(p_png)
	elif ResourceLoader.exists(p_svg):
		tex = load(p_svg)
	_fish_tex_cache[key] = tex
	return tex

static func _get_fish_base_dir(fish_id: String, is_monster: bool) -> float:
	if is_monster:
		var m := GameData.get_monster_fish(fish_id)
		if not m.is_empty() and str(m.get("facing", "right")) == "left":
			return -1.0
	else:
		var p := GameData.get_fish(fish_id)
		if not p.is_empty() and str(p.get("facing", "right")) == "left":
			return -1.0
	return 1.0

static func _compute_fish_rect(tex: Texture2D) -> Rect2:
	var sz := tex.get_size()
	if sz.x <= 0.0 or sz.y <= 0.0:
		return Rect2(-52, -52, 104, 104)
	# All 41 PNGs are normalized 256x256 squares -> uniform 104x104 visual bounding box
	var target := 104.0
	var s := target / maxf(sz.x, sz.y)
	var rw := sz.x * s
	var rh := sz.y * s
	return Rect2(-rw * 0.5, -rh * 0.5, rw, rh)

static func make_panel_style(bg := Color(0.03, 0.14, 0.21, 0.90), border := Color(0.90, 0.72, 0.30, 0.90), radius := 14, border_w := 2) -> StyleBoxFlat:
	var s := StyleBoxFlat.new()
	s.bg_color = bg
	s.border_color = border
	s.set_border_width_all(border_w)
	s.set_corner_radius_all(radius)
	s.shadow_color = Color(0, 0, 0, 0.5)
	s.shadow_size = 6
	s.shadow_offset = Vector2(0, 3)
	s.content_margin_left = 10
	s.content_margin_right = 10
	s.content_margin_top = 8
	s.content_margin_bottom = 8
	return s

static func make_btn_style(bg := Color(0.07, 0.27, 0.38, 0.95), border := Color(0.90, 0.72, 0.30, 0.90), radius := 11) -> StyleBoxFlat:
	var s := StyleBoxFlat.new()
	s.bg_color = bg
	s.border_color = border
	s.set_border_width_all(2)
	s.set_corner_radius_all(radius)
	s.shadow_color = Color(0, 0, 0, 0.45)
	s.shadow_size = 4
	s.shadow_offset = Vector2(0, 2)
	s.content_margin_left = 10
	s.content_margin_right = 10
	s.content_margin_top = 6
	s.content_margin_bottom = 6
	return s

static func make_bar_fill(col: Color, radius := 9) -> StyleBoxFlat:
	var s := StyleBoxFlat.new()
	s.bg_color = col
	s.border_color = col.lightened(0.45)
	s.border_width_top = 2
	s.set_corner_radius_all(radius)
	return s

static func make_bar_bg(radius := 9) -> StyleBoxFlat:
	var s := StyleBoxFlat.new()
	s.bg_color = Color(0.01, 0.06, 0.11, 0.88)
	s.border_color = Color(0.90, 0.72, 0.30, 0.85)
	s.set_border_width_all(2)
	s.set_corner_radius_all(radius)
	return s

static func draw_player_fish(ci: CanvasItem, center: Vector2, scale_sz: float, tier: int, arch: String, swim_phase: float, facing_angle: float = 0.0, star_res: int = 0, bite_snap: float = 0.0, fish_id: String = "P0-01") -> void:
	# Star resonance rotating aura halo behind the real SVG sprite
	if star_res >= 3:
		var glow_col := Color(0.25, 0.85, 1.0, 0.24)
		if star_res >= 15: glow_col = Color(1.0, 0.88, 0.22, 0.38)
		elif star_res >= 12: glow_col = Color(1.0, 0.55, 0.12, 0.32)
		elif star_res >= 9: glow_col = Color(0.75, 0.38, 1.0, 0.28)
		ci.draw_circle(center, (44.0 + sin(swim_phase * 2.5) * 3.5) * scale_sz, glow_col)

	var tex := get_fish_texture(fish_id, false)
	var base_dir := _get_fish_base_dir(fish_id, false)
	var flip_y := -1.0 if absf(wrapf(facing_angle, -PI, PI)) > PI * 0.5 else 1.0
	var sx := 1.0 + sin(swim_phase * 5.2) * 0.035 + bite_snap * 0.16
	var sy := 1.0 - sin(swim_phase * 5.2) * 0.030 + bite_snap * 0.08
	if tex != null:
		ci.draw_set_transform(center, facing_angle, Vector2(scale_sz * sx * base_dir, scale_sz * sy * flip_y))
		ci.draw_texture_rect(tex, _compute_fish_rect(tex), false, Color.WHITE)
		ci.draw_set_transform(Vector2.ZERO, 0.0, Vector2.ONE)
		return
	# Fallback simple oval if texture missing
	ci.draw_circle(center, 22.0 * scale_sz, GameData.get_tier_color(tier))

static func draw_monster_fish(ci: CanvasItem, center: Vector2, scale_sz: float, tier: int, is_boss: bool, swim_phase: float, facing_angle: float = 0.0, hit_flash: float = 0.0, monster_id: String = "M0-01") -> void:
	if is_boss:
		ci.draw_circle(center, (48.0 + sin(swim_phase * 3.0) * 4.0) * scale_sz * 0.65, Color(1.0, 0.25, 0.20, 0.20))
	var actual_id := monster_id
	if is_boss and get_fish_texture(monster_id, true) == null:
		# Pick imposing apex monster silhouette matching the boss tier!
		var boss_map := {1: "M1-02", 2: "M2-01", 3: "M3-01", 4: "M4-01", 5: "M5-01", 6: "M6-02", 7: "M7-02"}
		actual_id = str(boss_map.get(clampi(tier, 1, 7), "M7-02"))

	var tex := get_fish_texture(actual_id, true)
	var base_dir := _get_fish_base_dir(actual_id, true)
	var flip_y := -1.0 if absf(wrapf(facing_angle, -PI, PI)) > PI * 0.5 else 1.0
	var sx := 1.0 + sin(swim_phase * 6.0) * 0.04
	var sy := 1.0 - sin(swim_phase * 6.0) * 0.03
	var tint := Color.WHITE.lerp(Color(1.0, 0.45, 0.45) if not is_boss else Color(1.0, 0.85, 0.5), hit_flash * 0.85)
	if hit_flash > 0.2:
		tint = Color(2.0, 2.0, 2.0, 1.0)
	if tex != null:
		ci.draw_set_transform(center, facing_angle, Vector2(scale_sz * sx * base_dir, scale_sz * sy * flip_y))
		ci.draw_texture_rect(tex, _compute_fish_rect(tex), false, tint)
		if is_boss:
			var cr := PackedVector2Array([Vector2(-12 * base_dir, -40), Vector2(-6 * base_dir, -56), Vector2(2 * base_dir, -45), Vector2(10 * base_dir, -57), Vector2(16 * base_dir, -40)])
			ci.draw_colored_polygon(cr, Color("#fbbf24"))
		ci.draw_set_transform(Vector2.ZERO, 0.0, Vector2.ONE)
		return
	ci.draw_circle(center, 20.0 * scale_sz, Color("#ef4444"))

static func draw_kelp(ci: CanvasItem, base_pos: Vector2, height: float, t: float, col: Color) -> void:
	var pts := PackedVector2Array()
	for i in range(7):
		var frac := float(i) / 6.0
		var sway := sin(t * 1.4 + base_pos.x * 0.01 + frac * 3.0) * 18.0 * frac
		pts.append(base_pos + Vector2(sway, -height * frac))
	ci.draw_polyline(pts, col, 6.0)

static func draw_starfish(ci: CanvasItem, center: Vector2, radius: float, t: float) -> void:
	var tex := get_ui_icon("cur_starfish")
	ci.draw_circle(center, radius * 1.45, Color(1.0, 0.85, 0.25, 0.22 + sin(t * 4.0) * 0.09))
	if tex != null:
		ci.draw_set_transform(center, t * 0.7, Vector2.ONE)
		ci.draw_texture_rect(tex, Rect2(-radius, -radius, radius * 2.0, radius * 2.0), false)
		ci.draw_set_transform(Vector2.ZERO, 0.0, Vector2.ONE)
		return
	ci.draw_circle(center, radius, Color("#facc15"))

static func draw_chest_icon(ci: CanvasItem, center: Vector2, tier: int, locked: bool, t: float) -> void:
	var c := GameData.get_tier_color(tier)
	if not locked:
		ci.draw_circle(center, 34.0, Color(c.r, c.g, c.b, 0.30 + sin(t * 4.0) * 0.1))
	var tex := get_ui_icon(get_chest_icon_name(tier))
	if tex != null:
		ci.draw_texture_rect(tex, Rect2(center + Vector2(-28, -28), Vector2(56, 56)), false, Color(0.5, 0.5, 0.5, 0.7) if locked else Color.WHITE)
		return
	ci.draw_rect(Rect2(center + Vector2(-20, -13), Vector2(40, 28)), c, true)
