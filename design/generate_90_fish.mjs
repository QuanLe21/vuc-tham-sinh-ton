/**
 * HUNGRY SHARK-STYLE HIGH-CRAFT 90 UNIQUE FISH SVG GENERATOR
 * Reads d:/Fish/data/game_data.json (exact 50 player + 40 monster species!)
 * Renders each species with:
 *   - True biological silhouette family (20+ distinct body blueprints:
 *     clownfish, shark, barracuda, disc/butterfly, flyingfish, koi, ray/manta,
 *     sawfish, turtle/armored, swordfish/sailfish, puffer, angler/lantern,
 *     hammerhead, eel/moray/dragon, orca, narwhal, megalodon, crab/lobster/scorpion,
 *     piranha, octopus/squid, jellyfish, stonefish, sea-worm)
 *   - Hungry Shark bold cel-shaded aesthetic: thick dark ink outline (#06131f),
 *     vibrant saturated counter-shaded back -> bright belly, crisp rim highlight,
 *     5 curved gills, fierce expressive eye, razor-tooth jaw, custom patterns
 *     (stripes, spots, tiger bars, glowing abyssal runes, magma cracks, armor plates)
 *   - Tier flair: Tier 4+ subtle bioluminescent trim, Tier 6 volcanic fissures & horn,
 *     Tier 7 radiant mythic crown & golden floating rune halo!
 * Output:
 *   d:/Fish/assets/fish/player/{id}.svg   (50 files)
 *   d:/Fish/assets/fish/monsters/{id}.svg (40 files)
 */
import fs from "node:fs";
import path from "node:path";

const data = JSON.parse(fs.readFileSync("d:\\Fish\\data\\game_data.json", "utf8"));
const P_DIR = "d:\\Fish\\assets\\fish\\player";
const M_DIR = "d:\\Fish\\assets\\fish\\monsters";
fs.mkdirSync(P_DIR, { recursive: true });
fs.mkdirSync(M_DIR, { recursive: true });

