// 3D Fish Sprite Sheet Animator (6 Rows × 8 Cols = 48 Frames, HD 160×160/cell -> 1280×960)
// Rows: 0=SwimLeft, 1=SwimRight, 2=SwimUp, 3=SwimDown, 4=Turn3D(L→R), 5=Turn3D(R→L)
// v19: HiDPI 160px HD cells, eased 3D turn-around with depth-pop, speed-coupled tail cadence,
// exact 360° hydrodynamic pitch compensation & organic muscle undulation.

export const SPRITE_SHEET_FISH = new Set([
  // All 22 Player Fish (B0 -> B7: 100% HD 3D Sprite Sheet Coverage!)
  "P0-01",
  "P1-01", "P1-02", "P1-03",
  "P2-01", "P2-02", "P2-03",
  "P3-01", "P3-02", "P3-03",
  "P4-01", "P4-02", "P4-03",
  "P5-01", "P5-02", "P5-03",
  "P6-01", "P6-02", "P6-03",
  "P7-01", "P7-02", "P7-03",
  // All 19 Monster Fish (B0 -> B7: 100% HD 3D Sprite Sheet Coverage!)
  "M0-01", "M0-02", "M0-03", "M0-04", "M0-05",
  "M1-01", "M1-02",
  "M2-01", "M2-02",
  "M3-01", "M3-02",
  "M4-01", "M4-02",
  "M5-01", "M5-02",
  "M6-01", "M6-02",
  "M7-01", "M7-02",
  // All 7 Dedicated Chest Guardian Bosses (B1 -> B7: 100% HD 3D Sprite Sheet Coverage!)
  "B-01", "B-02", "B-03", "B-04", "B-05", "B-06", "B-07",
]);

export const SHEET_COLS = 8;
export const SHEET_ROWS = 6;
export const SHEET_CELL = 160;

const sheetImgCache = new Map();
const staticImgCache = new Map();

export function hasSpriteSheet(fishId) {
  return SPRITE_SHEET_FISH.has(fishId);
}

export function getSheetImage(fishId) {
  if (!SPRITE_SHEET_FISH.has(fishId)) return null;
  if (!sheetImgCache.has(fishId)) {
    const im = new Image();
    im.decoding = "async";
    im.src = `assets/fish/sheets/${fishId}_sheet.png?v=23`;
    sheetImgCache.set(fishId, im);
  }
  return sheetImgCache.get(fishId);
}

export function getStaticFishImage(fishId, isMonster = false) {
  const key = `${isMonster ? "M" : "P"}:${fishId}`;
  if (!staticImgCache.has(key)) {
    const im = new Image();
    im.decoding = "async";
    im.src = fishId.startsWith("B-")
      ? `assets/fish/bosses/${fishId}.png?v=19`
      : (isMonster || fishId.startsWith("M"))
        ? `assets/fish/monsters/${fishId}.png`
        : `assets/fish/player/${fishId}.png`;
    staticImgCache.set(key, im);
  }
  return staticImgCache.get(key);
}

export function createFishAnimState(initialFacing = 1) {
  return {
    facing: initialFacing < 0 ? -1 : 1,
    turning: false,
    turnFrom: initialFacing < 0 ? -1 : 1,
    turnT: 0,
    turnJustTriggered: false,
    swimPhase: Math.random() * SHEET_COLS,
    bobPhase: Math.random() * Math.PI * 2,
    speedNorm: 0.45,
    pitchMode: 0, // -1 = up, 0 = level, +1 = down
    pitchAngle: 0,
  };
}

export function triggerTurn3D(anim, targetFacing = 0) {
  if (!anim) return;
  const nextFacing = targetFacing === -1 || targetFacing === 1 ? targetFacing : -anim.facing;
  if (nextFacing === anim.facing && !anim.turning) {
    anim.turnFrom = -nextFacing;
    anim.facing = nextFacing;
    anim.turning = true;
    anim.turnT = 0;
    anim.turnJustTriggered = true;
    return;
  }
  anim.turnFrom = anim.facing;
  anim.facing = nextFacing;
  anim.turning = true;
  anim.turnT = 0;
  anim.turnJustTriggered = true;
}

