/**
 * V2 HIGH-CRAFT 3D-SHADED METALLIC & GLASS SVG UI ASSET GENERATOR
 * 256x256 resolution, multi-stop antique gold rims, 3D rivets, ambient occlusion,
 * specular glass caustics, soft drop shadows, distinct material textures per icon!
 * Outputs:
 *   d:/Fish/assets/ui/icons/*.svg  (23 icons)
 *   d:/Fish/assets/ui/frames/*.svg (4 reusable 9-slice frames)
 */
import fs from "node:fs";
import path from "node:path";

const ICON_DIR = "d:\\Fish\\assets\\ui\\icons";
const FRAME_DIR = "d:\\Fish\\assets\\ui\\frames";
fs.mkdirSync(ICON_DIR, { recursive: true });
fs.mkdirSync(FRAME_DIR, { recursive: true });

// Unique ID prefix helper so inline SVGs inside the same HTML page NEVER collide gradient IDs!
const makeBadge = (id, inner, glowHex = "#22d3ee", bgTop = "#145374", bgMid = "#08293d", bgBot = "#03111c") => `
<svg xmlns="http://www.w3.org/2000/svg" width="256" height="256" viewBox="0 0 256 256">
  <defs>
    <linearGradient id="${id}_goldRim" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#fff8c9"/>
      <stop offset="18%" stop-color="#f5cf5e"/>
      <stop offset="46%" stop-color="#b57d1e"/>
      <stop offset="68%" stop-color="#6b430b"/>
      <stop offset="86%" stop-color="#dfa93a"/>
      <stop offset="100%" stop-color="#fff1a6"/>
    </linearGradient>
    <linearGradient id="${id}_goldIn" x1="1" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#5c3807"/>
      <stop offset="50%" stop-color="#c9952a"/>
      <stop offset="100%" stop-color="#3c2303"/>
    </linearGradient>
    <linearGradient id="${id}_glass" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="${bgTop}"/>
      <stop offset="52%" stop-color="${bgMid}"/>
      <stop offset="100%" stop-color="${bgBot}"/>
    </linearGradient>
    <radialGradient id="${id}_aura" cx="50%" cy="38%" r="58%">
      <stop offset="0%" stop-color="${glowHex}" stop-opacity="0.52"/>
      <stop offset="55%" stop-color="${glowHex}" stop-opacity="0.14"/>
      <stop offset="100%" stop-color="${glowHex}" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="${id}_vignette" cx="50%" cy="50%" r="65%">
      <stop offset="62%" stop-color="#000000" stop-opacity="0"/>
      <stop offset="100%" stop-color="#000000" stop-opacity="0.58"/>
    </radialGradient>
    <radialGradient id="${id}_rivet" cx="35%" cy="30%" r="65%">
      <stop offset="0%" stop-color="#fffbe0"/>
      <stop offset="45%" stop-color="#f1c047"/>
      <stop offset="100%" stop-color="#6f4609"/>
    </radialGradient>
    <linearGradient id="${id}_sheen" x1="0" y1="0" x2="0.4" y2="1">
      <stop offset="0%" stop-color="#ffffff" stop-opacity="0.34"/>
      <stop offset="100%" stop-color="#ffffff" stop-opacity="0"/>
    </linearGradient>
    <filter id="${id}_drop" x="-20%" y="-20%" width="140%" height="150%">
      <feDropShadow dx="0" dy="8" stdDeviation="6" flood-color="#010810" flood-opacity="0.72"/>
    </filter>
    <filter id="${id}_glow" x="-30%" y="-30%" width="160%" height="160%">
      <feGaussianBlur stdDeviation="5" result="b"/>
      <feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge>
    </filter>
    <clipPath id="${id}_clip">
      <polygon points="44,24 212,24 232,44 232,212 212,232 44,232 24,212 24,44"/>
    </clipPath>
  </defs>
  <!-- Outer chamfered metallic frame shadow & bezel -->
  <polygon points="36,12 220,12 244,36 244,220 220,244 36,244 12,220 12,36" fill="#01060b" opacity="0.55" transform="translate(0,5)"/>
  <polygon points="36,10 220,10 246,36 246,220 220,246 36,246 10,220 10,36" fill="url(#${id}_goldRim)"/>
  <polygon points="41,19 215,19 237,41 237,215 215,237 41,237 19,215 19,41" fill="url(#${id}_goldIn)"/>
  <!-- Inner deep ocean glass plate -->
  <polygon points="44,24 212,24 232,44 232,212 212,232 44,232 24,212 24,44" fill="url(#${id}_glass)"/>
  <g clip-path="url(#${id}_clip)">
    <!-- Subtle caustic water light arcs -->
    <ellipse cx="90" cy="40" rx="115" ry="44" fill="${glowHex}" opacity="0.16" transform="rotate(-12 90 40)"/>
    <path d="M18,165 Q90,130 140,175 T248,145 L248,250 L18,250 Z" fill="#00121e" opacity="0.38"/>
    <path d="M16,66 Q80,46 146,72 T246,56" fill="none" stroke="#9be7ff" stroke-opacity="0.14" stroke-width="5"/>
    <!-- Central subject light aura -->
    <polygon points="24,24 232,24 232,232 24,232" fill="url(#${id}_aura)"/>
    <!-- Crisp main artwork -->
    <g filter="url(#${id}_drop)">
      ${inner}
    </g>
    <!-- Top glass reflection sweep -->
    <path d="M24,24 L232,24 L232,76 Q128,118 24,84 Z" fill="url(#${id}_sheen)"/>
    <!-- Inner vignette occlusion -->
    <rect x="20" y="20" width="216" height="216" fill="url(#${id}_vignette)"/>
  </g>
  <!-- Inner glowing cyan edge trim -->
  <polygon points="44,24 212,24 232,44 232,212 212,232 44,232 24,212 24,44" fill="none" stroke="${glowHex}" stroke-opacity="0.48" stroke-width="2.5"/>
  <!-- Corner filigree & 3D rivets -->
  <polygon points="10,36 36,10 52,10 10,52" fill="#fff3b0" opacity="0.28"/>
  <circle cx="38" cy="38" r="8" fill="#1e1102" opacity="0.65" transform="translate(0,2)"/>
  <circle cx="218" cy="38" r="8" fill="#1e1102" opacity="0.65" transform="translate(0,2)"/>
  <circle cx="38" cy="218" r="8" fill="#1e1102" opacity="0.65" transform="translate(0,2)"/>
  <circle cx="218" cy="218" r="8" fill="#1e1102" opacity="0.65" transform="translate(0,2)"/>
  <circle cx="38" cy="38" r="7.5" fill="url(#${id}_rivet)"/>
  <circle cx="218" cy="38" r="7.5" fill="url(#${id}_rivet)"/>
  <circle cx="38" cy="218" r="7.5" fill="url(#${id}_rivet)"/>
  <circle cx="218" cy="218" r="7.5" fill="url(#${id}_rivet)"/>
  <circle cx="35.5" cy="35.5" r="2.2" fill="#ffffff" opacity="0.9"/>
  <circle cx="215.5" cy="35.5" r="2.2" fill="#ffffff" opacity="0.9"/>
  <circle cx="35.5" cy="215.5" r="2.2" fill="#ffffff" opacity="0.9"/>
  <circle cx="215.5" cy="215.5" r="2.2" fill="#ffffff" opacity="0.9"/>
</svg>`.trim();

