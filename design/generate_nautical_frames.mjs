/**
 * Generates ornate Nautical Bronze-Gold & Abyssal Slate-Teal SVG UI assets
 * matching the 3 user-uploaded reference mockups verbatim.
 * Output: d:\Fish\assets\ui\nautical\
 */
import fs from "node:fs";
import path from "node:path";

const OUT = "d:\\Fish\\assets\\ui\\nautical";
fs.mkdirSync(OUT, { recursive: true });
const write = (name, svg) => fs.writeFileSync(path.join(OUT, name), svg.trim() + "\n", "utf8");

// --- 1. ORNATE 9-SLICE FRAMES (used via StyleBoxTexture w/ patch margins) ---
// Main bronze-gold riveted panel frame (matches Home Chests + All Modals!)
write("panel_bronze.svg", `<svg xmlns="http://www.w3.org/2000/svg" width="128" height="128" viewBox="0 0 128 128">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#1b4355"/>
      <stop offset="50%" stop-color="#12303e"/>
      <stop offset="100%" stop-color="#0b1f29"/>
    </linearGradient>
    <linearGradient id="br" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#e5c17d"/>
      <stop offset="30%" stop-color="#b88d50"/>
      <stop offset="70%" stop-color="#8b6633"/>
      <stop offset="100%" stop-color="#5d421f"/>
    </linearGradient>
  </defs>
  <rect x="2" y="2" width="124" height="124" rx="14" fill="#23160a"/>
  <rect x="5" y="5" width="118" height="118" rx="12" fill="url(#br)"/>
  <rect x="11" y="11" width="106" height="106" rx="8" fill="#0d2430"/>
  <rect x="13" y="13" width="102" height="102" rx="7" fill="url(#bg)"/>
  <rect x="14" y="14" width="100" height="100" rx="6" fill="none" stroke="#39758d" stroke-width="1.5" opacity="0.65"/>
  <!-- Corner bronze rivets -->
  <circle cx="9" cy="9" r="3" fill="#2a1a0b"/><circle cx="9" cy="9" r="2" fill="#f0d399"/><circle cx="8.3" cy="8.3" r="0.8" fill="#fff"/>
  <circle cx="119" cy="9" r="3" fill="#2a1a0b"/><circle cx="119" cy="9" r="2" fill="#f0d399"/><circle cx="118.3" cy="8.3" r="0.8" fill="#fff"/>
  <circle cx="9" cy="119" r="3" fill="#2a1a0b"/><circle cx="9" cy="119" r="2" fill="#f0d399"/><circle cx="8.3" cy="118.3" r="0.8" fill="#fff"/>
  <circle cx="119" cy="119" r="3" fill="#2a1a0b"/><circle cx="119" cy="119" r="2" fill="#f0d399"/><circle cx="118.3" cy="118.3" r="0.8" fill="#fff"/>
</svg>`);

// Aquarium viewport transparent ornate frame (center is hollow so live fish & bg show!)
write("frame_aquarium.svg", `<svg xmlns="http://www.w3.org/2000/svg" width="160" height="160" viewBox="0 0 160 160">
  <defs>
    <linearGradient id="ab" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#e5c17d"/>
      <stop offset="40%" stop-color="#b48a4d"/>
      <stop offset="100%" stop-color="#694922"/>
    </linearGradient>
    <mask id="cut">
      <rect x="0" y="0" width="160" height="160" fill="#fff"/>
      <rect x="14" y="14" width="132" height="132" rx="10" fill="#000"/>
    </mask>
  </defs>
  <g mask="url(#cut)">
    <rect x="2" y="2" width="156" height="156" rx="14" fill="#22160a"/>
    <rect x="5" y="5" width="150" height="150" rx="12" fill="url(#ab)"/>
    <rect x="12" y="12" width="136" height="136" rx="10" fill="#17596e"/>
  </g>
  <rect x="14" y="14" width="132" height="132" rx="9" fill="none" stroke="#6ae8ff" stroke-width="2.5" opacity="0.72"/>
  <rect x="5" y="5" width="150" height="150" rx="12" fill="none" stroke="#f6dfa8" stroke-width="1.2" opacity="0.6"/>
  <!-- Corner brass L-brackets & rivets -->
  <path d="M2,28 L2,10 Q2,2 10,2 L28,2 L28,12 L12,12 L12,28 Z" fill="url(#ab)" stroke="#23160a" stroke-width="2"/>
  <path d="M158,28 L158,10 Q158,2 150,2 L132,2 L132,12 L148,12 L148,28 Z" fill="url(#ab)" stroke="#23160a" stroke-width="2"/>
  <path d="M2,132 L2,150 Q2,158 10,158 L28,158 L28,148 L12,148 L12,132 Z" fill="url(#ab)" stroke="#23160a" stroke-width="2"/>
  <path d="M158,132 L158,150 Q158,158 150,158 L132,158 L132,148 L148,148 L148,132 Z" fill="url(#ab)" stroke="#23160a" stroke-width="2"/>
  <circle cx="9" cy="9" r="2.8" fill="#ffe7ab" stroke="#2a190a" stroke-width="1"/>
  <circle cx="151" cy="9" r="2.8" fill="#ffe7ab" stroke="#2a190a" stroke-width="1"/>
  <circle cx="9" cy="151" r="2.8" fill="#ffe7ab" stroke="#2a190a" stroke-width="1"/>
  <circle cx="151" cy="151" r="2.8" fill="#ffe7ab" stroke="#2a190a" stroke-width="1"/>
</svg>`);

