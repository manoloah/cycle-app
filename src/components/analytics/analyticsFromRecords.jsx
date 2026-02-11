// Analytics calculations from cycleRecords (single source of truth)
// PERFECT and CHEAT only

import { getCycleRecords, getRecordsByDateRange, getDayKey } from "../cycle/cycleRecords";

/**
 * Get analytics for a week
 * @param {string} startDate - "YYYY-MM-DD"
 * @param {string} endDate - "YYYY-MM-DD"
 * @returns {Object} Weekly analytics
 */
export function getWeeklyAnalytics(startDate, endDate) {
  const records = getRecordsByDateRange(startDate, endDate);
  
  const totalCycles = records.length;
  const perfectCycles = records.filter(r => r.outcome === "perfect").length;
  const cheatCycles = records.filter(r => r.outcome === "cheat").length;
  
  const consistency = totalCycles > 0 ? Math.round((perfectCycles / totalCycles) * 100) : 0;
  
  return {
    totalCycles,
    perfectCycles,
    cheatCycles,
    consistency
  };
}

/**
 * Get per-day breakdown for a date range
 * @param {string} startDate - "YYYY-MM-DD"
 * @param {string} endDate - "YYYY-MM-DD"
 * @returns {Array} Array of {dayKey, totalCycles, perfectCycles, cheatCycles, consistency}
 */
export function getDailyBreakdown(startDate, endDate) {
  const records = getRecordsByDateRange(startDate, endDate);
  
  // Group by dayKey
  const dayMap = {};
  records.forEach(r => {
    if (!dayMap[r.dayKey]) {
      dayMap[r.dayKey] = { perfect: 0, cheat: 0 };
    }
    if (r.outcome === "perfect") dayMap[r.dayKey].perfect++;
    else if (r.outcome === "cheat") dayMap[r.dayKey].cheat++;
  });
  
  // Generate all days in range
  const days = [];
  const start = new Date(startDate + "T00:00:00");
  const end = new Date(endDate + "T00:00:00");
  
  for (let d = new Date(start); d <= end; d.setDate(d.getDate() + 1)) {
    const dayKey = getDayKey(d.getTime());
    const data = dayMap[dayKey] || { perfect: 0, cheat: 0 };
    const total = data.perfect + data.cheat;
    const consistency = total > 0 ? Math.round((data.perfect / total) * 100) : 0;
    
    days.push({
      dayKey,
      totalCycles: total,
      perfectCycles: data.perfect,
      cheatCycles: data.cheat,
      consistency,
      isPerfectDay: total > 0 && data.cheat === 0
    });
  }
  
  return days;
}

/**
 * Get last 7 days summary (for "This Week" dots)
 * @returns {Array} Array of {dayKey, dayName, isPerfect}
 */
export function getLast7DaysSummary() {
  const today = new Date();
  const sevenDaysAgo = new Date(today);
  sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 6);
  
  const startDate = getDayKey(sevenDaysAgo.getTime());
  const endDate = getDayKey(today.getTime());
  
  const breakdown = getDailyBreakdown(startDate, endDate);
  
  const dayNames = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  
  return breakdown.map(day => {
    const date = new Date(day.dayKey + "T00:00:00");
    return {
      dayKey: day.dayKey,
      dayName: dayNames[date.getDay()],
      isPerfect: day.isPerfectDay,
      totalCycles: day.totalCycles,
      perfectCycles: day.perfectCycles,
      cheatCycles: day.cheatCycles
    };
  });
}