const ICONS = {
  // === 1. SHOP (Treasure Chest-Satchel spilling Gold Coins & Emerald) ===
  icon_shop: makeBadge("ic_shop", `
    <defs>
      <linearGradient id="sh_wood" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#c97d2e"/><stop offset="55%" stop-color="#854512"/><stop offset="100%" stop-color="#451f05"/></linearGradient>
      <linearGradient id="sh_gold" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#fff6bd"/><stop offset="50%" stop-color="#f5b82e"/><stop offset="100%" stop-color="#8f5807"/></linearGradient>
      <radialGradient id="sh_gem" cx="35%" cy="30%" r="70%"><stop offset="0%" stop-color="#a7f3d0"/><stop offset="45%" stop-color="#10b981"/><stop offset="100%" stop-color="#064e3b"/></radialGradient>
    </defs>
    <!-- Back basket handle -->
    <path d="M84,96 V70 C84,42 172,42 172,70 V96" fill="none" stroke="url(#sh_gold)" stroke-width="11" stroke-linecap="round"/>
    <!-- Overflowing coins & emerald jewel -->
    <ellipse cx="102" cy="96" rx="22" ry="12" fill="url(#sh_gold)" stroke="#78350f" stroke-width="2"/>
    <ellipse cx="152" cy="95" rx="24" ry="13" fill="url(#sh_gold)" stroke="#78350f" stroke-width="2"/>
    <polygon points="128,58 148,80 128,108 108,80" fill="url(#sh_gem)" stroke="#ecfdf5" stroke-width="2.5"/>
    <polygon points="128,58 148,80 128,82" fill="#d1fae5" opacity="0.55"/>
    <!-- Main sculpted chest-cart body -->
    <path d="M52,96 H204 L188,188 H68 Z" fill="url(#sh_wood)" stroke="url(#sh_gold)" stroke-width="6" stroke-linejoin="round"/>
    <path d="M56,120 H200" stroke="url(#sh_gold)" stroke-width="9"/>
    <path d="M74,98 L82,186 M182,98 L174,186" stroke="url(#sh_gold)" stroke-width="7"/>
    <!-- Front embossed coin medallion -->
    <circle cx="128" cy="148" r="24" fill="#6b3b06"/>
    <circle cx="128" cy="146" r="22" fill="url(#sh_gold)" stroke="#fff7c2" stroke-width="2.5"/>
    <text x="128" y="155" text-anchor="middle" font-size="27" font-weight="900" fill="#5c2d06" font-family="Georgia,serif">$</text>
    <ellipse cx="120" cy="138" rx="8" ry="4" fill="#ffffff" opacity="0.55" transform="rotate(-25 120 138)"/>
  `, "#fbbf24", "#3d2e14", "#1b2430", "#05111c"),

  // === 2. FORGE (Steel Anvil + Molten Glowing Hammer + Sparks) ===
  icon_forge: makeBadge("ic_forge", `
    <defs>
      <linearGradient id="fg_steel" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#e2e8f0"/><stop offset="35%" stop-color="#64748b"/><stop offset="75%" stop-color="#334155"/><stop offset="100%" stop-color="#0f172a"/></linearGradient>
      <linearGradient id="fg_hot" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#fef08a"/><stop offset="40%" stop-color="#f97316"/><stop offset="100%" stop-color="#991b1b"/></linearGradient>
      <linearGradient id="fg_wood" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#b45309"/><stop offset="100%" stop-color="#451a03"/></linearGradient>
    </defs>
    <!-- Fire glow behind strike -->
    <circle cx="144" cy="112" r="56" fill="#f97316" opacity="0.32" filter="url(#ic_forge_glow)"/>
    <!-- Heavy forged steel anvil -->
    <path d="M40,140 H206 C214,140 218,148 206,158 L178,168 L166,184 L184,204 H72 L90,184 L78,168 L48,158 Z" fill="url(#fg_steel)" stroke="#cbd5e1" stroke-width="2.5" stroke-linejoin="round"/>
    <path d="M50,142 H202 L192,150 H58 Z" fill="#f8fafc" opacity="0.55"/>
    <ellipse cx="132" cy="138" rx="38" ry="8" fill="#fb923c" opacity="0.72"/>
    <!-- Striking hammer -->
    <g transform="rotate(-34 126 98)">
      <rect x="44" y="92" width="102" height="16" rx="7" fill="url(#fg_wood)" stroke="#fef08a" stroke-width="1.5"/>
      <rect x="122" y="64" width="60" height="72" rx="9" fill="url(#fg_steel)" stroke="#fef08a" stroke-width="3"/>
      <rect x="124" y="106" width="56" height="28" rx="5" fill="url(#fg_hot)" opacity="0.88"/>
      <rect x="130" y="70" width="44" height="8" rx="4" fill="#ffffff" opacity="0.5"/>
    </g>
    <!-- Incandescent flying sparks -->
    <path d="M168,128 L206,104 M174,136 L214,132 M160,118 L192,80 M108,128 L72,102" stroke="#fef08a" stroke-width="4" stroke-linecap="round"/>
    <circle cx="208" cy="100" r="5" fill="#fff7b2"/><circle cx="194" cy="76" r="4" fill="#fb923c"/><circle cx="68" cy="96" r="4.5" fill="#fde047"/>
  `, "#f97316", "#451c0c", "#1e1a28", "#070b14"),

  // === 3. EQUIPMENT (Sculpted Sapphire-Gold Battle Shield / Armor Crest) ===
  icon_equipment: makeBadge("ic_eq", `
    <defs>
      <linearGradient id="eq_gold" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#fff6bd"/><stop offset="48%" stop-color="#dfa633"/><stop offset="100%" stop-color="#6e4409"/></linearGradient>
      <linearGradient id="eq_blue" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#38bdf8"/><stop offset="50%" stop-color="#0369a1"/><stop offset="100%" stop-color="#082f49"/></linearGradient>
      <radialGradient id="eq_core" cx="38%" cy="32%" r="65%"><stop offset="0%" stop-color="#ffffff"/><stop offset="35%" stop-color="#67e8f9"/><stop offset="100%" stop-color="#0284c7"/></radialGradient>
    </defs>
    <!-- Winged shoulders -->
    <path d="M36,78 Q62,50 86,62 L76,100 Q52,96 36,78 Z" fill="url(#eq_gold)"/>
    <path d="M220,78 Q194,50 170,62 L180,100 Q204,96 220,78 Z" fill="url(#eq_gold)"/>
    <!-- Heavy kite shield -->
    <path d="M128,40 L198,66 V128 C198,176 164,204 128,220 C92,204 58,176 58,128 V66 Z" fill="url(#eq_gold)"/>
    <path d="M128,52 L186,74 V126 C186,166 157,191 128,206 C99,191 70,166 70,126 V74 Z" fill="url(#eq_blue)"/>
    <!-- Split metallic shadow on right half -->
    <path d="M128,52 L186,74 V126 C186,166 157,191 128,206 Z" fill="#00192b" opacity="0.34"/>
    <!-- Embossed diamond core jewel -->
    <polygon points="128,84 156,128 128,172 100,128" fill="url(#eq_gold)"/>
    <polygon points="128,94 146,128 128,162 110,128" fill="url(#eq_core)"/>
    <path d="M128,94 L146,128 L128,128 Z" fill="#ffffff" opacity="0.55"/>
    <path d="M84,82 L124,62" stroke="#ffffff" stroke-width="5" stroke-linecap="round" opacity="0.5"/>
  `, "#38bdf8", "#0c4a6e", "#07263c", "#03101b"),

  // === 4. QUESTS (Aged Rolled Parchment Scroll + Wax Seal + Emerald Check) ===
  icon_quests: makeBadge("ic_qu", `
    <defs>
      <linearGradient id="qu_paper" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#fffbeb"/><stop offset="55%" stop-color="#fde68a"/><stop offset="100%" stop-color="#b47829"/></linearGradient>
      <linearGradient id="qu_wood" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#fcd34d"/><stop offset="45%" stop-color="#b45309"/><stop offset="100%" stop-color="#451a03"/></linearGradient>
      <radialGradient id="qu_seal" cx="38%" cy="30%" r="65%"><stop offset="0%" stop-color="#fda4af"/><stop offset="45%" stop-color="#dc2626"/><stop offset="100%" stop-color="#7f1d1d"/></radialGradient>
    </defs>
    <!-- Parchment body -->
    <path d="M68,54 H188 V196 Q128,208 68,196 Z" fill="url(#qu_paper)" stroke="#92400e" stroke-width="3.5"/>
    <!-- Rollers top & bottom -->
    <rect x="48" y="42" width="160" height="24" rx="12" fill="url(#qu_wood)" stroke="#fef08a" stroke-width="2"/>
    <rect x="48" y="186" width="160" height="24" rx="12" fill="url(#qu_wood)" stroke="#fef08a" stroke-width="2"/>
    <!-- Engraved quest text lines -->
    <path d="M88,92 H168 M88,118 H168 M88,144 H140" stroke="#78350f" stroke-width="8" stroke-linecap="round" opacity="0.8"/>
    <!-- Emerald glowing check mark -->
    <path d="M138,146 L154,164 L184,126" fill="none" stroke="#16a34a" stroke-width="13" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M138,146 L154,164 L184,126" fill="none" stroke="#bbf7d0" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>
    <!-- Crimson wax seal -->
    <circle cx="96" cy="172" r="21" fill="url(#qu_seal)" stroke="#fef08a" stroke-width="2.5"/>
    <polygon points="96,158 100,168 111,168 102,174 105,184 96,178 87,184 90,174 81,168 92,168" fill="#fef08a"/>
  `, "#fde047", "#3d3316", "#162936", "#05111b"),

  // === 5. MAIL (Satin Envelope + Crimson Wax Seal + Red Unread Jewel) ===
  icon_mail: makeBadge("ic_ml", `
    <defs>
      <linearGradient id="ml_env" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#f8fafc"/><stop offset="65%" stop-color="#cbd5e1"/><stop offset="100%" stop-color="#94a3b8"/></linearGradient>
      <linearGradient id="ml_flap" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#e0f2fe"/><stop offset="100%" stop-color="#94a3b8"/></linearGradient>
      <radialGradient id="ml_wax" cx="38%" cy="32%" r="65%"><stop offset="0%" stop-color="#fca5a5"/><stop offset="45%" stop-color="#dc2626"/><stop offset="100%" stop-color="#7f1d1d"/></radialGradient>
    </defs>
    <!-- Envelope body -->
    <rect x="42" y="74" width="172" height="118" rx="14" fill="url(#ml_env)" stroke="#e5b84b" stroke-width="5"/>
    <!-- Bottom crease shadow triangles -->
    <polygon points="44,190 128,128 212,190" fill="#64748b" opacity="0.28"/>
    <!-- Top glossy flap -->
    <polygon points="46,78 210,78 128,144" fill="url(#ml_flap)" stroke="#64748b" stroke-width="2.5" stroke-linejoin="round"/>
    <!-- Wax seal -->
    <circle cx="128" cy="140" r="24" fill="#450a0a" opacity="0.5" transform="translate(0,4)"/>
    <circle cx="128" cy="138" r="23" fill="url(#ml_wax)" stroke="#fde047" stroke-width="3"/>
    <polygon points="128,122 133,133 145,133 135,140 138,151 128,145 118,151 121,140 111,133 123,133" fill="#fef08a"/>
    <!-- Unread jewel notification badge -->
    <circle cx="204" cy="70" r="18" fill="url(#ml_wax)" stroke="#ffffff" stroke-width="3.5"/>
    <circle cx="198" cy="64" r="5" fill="#fff" opacity="0.7"/>
  `, "#38bdf8", "#0f4c6e", "#08283c", "#03111c"),

  // === 6. SETTINGS (Brushed Steel & Brass Mechanical Gear) ===
  icon_settings: makeBadge("ic_st", `
    <defs>
      <linearGradient id="st_metal" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#f1f5f9"/><stop offset="40%" stop-color="#94a3b8"/><stop offset="72%" stop-color="#475569"/><stop offset="100%" stop-color="#1e293b"/></linearGradient>
      <linearGradient id="st_gold" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#fef08a"/><stop offset="50%" stop-color="#d97706"/><stop offset="100%" stop-color="#78350f"/></linearGradient>
      <radialGradient id="st_hub" cx="38%" cy="32%" r="65%"><stop offset="0%" stop-color="#bae6fd"/><stop offset="50%" stop-color="#0284c7"/><stop offset="100%" stop-color="#082f49"/></radialGradient>
    </defs>
    <g transform="translate(128,128)">
      <path d="M-18,-76 H18 L24,-55 L46,-46 L66,-58 L88,-36 L74,-16 L76,8 L94,20 L80,49 L58,44 L38,60 L42,84 L12,92 L0,68 L-22,68 L-36,90 L-66,76 L-58,50 L-76,34 L-94,38 L-94,6 L-76,-4 L-72,-28 L-88,-48 L-64,-68 L-42,-54 L-22,-58 Z" fill="url(#st_metal)" stroke="url(#st_gold)" stroke-width="4" stroke-linejoin="round" transform="scale(0.86)"/>
      <circle r="44" fill="url(#st_gold)" stroke="#fff7c2" stroke-width="2.5"/>
      <circle r="30" fill="url(#st_hub)" stroke="#0f172a" stroke-width="3"/>
      <circle cx="-8" cy="-9" r="9" fill="#ffffff" opacity="0.5"/>
    </g>
  `, "#cbd5e1", "#1e3a4c", "#0f2230", "#050e17"),

  // === 7. RANK (Solid Gold Championship Goblet Trophy) ===
  icon_rank: makeBadge("ic_rk", `
    <defs>
      <linearGradient id="rk_gold" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#fffbeb"/><stop offset="28%" stop-color="#fde047"/><stop offset="65%" stop-color="#d97706"/><stop offset="100%" stop-color="#78350f"/></linearGradient>
    </defs>
    <path d="M76,72 H46 C46,116 66,128 84,128" fill="none" stroke="url(#rk_gold)" stroke-width="12" stroke-linecap="round"/>
    <path d="M180,72 H210 C210,116 190,128 172,128" fill="none" stroke="url(#rk_gold)" stroke-width="12" stroke-linecap="round"/>
    <path d="M72,54 H184 V102 C184,142 158,162 128,162 C98,162 72,142 72,102 Z" fill="url(#rk_gold)" stroke="#fef9c3" stroke-width="3"/>
    <path d="M84,62 H106 V102 C106,126 112,144 120,152 C98,144 84,124 84,102 Z" fill="#ffffff" opacity="0.4"/>
    <rect x="114" y="158" width="28" height="28" fill="url(#rk_gold)"/>
    <rect x="80" y="184" width="96" height="22" rx="6" fill="url(#rk_gold)" stroke="#fef08a" stroke-width="2.5"/>
    <rect x="88" y="188" width="80" height="6" rx="3" fill="#fffbeb" opacity="0.55"/>
    <polygon points="128,74 137,96 161,96 141,110 148,133 128,119 108,133 115,110 95,96 119,96" fill="#fffbeb" stroke="#b45309" stroke-width="2"/>
  `, "#fbbf24", "#403112", "#1c222e", "#060e18"),

  // === 8. CHAT (Luminous Bioluminescent Glass Speech Bubble) ===
  icon_chat: makeBadge("ic_ch", `
    <defs>
      <linearGradient id="ch_bub" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#67e8f9"/><stop offset="50%" stop-color="#0284c7"/><stop offset="100%" stop-color="#0c4a6e"/></linearGradient>
    </defs>
    <path d="M52,66 H204 A18,18 0 0 1 222,84 V152 A18,18 0 0 1 204,170 H116 L76,204 V170 H52 A18,18 0 0 1 34,152 V84 A18,18 0 0 1 52,66 Z" fill="url(#ch_bub)" stroke="#fde047" stroke-width="5" stroke-linejoin="round"/>
    <path d="M52,74 H202 A10,10 0 0 1 212,84 V102 Q128,124 44,104 V84 A10,10 0 0 1 52,74 Z" fill="#ffffff" opacity="0.32"/>
    <circle cx="92" cy="120" r="12" fill="#fef9c3"/><circle cx="128" cy="120" r="12" fill="#fef9c3"/><circle cx="164" cy="120" r="12" fill="#fef9c3"/>
  `, "#22d3ee", "#0b4b6e", "#062538", "#020e17"),

  // === 9. GUILD (Emerald & Gold Poseidon Trident Crest Shield) ===
  icon_guild: makeBadge("ic_gd", `
    <defs>
      <linearGradient id="gd_sh" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#34d399"/><stop offset="50%" stop-color="#0f766e"/><stop offset="100%" stop-color="#022c22"/></linearGradient>
      <linearGradient id="gd_gold" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#fffbeb"/><stop offset="45%" stop-color="#fbbf24"/><stop offset="100%" stop-color="#78350f"/></linearGradient>
    </defs>
    <path d="M128,36 L202,64 V126 C202,174 166,204 128,220 C90,204 54,174 54,126 V64 Z" fill="url(#gd_gold)"/>
    <path d="M128,48 L190,72 V124 C190,165 159,192 128,206 C97,192 66,165 66,124 V72 Z" fill="url(#gd_sh)"/>
    <path d="M128,48 L190,72 V124 C190,165 159,192 128,206 Z" fill="#001c16" opacity="0.34"/>
    <!-- 3D Golden Trident -->
    <path d="M128,74 V186 M92,90 V120 C92,138 164,138 164,120 V90" fill="none" stroke="url(#gd_gold)" stroke-width="11" stroke-linecap="round"/>
    <polygon points="128,58 140,86 116,86" fill="url(#gd_gold)"/>
    <polygon points="92,72 103,96 81,96" fill="url(#gd_gold)"/>
    <polygon points="164,72 175,96 153,96" fill="url(#gd_gold)"/>
  `, "#2dd4bf", "#0d4a44", "#062626", "#020e10"),

  // === 10. TITLES (Crimson Silk Ribbon + Sunburst Gold Medallion) ===
  icon_titles: makeBadge("ic_tt", `
    <defs>
      <linearGradient id="tt_red" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#f87171"/><stop offset="45%" stop-color="#dc2626"/><stop offset="100%" stop-color="#7f1d1d"/></linearGradient>
      <linearGradient id="tt_gold" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#fffbeb"/><stop offset="45%" stop-color="#fbbf24"/><stop offset="100%" stop-color="#78350f"/></linearGradient>
    </defs>
    <polygon points="92,132 66,220 100,198 128,220 128,136" fill="url(#tt_red)" stroke="#fde047" stroke-width="2.5"/>
    <polygon points="164,132 190,220 156,198 128,220 128,136" fill="#991b1b" stroke="#fde047" stroke-width="2.5"/>
    <circle cx="128" cy="108" r="58" fill="url(#tt_gold)" stroke="#fef9c3" stroke-width="3.5"/>
    <circle cx="128" cy="108" r="44" fill="none" stroke="#92400e" stroke-width="3" stroke-dasharray="6 4"/>
    <polygon points="128,68 141,94 170,96 148,115 155,144 128,128 101,144 108,115 86,96 115,94" fill="#fffbeb" stroke="#b45309" stroke-width="2"/>
  `, "#fde047", "#3d2224", "#181e2c", "#050d17"),

  // === 11. COLLECTION (Leather-Bound Mystic Bestiary Tome) ===
  icon_collection: makeBadge("ic_cl", `
    <defs>
      <linearGradient id="cl_cov" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#9333ea"/><stop offset="55%" stop-color="#581c87"/><stop offset="100%" stop-color="#2e1065"/></linearGradient>
      <linearGradient id="cl_gold" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#fef9c3"/><stop offset="50%" stop-color="#e5b84b"/><stop offset="100%" stop-color="#78350f"/></linearGradient>
    </defs>
    <rect x="60" y="42" width="142" height="172" rx="12" fill="#e2e8f0" stroke="#94a3b8" stroke-width="3"/>
    <rect x="52" y="38" width="142" height="172" rx="12" fill="url(#cl_cov)" stroke="url(#cl_gold)" stroke-width="5"/>
    <rect x="52" y="38" width="28" height="172" rx="6" fill="#2e1065" stroke="url(#cl_gold)" stroke-width="3"/>
    <rect x="52" y="66" width="28" height="8" fill="url(#cl_gold)"/>
    <rect x="52" y="174" width="28" height="8" fill="url(#cl_gold)"/>
    <circle cx="136" cy="118" r="34" fill="#a855f7" opacity="0.45" filter="url(#ic_cl_glow)"/>
    <circle cx="136" cy="118" r="32" fill="#4c1d95" stroke="url(#cl_gold)" stroke-width="4"/>
    <path d="M110,118 C122,96 150,96 164,118 C150,140 122,140 110,118 Z" fill="url(#cl_gold)"/>
    <circle cx="148" cy="114" r="4" fill="#2e1065"/>
    <path d="M106,174 H166" stroke="url(#cl_gold)" stroke-width="6" stroke-linecap="round"/>
  `, "#c084fc", "#3b1764", "#1b1436", "#070918"),

  // === 12. EVENTS (Royal Crimson & Brass Festival Calendar) ===
  icon_events: makeBadge("ic_ev", `
    <defs>
      <linearGradient id="ev_top" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#fb7185"/><stop offset="50%" stop-color="#dc2626"/><stop offset="100%" stop-color="#881337"/></linearGradient>
      <linearGradient id="ev_body" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#1e40af"/><stop offset="100%" stop-color="#0f172a"/></linearGradient>
      <linearGradient id="ev_gold" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#fef9c3"/><stop offset="50%" stop-color="#fbbf24"/><stop offset="100%" stop-color="#78350f"/></linearGradient>
    </defs>
    <rect x="48" y="64" width="160" height="142" rx="14" fill="url(#ev_body)" stroke="url(#ev_gold)" stroke-width="5"/>
    <path d="M48,78 A14,14 0 0 1 62,64 H194 A14,14 0 0 1 208,78 V108 H48 Z" fill="url(#ev_top)" stroke="url(#ev_gold)" stroke-width="4"/>
    <rect x="80" y="42" width="18" height="38" rx="8" fill="url(#ev_gold)" stroke="#78350f" stroke-width="2"/>
    <rect x="158" y="42" width="18" height="38" rx="8" fill="url(#ev_gold)" stroke="#78350f" stroke-width="2"/>
    <polygon points="128,118 140,145 169,147 147,165 154,193 128,178 102,193 109,165 87,147 116,145" fill="url(#ev_gold)" stroke="#fffbeb" stroke-width="2.5"/>
  `, "#f43f5e", "#3d1b36", "#16203a", "#050d1b"),

  // === 13. FISH (Sculpted 3D Armored Hero Shark-Fish) ===
  icon_fish: makeBadge("ic_fs", `
    <defs>
      <linearGradient id="fs_body" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#67e8f9"/><stop offset="48%" stop-color="#0284c7"/><stop offset="82%" stop-color="#075985"/><stop offset="100%" stop-color="#e0f2fe"/></linearGradient>
      <linearGradient id="fs_gold" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#fffbeb"/><stop offset="50%" stop-color="#f59e0b"/><stop offset="100%" stop-color="#78350f"/></linearGradient>
    </defs>
    <polygon points="84,132 34,88 56,132 34,176" fill="#0369a1" stroke="#7dd3fc" stroke-width="3" stroke-linejoin="round"/>
    <polygon points="110,104 134,54 156,102" fill="url(#fs_gold)" stroke="#fef9c3" stroke-width="2.5"/>
    <path d="M58,132 C88,74 176,72 218,128 C178,184 92,186 58,132 Z" fill="url(#fs_body)" stroke="#082f49" stroke-width="3.5"/>
    <path d="M72,116 C104,88 158,86 196,112" fill="none" stroke="#ffffff" stroke-width="5" stroke-linecap="round" opacity="0.45"/>
    <path d="M84,148 C118,168 168,168 202,140 C168,148 118,148 84,148 Z" fill="#f0f9ff" opacity="0.72"/>
    <path d="M120,102 L144,108 L138,126" fill="none" stroke="url(#fs_gold)" stroke-width="5" stroke-linecap="round"/>
    <polygon points="122,142 96,184 136,154" fill="#0369a1" stroke="url(#fs_gold)" stroke-width="2.5"/>
    <!-- Crown horn -->
    <polygon points="168,94 178,66 192,98" fill="url(#fs_gold)"/>
    <circle cx="176" cy="120" r="10.5" fill="#fff"/>
    <circle cx="179" cy="120" r="5.5" fill="#0f172a"/>
    <circle cx="181" cy="117.5" r="2.2" fill="#fff"/>
    <path d="M174,148 L184,140 L190,149 L198,140 L204,147" fill="none" stroke="#ffffff" stroke-width="3" stroke-linecap="round"/>
  `, "#22d3ee", "#0c5a7e", "#062c42", "#02101a"),

  // === CURRENCIES ===
  cur_gold: `
<svg xmlns="http://www.w3.org/2000/svg" width="128" height="128" viewBox="0 0 128 128">
  <defs>
    <radialGradient id="cg_rim" cx="35%" cy="28%" r="72%"><stop offset="0%" stop-color="#fffbeb"/><stop offset="40%" stop-color="#fbbf24"/><stop offset="80%" stop-color="#b45309"/><stop offset="100%" stop-color="#5c2804"/></radialGradient>
    <linearGradient id="cg_face" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#fde047"/><stop offset="55%" stop-color="#f59e0b"/><stop offset="100%" stop-color="#92400e"/></linearGradient>
  </defs>
  <ellipse cx="64" cy="70" rx="50" ry="48" fill="#451a03" opacity="0.5"/>
  <circle cx="64" cy="64" r="52" fill="url(#cg_rim)"/>
  <circle cx="64" cy="64" r="42" fill="url(#cg_face)" stroke="#fef9c3" stroke-width="3"/>
  <polygon points="64,34 73,53 94,55 78,68 83,89 64,78 45,89 50,68 34,55 55,53" fill="#fffbeb" stroke="#b45309" stroke-width="2"/>
  <ellipse cx="46" cy="40" rx="16" ry="7" fill="#ffffff" opacity="0.55" transform="rotate(-32 46 40)"/>
</svg>`.trim(),

  cur_diamond: `
<svg xmlns="http://www.w3.org/2000/svg" width="128" height="128" viewBox="0 0 128 128">
  <defs>
    <linearGradient id="cd_a" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#e0f2fe"/><stop offset="50%" stop-color="#38bdf8"/><stop offset="100%" stop-color="#0369a1"/></linearGradient>
    <linearGradient id="cd_b" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#7dd3fc"/><stop offset="100%" stop-color="#0c4a6e"/></linearGradient>
  </defs>
  <polygon points="32,26 96,26 118,54 64,114 10,54" fill="url(#cd_a)" stroke="#e0f2fe" stroke-width="3" stroke-linejoin="round"/>
  <polygon points="32,26 64,26 50,54 10,54" fill="#bae6fd" opacity="0.8"/>
  <polygon points="64,26 96,26 118,54 78,54" fill="url(#cd_b)"/>
  <polygon points="50,54 78,54 64,114" fill="#ffffff" opacity="0.42"/>
  <polygon points="10,54 50,54 64,114" fill="#0284c7" opacity="0.45"/>
  <circle cx="42" cy="42" r="5" fill="#ffffff"/>
</svg>`.trim(),

  cur_starfish: `
<svg xmlns="http://www.w3.org/2000/svg" width="128" height="128" viewBox="0 0 128 128">
  <defs>
    <radialGradient id="cs_r" cx="45%" cy="40%" r="60%"><stop offset="0%" stop-color="#fef9c3"/><stop offset="48%" stop-color="#fbbf24"/><stop offset="100%" stop-color="#b45309"/></radialGradient>
  </defs>
  <polygon points="64,10 78,44 116,47 87,71 96,108 64,89 32,108 41,71 12,47 50,44" fill="url(#cs_r)" stroke="#fef08a" stroke-width="3.5" stroke-linejoin="round"/>
  <circle cx="64" cy="64" r="10" fill="#fffbeb"/><circle cx="64" cy="36" r="4" fill="#fffbeb" opacity="0.8"/>
  <circle cx="90" cy="54" r="3.5" fill="#fffbeb" opacity="0.8"/><circle cx="38" cy="54" r="3.5" fill="#fffbeb" opacity="0.8"/>
</svg>`.trim(),

  btn_home_anchor: makeBadge("ic_hm", `
    <circle cx="128" cy="68" r="20" fill="none" stroke="#fef08a" stroke-width="12"/>
    <path d="M128,88 V192 M82,110 H174 M62,150 C68,200 188,200 194,150" fill="none" stroke="#fef08a" stroke-width="15" stroke-linecap="round"/>
  `, "#2dd4bf", "#115e59", "#063b38", "#021817"),

  btn_auto: makeBadge("ic_au", `
    <path d="M72,118 A58,58 0 0 1 174,84" fill="none" stroke="#bbf7d0" stroke-width="15" stroke-linecap="round"/>
    <polygon points="172,56 196,98 150,96" fill="#bbf7d0"/>
    <path d="M184,138 A58,58 0 0 1 82,172" fill="none" stroke="#bbf7d0" stroke-width="15" stroke-linecap="round"/>
    <polygon points="84,200 60,158 106,160" fill="#bbf7d0"/>
  `, "#4ade80", "#15803d", "#0c4f24", "#031e0d"),

  btn_dash: makeBadge("ic_ds", `
    <path d="M46,178 Q106,116 174,86" fill="none" stroke="#e0f2fe" stroke-width="12" stroke-linecap="round" opacity="0.65"/>
    <polygon points="82,76 212,64 126,184 128,128" fill="#38bdf8" stroke="#f0f9ff" stroke-width="5" stroke-linejoin="round"/>
  `, "#38bdf8", "#0369a1", "#073c5c", "#021424"),
};