export function updateFishAnim(anim, vx, vy, dt, opts = {}) {
  if (!anim) return;
  const turnDuration = opts.turnDuration || 0.36;
  const flipDeadzone = opts.flipDeadzone ?? 12;
  const speed = Math.hypot(vx, vy);

  anim.turnJustTriggered = false;

  // Smoothly track normalized swim effort (hover ~0.18 -> cruise ~0.75 -> dash/poke ~1.55)
  const targetEffort = Math.max(0.18, Math.min(1.6, speed / 120));
  anim.speedNorm = (anim.speedNorm ?? 0.45) + (targetEffort - (anim.speedNorm ?? 0.45)) * Math.min(1, dt * 6.5);

  // Speed-coupled 8-frame swim cadence: serene gentle fin-beats at rest, vigorous rapid thrust on dash!
  const dynamicFps = 5.6 + Math.min(11.4, (anim.speedNorm || 0.45) * 7.8);
  const fps = opts.fps || dynamicFps;
  anim.swimPhase = (anim.swimPhase + dt * fps) % SHEET_COLS;
  anim.bobPhase = ((anim.bobPhase || 0) + dt * (2.1 + (anim.speedNorm || 0.45) * 1.35)) % (Math.PI * 2);

  // Detect horizontal direction reversal -> trigger true 8-frame 3D turn-around!
  if (Math.abs(vx) > flipDeadzone) {
    const desired = vx >= 0 ? 1 : -1;
    if (desired !== anim.facing) {
      if (anim.turning) {
        // Reversed mid-turn -> invert progress seamlessly with zero visual snap!
        anim.turnFrom = -anim.turnFrom;
        anim.turnT = Math.max(0, 1 - anim.turnT);
        anim.facing = desired;
      } else {
        anim.turnFrom = anim.facing;
        anim.facing = desired;
        anim.turning = true;
        anim.turnT = 0;
        anim.turnJustTriggered = true;
      }
    }
  }

  if (anim.turning) {
    // Slightly swifter turn when dashing/moving fast, graceful when gliding in tank
    const turnBoost = 0.88 + Math.min(0.35, (anim.speedNorm || 0.45) * 0.22);
    anim.turnT += (dt * turnBoost) / turnDuration;
    if (anim.turnT >= 1) {
      anim.turning = false;
      anim.turnT = 0;
    }
  }

  // Detect vertical SwimUp / SwimDown with smooth hysteresis so fish never flickers between rows
  const vRatio = speed > 8 ? Math.max(-1, Math.min(1, vy / speed)) : 0;
  if (vRatio < -0.36) anim.pitchMode = -1;
  else if (vRatio > 0.36) anim.pitchMode = 1;
  else if (Math.abs(vRatio) < 0.20) anim.pitchMode = 0;

  // Residual hydrodynamic pitch compensation: sprites in Row 2/3 natively tilt ~24 deg (0.42 rad)
  let targetTilt = 0;
  if (!anim.turning && speed > 8) {
    const trajAngle = Math.asin(vRatio); // -PI/2 .. +PI/2
    if (anim.pitchMode === 0) {
      targetTilt = Math.max(-0.24, Math.min(0.24, trajAngle * 0.52));
    } else if (anim.pitchMode === -1) {
      targetTilt = Math.max(-0.26, Math.min(0.14, (trajAngle + 0.42) * 0.52));
    } else {
      targetTilt = Math.max(-0.14, Math.min(0.26, (trajAngle - 0.42) * 0.52));
    }
  }
  anim.pitchAngle += (targetTilt - anim.pitchAngle) * Math.min(1, dt * 11.0);
}

