// Calculate analytics from persisted events (last 7 days)
import { base44 } from "@/api/base44Client";

/**
 * Get date range for last 7 days (local timezone)
 */
function getLast7DaysRange() {
  const end = new Date();
  end.setHours(23, 59, 59, 999);
  
  const start = new Date();
  start.setDate(start.getDate() - 6);
  start.setHours(0, 0, 0, 0);
  
  return { start, end };
}

/**
 * Filter events by last 7 days
 */
function filterLast7Days(events) {
  const { start, end } = getLast7DaysRange();
  return events.filter(e => {
    const timestamp = new Date(e.created_date);
    return timestamp >= start && timestamp <= end;
  });
}

/**
 * Get eating window analytics
 */
export async function getEatingWindowMetrics() {
  const allEvents = await base44.entities.EatingWindowEvent.list("-created_date", 100);
  const events = filterLast7Days(allEvents);
  
  if (events.length === 0) {
    return {
      avgDuration: null,
      consistency: null,
      count: 0
    };
  }
  
  const totalMinutes = events.reduce((sum, e) => sum + e.duration_minutes, 0);
  const avgMinutes = Math.round(totalMinutes / events.length);
  
  const under30Count = events.filter(e => e.duration_minutes <= 30).length;
  const consistency = Math.round((under30Count / events.length) * 100);
  
  return {
    avgDuration: `${avgMinutes} min`,
    consistency: `${consistency}%`,
    count: events.length
  };
}

/**
 * Get day fast analytics
 */
export async function getDayFastMetrics() {
  const allEvents = await base44.entities.DayFastEvent.list("-created_date", 100);
  const events = filterLast7Days(allEvents);
  
  if (events.length === 0) {
    return {
      avgDuration: null,
      consistency: null,
      count: 0
    };
  }
  
  const totalMinutes = events.reduce((sum, e) => sum + e.duration_minutes, 0);
  const avgMinutes = totalMinutes / events.length;
  const hours = Math.floor(avgMinutes / 60);
  const minutes = Math.round(avgMinutes % 60);
  
  const over3hCount = events.filter(e => e.duration_minutes >= 180).length;
  const consistency = Math.round((over3hCount / events.length) * 100);
  
  return {
    avgDuration: `${hours}h ${minutes}m`,
    consistency: `${consistency}%`,
    count: events.length
  };
}

/**
 * Get night fast analytics
 */
export async function getNightFastMetrics() {
  const allEvents = await base44.entities.NightFastEvent.list("-created_date", 100);
  const events = filterLast7Days(allEvents);
  
  if (events.length === 0) {
    return {
      avgDuration: null,
      optimalCount: 0,
      lastDuration: null,
      count: 0
    };
  }
  
  const totalMinutes = events.reduce((sum, e) => sum + e.duration_minutes, 0);
  const avgMinutes = totalMinutes / events.length;
  const hours = Math.floor(avgMinutes / 60);
  const minutes = Math.round(avgMinutes % 60);
  
  const optimalCount = events.filter(e => e.optimal_reached).length;
  
  // Get most recent night fast
  const lastEvent = events[0];
  const lastHours = Math.floor(lastEvent.duration_minutes / 60);
  const lastMinutes = Math.round(lastEvent.duration_minutes % 60);
  
  return {
    avgDuration: `${hours}h ${minutes}m`,
    optimalCount,
    lastDuration: `${lastHours}h ${lastMinutes}m`,
    count: events.length
  };
}

/**
 * Get outcome analytics
 */
export async function getOutcomeMetrics() {
  const allMealChecks = await base44.entities.MealCheckEvent.list("-created_date", 100);
  const mealChecks = filterLast7Days(allMealChecks);
  
  const perfectCount = mealChecks.filter(e => e.result === "real_simple").length;
  const cheatCount = mealChecks.filter(e => e.result === "cheat").length;
  const completedCount = mealChecks.length;
  
  return {
    perfectCycles: perfectCount,
    cheatCycles: cheatCount,
    completedCycles: completedCount
  };
}

/**
 * Get debug data for verification
 */
export async function getDebugEvents() {
  const [eating, fasts, nights, meals] = await Promise.all([
    base44.entities.EatingWindowEvent.list("-created_date", 5),
    base44.entities.DayFastEvent.list("-created_date", 5),
    base44.entities.NightFastEvent.list("-created_date", 5),
    base44.entities.MealCheckEvent.list("-created_date", 5)
  ]);
  
  return {
    eatingWindows: eating,
    dayFasts: fasts,
    nightFasts: nights,
    mealChecks: meals
  };
}