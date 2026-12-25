/**
 * Builds interactive visual gallery showing ALL 90 unique fish (50 Player + 40 Monsters)
 * with embedded SVGs + bg_ocean backdrop + bold Hungry Shark typography!
 */
import fs from "node:fs";
import path from "node:path";

const data = JSON.parse(fs.readFileSync("d:\\Fish\\data\\game_data.json", "utf8"));
const BG_OCEAN = fs.readFileSync("d:\\Fish\\design\\bg_ocean_960.jpg").toString("base64");
const FONT_BOLD = fs.readFileSync("d:\\Fish\\assets\\fonts\\GameUI-Kanit-ExtraBold.ttf").toString("base64");
const FONT_MED = fs.readFileSync("d:\\Fish\\assets\\fonts\\GameUI-Kanit-SemiBold.ttf").toString("base64");
const loadFishDataUri = (folder, id) => {
  const pngPath = path.join(folder, `${id}.png`);
  if (fs.existsSync(pngPath)) {
    return { src: "data:image/png;base64," + fs.readFileSync(pngPath).toString("base64"), fmt: "PNG" };
  }
  const svgPath = path.join(folder, `${id}.svg`);
  return { src: "data:image/svg+xml;base64," + Buffer.from(fs.readFileSync(svgPath, "utf8"), "utf8").toString("base64"), fmt: "SVG" };
};

const players = data.playerFish.map(f => {
  const asset = loadFishDataUri("d:\\Fish\\assets\\fish\\player", f.id);
  return {
    id: f.id, tier: f.tier, name: f.name, sub: f.archetype,
    pr: f.power, desc: f.passiveName + ": " + f.passiveDesc,
    img: asset.src, fmt: asset.fmt, facing: f.facing || "right",
  };
});
const monsters = data.monsterFish.map(m => {
  const asset = loadFishDataUri("d:\\Fish\\assets\\fish\\monsters", m.id);
  return {
    id: m.id, tier: m.tier, name: m.name, sub: m.behavior,
    pr: m.score, desc: m.trait,
    img: asset.src, fmt: asset.fmt, facing: m.facing || "right",
  };
});

