/**
 * Generates exact unboxed cream-gold/steel navigation icons, rich 3D-shaded chests,
 * trapezoid top menu tray, and seashell-cornered bronze panel matching user references verbatim.
 * Output: d:\Fish\assets\ui\nautical\
 */
import fs from "node:fs";
import path from "node:path";

const OUT = "d:\\Fish\\assets\\ui\\nautical";
fs.mkdirSync(OUT, { recursive: true });
const w = (name, svg) => fs.writeFileSync(path.join(OUT, name), svg.trim() + "\n", "utf8");

// --- TOP BAR: 6 UNBOXED ICONS (exact match to Image 1) ---
w("nav_shop.svg", `<svg xmlns="http://www.w3.org/2000/svg" width="96" height="96" viewBox="0 0 96 96">
  <defs>
    <linearGradient id="cr" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#f5e3be"/><stop offset="100%" stop-color="#b58d58"/></linearGradient>
  </defs>
  <path d="M26,42 Q32,16 48,16 Q64,16 70,42" fill="none" stroke="#1e150c" stroke-width="11" stroke-linecap="round"/>
  <path d="M26,42 Q32,16 48,16 Q64,16 70,42" fill="none" stroke="url(#cr)" stroke-width="6" stroke-linecap="round"/>
  <path d="M12,42 L84,42 L74,78 Q72,82 66,82 L30,82 Q24,82 22,78 Z" fill="url(#cr)" stroke="#1e150c" stroke-width="4.5" stroke-linejoin="round"/>
  <rect x="8" y="37" width="80" height="10" rx="5" fill="#f7e8c9" stroke="#1e150c" stroke-width="4"/>
  <line x1="34" y1="52" x2="36" y2="74" stroke="#3a2815" stroke-width="4.5" stroke-linecap="round"/>
  <line x1="48" y1="52" x2="48" y2="74" stroke="#3a2815" stroke-width="4.5" stroke-linecap="round"/>
  <line x1="62" y1="52" x2="60" y2="74" stroke="#3a2815" stroke-width="4.5" stroke-linecap="round"/>
</svg>`);

w("nav_forge.svg", `<svg xmlns="http://www.w3.org/2000/svg" width="96" height="96" viewBox="0 0 96 96">
  <defs>
    <linearGradient id="st" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#c9d4de"/><stop offset="100%" stop-color="#5d6c7a"/></linearGradient>
  </defs>
  <line x1="48" y1="42" x2="78" y2="14" stroke="#1b140d" stroke-width="11" stroke-linecap="round"/>
  <line x1="48" y1="42" x2="78" y2="14" stroke="#a66f38" stroke-width="6" stroke-linecap="round"/>
  <g transform="rotate(-38 56 26)">
    <rect x="40" y="14" width="28" height="18" rx="4" fill="url(#st)" stroke="#182029" stroke-width="4"/>
  </g>
  <path d="M10,50 L28,44 L78,44 L86,54 L66,60 L64,74 L76,82 L20,82 L32,74 L30,60 Z" fill="url(#st)" stroke="#182029" stroke-width="4.5" stroke-linejoin="round"/>
  <path d="M30,49 L76,49" stroke="#eef5fa" stroke-width="3" opacity="0.7" stroke-linecap="round"/>
</svg>`);

w("nav_equipment.svg", `<svg xmlns="http://www.w3.org/2000/svg" width="96" height="96" viewBox="0 0 96 96">
  <defs>
    <linearGradient id="ar" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#dde7f0"/><stop offset="55%" stop-color="#8ca0b3"/><stop offset="100%" stop-color="#4e5f70"/></linearGradient>
  </defs>
  <path d="M26,20 Q36,12 48,22 Q60,12 70,20 L86,32 L78,48 L68,40 L68,78 Q48,86 28,78 L28,40 L18,48 L10,32 Z" fill="url(#ar)" stroke="#1a222b" stroke-width="4.5" stroke-linejoin="round"/>
  <path d="M48,24 L48,80" stroke="#2c3a47" stroke-width="3.5" opacity="0.7"/>
  <path d="M30,52 Q48,60 66,52 M30,64 Q48,72 66,64" fill="none" stroke="#2c3a47" stroke-width="3.2"/>
  <path d="M26,24 Q34,20 42,26 M70,24 Q62,20 54,26" fill="none" stroke="#fff" stroke-width="3" opacity="0.55" stroke-linecap="round"/>
</svg>`);

