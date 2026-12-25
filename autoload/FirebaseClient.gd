extends Node
## Cross-platform Firebase REST Client for Godot 4 (PC / Web / iOS / Android — zero native plugins!).
## Uses Firebase Auth REST API + Cloud Firestore REST API via HTTPRequest.
## Reads res://firebase_config.json (copy from res://firebase_config.example.json).
## Automatically stays in offline mode when disabled or config is missing.

signal auth_ready(uid: String)
signal server_time_synced(unix_sec: int)
signal leaderboard_loaded(entries: Array)
signal chat_loaded(channel: String, messages: Array)
signal cloud_save_loaded(state_dict: Dictionary)
signal status_changed(msg: String)

const CONFIG_PATH := "res://firebase_config.json"

var enabled := false
var project_id := ""
var api_key := ""
var database_id := "(default)"
var id_token := ""
var refresh_token := ""
var uid := ""
var server_time_offset_sec := 0

func _ready() -> void:
	_load_config()
	if enabled:
		sign_in_anonymous()

func _load_config() -> void:
	if not FileAccess.file_exists(CONFIG_PATH):
		enabled = false
		return
	var f := FileAccess.open(CONFIG_PATH, FileAccess.READ)
	var parsed = JSON.parse_string(f.get_as_text())
	f.close()
	if typeof(parsed) != TYPE_DICTIONARY:
		enabled = false
		return
	enabled = bool(parsed.get("enabled", false))
	project_id = str(parsed.get("project_id", ""))
	api_key = str(parsed.get("api_key", ""))
	database_id = str(parsed.get("database_id", "(default)"))
	if project_id.is_empty() or api_key.is_empty() or project_id.begins_with("YOUR_"):
		enabled = false

func is_online() -> bool:
	return enabled and not id_token.is_empty() and not uid.is_empty()

func get_server_unix() -> int:
	return int(Time.get_unix_time_from_system()) + server_time_offset_sec

func _firestore_base() -> String:
	return "https://firestore.googleapis.com/v1/projects/%s/databases/%s/documents" % [project_id, database_id]

func _make_http() -> HTTPRequest:
	var h := HTTPRequest.new()
	h.timeout = 12.0
	add_child(h)
	return h

const MONTHS := {"Jan":1,"Feb":2,"Mar":3,"Apr":4,"May":5,"Jun":6,"Jul":7,"Aug":8,"Sep":9,"Oct":10,"Nov":11,"Dec":12}

func _sync_time_from_headers(headers: PackedStringArray) -> void:
	for hdr in headers:
		if hdr.to_lower().begins_with("date:"):
			# Parse HTTP RFC 2822 header: "Fri, 25 Dec 2026 01:44:00 GMT"
			var raw_date := hdr.substr(5).strip_edges()
			var parts := raw_date.split(" ", false)
			if parts.size() >= 5:
				var day := int(parts[1])
				var mon := int(MONTHS.get(parts[2], 0))
				var year := int(parts[3])
				var tparts := parts[4].split(":")
				if mon > 0 and year >= 2024 and tparts.size() >= 3:
					var dt := {"year": year, "month": mon, "day": day, "hour": int(tparts[0]), "minute": int(tparts[1]), "second": int(tparts[2])}
					var parsed := Time.get_unix_time_from_datetime_dict(dt)
					if parsed > 0:
						server_time_offset_sec = parsed - int(Time.get_unix_time_from_system())
						server_time_synced.emit(parsed)
			return

