/**
 * Centralized cycle classification logic - SIMPLIFIED
 * Only two outcomes: PERFECT or CHEAT
 */

// Cycle outcome constants
export const CycleOutcome = {
  PERFECT: "PERFECT",
  CHEAT: "CHEAT"
};

/**
 * Determine cycle outcome based on log data
 * PERFECT only if: meal check YES + no early fast end + no timeouts
 * CHEAT for everything else
 */
export function getCycleOutcome(log) {
  if (!log) return null;
  
  // Use direct cycleStatus if available
  if (log.cycleStatus === "PERFECT") return CycleOutcome.PERFECT;
  if (log.cycleStatus === "CHEAT") return CycleOutcome.CHEAT;
  
  return null; // Incomplete cycle
}

/**
 * Check if cycle is perfect
 */
export function isPerfectCycle(log) {
  return getCycleOutcome(log) === CycleOutcome.PERFECT;
}

/**
 * Check if cycle is cheat
 */
export function isCheatCycle(log) {
  return getCycleOutcome(log) === CycleOutcome.CHEAT;
}

/**
 * Calculate daily cycle aggregates
 */
export function calculateDailyAggregates(logs, dateStr) {
  const dayLogs = logs.filter(log => {
    const logDate = new Date(log.completed_at).toLocaleDateString('en-CA');
    return logDate === dateStr;
  });
  
  const perfectCount = dayLogs.filter(l => getCycleOutcome(l) === CycleOutcome.PERFECT).length;
  const cheatCount = dayLogs.filter(l => getCycleOutcome(l) === CycleOutcome.CHEAT).length;
  const totalCycles = perfectCount + cheatCount;
  
  return {
    date: dateStr,
    perfectCount,
    cheatCount,
    totalCycles,
    isPerfectDay: totalCycles > 0 && perfectCount === totalCycles && cheatCount === 0
  };
}

// Aliases for backward compatibility
export const getDailyAggregates = calculateDailyAggregates;
export const getWeeklyAggregates = calculateWeeklyAggregates;

/**
 * Calculate weekly aggregates
 */
export function calculateWeeklyAggregates(logs, startDate, endDate) {
  const weekLogs = logs.filter(log => {
    const logDate = new Date(log.completed_at);
    return logDate >= startDate && logDate <= endDate;
  });
  
  const perfectCount = weekLogs.filter(l => getCycleOutcome(l) === CycleOutcome.PERFECT).length;
  const cheatCount = weekLogs.filter(l => getCycleOutcome(l) === CycleOutcome.CHEAT).length;
  const totalCycles = perfectCount + cheatCount;
  
  const consistencyPercentage = totalCycles > 0 
    ? Math.round((perfectCount / totalCycles) * 100)
    : 0;
  
  return {
    perfectCount,
    cheatCount,
    totalCycles,
    consistencyPercentage
  };
}

/**
 * Get weekly progress data (7 days)
 */
export function getWeeklyProgressData(logs) {
  const today = new Date();
  const progressData = [];
  
  for (let i = 6; i >= 0; i--) {
    const date = new Date(today);
    date.setDate(date.getDate() - i);
    const dateStr = date.toLocaleDateString('en-CA');
    const dayData = calculateDailyAggregates(logs, dateStr);
    
    progressData.push({
      date: dateStr,
      dayName: date.toLocaleDateString('en-US', { weekday: 'short' }),
      ...dayData
    });
  }
  
  return progressData;
}