w("nav_quests.svg", `<svg xmlns="http://www.w3.org/2000/svg" width="96" height="96" viewBox="0 0 96 96">
  <defs>
    <linearGradient id="sc" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#faecc9"/><stop offset="100%" stop-color="#c49f66"/></linearGradient>
  </defs>
  <rect x="24" y="14" width="52" height="66" rx="8" fill="url(#sc)" stroke="#23170b" stroke-width="4.5"/>
  <rect x="18" y="12" width="60" height="12" rx="6" fill="#d9b477" stroke="#23170b" stroke-width="4"/>
  <rect x="18" y="72" width="60" height="12" rx="6" fill="#c4985a" stroke="#23170b" stroke-width="4"/>
  <line x1="36" y1="36" x2="64" y2="36" stroke="#5b3d1e" stroke-width="4" stroke-linecap="round"/>
  <line x1="36" y1="48" x2="60" y2="48" stroke="#5b3d1e" stroke-width="4" stroke-linecap="round"/>
  <line x1="36" y1="60" x2="50" y2="60" stroke="#5b3d1e" stroke-width="4" stroke-linecap="round"/>
  <circle cx="62" cy="60" r="10" fill="#c43b31" stroke="#2b0d0a" stroke-width="3"/>
  <circle cx="60" cy="58" r="3" fill="#ff9e96" opacity="0.7"/>
</svg>`);

w("nav_mail.svg", `<svg xmlns="http://www.w3.org/2000/svg" width="96" height="96" viewBox="0 0 96 96">
  <defs>
    <linearGradient id="ml" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#f7ebd0"/><stop offset="100%" stop-color="#c9a874"/></linearGradient>
  </defs>
  <rect x="12" y="22" width="72" height="52" rx="8" fill="url(#ml)" stroke="#22170c" stroke-width="4.5"/>
  <path d="M14,25 L48,54 L82,25" fill="none" stroke="#22170c" stroke-width="4.5" stroke-linejoin="round"/>
  <path d="M14,70 L36,48 M82,70 L60,48" stroke="#7d5d33" stroke-width="3" opacity="0.7"/>
  <circle cx="48" cy="54" r="5" fill="#d9b272" stroke="#22170c" stroke-width="2"/>
</svg>`);

w("nav_settings.svg", `<svg xmlns="http://www.w3.org/2000/svg" width="96" height="96" viewBox="0 0 96 96">
  <defs>
    <linearGradient id="gr" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#d2dce6"/><stop offset="100%" stop-color="#607180"/></linearGradient>
  </defs>
  <path d="M40,10 L56,10 L58,21 L67,25 L77,19 L86,28 L80,38 L84,47 L92,50 L92,62 L84,65 L80,74 L86,84 L77,90 L67,84 L58,88 L56,94 L40,94 L38,88 L29,84 L19,90 L10,84 L16,74 L12,65 L4,62 L4,50 L12,47 L16,38 L10,28 L19,19 L29,25 L38,21 Z" transform="translate(0,-3) scale(0.96 0.94)" fill="url(#gr)" stroke="#17212b" stroke-width="4.5" stroke-linejoin="round"/>
  <circle cx="46" cy="48" r="14" fill="#122a38" stroke="#17212b" stroke-width="4.5"/>
</svg>`);

// --- CURRENCY: BEVELED GOLD COIN (NO STAR) & FACETED DIAMOND ---
w("cur_gold_coin.svg", `<svg xmlns="http://www.w3.org/2000/svg" width="96" height="96" viewBox="0 0 96 96">
  <defs>
    <linearGradient id="gc" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#fff099"/><stop offset="45%" stop-color="#f2b62c"/><stop offset="100%" stop-color="#a8670c"/></linearGradient>
  </defs>
  <circle cx="48" cy="48" r="40" fill="#2a1905"/>
  <circle cx="48" cy="48" r="36" fill="url(#gc)" stroke="#ffea99" stroke-width="2"/>
  <circle cx="48" cy="48" r="26" fill="none" stroke="#8a5008" stroke-width="4"/>
  <circle cx="48" cy="48" r="23" fill="none" stroke="#ffe88c" stroke-width="2"/>
  <path d="M26,48 Q40,26 62,28" fill="none" stroke="#fff" stroke-width="4" opacity="0.45" stroke-linecap="round"/>
  <ellipse cx="48" cy="48" rx="9" ry="16" fill="#d99116" opacity="0.55"/>
</svg>`);

