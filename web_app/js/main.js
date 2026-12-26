// Main Application Entry — Auth Gate + Native HTML5/CSS3 + 60fps HiDPI Canvas Engine + GM Panel
import { AudioEngine } from "./audio.js";
import { GameStore } from "./economy.js?v=20";
import { FirebaseOnline } from "./firebase.js?v=20";
import { HomeUI } from "./ui_home.js?v=20";
import { ModalsController } from "./ui_modals.js?v=20";
import { OceanEngine } from "./ocean_engine.js?v=20";

let toastTimer = null;
function showToast(msg) {
  const el = document.getElementById("toast");
  el.textContent = msg;
  el.classList.remove("hidden");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.add("hidden"), 3600);
}

let activeHomeRef = null;
let activeOceanRef = null;

// True edge-to-edge fullscreen stage layout for PC, Tablet, iOS & Android (Portrait AND Landscape)!
function fitStage() {
  const stage = document.getElementById("stage");
  const vv = window.visualViewport;
  const vw = Math.round((vv && vv.width) || window.innerWidth || document.documentElement.clientWidth);
  const vh = Math.round((vv && vv.height) || window.innerHeight || document.documentElement.clientHeight);
  if (!stage || vw <= 0 || vh <= 0) return;

  const isPortrait = vw < vh;
  if (isPortrait) {
    document.body.classList.add("mobile-portrait");
    document.body.classList.remove("mobile-landscape");
    stage.style.width = `${vw}px`;
    stage.style.height = `${vh}px`;
    stage.style.transform = "none";
    window.__GAME_VIEW = { w: vw, h: vh, scale: 1, portrait: true };
  } else {
    document.body.classList.remove("mobile-portrait");
    document.body.classList.toggle("mobile-landscape", vh <= 540);
    // Dynamically expand logical width (on wide phones/ultrawides) or height (on 4:3 tablets) so ZERO black bars appear!
    const baseRatio = 1280 / 720;
    const ratio = vw / vh;
    let stageW, stageH, scale;
    if (ratio >= baseRatio) {
      stageH = 720;
      scale = vh / 720;
      stageW = Math.max(1280, Math.round(vw / scale));
    } else {
      stageW = 1280;
      scale = vw / 1280;
      stageH = Math.max(720, Math.round(vh / scale));
    }
    stage.style.width = `${stageW}px`;
    stage.style.height = `${stageH}px`;
    stage.style.transform = `translate(-50%, -50%) scale(${scale})`;
    window.__GAME_VIEW = { w: stageW, h: stageH, scale, portrait: false };
  }

  if (activeHomeRef) activeHomeRef.syncViewport();
  if (activeOceanRef && activeOceanRef.running) activeOceanRef.syncViewport();
}
window.addEventListener("resize", fitStage);
window.addEventListener("orientationchange", () => setTimeout(fitStage, 120));
if (window.visualViewport) window.visualViewport.addEventListener("resize", fitStage);
fitStage();