// Primary Gold Beveled CHIẾN button
write("btn_gold.svg", `<svg xmlns="http://www.w3.org/2000/svg" width="128" height="56" viewBox="0 0 128 56">
  <defs>
    <linearGradient id="g" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#ffe78a"/>
      <stop offset="28%" stop-color="#f2bf49"/>
      <stop offset="72%" stop-color="#cc8d24"/>
      <stop offset="100%" stop-color="#9e6415"/>
    </linearGradient>
  </defs>
  <rect x="2" y="2" width="124" height="52" rx="12" fill="#2b1806"/>
  <rect x="4" y="4" width="120" height="46" rx="10" fill="url(#g)" stroke="#ffefc0" stroke-width="1.5"/>
  <rect x="8" y="6" width="112" height="16" rx="6" fill="#fff" opacity="0.24"/>
  <rect x="7" y="7" width="114" height="40" rx="7" fill="none" stroke="#6f430b" stroke-width="1.5" opacity="0.55"/>
</svg>`);

// Glowing Cyan Ready button (MỞ)
write("btn_cyan.svg", `<svg xmlns="http://www.w3.org/2000/svg" width="128" height="56" viewBox="0 0 128 56">
  <defs>
    <linearGradient id="c" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#6cf0ff"/>
      <stop offset="30%" stop-color="#22b2c7"/>
      <stop offset="75%" stop-color="#147589"/>
      <stop offset="100%" stop-color="#0d505e"/>
    </linearGradient>
  </defs>
  <rect x="2" y="2" width="124" height="52" rx="12" fill="#06222a"/>
  <rect x="4" y="4" width="120" height="46" rx="10" fill="url(#c)" stroke="#a8f8ff" stroke-width="2"/>
  <rect x="8" y="6" width="112" height="15" rx="6" fill="#fff" opacity="0.26"/>
</svg>`);

// Emerald Claim button (NHẬN / MUA)
write("btn_green.svg", `<svg xmlns="http://www.w3.org/2000/svg" width="128" height="56" viewBox="0 0 128 56">
  <defs>
    <linearGradient id="gr" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#58dfb4"/>
      <stop offset="35%" stop-color="#299e7d"/>
      <stop offset="100%" stop-color="#175f4d"/>
    </linearGradient>
  </defs>
  <rect x="2" y="2" width="124" height="52" rx="11" fill="#08241d"/>
  <rect x="4" y="4" width="120" height="46" rx="9" fill="url(#gr)" stroke="#9bf4d6" stroke-width="1.5"/>
  <rect x="8" y="6" width="112" height="14" rx="5" fill="#fff" opacity="0.22"/>
</svg>`);