w("cur_diamond_gem.svg", `<svg xmlns="http://www.w3.org/2000/svg" width="96" height="96" viewBox="0 0 96 96">
  <defs>
    <linearGradient id="dm" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#d4f9ff"/><stop offset="50%" stop-color="#22c1f0"/><stop offset="100%" stop-color="#07679c"/></linearGradient>
  </defs>
  <polygon points="24,18 72,18 88,38 48,84 8,38" fill="url(#dm)" stroke="#082336" stroke-width="4.5" stroke-linejoin="round"/>
  <polygon points="24,18 48,38 30,38" fill="#ffffff" opacity="0.55"/>
  <polygon points="48,18 66,38 48,38" fill="#a8f1ff" opacity="0.45"/>
  <polygon points="8,38 30,38 48,84" fill="#0d89bf" opacity="0.45"/>
  <polygon points="88,38 66,38 48,84" fill="#065382" opacity="0.55"/>
  <line x1="8" y1="38" x2="88" y2="38" stroke="#c8f6ff" stroke-width="2" opacity="0.8"/>
</svg>`);

// --- BOTTOM BAR: 7 UNBOXED CREAM-GOLD/STEEL ICONS (exact match to Image 1) ---
w("nav_rank.svg", `<svg xmlns="http://www.w3.org/2000/svg" width="96" height="96" viewBox="0 0 96 96">
  <defs><linearGradient id="tr" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#f7e6bd"/><stop offset="100%" stop-color="#b5894b"/></linearGradient></defs>
  <path d="M22,22 Q8,22 12,40 Q14,50 28,48 M74,22 Q88,22 84,40 Q82,50 68,48" fill="none" stroke="#1e150c" stroke-width="9" stroke-linecap="round"/>
  <path d="M22,22 Q8,22 12,40 Q14,50 28,48 M74,22 Q88,22 84,40 Q82,50 68,48" fill="none" stroke="url(#tr)" stroke-width="4.5" stroke-linecap="round"/>
  <path d="M24,16 L72,16 L66,48 Q62,62 48,62 Q34,62 30,48 Z" fill="url(#tr)" stroke="#1e150c" stroke-width="4.5" stroke-linejoin="round"/>
  <rect x="42" y="60" width="12" height="14" fill="url(#tr)" stroke="#1e150c" stroke-width="4"/>
  <rect x="28" y="72" width="40" height="10" rx="4" fill="#d9b272" stroke="#1e150c" stroke-width="4"/>
  <path d="M36,24 L38,44" stroke="#fff" stroke-width="3" opacity="0.5" stroke-linecap="round"/>
</svg>`);

w("nav_chat.svg", `<svg xmlns="http://www.w3.org/2000/svg" width="96" height="96" viewBox="0 0 96 96">
  <defs><linearGradient id="ch" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#f7e8c9"/><stop offset="100%" stop-color="#b58d58"/></linearGradient></defs>
  <path d="M16,24 Q16,14 30,14 L66,14 Q82,14 82,30 L82,54 Q82,68 66,68 L40,68 L20,82 L24,66 Q16,62 16,52 Z" fill="url(#ch)" stroke="#1e150c" stroke-width="4.5" stroke-linejoin="round"/>
  <circle cx="34" cy="41" r="5" fill="#1e150c"/><circle cx="49" cy="41" r="5" fill="#1e150c"/><circle cx="64" cy="41" r="5" fill="#1e150c"/>
</svg>`);

w("nav_guild.svg", `<svg xmlns="http://www.w3.org/2000/svg" width="96" height="96" viewBox="0 0 96 96">
  <defs><linearGradient id="sh" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#f5e3be"/><stop offset="100%" stop-color="#9e7844"/></linearGradient></defs>
  <path d="M48,12 L80,24 L76,56 Q68,76 48,86 Q28,76 20,56 L16,24 Z" fill="url(#sh)" stroke="#1e150c" stroke-width="4.5" stroke-linejoin="round"/>
  <path d="M48,22 L70,30 L67,54 Q61,68 48,75 Z" fill="#fff" opacity="0.22"/>
  <line x1="48" y1="16" x2="48" y2="82" stroke="#5b4120" stroke-width="2.5" opacity="0.5"/>
</svg>`);

w("nav_titles.svg", `<svg xmlns="http://www.w3.org/2000/svg" width="96" height="96" viewBox="0 0 96 96">
  <defs><linearGradient id="pn" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#f5e4c3"/><stop offset="100%" stop-color="#b58d58"/></linearGradient></defs>
  <rect x="14" y="14" width="68" height="10" rx="5" fill="#d9b272" stroke="#1e150c" stroke-width="4"/>
  <path d="M24,24 L72,24 L72,82 L48,66 L24,82 Z" fill="url(#pn)" stroke="#1e150c" stroke-width="4.5" stroke-linejoin="round"/>
  <polygon points="48,32 52,43 64,43 54,50 58,61 48,54 38,61 42,50 32,43 44,43" fill="#2b1e10"/>
</svg>`);

