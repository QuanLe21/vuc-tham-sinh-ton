/**
 * Generates a 100% synchronized, production-ready SVG UI Asset Kit
 * Theme: Royal Abyssal Teal-Glass (#082436) & Burnished Gold (#E5B84B / #FDE047)
 * Output:
 *   d:/Fish/assets/ui/icons/*.svg  (13 menu icons + currencies + 4 chests + buttons + stars)
 *   d:/Fish/assets/ui/frames/*.svg (9-slice panel, ribbon, rarity slots B0-B7, bars)
 */
import fs from "node:fs";
import path from "node:path";

const ICON_DIR = "d:\\Fish\\assets\\ui\\icons";
const FRAME_DIR = "d:\\Fish\\assets\\ui\\frames";
fs.mkdirSync(ICON_DIR, { recursive: true });
fs.mkdirSync(FRAME_DIR, { recursive: true });

// Shared chamfered teal-glass & burnished gold badge wrapper (128x128)
const wrapBadge = (inner, accent = "#22d3ee", bgTop = "#0e3b54", bgBot = "#051926") => `
<svg xmlns="http://www.w3.org/2000/svg" width="128" height="128" viewBox="0 0 128 128">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="${bgTop}"/>
      <stop offset="100%" stop-color="${bgBot}"/>
    </linearGradient>
    <linearGradient id="gold" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#fef08a"/>
      <stop offset="45%" stop-color="#e5b84b"/>
      <stop offset="100%" stop-color="#926518"/>
    </linearGradient>
    <radialGradient id="glow" cx="50%" cy="32%" r="60%">
      <stop offset="0%" stop-color="${accent}" stop-opacity="0.32"/>
      <stop offset="100%" stop-color="${accent}" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <polygon points="18,6 110,6 122,18 122,110 110,122 18,122 6,110 6,18" fill="url(#gold)"/>
  <polygon points="21,11 107,11 117,21 117,107 107,117 21,117 11,107 11,21" fill="url(#bg)"/>
  <polygon points="21,11 107,11 117,21 117,107 107,117 21,117 11,107 11,21" fill="url(#glow)"/>
  <path d="M22,17 L106,17 L112,24 L112,38 Q64,26 16,38 L16,24 Z" fill="#ffffff" opacity="0.10"/>
  <circle cx="19" cy="19" r="3" fill="#fde047"/>
  <circle cx="109" cy="19" r="3" fill="#fde047"/>
  <circle cx="19" cy="109" r="3" fill="#fde047"/>
  <circle cx="109" cy="109" r="3" fill="#fde047"/>
  ${inner}
</svg>`.trim();