export function drawAnimatedFish(ctx, fishId, anim, x, y, drawSize, opts = {}) {
  const isMonster = !!opts.isMonster;
  const baseFacesLeft = !!opts.baseFacesLeft;
  const biteSnap = opts.biteSnap || 0;
  const hitFlash = opts.hitFlash || 0;
  const extraAngle = opts.extraAngle || 0;

  const sheet = getSheetImage(fishId);
  const useSheet = Boolean(sheet && sheet.complete && sheet.naturalWidth >= SHEET_CELL * SHEET_COLS);

  ctx.save();
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = "high";
  ctx.translate(x, y);

  if (opts.shadowColor) {
    ctx.shadowColor = opts.shadowColor;
    ctx.shadowBlur = opts.shadowBlur ?? 14;
    ctx.shadowOffsetY = opts.shadowOffsetY ?? 8;
  }
  if (hitFlash > 0.15) ctx.filter = "brightness(1.85)";

  if (useSheet) {
    let row = 1;
    let col = Math.floor(anim.swimPhase) % SHEET_COLS;
    let mirrorX = false;
    let depthPop = 1;

    if (typeof opts.forceRow === "number") {
      row = opts.forceRow;
      mirrorX = !!opts.forceMirrorX;
      if (typeof opts.forceCol === "number") col = opts.forceCol;
    } else if (anim.turning) {
      // Row 4 = Left→Right 3D Turn; Row 5 = Right→Left 3D Turn
      // Blended cosine ease keeps every 3D head-on angle legible while easing smoothly in & out!
      row = anim.turnFrom < 0 ? 4 : 5;
      const t = Math.max(0, Math.min(0.9999, anim.turnT));
      const eased = t * 0.38 + (0.5 - 0.5 * Math.cos(t * Math.PI)) * 0.62;
      col = Math.min(SHEET_COLS - 1, Math.max(0, Math.floor(eased * SHEET_COLS)));
      depthPop = 1 + Math.sin(t * Math.PI) * 0.068;
      mirrorX = false;
    } else if (anim.pitchMode === -1) {
      // Row 2 = Swim Upward (drawn right-up; mirror cleanly when facing left!)
      row = 2;
      mirrorX = anim.facing < 0;
    } else if (anim.pitchMode === 1) {
      // Row 3 = Swim Downward (drawn right-down; mirror cleanly when facing left!)
      row = 3;
      mirrorX = anim.facing < 0;
    } else {
      // Row 0 = Swim Left, Row 1 = Swim Right
      row = anim.facing < 0 ? 0 : 1;
      mirrorX = false;
    }

    const tilt = anim.turning ? extraAngle * 0.3 : (anim.pitchAngle * anim.facing + extraAngle);
    if (Math.abs(tilt) > 0.002) ctx.rotate(tilt);

    // Subtle organic tail-thrust micro-undulation & jaw-bite lunge pulse
    const effort = Math.min(1.4, anim.speedNorm || 0.6);
    const wave = anim.turning ? 0 : Math.sin(anim.swimPhase * (Math.PI / 2)) * 0.016 * effort;
    const sx = (mirrorX ? -1 : 1) * depthPop * (1 + wave + biteSnap * 0.14);
    const sy = depthPop * (1 - wave * 0.65 + biteSnap * 0.06);
    ctx.scale(sx, sy);

    ctx.drawImage(
      sheet,
      col * SHEET_CELL,
      row * SHEET_CELL,
      SHEET_CELL,
      SHEET_CELL,
      -drawSize / 2,
      -drawSize / 2,
      drawSize,
      drawSize
    );
  } else {
    // Silky 3D-perspective cosine turn fallback while sheet streams in
    const img = getStaticFishImage(fishId, isMonster);
    const nativeDir = baseFacesLeft ? -1 : 1;
    let visualScaleX = anim.facing * nativeDir;
    let visualScaleY = 1;

    if (anim.turning) {
      const cosA = Math.cos(anim.turnT * Math.PI);
      const signed = anim.turnFrom * cosA * nativeDir;
      visualScaleX = Math.abs(signed) < 0.14 ? (signed >= 0 ? 0.14 : -0.14) : signed;
      visualScaleY = 1 + Math.sin(anim.turnT * Math.PI) * 0.08;
    } else {
      const wave = Math.sin(anim.swimPhase * (Math.PI / 2)) * 0.03;
      visualScaleX *= 1 + wave;
      visualScaleY *= 1 - wave * 0.65;
    }

    const tilt = anim.turning ? 0 : (anim.pitchAngle * anim.facing + extraAngle);
    if (Math.abs(tilt) > 0.002) ctx.rotate(tilt);
    ctx.scale(visualScaleX * (1 + biteSnap * 0.14), visualScaleY * (1 + biteSnap * 0.08));

    if (img && img.complete && img.naturalWidth > 0) {
      ctx.drawImage(img, -drawSize / 2, -drawSize / 2, drawSize, drawSize);
    } else {
      ctx.fillStyle = "#38bdf8";
      ctx.beginPath();
      ctx.arc(0, 0, drawSize * 0.34, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  ctx.restore();
}
