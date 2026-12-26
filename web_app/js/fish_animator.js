// 3D Fish Sprite Sheet Animator (6 Rows × 8 Cols = 48 Frames, HD 160×160/cell -> 1280×960)
// Rows: 0=SwimLeft, 1=SwimRight, 2=SwimUp, 3=SwimDown, 4=Turn3D(L→R), 5=Turn3D(R→L)
// v25: Studio-clean HD sheets, true straight-vertical SwimUp (-90°) / SwimDown (+90°) with zero lean
// when pressing Up/Down alone, exact diagonal tilt only on Up/Down + Left/Right, AND true 3D Turn-Around
// in BOTH horizontal (L↔R) and vertical (↑↔↓) axes with organic tail-thrust undulation!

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

const HALF_PI = Math.PI * 0.5;
const NATIVE_DIAG_PITCH = 0.40; // ~23° native pitch in Row 2 (SwimUp) & Row 3 (SwimDown)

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
    im.src = `assets/fish/sheets/${fishId}_sheet.png?v=25`;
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
      ? `assets/fish/bosses/${fishId}.png?v=25`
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
    // 3D Vertical Turn-Around (Straight UP <-> Straight DOWN)
    vTurning: false,
    vTurnFrom: -1, // -1 = UP, +1 = DOWN
    vTurnTo: 1,
    vTurnRow: 5,
    vTurnAngle: -HALF_PI,
    vTurnT: 0,
    turnJustTriggered: false,
    swimPhase: Math.random() * SHEET_COLS,
    bobPhase: Math.random() * Math.PI * 2,
    speedNorm: 0.45,
    pitchMode: 0, // -2 = straight UP, -1 = diag UP, 0 = level, +1 = diag DOWN, +2 = straight DOWN
    pitchAngle: 0, // -PI/2 (Straight UP) .. 0 (Horizontal) .. +PI/2 (Straight DOWN)
    verticalDir: 0, // -1 = straight UP, 0 = not pure vertical, +1 = straight DOWN
    lastVerticalDir: 0,
    lastVerticalTimer: 0,
  };
}