const ICONS = {
  // === 6 TOP MENU ICONS ===
  icon_shop: wrapBadge(`
    <path d="M30 42 H98 L90 88 H38 Z" fill="#f59e0b" stroke="#fef08a" stroke-width="3.5" stroke-linejoin="round"/>
    <path d="M32 54 H96" stroke="#78350f" stroke-width="4"/>
    <path d="M46 42 V33 Q64 16 82 33 V42" fill="none" stroke="#fef08a" stroke-width="5" stroke-linecap="round"/>
    <circle cx="64" cy="69" r="11" fill="#fde047" stroke="#92400e" stroke-width="2.5"/>
    <text x="64" y="74" text-anchor="middle" font-size="14" font-weight="900" fill="#78350f" font-family="sans-serif">$</text>
  `, "#fbbf24"),

  icon_forge: wrapBadge(`
    <path d="M24 72 H104 L92 84 H80 L84 98 H44 L48 84 H36 Z" fill="#64748b" stroke="#e2e8f0" stroke-width="3" stroke-linejoin="round"/>
    <rect x="44" y="64" width="46" height="10" rx="3" fill="#94a3b8"/>
    <g transform="rotate(-32 64 46)">
      <rect x="52" y="28" width="38" height="18" rx="4" fill="#fb923c" stroke="#fef08a" stroke-width="2.5"/>
      <rect x="28" y="34" width="28" height="7" rx="3" fill="#92400e"/>
    </g>
    <circle cx="88" cy="30" r="4" fill="#fef08a"/>
    <circle cx="98" cy="44" r="3" fill="#fb923c"/>
    <circle cx="40" cy="48" r="3" fill="#fde047"/>
  `, "#f97316"),

  icon_equipment: wrapBadge(`
    <path d="M64 24 L98 38 V66 C98 88 80 101 64 108 C48 101 30 88 30 66 V38 Z" fill="#0284c7" stroke="#fef08a" stroke-width="4" stroke-linejoin="round"/>
    <path d="M64 34 L86 44 V65 C86 80 75 90 64 96 C53 90 42 80 42 65 V44 Z" fill="#0ea5e9" opacity="0.65"/>
    <path d="M64 40 L76 62 L64 84 L52 62 Z" fill="#fde047" stroke="#0c4a6e" stroke-width="2"/>
  `, "#38bdf8"),

  icon_quests: wrapBadge(`
    <rect x="34" y="24" width="60" height="80" rx="8" fill="#fef3c7" stroke="#b45309" stroke-width="3.5"/>
    <rect x="28" y="22" width="72" height="12" rx="6" fill="#d97706" stroke="#fef08a" stroke-width="2"/>
    <rect x="28" y="94" width="72" height="12" rx="6" fill="#d97706" stroke="#fef08a" stroke-width="2"/>
    <path d="M44 48 H84 M44 63 H84 M44 78 H70" stroke="#92400e" stroke-width="4.5" stroke-linecap="round"/>
    <path d="M74 79 L80 85 L92 71" fill="none" stroke="#16a34a" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>
  `, "#fde047"),

  icon_mail: wrapBadge(`
    <rect x="22" y="36" width="84" height="58" rx="8" fill="#e0f2fe" stroke="#e5b84b" stroke-width="4"/>
    <path d="M24 39 L64 70 L104 39" fill="none" stroke="#0284c7" stroke-width="4" stroke-linejoin="round"/>
    <circle cx="64" cy="68" r="10" fill="#ef4444" stroke="#fde047" stroke-width="2.5"/>
    <circle cx="100" cy="34" r="9" fill="#ef4444" stroke="#ffffff" stroke-width="2"/>
  `, "#38bdf8"),

  icon_settings: wrapBadge(`
    <g transform="translate(64,64)">
      <path d="M-10,-40 H10 L14,-28 L25,-23 L35,-30 L47,-17 L39,-7 L40,5 L50,12 L42,27 L30,24 L20,32 L22,44 L6,48 L0,36 L-12,36 L-20,47 L-35,39 L-31,26 L-40,18 L-50,20 L-50,3 L-40,-3 L-38,-15 L-46,-25 L-33,-36 L-22,-28 L-12,-31 Z" fill="#94a3b8" stroke="#e5b84b" stroke-width="3" stroke-linejoin="round" transform="scale(0.84)"/>
      <circle r="15" fill="#0e3b54" stroke="#fde047" stroke-width="4"/>
    </g>
  `, "#cbd5e1"),

  // === 7 BOTTOM DOCK ICONS ===
  icon_rank: wrapBadge(`
    <path d="M38 28 H90 V50 C90 67 78 78 64 78 C50 78 38 67 38 50 Z" fill="#fbbf24" stroke="#fef08a" stroke-width="3.5"/>
    <path d="M38 36 H25 C25 56 34 62 42 62" fill="none" stroke="#fde047" stroke-width="4.5" stroke-linecap="round"/>
    <path d="M90 36 H103 C103 56 94 62 86 62" fill="none" stroke="#fde047" stroke-width="4.5" stroke-linecap="round"/>
    <rect x="57" y="76" width="14" height="14" fill="#d97706"/>
    <rect x="40" y="90" width="48" height="12" rx="4" fill="#b45309" stroke="#fef08a" stroke-width="2"/>
    <polygon points="64,38 68,49 79,49 70,56 73,67 64,60 55,67 58,56 49,49 60,49" fill="#fef9c3"/>
  `, "#fbbf24"),

  icon_chat: wrapBadge(`
    <path d="M24 32 H104 A8 8 0 0 1 112 40 V78 A8 8 0 0 1 104 86 H56 L36 104 V86 H24 A8 8 0 0 1 16 78 V40 A8 8 0 0 1 24 32 Z" fill="#0ea5e9" stroke="#fef08a" stroke-width="3.5" stroke-linejoin="round" transform="scale(0.86) translate(10,8)"/>
    <circle cx="46" cy="60" r="6" fill="#fef9c3"/>
    <circle cx="64" cy="60" r="6" fill="#fef9c3"/>
    <circle cx="82" cy="60" r="6" fill="#fef9c3"/>
  `, "#38bdf8"),

  icon_guild: wrapBadge(`
    <path d="M64 20 L100 35 V66 C100 88 81 103 64 110 C47 103 28 88 28 66 V35 Z" fill="#0f766e" stroke="#fde047" stroke-width="4"/>
    <path d="M64 34 V92 M48 44 V60 C48 68 80 68 80 60 V44" fill="none" stroke="#fef08a" stroke-width="6" stroke-linecap="round"/>
    <polygon points="64,26 70,38 58,38" fill="#fef08a"/>
    <polygon points="48,36 53,46 43,46" fill="#fef08a"/>
    <polygon points="80,36 85,46 75,46" fill="#fef08a"/>
  `, "#14b8a6"),

  icon_titles: wrapBadge(`
    <polygon points="44,72 34,108 52,98 64,108 64,74" fill="#dc2626"/>
    <polygon points="84,72 94,108 76,98 64,108 64,74" fill="#b91c1c"/>
    <circle cx="64" cy="54" r="28" fill="#fbbf24" stroke="#fef08a" stroke-width="4"/>
    <polygon points="64,34 70,48 85,49 73,58 77,73 64,65 51,73 55,58 43,49 58,48" fill="#fffbeb"/>
  `, "#fde047"),

  icon_collection: wrapBadge(`
    <rect x="28" y="24" width="72" height="82" rx="8" fill="#6d28d9" stroke="#fde047" stroke-width="3.5"/>
    <rect x="28" y="24" width="16" height="82" rx="4" fill="#4c1d95"/>
    <circle cx="68" cy="60" r="18" fill="#a855f7" stroke="#fef08a" stroke-width="2.5"/>
    <path d="M56 60 C62 50, 74 50, 80 60 C74 70, 62 70, 56 60 Z" fill="#fde047"/>
    <circle cx="72" cy="58" r="2.2" fill="#4c1d95"/>
    <path d="M52 88 H86" stroke="#fde047" stroke-width="4" stroke-linecap="round"/>
  `, "#a855f7"),

  icon_events: wrapBadge(`
    <rect x="26" y="34" width="76" height="68" rx="8" fill="#1e3a8a" stroke="#fde047" stroke-width="3.5"/>
    <rect x="26" y="34" width="76" height="20" rx="6" fill="#ef4444"/>
    <rect x="42" y="22" width="10" height="20" rx="4" fill="#fef08a"/>
    <rect x="76" y="22" width="10" height="20" rx="4" fill="#fef08a"/>
    <polygon points="64,60 69,73 83,73 72,81 76,94 64,86 52,94 56,81 45,73 59,73" fill="#fde047"/>
  `, "#f43f5e"),

  icon_fish: wrapBadge(`
    <polygon points="40,64 16,44 25,64 16,84" fill="#0284c7" stroke="#bae6fd" stroke-width="2.5" stroke-linejoin="round"/>
    <polygon points="56,48 68,28 80,48" fill="#fbbf24"/>
    <path d="M32 64 C48 36, 92 38, 110 64 C92 90, 48 92, 32 64 Z" fill="#06b6d4" stroke="#fef08a" stroke-width="3.5"/>
    <circle cx="88" cy="58" r="6" fill="#ffffff"/>
    <circle cx="90" cy="58" r="3" fill="#0f172a"/>
    <path d="M90 72 L96 68 L100 73 L104 69" fill="none" stroke="#0f172a" stroke-width="2.5" stroke-linecap="round"/>
  `, "#22d3ee"),

  // === CURRENCIES, STONES, CHESTS & COMBAT ===
  cur_gold: `
  <svg xmlns="http://www.w3.org/2000/svg" width="96" height="96" viewBox="0 0 96 96">
    <circle cx="48" cy="48" r="42" fill="#b45309"/>
    <circle cx="48" cy="48" r="36" fill="#fbbf24" stroke="#fef08a" stroke-width="4"/>
    <circle cx="48" cy="48" r="26" fill="none" stroke="#d97706" stroke-width="3"/>
    <polygon points="48,26 54,41 70,41 57,51 62,67 48,57 34,67 39,51 26,41 42,41" fill="#fef9c3"/>
  </svg>`.trim(),

  cur_diamond: `
  <svg xmlns="http://www.w3.org/2000/svg" width="96" height="96" viewBox="0 0 96 96">
    <polygon points="24,20 72,20 88,42 48,86 8,42" fill="#0284c7" stroke="#bae6fd" stroke-width="3" stroke-linejoin="round"/>
    <polygon points="24,20 48,20 38,42 8,42" fill="#38bdf8"/>
    <polygon points="48,20 72,20 88,42 58,42" fill="#7dd3fc"/>
    <polygon points="38,42 58,42 48,86" fill="#e0f2fe" opacity="0.65"/>
  </svg>`.trim(),

  cur_starfish: `
  <svg xmlns="http://www.w3.org/2000/svg" width="96" height="96" viewBox="0 0 96 96">
    <polygon points="48,8 59,34 88,36 66,55 73,84 48,69 23,84 30,55 8,36 37,34" fill="#fbbf24" stroke="#fef08a" stroke-width="4" stroke-linejoin="round"/>
    <circle cx="48" cy="48" r="9" fill="#fef9c3"/>
  </svg>`.trim(),

  btn_home_anchor: wrapBadge(`
    <circle cx="64" cy="34" r="10" fill="none" stroke="#fef08a" stroke-width="6"/>
    <path d="M64 44 V96 M40 54 H88 M30 74 C32 96 96 96 98 74" fill="none" stroke="#fef08a" stroke-width="7" stroke-linecap="round"/>
  `, "#22d3ee", "#0f766e", "#042f2e"),

  btn_auto: wrapBadge(`
    <path d="M36 58 A30 30 0 0 1 88 42" fill="none" stroke="#bbf7d0" stroke-width="8" stroke-linecap="round"/>
    <polygon points="88,26 98,48 76,48" fill="#bbf7d0"/>
    <path d="M92 70 A30 30 0 0 1 40 86" fill="none" stroke="#bbf7d0" stroke-width="8" stroke-linecap="round"/>
    <polygon points="40,102 30,80 52,80" fill="#bbf7d0"/>
  `, "#22c55e", "#15803d", "#052e16"),

  btn_dash: wrapBadge(`
    <path d="M22 86 Q50 56 84 42" fill="none" stroke="#e0f2fe" stroke-width="7" stroke-linecap="round" opacity="0.7"/>
    <polygon points="42,40 104,34 62,88 64,62" fill="#38bdf8" stroke="#e0f2fe" stroke-width="3" stroke-linejoin="round"/>
  `, "#38bdf8", "#0284c7", "#082f49"),
};