# ---------------- AUTH (Anonymous Sign-In) ----------------
func sign_in_anonymous() -> void:
	if not enabled:
		return
	var url := "https://identitytoolkit.googleapis.com/v1/accounts:signUp?key=%s" % api_key
	var body := JSON.stringify({"returnSecureToken": true})
	var h := _make_http()
	h.request_completed.connect(func(result: int, code: int, headers: PackedStringArray, resp: PackedByteArray):
		h.queue_free()
		_sync_time_from_headers(headers)
		if result != HTTPRequest.RESULT_SUCCESS or code != 200:
			status_changed.emit("Firebase Auth lỗi (HTTP %d) — chạy chế độ Offline." % code)
			return
		var data = JSON.parse_string(resp.get_string_from_utf8())
		if typeof(data) == TYPE_DICTIONARY and data.has("idToken"):
			id_token = str(data["idToken"])
			refresh_token = str(data.get("refreshToken", ""))
			uid = str(data.get("localId", ""))
			status_changed.emit("Đã kết nối Firebase Online (%s)!" % uid.left(8))
			auth_ready.emit(uid)
			fetch_leaderboard()
	)
	h.request(url, ["Content-Type: application/json"], HTTPClient.METHOD_POST, body)

# ---------------- CLOUD SAVE (players/{uid}) ----------------
func upload_save(save_dict: Dictionary) -> void:
	if not is_online():
		return
	var url := "%s/players/%s" % [_firestore_base(), uid]
	var payload := JSON.stringify({
		"fields": {
			"uid": {"stringValue": uid},
			"player_name": {"stringValue": str(save_dict.get("player_name", "Thợ Săn")).strip_edges().left(40) if not str(save_dict.get("player_name", "")).strip_edges().is_empty() else "Thợ Săn"},
			"level": {"integerValue": str(int(save_dict.get("level", 1)))},
			"best_score": {"integerValue": str(int(save_dict.get("best_score", 0)))},
			"updated_at": {"integerValue": str(get_server_unix())},
			"save_json": {"stringValue": JSON.stringify(save_dict)},
		}
	})
	var h := _make_http()
	h.request_completed.connect(func(_r: int, _c: int, hdrs: PackedStringArray, _b: PackedByteArray):
		_sync_time_from_headers(hdrs)
		h.queue_free()
	)
	var headers := ["Content-Type: application/json", "Authorization: Bearer %s" % id_token]
	h.request(url, headers, HTTPClient.METHOD_PATCH, payload)

func download_save() -> void:
	if not is_online():
		return
	var url := "%s/players/%s" % [_firestore_base(), uid]
	var h := _make_http()
	h.request_completed.connect(func(result: int, code: int, hdrs: PackedStringArray, resp: PackedByteArray):
		_sync_time_from_headers(hdrs)
		h.queue_free()
		if result != HTTPRequest.RESULT_SUCCESS or code != 200:
			return
		var doc = JSON.parse_string(resp.get_string_from_utf8())
		if typeof(doc) == TYPE_DICTIONARY and doc.has("fields"):
			var raw_s := str(doc["fields"].get("save_json", {}).get("stringValue", ""))
			var parsed = JSON.parse_string(raw_s)
			if typeof(parsed) == TYPE_DICTIONARY:
				cloud_save_loaded.emit(parsed)
	)
	h.request(url, ["Authorization: Bearer %s" % id_token], HTTPClient.METHOD_GET)

# ---------------- ASYNC LEADERBOARD (leaderboard/{uid}) ----------------
func submit_leaderboard_score(player_name: String, score: int, fish_name: String) -> void:
	if not is_online() or score <= 0:
		return
	var url := "%s/leaderboard/%s" % [_firestore_base(), uid]
	var payload := JSON.stringify({
		"fields": {
			"uid": {"stringValue": uid},
			"name": {"stringValue": player_name.left(24)},
			"score": {"integerValue": str(score)},
			"fish": {"stringValue": fish_name.left(40)},
			"updated_at": {"integerValue": str(get_server_unix())},
		}
	})
	var h := _make_http()
	h.request_completed.connect(func(_r: int, _c: int, _hdrs: PackedStringArray, _b: PackedByteArray):
		h.queue_free()
		fetch_leaderboard()
	)
	var headers := ["Content-Type: application/json", "Authorization: Bearer %s" % id_token]
	h.request(url, headers, HTTPClient.METHOD_PATCH, payload)

