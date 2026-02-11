// Single source of truth for all cycle tracking
// Analytics reads ONLY from this

const STORAGE_KEY = "cycle_events_v1";

/**
 * Get local date key YYYY-MM-DD
 */
export function getDateKey(timestamp = Date.now()) {
  const d = new Date(timestamp);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

/**
 * Load all cycle events
 */
export function loadCycleEvents() {
  try {
    const data = localStorage.getItem(STORAGE_KEY);
    return data ? JSON.parse(data) : [];
  } catch (e) {
    console.error("[CYCLE EVENTS] Load failed:", e);
    return [];
  }
}

/**
 * Append a cycle event
 */
export function appendCycleEvent(event) {
  const events = loadCycleEvents();
  
  const newEvent = {
    id: `evt_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`,
    ts: Date.now(),
    dateKey: getDateKey(),
    ...event
  };
  
  events.push(newEvent);
  
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(events));
    console.log("[CYCLE EVENTS] Appended:", newEvent);
    
    // Debug: show last 3 events
    const recent = events.slice(-3);
    console.log("[CYCLE EVENTS] Last 3:", recent);
  } catch (e) {
    console.error("[CYCLE EVENTS] Save failed:", e);
  }
  
  return newEvent;
}

/**
 * Get last 7 date keys (including today)
 */
export function getWeekKeys() {
  const keys = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    keys.push(getDateKey(d.getTime()));
  }
  return keys;
}

/**
 * Get events for a specific date
 */
export function eventsForDate(dateKey) {
  const events = loadCycleEvents();
  return events.filter(e => e.dateKey === dateKey);
}

/**
 * Get all CYCLE_OUTCOME events for a date range
 */
export function getOutcomesForRange(startKey, endKey) {
  const events = loadCycleEvents();
  return events.filter(e => 
    e.type === "CYCLE_OUTCOME" && 
    e.dateKey >= startKey && 
    e.dateKey <= endKey
  );
}

/**
 * Clear all events (for testing)
 */
export function clearCycleEvents() {
  localStorage.removeItem(STORAGE_KEY);
  console.log("[CYCLE EVENTS] Cleared");
}