// 4 Chest Tier icons (B1 Wood, B3 Emerald, B5 Royal Violet, B7 Mythic Gold)
const CHEST_COLORS = [
  ["chest_t1", "#92400e", "#d97706", "#22c55e"],
  ["chest_t3", "#0f766e", "#14b8a6", "#2dd4bf"],
  ["chest_t5", "#6d28d9", "#a855f7", "#e879f9"],
  ["chest_t7", "#b45309", "#fbbf24", "#fef08a"],
];
for (const [name, dark, mid, glow] of CHEST_COLORS) {
  ICONS[name] = wrapBadge(`
    <rect x="26" y="48" width="76" height="48" rx="6" fill="${dark}" stroke="#fef08a" stroke-width="3.5"/>
    <path d="M24 52 Q64 26 104 52 Z" fill="${mid}" stroke="#fef08a" stroke-width="3.5" stroke-linejoin="round"/>
    <rect x="44" y="44" width="8" height="52" fill="#fbbf24" opacity="0.8"/>
    <rect x="76" y="44" width="8" height="52" fill="#fbbf24" opacity="0.8"/>
    <rect x="55" y="58" width="18" height="22" rx="4" fill="#fde047" stroke="#78350f" stroke-width="2.5"/>
    <circle cx="64" cy="68" r="3.5" fill="#78350f"/>
  `, glow, dark, "#061824");
}

