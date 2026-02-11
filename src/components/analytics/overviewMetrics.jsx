// Overview metrics computed from cycle_events_v1
// Eating Window, Day Fast, Extensions, Night Fast analytics

import { loadCycleEvents, getWeekKeys } from "../cycle/cycleEvents";

/**
 * Get week keys for last 7 days
 */
function getWeekRange() {
  const today = new Date();
  const dayOfWeek = today.getDay();
  const daysSinceMonday = dayOfWeek === 0 ? 6 : dayOfWeek - 1;
  
  const keys = [];
  for (let i = 0; i < 7; i++) {
    const d = new Date();
    d.setDate(today.getDate() - daysSinceMonday + i);
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    keys.push(`${year}-${month}-${day}`);
  }
  return keys;
}

/**
 * Extract eating windows from events
 */
function getEatingWindows() {
  const events = loadCycleEvents();
  const weekKeys = getWeekRange();
  const weekSet = new Set(weekKeys);
  
  // Filter eating_start events in the current week
  const eatingStarts = events.filter(e => 
    e.type === "EATING_START" && weekSet.has(e.dateKey)
  );
  
  const windows = [];
  
  for (const start of eatingStarts) {
    // Find corresponding eating_end for this cycleId
    const end = events.find(e => 
      e.type === "EATING_END" && 
      e.cycleId === start.cycleId &&
      weekSet.has(e.dateKey)
    );
    
    if (end) {
      const durationMs = end.timestamp - start.timestamp;
      windows.push({
        cycleId: start.cycleId,
        startTime: start.timestamp,
        endTime: end.timestamp,
        durationMs
      });
    }
  }
  
  return windows;
}

/**
 * Extract day fasts from events (excludes night fasts)
 */
function getDayFasts() {
  const events = loadCycleEvents();
  const weekKeys = getWeekRange();
  const weekSet = new Set(weekKeys);
  
  // Get all eating windows first
  const windows = getEatingWindows();
  
  // Sort windows by start time
  const sortedWindows = windows.sort((a, b) => a.startTime - b.startTime);
  
  const dayFasts = [];
  
  for (let i = 0; i < sortedWindows.length - 1; i++) {
    const current = sortedWindows[i];
    const next = sortedWindows[i + 1];
    
    // Fast = gap between eating windows
    const fastDurationMs = next.startTime - current.endTime;
    
    // Only count if both windows are in the week
    if (fastDurationMs > 0) {
      dayFasts.push({
        startTime: current.endTime,
        endTime: next.startTime,
        durationMs: fastDurationMs
      });
    }
  }
  
  return dayFasts;
}

/**
 * Extract night fasts from events
 */
function getNightFasts() {
  const events = loadCycleEvents();
  const weekKeys = getWeekRange();
  const weekSet = new Set(weekKeys);
  
  const nightStarts = events.filter(e => 
    e.type === "NIGHT_FAST_START" && weekSet.has(e.dateKey)
  );
  
  const nightFasts = [];
  
  for (const start of nightStarts) {
    const end = events.find(e => 
      e.type === "NIGHT_FAST_END" && 
      e.cycleId === start.cycleId &&
      weekSet.has(e.dateKey)
    );
    
    if (end) {
      const durationMs = end.timestamp - start.timestamp;
      nightFasts.push({
        cycleId: start.cycleId,
        startTime: start.timestamp,
        endTime: end.timestamp,
        durationMs
      });
    }
  }
  
  return nightFasts;
}

/**
 * Format duration in hours and minutes
 */
function formatDuration(ms) {
  const hours = Math.floor(ms / (1000 * 60 * 60));
  const minutes = Math.floor((ms % (1000 * 60 * 60)) / (1000 * 60));
  return `${hours}h ${minutes}m`;
}

/**
 * Get eating window analytics
 */