// --- 2. FOUR DISTINCT TIER CHESTS (Wood, Silver, Gold, Glowing Cyan!) ---
const makeChest = (file, body1, body2, band1, band2, lockCol, glow) => {
  const glowEl = glow ? `<ellipse cx="64" cy="68" rx="54" ry="44" fill="${glow}" opacity="0.32"/>` : "";
  const cracks = glow ? `<path d="M28,62 L44,54 L56,66 M74,56 L92,48 L98,64 M34,82 L50,74 L60,88 M78,80 L94,76" fill="none" stroke="#c8fbff" stroke-width="2.5" stroke-linecap="round" opacity="0.9"/>` : "";
  write(file, `<svg xmlns="http://www.w3.org/2000/svg" width="128" height="128" viewBox="0 0 128 128">
    <defs>
      <linearGradient id="b" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="${body1}"/><stop offset="100%" stop-color="${body2}"/></linearGradient>
      <linearGradient id="m" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="${band1}"/><stop offset="100%" stop-color="${band2}"/></linearGradient>
    </defs>
    ${glowEl}
    <ellipse cx="64" cy="108" rx="44" ry="8" fill="#000" opacity="0.38"/>
    <path d="M20,56 Q20,28 64,28 Q108,28 108,56 L108,98 Q108,104 100,104 L28,104 Q20,104 20,98 Z" fill="url(#b)" stroke="#1b1209" stroke-width="4" stroke-linejoin="round"/>
    <path d="M22,56 Q64,66 106,56" fill="none" stroke="#1b1209" stroke-width="4"/>
    <rect x="20" y="54" width="88" height="7" fill="url(#m)" stroke="#1b1209" stroke-width="2.5"/>
    <rect x="30" y="30" width="10" height="74" fill="url(#m)" stroke="#1b1209" stroke-width="2.5"/>
    <rect x="88" y="30" width="10" height="74" fill="url(#m)" stroke="#1b1209" stroke-width="2.5"/>
    <path d="M26,48 Q64,34 102,48" fill="none" stroke="#fff" stroke-width="3" opacity="0.28" stroke-linecap="round"/>
    ${cracks}
    <path d="M53,52 L75,52 L75,70 Q75,76 64,78 Q53,76 53,70 Z" fill="url(#m)" stroke="#1b1209" stroke-width="3"/>
    <circle cx="64" cy="61" r="4" fill="${lockCol}"/>
    <rect x="62" y="63" width="4" height="7" rx="1" fill="${lockCol}"/>
  </svg>`);
};
makeChest("chest_wood.svg", "#9e6b3c", "#5e3a1a", "#7c522a", "#472c12", "#1c1208", null);
makeChest("chest_silver.svg", "#b6c5d4", "#5c6d7d", "#8ea1b3", "#405161", "#1a2530", null);
makeChest("chest_gold.svg", "#ffd766", "#aa6b14", "#f5a623", "#7d4a08", "#3b2204", "#fbbf24");
makeChest("chest_cyan.svg", "#64e8f5", "#1c6f82", "#35c0d6", "#114d5c", "#072630", "#38f3ff");

// --- 3. 6 EQUIPMENT SLOT ICONS (matching Image 2 exactly!) ---
write("eq_helm.svg", `<svg xmlns="http://www.w3.org/2000/svg" width="96" height="96" viewBox="0 0 96 96">
  <defs><linearGradient id="cg" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#ffe88a"/><stop offset="100%" stop-color="#b4741a"/></linearGradient></defs>
  <path d="M16,68 L12,34 L30,48 L48,22 L66,48 L84,34 L80,68 Q48,76 16,68 Z" fill="url(#cg)" stroke="#241508" stroke-width="3.5" stroke-linejoin="round"/>
  <path d="M18,66 Q48,74 78,66 L76,74 Q48,82 20,74 Z" fill="#9a6416" stroke="#241508" stroke-width="3"/>
  <ellipse cx="48" cy="56" rx="7" ry="10" fill="#38bdf8" stroke="#1b1208" stroke-width="2.5"/>
  <circle cx="30" cy="60" r="4" fill="#fb7185"/><circle cx="66" cy="60" r="4" fill="#34d399"/>
  <ellipse cx="46" cy="53" rx="2.5" ry="3.5" fill="#fff" opacity="0.6"/>
</svg>`);

write("eq_weapon.svg", `<svg xmlns="http://www.w3.org/2000/svg" width="96" height="96" viewBox="0 0 96 96">
  <defs><linearGradient id="bl" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#e0f7ff"/><stop offset="100%" stop-color="#3b82a6"/></linearGradient></defs>
  <path d="M76,16 L80,20 L40,60 L36,56 Z" fill="url(#bl)" stroke="#122636" stroke-width="3.2" stroke-linejoin="round"/>
  <path d="M76,16 L84,12 L80,20 Z" fill="#fff"/>
  <path d="M24,46 Q38,52 50,66 L44,72 Q32,58 18,52 Z" fill="#ef4444" stroke="#2b0f0f" stroke-width="3"/>
  <line x1="36" y1="58" x2="18" y2="76" stroke="#7c4a1d" stroke-width="8" stroke-linecap="round"/>
  <circle cx="16" cy="78" r="6" fill="#fbbf24" stroke="#241508" stroke-width="2.5"/>
  <path d="M52,22 L60,34 M62,14 L68,26" stroke="#7dd3fc" stroke-width="2.5" stroke-linecap="round"/>
</svg>`);