async function boot() {
  const resp = await fetch("data/game_data.json", { cache: "no-store" });
  const rawData = await resp.json();

  const audio = new AudioEngine();
  const store = new GameStore(rawData, audio);

  const authScreen = document.getElementById("auth-screen");
  const homeScreen = document.getElementById("home-screen");
  const oceanScreen = document.getElementById("ocean-screen");
  const gmBtn = document.getElementById("btn-open-gm");

  let homeUI = null;
  let modals = null;
  let ocean = null;

  const firebase = new FirebaseOnline(store, showToast, (isLoggedIn, _uname, role) => {
    if (isLoggedIn) {
      authScreen.classList.remove("active");
      oceanScreen.classList.remove("active");
      homeScreen.classList.add("active");
      if (gmBtn) gmBtn.classList.toggle("hidden", role !== "admin");
      if (homeUI) {
        homeUI.active = true;
        fitStage();
        homeUI.renderHud();
        homeUI.renderChests();
      }
      audio.playBgm("home");
    } else {
      if (modals) modals.close();
      if (ocean && ocean.running) ocean.stop();
      if (homeUI) homeUI.active = false;
      if (gmBtn) gmBtn.classList.add("hidden");
      homeScreen.classList.remove("active");
      oceanScreen.classList.remove("active");
      authScreen.classList.add("active");
    }
  });

  homeUI = new HomeUI(store, showToast);
  activeHomeRef = homeUI;
  homeUI.active = false;
  modals = new ModalsController(store, firebase, showToast);
  ocean = new OceanEngine(store, firebase, () => {
    oceanScreen.classList.remove("active");
    homeScreen.classList.add("active");
    homeUI.active = true;
    homeUI.syncViewport();
    homeUI.renderHud();
    homeUI.renderChests();
    audio.playBgm("home");
  });
  activeOceanRef = ocean;
  fitStage();

  // ---- Wire Auth Screen (Login / Register) ----
  let authMode = "login";
  const tabLogin = document.getElementById("auth-tab-login");
  const tabReg = document.getElementById("auth-tab-reg");
  const dispWrap = document.getElementById("auth-disp-wrap");
  const pass2Wrap = document.getElementById("auth-pass2-wrap");
  const submitBtn = document.getElementById("auth-submit");
  const errEl = document.getElementById("auth-error");
  const inpUser = document.getElementById("auth-user");
  const inpDisp = document.getElementById("auth-disp");
  const inpPass = document.getElementById("auth-pass");
  const inpPass2 = document.getElementById("auth-pass2");

  const setAuthMode = (m) => {
    authMode = m;
    const isReg = m === "register";
    tabLogin.className = `btn-tab ${!isReg ? "active-gold" : ""}`;
    tabReg.className = `btn-tab ${isReg ? "active-gold" : ""}`;
    dispWrap.classList.toggle("hidden", !isReg);
    pass2Wrap.classList.toggle("hidden", !isReg);
    submitBtn.textContent = isReg ? "TẠO TÀI KHOẢN & VÀO GAME" : "ĐĂNG NHẬP VÀO GAME";
    errEl.classList.add("hidden");
  };
  tabLogin.onclick = () => setAuthMode("login");
  tabReg.onclick = () => setAuthMode("register");

  document.getElementById("auth-form").addEventListener("submit", async (e) => {
    e.preventDefault();
    errEl.classList.add("hidden");
    const u = inpUser.value.trim();
    const p = inpPass.value;
    if (authMode === "register" && p !== inpPass2.value) {
      errEl.textContent = "Mật khẩu xác nhận không khớp!";
      errEl.classList.remove("hidden");
      return;
    }
    submitBtn.disabled = true;
    submitBtn.textContent = authMode === "register" ? "ĐANG TẠO TÀI KHOẢN..." : "ĐANG ĐĂNG NHẬP...";
    try {
      const res = authMode === "register"
        ? await firebase.register(u, p, inpDisp.value.trim())
        : await firebase.login(u, p);
      if (!res.ok) {
        errEl.textContent = res.msg;
        errEl.classList.remove("hidden");
      } else {
        inpPass.value = "";
        inpPass2.value = "";
        showToast(res.msg);
      }
    } finally {
      submitBtn.disabled = false;
      submitBtn.textContent = authMode === "register" ? "TẠO TÀI KHOẢN & VÀO GAME" : "ĐĂNG NHẬP VÀO GAME";
    }
  });

  // ---- Wire Home Nav, Profile, GM Panel, Quick Buy Gems & Battle ----
  document.querySelectorAll("[data-modal]").forEach((btn) => {
    btn.addEventListener("click", () => modals.open(btn.dataset.modal));
  });
  const profBtn = document.getElementById("btn-open-profile");
  if (profBtn) {
    profBtn.addEventListener("click", () => modals.open("Hồ sơ"));
    profBtn.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") { e.preventDefault(); modals.open("Hồ sơ"); }
    });
  }
  if (gmBtn) gmBtn.addEventListener("click", () => modals.open("GM Panel"));

  document.getElementById("btn-play-ocean").addEventListener("click", () => {
    modals.close();
    homeUI.active = false;
    homeScreen.classList.remove("active");
    oceanScreen.classList.add("active");
    ocean.start();
  });

  store.onChange(() => {
    if (firebase.loggedIn) {
      homeUI.renderHud();
      homeUI.renderChests();
      firebase.scheduleSaveCloud();
    }
  });

  // Restore saved session if present; otherwise stay cleanly on Auth Screen
  await firebase.init();

  // 1-second chest timer & tank cleanliness yellowing refresher
  setInterval(() => {
    if (homeUI.active) {
      homeUI.renderChests();
      homeUI.renderCleanlinessMeter();
    }
  }, 1000);

  // Unified 60/30 FPS main animation loop
  let lastTs = performance.now();
  function frame(ts) {
    const fpsCap = store.state.prefs?.fps === 30 ? 30 : 60;
    const minInterval = 1000 / fpsCap;
    const elapsed = ts - lastTs;
    if (elapsed >= minInterval - 1) {
      const dt = Math.min(0.05, elapsed / 1000);
      lastTs = ts;
      if (homeUI.active) homeUI.tick(dt);
      if (ocean.running) ocean.tick(dt);
    }
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}

boot().catch((err) => {
  console.error("Boot error:", err);
  showToast("Lỗi tải dữ liệu game: " + err.message);
});
