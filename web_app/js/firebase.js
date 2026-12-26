// Full Firebase Email/Password Auth + Firestore Cloud Sync + Admin GM Panel + VietQR Top-Up Queue
// Dual-mode resilient: uses real Firebase Auth/Firestore online AND mirrors into local shared registry if offline.
import { formatNum } from "./economy.js?v=27";

const SESSION_KEY = "vtst_session_v1";
const LOCAL_DB_KEY = "vtst_local_server_db_v1";
const ADMIN_USERNAME = "admin";
const ADMIN_EMAIL = "admin@vtst.game";
// Precomputed SHA-256 of salted admin password for offline fallback verification
const ADMIN_OFFLINE_HASH = "a24f2acae9db27470bfaba0791a415de84dc99afee5ea4bbaf2437806b1afc41";

async function sha256Hex(str) {
  if (typeof crypto !== "undefined" && crypto.subtle) {
    const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(str));
    return Array.from(new Uint8Array(buf)).map((b) => b.toString(16).padStart(2, "0")).join("");
  }
  // Simple fallback if non-HTTPS non-subtle environment
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return (h >>> 0).toString(16);
}

function normalizeUsername(raw) {
  return String(raw || "").trim().toLowerCase().replace(/[^a-z0-9_]/g, "");
}

function usernameToEmail(uname) {
  return `${uname}@vtst.game`;
}

function fsVal(v) {
  if (v === null || v === undefined) return { nullValue: null };
  if (typeof v === "boolean") return { booleanValue: v };
  if (typeof v === "number") return { integerValue: String(Math.floor(v)) };
  if (Array.isArray(v)) return { arrayValue: { values: v.map(fsVal) } };
  return { stringValue: String(v) };
}

function fromFsDoc(doc) {
  if (!doc || !doc.fields) return null;
  const out = {};
  const parts = String(doc.name || "").split("/");
  out._docId = parts[parts.length - 1] || "";
  for (const [k, val] of Object.entries(doc.fields)) {
    if ("stringValue" in val) out[k] = val.stringValue;
    else if ("integerValue" in val) out[k] = Number(val.integerValue);
    else if ("doubleValue" in val) out[k] = Number(val.doubleValue);
    else if ("booleanValue" in val) out[k] = Boolean(val.booleanValue);
    else if ("arrayValue" in val) {
      out[k] = (val.arrayValue?.values || []).map((x) => x.stringValue ?? Number(x.integerValue ?? 0));
    } else out[k] = null;
  }
  return out;
}

export class FirebaseOnline {
  constructor(store, onToast, onAuthStateChange) {
    this.store = store;
    this.onToast = onToast || (() => {});
    this.onAuthStateChange = onAuthStateChange || (() => {});
    this.cfg = null;
    this.idToken = "";
    this.refreshToken = "";
    this.uid = "";
    this.username = "";
    this.role = "player";
    this.online = false;
    this.offlineMode = false;
    this.loggedIn = false;
    this.claimedGiftIds = [];
    this.pollTimer = null;
    this.saveDebounce = null;
  }

  isAdmin() {
    return this.loggedIn && this.role === "admin";
  }

  async init() {
    try {
      const resp = await fetch("data/firebase_config.json", { cache: "no-store" });
      if (resp.ok) {
        const c = await resp.json();
        if (c && c.enabled && c.apiKey && c.projectId) this.cfg = c;
      }
    } catch (_) {}
    this._ensureLocalDb();
    return this.restoreSession();
  }

  // ---- Local shared fallback DB (for instant offline/single-browser demo sync) ----
  _loadLocalDb() {
    try {
      const raw = typeof localStorage !== "undefined" ? localStorage.getItem(LOCAL_DB_KEY) : null;
      if (raw) return JSON.parse(raw);
    } catch (_) {}
    return { accounts: {}, topups: [], gifts: [], deletedChats: [] };
  }

  _saveLocalDb(db) {
    try {
      if (typeof localStorage !== "undefined") localStorage.setItem(LOCAL_DB_KEY, JSON.stringify(db));
    } catch (_) {}
  }

  _ensureLocalDb() {
    const db = this._loadLocalDb();
    if (!db.accounts[ADMIN_USERNAME]) {
      db.accounts[ADMIN_USERNAME] = {
        uid: "local_admin",
        username: ADMIN_USERNAME,
        email: ADMIN_EMAIL,
        player_name: "Quản Trị Viên",
        role: "admin",
        pwHash: ADMIN_OFFLINE_HASH,
        level: 1,
        gold: 999999,
        gems: 99999,
        best_score: 0,
        banned_until: 0,
        ban_reason: "",
        deleted: false,
        claimed_gift_ids: [],
        pending_gold: 0,
        pending_gems: 0,
        updated_at: this.store.nowUnix(),
      };
      this._saveLocalDb(db);
    }
    return db;
  }

  _fsBase() {
    return `https://firestore.googleapis.com/v1/projects/${this.cfg.projectId}/databases/(default)/documents`;
  }

  _syncClock(resp) {
    const d = resp?.headers?.get("date");
    if (!d) return;
    const ms = Date.parse(d);
    if (!Number.isNaN(ms)) {
      this.store.serverOffsetSec = Math.round(ms / 1000) - Math.floor(Date.now() / 1000);
    }
  }

  _authHeaders() {
    return {
      "Content-Type": "application/json",
      Authorization: `Bearer ${this.idToken}`,
    };
  }

  _saveSession() {
    try {
      if (typeof localStorage !== "undefined") {
        localStorage.setItem(SESSION_KEY, JSON.stringify({
          uid: this.uid,
          username: this.username,
          role: this.role,
          idToken: this.idToken,
          refreshToken: this.refreshToken,
          offlineMode: this.offlineMode,
        }));
      }
    } catch (_) {}
  }