write("eq_armor.svg", `<svg xmlns="http://www.w3.org/2000/svg" width="96" height="96" viewBox="0 0 96 96">
  <defs><linearGradient id="ar" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#a5d8e8"/><stop offset="55%" stop-color="#4e8ea6"/><stop offset="100%" stop-color="#224e63"/></linearGradient></defs>
  <path d="M26,20 L38,16 L48,26 L58,16 L70,20 L84,36 L74,46 L70,38 L70,74 Q48,84 26,74 L26,38 L22,46 L12,36 Z" fill="url(#ar)" stroke="#14232e" stroke-width="3.5" stroke-linejoin="round"/>
  <path d="M36,36 L48,46 L60,36 M32,54 Q48,64 64,54 M32,66 Q48,74 64,66" fill="none" stroke="#e5c17d" stroke-width="3.2" stroke-linecap="round"/>
  <circle cx="48" cy="36" r="5" fill="#fde047" stroke="#241508" stroke-width="2"/>
</svg>`);

write("eq_gem.svg", `<svg xmlns="http://www.w3.org/2000/svg" width="96" height="96" viewBox="0 0 96 96">
  <defs><linearGradient id="am" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#9cf3ff"/><stop offset="100%" stop-color="#0369a1"/></linearGradient></defs>
  <path d="M22,12 Q48,42 74,12" fill="none" stroke="#e5c17d" stroke-width="4" stroke-linecap="round"/>
  <path d="M48,28 L70,48 L48,82 L26,48 Z" fill="#c89c5a" stroke="#23160a" stroke-width="3.5" stroke-linejoin="round"/>
  <path d="M48,36 L63,49 L48,72 L33,49 Z" fill="url(#am)" stroke="#e0f7ff" stroke-width="1.5"/>
  <path d="M48,38 L56,49 L48,58 L40,49 Z" fill="#fff" opacity="0.5"/>
</svg>`);

write("eq_fin.svg", `<svg xmlns="http://www.w3.org/2000/svg" width="96" height="96" viewBox="0 0 96 96">
  <defs><linearGradient id="fn" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#7dd3fc"/><stop offset="100%" stop-color="#1e4e6e"/></linearGradient></defs>
  <path d="M24,22 L40,22 L44,64 L22,78 L14,70 Z" fill="url(#fn)" stroke="#122330" stroke-width="3" stroke-linejoin="round"/>
  <path d="M54,22 L70,22 L82,70 L74,78 L52,64 Z" fill="url(#fn)" stroke="#122330" stroke-width="3" stroke-linejoin="round"/>
  <rect x="22" y="20" width="20" height="8" rx="3" fill="#d9b26f" stroke="#241508" stroke-width="2"/>
  <rect x="52" y="20" width="20" height="8" rx="3" fill="#d9b26f" stroke="#241508" stroke-width="2"/>
  <path d="M24,52 L42,52 M54,52 L72,52" stroke="#e0f2fe" stroke-width="2.5" opacity="0.6"/>
</svg>`);

write("eq_seal.svg", `<svg xmlns="http://www.w3.org/2000/svg" width="96" height="96" viewBox="0 0 96 96">
  <circle cx="48" cy="48" r="32" fill="#183f52" stroke="#d4a962" stroke-width="5"/>
  <circle cx="48" cy="48" r="24" fill="none" stroke="#6ae8ff" stroke-width="2.5"/>
  <path d="M48,10 L48,20 M48,76 L48,86 M10,48 L20,48 M76,48 L86,48 M21,21 L28,28 M68,68 L75,75 M75,21 L68,28 M28,68 L21,75" stroke="#e5c17d" stroke-width="4" stroke-linecap="round"/>
  <path d="M48,30 L48,62 M38,40 L58,40 M32,54 Q48,70 64,54" fill="none" stroke="#a5f3fc" stroke-width="4" stroke-linecap="round"/>
  <circle cx="48" cy="30" r="4.5" fill="#fde047"/>
</svg>`);