// 4 Material-rich 3D Treasure Chests (T1 Wood/Iron, T3 Jade/Gold, T5 Royal Amethyst, T7 Radiant Mythic)
const CHEST_SPECS = [
  ["chest_t1", "#92400e", "#522104", "#94a3b8", "#22c55e", "#4a2e16"],
  ["chest_t3", "#0f766e", "#042f2e", "#e5b84b", "#2dd4bf", "#0f423e"],
  ["chest_t5", "#7e22ce", "#2e1065", "#fbbf24", "#e879f9", "#37155c"],
  ["chest_t7", "#d97706", "#78350f", "#fffbeb", "#fde047", "#4f2c07"],
];
for (const [id, mid, dark, band, glow, bg] of CHEST_SPECS) {
  ICONS[id] = makeBadge(id, `
    <defs>
      <linearGradient id="${id}_lid" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="${glow}" stop-opacity="0.75"/><stop offset="45%" stop-color="${mid}"/><stop offset="100%" stop-color="${dark}"/></linearGradient>
      <linearGradient id="${id}_band" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#fffbeb"/><stop offset="50%" stop-color="${band}"/><stop offset="100%" stop-color="#5c3807"/></linearGradient>
    </defs>
    ${id === "chest_t7" ? `<circle cx="128" cy="118" r="80" fill="#fde047" opacity="0.30" filter="url(#${id}_glow)"/>` : ""}
    <rect x="48" y="106" width="160" height="92" rx="12" fill="url(#${id}_lid)" stroke="url(#${id}_band)" stroke-width="6"/>
    <path d="M44,112 Q128,56 212,112 Z" fill="url(#${id}_lid)" stroke="url(#${id}_band)" stroke-width="6" stroke-linejoin="round"/>
    <line x1="56" y1="142" x2="200" y2="142" stroke="#000" stroke-opacity="0.28" stroke-width="4"/>
    <line x1="56" y1="170" x2="200" y2="170" stroke="#000" stroke-opacity="0.28" stroke-width="4"/>
    <rect x="82" y="88" width="18" height="108" fill="url(#${id}_band)"/>
    <rect x="156" y="88" width="18" height="108" fill="url(#${id}_band)"/>
    <rect x="110" y="114" width="36" height="44" rx="8" fill="url(#${id}_band)" stroke="#451a03" stroke-width="3"/>
    <circle cx="128" cy="134" r="6" fill="#451a03"/><path d="M128,136 L124,148 H132 Z" fill="#451a03"/>
    <path d="M68,94 Q128,68 188,94" fill="none" stroke="#ffffff" stroke-width="5" opacity="0.38" stroke-linecap="round"/>
  `, glow, bg, "#0a1f2e", "#030c14");
}

for (const [name, svg] of Object.entries(ICONS)) {
  fs.writeFileSync(path.join(ICON_DIR, `${name}.svg`), svg, "utf8");
}

console.log(`V2 SUCCESS: Generated ${Object.keys(ICONS).length} 256x256 3D-shaded SVG icons.`);
