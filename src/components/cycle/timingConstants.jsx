// Cycle timing constants - single source of truth

// Minimum fasting duration to respect rhythm (2h30m = 9000 seconds)
export const MIN_FAST_SECONDS = 9000;

// Maximum optimal fasting duration (4h00m = 14400 seconds)
export const MAX_FAST_SECONDS = 14400;

/**
 * Check if fasting duration respects the rhythm
 * @param {number} durationSeconds - Duration in seconds
 * @returns {boolean}
 */
export function isFastingTimingRespected(durationSeconds) {
  return durationSeconds >= MIN_FAST_SECONDS && durationSeconds <= MAX_FAST_SECONDS;
}