  _clearSession() {
    try {
      if (typeof localStorage !== "undefined") localStorage.removeItem(SESSION_KEY);
    } catch (_) {}
  }

  async _refreshIdToken() {
    if (!this.cfg || !this.refreshToken) return false;
    try {
      const resp = await fetch(`https://securetoken.googleapis.com/v1/token?key=${encodeURIComponent(this.cfg.apiKey)}`, {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: `grant_type=refresh_token&refresh_token=${encodeURIComponent(this.refreshToken)}`,
      });
      this._syncClock(resp);
      if (!resp.ok) return false;
      const d = await resp.json();
      if (d.id_token) {
        this.idToken = d.id_token;
        this.refreshToken = d.refresh_token || this.refreshToken;
        this.uid = d.user_id || this.uid;
        this._saveSession();
        return true;
      }
    } catch (_) {}
    return false;
  }

  async restoreSession() {
    try {
      const raw = typeof localStorage !== "undefined" ? localStorage.getItem(SESSION_KEY) : null;
      if (!raw) return false;
      const s = JSON.parse(raw);
      if (!s || !s.username || !s.uid) return false;
      this.uid = s.uid;
      this.username = s.username;
      this.role = s.role || (s.username === ADMIN_USERNAME ? "admin" : "player");
      this.idToken = s.idToken || "";
      this.refreshToken = s.refreshToken || "";
      this.offlineMode = Boolean(s.offlineMode);

      if (!this.offlineMode && this.cfg && this.refreshToken) {
        const refreshed = await this._refreshIdToken();
        if (!refreshed) {
          this._clearSession();
          return false;
        }
        this.online = true;
      }

      const acc = await this._fetchOwnAccount();
      const chk = this._checkAccountAllowed(acc);
      if (!chk.ok) {
        this.logout(chk.msg);
        return false;
      }
      this._enterLoggedIn(acc);
      return true;
    } catch (_) {
      return false;
    }
  }

  _checkAccountAllowed(acc) {
    if (!acc) return { ok: true };
    if (acc.deleted) return { ok: false, msg: "Tài khoản này đã bị xóa bởi Quản trị viên!" };
    const now = this.store.nowUnix();
    if (acc.banned_until && acc.banned_until > now) {
      const rem = acc.banned_until - now;
      const mins = Math.floor(rem / 60);
      const secs = rem % 60;
      const reason = acc.ban_reason ? ` Lý do: ${acc.ban_reason}` : "";
      return { ok: false, msg: `Tài khoản đang bị chặn — còn ${mins} phút ${secs} giây.${reason}` };
    }
    return { ok: true };
  }

  _enterLoggedIn(acc) {
    this.loggedIn = true;
    this.claimedGiftIds = Array.isArray(acc?.claimed_gift_ids) ? [...acc.claimed_gift_ids] : [];
    const disp = acc?.player_name || (this.username === ADMIN_USERNAME ? "Quản Trị Viên" : this.username);
    this.store.switchAccount(this.username, disp, acc?.save_json || "");
    if (acc && (acc.pending_gold > 0 || acc.pending_gems > 0)) {
      this._applyPendingRewards(acc.pending_gold, acc.pending_gems);
    }
    this._saveSession();
    this._startPolling();
    this.syncDown().catch(() => {});
    this.onAuthStateChange(true, this.username, this.role);
  }

  logout(toastMsg = "") {
    this.loggedIn = false;
    this.online = false;
    this.idToken = "";
    this.refreshToken = "";
    this.uid = "";
    this.username = "";
    this.role = "player";
    this.claimedGiftIds = [];
    clearInterval(this.pollTimer);
    this.pollTimer = null;
    this._clearSession();
    if (toastMsg) this.onToast(toastMsg);
    this.onAuthStateChange(false, "", "player");
  }

  // ---- REGISTER & LOGIN ----
  async register(rawUsername, password, rawDisplayName = "") {
    const uname = normalizeUsername(rawUsername);
    if (uname.length < 3 || uname.length > 20) {
      return { ok: false, msg: "Tên tài khoản phải từ 3–20 ký tự (chữ không dấu, số hoặc _)." };
    }
    if (uname === ADMIN_USERNAME) {
      return { ok: false, msg: "Tên tài khoản 'admin' thuộc hệ thống, hãy chọn tên khác!" };
    }
    if (!password || password.length < 6) {
      return { ok: false, msg: "Mật khẩu tối thiểu 6 ký tự!" };
    }
    const displayName = String(rawDisplayName || uname).trim().slice(0, 24) || uname;
    const email = usernameToEmail(uname);
    const pwHash = await sha256Hex(`vtst_salt_2026:${password}`);

    // Try real Firebase Auth first
    if (this.cfg && this.cfg.apiKey) {
      try {
        const resp = await fetch(
          `https://identitytoolkit.googleapis.com/v1/accounts:signUp?key=${encodeURIComponent(this.cfg.apiKey)}`,
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ email, password, returnSecureToken: true }),
          }
        );
        this._syncClock(resp);
        const data = await resp.json();
        if (!resp.ok) {
          const code = data?.error?.message || "";
          if (code.includes("EMAIL_EXISTS")) return { ok: false, msg: "Tài khoản này đã tồn tại! Hãy đăng nhập hoặc chọn tên khác." };
          if (code.includes("WEAK_PASSWORD")) return { ok: false, msg: "Mật khẩu quá yếu (tối thiểu 6 ký tự)!" };
          return { ok: false, msg: `Lỗi đăng ký: ${code || resp.status}` };
        }
        this.idToken = data.idToken;
        this.refreshToken = data.refreshToken || "";
        this.uid = data.localId;
        this.username = uname;
        this.role = "player";
        this.online = true;
        this.offlineMode = false;