const html = `<!DOCTYPE html>
<html lang="vi">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Bộ Sưu Tập 90 Loài Cá (Bậc 0–7) — Vực Thẳm Sinh Tồn</title>
  <script src="https://www.gstatic.com/antigravity/web/dev/tailwindcss.min.js"></script>
  <style>
    @font-face { font-family: "GameKanit"; font-weight: 800; src: url("data:font/ttf;base64,${FONT_BOLD}") format("truetype"); }
    @font-face { font-family: "GameKanit"; font-weight: 600; src: url("data:font/ttf;base64,${FONT_MED}") format("truetype"); }
    body {
      font-family: "GameKanit", "Bahnschrift", system-ui, sans-serif;
      font-weight: 600;
      background:
        linear-gradient(180deg, rgba(2,18,30,0.68), rgba(2,10,18,0.88)),
        url("data:image/jpeg;base64,${BG_OCEAN}") center/cover fixed no-repeat;
      color: #f8fafc;
      margin: 0;
    }
    .title-stroke {
      font-weight: 900;
      letter-spacing: 0.03em;
      color: #fde047;
      -webkit-text-stroke: 1px #451a03;
      text-shadow: 0 3px 0 #78350f, 0 6px 18px rgba(0,0,0,0.75);
    }
    .hs-card {
      background: linear-gradient(180deg, rgba(10,44,66,0.90), rgba(3,15,25,0.95));
      border-radius: 16px;
      box-shadow: 0 10px 24px rgba(0,0,0,0.55), inset 0 1px 0 rgba(255,255,255,0.14);
      transition: transform .15s ease;
    }
    .hs-card:hover { transform: translateY(-3px) scale(1.02); }
    .hs-tank {
      background: radial-gradient(circle at 50% 42%, rgba(56,189,248,0.28), rgba(2,18,30,0.75) 78%);
      border-radius: 12px;
      border: 1px solid rgba(255,255,255,0.12);
    }
    .tab-btn.active {
      background: linear-gradient(180deg, #fde047, #d97706);
      color: #1c1002; font-weight: 900; border-color: #fff8c9;
    }
    .mono { font-variant-numeric: tabular-nums; }
  </style>
</head>
<body class="p-4 sm:p-6">
  <div class="max-w-7xl mx-auto space-y-4">
    <header class="hs-card border-2 border-[#e6b94c] p-4 flex flex-col md:flex-row md:items-center md:justify-between gap-3">
      <div>
        <div class="text-xs font-bold tracking-widest text-emerald-300 uppercase">100% PNG Đồng Cỡ Vuông 256×256 • 0 SVG Cũ • Bậc 1–7 Mới</div>
        <h1 class="text-2xl sm:text-3xl title-stroke">BỘ SƯU TẬP ${players.length + monsters.length} LOÀI CÁ (BẬC 0 → BẬC 7)</h1>
        <p class="text-xs text-slate-300">${players.length} Cá Người Chơi (B0: 1 + B1–7: 3/bậc, quay phải) + ${monsters.length} Cá Quái Biển (B0: 5 + B1–7: 2/bậc, quay trái)</p>
      </div>
      <div class="flex flex-wrap gap-2 text-xs">
        <button data-k="player" class="tab-btn active px-4 py-2 rounded-xl border border-[#e6b94c]/70 bg-[#082436]">🦈 Cá Người Chơi (${players.length})</button>
        <button data-k="monster" class="tab-btn px-4 py-2 rounded-xl border border-[#e6b94c]/70 bg-[#082436]">👾 Cá Quái Biển (${monsters.length})</button>
      </div>
    </header>

    <div class="flex flex-wrap gap-1.5 text-xs" id="tier-bar"></div>
    <div id="fish-grid" class="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3"></div>
  </div>
<script>
const TC = {0:"#94a3b8",1:"#22c55e",2:"#0ea5e9",3:"#14b8a6",4:"#a855f7",5:"#f59e0b",6:"#ef4444",7:"#fbbf24"};
const PLAYER = ${JSON.stringify(players)};
const MONSTER = ${JSON.stringify(monsters)};
let kind = "player", tier = -1;

function renderBar() {
  document.getElementById("tier-bar").innerHTML = [-1,0,1,2,3,4,5,6,7].map(t =>
    \`<button onclick="setTier(\${t})" class="tab-btn \${tier===t?'active':''} px-3 py-1.5 rounded-lg border border-[#e6b94c]/60 bg-[#082436] font-bold">\${t===-1?'Tất cả':('Bậc '+t)}</button>\`).join("");
}
window.setTier = t => { tier = t; renderBar(); renderGrid(); };
document.querySelectorAll("[data-k]").forEach(b => b.onclick = () => {
  document.querySelectorAll("[data-k]").forEach(x => x.classList.remove("active"));
  b.classList.add("active"); kind = b.dataset.k; renderGrid();
});
function renderGrid() {
  const list = (kind === "player" ? PLAYER : MONSTER).filter(x => tier === -1 || x.tier === tier);
  document.getElementById("fish-grid").innerHTML = list.map(f => \`
    <div class="hs-card p-2.5 flex flex-col gap-1.5" style="border:2px solid \${TC[f.tier]}">
      <div class="flex items-center justify-between text-[11px] font-bold gap-1">
        <span class="px-1.5 py-0.5 rounded bg-black/50 mono" style="color:\${TC[f.tier]}">B\${f.tier} • \${f.id}</span>
        <span class="px-1.5 py-0.5 rounded text-[9px] font-extrabold \${f.fmt==='PNG'?'bg-emerald-500/90 text-slate-950':'bg-slate-700/80 text-slate-300'}">\${f.fmt==='PNG'?'PNG MỚI':'SVG CŨ'}</span>
        <span class="text-cyan-200 truncate max-w-[75px]">\${f.sub}</span>
      </div>
      <div class="hs-tank aspect-square sm:aspect-[5/4] flex items-center justify-center p-2">
        <img src="\${f.img}" class="w-full h-full object-contain drop-shadow-lg" alt="\${f.name}" />
      </div>
      <div class="text-xs font-extrabold text-[#fde047] truncate">\${f.name}</div>
      <div class="text-[10px] text-slate-300 line-clamp-2">\${f.desc}</div>
    </div>\`).join("");
}
renderBar(); renderGrid();
</script>
</body>
</html>`;

fs.writeFileSync("C:\\Users\\Quan le\\.gemini\\antigravity\\brain\\49f80133-4e33-4c92-941c-8bfa3b2d5389\\fish_90_gallery.html", html, "utf8");
fs.writeFileSync("d:\\Fish\\design\\fish_90_gallery.html", html, "utf8");
console.log(`Built fish_90_gallery.html! Size: ${Math.round(html.length / 1024)} KB`);
