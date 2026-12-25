import { onCall, HttpsError } from "firebase-functions/v2/https";
import * as admin from "firebase-admin";

admin.initializeApp();
const db = admin.firestore();

// Maximum realistic points-per-second per fish tier (anti-cheat envelope).
// Scaled comfortably above peak legitimate play so real players never get rejected.
const MAX_SCORE_PER_SEC_BY_TIER: Record<number, number> = {
  0: 450,
  1: 1200,
  2: 3200,
  3: 8500,
  4: 24000,
  5: 65000,
  6: 180000,
  7: 500000,
};

const MIN_SUBMIT_INTERVAL_MS = 10_000;
const MAX_ABSOLUTE_SCORE = 100_000_000_000;

interface SubmitRunPayload {
  score: number;
  durationSec: number;
  fishTier: number;
  fishName: string;
  playerName: string;
  survived: boolean;
  starfish: number;
  bossKills: number;
}

/**
 * Anti-cheat callable Cloud Function for leaderboard score submission.
 * Ready to deploy once the Firebase project is upgraded to Blaze billing:
 *   firebase deploy --only functions
 * After deploying, set `allow create, update: if false;` on leaderboard/{uid}
 * in firestore.rules so ONLY this Admin SDK function can write high scores!
 */
export const submitRunScore = onCall(
  { region: "asia-southeast1", cors: true },
  async (request) => {
    if (!request.auth) {
      throw new HttpsError("unauthenticated", "Bạn cần đăng nhập trước khi gửi điểm.");
    }
    const uid = request.auth.uid;
    const data = request.data as Partial<SubmitRunPayload>;

    const rawScore = Number(data.score);
    const durationSec = Number(data.durationSec);
    const fishTier = Number(data.fishTier);
    const starfish = Number(data.starfish ?? 0);
    const bossKills = Number(data.bossKills ?? 0);
    const survived = Boolean(data.survived);
    const fishName = String(data.fishName ?? "").trim().slice(0, 40) || "Cá Bí Ẩn";
    const playerName = String(data.playerName ?? "").trim().slice(0, 24) || "Thợ Săn";

    // Basic type & range validation
    if (!Number.isInteger(rawScore) || rawScore < 0 || rawScore > MAX_ABSOLUTE_SCORE) {
      throw new HttpsError("invalid-argument", "Điểm số không hợp lệ.");
    }
    if (!Number.isFinite(durationSec) || durationSec < 5 || durationSec > 14400) {
      throw new HttpsError("invalid-argument", "Thời gian chuyến đi không hợp lệ.");
    }
    if (!Number.isInteger(fishTier) || fishTier < 0 || fishTier > 7) {
      throw new HttpsError("invalid-argument", "Bậc cá không hợp lệ.");
    }

    // Apply locked v1.0 rule: Safe HOME = 100%, Death = 60%
    const effectiveScore = survived ? rawScore : Math.round(rawScore * 0.6);

    // Rate-of-gain plausibility check (blocks instant memory-edited scores!)
    const maxRate = MAX_SCORE_PER_SEC_BY_TIER[fishTier] ?? 500000;
    const bossBonusAllowance = Math.min(bossKills, 12) * 1_600_000;
    const starBonusAllowance = Math.min(starfish, 120) * 600;
    const maxPlausible = Math.ceil(durationSec * maxRate * 1.35 + bossBonusAllowance + starBonusAllowance);
    if (effectiveScore > maxPlausible) {
      throw new HttpsError(
        "permission-denied",
        `Điểm số vượt ngưỡng hợp lý (${effectiveScore} > ${maxPlausible}) — đã ghi log kiểm tra.`
      );
    }

    const nowMs = Date.now();
    const nowSec = Math.floor(nowMs / 1000);
    const lbRef = db.collection("leaderboard").doc(uid);
    const rlRef = db.collection("rate_limits").doc(uid);

    const result = await db.runTransaction(async (tx) => {
      const [rlSnap, lbSnap] = await Promise.all([tx.get(rlRef), tx.get(lbRef)]);
      const lastMs = rlSnap.exists ? Number(rlSnap.get("lastSubmitMs") ?? 0) : 0;
      if (nowMs - lastMs < MIN_SUBMIT_INTERVAL_MS) {
        throw new HttpsError("resource-exhausted", "Gửi điểm quá nhanh. Vui lòng đợi 10 giây.");
      }
      tx.set(rlRef, { lastSubmitMs: nowMs }, { merge: true });

      const prevScore = lbSnap.exists ? Number(lbSnap.get("score") ?? 0) : 0;
      const newBest = Math.max(prevScore, effectiveScore);
      const isNewRecord = effectiveScore > prevScore;

      if (isNewRecord || !lbSnap.exists) {
        tx.set(lbRef, {
          uid,
          name: playerName,
          score: newBest,
          fish: fishName,
          updated_at: nowSec,
        });
      }
      return { accepted: true, effectiveScore, bestScore: newBest, isNewRecord };
    });

    return result;
  }
);