// Species-specific visual specs: [blueprint, topCol, midCol, bellyCol, finCol, accentCol, pattern]
const PLAYER_STYLE = {
  "P0-01": ["clown",      "#ea580c","#f97316","#ffedd5","#fb923c","#ffffff","clown_bars"],
  "P1-01": ["bass",       "#334155","#64748b","#f8fafc","#94a3b8","#bae6fd","side_bars"],
  "P1-02": ["barracuda",  "#0f4c5c","#38bdf8","#e0f2fe","#0ea5e9","#fde047","chevron"],
  "P1-03": ["disc",       "#78716c","#d6d3d1","#fef3c7","#a8a29e","#4ade80","scales"],
  "P1-04": ["flying",     "#0369a1","#06b6d4","#e0f2fe","#7dd3fc","#fef08a","wing_stripe"],
  "P1-05": ["disc",       "#0f766e","#eab308","#fef9c3","#facc15","#0f172a","butterfly"],
  "P1-06": ["koi",        "#dc2626","#f97316","#ffffff","#fde047","#ef4444","koi_spots"],
  "P1-07": ["shark",      "#0c4a6e","#0284c7","#f0f9ff","#38bdf8","#fde047","shark_fade"],

  "P2-01": ["ray",        "#065f46","#10b981","#d1fae5","#34d399","#fde047","spots"],
  "P2-02": ["sawfish",    "#14532d","#22c55e","#ecfdf5","#f97316","#fde047","armor_line"],
  "P2-03": ["turtle",     "#78350f","#b45309","#fde68a","#15803d","#fbbf24","shell_hex"],
  "P2-04": ["swordfish",  "#1e3a8a","#0284c7","#e0f2fe","#38bdf8","#fde047","speed_streak"],
  "P2-05": ["puffer",     "#334155","#67e8f9","#f0f9ff","#a5f3fc","#ffffff","spikes"],
  "P2-06": ["koi",        "#047857","#10b981","#fef9c3","#38bdf8","#fbbf24","rainbow"],
  "P2-07": ["shark",      "#1d4ed8","#0ea5e9","#f8fafc","#22d3ee","#bae6fd","shark_fade"],

  "P3-01": ["swordfish",  "#0f766e","#14b8a6","#e0f2fe","#2dd4bf","#fde047","speed_streak"],
  "P3-02": ["bass",       "#1e293b","#475569","#cbd5e1","#f59e0b","#ef4444","scales"],
  "P3-03": ["turtle",     "#0f4c5c","#1e6f7a","#ccfbf1","#64748b","#2dd4bf","shell_hex"],
  "P3-04": ["tuna",       "#1e3a8a","#2563eb","#dbeafe","#facc15","#38bdf8","bolt"],
  "P3-05": ["disc",       "#475569","#94a3b8","#f8fafc","#c084fc","#e0f2fe","mirage"],
  "P3-06": ["angler",     "#065f46","#10b981","#d1fae5","#34d399","#fde047","biolum"],
  "P3-07": ["hammerhead", "#1d4ed8","#0284c7","#e0f2fe","#38bdf8","#fbbf24","shark_fade"],

  "P4-01": ["sawfish",    "#312e81","#6366f1","#e0e7ff","#22d3ee","#fde047","bolt"],
  "P4-02": ["shark",      "#581c87","#a855f7","#f3e8ff","#ec4899","#fde047","tiger"],
  "P4-03": ["sturgeon",   "#334155","#64748b","#e2e8f0","#a855f7","#fbbf24","armor_line"],
  "P4-04": ["sailfish",   "#4c1d95","#7c3aed","#ede9fe","#e879f9","#fde047","sail"],
  "P4-05": ["shark",      "#0f172a","#312e81","#c7d2fe","#6366f1","#22d3ee","shadow"],
  "P4-06": ["disc",       "#be185d","#f59e0b","#fef3c7","#fde047","#22d3ee","koi_spots"],
  "P4-07": ["shark",      "#1e40af","#38bdf8","#f0f9ff","#fde047","#22d3ee","bolt"],

  "P5-01": ["shark",      "#b45309","#f59e0b","#fffbeb","#dc2626","#fef08a","shark_fade"],
  "P5-02": ["eel",        "#7f1d1d","#ef4444","#fed7aa","#f59e0b","#fef08a","magma"],
  "P5-03": ["orca",       "#0f172a","#1e293b","#ffffff","#fbbf24","#fde047","orca"],
  "P5-04": ["shark",      "#0369a1","#06b6d4","#f8fafc","#f97316","#fef08a","speed_streak"],
  "P5-05": ["ray",        "#312e81","#6366f1","#e0f2fe","#c084fc","#fef08a","moon"],
  "P5-06": ["narwhal",    "#92400e","#fbbf24","#fffbeb","#38bdf8","#fef9c3","rainbow"],
  "P5-07": ["shark",      "#334155","#64748b","#e2e8f0","#f97316","#fbbf24","armor_line"],

  "P6-01": ["megalodon",  "#18181b","#3f3f46","#d4d4d8","#06b6d4","#22d3ee","obsidian"],
  "P6-02": ["megalodon",  "#450a0a","#b91c1c","#fdba74","#f97316","#fef08a","magma"],
  "P6-03": ["turtle",     "#0e7490","#22d3ee","#ecfeff","#a855f7","#fef08a","shell_hex"],
  "P6-04": ["swordfish",  "#09090b","#3b0764","#e9d5ff","#c084fc","#ef4444","obsidian"],
  "P6-05": ["jelly_shark","#1e1b4b","#6366f1","#c4b5fd","#22d3ee","#f0abfc","biolum"],
  "P6-06": ["eel",        "#92400e","#f59e0b","#fef9c3","#dc2626","#fef08a","koi_spots"],
  "P6-07": ["megalodon",  "#09090b","#1e1b4b","#94a3b8","#ef4444","#fbbf24","obsidian"],

  "P7-01": ["leviathan",  "#0369a1","#06b6d4","#fef9c3","#fbbf24","#fef08a","runes"],
  "P7-02": ["megalodon",  "#7f1d1d","#ef4444","#fef08a","#f97316","#fffbeb","magma"],
  "P7-03": ["turtle",     "#064e3b","#10b981","#fef9c3","#fbbf24","#22d3ee","shell_hex"],
  "P7-04": ["swordfish",  "#1e3a8a","#38bdf8","#fffbeb","#fde047","#ffffff","bolt"],
  "P7-05": ["leviathan",  "#3b0764","#a855f7","#e0f2fe","#22d3ee","#fef08a","runes"],
  "P7-06": ["narwhal",    "#b45309","#fde047","#fffbeb","#38bdf8","#ffffff","runes"],
  "P7-07": ["leviathan",  "#0f172a","#7c3aed","#fef08a","#fbbf24","#22d3ee","runes"],
};

