// Analytics computed ONLY from cycle_events_v1
// No placeholder data, no seeded numbers

import { loadCycleEvents, eventsForDate, getOutcomesForRange, getDateKey } from "../cycle/cycleEvents";

/**
 * Get Monday-Sunday week keys (local timezone)
 */
function getWeekKeys() {
  const keys = [];
  const today = new Date();
  const dayOfWeek = today.getDay(); // 0=Sun, 1=Mon, ..., 6=Sat
  const daysSinceMonday = dayOfWeek === 0 ? 6 : dayOfWeek - 1; // Convert to Mon=0
  
  for (let i = 0; i < 7; i++) {
    const d = new Date();
    d.setDate(today.getDate() - daysSinceMonday + i);
    keys.push(getDateKey(d.getTime()));
  }
  return keys;
}

/**
 * Get current week start (Monday 00:00 local)
 */
export function getWeekStart() {
  const today = new Date();
  const dayOfWeek = today.getDay();
  const daysSinceMonday = dayOfWeek === 0 ? 6 : dayOfWeek - 1;
  const monday = new Date(today);
  monday.setDate(today.getDate() - daysSinceMonday);
  monday.setHours(0, 0, 0, 0);
  return monday;
}

/**
 * Get current week end (Sunday 23:59:59 local)
 */
export function getWeekEnd() {
  const monday = getWeekStart();
  const sunday = new Date(monday);
  sunday.setDate(monday.getDate() + 6);
  sunday.setHours(23, 59, 59, 999);
  return sunday;
}

/**
 * Format week range (e.g., "Jan 13 – Jan 19" or "Jan 29 – Feb 4")
 */
export function formatWeekRange() {
  const start = getWeekStart();
  const end = getWeekEnd();
  
  const startMonth = start.toLocaleDateString('en-US', { month: 'short' });
  const startDay = start.getDate();
  const endMonth = end.toLocaleDateString('en-US', { month: 'short' });
  const endDay = end.getDate();
  
  if (startMonth === endMonth) {
    return `${startMonth} ${startDay} – ${endDay}`;
  }
  return `${startMonth} ${startDay} – ${endMonth} ${endDay}`;
}

/**
 * Get weekly analytics (last 7 days)
 */
export function getWeeklyAnalytics() {
  const weekKeys = getWeekKeys();
  const startKey = weekKeys[0];
  const endKey = weekKeys[weekKeys.length - 1];
  
  const outcomes = getOutcomesForRange(startKey, endKey);
  
  const cycles = outcomes.length;
  const perfect = outcomes.filter(o => o.outcome === "perfect").length;
  const cheat = outcomes.filter(o => o.outcome === "cheat").length;
  const consistency = cycles > 0 ? Math.round((perfect / cycles) * 100) : 0;
  
  console.log("[ANALYTICS] Weekly:", { cycles, perfect, cheat, consistency, totalEvents: loadCycleEvents().length });
  
  return {
    cycles,
    perfect,
    cheat,
    consistency
  };
}

/**
 * Get daily breakdown (Monday-Sunday, current week)
 */
export function getDailyBreakdown() {
  const weekKeys = getWeekKeys();
  const dayNames = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
  
  return weekKeys.map((dateKey, index) => {
    const dayEvents = eventsForDate(dateKey);
    const outcomes = dayEvents.filter(e => e.type === "CYCLE_OUTCOME");
    
    const cycles = outcomes.length;
    const perfect = outcomes.filter(o => o.outcome === "perfect").length;
    const cheat = outcomes.filter(o => o.outcome === "cheat").length;
    const consistency = cycles > 0 ? Math.round((perfect / cycles) * 100) : 0;
    
    const isPerfectDay = cycles > 0 && cheat === 0;
    
    return {
      dateKey,
      dayName: dayNames[index], // Mon=0, Tue=1, ..., Sun=6
      cycles,
      perfect,
      cheat,
      consistency,
      isPerfectDay
    };
  });
}

/**
 * Get chart data for Insights tab
 */
export function getChartData() {
  const daily = getDailyBreakdown();
  
  return {
    cyclesPerDay: daily.map(d => ({ day: d.dayName, cycles: d.cycles })),
    consistencyTrend: daily.map(d => ({ 
      day: d.dayName, 
      consistency: d.cycles > 0 ? d.consistency : null 
    })),
    cycleQuality: daily.map(d => ({ 
      day: d.dayName, 
      perfect: d.perfect, 
      cheat: d.cheat 
    }))
  };
}