w("nav_collection.svg", `<svg xmlns="http://www.w3.org/2000/svg" width="96" height="96" viewBox="0 0 96 96">
  <defs><linearGradient id="bk" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#f5e4c3"/><stop offset="100%" stop-color="#b58d58"/></linearGradient></defs>
  <path d="M12,24 Q30,18 48,26 Q66,18 84,24 L84,74 Q66,68 48,78 Q30,68 12,74 Z" fill="url(#bk)" stroke="#1e150c" stroke-width="4.5" stroke-linejoin="round"/>
  <line x1="48" y1="26" x2="48" y2="76" stroke="#1e150c" stroke-width="4"/>
  <path d="M36,42 Q32,34 26,38 Q22,42 30,52 L36,56 L42,52 Q50,42 46,38 Q40,34 36,42 Z" transform="scale(0.85) translate(6,4)" fill="#2b1e10"/>
</svg>`);

w("nav_events.svg", `<svg xmlns="http://www.w3.org/2000/svg" width="96" height="96" viewBox="0 0 96 96">
  <defs><linearGradient id="gf" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#f5e4c3"/><stop offset="100%" stop-color="#b58d58"/></linearGradient></defs>
  <path d="M48,26 Q32,6 24,18 Q22,26 48,26 M48,26 Q64,6 72,18 Q74,26 48,26" fill="none" stroke="#1e150c" stroke-width="8" stroke-linejoin="round"/>
  <path d="M48,26 Q32,6 24,18 Q22,26 48,26 M48,26 Q64,6 72,18 Q74,26 48,26" fill="none" stroke="#f5e4c3" stroke-width="4"/>
  <rect x="16" y="40" width="64" height="40" rx="6" fill="url(#gf)" stroke="#1e150c" stroke-width="4.5"/>
  <rect x="12" y="26" width="72" height="16" rx="5" fill="#f7e8c9" stroke="#1e150c" stroke-width="4.5"/>
  <rect x="42" y="26" width="12" height="54" fill="#3b2814"/>
</svg>`);

w("nav_fish.svg", `<svg xmlns="http://www.w3.org/2000/svg" width="96" height="96" viewBox="0 0 96 96">
  <defs><linearGradient id="fs" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#f7e8c9"/><stop offset="100%" stop-color="#b58d58"/></linearGradient></defs>
  <path d="M26,48 L8,30 L16,48 L8,66 Z" fill="url(#fs)" stroke="#1e150c" stroke-width="4.5" stroke-linejoin="round"/>
  <path d="M24,48 Q42,22 72,32 Q84,38 88,48 Q84,58 72,64 Q42,74 24,48 Z" fill="url(#fs)" stroke="#1e150c" stroke-width="4.5" stroke-linejoin="round"/>
  <path d="M42,30 Q52,14 62,30 Z" fill="url(#fs)" stroke="#1e150c" stroke-width="4" stroke-linejoin="round"/>
  <circle cx="70" cy="44" r="4" fill="#1e150c"/>
</svg>`);

// --- TRAPEZOID TOP MENU TRAY (matches Image 1 top center!) ---
w("tray_top_menu.svg", `<svg xmlns="http://www.w3.org/2000/svg" width="600" height="72" viewBox="0 0 600 72">
  <defs>
    <linearGradient id="tb" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#193445"/><stop offset="100%" stop-color="#0f2330"/></linearGradient>
    <linearGradient id="trb" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#e5c17d"/><stop offset="100%" stop-color="#8a612c"/></linearGradient>
  </defs>
  <polygon points="0,0 600,0 562,68 38,68" fill="url(#trb)" stroke="#1d140a" stroke-width="3"/>
  <polygon points="8,0 592,0 556,62 44,62" fill="url(#tb)"/>
  <line x1="48" y1="60" x2="552" y2="60" stroke="#457f96" stroke-width="1.5" opacity="0.6"/>
</svg>`);