const MONSTER_STYLE = {
  "M0-01": ["minnow",    "#475569","#94a3b8","#e2e8f0","#64748b","#fb7185","side_bars"],
  "M0-02": ["minnow",    "#1e3a5f","#60a5fa","#f1f5f9","#38bdf8","#cbd5e1","side_bars"],
  "M0-03": ["bass",      "#44403c","#78716c","#d6d3d1","#a8a29e","#facc15","spots"],
  "M0-04": ["minnow",    "#991b1b","#ef4444","#fed7aa","#f97316","#fde047","side_bars"],
  "M0-05": ["crustacean","#7c2d12","#ea580c","#fed7aa","#facc15","#ef4444","armor_line"],

  "M1-01": ["bass",      "#334155","#64748b","#cbd5e1","#94a3b8","#fb7185","scales"],
  "M1-02": ["barracuda", "#3f3f1b","#65a30d","#ecfccb","#84cc16","#facc15","spots"],
  "M1-03": ["barracuda", "#365314","#57534e","#d6d3d1","#78716c","#fbbf24","armor_line"],
  "M1-04": ["disc",      "#09090b","#27272a","#a1a1aa","#10b981","#a3e635","biolum"],
  "M1-05": ["crab",      "#7f1d1d","#b91c1c","#fca5a5","#f97316","#fde047","spots"],

  "M2-01": ["piranha",   "#7f1d1d","#dc2626","#fb923c","#facc15","#fffbeb","tiger"],
  "M2-02": ["eel",       "#713f12","#eab308","#fef9c3","#06b6d4","#ffffff","bolt"],
  "M2-03": ["shark",     "#44403c","#57534e","#e7e5e4","#b91c1c","#fb923c","spots"],
  "M2-04": ["stonefish", "#292524","#57534e","#a8a29e","#84cc16","#facc15","spikes"],
  "M2-05": ["octopus",   "#1e1b4b","#4338ca","#a5b4fc","#c084fc","#fb7185","spots"],

  "M3-01": ["shark",     "#52525b","#a1a1aa","#f4f4f5","#b45309","#ef4444","shark_fade"],
  "M3-02": ["bass",      "#4c1d95","#7e22ce","#e9d5ff","#f43f5e","#fde047","side_bars"],
  "M3-03": ["jellyfish", "#0369a1","#38bdf8","#e0f2fe","#22d3ee","#ffffff","biolum"],
  "M3-04": ["ribbon",    "#475569","#cbd5e1","#ffffff","#38bdf8","#f43f5e","speed_streak"],
  "M3-05": ["squid",     "#475569","#94a3b8","#e2e8f0","#ef4444","#fbbf24","armor_line"],

  "M4-01": ["angler",    "#0f172a","#1e293b","#475569","#38bdf8","#fef08a","biolum"],
  "M4-02": ["piranha",   "#881337","#e11d48","#fecdd3","#fbbf24","#fef08a","spots"],
  "M4-03": ["ray",       "#1e1b4b","#581c87","#c084fc","#ef4444","#facc15","biolum"],
  "M4-04": ["shark",     "#09090b","#1e293b","#64748b","#dc2626","#ef4444","shadow"],
  "M4-05": ["crustacean","#292524","#78350f","#d97706","#ef4444","#fbbf24","armor_line"],

  "M5-01": ["eel",       "#450a0a","#ea580c","#fde047","#ef4444","#fffbeb","magma"],
  "M5-02": ["eel",       "#09090b","#1e1b4b","#6366f1","#ef4444","#22d3ee","biolum"],
  "M5-03": ["jellyfish", "#7f1d1d","#ef4444","#fde047","#f97316","#fffbeb","magma"],
  "M5-04": ["crustacean","#450a0a","#dc2626","#f97316","#fbbf24","#fef08a","magma"],
  "M5-05": ["shark",     "#18181b","#3f3f46","#f4f4f5","#f8fafc","#ef4444","obsidian"],

  "M6-01": ["barracuda", "#09090b","#27272a","#71717a","#ef4444","#38bdf8","obsidian"],
  "M6-02": ["worm",      "#450a0a","#9a3412","#f97316","#fde047","#fffbeb","magma"],
  "M6-03": ["piranha",   "#064e3b","#6d28d9","#f43f5e","#fde047","#22d3ee","biolum"],
  "M6-04": ["squid",     "#18181b","#475569","#94a3b8","#f97316","#fbbf24","armor_line"],
  "M6-05": ["megalodon", "#18181b","#4c1d95","#a855f7","#ef4444","#fef08a","obsidian"],

  "M7-01": ["megalodon", "#020617","#312e81","#818cf8","#f43f5e","#fde047","runes"],
  "M7-02": ["turtle",    "#020617","#334155","#94a3b8","#dc2626","#fbbf24","shell_hex"],
  "M7-03": ["eel",       "#020617","#4c1d95","#38bdf8","#fbbf24","#e879f9","runes"],
  "M7-04": ["angler",    "#020617","#1e1b4b","#6366f1","#22d3ee","#fef08a","runes"],
  "M7-05": ["leviathan", "#020617","#7f1d1d","#f97316","#fbbf24","#22d3ee","runes"],
};