for (const [name, svg] of Object.entries(ICONS)) {
  fs.writeFileSync(path.join(ICON_DIR, `${name}.svg`), svg, "utf8");
}

// Reusable 9-Slice Frame & Button Kit
const FRAMES = {
  panel_modal: `
<svg xmlns="http://www.w3.org/2000/svg" width="256" height="256" viewBox="0 0 256 256">
  <polygon points="22,4 234,4 252,22 252,234 234,252 22,252 4,234 4,22" fill="#e5b84b"/>
  <polygon points="26,10 230,10 246,26 246,230 230,246 26,246 10,230 10,26" fill="#082436" fill-opacity="0.95"/>
  <polygon points="26,10 230,10 246,26 246,230 230,246 26,246 10,230 10,26" fill="none" stroke="#22d3ee" stroke-opacity="0.35" stroke-width="2"/>
  <circle cx="22" cy="22" r="4" fill="#fef08a"/>
  <circle cx="234" cy="22" r="4" fill="#fef08a"/>
  <circle cx="22" cy="234" r="4" fill="#fef08a"/>
  <circle cx="234" cy="234" r="4" fill="#fef08a"/>
</svg>`.trim(),
  btn_primary_gold: `
<svg xmlns="http://www.w3.org/2000/svg" width="280" height="72" viewBox="0 0 280 72">
  <defs>
    <linearGradient id="g" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#fde047"/>
      <stop offset="45%" stop-color="#f59e0b"/>
      <stop offset="100%" stop-color="#b45309"/>
    </linearGradient>
  </defs>
  <rect x="3" y="3" width="274" height="66" rx="16" fill="url(#g)" stroke="#fef9c3" stroke-width="4"/>
  <rect x="12" y="9" width="256" height="18" rx="9" fill="#ffffff" opacity="0.28"/>
</svg>`.trim(),
  btn_secondary_teal: `
<svg xmlns="http://www.w3.org/2000/svg" width="220" height="60" viewBox="0 0 220 60">
  <rect x="3" y="3" width="214" height="54" rx="12" fill="#0c3c54" stroke="#e5b84b" stroke-width="3"/>
  <rect x="10" y="8" width="200" height="14" rx="6" fill="#22d3ee" opacity="0.16"/>
</svg>`.trim(),
  ribbon_header: `
<svg xmlns="http://www.w3.org/2000/svg" width="380" height="64" viewBox="0 0 380 64">
  <polygon points="0,10 34,10 34,54 0,54 16,32" fill="#926518"/>
  <polygon points="380,10 346,10 346,54 380,54 364,32" fill="#926518"/>
  <polygon points="28,4 352,4 364,32 352,60 28,60 16,32" fill="#e5b84b"/>
  <polygon points="34,10 346,10 356,32 346,54 34,54 24,32" fill="#082436"/>
</svg>`.trim(),
};
for (const [name, svg] of Object.entries(FRAMES)) {
  fs.writeFileSync(path.join(FRAME_DIR, `${name}.svg`), svg, "utf8");
}

console.log(`SUCCESS! Generated ${Object.keys(ICONS).length} SVG icons + ${Object.keys(FRAMES).length} 9-slice UI frames.`);