func fetch_leaderboard() -> void:
	if not is_online():
		return
	var url := "%s:runQuery" % _firestore_base()
	var query := JSON.stringify({
		"structuredQuery": {
			"from": [{"collectionId": "leaderboard"}],
			"orderBy": [{"field": {"fieldPath": "score"}, "direction": "DESCENDING"}],
			"limit": 20,
		}
	})
	var h := _make_http()
	h.request_completed.connect(func(result: int, code: int, hdrs: PackedStringArray, resp: PackedByteArray):
		_sync_time_from_headers(hdrs)
		h.queue_free()
		if result != HTTPRequest.RESULT_SUCCESS or code != 200:
			return
		var rows = JSON.parse_string(resp.get_string_from_utf8())
		if typeof(rows) != TYPE_ARRAY:
			return
		var out: Array = []
		for item in rows:
			if typeof(item) == TYPE_DICTIONARY and item.has("document"):
				var f: Dictionary = item["document"].get("fields", {})
				out.append({
					"name": str(f.get("name", {}).get("stringValue", "Ẩn danh")),
					"score": int(f.get("score", {}).get("integerValue", "0")),
					"fish": str(f.get("fish", {}).get("stringValue", "")),
				})
		if not out.is_empty():
			leaderboard_loaded.emit(out)
	)
	var headers := ["Content-Type: application/json", "Authorization: Bearer %s" % id_token]
	h.request(url, headers, HTTPClient.METHOD_POST, query)

# ---------------- CHAT (chat_messages/{auto}) ----------------
func send_chat_message(channel: String, sender: String, text: String) -> void:
	if not is_online() or channel == "Hệ Thống":
		return
	var url := "%s/chat_messages" % _firestore_base()
	var payload := JSON.stringify({
		"fields": {
			"uid": {"stringValue": uid},
			"channel": {"stringValue": channel},
			"sender": {"stringValue": sender.left(24)},
			"text": {"stringValue": text.left(200)},
			"created_at": {"integerValue": str(get_server_unix())},
		}
	})
	var h := _make_http()
	h.request_completed.connect(func(_r: int, _c: int, _hdrs: PackedStringArray, _b: PackedByteArray):
		h.queue_free()
		fetch_chat(channel)
	)
	var headers := ["Content-Type: application/json", "Authorization: Bearer %s" % id_token]
	h.request(url, headers, HTTPClient.METHOD_POST, payload)

func fetch_chat(channel: String) -> void:
	if not is_online():
		return
	var url := "%s:runQuery" % _firestore_base()
	var query := JSON.stringify({
		"structuredQuery": {
			"from": [{"collectionId": "chat_messages"}],
			"where": {"fieldFilter": {"field": {"fieldPath": "channel"}, "op": "EQUAL", "value": {"stringValue": channel}}},
			"orderBy": [{"field": {"fieldPath": "created_at"}, "direction": "DESCENDING"}],
			"limit": 20,
		}
	})
	var h := _make_http()
	h.request_completed.connect(func(result: int, code: int, _hdrs: PackedStringArray, resp: PackedByteArray):
		h.queue_free()
		if result != HTTPRequest.RESULT_SUCCESS or code != 200:
			return
		var rows = JSON.parse_string(resp.get_string_from_utf8())
		if typeof(rows) != TYPE_ARRAY:
			return
		var msgs: Array = []
		for item in rows:
			if typeof(item) == TYPE_DICTIONARY and item.has("document"):
				var f: Dictionary = item["document"].get("fields", {})
				msgs.append("%s: %s" % [str(f.get("sender", {}).get("stringValue", "?")), str(f.get("text", {}).get("stringValue", ""))])
		msgs.reverse()
		chat_loaded.emit(channel, msgs)
	)
	var headers := ["Content-Type: application/json", "Authorization: Bearer %s" % id_token]
	h.request(url, headers, HTTPClient.METHOD_POST, query)