// --- 4. 7 CRYSTAL STONES T1–T7 (matches Image 2 chain!) ---
const stonePalette = [
  ["#d1d5db", "#6b7280", "#374151"],
  ["#e2a872", "#9a5c2c", "#522f14"],
  ["#6ef0a4", "#18a35a", "#0b5230"],
  ["#7dd3fc", "#0284c7", "#0c4a6e"],
  ["#e9a8ff", "#9333ea", "#4c1d95"],
  ["#fde047", "#ea580c", "#7c2d12"],
  ["#ffffff", "#38bdf8", "#f472b6"],
];
stonePalette.forEach(([c1, c2, c3], idx) => {
  const glow = idx >= 4 ? `<circle cx="32" cy="32" r="28" fill="${c2}" opacity="0.28"/>` : "";
  const rainbow = idx === 6 ? `<linearGradient id="st" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#fde047"/><stop offset="35%" stop-color="#38bdf8"/><stop offset="70%" stop-color="#c084fc"/><stop offset="100%" stop-color="#fb7185"/></linearGradient>` : `<linearGradient id="st" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="${c1}"/><stop offset="55%" stop-color="${c2}"/><stop offset="100%" stop-color="${c3}"/></linearGradient>`;
  write(`stone_t${idx + 1}.svg`, `<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 64 64">
    <defs>${rainbow}</defs>
    ${glow}
    <polygon points="32,5 52,18 52,46 32,59 12,46 12,18" fill="url(#st)" stroke="#1b140d" stroke-width="3" stroke-linejoin="round"/>
    <polygon points="32,12 45,21 32,33 19,21" fill="#fff" opacity="0.42"/>
    <line x1="32" y1="5" x2="32" y2="59" stroke="#fff" stroke-width="1.2" opacity="0.35"/>
    <line x1="12" y1="18" x2="52" y2="46" stroke="#000" stroke-width="1" opacity="0.2"/>
  </svg>`);
});

// --- 5. 4 SET CREST BADGES (Set A..D matching Image 2!) ---
const setBadges = [
  { name: "set_a.svg", bg: "#0c4a6e", rim: "#7dd3fc", icon: `<path d="M18,52 Q32,20 50,36 T68,24" fill="none" stroke="#a5f3fc" stroke-width="6" stroke-linecap="round"/><path d="M22,60 L58,20" stroke="#fde047" stroke-width="5" stroke-linecap="round"/>` },
  { name: "set_b.svg", bg: "#6c1f25", rim: "#fda4af", icon: `<path d="M40,64 L40,26 M40,46 L24,30 M40,40 L56,28 M40,52 L28,48" fill="none" stroke="#ff7a7a" stroke-width="6" stroke-linecap="round"/><path d="M36,64 L46,18 L52,58 Z" fill="#fef3c7" stroke="#2a120e" stroke-width="2"/>` },
  { name: "set_c.svg", bg: "#14532d", rim: "#86efac", icon: `<path d="M40,14 L64,26 L60,52 L40,68 L20,52 L16,26 Z" fill="#22c55e" stroke="#052e16" stroke-width="3"/><path d="M40,26 Q32,40 40,56 M40,34 Q50,42 40,56" fill="none" stroke="#dcfce7" stroke-width="4" stroke-linecap="round"/>` },
  { name: "set_d.svg", bg: "#4c1d95", rim: "#fde047", icon: `<path d="M40,14 L40,66 M26,24 L26,38 Q40,46 54,38 L54,24" fill="none" stroke="#fde047" stroke-width="5" stroke-linecap="round"/><path d="M20,18 L28,12 L34,20 M46,20 L52,12 L60,18" fill="none" stroke="#c084fc" stroke-width="3"/>` },
];
setBadges.forEach(s => write(s.name, `<svg xmlns="http://www.w3.org/2000/svg" width="80" height="80" viewBox="0 0 80 80">
  <rect x="4" y="4" width="72" height="72" rx="14" fill="${s.bg}" stroke="${s.rim}" stroke-width="4"/>
  <rect x="10" y="10" width="60" height="60" rx="9" fill="none" stroke="#fff" stroke-width="1.5" opacity="0.25"/>
  ${s.icon}
</svg>`));