        this.store.switchAccount(uname, displayName, "");
        const acc = this._buildAccountPayload(displayName, "player", 0, "", false, 0, 0);
        await this._writeAccountDoc(this.uid, acc);
        await this._writeUsernameDoc(uname, this.uid);
        this._mirrorLocalAccount(uname, { ...acc, pwHash });
        this._enterLoggedIn(acc);
        return { ok: true, msg: `Đăng ký thành công! Chào mừng ${displayName}!` };
      } catch (_) {
        // Fallback offline below
      }
    }

    // Offline local fallback
    const db = this._ensureLocalDb();
    if (db.accounts[uname] && !db.accounts[uname].deleted) {
      return { ok: false, msg: "Tài khoản này đã tồn tại!" };
    }
    this.uid = `local_${uname}_${Date.now()}`;
    this.username = uname;
    this.role = "player";
    this.online = false;
    this.offlineMode = true;
    this.store.switchAccount(uname, displayName, "");
    const acc = { ...this._buildAccountPayload(displayName, "player", 0, "", false, 0, 0), pwHash };
    db.accounts[uname] = acc;
    this._saveLocalDb(db);
    this._enterLoggedIn(acc);
    return { ok: true, msg: `Đăng ký thành công (chế độ cục bộ): ${displayName}!` };
  }

  async login(rawUsername, password) {
    const uname = normalizeUsername(rawUsername);
    if (!uname || !password) return { ok: false, msg: "Vui lòng nhập đầy đủ tài khoản và mật khẩu!" };
    const email = usernameToEmail(uname);
    const pwHash = await sha256Hex(`vtst_salt_2026:${password}`);

    // Try real Firebase Email/Password Auth
    if (this.cfg && this.cfg.apiKey) {
      try {
        const resp = await fetch(
          `https://identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key=${encodeURIComponent(this.cfg.apiKey)}`,
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ email, password, returnSecureToken: true }),
          }
        );
        this._syncClock(resp);
        const data = await resp.json();
        if (!resp.ok) {
          const code = data?.error?.message || "";
          if (code.includes("INVALID_LOGIN_CREDENTIALS") || code.includes("INVALID_PASSWORD") || code.includes("EMAIL_NOT_FOUND")) {
            return { ok: false, msg: "Sai tên tài khoản hoặc mật khẩu!" };
          }
          if (code.includes("TOO_MANY_ATTEMPTS")) return { ok: false, msg: "Đăng nhập sai quá nhiều lần, thử lại sau ít phút!" };
          return { ok: false, msg: `Đăng nhập thất bại: ${code || resp.status}` };
        }
        this.idToken = data.idToken;
        this.refreshToken = data.refreshToken || "";
        this.uid = data.localId;
        this.username = uname;
        this.role = uname === ADMIN_USERNAME ? "admin" : "player";
        this.online = true;
        this.offlineMode = false;

        let acc = await this._fetchOwnAccount();
        if (!acc) {
          // First-time admin or recreated account doc
          const defName = this.role === "admin" ? "Quản Trị Viên" : uname;
          this.store.switchAccount(uname, defName, "");
          acc = this._buildAccountPayload(defName, this.role, 0, "", false, 0, 0);
          await this._writeAccountDoc(this.uid, acc);
          await this._writeUsernameDoc(uname, this.uid).catch(() => {});
        } else {
          const chk = this._checkAccountAllowed(acc);
          if (!chk.ok) {
            this.logout();
            return chk;
          }
        }
        this._mirrorLocalAccount(uname, { ...acc, pwHash });
        this._enterLoggedIn(acc);
        return { ok: true, msg: this.role === "admin" ? "Đăng nhập Quản Trị Viên (GM Panel đã mở)!" : `Đăng nhập thành công: ${acc.player_name}!` };
      } catch (_) {
        // Offline fallback below
      }
    }

    // Offline fallback
    const db = this._ensureLocalDb();
    const acc = db.accounts[uname];
    if (!acc) return { ok: false, msg: "Tài khoản không tồn tại!" };
    const expectedHash = uname === ADMIN_USERNAME ? ADMIN_OFFLINE_HASH : acc.pwHash;
    if (pwHash !== expectedHash) return { ok: false, msg: "Sai tên tài khoản hoặc mật khẩu!" };
    const chk = this._checkAccountAllowed(acc);
    if (!chk.ok) return chk;
    this.uid = acc.uid;
    this.username = uname;
    this.role = uname === ADMIN_USERNAME ? "admin" : (acc.role || "player");
    this.online = false;
    this.offlineMode = true;
    this._enterLoggedIn(acc);
    return { ok: true, msg: this.role === "admin" ? "Đăng nhập Admin (chế độ cục bộ)!" : `Chào mừng trở lại, ${acc.player_name}!` };
  }

  _buildAccountPayload(playerName, role, bannedUntil, banReason, deleted, pendingGold, pendingGems) {
    const st = this.store.state;
    const eff = this.store.getEffectiveStats();
    return {
      uid: this.uid,
      username: this.username,
      email: usernameToEmail(this.username),
      player_name: String(playerName || st.player_name || this.username).slice(0, 24),
      role: role || this.role,
      level: Math.max(1, Math.min(100, Number(st.level) || 1)),
      power: Math.max(0, Math.floor(Number(eff.power) || 0)),
      fish_name: String(this.store.getSelectedFish().name || "Cá Bảy Màu Xanh").slice(0, 40),
      starfish_total: Math.min(120, Math.max(0, Math.floor(Number(st.starfish_total) || 0))),
      avatar_id: st.avatar_id || "av_01",
      guild_name: String(st.guild_name || "").slice(0, 24),
      gold: Math.max(0, Math.floor(Number(st.gold) || 0)),
      gems: Math.max(0, Math.floor(Number(st.gems) || 0)),
      best_score: Math.max(0, Math.floor(Number(st.best_score) || 0)),
      banned_until: Math.max(0, Math.floor(Number(bannedUntil) || 0)),
      ban_reason: String(banReason || "").slice(0, 160),
      deleted: Boolean(deleted),
      save_json: JSON.stringify(st),
      claimed_gift_ids: (this.claimedGiftIds || []).slice(-200),
      pending_gold: Math.max(0, Math.floor(Number(pendingGold) || 0)),
      pending_gems: Math.max(0, Math.floor(Number(pendingGems) || 0)),
      updated_at: this.store.nowUnix(),
    };
  }

  _mirrorLocalAccount(uname, acc) {
    const db = this._ensureLocalDb();
    db.accounts[uname] = { ...(db.accounts[uname] || {}), ...acc };
    this._saveLocalDb(db);
  }

  async _writeAccountDoc(uid, payload) {
    if (!this.online) return false;
    const fields = {};
    for (const [k, v] of Object.entries(payload)) fields[k] = fsVal(v);
    const resp = await fetch(`${this._fsBase()}/accounts/${encodeURIComponent(uid)}`, {
      method: "PATCH",
      headers: this._authHeaders(),
      body: JSON.stringify({ fields }),
    });
    this._syncClock(resp);
    return resp.ok;
  }

  async _writeUsernameDoc(uname, uid) {
    if (!this.online) return false;
    const resp = await fetch(`${this._fsBase()}/usernames/${encodeURIComponent(uname)}`, {
      method: "PATCH",
      headers: this._authHeaders(),
      body: JSON.stringify({
        fields: {
          uid: fsVal(uid),
          username: fsVal(uname),
          created_at: fsVal(this.store.nowUnix()),
        },
      }),
    });
    return resp.ok;
  }

  async _fetchOwnAccount() {
    if (this.online && this.uid) {
      try {
        const resp = await fetch(`${this._fsBase()}/accounts/${encodeURIComponent(this.uid)}`, {
          headers: { Authorization: `Bearer ${this.idToken}` },
        });
        this._syncClock(resp);
        if (resp.ok) return fromFsDoc(await resp.json());
        if (resp.status === 404) return null;
      } catch (_) {}
    }
    const db = this._ensureLocalDb();
    return db.accounts[this.username] || null;
  }

  scheduleSaveCloud() {
    if (!this.loggedIn) return;
    clearTimeout(this.saveDebounce);
    this.saveDebounce = setTimeout(() => {
      this.pushAccountState().catch(() => {});
    }, 1200);
  }

  async pushAccountState() {
    if (!this.loggedIn) return;
    const cur = await this._fetchOwnAccount();
    if (cur && cur.deleted) {
      this.logout("Tài khoản đã bị Quản trị viên xóa!");
      return;
    }
    const payload = this._buildAccountPayload(
      this.store.state.player_name,
      cur?.role || this.role,
      cur?.banned_until || 0,
      cur?.ban_reason || "",
      false,
      cur?.pending_gold || 0,
      cur?.pending_gems || 0
    );
    this._mirrorLocalAccount(this.username, payload);
    if (this.online) await this._writeAccountDoc(this.uid, payload).catch(() => {});
  }

  _applyPendingRewards(goldAdd, gemsAdd) {
    const g = Math.max(0, Math.floor(Number(goldAdd) || 0));
    const k = Math.max(0, Math.floor(Number(gemsAdd) || 0));
    if (g <= 0 && k <= 0) return;
    this.store.state.gold += g;
    this.store.state.gems += k;
    this.store.save();
    const parts = [];
    if (g > 0) parts.push(`+${formatNum(g)} Vàng`);
    if (k > 0) parts.push(`+${formatNum(k)} Kim Cương`);
    this.onToast(`🎉 Đã nhận quà từ Admin: ${parts.join(" & ")}!`);
  }

  _startPolling() {
    clearInterval(this.pollTimer);
    this.pollTimer = setInterval(() => {
      if (this.loggedIn) this.syncDown().catch(() => {});
    }, 8000);
  }

  async syncDown() {
    if (!this.loggedIn) return;
    // 1. Check moderation status & pending top-up/admin grants
    const acc = await this._fetchOwnAccount();
    const chk = this._checkAccountAllowed(acc);
    if (!chk.ok) {
      this.logout(chk.msg);
      return;
    }
    let dirty = false;
    if (acc && (acc.pending_gold > 0 || acc.pending_gems > 0)) {
      this._applyPendingRewards(acc.pending_gold, acc.pending_gems);
      dirty = true;
    }

    // 2. Check global server gifts
    const gifts = await this.listServerGifts();
    for (const gf of gifts) {
      const gid = gf._docId || gf.id;
      if (!gid || this.claimedGiftIds.includes(gid)) continue;
      this.claimedGiftIds.push(gid);
      const gg = Number(gf.gold || 0), gk = Number(gf.gems || 0);
      this.store.state.gold += gg;
      this.store.state.gems += gk;
      dirty = true;
      const parts = [];
      if (gg > 0) parts.push(`+${formatNum(gg)} Vàng`);
      if (gk > 0) parts.push(`+${formatNum(gk)} KC`);
      this.onToast(`🎁 Quà Toàn Server (${parts.join(", ")}): ${gf.message || "Cảm ơn bạn đã chơi!"}`);
    }

    if (dirty) {
      this.store.save();
      const cleanPayload = this._buildAccountPayload(
        this.store.state.player_name,
        acc?.role || this.role,
        acc?.banned_until || 0,
        acc?.ban_reason || "",
        false,
        0,
        0
      );
      this._mirrorLocalAccount(this.username, cleanPayload);
      if (this.online) await this._writeAccountDoc(this.uid, cleanPayload).catch(() => {});
    }

    // 3. Refresh leaderboard & chat
    await this.fetchLeaderboard().catch(() => {});
    await this.fetchChatMessages().catch(() => {});
  }

  // ---- LEADERBOARD (Real Players ONLY — Score / Power / Level!) ----
  async fetchLeaderboard() {
    const byUid = new Map();
    // Always merge real local registry accounts first (useful offline or single-browser)
    const db = this._ensureLocalDb();
    for (const acc of Object.values(db.accounts || {})) {
      if (!acc || acc.deleted) continue;
      byUid.set(acc.uid || acc.username, {
        uid: acc.uid || acc.username,
        name: acc.player_name || acc.username || "Thợ Săn",
        score: Math.max(0, Number(acc.best_score) || 0),
        power: Math.max(0, Number(acc.power) || 0),
        level: Math.max(1, Number(acc.level) || 1),
        fish: acc.fish_name || "Cá Bảy Màu Xanh",
        starfish: Math.min(120, Math.max(0, Number(acc.starfish_total) || 0)),
        isMe: acc.uid === this.uid || acc.username === this.username,
      });
    }

    if (this.online) {
      // 1. Read leaderboard collection (public real player scores/power/level)
      const resp = await fetch(`${this._fsBase()}/leaderboard?pageSize=50`, {
        headers: { Authorization: `Bearer ${this.idToken}` },
      }).catch(() => null);
      if (resp && resp.ok) {
        this._syncClock(resp);
        const data = await resp.json();
        for (const doc of data.documents || []) {
          const f = fromFsDoc(doc);
          if (!f) continue;
          const uid = f.uid || f._docId;
          if (!uid) continue;
          byUid.set(uid, {
            uid,
            name: f.name || f.player_name || "Thợ Săn",
            score: Math.max(0, Number(f.score) || 0),
            power: Math.max(0, Number(f.power) || 0),
            level: Math.max(1, Number(f.level) || 1),
            fish: f.fish || "Cá Bảy Màu Xanh",
            starfish: Math.min(120, Math.max(0, Number(f.starfish) || 0)),
            isMe: uid === this.uid,
          });
        }
      }
      // 2. Admin-only enrichment from accounts collection so players with 0 score appear in Power/Level rankings
      // without exposing email PII or causing 403 noise for normal players.
      if (this.isAdmin()) {
        const accResp = await fetch(`${this._fsBase()}/accounts?pageSize=60`, {
          headers: { Authorization: `Bearer ${this.idToken}` },
        }).catch(() => null);
        if (accResp && accResp.ok) {
          const accData = await accResp.json();
          for (const doc of accData.documents || []) {
            const a = fromFsDoc(doc);
            if (!a || a.deleted) continue;
            const uid = a.uid || a._docId;
            if (!uid) continue;
            const prev = byUid.get(uid) || {};
            byUid.set(uid, {
              uid,
              name: a.player_name || a.username || prev.name || "Thợ Săn",
              score: Math.max(Number(prev.score) || 0, Number(a.best_score) || 0),
              power: Math.max(Number(prev.power) || 0, Number(a.power) || 0),
              level: Math.max(Number(prev.level) || 1, Number(a.level) || 1),
              fish: a.fish_name || prev.fish || "Cá Bảy Màu Xanh",
              starfish: Math.max(Number(prev.starfish) || 0, Number(a.starfish_total) || 0),
              isMe: uid === this.uid,
            });
          }
        }
      }
    }

    // Ensure current player's live stats are always authoritative
    const meEff = this.store.getEffectiveStats();
    byUid.set(this.uid || this.username, {
      uid: this.uid || this.username,
      name: this.store.state.player_name || this.username || "Thợ Săn Biển",
      score: Math.max(0, Number(this.store.state.best_score) || 0),
      power: meEff.power,
      level: Math.max(1, Number(this.store.state.level) || 1),
      fish: this.store.getSelectedFish().name,
      starfish: Math.min(120, Math.max(0, Number(this.store.state.starfish_total) || 0)),
      isMe: true,
    });

    this.store.leaderboard = Array.from(byUid.values());
    this.store.leaderboard.sort((a, b) => (b.score || 0) - (a.score || 0));
    this.store.emit();
  }

  async pushScore(score) {
    if (!this.online || !this.loggedIn) return;
    const pname = String(this.store.state.player_name || this.username || "Thợ Săn Biển").trim().slice(0, 24) || "Thợ Săn Biển";
    const fish = String(this.store.getSelectedFish().name || "Cá Bảy Màu Xanh").slice(0, 40);
    const eff = this.store.getEffectiveStats();
    const lv = Math.max(1, Math.min(100, Math.floor(Number(this.store.state.level) || 1)));
    const safeScore = Math.max(0, Math.floor(Number(score) || Number(this.store.state.best_score) || 0));
    await fetch(`${this._fsBase()}/leaderboard/${encodeURIComponent(this.uid)}`, {
      method: "PATCH",
      headers: this._authHeaders(),
      body: JSON.stringify({
        fields: {
          uid: fsVal(this.uid),
          name: fsVal(pname),
          score: fsVal(safeScore),
          power: fsVal(Math.floor(eff.power)),
          level: fsVal(lv),
          fish: fsVal(fish),
          starfish: fsVal(Math.min(120, this.store.state.starfish_total || 0)),
          updated_at: fsVal(this.store.nowUnix()),
        },
      }),
    }).catch(() => {});
  }

  // ---- CHAT (with real docIds + Admin Delete + ZERO AI bots!) ----
  async fetchChatMessages() {
    if (!this.online) return;
    const resp = await fetch(`${this._fsBase()}/chat_messages?pageSize=60`, {
      headers: { Authorization: `Bearer ${this.idToken}` },
    });
    this._syncClock(resp);
    if (!resp.ok) return;
    const data = await resp.json();
    const docs = (data.documents || []).map(fromFsDoc).filter(Boolean);
    docs.sort((a, b) => (a.created_at || 0) - (b.created_at || 0));
    const grouped = { "Thế Giới": [], "Bang Hội": [], "Hệ Thống": [], "Riêng": [] };
    for (const d of docs) {
      const ch = grouped[d.channel] ? d.channel : "Thế Giới";
      grouped[ch].push({
        id: d._docId,
        uid: d.uid,
        sender: d.sender || "Thợ Săn",
        avatar_id: d.avatar_id || "av_01",
        text: d.text || "",
        system: d.channel === "Hệ Thống" || d.sender === "Hệ Thống",
        mine: d.uid === this.uid,
        created_at: d.created_at || 0,
      });
    }
    for (const ch of ["Thế Giới", "Bang Hội", "Hệ Thống"]) {
      this.store.chatMessages[ch] = grouped[ch].slice(-40);
    }
    this.store.emit();
  }

  async pushChat(channel, text, asSystem = false) {
    if (!this.loggedIn) return false;
    if (channel === "Hệ Thống" && !this.isAdmin()) return false;
    if (channel === "Bang Hội" && !this.store.state.guild_name) return false;
    const sender = asSystem ? "Hệ Thống" : (String(this.store.state.player_name || this.username).trim().slice(0, 24) || "Thợ Săn");
    const clean = String(text || "").trim().slice(0, 140);
    if (!clean) return false;
    if (this.online) {
      const resp = await fetch(`${this._fsBase()}/chat_messages`, {
        method: "POST",
        headers: this._authHeaders(),
        body: JSON.stringify({
          fields: {
            uid: fsVal(this.uid),
            channel: fsVal(channel),
            sender: fsVal(sender),
            avatar_id: fsVal(this.store.state.avatar_id || "av_01"),
            text: fsVal(clean),
            created_at: fsVal(this.store.nowUnix()),
          },
        }),
      }).catch(() => null);
      if (resp && resp.ok) await this.fetchChatMessages().catch(() => {});
    }
    return true;
  }

  async adminDeleteChatMessage(msgId, channel, idxFallback = -1) {
    if (!this.isAdmin()) return { ok: false, msg: "Chỉ Admin mới có quyền xóa chat!" };
    if (this.online && msgId) {
      await fetch(`${this._fsBase()}/chat_messages/${encodeURIComponent(msgId)}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${this.idToken}` },
      }).catch(() => {});
    }
    const list = this.store.chatMessages[channel] || [];
    if (msgId) {
      this.store.chatMessages[channel] = list.filter((m) => m.id !== msgId);
    } else if (idxFallback >= 0 && idxFallback < list.length) {
      list.splice(idxFallback, 1);
    }
    this.store.emit();
    return { ok: true, msg: "Đã xóa tin nhắn khỏi kênh chat!" };
  }

  async adminClearChatChannel(channel) {
    if (!this.isAdmin()) return { ok: false, msg: "Chỉ Admin mới có quyền xóa chat!" };
    const list = [...(this.store.chatMessages[channel] || [])];
    if (this.online) {
      for (const m of list) {
        if (m.id) {
          await fetch(`${this._fsBase()}/chat_messages/${encodeURIComponent(m.id)}`, {
            method: "DELETE",
            headers: { Authorization: `Bearer ${this.idToken}` },
          }).catch(() => {});
        }
      }
    }
    this.store.chatMessages[channel] = [];
    this.store.emit();
    return { ok: true, msg: `Đã xóa toàn bộ tin nhắn kênh [${channel}]!` };
  }

  // ---- VIETQR TOP-UP REQUESTS ----
  async submitTopupRequest(pkg, transferNote, userNote = "") {
    if (!this.loggedIn) return { ok: false, msg: "Vui lòng đăng nhập trước khi nạp!" };
    const now = this.store.nowUnix();
    const reqId = `req_${now}_${Math.floor(Math.random() * 9000 + 1000)}`;
    const rec = {
      uid: this.uid,
      username: this.username,
      player_name: String(this.store.state.player_name || this.username).slice(0, 24),
      package_id: pkg.id,
      vnd_amount: pkg.vnd,
      gems_amount: pkg.gems,
      transfer_note: String(transferNote).slice(0, 120),
      user_note: String(userNote || "").trim().slice(0, 160),
      status: "pending",
      created_at: now,
      reviewed_at: 0,
      reviewed_by: "",
    };
    const db = this._ensureLocalDb();
    db.topups.unshift({ ...rec, _docId: reqId });
    this._saveLocalDb(db);

    if (this.online) {
      const fields = {};
      for (const [k, v] of Object.entries(rec)) fields[k] = fsVal(v);
      const resp = await fetch(`${this._fsBase()}/topup_requests/${encodeURIComponent(reqId)}`, {
        method: "PATCH",
        headers: this._authHeaders(),
        body: JSON.stringify({ fields }),
      }).catch(() => null);
      if (resp) this._syncClock(resp);
    }
    return { ok: true, reqId, msg: `Đã gửi xác nhận nạp ${formatNum(pkg.gems)} KC! Vui lòng chờ Admin duyệt.` };
  }

  async listTopupRequests(onlyMine = false) {
    let rows = [];
    if (this.online) {
      try {
        let resp;
        if (onlyMine && !this.isAdmin()) {
          resp = await fetch(`${this._fsBase()}:runQuery`, {
            method: "POST",
            headers: this._authHeaders(),
            body: JSON.stringify({
              structuredQuery: {
                from: [{ collectionId: "topup_requests" }],
                where: {
                  fieldFilter: {
                    field: { fieldPath: "uid" },
                    op: "EQUAL",
                    value: { stringValue: this.uid },
                  },
                },
                limit: 30,
              },
            }),
          });
          if (resp.ok) {
            const arr = await resp.json();
            rows = (arr || []).map((r) => fromFsDoc(r?.document)).filter(Boolean);
          }
        } else {
          resp = await fetch(`${this._fsBase()}/topup_requests?pageSize=60`, {
            headers: { Authorization: `Bearer ${this.idToken}` },
          });
          if (resp.ok) {
            const d = await resp.json();
            rows = (d.documents || []).map(fromFsDoc).filter(Boolean);
          }
        }
      } catch (_) {}
    }
    if (rows.length === 0) {
      const db = this._ensureLocalDb();
      rows = onlyMine ? db.topups.filter((x) => x.username === this.username || x.uid === this.uid) : [...db.topups];
    }
    rows.sort((a, b) => (b.created_at || 0) - (a.created_at || 0));
    return rows;
  }

  async adminReviewTopup(reqObj, approve) {
    if (!this.isAdmin()) return { ok: false, msg: "Chỉ Admin mới có quyền duyệt nạp!" };
    const reqId = reqObj._docId || reqObj.id;
    const status = approve ? "approved" : "rejected";
    const now = this.store.nowUnix();
    const updated = { ...reqObj, status, reviewed_at: now, reviewed_by: this.username };
    delete updated._docId;

    // Update local mirror
    const db = this._ensureLocalDb();
    const lt = db.topups.find((x) => x._docId === reqId);
    if (lt) { lt.status = status; lt.reviewed_at = now; lt.reviewed_by = this.username; }
    if (approve && db.accounts[reqObj.username]) {
      db.accounts[reqObj.username].pending_gems = (db.accounts[reqObj.username].pending_gems || 0) + Number(reqObj.gems_amount || 0);
    }
    this._saveLocalDb(db);

    if (this.online && reqId) {
      const fields = {};
      for (const [k, v] of Object.entries(updated)) fields[k] = fsVal(v);
      await fetch(`${this._fsBase()}/topup_requests/${encodeURIComponent(reqId)}`, {
        method: "PATCH",
        headers: this._authHeaders(),
        body: JSON.stringify({ fields }),
      }).catch(() => {});

      if (approve && reqObj.uid) {
        await this.adminGrantAccount(reqObj.uid, reqObj.username, 0, Number(reqObj.gems_amount || 0));
      }
    } else if (approve && reqObj.username === this.username) {
      this._applyPendingRewards(0, Number(reqObj.gems_amount || 0));
    }
    return {
      ok: true,
      msg: approve
        ? `Đã DUYỆT đơn ${reqObj.transfer_note} → +${formatNum(reqObj.gems_amount)} KC cho ${reqObj.username}!`
        : `Đã TỪ CHỐI đơn nạp của ${reqObj.username}.`,
    };
  }

  // ---- ADMIN SERVER GIFTS & ACCOUNT MODERATION ----
  async listServerGifts() {
    if (this.online) {
      try {
        const resp = await fetch(`${this._fsBase()}/server_gifts?pageSize=40`, {
          headers: { Authorization: `Bearer ${this.idToken}` },
        });
        if (resp.ok) {
          const d = await resp.json();
          return (d.documents || []).map(fromFsDoc).filter(Boolean);
        }
      } catch (_) {}
    }
    return this._ensureLocalDb().gifts || [];
  }

  async adminBroadcastServerGift(gold, gems, message) {
    if (!this.isAdmin()) return { ok: false, msg: "Chỉ Admin mới có quyền tặng quà toàn server!" };
    const g = Math.max(0, Math.floor(Number(gold) || 0));
    const k = Math.max(0, Math.floor(Number(gems) || 0));
    if (g <= 0 && k <= 0) return { ok: false, msg: "Nhập ít nhất Vàng hoặc Kim Cương > 0!" };
    const msg = String(message || "Quà tri ân toàn server từ Admin!").trim().slice(0, 180);
    const now = this.store.nowUnix();
    const gid = `gift_${now}_${Math.floor(Math.random() * 900 + 100)}`;
    const payload = { gold: g, gems: k, message: msg, created_by: this.username, created_at: now };

    const db = this._ensureLocalDb();
    db.gifts.push({ ...payload, _docId: gid });
    this._saveLocalDb(db);

    if (this.online) {
      const fields = {};
      for (const [key, val] of Object.entries(payload)) fields[key] = fsVal(val);
      await fetch(`${this._fsBase()}/server_gifts/${encodeURIComponent(gid)}`, {
        method: "PATCH",
        headers: this._authHeaders(),
        body: JSON.stringify({ fields }),
      }).catch(() => {});
    }
    const parts = [];
    if (g > 0) parts.push(`+${formatNum(g)} Vàng`);
    if (k > 0) parts.push(`+${formatNum(k)} KC`);
    await this.pushChat("Hệ Thống", `[QUÀ TOÀN SERVER] Admin vừa tặng ${parts.join(" & ")} — ${msg}`, true);
    await this.syncDown();
    return { ok: true, msg: `Đã phát quà toàn server: ${parts.join(" & ")}!` };
  }

  async adminListAccounts() {
    if (!this.isAdmin()) return [];
    let list = [];
    if (this.online) {
      try {
        const resp = await fetch(`${this._fsBase()}/accounts?pageSize=100`, {
          headers: { Authorization: `Bearer ${this.idToken}` },
        });
        if (resp.ok) {
          const d = await resp.json();
          list = (d.documents || []).map(fromFsDoc).filter(Boolean);
        }
      } catch (_) {}
    }
    const localAccs = Object.values(this._ensureLocalDb().accounts || {});
    for (const la of localAccs) {
      if (!list.some((x) => x.username === la.username)) list.push(la);
    }
    list.sort((a, b) => (a.role === "admin" ? -1 : b.role === "admin" ? 1 : (b.updated_at || 0) - (a.updated_at || 0)));
    return list;
  }

  async adminGrantAccount(targetUid, targetUsername, goldAdd, gemsAdd) {
    if (!this.isAdmin()) return { ok: false, msg: "Chỉ Admin mới có quyền!" };
    const g = Math.max(0, Math.floor(Number(goldAdd) || 0));
    const k = Math.max(0, Math.floor(Number(gemsAdd) || 0));
    if (g <= 0 && k <= 0) return { ok: false, msg: "Nhập số Vàng hoặc KC > 0!" };

    const db = this._ensureLocalDb();
    if (db.accounts[targetUsername]) {
      db.accounts[targetUsername].pending_gold = (db.accounts[targetUsername].pending_gold || 0) + g;
      db.accounts[targetUsername].pending_gems = (db.accounts[targetUsername].pending_gems || 0) + k;
      this._saveLocalDb(db);
    }
    if (this.online && targetUid && !String(targetUid).startsWith("local_")) {
      const resp = await fetch(`${this._fsBase()}/accounts/${encodeURIComponent(targetUid)}`, {
        headers: { Authorization: `Bearer ${this.idToken}` },
      }).catch(() => null);
      if (resp && resp.ok) {
        const acc = fromFsDoc(await resp.json());
        if (acc) {
          acc.pending_gold = (acc.pending_gold || 0) + g;
          acc.pending_gems = (acc.pending_gems || 0) + k;
          acc.updated_at = this.store.nowUnix();
          delete acc._docId;
          await this._writeAccountDoc(targetUid, acc);
        }
      }
    }
    if (targetUsername === this.username) await this.syncDown();
    return { ok: true, msg: `Đã gửi +${formatNum(g)} Vàng, +${formatNum(k)} KC tới ${targetUsername}!` };
  }

  async adminBanAccount(targetUid, targetUsername, minutes, reason = "Vi phạm quy định") {
    if (!this.isAdmin()) return { ok: false, msg: "Chỉ Admin mới có quyền chặn tài khoản!" };
    if (targetUsername === ADMIN_USERNAME) return { ok: false, msg: "Không thể tự chặn tài khoản Admin!" };
    const mins = Math.max(0, Math.floor(Number(minutes) || 0));
    const until = mins > 0 ? this.store.nowUnix() + mins * 60 : 0;
    const cleanReason = mins > 0 ? String(reason || "Vi phạm quy định").slice(0, 160) : "";

    const db = this._ensureLocalDb();
    if (db.accounts[targetUsername]) {
      db.accounts[targetUsername].banned_until = until;
      db.accounts[targetUsername].ban_reason = cleanReason;
      this._saveLocalDb(db);
    }
    if (this.online && targetUid && !String(targetUid).startsWith("local_")) {
      const resp = await fetch(`${this._fsBase()}/accounts/${encodeURIComponent(targetUid)}`, {
        headers: { Authorization: `Bearer ${this.idToken}` },
      }).catch(() => null);
      if (resp && resp.ok) {
        const acc = fromFsDoc(await resp.json());
        if (acc) {
          acc.banned_until = until;
          acc.ban_reason = cleanReason;
          acc.updated_at = this.store.nowUnix();
          delete acc._docId;
          await this._writeAccountDoc(targetUid, acc);
        }
      }
    }
    return {
      ok: true,
      msg: mins > 0 ? `Đã chặn tài khoản [${targetUsername}] trong ${mins} phút!` : `Đã gỡ chặn tài khoản [${targetUsername}]!`,
    };
  }

  async adminDeleteAccount(targetUid, targetUsername) {
    if (!this.isAdmin()) return { ok: false, msg: "Chỉ Admin mới có quyền xóa tài khoản!" };
    if (targetUsername === ADMIN_USERNAME) return { ok: false, msg: "Không thể xóa tài khoản Admin!" };

    const db = this._ensureLocalDb();
    if (db.accounts[targetUsername]) {
      db.accounts[targetUsername].deleted = true;
      delete db.accounts[targetUsername];
      this._saveLocalDb(db);
    }
    if (this.online && targetUid && !String(targetUid).startsWith("local_")) {
      // First mark deleted=true briefly or delete directly from accounts, usernames, leaderboard
      await fetch(`${this._fsBase()}/accounts/${encodeURIComponent(targetUid)}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${this.idToken}` },
      }).catch(() => {});
      await fetch(`${this._fsBase()}/usernames/${encodeURIComponent(targetUsername)}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${this.idToken}` },
      }).catch(() => {});
      await fetch(`${this._fsBase()}/leaderboard/${encodeURIComponent(targetUid)}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${this.idToken}` },
      }).catch(() => {});
    }
    return { ok: true, msg: `Đã xóa vĩnh viễn tài khoản [${targetUsername}]!` };
  }
}
