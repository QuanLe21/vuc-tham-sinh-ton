/**
 * Builds the V2 High-Craft Realistic UI Approval Board:
 * - Embeds REAL painted bg_home_960.jpg & bg_ocean_960.jpg (offline data URIs)
 * - Embeds ALL 23 V2 256x256 3D-shaded metallic-glass SVG icons directly from assets/ui/icons/
 * - Outputs both:
 *     C:\Users\Quan le\.gemini\antigravity\brain\49f80133-4e33-4c92-941c-8bfa3b2d5389\ui_approval_board.html
 *     d:\Fish\design\ui_approval_board.html
 */
import fs from "node:fs";
import path from "node:path";

const ICON_DIR = "d:\\Fish\\assets\\ui\\icons";
const BG_HOME = fs.readFileSync("d:\\Fish\\design\\bg_home_960.jpg").toString("base64");
const BG_OCEAN = fs.readFileSync("d:\\Fish\\design\\bg_ocean_960.jpg").toString("base64");

const ICON_MAP = {
  shop: "icon_shop.svg", forge: "icon_forge.svg", equipment: "icon_equipment.svg",
  quests: "icon_quests.svg", mail: "icon_mail.svg", settings: "icon_settings.svg",
  rank: "icon_rank.svg", chat: "icon_chat.svg", guild: "icon_guild.svg",
  titles: "icon_titles.svg", collection: "icon_collection.svg", events: "icon_events.svg",
  fish: "icon_fish.svg", gold: "cur_gold.svg", diamond: "cur_diamond.svg",
  starfish: "cur_starfish.svg", chest_t1: "chest_t1.svg", chest_t3: "chest_t3.svg",
  chest_t5: "chest_t5.svg", chest_t7: "chest_t7.svg",
  btn_home_anchor: "btn_home_anchor.svg", btn_auto: "btn_auto.svg", btn_dash: "btn_dash.svg",
};

const iconData = {};
for (const [key, fname] of Object.entries(ICON_MAP)) {
  const raw = fs.readFileSync(path.join(ICON_DIR, fname), "utf8");
  iconData[key] = "data:image/svg+xml;base64," + Buffer.from(raw, "utf8").toString("base64");
}

