extends Node
## Async Leaderboard, Chat (4 kênh), Guild, Events, Quests, Mail & Titles service.
## Local implementation with clean interface ready to plug into Firebase/Supabase later.

var leaderboard: Array = [
	{"name": "CáMậpBạcVN", "score": 4820500, "fish": "Thủy Hoàng Giao Long"},
	{"name": "DeepHunter99", "score": 3190200, "fish": "Cự Kình Tinh Nguyệt"},
	{"name": "LeviathanX", "score": 2455800, "fish": "Cá Mập Hồng Ngọc Gai"},
	{"name": "BaoBienPro", "score": 842000, "fish": "Cá Mập Đầu Búa Lôi Điện"},
	{"name": "SanBossDem", "score": 215400, "fish": "Cá Lam Tinh Băng Giá"},
	{"name": "NgoiSaoBien", "score": 48600, "fish": "Cá Bò Hoa Văn Ngọc"},
]

var chat_messages := {
	"Thế Giới": [
		"[Hệ Thống] Chào mừng tới Vực Thẳm Sinh Tồn! Chúc bạn săn Boss B7 may mắn!",
		"DeepHunter99: Ai đi săn Boss Bậc 5 chưa, nhớ mang set Cuồng Sát nha!",
		"CáMậpBạcVN: Đập 6 ô lên 12★ khóa an toàn xong nhẹ cả người.",
	],
	"Bang Hội": [
		"[Bang] Tham gia Bang Hội để mở Boss Bang hằng tuần và buff +5% Vàng/EXP!",
	],
	"Hệ Thống": [
		"[Chúc Mừng] CáMậpBạcVN vừa mở Rương B7 nhận 3 món Thần Thoại!",
		"[Chúc Mừng] LeviathanX vừa cường hóa Hàm Nanh đạt 12★!",
	],
	"Riêng": [
		"[Hướng Dẫn] Kênh tin nhắn riêng sẽ kết nối máy chủ khi bật Online ở Giai đoạn 4.",
	],
}

var mail_list: Array = [
	{"id": "mail_welcome", "title": "Quà Tân Thủ Biển Sâu", "body": "Chào mừng bạn! Nhận 3,000 Vàng, 50 Kim cương và 10 Đá Bậc 1.", "gold": 3000, "gems": 50, "stone_tier": 1, "stone_qty": 10},
	{"id": "mail_launch", "title": "Thông Báo Phiên Bản Godot 4 v1.0", "body": "Đã chốt luật: Chết giữ 60% điểm + rơi rương chưa cất, mở 1/4 slot rương, tách đồ 5–10 đá!", "gold": 1500, "gems": 25, "stone_tier": 1, "stone_qty": 5},
]

var quest_defs: Array = [
	{"id": "q_kills_10", "title": "Hạ 10 cá quái dưới biển", "key": "kills", "target": 10, "gold": 2500, "gems": 10},
	{"id": "q_star_5", "title": "Nhặt 5 Sao Biển sưu tầm", "key": "starfish", "target": 5, "gold": 3000, "gems": 15},
	{"id": "q_chest_1", "title": "Mở thành công 1 Rương tại nhà", "key": "chests_opened", "target": 1, "gold": 2000, "gems": 20},
	{"id": "q_boss_1", "title": "Hạ gục 1 Boss Canh Rương", "key": "boss_kills", "target": 1, "gold": 8000, "gems": 40},
]

var title_defs: Array = [
	{"name": "Tân Binh Biển Cả", "desc": "Mặc định khi vào game", "bonus": "+0%"},
	{"name": "Thợ Săn Vực Sâu", "desc": "Đạt điểm chuyến đi ≥ 50,000", "bonus": "+2% ATK"},
	{"name": "Vua Sưu Tầm", "desc": "Nhặt ≥ 20 Sao Biển", "bonus": "+3% May mắn"},
	{"name": "Kẻ Diệt Boss", "desc": "Hạ ≥ 3 Boss Canh Rương", "bonus": "+3% HP & DEF"},
	{"name": "Huyền Thoại 15★", "desc": "Đưa cả 6 ô trang bị lên 15★", "bonus": "+5% mọi chỉ số"},
]

