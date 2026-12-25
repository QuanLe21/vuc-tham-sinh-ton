// Web Audio & HTML5 Audio Manager (separate SFX & BGM sliders matching Settings mockup)
export class AudioEngine {
  constructor() {
    this.sfxVol = 0.75;
    this.bgmVol = 0.45;
    this.enabled = true;
    this.currentBgmKey = null;
    this.bgmEl = null;
    this.unlocked = false;
    this.sfxMap = {
      bite: "assets/audio/sfx_bite.wav",
      clash: "assets/audio/sfx_clash.wav",
      crit: "assets/audio/sfx_crit.wav",
      dash: "assets/audio/sfx_dash.wav",
      starfish: "assets/audio/sfx_starfish.wav",
      chest: "assets/audio/sfx_chest.wav",
      upgrade_ok: "assets/audio/sfx_upgrade_ok.wav",
      upgrade_fail: "assets/audio/sfx_upgrade_fail.wav",
      levelup: "assets/audio/sfx_levelup.wav",
    };
    this.bgmMap = {
      home: "assets/audio/bgm_home.wav",
      ocean: "assets/audio/bgm_ocean.wav",
    };
    const unlock = () => {
      if (this.unlocked) return;
      this.unlocked = true;
      if (this.currentBgmKey && this.enabled) this._startBgm(this.currentBgmKey);
    };
    window.addEventListener("pointerdown", unlock, { passive: true });
    window.addEventListener("keydown", unlock, { passive: true });
  }

  loadPrefs(prefs) {
    if (!prefs) return;
    if (typeof prefs.sfxVol === "number") this.sfxVol = prefs.sfxVol;
    if (typeof prefs.bgmVol === "number") this.bgmVol = prefs.bgmVol;
    if (typeof prefs.enabled === "boolean") this.enabled = prefs.enabled;
    this._applyBgmVol();
  }

  setSfxVol(v) {
    this.sfxVol = Math.max(0, Math.min(1, Number(v)));
  }

  setBgmVol(v) {
    this.bgmVol = Math.max(0, Math.min(1, Number(v)));
    this._applyBgmVol();
  }

  setEnabled(on) {
    this.enabled = !!on;
    if (!this.enabled && this.bgmEl) {
      this.bgmEl.pause();
    } else if (this.enabled && this.currentBgmKey && this.unlocked) {
      this._startBgm(this.currentBgmKey);
    }
  }

  _applyBgmVol() {
    if (this.bgmEl) this.bgmEl.volume = this.enabled ? this.bgmVol : 0;
  }

  playBgm(key) {
    this.currentBgmKey = key;
    if (!this.enabled || !this.unlocked) return;
    this._startBgm(key);
  }

  _startBgm(key) {
    const src = this.bgmMap[key];
    if (!src) return;
    if (this.bgmEl && this.bgmEl.dataset.key === key) {
      this._applyBgmVol();
      this.bgmEl.play().catch(() => {});
      return;
    }
    if (this.bgmEl) {
      this.bgmEl.pause();
      this.bgmEl = null;
    }
    const a = new Audio(src);
    a.loop = true;
    a.volume = this.enabled ? this.bgmVol : 0;
    a.dataset.key = key;
    this.bgmEl = a;
    a.play().catch(() => {});
  }

  playSfx(key) {
    if (!this.enabled || this.sfxVol <= 0.01) return;
    const src = this.sfxMap[key];
    if (!src) return;
    try {
      const a = new Audio(src);
      a.volume = this.sfxVol;
      a.play().catch(() => {});
    } catch (_) {}
  }
}