// --- 6. GLOWING FISH SILHOUETTE (for Equipment paper-doll center!) ---
write("fish_silhouette_glow.svg", `<svg xmlns="http://www.w3.org/2000/svg" width="180" height="140" viewBox="0 0 180 140">
  <defs><filter id="fg" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="5" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs>
  <g filter="url(#fg)" opacity="0.92">
    <circle cx="94" cy="70" r="56" fill="none" stroke="#45d6f5" stroke-width="1.5" opacity="0.35"/>
    <circle cx="94" cy="70" r="42" fill="none" stroke="#45d6f5" stroke-width="1.2" opacity="0.28"/>
    <path d="M36,70 Q12,38 14,32 L28,64 Q12,96 14,104 L38,76 Q66,112 114,98 Q148,88 162,70 Q148,50 116,40 Q88,20 72,38 Q54,44 36,70 Z" fill="#175266" stroke="#74f0ff" stroke-width="3" stroke-linejoin="round"/>
    <circle cx="132" cy="64" r="6" fill="#0d2a38" stroke="#74f0ff" stroke-width="2.5"/>
    <path d="M110,54 Q102,70 110,84 M96,52 Q88,70 96,86" fill="none" stroke="#74f0ff" stroke-width="2" opacity="0.65"/>
  </g>
</svg>`);

// --- 7. FORGE ANVIL & HAMMER + SHIELD MARKER + AVATAR MEDALLION ---
write("anvil_forge.svg", `<svg xmlns="http://www.w3.org/2000/svg" width="128" height="128" viewBox="0 0 128 128">
  <ellipse cx="64" cy="108" rx="46" ry="8" fill="#000" opacity="0.45"/>
  <path d="M14,64 L40,56 L96,56 L112,68 L90,74 L86,98 L100,104 L28,104 L42,98 L40,74 Z" fill="#5b6d7c" stroke="#16202a" stroke-width="4" stroke-linejoin="round"/>
  <path d="M40,56 L96,56 L96,64 L40,64 Z" fill="#9fb0bf"/>
  <line x1="60" y1="54" x2="96" y2="18" stroke="#9e642b" stroke-width="8" stroke-linecap="round"/>
  <rect x="40" y="20" width="34" height="22" rx="4" transform="rotate(-38 57 31)" fill="#94a3b8" stroke="#18222e" stroke-width="3.5"/>
  <circle cx="52" cy="54" r="4" fill="#fde047"/><circle cx="64" cy="48" r="2.5" fill="#fb923c"/>
</svg>`);

write("shield_safe.svg", `<svg xmlns="http://www.w3.org/2000/svg" width="36" height="40" viewBox="0 0 36 40">
  <path d="M18,2 L33,8 L30,26 L18,38 L6,26 L3,8 Z" fill="#d9a441" stroke="#2a190a" stroke-width="2.5"/>
  <path d="M18,7 L28,11 L26,24 L18,32 L10,24 L8,11 Z" fill="#fde68a" opacity="0.7"/>
</svg>`);

write("avatar_badge.svg", `<svg xmlns="http://www.w3.org/2000/svg" width="96" height="96" viewBox="0 0 96 96">
  <defs><radialGradient id="av" cx="50%" cy="40%" r="60%"><stop offset="0%" stop-color="#39a3c4"/><stop offset="100%" stop-color="#0b2838"/></radialGradient></defs>
  <circle cx="48" cy="48" r="44" fill="#23160a"/>
  <circle cx="48" cy="48" r="40" fill="#c79a55" stroke="#f6dfa8" stroke-width="1.5"/>
  <circle cx="48" cy="48" r="33" fill="url(#av)" stroke="#0d222e" stroke-width="3"/>
  <circle cx="48" cy="39" r="12" fill="#0d2c3b"/>
  <path d="M24,70 Q28,52 48,52 Q68,52 72,70 Q48,84 24,70 Z" fill="#0d2c3b"/>
</svg>`);

write("chest_crest.svg", `<svg xmlns="http://www.w3.org/2000/svg" width="96" height="60" viewBox="0 0 96 60">
  <path d="M4,42 Q18,10 34,26 L62,26 Q78,10 92,42 Q76,34 62,48 L34,48 Q20,34 4,42 Z" fill="#c49552" stroke="#241508" stroke-width="3"/>
  <rect x="30" y="10" width="36" height="34" rx="6" fill="#8b5a2b" stroke="#241508" stroke-width="3"/>
  <rect x="30" y="25" width="36" height="5" fill="#e5c17d"/>
  <circle cx="48" cy="27" r="4" fill="#fde047" stroke="#241508" stroke-width="1.5"/>
</svg>`);

console.log("GENERATED NAUTICAL UI ASSETS:", fs.readdirSync(OUT).length, "files in", OUT);