var event_list: Array = [
	{"name": "Cuối Tuần x2 Rương Boss", "time": "Thứ 7 – CN", "desc": "Tăng cơ hội rớt thêm Đá Hải Tinh cùng bậc khi hạ Boss B1–B7."},
	{"name": "Đua Top Độ Sâu Mùa 1", "time": "Còn 24 ngày", "desc": "Vào Top 10 BXH Map nhận Rương B6–B7 & Danh hiệu Độc Quyền."},
	{"name": "Vòng Quay Hải Tinh", "time": "Hằng ngày", "desc": "Đăng nhập nhận lượt quay miễn phí kiếm Vàng, KC & Đá B1–B3."},
]

func _ready() -> void:
	if FirebaseClient:
		FirebaseClient.leaderboard_loaded.connect(func(entries: Array):
			leaderboard = entries
		)
		FirebaseClient.chat_loaded.connect(func(channel: String, messages: Array):
			if not messages.is_empty():
				chat_messages[channel] = messages
		)

func submit_score(score: int) -> void:
	var pname := str(SaveManager.state.get("player_name", "Bạn"))
	var fname := str(SaveManager.get_selected_fish_data().get("name", "Cá"))
	var found := false
	for row in leaderboard:
		if str(row["name"]) == pname:
			row["score"] = maxi(int(row["score"]), score)
			row["fish"] = fname
			found = true
			break
	if not found:
		leaderboard.append({"name": pname, "score": score, "fish": fname})
	leaderboard.sort_custom(func(a, b): return int(a["score"]) > int(b["score"]))
	if FirebaseClient and FirebaseClient.is_online():
		FirebaseClient.submit_leaderboard_score(pname, score, fname)

func get_top_3() -> Array:
	submit_score(int(SaveManager.state.get("best_score", 0)))
	var out: Array = []
	for i in range(mini(3, leaderboard.size())):
		out.append(leaderboard[i])
	return out

func send_chat(channel: String, msg: String) -> void:
	msg = msg.strip_edges()
	if msg.is_empty():
		return
	var sender := str(SaveManager.state.get("player_name", "Bạn"))
	if not chat_messages.has(channel):
		chat_messages[channel] = []
	chat_messages[channel].append("%s: %s" % [sender, msg])
	if FirebaseClient and FirebaseClient.is_online():
		FirebaseClient.send_chat_message(channel, sender, msg)

func claim_mail(mail_id: String) -> Dictionary:
	var claimed: Array = SaveManager.state["mail_claimed"]
	if mail_id in claimed:
		return {"ok": false, "msg": "Thư này đã nhận rồi."}
	for m in mail_list:
		if str(m["id"]) == mail_id:
			SaveManager.add_gold(int(m["gold"]))
			SaveManager.add_gems(int(m["gems"]))
			SaveManager.add_stones(int(m["stone_tier"]), int(m["stone_qty"]))
			claimed.append(mail_id)
			SaveManager.save_game()
			return {"ok": true, "msg": "Đã nhận: +%s Vàng, +%d KC, +%d Đá B%d!" % [GameData.format_num(int(m["gold"])), int(m["gems"]), int(m["stone_qty"]), int(m["stone_tier"])]}
	return {"ok": false, "msg": "Không tìm thấy thư."}

func claim_quest(quest_id: String) -> Dictionary:
	var qp: Dictionary = SaveManager.state["quest_progress"]
	var claimed: Array = qp.get("claimed", [])
	if quest_id in claimed:
		return {"ok": false, "msg": "Đã nhận thưởng nhiệm vụ này."}
	for q in quest_defs:
		if str(q["id"]) == quest_id:
			var curr := int(qp.get(str(q["key"]), 0))
			if curr < int(q["target"]):
				return {"ok": false, "msg": "Chưa hoàn thành (%d/%d)." % [curr, int(q["target"])]}
			SaveManager.add_gold(int(q["gold"]))
			SaveManager.add_gems(int(q["gems"]))
			claimed.append(quest_id)
			qp["claimed"] = claimed
			SaveManager.save_game()
			return {"ok": true, "msg": "Hoàn thành! +%s Vàng, +%d Kim cương." % [GameData.format_num(int(q["gold"])), int(q["gems"])]}
	return {"ok": false, "msg": "Không tìm thấy nhiệm vụ."}
