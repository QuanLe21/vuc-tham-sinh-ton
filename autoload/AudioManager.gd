extends Node
## Cross-platform AudioManager (PC / iOS / Android / Web HTML5).
## Uses lightweight synthesized .wav files in res://assets/audio/.

const SFX_PATHS := {
	"bite": "res://assets/audio/sfx_bite.wav",
	"clash": "res://assets/audio/sfx_clash.wav",
	"crit": "res://assets/audio/sfx_crit.wav",
	"dash": "res://assets/audio/sfx_dash.wav",
	"starfish": "res://assets/audio/sfx_starfish.wav",
	"chest": "res://assets/audio/sfx_chest.wav",
	"upgrade_ok": "res://assets/audio/sfx_upgrade_ok.wav",
	"upgrade_fail": "res://assets/audio/sfx_upgrade_fail.wav",
	"levelup": "res://assets/audio/sfx_levelup.wav",
}

const BGM_PATHS := {
	"home": "res://assets/audio/bgm_home.wav",
	"ocean": "res://assets/audio/bgm_ocean.wav",
}

var _sfx_streams: Dictionary = {}
var _bgm_streams: Dictionary = {}
var _bgm_player: AudioStreamPlayer
var _sfx_pool: Array[AudioStreamPlayer] = []
var _current_bgm := ""

func _ready() -> void:
	for k in SFX_PATHS.keys():
		if ResourceLoader.exists(SFX_PATHS[k]):
			_sfx_streams[k] = load(SFX_PATHS[k])
	for k in BGM_PATHS.keys():
		if ResourceLoader.exists(BGM_PATHS[k]):
			var s = load(BGM_PATHS[k])
			if s is AudioStreamWAV:
				s.loop_mode = AudioStreamWAV.LOOP_FORWARD
			_bgm_streams[k] = s

	_bgm_player = AudioStreamPlayer.new()
	_bgm_player.volume_db = -10.0
	add_child(_bgm_player)

	for i in range(6):
		var p := AudioStreamPlayer.new()
		p.volume_db = -4.0
		add_child(p)
		_sfx_pool.append(p)

func is_sound_on() -> bool:
	return bool(SaveManager.state.get("settings", {}).get("sound_on", true))

func set_sound_on(enabled: bool) -> void:
	SaveManager.state["settings"]["sound_on"] = enabled
	SaveManager.save_game()
	if not enabled:
		_bgm_player.stop()
	elif not _current_bgm.is_empty():
		var name_copy := _current_bgm
		_current_bgm = ""
		play_bgm(name_copy)

func play_bgm(bgm_name: String) -> void:
	if _current_bgm == bgm_name and _bgm_player.playing:
		return
	_current_bgm = bgm_name
	if not is_sound_on():
		return
	var stream = _bgm_streams.get(bgm_name, null)
	if stream == null:
		return
	_bgm_player.stream = stream
	_bgm_player.play()

func play_sfx(sfx_name: String, pitch_jitter := 0.08) -> void:
	if not is_sound_on():
		return
	var stream = _sfx_streams.get(sfx_name, null)
	if stream == null:
		return
	for p in _sfx_pool:
		if not p.playing:
			p.stream = stream
			p.pitch_scale = randf_range(1.0 - pitch_jitter, 1.0 + pitch_jitter)
			p.play()
			return
	_sfx_pool[0].stream = stream
	_sfx_pool[0].pitch_scale = 1.0
	_sfx_pool[0].play()