export function getEatingWindowAnalytics() {
  const windows = getEatingWindows();
  
  if (windows.length === 0) {
    return {
      avgDuration: "0 min",
      consistency: "0%"
    };
  }
  
  const totalDuration = windows.reduce((sum, w) => sum + w.durationMs, 0);
  const avgDurationMs = totalDuration / windows.length;
  const avgDurationMin = Math.round(avgDurationMs / (1000 * 60));
  
  const under30Count = windows.filter(w => w.durationMs <= 30 * 60 * 1000).length;
  const consistency = Math.round((under30Count / windows.length) * 100);
  
  return {
    avgDuration: `${avgDurationMin} min`,
    consistency: `${consistency}%`
  };
}

/**
 * Get 3-hour fasting analytics
 */
export function getDayFastAnalytics() {
  const fasts = getDayFasts();
  
  if (fasts.length === 0) {
    return {
      avgDuration: "0h 0m",
      consistency: "0%"
    };
  }
  
  const totalDuration = fasts.reduce((sum, f) => sum + f.durationMs, 0);
  const avgDurationMs = totalDuration / fasts.length;
  
  const over3hCount = fasts.filter(f => f.durationMs >= 3 * 60 * 60 * 1000).length;
  const consistency = Math.round((over3hCount / fasts.length) * 100);
  
  return {
    avgDuration: formatDuration(avgDurationMs),
    consistency: `${consistency}%`
  };
}

/**
 * Get fasting extension analytics
 */
export function getExtensionAnalytics() {
  const fasts = getDayFasts();
  
  const extensions = fasts.filter(f => f.durationMs > 3 * 60 * 60 * 1000);
  
  if (extensions.length === 0) {
    return {
      avgExtension: "0h 0m",
      count: 0
    };
  }
  
  const totalExtensionTime = extensions.reduce((sum, f) => {
    const extensionMs = f.durationMs - (3 * 60 * 60 * 1000);
    return sum + extensionMs;
  }, 0);
  
  const avgExtensionMs = totalExtensionTime / extensions.length;
  
  return {
    avgExtension: formatDuration(avgExtensionMs),
    count: extensions.length
  };
}

/**
 * Get night fast analytics
 */
export function getNightFastAnalytics() {
  const nightFasts = getNightFasts();
  
  if (nightFasts.length === 0) {
    return {
      avgDuration: "0h 0m",
      optimalCount: 0
    };
  }
  
  const totalDuration = nightFasts.reduce((sum, f) => sum + f.durationMs, 0);
  const avgDurationMs = totalDuration / nightFasts.length;
  
  const optimalCount = nightFasts.filter(f => f.durationMs >= 10 * 60 * 60 * 1000).length;
  
  return {
    avgDuration: formatDuration(avgDurationMs),
    optimalCount
  };
}

/**
 * Get rhythm balance summary
 */
export function getRhythmBalance() {
  const eating = getEatingWindowAnalytics();
  const dayFast = getDayFastAnalytics();
  const night = getNightFastAnalytics();
  
  // Return null if no data exists
  const windows = getEatingWindows();
  const fasts = getDayFasts();
  const nightFasts = getNightFasts();
  
  if (windows.length === 0 && fasts.length === 0 && nightFasts.length === 0) {
    return null;
  }
  
  let score = 0;
  
  // Check eating windows avg ≤ 30 min
  if (windows.length > 0) {
    const avgMin = parseInt(eating.avgDuration);
    if (avgMin <= 30) score++;
  }
  
  // Check day fast avg ≥ 3h
  if (fasts.length > 0) {
    const match = dayFast.avgDuration.match(/(\d+)h/);
    if (match && parseInt(match[1]) >= 3) score++;
  }
  
  // Check night fast avg ≥ 8h
  if (nightFasts.length > 0) {
    const match = night.avgDuration.match(/(\d+)h/);
    if (match && parseInt(match[1]) >= 8) score++;
  }
  
  return score >= 2 ? "Good" : "Needs attention";
}