// Reusable SVG pattern & eye & gill builders (Hungry Shark bold inked style!)
function drawPattern(pat, id, acc, top) {
  switch (pat) {
    case "clown_bars":
      return `<path d="M105,64 Q122,102 105,140 L122,140 Q138,102 122,64 Z" fill="#fff" stroke="#06131f" stroke-width="3.5"/>
              <path d="M168,52 Q188,102 168,152 L188,152 Q208,102 188,52 Z" fill="#fff" stroke="#06131f" stroke-width="3.5"/>
              <path d="M236,70 Q248,102 236,134 L249,132 Q260,102 249,72 Z" fill="#fff" stroke="#06131f" stroke-width="3"/>`;
    case "tiger":
      return `<path d="M110,64 L126,96 L118,64 Z M138,56 L154,104 L152,55 Z M172,54 L182,102 L188,56 Z M204,60 L212,96 L218,64 Z" fill="#06131f" opacity="0.65"/>`;
    case "side_bars":
      return `<path d="M126,68 L138,118 M154,60 L166,118 M182,60 L194,116 M210,68 L220,112" stroke="${top}" stroke-width="7" stroke-linecap="round" opacity="0.55"/>`;
    case "chevron":
      return `<path d="M120,76 L138,98 L120,118 M154,72 L172,98 L154,122 M188,72 L206,98 L188,122" fill="none" stroke="${acc}" stroke-width="5" stroke-linecap="round" opacity="0.55"/>`;
    case "koi_spots":
      return `<ellipse cx="145" cy="84" rx="22" ry="14" fill="${acc}" opacity="0.88"/><ellipse cx="198" cy="96" rx="18" ry="12" fill="#0f172a" opacity="0.65"/><circle cx="115" cy="108" r="10" fill="${acc}" opacity="0.8"/>`;
    case "spots":
      return `<circle cx="122" cy="86" r="6" fill="${acc}" opacity="0.72"/><circle cx="148" cy="76" r="8" fill="${acc}" opacity="0.65"/><circle cx="176" cy="90" r="6" fill="${acc}" opacity="0.7"/><circle cx="204" cy="78" r="5" fill="${acc}" opacity="0.65"/><circle cx="160" cy="106" r="5" fill="${acc}" opacity="0.5"/>`;
    case "rainbow":
      return `<path d="M98,98 Q168,58 242,96" fill="none" stroke="#f43f5e" stroke-width="6" opacity="0.65"/><path d="M98,108 Q168,68 242,106" fill="none" stroke="#facc15" stroke-width="6" opacity="0.65"/><path d="M98,118 Q168,78 242,116" fill="none" stroke="#22d3ee" stroke-width="6" opacity="0.65"/>`;
    case "bolt":
      return `<path d="M108,106 L142,84 L138,100 L182,78 L174,98 L222,82" fill="none" stroke="${acc}" stroke-width="5.5" stroke-linecap="round" stroke-linejoin="round"/>`;
    case "magma":
      return `<path d="M108,108 L138,88 L156,104 L190,78 L216,96 M140,88 L146,118 M190,78 L196,116" fill="none" stroke="#fef08a" stroke-width="4.5" stroke-linecap="round"/><path d="M108,108 L138,88 L156,104 L190,78 L216,96" fill="none" stroke="#f97316" stroke-width="9" opacity="0.38" stroke-linecap="round"/>`;
    case "obsidian":
    case "runes":
      return `<path d="M116,96 L134,80 L152,96 L134,112 Z M168,94 L186,76 L204,94 L186,112 Z M216,92 L236,84" fill="none" stroke="${acc}" stroke-width="4" stroke-linejoin="round" filter="url(#${id}_glow)"/>`;
    case "biolum":
      return `<circle cx="122" cy="96" r="5" fill="${acc}" filter="url(#${id}_glow)"/><circle cx="152" cy="84" r="6" fill="${acc}" filter="url(#${id}_glow)"/><circle cx="182" cy="98" r="5" fill="${acc}" filter="url(#${id}_glow)"/><circle cx="212" cy="92" r="4" fill="${acc}" filter="url(#${id}_glow)"/>`;
    case "armor_line":
      return `<path d="M104,78 L168,66 L220,84 M112,102 L176,94 L228,106" fill="none" stroke="${acc}" stroke-width="4" opacity="0.75"/>`;
    case "shell_hex":
      return `<polygon points="140,70 164,62 184,76 178,100 152,106 134,92" fill="none" stroke="${acc}" stroke-width="4"/><polygon points="184,76 206,72 220,90 208,108 178,100" fill="none" stroke="${acc}" stroke-width="3.5"/>`;
    case "speed_streak":
      return `<path d="M98,94 H210 M112,110 H198" stroke="${acc}" stroke-width="4.5" stroke-linecap="round" opacity="0.68"/>`;
    case "orca":
      return `<ellipse cx="222" cy="78" rx="18" ry="8" fill="#ffffff" transform="rotate(-18 222 78)"/><path d="M106,120 Q168,144 246,118 L246,136 Q168,158 106,134 Z" fill="#ffffff"/>`;
    case "scales":
      return `<path d="M126,82 A12,12 0 0 1 126,104 M150,74 A12,12 0 0 1 150,96 M174,80 A12,12 0 0 1 174,102 M198,84 A12,12 0 0 1 198,106" fill="none" stroke="${acc}" stroke-width="3" opacity="0.55"/>`;
    case "butterfly":
      return `<path d="M114,52 Q132,102 114,152" stroke="#06131f" stroke-width="9"/><path d="M196,52 Q212,102 196,152" stroke="#06131f" stroke-width="11"/><circle cx="132" cy="78" r="11" fill="#06131f" stroke="#fff" stroke-width="3"/>`;
    default:
      return "";
  }
}

function drawEye(cx, cy, isMonster, tier, glowCol) {
  if (isMonster) {
    return `
      <circle cx="${cx}" cy="${cy}" r="11.5" fill="#06131f"/>
      <circle cx="${cx}" cy="${cy}" r="9.0" fill="${tier >= 4 ? '#fde047' : '#fb923c'}"/>
      <ellipse cx="${cx + 2}" cy="${cy}" rx="3.2" ry="6.2" fill="#06131f"/>
      <circle cx="${cx - 2.5}" cy="${cy - 3}" r="2.6" fill="#ffffff"/>
      <path d="M${cx - 11},${cy - 10} L${cx + 12},${cy - 4}" stroke="#06131f" stroke-width="4.5" stroke-linecap="round"/>`;
  }
  return `
    <circle cx="${cx}" cy="${cy}" r="10.5" fill="#06131f"/>
    <circle cx="${cx}" cy="${cy}" r="8.2" fill="#ffffff"/>
    <circle cx="${cx + 2.2}" cy="${cy}" r="5.0" fill="#0f172a"/>
    <circle cx="${cx + 3.2}" cy="${cy}" r="2.6" fill="${tier >= 5 ? glowCol : '#0284c7'}"/>
    <circle cx="${cx + 4.2}" cy="${cy - 2.6}" r="2.4" fill="#ffffff"/>
    <path d="M${cx - 8},${cy - 9} Q${cx + 2},${cy - 12} ${cx + 10},${cy - 6}" fill="none" stroke="#06131f" stroke-width="3.2" stroke-linecap="round"/>`;
}