// --- RICH 3D-SHADED CHESTS V2 (grain planks, rivets, ornate gold, glowing crystal fissures!) ---
const makeRichChest = (file, kind) => {
  const pal = {
    wood:   { b1: "#b27842", b2: "#5c3615", m1: "#7f5834", m2: "#3f2915", rim: "#d9b07d", lk: "#1b1108", glow: "" },
    silver: { b1: "#c7d4e0", b2: "#526373", m1: "#95a8b8", m2: "#384654", rim: "#edf4fa", lk: "#1a242e", glow: "" },
    gold:   { b1: "#ffe070", b2: "#9e5c0a", m1: "#f2a922", m2: "#6e3e05", rim: "#fff3b8", lk: "#2e1802", glow: "#fbbf24" },
    cyan:   { b1: "#7cf5ff", b2: "#166275", m1: "#3bc4db", m2: "#0d3f4d", rim: "#c8fcff", lk: "#042029", glow: "#38f3ff" },
  }[kind];
  const aura = pal.glow ? `<ellipse cx="64" cy="68" rx="58" ry="48" fill="${pal.glow}" opacity="0.34"/><ellipse cx="64" cy="68" rx="46" ry="38" fill="${pal.glow}" opacity="0.22"/>` : "";
  const extra = kind === "cyan"
    ? `<path d="M24,62 L40,52 L50,64 L62,58 M76,56 L92,46 L104,64 M30,82 L46,72 L58,86 M78,78 L96,70 L102,88" fill="none" stroke="#e0feff" stroke-width="3" stroke-linecap="round" opacity="0.95"/>`
    : kind === "gold"
    ? `<path d="M24,42 Q38,34 48,46 M104,42 Q90,34 80,46 M26,80 Q36,70 46,84 M102,80 Q92,70 82,84" fill="none" stroke="#fff3b8" stroke-width="2.5" stroke-linecap="round" opacity="0.8"/>`
    : `<line x1="22" y1="74" x2="106" y2="74" stroke="#1c1209" stroke-width="1.8" opacity="0.45"/><line x1="22" y1="88" x2="106" y2="88" stroke="#1c1209" stroke-width="1.8" opacity="0.45"/>`;
  w(file, `<svg xmlns="http://www.w3.org/2000/svg" width="128" height="128" viewBox="0 0 128 128">
    <defs>
      <linearGradient id="cb" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="${pal.b1}"/><stop offset="55%" stop-color="${pal.b2}"/><stop offset="100%" stop-color="${pal.b2}"/></linearGradient>
      <linearGradient id="cm" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="${pal.rim}"/><stop offset="40%" stop-color="${pal.m1}"/><stop offset="100%" stop-color="${pal.m2}"/></linearGradient>
    </defs>
    ${aura}
    <ellipse cx="64" cy="109" rx="46" ry="9" fill="#000" opacity="0.42"/>
    <path d="M18,56 Q18,22 64,22 Q110,22 110,56 L108,98 Q108,106 98,106 L30,106 Q20,106 20,98 Z" fill="url(#cb)" stroke="#1a1108" stroke-width="4.5" stroke-linejoin="round"/>
    <path d="M26,44 Q64,26 102,44" fill="none" stroke="#fff" stroke-width="5" opacity="0.28" stroke-linecap="round"/>
    ${extra}
    <path d="M18,56 Q64,66 110,56 L110,64 Q64,74 18,64 Z" fill="url(#cm)" stroke="#1a1108" stroke-width="3"/>
    <rect x="28" y="25" width="12" height="80" rx="2" fill="url(#cm)" stroke="#1a1108" stroke-width="3"/>
    <rect x="88" y="25" width="12" height="80" rx="2" fill="url(#cm)" stroke="#1a1108" stroke-width="3"/>
    <circle cx="34" cy="36" r="2.2" fill="${pal.lk}"/><circle cx="94" cy="36" r="2.2" fill="${pal.lk}"/>
    <circle cx="34" cy="94" r="2.2" fill="${pal.lk}"/><circle cx="94" cy="94" r="2.2" fill="${pal.lk}"/>
    <path d="M52,50 L76,50 L76,72 Q76,80 64,82 Q52,80 52,72 Z" fill="url(#cm)" stroke="#1a1108" stroke-width="3.5"/>
    <circle cx="64" cy="61" r="4.5" fill="${pal.lk}"/>
    <rect x="61.5" y="64" width="5" height="8" rx="1.5" fill="${pal.lk}"/>
  </svg>`);
};
makeRichChest("chest_wood_v2.svg", "wood");
makeRichChest("chest_silver_v2.svg", "silver");
makeRichChest("chest_gold_v2.svg", "gold");
makeRichChest("chest_cyan_v2.svg", "cyan");

console.log("EXACT_ICONS_DONE:", fs.readdirSync(OUT).length);