export function triggerTurn3D(anim, targetFacing = 0) {
  if (!anim) return;
  anim.vTurning = false;
  anim.vTurnT = 0;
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

// True 3D Vertical Turn-Around (Straight UP -> 3D Front-Facing -> Straight DOWN, or vice versa!)
export function triggerVerticalTurn3D(anim, targetVertDir = 0) {
  if (!anim) return;
  anim.turning = false;
  anim.turnT = 0;

  const curV = anim.verticalDir !== 0
    ? anim.verticalDir
    : (anim.lastVerticalDir !== 0 ? anim.lastVerticalDir : (anim.pitchAngle <= 0 ? -1 : 1));
  const nextV = (targetVertDir === -1 || targetVertDir === 1) ? targetVertDir : -curV;
  const fromV = -nextV;

  // Seamless dorsal-preserving 3D half-loop in the vertical (Y-Z) plane:
  // facing=+1 starts on Row 5 (Right->Front->Left) and lands cleanly on facing=-1;
  // facing=-1 starts on Row 4 (Left->Front->Right) and lands cleanly on facing=+1!
  anim.vTurnFrom = fromV;
  anim.vTurnTo = nextV;
  anim.vTurnRow = anim.facing > 0 ? 5 : 4;
  anim.vTurnAngle = HALF_PI * fromV * anim.facing;
  anim.vTurning = true;
  anim.vTurnT = 0;
  anim.verticalDir = nextV;
  anim.lastVerticalDir = nextV;
  anim.lastVerticalTimer = 0.45;
  anim.pitchMode = nextV * 2;
  anim.pitchAngle = HALF_PI * nextV;
  anim.turnJustTriggered = true;
}

export function updateFishAnim(anim, vx, vy, dt, opts = {}) {
  if (!anim) return;
  const turnDuration = opts.turnDuration || 0.35;
  const vTurnDuration = opts.vTurnDuration || 0.36;
  const flipDeadzone = opts.flipDeadzone ?? 12;
  const speed = Math.hypot(vx, vy);

  anim.turnJustTriggered = false;
  if (anim.lastVerticalTimer > 0) {
    anim.lastVerticalTimer = Math.max(0, anim.lastVerticalTimer - dt);
    if (anim.lastVerticalTimer === 0 && anim.verticalDir === 0) anim.lastVerticalDir = 0;
  }

  // Smoothly track normalized swim effort (hover ~0.18 -> cruise ~0.78 -> dash/poke ~1.6)
  const targetEffort = Math.max(0.18, Math.min(1.65, speed / 118));
  anim.speedNorm = (anim.speedNorm ?? 0.45) + (targetEffort - (anim.speedNorm ?? 0.45)) * Math.min(1, dt * 7.0);

  // Speed-coupled 8-frame swim cadence: serene gentle fin-beats at rest, vigorous rapid thrust on dash!
  const dynamicFps = 5.8 + Math.min(11.6, (anim.speedNorm || 0.45) * 8.0);
  const fps = opts.fps || dynamicFps;
  anim.swimPhase = (anim.swimPhase + dt * fps) % SHEET_COLS;
  anim.bobPhase = ((anim.bobPhase || 0) + dt * (2.2 + (anim.speedNorm || 0.45) * 1.4)) % (Math.PI * 2);

  // Resolve steering intent vector (direct player input takes priority over decaying momentum!)
  const hasInput = typeof opts.inputX === "number" && typeof opts.inputY === "number" && Math.hypot(opts.inputX, opts.inputY) > 0.05;
  let sx = 0, sy = 0, hasMove = false;
  if (hasInput) {
    const im = Math.hypot(opts.inputX, opts.inputY);
    sx = opts.inputX / im;
    sy = opts.inputY / im;
    hasMove = true;
  } else if (speed > 8) {
    sx = vx / speed;
    sy = vy / speed;
    hasMove = true;
  }

  // Pure vertical check: pressing ONLY Up/Down (or moving within ~15° of straight vertical)
  const isPureVertical = hasMove && Math.abs(sy) > 0.88 && Math.abs(sx) < 0.28;

  if (isPureVertical) {
    const desiredV = sy < 0 ? -1 : 1;
    if (anim.vTurning) {
      if (desiredV !== anim.vTurnTo) {
        // Reversed mid vertical 3D turn -> invert cleanly with zero visual jump!
        const prevFrom = anim.vTurnFrom;
        anim.vTurnFrom = anim.vTurnTo;
        anim.vTurnTo = prevFrom;
        anim.vTurnRow = anim.vTurnRow === 4 ? 5 : 4;
        anim.vTurnT = Math.max(0, 1 - anim.vTurnT);
        anim.verticalDir = desiredV;
        anim.lastVerticalDir = desiredV;
        anim.lastVerticalTimer = 0.45;
      }
    } else if (!anim.turning) {
      const prevV = anim.verticalDir !== 0
        ? anim.verticalDir
        : (anim.lastVerticalDir !== 0 ? anim.lastVerticalDir : (Math.abs(anim.pitchAngle) > 0.72 ? (anim.pitchAngle < 0 ? -1 : 1) : 0));
      if (prevV !== 0 && desiredV !== prevV) {
        triggerVerticalTurn3D(anim, desiredV);
      } else {
        anim.verticalDir = desiredV;
        anim.lastVerticalDir = desiredV;
        anim.lastVerticalTimer = 0.45;
      }
    }
  } else {
    anim.verticalDir = 0;

    // Horizontal direction reversal -> trigger true 8-frame 3D Horizontal Turn-Around (L <-> R)!
    const horizActive = hasInput ? Math.abs(opts.inputX) > 0.28 : Math.abs(vx) > flipDeadzone;
    if (horizActive && !anim.vTurning) {
      const desired = (hasInput ? opts.inputX : vx) >= 0 ? 1 : -1;
      if (desired !== anim.facing) {
        if (anim.turning) {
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
  }

  // Advance active 3D Horizontal Turn
  if (anim.turning) {
    const turnBoost = 0.90 + Math.min(0.35, (anim.speedNorm || 0.45) * 0.22);
    anim.turnT += (dt * turnBoost) / turnDuration;
    if (anim.turnT >= 1) {
      anim.turning = false;
      anim.turnT = 0;
    }
  }

  // Advance active 3D Vertical Turn (and settle facing cleanly to match final frame!)
  if (anim.vTurning) {
    const vBoost = (!isPureVertical && hasMove && Math.abs(sx) > 0.45)
      ? 1.55
      : (0.92 + Math.min(0.32, (anim.speedNorm || 0.45) * 0.22));
    anim.vTurnT += (dt * vBoost) / vTurnDuration;
    if (anim.vTurnT >= 1) {
      anim.vTurning = false;
      anim.vTurnT = 0;
      // Row 4 ends facing Right (+1); Row 5 ends facing Left (-1) -> seamless 0° handoff!
      anim.facing = anim.vTurnRow === 4 ? 1 : -1;
      anim.pitchAngle = HALF_PI * anim.vTurnTo;
      anim.pitchMode = anim.vTurnTo * 2;
      anim.verticalDir = isPureVertical ? anim.vTurnTo : 0;
      anim.lastVerticalDir = anim.vTurnTo;
      anim.lastVerticalTimer = 0.45;
    }
  }

  // Compute exact target pitch & row selection:
  // - Pure Up/Down alone -> EXACT -90° / +90° (straight vertical nose up/down, ZERO sideways lean!)
  // - Up/Down + Left/Right -> diagonal angle matching travel vector (~±45°), using Row 2 / Row 3!
  // - Left/Right alone -> 0° horizontal using Row 0 / Row 1!
  let targetPitch = 0;
  if (!anim.turning && !anim.vTurning && hasMove) {
    if (isPureVertical) {
      const vDir = sy < 0 ? -1 : 1;
      anim.pitchMode = vDir * 2;
      targetPitch = vDir * HALF_PI;
    } else {
      const vRatio = Math.max(-1, Math.min(1, sy));
      targetPitch = Math.asin(vRatio); // -PI/2 .. +PI/2 (exactly ±45° for W+D / S+A, 0° for A/D!)
      if (vRatio < -0.26) anim.pitchMode = -1;
      else if (vRatio > 0.26) anim.pitchMode = 1;
      else if (Math.abs(vRatio) < 0.16) anim.pitchMode = 0;
    }
  } else if (!hasMove) {
    anim.pitchMode = 0;
    targetPitch = 0;
  }

  if (!anim.vTurning) {
    const pitchLerp = isPureVertical ? 14.5 : 11.5;
    anim.pitchAngle += (targetPitch - anim.pitchAngle) * Math.min(1, dt * pitchLerp);
  }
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
    let rotAngle = extraAngle;

    if (typeof opts.forceRow === "number") {
      row = opts.forceRow;
      mirrorX = !!opts.forceMirrorX;
      if (typeof opts.forceCol === "number") col = opts.forceCol;
      if (typeof opts.forceAngle === "number") rotAngle = opts.forceAngle + extraAngle;
    } else if (anim.vTurning) {
      // TRUE 3D VERTICAL TURN-AROUND (UP -> Front 3D -> DOWN or DOWN -> Front 3D -> UP!)
      row = anim.vTurnRow;
      const t = Math.max(0, Math.min(0.9999, anim.vTurnT));
      const eased = t * 0.35 + (0.5 - 0.5 * Math.cos(t * Math.PI)) * 0.65;
      col = Math.min(SHEET_COLS - 1, Math.max(0, Math.floor(eased * SHEET_COLS)));
      depthPop = 1 + Math.sin(t * Math.PI) * 0.088;
      rotAngle = anim.vTurnAngle + extraAngle * 0.25;
      mirrorX = false;
    } else if (anim.turning) {
      // TRUE 3D HORIZONTAL TURN-AROUND (Left -> Front 3D -> Right or Right -> Front 3D -> Left!)
      row = anim.turnFrom < 0 ? 4 : 5;
      const t = Math.max(0, Math.min(0.9999, anim.turnT));
      const eased = t * 0.35 + (0.5 - 0.5 * Math.cos(t * Math.PI)) * 0.65;
      col = Math.min(SHEET_COLS - 1, Math.max(0, Math.floor(eased * SHEET_COLS)));
      depthPop = 1 + Math.sin(t * Math.PI) * 0.075;
      rotAngle = extraAngle * 0.3;
      mirrorX = false;
    } else if (Math.abs(anim.pitchMode) === 2 || Math.abs(anim.pitchAngle) > 1.12) {
      // PURE VERTICAL SWIM: Use crisp horizontal Row 0/1 rotated to EXACT -90° (Straight UP) or +90° (Straight DOWN)!
      row = anim.facing < 0 ? 0 : 1;
      mirrorX = false;
      rotAngle = anim.pitchAngle * anim.facing + extraAngle;
    } else if (anim.pitchMode === -1) {
      // DIAGONAL UP-LEFT / UP-RIGHT: Row 2 (native ~23° up) + exact residual pitch compensation!
      row = 2;
      mirrorX = anim.facing < 0;
      const residual = anim.pitchAngle + NATIVE_DIAG_PITCH;
      rotAngle = residual * anim.facing + extraAngle;
    } else if (anim.pitchMode === 1) {
      // DIAGONAL DOWN-LEFT / DOWN-RIGHT: Row 3 (native ~23° down) + exact residual pitch compensation!
      row = 3;
      mirrorX = anim.facing < 0;
      const residual = anim.pitchAngle - NATIVE_DIAG_PITCH;
      rotAngle = residual * anim.facing + extraAngle;
    } else {
      // LEVEL HORIZONTAL SWIM: Row 0 = SwimLeft, Row 1 = SwimRight
      row = anim.facing < 0 ? 0 : 1;
      mirrorX = false;
      rotAngle = anim.pitchAngle * anim.facing + extraAngle;
    }

    // Subtle lifelike tail-beat body sway & propulsion squash/stretch
    const inTurn = anim.turning || anim.vTurning;
    const effort = Math.min(1.45, anim.speedNorm || 0.6);
    const waveSin = Math.sin(anim.swimPhase * (Math.PI / 2));
    const swayAngle = inTurn ? 0 : waveSin * 0.022 * effort;
    const finalAngle = rotAngle + swayAngle;
    if (Math.abs(finalAngle) > 0.0015) ctx.rotate(finalAngle);

    const waveScale = inTurn ? 0 : waveSin * 0.018 * effort;
    const sx = (mirrorX ? -1 : 1) * depthPop * (1 + waveScale + biteSnap * 0.14);
    const sy = depthPop * (1 - waveScale * 0.65 + biteSnap * 0.06);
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
    let tilt = anim.pitchAngle * anim.facing + extraAngle;

    if (anim.vTurning) {
      const cosA = Math.cos(anim.vTurnT * Math.PI);
      const signed = (anim.vTurnRow === 5 ? 1 : -1) * cosA * nativeDir;
      visualScaleX = Math.abs(signed) < 0.14 ? (signed >= 0 ? 0.14 : -0.14) : signed;
      visualScaleY = 1 + Math.sin(anim.vTurnT * Math.PI) * 0.09;
      tilt = anim.vTurnAngle;
    } else if (anim.turning) {
      const cosA = Math.cos(anim.turnT * Math.PI);
      const signed = anim.turnFrom * cosA * nativeDir;
      visualScaleX = Math.abs(signed) < 0.14 ? (signed >= 0 ? 0.14 : -0.14) : signed;
      visualScaleY = 1 + Math.sin(anim.turnT * Math.PI) * 0.08;
      tilt = 0;
    } else {
      const wave = Math.sin(anim.swimPhase * (Math.PI / 2)) * 0.03;
      visualScaleX *= 1 + wave;
      visualScaleY *= 1 - wave * 0.65;
    }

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