const html = `<!DOCTYPE html>
<html lang="vi">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Duyệt Thiết Kế UI V2 (Chân Thực & Ánh Kim) — Vực Thẳm Sinh Tồn</title>
  <script src="https://www.gstatic.com/antigravity/web/dev/tailwindcss.min.js"></script>
  <style>
    * { box-sizing: border-box; }
    body {
      font-family: "Segoe UI", system-ui, -apple-system, sans-serif;
      background: #03101a;
      color: #f1f5f9;
      margin: 0;
    }
    .stage-home {
      background:
        linear-gradient(180deg, rgba(2,18,30,0.34) 0%, rgba(2,16,26,0.22) 50%, rgba(2,12,20,0.58) 100%),
        url("data:image/jpeg;base64,${BG_HOME}") center/cover no-repeat;
      position: relative;
      overflow: hidden;
    }
    .stage-ocean {
      background:
        linear-gradient(180deg, rgba(3,20,34,0.42) 0%, rgba(2,14,24,0.58) 100%),
        url("data:image/jpeg;base64,${BG_OCEAN}") center/cover no-repeat;
      position: relative;
      overflow: hidden;
    }
    .rays::before {
      content: "";
      position: absolute; inset: -20%;
      background: repeating-linear-gradient(106deg, rgba(255,248,200,0.06) 0 46px, transparent 46px 140px);
      pointer-events: none;
    }
    /* Ornate 3D Chamfered Glass & Antique Gold Frame */
    .glass-panel {
      background: linear-gradient(180deg, rgba(11,48,70,0.88) 0%, rgba(5,24,37,0.93) 55%, rgba(3,14,23,0.95) 100%);
      backdrop-filter: blur(12px);
      -webkit-backdrop-filter: blur(12px);
      border: 2.5px solid #e6b94c;
      border-radius: 18px;
      box-shadow:
        0 18px 46px rgba(0,0,0,0.68),
        0 0 0 1px rgba(92,56,7,0.9),
        inset 0 2px 0 rgba(255,248,201,0.42),
        inset 0 -3px 10px rgba(0,0,0,0.6),
        inset 0 0 28px rgba(34,211,238,0.14);
      position: relative;
    }
    .glass-panel::before {
      content: "";
      position: absolute; inset: 4px;
      border-radius: 13px;
      border: 1px solid rgba(34,211,238,0.28);
      pointer-events: none;
    }
    .corner-rivet {
      position: absolute; width: 10px; height: 10px; border-radius: 999px;
      background: radial-gradient(circle at 35% 30%, #fffbe0, #f1c047 50%, #6f4609);
      box-shadow: 0 2px 4px rgba(0,0,0,0.8);
      z-index: 4;
    }
    .r-tl { top: 8px; left: 8px; } .r-tr { top: 8px; right: 8px; }
    .r-bl { bottom: 8px; left: 8px; } .r-br { bottom: 8px; right: 8px; }

    /* Engraved Header Ribbon */
    .ribbon {
      background: linear-gradient(180deg, #1b5c80 0%, #0a3149 52%, #051c2c 100%);
      border: 2px solid #f0c75a;
      border-radius: 12px;
      box-shadow: 0 6px 18px rgba(0,0,0,0.55), inset 0 1px 0 rgba(255,248,201,0.48), inset 0 -2px 6px rgba(0,0,0,0.5);
    }
    /* Embossed 3D Metallic Gold CTA Button */
    .btn-gold {
      background: linear-gradient(180deg, #fff5a8 0%, #fbbf24 38%, #d97706 78%, #92400e 100%);
      color: #231102;
      font-weight: 900;
      letter-spacing: 0.04em;
      text-shadow: 0 1px 0 rgba(255,255,255,0.5);
      border: 2px solid #fff8c9;
      box-shadow: 0 6px 18px rgba(245,158,11,0.45), 0 3px 0 #78350f, inset 0 2px 0 rgba(255,255,255,0.65);
      transition: transform 0.12s ease, filter 0.12s ease;
    }
    .btn-gold:hover { filter: brightness(1.09); transform: translateY(-1px); }
    .btn-gold:active { transform: translateY(1px); }
    .btn-teal {
      background: linear-gradient(180deg, #1b5a7c 0%, #0c354c 60%, #061f2f 100%);
      color: #e0f2fe;
      font-weight: 700;
      border: 1.5px solid #d9ab3e;
      box-shadow: 0 4px 10px rgba(0,0,0,0.4), inset 0 1px 0 rgba(186,230,253,0.32);
    }
    .btn-teal:hover { border-color: #fde047; filter: brightness(1.14); }
    .btn-green {
      background: linear-gradient(180deg, #86efac 0%, #22c55e 48%, #15803d 100%);
      color: #052e16; font-weight: 800;
      border: 1.5px solid #dcfce7;
      box-shadow: 0 4px 12px rgba(34,197,94,0.35), 0 2px 0 #14532d, inset 0 1px 0 rgba(255,255,255,0.5);
    }
    .btn-red {
      background: linear-gradient(180deg, #fca5a5 0%, #dc2626 52%, #7f1d1d 100%);
      color: #ffffff; font-weight: 800;
      border: 1.5px solid #fecaca;
      box-shadow: 0 4px 10px rgba(220,38,38,0.4), inset 0 1px 0 rgba(255,255,255,0.4);
    }
    /* Recessed bevelled glass input */
    .ab-input {
      width: 100%;
      padding: 10px 12px 10px 38px;
      border-radius: 11px;
      background: linear-gradient(180deg, rgba(1,9,16,0.92), rgba(5,23,36,0.88));
      border: 1.5px solid rgba(230,185,76,0.58);
      color: #f8fafc; font-size: 13px;
      box-shadow: inset 0 3px 7px rgba(0,0,0,0.7), 0 1px 0 rgba(255,255,255,0.08);
    }
    .ab-input:focus { outline: none; border-color: #22d3ee; box-shadow: inset 0 3px 7px rgba(0,0,0,0.7), 0 0 0 2px rgba(34,211,238,0.3); }
    /* Glossy liquid recessed bar */
    .bar-track {
      height: 14px; border-radius: 999px;
      background: rgba(1,10,18,0.85);
      border: 1.5px solid rgba(230,185,76,0.68);
      box-shadow: inset 0 2px 5px rgba(0,0,0,0.8);
      overflow: hidden; position: relative;
    }
    .bar-fill {
      height: 100%; border-radius: 999px; position: relative;
    }
    .bar-fill::after {
      content: ""; position: absolute; left: 4px; right: 4px; top: 2px; height: 4px;
      border-radius: 999px; background: rgba(255,255,255,0.42);
    }
    .sub-card {
      background: linear-gradient(180deg, rgba(7,28,43,0.92), rgba(3,15,24,0.94));
      border: 1.5px solid rgba(230,185,76,0.55);
      border-radius: 13px;
      box-shadow: inset 0 1px 0 rgba(255,255,255,0.08), 0 6px 14px rgba(0,0,0,0.45);
    }
    .main-tab.active {
      background: linear-gradient(180deg, #fde047, #d97706);
      color: #1c1002; border-color: #fff8c9; font-weight: 900;
      box-shadow: 0 4px 14px rgba(245,158,11,0.4);
    }
    .sub-tab.active {
      background: linear-gradient(180deg, #fde047, #d97706);
      color: #1c1002; border-color: #fff8c9; font-weight: 800;
    }
    .ic { width: 100%; height: 100%; object-fit: contain; display: block; filter: drop-shadow(0 4px 8px rgba(0,0,0,0.55)); }
    .mono { font-variant-numeric: tabular-nums; }
  </style>
</head>
<body class="min-w-0">
  <div class="max-w-7xl mx-auto px-3 sm:px-5 py-4 space-y-4">

    <!-- Header -->
    <header class="glass-panel p-4 flex flex-col md:flex-row md:items-center md:justify-between gap-3">
      <span class="corner-rivet r-tl"></span><span class="corner-rivet r-tr"></span>
      <span class="corner-rivet r-bl"></span><span class="corner-rivet r-br"></span>
      <div class="space-y-1 pl-2">
        <div class="flex flex-wrap items-center gap-2">
          <span class="px-2.5 py-0.5 rounded-full text-xs font-black bg-amber-400 text-slate-950">BẢN V2 • ÁNH KIM 3D CHÂN THỰC</span>
          <span class="text-xs text-cyan-200">Nền vẽ thật + 23 Icon 256×256 SVG ánh kim + Kính mờ Glassmorphism</span>
        </div>
        <h1 class="text-xl sm:text-2xl font-black text-[#fde047] drop-shadow">Vực Thẳm Sinh Tồn — Duyệt Bộ Asset & 15 Màn Hình Đồng Bộ</h1>
        <p class="text-xs text-slate-300">Tất cả 23 icon 256×256 đã nâng cấp đổ bóng 3D, viền vàng 6 điểm dừng, đinh tán nổi, phản xạ kính & nước trong <code>d:\\Fish\\assets\\ui\\icons\\</code></p>
      </div>
      <div class="flex flex-wrap gap-2 text-xs pr-2 shrink-0">
        <span class="px-2.5 py-1.5 rounded-lg bg-black/50 border border-[#e6b94c]/70">✨ 23 Icon 256px</span>
        <span class="px-2.5 py-1.5 rounded-lg bg-black/50 border border-cyan-400/70">🖼️ 2 Nền Vẽ 2.5D</span>
        <span class="px-2.5 py-1.5 rounded-lg bg-black/50 border border-emerald-400/70">📱 Đủ 13 Màn + Auth</span>
      </div>
    </header>

    <!-- Primary Tabs -->
    <nav id="main-tabs" class="flex gap-2 overflow-x-auto whitespace-nowrap pb-1">
      <button data-tab="auth" class="main-tab active px-4 py-2.5 rounded-xl border border-[#e6b94c]/60 bg-[#082436] text-xs sm:text-sm font-bold text-slate-100">🔑 Đăng Nhập & Đăng Ký</button>
      <button data-tab="icons" class="main-tab px-4 py-2.5 rounded-xl border border-[#e6b94c]/60 bg-[#082436] text-xs sm:text-sm font-bold text-slate-100">🧩 Bộ 23 Icon 3D & 9-Slice Kit</button>
      <button data-tab="panels" class="main-tab px-4 py-2.5 rounded-xl border border-[#e6b94c]/60 bg-[#082436] text-xs sm:text-sm font-bold text-slate-100">📱 Mở Từng Bảng (13 Icon)</button>
      <button data-tab="grid" class="main-tab px-4 py-2.5 rounded-xl border border-[#e6b94c]/60 bg-[#082436] text-xs sm:text-sm font-bold text-slate-100">🗂️ Xem Đồng Bộ Tất Cả 13 Bảng</button>
    </nav>

    <!-- TAB 1: AUTH OVER REAL PAINTED bg_home.jpg -->
    <section id="pane-auth" class="tab-pane">
      <div class="stage-home rays rounded-2xl border-2 border-[#e6b94c] p-5 sm:p-8 min-h-[600px] flex flex-col items-center justify-center gap-5 shadow-2xl">
        <!-- Crest Logo -->
        <div class="relative z-10 ribbon px-7 py-2.5 flex items-center gap-3.5">
          <img class="w-12 h-12 ic" data-ic="fish" alt="logo" />
          <div>
            <div class="text-xl sm:text-3xl font-black tracking-wide text-[#fde047]" style="text-shadow:0 3px 0 #78350f,0 6px 18px rgba(0,0,0,0.8)">VỰC THẲM SINH TỒN</div>
            <div class="text-[11px] tracking-[0.22em] text-cyan-200 uppercase font-semibold">Abyssal Survival RPG • PC • iOS • Android</div>
          </div>
        </div>
        <!-- Mode switch -->
        <div class="relative z-10 flex flex-wrap justify-center gap-2 text-xs">
          <button onclick="setAuthMode('both')" id="am-both" class="sub-tab active px-3.5 py-1.5 rounded-lg border border-[#e6b94c]/70 bg-[#082436]/90">Song song cả 2</button>
          <button onclick="setAuthMode('login')" id="am-login" class="sub-tab px-3.5 py-1.5 rounded-lg border border-[#e6b94c]/70 bg-[#082436]/90">Chỉ Đăng Nhập</button>
          <button onclick="setAuthMode('register')" id="am-register" class="sub-tab px-3.5 py-1.5 rounded-lg border border-[#e6b94c]/70 bg-[#082436]/90">Chỉ Đăng Ký</button>
          <button onclick="setAuthMode('forgot')" id="am-forgot" class="sub-tab px-3.5 py-1.5 rounded-lg border border-[#e6b94c]/70 bg-[#082436]/90">Quên Mật Khẩu</button>
        </div>
        <div id="auth-cards" class="relative z-10 w-full max-w-4xl grid grid-cols-1 md:grid-cols-2 gap-6 items-stretch"></div>
      </div>
    </section>

    <!-- TAB 2: 23 V2 3D ICONS & 9-SLICE KIT -->
    <section id="pane-icons" class="tab-pane hidden space-y-4">
      <div class="glass-panel p-5 space-y-5">
        <span class="corner-rivet r-tl"></span><span class="corner-rivet r-tr"></span>
        <span class="corner-rivet r-bl"></span><span class="corner-rivet r-br"></span>
        <div>
          <h2 class="text-lg font-black text-[#fde047]">1. Bộ 23 Icon Ánh Kim 3D (256×256 SVG — Phóng nét vô hạn trên PC 4K & Mobile)</h2>
          <p class="text-xs text-slate-300">Mỗi icon có đổ bóng nổi, viền vàng đồng 6 điểm dừng, 4 đinh tán 3D, ánh nước khúc xạ & vật liệu riêng (gỗ sồi, ngọc lục bảo, thép rèn, sáp đỏ, da thuộc, vàng khối).</p>
        </div>
        <div id="icon-groups" class="space-y-5"></div>
      </div>

      <div class="stage-ocean rays glass-panel p-5 space-y-5">
        <div>
          <h2 class="text-lg font-black text-[#fde047]">2. Bộ Thành Phần 9-Slice Kit (Nút 3D, Thanh Trạng Thái Bóng Kính, Ô Bậc B0–B7)</h2>
          <p class="text-xs text-cyan-100/85">Tất cả 13 màn và màn Đăng nhập/Đăng ký đều dùng chung đúng bộ linh kiện này trên nền đại dương thật.</p>
        </div>
        <div class="flex flex-wrap items-center gap-3">
          <button class="btn-gold px-8 py-3 rounded-2xl text-base">⚔ CHIẾN (Primary)</button>
          <button class="btn-teal px-6 py-2.5 rounded-xl text-sm">Thứ Cấp (Teal)</button>
          <button class="btn-green px-6 py-2.5 rounded-xl text-sm">NHẬN (Success)</button>
          <button class="btn-red px-6 py-2.5 rounded-xl text-sm">ĐÓNG / XÓA</button>
          <button class="px-6 py-2.5 rounded-xl text-sm bg-slate-800/80 text-slate-400 border border-slate-500/70">Vô hiệu</button>
        </div>
        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 text-xs">
          <div class="space-y-1"><div class="flex justify-between"><b>HP (Máu)</b><span class="mono">8,450 / 10,000</span></div><div class="bar-track"><div class="bar-fill w-[84%]" style="background:linear-gradient(90deg,#7f1d1d,#ef4444,#fda4af)"></div></div></div>
          <div class="space-y-1"><div class="flex justify-between"><b>Thể lực Dash</b><span class="mono">72%</span></div><div class="bar-track"><div class="bar-fill w-[72%]" style="background:linear-gradient(90deg,#0369a1,#22d3ee,#e0f2fe)"></div></div></div>
          <div class="space-y-1"><div class="flex justify-between"><b>EXP / Lv.24</b><span class="mono">63%</span></div><div class="bar-track"><div class="bar-fill w-[63%]" style="background:linear-gradient(90deg,#4c1d95,#a855f7,#f5d0fe)"></div></div></div>
          <div class="space-y-1"><div class="flex justify-between"><b>Mở Rương B3</b><span class="mono">01:25:12</span></div><div class="bar-track"><div class="bar-fill w-[52%]" style="background:linear-gradient(90deg,#065f46,#10b981,#fef08a)"></div></div></div>
          <div class="space-y-1"><div class="flex justify-between"><b>Raid Boss Bang</b><span class="mono">75%</span></div><div class="bar-track"><div class="bar-fill w-[75%]" style="background:linear-gradient(90deg,#7f1d1d,#f97316,#fde047)"></div></div></div>
          <div class="space-y-1"><div class="flex justify-between"><b>Tự về khi HP &lt;</b><span class="mono">25%</span></div><input type="range" value="25" class="w-full accent-amber-400" /></div>
        </div>
        <div class="space-y-2 text-xs">
          <div class="font-bold text-[#fde047]">Khung Ô Vật Phẩm theo 8 Bậc (B0 → B7):</div>
          <div class="grid grid-cols-4 sm:grid-cols-8 gap-2.5" id="rarity-slots"></div>
        </div>
        <div class="flex flex-wrap items-center justify-between gap-3 pt-1">
          <div class="glass-panel px-5 py-2.5 text-xs font-bold text-[#fde047]">✨ THÀNH CÔNG! Ô Hàm Nanh lên 6★ (MỐC AN TOÀN 🔒)</div>
          <div class="flex items-center gap-4 text-xs font-bold">
            <span class="inline-flex items-center gap-2"><span class="w-11 h-6 rounded-full bg-gradient-to-b from-emerald-400 to-emerald-700 border border-emerald-200 p-0.5 flex justify-end shadow"><span class="w-4 h-4 rounded-full bg-white shadow"></span></span>BẬT</span>
            <span class="inline-flex items-center gap-2"><span class="w-11 h-6 rounded-full bg-gradient-to-b from-slate-600 to-slate-800 border border-slate-400 p-0.5 flex justify-start shadow"><span class="w-4 h-4 rounded-full bg-slate-200 shadow"></span></span>TẮT</span>
          </div>
        </div>
      </div>
    </section>

    <!-- TAB 3: FULL INTERACTIVE HOME LOBBY + OPEN ANY OF 13 PANELS -->
    <section id="pane-panels" class="tab-pane hidden space-y-3">
      <div class="glass-panel px-4 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs">
        <span>👉 Bấm bất kỳ <b>icon 3D nào ở thanh trên hoặc dock dưới</b> để mở bảng giao diện đồng bộ tương ứng!</span>
        <span class="font-bold text-[#fde047]" id="active-panel-indicator">Đang mở: Rèn</span>
      </div>
      <div class="stage-home rays rounded-2xl border-2 border-[#e6b94c] p-3 sm:p-4 min-h-[630px] flex flex-col gap-3 shadow-2xl">
        <div class="glass-panel px-3 py-2 flex flex-wrap items-center justify-between gap-2 text-xs z-10">
          <div class="flex flex-wrap items-center gap-2">
            <span class="px-3 py-1 rounded-full font-black btn-gold text-xs mono">Lv.24</span>
            <span class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-black/55 border border-[#e6b94c]/80 mono font-bold"><img class="w-5 h-5 ic" data-ic="gold" />1,245,800</span>
            <span class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-black/55 border border-cyan-400/80 mono font-bold"><img class="w-5 h-5 ic" data-ic="diamond" />8,450</span>
          </div>
          <div id="top-icon-bar" class="flex flex-wrap gap-1.5"></div>
        </div>

        <div class="flex-1 flex items-center justify-center z-10 py-1">
          <div id="opened-modal" class="glass-panel w-full max-w-4xl min-h-[420px] p-4 flex flex-col gap-3.5"></div>
        </div>

        <div id="bottom-icon-dock" class="glass-panel p-2 flex flex-wrap justify-center gap-1.5 z-10"></div>
      </div>
    </section>

    <!-- TAB 4: SIDE-BY-SIDE 13 PANELS -->
    <section id="pane-grid" class="tab-pane hidden space-y-3">
      <div class="glass-panel px-4 py-2.5 text-xs text-cyan-100">
        Toàn cảnh <b>13 bảng giao diện mở đặt cạnh nhau</b> trên nền kính mờ + viền vàng ánh kim. Nhấn bất kỳ bảng nào để phóng to xem chi tiết.
      </div>
      <div id="all-panels-grid" class="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4"></div>
    </section>

  </div>

<script>
const ICONS = ${JSON.stringify(iconData)};
document.querySelectorAll("[data-ic]").forEach(el => { el.src = ICONS[el.dataset.ic] || ""; });

document.querySelectorAll("#main-tabs .main-tab").forEach(b => b.addEventListener("click", () => {
  document.querySelectorAll("#main-tabs .main-tab").forEach(x => x.classList.remove("active"));
  b.classList.add("active");
  document.querySelectorAll(".tab-pane").forEach(p => p.classList.add("hidden"));
  document.getElementById("pane-" + b.dataset.tab).classList.remove("hidden");
}));

const icImg = (k, cls = "w-10 h-10") => \`<img src="\${ICONS[k]}" class="\${cls} ic" alt="\${k}"/>\`;

const loginCard = () => \`
  <div class="glass-panel p-6 flex flex-col justify-between gap-4">
    <span class="corner-rivet r-tl"></span><span class="corner-rivet r-tr"></span><span class="corner-rivet r-bl"></span><span class="corner-rivet r-br"></span>
    <div class="space-y-4">
      <div class="ribbon px-4 py-2 text-center"><span class="font-black text-base tracking-wider text-[#fde047]">ĐĂNG NHẬP</span></div>
      <div class="space-y-3 text-xs">
        <div class="space-y-1"><span class="text-cyan-200 font-semibold">Email / Tài khoản</span><div class="relative"><span class="absolute left-3 top-2.5 text-amber-300">✉</span><input class="ab-input" placeholder="vidu@gmail.com" /></div></div>
        <div class="space-y-1"><span class="text-cyan-200 font-semibold">Mật khẩu</span><div class="relative"><span class="absolute left-3 top-2.5 text-amber-300">🔒</span><input type="password" class="ab-input" placeholder="••••••••" /><span class="absolute right-3 top-2.5 text-slate-400">👁</span></div></div>
        <div class="flex items-center justify-between text-[11px]"><label class="flex items-center gap-1.5 cursor-pointer"><input type="checkbox" checked class="accent-amber-400"/><span>Ghi nhớ đăng nhập</span></label><button onclick="setAuthMode('forgot')" class="text-[#fde047] font-semibold hover:underline">Quên mật khẩu?</button></div>
      </div>
      <button class="btn-gold w-full py-3 rounded-xl text-sm">⚔ ĐĂNG NHẬP</button>
      <div class="flex items-center gap-2 text-[11px] text-slate-300"><div class="flex-1 h-px bg-[#e6b94c]/40"></div><span>HOẶC</span><div class="flex-1 h-px bg-[#e6b94c]/40"></div></div>
      <div class="grid grid-cols-2 gap-2.5 text-xs">
        <button class="btn-teal py-2.5 rounded-xl flex items-center justify-center gap-1.5"><span>🇬</span><span>Google</span></button>
        <button class="btn-teal py-2.5 rounded-xl flex items-center justify-center gap-1.5"><span>⚓</span><span>Chơi Khách</span></button>
      </div>
    </div>
    <div class="text-center text-xs text-slate-300">Chưa có tài khoản? <button onclick="setAuthMode('register')" class="text-[#fde047] font-bold hover:underline">Đăng ký ngay</button></div>
  </div>\`;

const registerCard = () => \`
  <div class="glass-panel p-6 flex flex-col justify-between gap-4">
    <span class="corner-rivet r-tl"></span><span class="corner-rivet r-tr"></span><span class="corner-rivet r-bl"></span><span class="corner-rivet r-br"></span>
    <div class="space-y-3">
      <div class="ribbon px-4 py-2 text-center"><span class="font-black text-base tracking-wider text-[#22d3ee]">ĐĂNG KÝ TÀI KHOẢN</span></div>
      <div class="space-y-2.5 text-xs">
        <div class="space-y-1"><span class="text-cyan-200 font-semibold">Tên hiển thị (1–24 ký tự)</span><div class="relative"><span class="absolute left-3 top-2.5 text-cyan-300">🦈</span><input class="ab-input" placeholder="Ví dụ: CáMậpVN" /></div></div>
        <div class="space-y-1"><span class="text-cyan-200 font-semibold">Email</span><div class="relative"><span class="absolute left-3 top-2.5 text-amber-300">✉</span><input class="ab-input" placeholder="email@gmail.com" /></div></div>
        <div class="grid grid-cols-2 gap-2">
          <div class="space-y-1"><span class="text-cyan-200 font-semibold">Mật khẩu</span><div class="relative"><span class="absolute left-3 top-2.5 text-amber-300">🔒</span><input type="password" class="ab-input" placeholder="≥6 ký tự" /></div></div>
          <div class="space-y-1"><span class="text-cyan-200 font-semibold">Nhập lại MK</span><div class="relative"><span class="absolute left-3 top-2.5 text-emerald-300">✓</span><input type="password" class="ab-input" placeholder="Xác nhận" /></div></div>
        </div>
      </div>
      <div class="sub-card px-3 py-2 flex items-center justify-between gap-2 text-[11px] border-amber-400/75">
        <span class="text-[#fde047] font-extrabold">🎁 QUÀ TÂN THỦ</span>
        <span class="flex items-center gap-2">\${icImg("fish","w-6 h-6")} B0 <img src="\${ICONS.gold}" class="w-4 h-4"/><b>12,000</b> <img src="\${ICONS.diamond}" class="w-4 h-4"/><b>180</b></span>
      </div>
      <button class="btn-gold w-full py-3 rounded-xl text-sm">✨ TẠO TÀI KHOẢN</button>
    </div>
    <div class="text-center text-xs text-slate-300">Đã có tài khoản? <button onclick="setAuthMode('login')" class="text-[#fde047] font-bold hover:underline">Đăng nhập</button></div>
  </div>\`;

const forgotCard = () => \`
  <div class="glass-panel p-6 space-y-4 max-w-md mx-auto w-full">
    <span class="corner-rivet r-tl"></span><span class="corner-rivet r-tr"></span><span class="corner-rivet r-bl"></span><span class="corner-rivet r-br"></span>
    <div class="ribbon px-4 py-2 text-center"><span class="font-black text-base text-[#fde047]">KHÔI PHỤC MẬT KHẨU</span></div>
    <p class="text-xs text-slate-300 text-center">Nhập Email đã đăng ký, hệ thống Firebase Auth sẽ gửi liên kết đặt lại mật khẩu tức thì.</p>
    <div class="relative"><span class="absolute left-3 top-2.5 text-amber-300">✉</span><input class="ab-input" placeholder="email@gmail.com" /></div>
    <button class="btn-gold w-full py-3 rounded-xl text-sm">GỬI LIÊN KẾT ĐẶT LẠI</button>
    <div class="text-center text-xs"><button onclick="setAuthMode('login')" class="text-cyan-300 font-semibold hover:underline">← Quay lại Đăng nhập</button></div>
  </div>\`;

window.setAuthMode = mode => {
  ["both","login","register","forgot"].forEach(m => document.getElementById("am-"+m).classList.toggle("active", m === mode));
  const box = document.getElementById("auth-cards");
  if (mode === "both") { box.className = "relative z-10 w-full max-w-4xl grid grid-cols-1 md:grid-cols-2 gap-6"; box.innerHTML = loginCard() + registerCard(); }
  else if (mode === "login") { box.className = "relative z-10 w-full max-w-md"; box.innerHTML = loginCard(); }
  else if (mode === "register") { box.className = "relative z-10 w-full max-w-md"; box.innerHTML = registerCard(); }
  else { box.className = "relative z-10 w-full max-w-md"; box.innerHTML = forgotCard(); }
};
setAuthMode("both");

// Icon kit tab
const ICON_GROUPS = [
  { title: "Thanh Menu Trên (6 Icon)", items: [["shop","Cửa hàng"],["forge","Rèn"],["equipment","Trang bị"],["quests","Nhiệm vụ"],["mail","Thư"],["settings","Cài đặt"]] },
  { title: "Dock Phụ Dưới (7 Icon)", items: [["rank","Bảng xếp hạng"],["chat","Kênh chat"],["guild","Bang Hội"],["titles","Danh Hiệu"],["collection","Bộ Sưu Tập"],["events","Sự kiện"],["fish","Cá (50)"]] },
  { title: "Tiền Tệ, Rương Báu & Nút Chiến Đấu (10 Icon)", items: [["gold","Vàng"],["diamond","Kim cương"],["starfish","Sao biển"],["chest_t1","Rương B1"],["chest_t3","Rương B3"],["chest_t5","Rương B5"],["chest_t7","Rương B7"],["btn_home_anchor","Về nhà"],["btn_auto","Tự đánh"],["btn_dash","Lao Dash"]] },
];
document.getElementById("icon-groups").innerHTML = ICON_GROUPS.map(g => \`
  <div class="space-y-2.5">
    <div class="text-xs font-black tracking-wide text-cyan-200 uppercase">\${g.title}</div>
    <div class="grid grid-cols-3 sm:grid-cols-6 lg:grid-cols-10 gap-3">
      \${g.items.map(([k,lbl]) => \`<div class="sub-card p-2.5 text-center space-y-1.5 hover:scale-105 transition"><img src="\${ICONS[k]}" class="w-16 h-16 mx-auto ic" alt="\${lbl}"/><div class="text-[11px] font-bold text-slate-100 truncate">\${lbl}</div></div>\`).join("")}
    </div>
  </div>\`).join("");

const RARITIES = [["B0","#94a3b8","Tân thủ"],["B1","#22c55e","Lục bảo"],["B2","#0ea5e9","Lam ngọc"],["B3","#14b8a6","Bích hải"],["B4","#a855f7","Tử tinh"],["B5","#f59e0b","Huyết kim"],["B6","#ef4444","Hắc diệu"],["B7","#fbbf24","Thần thoại"]];
document.getElementById("rarity-slots").innerHTML = RARITIES.map(([b,c,n]) => \`
  <div class="aspect-square rounded-2xl flex flex-col items-center justify-center p-1 text-center" style="background:radial-gradient(circle at 50% 35%, \${c}33, #03111c 75%);border:2.5px solid \${c};box-shadow:0 6px 14px rgba(0,0,0,.6), inset 0 0 18px \${c}44">
    <div class="font-black text-base drop-shadow" style="color:\${c}">\${b}</div>
    <div class="text-[10px] font-semibold text-slate-200">\${n}</div>
  </div>\`).join("");

// 13 Synchronized Panels
const PANELS = [
  { id:"shop", label:"Cửa hàng", icon:"shop", zone:"top", html: () => \`
    <div class="flex flex-wrap gap-1.5 text-xs"><span class="sub-tab active px-3 py-1 rounded-lg border">Nổi Bật</span><span class="btn-teal px-3 py-1 rounded-lg">Kim Cương</span><span class="btn-teal px-3 py-1 rounded-lg">Vàng</span><span class="btn-teal px-3 py-1 rounded-lg">Rương</span><span class="btn-teal px-3 py-1 rounded-lg">Skin Hồ</span></div>
    <div class="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
      \${[["chest_t3","Rương Đồng B2","1 món B2 • 10–18 Đá B2","55 KC","#14b8a6"],["chest_t5","Rương Huyết Kim","2 món B5 • 18–32 Đá B5","360 KC","#a855f7"],["gold","Túi 50,000 Vàng","Nâng sao 1★–6★ siêu tốc","40 KC","#fbbf24"]].map(([ic,t,d,p,c])=>\`
      <div class="sub-card p-3.5 text-center space-y-2.5" style="border-color:\${c};box-shadow:inset 0 0 28px \${c}22, 0 8px 18px rgba(0,0,0,.5)">
        \${icImg(ic,"w-20 h-20 mx-auto")}
        <div class="font-black text-sm text-[#fde047]">\${t}</div>
        <div class="text-slate-300 text-[11px]">\${d}</div>
        <button class="btn-gold w-full py-2 rounded-xl">\${p}</button>
      </div>\`).join("")}
    </div>\`},

  { id:"forge", label:"Rèn", icon:"forge", zone:"top", html: () => \`
    <div class="flex flex-wrap gap-1.5 text-xs"><span class="sub-tab active px-3 py-1 rounded-lg border">★ Cường Hóa 15★</span><span class="btn-teal px-3 py-1 rounded-lg">💎 Ghép 10→1 & Đúc 50→1</span><span class="btn-teal px-3 py-1 rounded-lg">♻️ Tách Đồ (5–10 Đá)</span></div>
    <div class="grid grid-cols-1 sm:grid-cols-2 gap-3.5 text-xs">
      <div class="sub-card p-4 text-center space-y-2.5">
        <div class="text-cyan-200 font-bold">Ô Hàm Nanh • Gắn vĩnh viễn giữ nguyên sao</div>
        \${icImg("forge","w-20 h-20 mx-auto")}
        <div class="text-2xl font-black text-[#fde047] mono">5★ → 6★ 🔒</div>
        <div class="flex justify-center gap-1.5">\${[3,6,9,12,15].map(s=>\`<span class="px-2.5 py-0.5 rounded-full text-[10px] font-black \${s<=3?'bg-emerald-500 text-slate-950 shadow':'bg-slate-800 text-slate-300 border border-slate-500'}">\${s===15?'👑15':'🔒'+s}</span>\`).join("")}</div>
        <div class="mono text-emerald-300 font-bold">Tỉ lệ: 58% • Phí: 15,000 Vàng</div>
        <button class="btn-gold w-full py-2.5 rounded-xl text-sm">🔨 CƯỜNG HÓA NGAY</button>
      </div>
      <div class="sub-card p-4 space-y-3">
        <div class="font-black text-sm text-[#fde047]">Đá Hải Tinh (10 thấp = 1 cao • 50 = 1 món)</div>
        <div class="grid grid-cols-4 gap-2 text-center mono">\${[["B1",42,"#22c55e"],["B2",18,"#0ea5e9"],["B3",9,"#14b8a6"],["B4",3,"#a855f7"]].map(([b,n,c])=>\`<div class="p-2 rounded-xl" style="background:radial-gradient(circle,\${c}33,#03111c);border:2px solid \${c}"><b style="color:\${c}">\${b}</b><div class="text-base font-black">\${n}</div></div>\`).join("")}</div>
        <button class="btn-teal w-full py-2 rounded-xl">Ghép 10 Đá B1 → 1 Đá B2</button>
        <button class="btn-green w-full py-2 rounded-xl">Đúc Set B1 (Tự chọn 1/6 món)</button>
      </div>
    </div>\`},

  { id:"equipment", label:"Trang bị", icon:"equipment", zone:"top", html: () => \`
    <div class="grid grid-cols-1 md:grid-cols-12 gap-3 text-xs">
      <div class="md:col-span-7 sub-card p-3.5 grid grid-cols-3 gap-2.5 items-center text-center">
        \${[["Hàm Nanh","6★","#22c55e"],["Mão Sừng","6★","#0ea5e9"],["Mắt Ngọc","6★","#a855f7"]].map(([n,s,c])=>\`<div class="p-2 rounded-xl" style="border:2px solid \${c};background:radial-gradient(circle,\${c}26,#03111c)"><b>\${n}</b><div class="text-[#fde047] font-black mono">\${s}</div></div>\`).join("")}
        <div class="col-span-3 py-3 rounded-xl border border-dashed border-amber-400/60 bg-amber-500/10">\${icImg("fish","w-20 h-20 mx-auto")}<div class="text-[#fde047] font-black mt-1">✨ Cộng hưởng 6 ô: 6★ (+20% Tổng SM)</div></div>
        \${[["Vảy Giáp","6★","#22c55e"],["Vây Đuôi","6★","#0ea5e9"],["Hải Châu","6★","#fbbf24"]].map(([n,s,c])=>\`<div class="p-2 rounded-xl" style="border:2px solid \${c};background:radial-gradient(circle,\${c}26,#03111c)"><b>\${n}</b><div class="text-[#fde047] font-black mono">\${s}</div></div>\`).join("")}
      </div>
      <div class="md:col-span-5 sub-card p-3.5 flex flex-col justify-between gap-3">
        <div class="space-y-2.5"><div class="font-black text-sm text-[#fde047]">Chỉ số hiệu dụng • PR 14,820</div>
        <div class="grid grid-cols-2 gap-1.5 mono"><div>HP: <b>18,400</b></div><div>ATK: <b>2,650</b></div><div>DEF: <b>1,120</b></div><div>SPD: <b>268</b></div><div>CRIT: <b>19.4%</b></div><div>Né: <b>12.2%</b></div></div>
        <div class="pt-2 border-t border-white/15 space-y-1 text-[11px] text-emerald-300"><div>• Bộ Cuồng Sát (2/6): ATK +14%</div><div>• Đổi món/bậc giữ nguyên 100% sao!</div></div></div>
        <button class="btn-gold w-full py-2.5 rounded-xl">MẶC NHANH TỐT NHẤT</button>
      </div>
    </div>\`},

  { id:"quests", label:"Nhiệm vụ", icon:"quests", zone:"top", html: () => \`
    <div class="flex flex-wrap gap-1.5 text-xs"><span class="sub-tab active px-3 py-1 rounded-lg border">Hằng Ngày</span><span class="btn-teal px-3 py-1 rounded-lg">Hằng Tuần</span><span class="btn-teal px-3 py-1 rounded-lg">Thành Tựu</span><span class="btn-teal px-3 py-1 rounded-lg">Tân Thủ</span></div>
    <div class="space-y-2 text-xs">
      \${[["Hạ 10 cá quái dưới biển",10,10,"2,500 Vàng + 10 KC",true],["Nhặt 5 Sao Biển sưu tầm",3,5,"3,000 Vàng + 15 KC",false],["Mở 1 Rương tại nhà",1,1,"2,000 Vàng + 20 KC",true],["Hạ 1 Boss Canh Rương",0,1,"8,000 Vàng + 40 KC",false]].map(([t,a,b,r,ok])=>\`
      <div class="sub-card p-3 flex items-center gap-3">
        \${icImg(ok?"chest_t1":"quests","w-11 h-11 shrink-0")}
        <div class="flex-1 space-y-1"><div class="font-bold">\${t} <span class="mono text-cyan-200">(\${a}/\${b})</span></div><div class="bar-track h-2.5"><div class="bar-fill" style="width:\${a/b*100}%;background:linear-gradient(90deg,#059669,#fde047)"></div></div><div class="text-[11px] text-[#fde047]">\${r}</div></div>
        <button class="\${ok?'btn-green':'btn-teal opacity-70'} px-4 py-2 rounded-xl shrink-0">\${ok?'NHẬN':'ĐANG LÀM'}</button>
      </div>\`).join("")}
    </div>\`},

  { id:"mail", label:"Thư", icon:"mail", zone:"top", html: () => \`
    <div class="grid grid-cols-1 sm:grid-cols-12 gap-3 text-xs">
      <div class="sm:col-span-5 space-y-2">
        \${[["Quà Tân Thủ Biển Sâu","Mới",true],["Thưởng BXH Tuần #12","Mới",false],["Thông Báo Bảo Trì v1.0","Đã đọc",false]].map(([t,s,sel])=>\`
        <div class="sub-card p-3 \${sel?'border-2 border-[#fde047] bg-sky-900/55':''}"><div class="font-bold flex justify-between"><span>\${t}</span>\${s==='Mới'?'<span class="text-rose-400">●</span>':''}</div><div class="text-[11px] text-slate-400">\${s}</div></div>\`).join("")}
      </div>
      <div class="sm:col-span-7 sub-card p-4 flex flex-col justify-between gap-3">
        <div class="space-y-2.5"><div class="font-black text-base text-[#fde047]">Quà Tân Thủ Biển Sâu</div><p class="text-slate-200">Chào mừng thuyền trưởng đến Vực Thẳm Sinh Tồn! Quà khởi đầu gồm Vàng, Kim cương và Đá Bậc 1:</p><div class="flex flex-wrap gap-2"><span class="px-3 py-2 rounded-xl border border-amber-400 bg-black/45 inline-flex items-center gap-1.5"><img src="\${ICONS.gold}" class="w-5 h-5"/><b>3,000</b></span><span class="px-3 py-2 rounded-xl border border-cyan-400 bg-black/45 inline-flex items-center gap-1.5"><img src="\${ICONS.diamond}" class="w-5 h-5"/><b>50</b></span><span class="px-3 py-2 rounded-xl border border-emerald-400 bg-black/45 font-bold">💎 10 Đá B1</span></div></div>
        <div class="flex gap-2.5"><button class="btn-green flex-1 py-2.5 rounded-xl">NHẬN QUÀ</button><button class="btn-gold flex-1 py-2.5 rounded-xl">NHẬN TẤT CẢ</button></div>
      </div>
    </div>\`},

  { id:"settings", label:"Cài đặt", icon:"settings", zone:"top", html: () => \`
    <div class="grid grid-cols-1 sm:grid-cols-2 gap-3.5 text-xs">
      <div class="sub-card p-4 space-y-3">
        <div class="flex justify-between items-center font-semibold"><span>🔊 Âm thanh & Nhạc nền</span><span class="px-3 py-0.5 rounded-full bg-emerald-500 text-slate-950 font-black">BẬT</span></div>
        <div class="flex justify-between items-center font-semibold"><span>🕹️ Joystick ảo (Mobile)</span><span class="px-3 py-0.5 rounded-full bg-emerald-500 text-slate-950 font-black">BẬT</span></div>
        <div class="flex justify-between items-center font-semibold"><span>🔋 Chế độ tiết kiệm pin</span><span class="px-3 py-0.5 rounded-full bg-slate-600 font-bold">TẮT</span></div>
        <div class="space-y-1.5 font-semibold"><span>Đồ họa:</span><div class="grid grid-cols-3 gap-1.5"><span class="btn-teal py-1.5 text-center rounded-lg">Thấp</span><span class="sub-tab active py-1.5 text-center rounded-lg border">Trung</span><span class="btn-teal py-1.5 text-center rounded-lg">Cao</span></div></div>
      </div>
      <div class="sub-card p-4 space-y-3">
        <label class="block space-y-1 font-semibold"><span>Tên hiển thị</span><input class="ab-input" value="CáMậpBạcVN" /></label>
        <div class="text-[11px] text-emerald-300 font-semibold">☁️ Firebase Online (asia-southeast1)</div>
        <button class="btn-teal w-full py-2 rounded-xl">Liên kết Email / Google</button>
        <button class="btn-red w-full py-2 rounded-xl">⚠ Đặt lại dữ liệu chơi thử</button>
      </div>
    </div>\`},

  { id:"rank", label:"Bảng xếp hạng", icon:"rank", zone:"bottom", html: () => \`
    <div class="flex flex-wrap gap-1.5 text-xs"><span class="sub-tab active px-3 py-1 rounded-lg border">Map Biển</span><span class="btn-teal px-3 py-1 rounded-lg">Tuần</span><span class="btn-teal px-3 py-1 rounded-lg">Lực Chiến</span><span class="btn-teal px-3 py-1 rounded-lg">Bang Hội</span><span class="btn-teal px-3 py-1 rounded-lg">Sao Biển</span></div>
    <div class="grid grid-cols-3 gap-3 text-center text-xs">
      <div class="sub-card p-3 border-slate-300"><div class="text-lg font-black">🥈 #2</div><div class="font-bold">DeepHunter99</div><div class="mono text-cyan-200 font-bold">3,190,200</div></div>
      <div class="sub-card p-3 border-2 border-[#fde047]" style="box-shadow:0 0 24px rgba(251,191,36,.32)"><div class="text-xl font-black text-[#fde047]">👑 #1</div><div class="font-black text-[#fde047]">CáMậpBạcVN</div><div class="mono font-black">4,820,500</div></div>
      <div class="sub-card p-3 border-amber-700"><div class="text-lg font-black">🥉 #3</div><div class="font-bold">LeviathanX</div><div class="mono text-amber-200 font-bold">2,455,800</div></div>
    </div>
    <div class="space-y-1.5 text-xs">
      <div class="sub-card px-3 py-2 flex justify-between"><span>#4 BaoBienPro — Cá Mập Trắng Huyết Kim</span><b class="mono">842,000</b></div>
      <div class="sub-card px-3 py-2 border-cyan-400 bg-sky-900/60 flex justify-between"><span><b>Hạng của bạn (#12)</b> — Cá Hề Mầm Xanh</span><b class="mono text-[#fde047]">48,600</b></div>
    </div>\`},

  { id:"chat", label:"Kênh chat", icon:"chat", zone:"bottom", html: () => \`
    <div class="flex flex-wrap gap-1.5 text-xs"><span class="sub-tab active px-3 py-1 rounded-lg border">Thế Giới</span><span class="btn-teal px-3 py-1 rounded-lg">Bang Hội</span><span class="btn-teal px-3 py-1 rounded-lg">🔒 Hệ Thống</span><span class="btn-teal px-3 py-1 rounded-lg">Riêng</span></div>
    <div class="sub-card p-3.5 space-y-2.5 text-xs min-h-[180px]">
      <div class="p-2.5 rounded-xl bg-amber-500/20 border border-amber-400/70 text-[#fde047] font-semibold">📢 [Hệ Thống] CáMậpBạcVN vừa mở Rương B7 nhận 3 món Thần Thoại!</div>
      <div class="flex gap-2 items-start"><span class="px-2.5 py-1 rounded-lg bg-sky-700 font-bold shrink-0">DeepHunter99</span><span class="bg-white/10 rounded-xl px-3 py-1.5">Ai đi săn Boss Bậc 5 mang set Cuồng Sát nha!</span></div>
      <div class="flex gap-2 items-start justify-end"><span class="bg-cyan-600/45 border border-cyan-300/60 rounded-xl px-3 py-1.5">Đang tích 50 Đá B3 đúc Hàm Nanh nè!</span><span class="px-2.5 py-1 rounded-lg bg-amber-400 text-slate-950 font-black shrink-0">Bạn</span></div>
    </div>
    <div class="flex gap-2"><input class="ab-input" style="padding-left:14px" placeholder="Nhập tin nhắn vào kênh Thế Giới..." /><button class="btn-gold px-6 py-2 rounded-xl text-xs">GỬI</button></div>\`},

  { id:"guild", label:"Bang Hội", icon:"guild", zone:"bottom", html: () => \`
    <div class="grid grid-cols-1 sm:grid-cols-12 gap-3.5 text-xs">
      <div class="sm:col-span-5 sub-card p-4 text-center space-y-2.5">
        \${icImg("guild","w-20 h-20 mx-auto")}
        <div class="font-black text-base text-[#fde047]">Hải Tặc Đại Dương</div>
        <div class="text-cyan-200 font-semibold">32/40 Thành viên • Buff +5% Vàng/EXP</div>
        <div class="space-y-1 text-left"><div><b>Boss Bang Tuần (Kraken Cổ)</b> — 75%</div><div class="bar-track"><div class="bar-fill w-3/4" style="background:linear-gradient(90deg,#7f1d1d,#f97316,#fde047)"></div></div></div>
        <button class="btn-gold w-full py-2.5 rounded-xl">VÀO RAID BOSS BANG</button>
      </div>
      <div class="sm:col-span-7 sub-card p-4 space-y-2">
        <div class="font-black text-sm text-[#fde047]">Thành viên trực tuyến</div>
        \${[["Kai","Bang Chủ",true],["Marina","Phó Bang",true],["Finn","Tinh Anh",true],["Coral","Thành viên",false]].map(([n,r,on])=>\`<div class="p-2.5 rounded-xl bg-white/5 border border-white/10 flex justify-between"><span><b class="\${on?'text-emerald-400':'text-slate-500'}">●</b> <b>\${n}</b></span><span class="text-cyan-200">\${r}</span></div>\`).join("")}
      </div>
    </div>\`},

  { id:"titles", label:"Danh Hiệu", icon:"titles", zone:"bottom", html: () => \`
    <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
      \${[["Tân Binh Biển Cả","+0%","Mặc định khi vào game","#94a3b8",true],["Thợ Săn Vực Sâu","+2% ATK","Đạt 50,000 điểm chuyến đi","#22d3ee",false],["Vua Sưu Tầm","+3% LUCK","Nhặt ≥ 20 Sao Biển","#a855f7",false],["Huyền Thoại 15★","+5% All","Đưa cả 6 ô lên 15★","#fbbf24",false]].map(([n,b,d,c,eq])=>\`
      <div class="sub-card p-3.5 flex items-center justify-between gap-2" style="border:2px solid \${c};box-shadow:inset 0 0 22px \${c}22">
        <div class="flex items-center gap-2.5">\${icImg("titles","w-10 h-10 shrink-0")}<div><div class="font-black" style="color:\${c}">\${n} <span class="text-emerald-300">\${b}</span></div><div class="text-[11px] text-slate-300">\${d}</div></div></div>
        <button class="\${eq?'btn-teal opacity-70':'btn-gold'} px-3.5 py-1.5 rounded-xl shrink-0">\${eq?'Đang đeo':'Đeo'}</button>
      </div>\`).join("")}
    </div>\`},

  { id:"collection", label:"Bộ Sưu Tập", icon:"collection", zone:"bottom", html: () => \`
    <div class="flex flex-wrap gap-1.5 text-xs"><span class="sub-tab active px-3 py-1 rounded-lg border">50 Cá</span><span class="btn-teal px-3 py-1 rounded-lg">40 Quái</span><span class="btn-teal px-3 py-1 rounded-lg">7 Boss</span><span class="btn-teal px-3 py-1 rounded-lg">28 Set</span><span class="btn-teal px-3 py-1 rounded-lg">120 Sao Biển</span></div>
    <div class="space-y-1 text-xs"><div class="flex justify-between"><span>Tiến độ sưu tập tổng</span><b class="mono text-[#fde047]">38 / 90 loài cá</b></div><div class="bar-track"><div class="bar-fill w-[42%]" style="background:linear-gradient(90deg,#6d28d9,#a855f7,#22d3ee)"></div></div></div>
    <div class="grid grid-cols-4 gap-2.5 text-center text-[11px]">
      \${[["fish","Cá Hề B0",true],["fish","Cá Cờ Bạc",true],["chest_t5","Rương Ẩn",true],["starfish","Sao Biển",true],["fish","Chưa mở",false],["fish","Chưa mở",false],["chest_t7","Boss B7",false],["fish","Chưa mở",false]].map(([ic,n,ok])=>\`
      <div class="sub-card p-2.5 \${ok?'border-[#e6b94c]':'opacity-50'}">\${icImg(ic,"w-12 h-12 mx-auto "+(ok?"":"grayscale brightness-0"))}<div class="mt-1 font-bold truncate">\${n}</div></div>\`).join("")}
    </div>\`},

  { id:"events", label:"Sự kiện", icon:"events", zone:"bottom", html: () => \`
    <div class="grid grid-cols-1 sm:grid-cols-3 gap-3.5 text-xs">
      <div class="sm:col-span-2 sub-card p-4 space-y-2.5 border-2 border-[#fde047]" style="background:linear-gradient(120deg,rgba(120,53,15,.85),rgba(12,74,110,.88))">
        <div class="text-[11px] font-black text-[#fde047]">🔥 CUỐI TUẦN • CÒN 1 NGÀY 14 GIỜ</div>
        <div class="text-xl font-black drop-shadow">x2 ĐÁ HẢI TINH & RƯƠNG BOSS</div>
        <p class="text-slate-100">Hạ Boss Bậc 1–7 trong dịp cuối tuần tăng mạnh tỉ lệ rơi thêm Đá Hải Tinh cùng bậc.</p>
        <button class="btn-gold px-6 py-2.5 rounded-xl">THAM GIA NGAY</button>
      </div>
      <div class="sub-card p-4 text-center space-y-2.5">
        \${icImg("starfish","w-16 h-16 mx-auto")}
        <div class="font-black text-[#fde047]">Vòng Quay Hải Tinh</div>
        <div class="text-slate-300 text-[11px]">Lượt miễn phí hôm nay: 1</div>
        <button class="btn-green w-full py-2 rounded-xl">QUAY NGAY</button>
      </div>
    </div>\`},

  { id:"fish", label:"Cá (50)", icon:"fish", zone:"bottom", html: () => \`
    <div class="flex flex-wrap gap-1.5 text-xs">\${["Tất cả","B0","B1","B2","B3","B4","B5","B6","B7"].map((t,i)=>\`<span class="\${i===0?'sub-tab active border':'btn-teal'} px-2.5 py-1 rounded-lg">\${t}</span>\`).join("")}</div>
    <div class="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
      \${[["B0","Cá Hề Mầm Xanh","Cân Bằng","647 PR","Đang dùng","#94a3b8",true],["B4","Cá Mập Hổ Tử Tinh","Cuồng Chiến","3,870 PR","Chọn bơi","#a855f7",true],["B7","Chúa Tể Kronos","Thủ Lĩnh","25,935 PR","6,000 KC","#fbbf24",false]].map(([b,n,a,pr,btn,c,own])=>\`
      <div class="sub-card p-3.5 space-y-2 text-center" style="border:2px solid \${c};box-shadow:inset 0 0 28px \${c}26">
        \${icImg("fish","w-20 h-20 mx-auto "+(own?"":"opacity-65"))}
        <div class="font-black text-sm" style="color:\${c}">\${b} • \${n}</div>
        <div class="text-[11px] text-slate-200">\${a} • <span class="mono font-bold">\${pr}</span></div>
        <button class="\${own?'btn-teal':'btn-gold'} w-full py-2 rounded-xl font-bold">\${btn}</button>
      </div>\`).join("")}
    </div>\`},
];

function openPanel(id) {
  const p = PANELS.find(x => x.id === id);
  if (!p) return;
  document.getElementById("active-panel-indicator").textContent = "Đang mở: " + p.label;
  document.getElementById("opened-modal").innerHTML = \`
    <span class="corner-rivet r-tl"></span><span class="corner-rivet r-tr"></span><span class="corner-rivet r-bl"></span><span class="corner-rivet r-br"></span>
    <div class="ribbon px-3.5 py-2 flex items-center justify-between gap-2">
      <div class="flex items-center gap-3">\${icImg(p.icon,"w-11 h-11")}<span class="font-black text-lg text-[#fde047] tracking-wide drop-shadow">\${p.label.toUpperCase()}</span></div>
      <span class="btn-red w-9 h-9 rounded-full flex items-center justify-center text-sm">✕</span>
    </div>
    <div class="flex-1 flex flex-col justify-start gap-3 pt-1">\${p.html()}</div>\`;
  document.querySelectorAll(".nav-ic-btn").forEach(b => b.classList.toggle("ring-2", b.dataset.pid === id));
}
const makeNavBtn = p => \`<button data-pid="\${p.id}" onclick="openPanel('\${p.id}')" class="nav-ic-btn flex flex-col items-center gap-0.5 px-2 py-1 rounded-xl hover:bg-white/10 ring-[#fde047] transition">\${icImg(p.icon,"w-12 h-12")}<span class="text-[10px] font-bold text-slate-100 whitespace-nowrap drop-shadow">\${p.label}</span></button>\`;
document.getElementById("top-icon-bar").innerHTML = PANELS.filter(p=>p.zone==="top").map(makeNavBtn).join("");
document.getElementById("bottom-icon-dock").innerHTML = PANELS.filter(p=>p.zone==="bottom").map(makeNavBtn).join("");
openPanel("forge");

document.getElementById("all-panels-grid").innerHTML = PANELS.map(p => \`
  <div onclick="document.querySelector('[data-tab=panels]').click();openPanel('\${p.id}');" class="cursor-pointer glass-panel p-3 space-y-2 hover:scale-[1.01] transition">
    <div class="ribbon px-2.5 py-1.5 flex items-center justify-between"><div class="flex items-center gap-2">\${icImg(p.icon,"w-8 h-8")}<span class="font-black text-xs text-[#fde047]">\${p.label.toUpperCase()}</span></div><span class="text-rose-400 font-black text-xs">✕</span></div>
    <div class="text-[11px] pointer-events-none">\${p.html()}</div>
  </div>\`).join("");
</script>
</body>
</html>`;

const outArtifact = "C:\\Users\\Quan le\\.gemini\\antigravity\\brain\\49f80133-4e33-4c92-941c-8bfa3b2d5389\\ui_approval_board.html";
const outDesign = "d:\\Fish\\design\\ui_approval_board.html";
fs.writeFileSync(outArtifact, html, "utf8");
fs.writeFileSync(outDesign, html, "utf8");
console.log(`BUILT V2 ui_approval_board.html! Size: ${Math.round(html.length / 1024)} KB`);