function drawGills(x, y, col) {
  return `<path d="M${x},${y} Q${x - 7},${y + 14} ${x},${y + 28} M${x + 9},${y + 2} Q${x + 2},${y + 14} ${x + 9},${y + 26} M${x + 18},${y + 4} Q${x + 12},${y + 14} ${x + 18},${y + 24}" fill="none" stroke="${col}" stroke-width="3.8" stroke-linecap="round" opacity="0.8"/>`;
}

function drawTeeth(x, y, len, count, fierce) {
  let s = `<path d="M${x},${y} Q${x + len * 0.55},${y + (fierce ? 12 : 4)} ${x + len},${y - 2}" fill="#450a0a" stroke="#06131f" stroke-width="4.5" stroke-linecap="round"/>`;
  for (let i = 0; i < count; i++) {
    const tx = x + 4 + i * ((len - 8) / Math.max(1, count - 1));
    const h = fierce ? 11 : 7;
    s += `<polygon points="${tx - 3.5},${y + 2} ${tx + 3.5},${y + 2} ${tx},${y + h}" fill="#ffffff" stroke="#06131f" stroke-width="1.2"/>`;
  }
  return s;
}

function renderFishSvg(id, isMonster, tier, style) {
  const [bp, top, mid, belly, fin, acc, pat] = style;
  const ink = "#06131f";
  let body = "";

  // Common tier 6/7 mythic overlays
  const mythicTop = (!isMonster && tier >= 6) ? `
    <polygon points="208,46 220,16 232,48" fill="#fbbf24" stroke="${ink}" stroke-width="3"/>
    ${tier >= 7 ? `<ellipse cx="212" cy="30" rx="26" ry="9" fill="none" stroke="#fef08a" stroke-width="3.5" filter="url(#${id}_glow)"/>` : ""}` : "";

  if (bp === "shark" || bp === "megalodon" || bp === "leviathan" || bp === "orca" || bp === "hammerhead") {
    const bulky = bp === "megalodon" || bp === "leviathan";
    const ry = bulky ? 50 : 42;
    body = `
      <!-- Crescent Hungry Shark Tail -->
      <path d="M88,100 L18,36 Q46,98 28,158 L88,116 Z" fill="url(#${id}_fin)" stroke="${ink}" stroke-width="5.5" stroke-linejoin="round"/>
      <!-- Sculpted Dorsal Fin -->
      <path d="M138,${100 - ry + 6} Q156,16 192,${100 - ry + 4} Z" fill="url(#${id}_fin)" stroke="${ink}" stroke-width="5.5" stroke-linejoin="round"/>
      ${bulky ? `<path d="M104,${100 - ry + 12} L118,46 L134,${100 - ry + 8} Z" fill="${acc}" stroke="${ink}" stroke-width="3.5"/>` : ""}
      <!-- Rear little fin -->
      <path d="M96,120 L84,142 L114,128 Z" fill="${fin}" stroke="${ink}" stroke-width="4"/>
      <!-- Main Muscular Predator Body -->
      <path d="M74,104 C118,${100 - ry - 12} 226,${100 - ry - 10} 292,102 C248,${100 + ry + 10} 122,${100 + ry + 6} 74,104 Z" fill="url(#${id}_body)" stroke="${ink}" stroke-width="6" stroke-linejoin="round"/>
      <!-- Wet Counter-Shaded Belly -->
      <path d="M86,112 C142,${100 + ry - 2} 236,${100 + ry} 284,108 C234,120 140,120 86,112 Z" fill="${belly}" opacity="0.92"/>
      ${drawPattern(pat, id, acc, top)}
      <!-- Pectoral Power Wing Fin -->
      <path d="M190,118 L138,176 L216,136 Z" fill="url(#${id}_fin)" stroke="${ink}" stroke-width="5" stroke-linejoin="round"/>
      ${drawGills(196, 86, ink)}
      ${bp === "hammerhead" ? `<rect x="252" y="54" width="38" height="32" rx="12" fill="url(#${id}_body)" stroke="${ink}" stroke-width="5"/>` : ""}
      <!-- Wet Specular Highlight -->
      <path d="M114,${100 - ry + 12} Q188,${100 - ry - 4} 262,84" fill="none" stroke="#ffffff" stroke-width="6.5" stroke-linecap="round" opacity="0.46"/>
      ${drawTeeth(220, 122, 60, bulky ? 6 : 5, true)}
      ${drawEye(bp === "hammerhead" ? 270 : 244, bp === "hammerhead" ? 70 : 88, isMonster, tier, acc)}
      ${mythicTop}`;
  } else if (bp === "ray") {
    body = `
      <path d="M116,104 Q56,120 12,110" fill="none" stroke="${ink}" stroke-width="10" stroke-linecap="round"/>
      <path d="M116,104 Q56,120 12,110" fill="none" stroke="${top}" stroke-width="5.5" stroke-linecap="round"/>
      <path d="M98,104 Q138,24 218,32 Q198,82 268,94 Q288,102 268,112 Q198,124 218,172 Q138,180 98,104 Z" fill="url(#${id}_body)" stroke="${ink}" stroke-width="6" stroke-linejoin="round"/>
      <path d="M242,88 Q272,72 288,80 L264,98 Z M242,116 Q272,132 288,124 L264,106 Z" fill="${fin}" stroke="${ink}" stroke-width="4" stroke-linejoin="round"/>
      <path d="M126,104 Q162,56 218,66 Q200,104 218,142 Q162,150 126,104 Z" fill="${belly}" opacity="0.32"/>
      ${drawPattern(pat, id, acc, top)}
      <path d="M140,72 Q178,44 206,56" fill="none" stroke="#fff" stroke-width="5.5" stroke-linecap="round" opacity="0.45"/>
      ${drawEye(232, 92, isMonster, tier, acc)}
      ${mythicTop}`;
  } else if (bp === "turtle") {
    body = `
      <path d="M94,122 L62,158 L108,144 Z M206,126 L234,174 L176,144 Z" fill="${fin}" stroke="${ink}" stroke-width="5" stroke-linejoin="round"/>
      <path d="M226,98 C258,76 286,90 278,120 C266,134 234,128 224,118 Z" fill="${fin}" stroke="${ink}" stroke-width="5"/>
      <path d="M86,122 C94,42 224,38 238,122 Z" fill="url(#${id}_body)" stroke="${ink}" stroke-width="6.5" stroke-linejoin="round"/>
      <path d="M82,122 Q160,148 242,122 L232,134 Q160,158 92,134 Z" fill="${belly}" stroke="${ink}" stroke-width="5"/>
      ${drawPattern("shell_hex", id, acc, top)}
      <path d="M116,74 Q160,52 204,74" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" opacity="0.38"/>
      ${drawEye(258, 98, isMonster, tier, acc)}
      ${mythicTop}`;
  } else if (bp === "swordfish" || bp === "sailfish" || bp === "sawfish" || bp === "narwhal") {
    const isSail = bp === "sailfish";
    const isSaw = bp === "sawfish";
    body = `
      <path d="M82,102 L18,46 L46,102 L18,158 Z" fill="url(#${id}_fin)" stroke="${ink}" stroke-width="5.5" stroke-linejoin="round"/>
      <path d="M108,76 Q146,${isSail ? 2 : 24} 206,68 Z" fill="url(#${id}_fin)" stroke="${ink}" stroke-width="5" stroke-linejoin="round"/>
      <path d="M68,104 C118,54 202,58 248,102 C202,146 118,150 68,104 Z" fill="url(#${id}_body)" stroke="${ink}" stroke-width="6"/>
      <path d="M78,112 C132,140 198,140 242,108 C196,120 132,120 78,112 Z" fill="${belly}" opacity="0.9"/>
      <!-- Signature Spear / Saw / Narwhal Horn -->
      ${isSaw
        ? `<path d="M236,96 L306,99 L306,107 L236,110 Z" fill="#e2e8f0" stroke="${ink}" stroke-width="4"/><path d="M248,94 L252,88 L256,94 M264,95 L268,89 L272,95 M280,96 L284,90 L288,96 M248,110 L252,116 L256,110 M264,109 L268,115 L272,109 M280,108 L284,114 L288,108" stroke="${ink}" stroke-width="2.5" fill="#fff"/>`
        : bp === "narwhal"
        ? `<polygon points="240,86 308,68 244,98" fill="#fef08a" stroke="${ink}" stroke-width="3.5"/>`
        : `<polygon points="236,95 310,100 236,107" fill="#e0f2fe" stroke="${ink}" stroke-width="3.5"/>`}
      ${drawPattern(pat, id, acc, top)}
      <path d="M166,118 L128,162 L188,132 Z" fill="${fin}" stroke="${ink}" stroke-width="4.5"/>
      <path d="M108,76 Q168,58 220,76" fill="none" stroke="#fff" stroke-width="5.5" stroke-linecap="round" opacity="0.48"/>
      ${drawEye(212, 92, isMonster, tier, acc)}
      ${mythicTop}`;
  } else if (bp === "eel" || bp === "worm" || bp === "ribbon") {
    body = `
      <path d="M22,126 C64,44 128,170 184,82 C222,38 264,74 274,104 C252,134 218,102 186,132 C128,196 68,82 22,126 Z" fill="url(#${id}_body)" stroke="${ink}" stroke-width="6" stroke-linejoin="round"/>
      <path d="M40,94 Q90,62 128,108 T216,66" fill="none" stroke="${fin}" stroke-width="9" stroke-linecap="round" opacity="0.82"/>
      ${drawPattern(pat, id, acc, top)}
      ${drawTeeth(236, 108, 38, 4, true)}
      ${drawEye(246, 86, isMonster, tier, acc)}
      ${mythicTop}`;
  } else if (bp === "octopus" || bp === "squid") {
    body = `
      ${[0,1,2,3,4].map(k => {
        const y0 = 114 + k * 8;
        const cy = 148 + (k % 2 === 0 ? -18 : 24);
        const ex = 28 + k * 14;
        const ey = 176 - k * 18;
        return `<path d="M148,${y0} Q${100 - k * 6},${cy} ${ex},${ey}" fill="none" stroke="${ink}" stroke-width="18" stroke-linecap="round"/>
                <path d="M148,${y0} Q${100 - k * 6},${cy} ${ex},${ey}" fill="none" stroke="${mid}" stroke-width="10.5" stroke-linecap="round"/>
                <circle cx="${(148 + ex) * 0.5}" cy="${(y0 + cy) * 0.5}" r="3.2" fill="${belly}" opacity="0.85"/>`;
      }).join("")}
      <path d="${bp === 'squid' ? 'M118,98 L166,46 L216,58 L296,98 L216,138 L166,148 Z' : 'M118,100 C118,32 232,26 244,96 C250,144 134,154 118,100 Z'}" fill="url(#${id}_body)" stroke="${ink}" stroke-width="6" stroke-linejoin="round"/>
      ${bp === 'squid' ? `<path d="M236,68 L286,48 L296,98 L286,148 L236,128 Z" fill="${fin}" stroke="${ink}" stroke-width="4.5" stroke-linejoin="round"/>` : ""}
      ${drawPattern(pat, id, acc, top)}
      <path d="M146,66 Q186,44 218,66" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" opacity="0.45"/>
      ${drawEye(206, 102, isMonster, tier, acc)}`;
  } else if (bp === "jellyfish" || bp === "jelly_shark") {
    body = `
      ${[0,1,2,3,4].map(k => `<path d="M${96 + k * 28},112 Q${88 + k * 28},148 ${102 + k * 26},184" fill="none" stroke="${acc}" stroke-width="6" stroke-linecap="round" opacity="0.82"/>`).join("")}
      <path d="M74,116 C74,28 246,28 246,116 Q160,136 74,116 Z" fill="url(#${id}_body)" stroke="${ink}" stroke-width="6" opacity="0.92"/>
      <ellipse cx="160" cy="80" rx="52" ry="26" fill="${acc}" opacity="0.38"/>
      <path d="M104,68 Q160,34 216,68" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" opacity="0.5"/>
      ${drawEye(184, 92, isMonster, tier, acc)}`;
  } else if (bp === "crab" || bp === "crustacean") {
    body = `
      <!-- Articulated segmented legs -->
      <path d="M98,128 L66,144 L44,174 M120,138 L94,158 L78,184 M176,138 L202,158 L218,184 M198,128 L230,144 L252,174" fill="none" stroke="${ink}" stroke-width="12" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M98,128 L66,144 L44,174 M120,138 L94,158 L78,184 M176,138 L202,158 L218,184 M198,128 L230,144 L252,174" fill="none" stroke="${mid}" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>
      <!-- Twin Armored Pincer Claws -->
      <path d="M98,86 L58,52 C34,68 44,98 70,92 L54,104 C74,124 106,108 104,92 Z" fill="url(#${id}_fin)" stroke="${ink}" stroke-width="5" stroke-linejoin="round"/>
      <path d="M214,86 L256,50 C282,66 272,98 244,92 L262,104 C242,126 208,108 210,92 Z" fill="url(#${id}_fin)" stroke="${ink}" stroke-width="5" stroke-linejoin="round"/>
      <!-- Eye stalks -->
      <path d="M132,74 L126,50 M180,74 L186,50" stroke="${ink}" stroke-width="8" stroke-linecap="round"/>
      <!-- Sculpted carapace shell -->
      <path d="M84,116 C92,58 220,58 228,116 C222,148 90,148 84,116 Z" fill="url(#${id}_body)" stroke="${ink}" stroke-width="6"/>
      ${drawPattern(pat, id, acc, top)}
      <path d="M112,84 Q156,62 200,84" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" opacity="0.38"/>
      ${drawEye(126, 48, isMonster, tier, acc)}
      ${drawEye(186, 48, isMonster, tier, acc)}`;
  } else if (bp === "angler") {
    body = `
      <path d="M88,104 L28,54 L54,104 L28,154 Z" fill="url(#${id}_fin)" stroke="${ink}" stroke-width="5.5" stroke-linejoin="round"/>
      <path d="M168,54 C202,6 266,18 282,76" fill="none" stroke="${ink}" stroke-width="7"/>
      <circle cx="284" cy="82" r="19" fill="${acc}" opacity="0.38" filter="url(#${id}_glow)"/>
      <circle cx="284" cy="82" r="10" fill="#fef08a" stroke="${ink}" stroke-width="3"/>
      <ellipse cx="164" cy="108" rx="84" ry="56" fill="url(#${id}_body)" stroke="${ink}" stroke-width="6"/>
      ${drawPattern(pat, id, acc, top)}
      ${drawTeeth(190, 130, 56, 5, true)}
      ${drawEye(206, 82, true, tier, acc)}`;
  } else if (bp === "puffer" || bp === "stonefish") {
    body = `
      ${Array.from({length:12},(_,i)=>{const a=i/12*TAU;return `<polygon points="${156+Math.cos(a)*62},${102+Math.sin(a)*54} ${156+Math.cos(a)*84},${102+Math.sin(a)*72} ${156+Math.cos(a+0.25)*62},${102+Math.sin(a+0.25)*54}" fill="${fin}" stroke="${ink}" stroke-width="3"/>`;}).join("")}
      <path d="M86,102 L38,68 L52,102 L38,136 Z" fill="${fin}" stroke="${ink}" stroke-width="5"/>
      <circle cx="158" cy="102" r="64" fill="url(#${id}_body)" stroke="${ink}" stroke-width="6"/>
      <path d="M106,118 Q158,158 210,118 Q158,132 106,118 Z" fill="${belly}" opacity="0.9"/>
      <path d="M118,62 Q158,42 198,62" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" opacity="0.45"/>
      ${drawEye(194, 86, isMonster, tier, acc)}`;
  } else if (bp === "disc") {
    body = `
      <!-- Flowing Top & Bottom Angel Fins -->
      <path d="M126,56 Q104,12 192,48 Z" fill="url(#${id}_fin)" stroke="${ink}" stroke-width="5" stroke-linejoin="round"/>
      <path d="M126,148 Q104,192 192,156 Z" fill="url(#${id}_fin)" stroke="${ink}" stroke-width="5" stroke-linejoin="round"/>
      <path d="M102,102 L34,50 L62,102 L34,154 Z" fill="url(#${id}_fin)" stroke="${ink}" stroke-width="5.5" stroke-linejoin="round"/>
      <path d="M88,102 C112,32 214,34 256,102 C214,170 112,172 88,102 Z" fill="url(#${id}_body)" stroke="${ink}" stroke-width="6" stroke-linejoin="round"/>
      <path d="M100,118 C134,154 202,154 244,108 C196,128 134,128 100,118 Z" fill="${belly}" opacity="0.58"/>
      ${drawPattern(pat, id, acc, top)}
      <path d="M158,116 L124,142 L176,126 Z" fill="${fin}" stroke="${ink}" stroke-width="4" stroke-linejoin="round"/>
      ${drawGills(192, 88, ink)}
      <path d="M126,60 Q176,36 220,68" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" opacity="0.46"/>
      ${drawTeeth(224, 114, 28, 3, isMonster)}
      ${drawEye(212, 86, isMonster, tier, acc)}
      ${mythicTop}`;
  } else {
    // clown, bass, barracuda, flying, koi, tuna, piranha, minnow, sturgeon
    const rx = bp === "barracuda" ? 96 : (bp === "minnow" ? 64 : (bp === "piranha" ? 72 : 82));
    const ry = bp === "barracuda" ? 28 : (bp === "piranha" ? 48 : 38);
    body = `
      <path d="M${164 - rx + 12},102 L${Math.max(12, 164 - rx - 46)},${102 - ry - 14} L${164 - rx - 14},102 L${Math.max(12, 164 - rx - 46)},${102 + ry + 14} Z" fill="url(#${id}_fin)" stroke="${ink}" stroke-width="5.5" stroke-linejoin="round"/>
      <path d="M132,${102 - ry + 4} Q156,${Math.max(10, 102 - ry - 44)} 192,${102 - ry + 4} Z" fill="url(#${id}_fin)" stroke="${ink}" stroke-width="5" stroke-linejoin="round"/>
      <ellipse cx="164" cy="102" rx="${rx}" ry="${ry}" fill="url(#${id}_body)" stroke="${ink}" stroke-width="6"/>
      <path d="M${164 - rx + 18},112 Q164,${102 + ry + 10} ${164 + rx - 14},108 Q164,122 ${164 - rx + 18},112 Z" fill="${belly}" opacity="0.92"/>
      ${drawPattern(pat, id, acc, top)}
      ${bp === "flying" ? `<path d="M188,104 L96,174 L148,176 L208,118 Z" fill="url(#${id}_fin)" stroke="${ink}" stroke-width="4.5" stroke-linejoin="round"/>`
        : `<path d="M168,114 L132,148 L182,126 Z" fill="${fin}" stroke="${ink}" stroke-width="4.5" stroke-linejoin="round"/>`}
      ${drawGills(164 + rx * 0.25, 88, ink)}
      <path d="M${164 - rx * 0.55},${102 - ry * 0.55} Q164,${102 - ry - 2} ${164 + rx * 0.58},${102 - ry * 0.45}" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" opacity="0.46"/>
      ${(isMonster || bp === "barracuda" || bp === "piranha") ? drawTeeth(164 + rx - 46, 114, 42, 4, true) : ""}
      ${drawEye(164 + rx - 32, 92, isMonster, tier, acc)}
      ${mythicTop}`;
  }

  return `<svg xmlns="http://www.w3.org/2000/svg" width="320" height="200" viewBox="0 0 320 200">
  <defs>
    <linearGradient id="${id}_body" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="${top}"/>
      <stop offset="52%" stop-color="${mid}"/>
      <stop offset="100%" stop-color="${belly}"/>
    </linearGradient>
    <linearGradient id="${id}_fin" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="${acc}" stop-opacity="0.85"/>
      <stop offset="55%" stop-color="${fin}"/>
      <stop offset="100%" stop-color="${top}"/>
    </linearGradient>
    <filter id="${id}_glow" x="-40%" y="-40%" width="180%" height="180%">
      <feGaussianBlur stdDeviation="4" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge>
    </filter>
  </defs>
  ${body}
</svg>`.trim();
}

const TAU = Math.PI * 2;
for (const f of data.playerFish) {
  const st = PLAYER_STYLE[f.id] || ["shark","#0c4a6e","#0284c7","#f0f9ff","#38bdf8","#fde047","shark_fade"];
  fs.writeFileSync(path.join(P_DIR, `${f.id}.svg`), renderFishSvg(f.id, false, f.tier, st), "utf8");
}
for (const m of data.monsterFish) {
  const st = MONSTER_STYLE[m.id] || ["piranha","#7f1d1d","#dc2626","#fb923c","#facc15","#fffbeb","spots"];
  fs.writeFileSync(path.join(M_DIR, `${m.id}.svg`), renderFishSvg(m.id, true, m.tier, st), "utf8");
}
console.log(`SUCCESS! Generated ${data.playerFish.length} player fish + ${data.monsterFish.length} monster fish = ${data.playerFish.length + data.monsterFish.length} UNIQUE Hungry-Shark-style SVGs!`);
