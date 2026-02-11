/**
 * Local timezone date helpers - single source of truth
 * Prevents UTC drift and ensures correct day boundaries
 */

/**
 * Get current date in user's local timezone (no UTC conversion)
 * Returns YYYY-MM-DD format
 */
export function getTodayLocal() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/**
 * Get start of week (Monday) in local timezone
 * Week definition: Monday → Sunday
 */
export function getWeekStartLocal(date = new Date()) {
  const localDate = new Date(date);
  const day = localDate.getDay();
  const diff = day === 0 ? -6 : 1 - day; // If Sunday (0), go back 6 days, else go to Monday
  
  const weekStart = new Date(localDate);
  weekStart.setDate(localDate.getDate() + diff);
  weekStart.setHours(0, 0, 0, 0);
  
  return weekStart;
}

/**
 * Get end of week (Sunday) in local timezone
 */
export function getWeekEndLocal(date = new Date()) {
  const weekStart = getWeekStartLocal(date);
  const weekEnd = new Date(weekStart);
  weekEnd.setDate(weekStart.getDate() + 6);
  weekEnd.setHours(23, 59, 59, 999);
  
  return weekEnd;
}

/**
 * Format week range for display: "JAN 5 – JAN 11"
 */
export function formatWeekRange(weekStart, weekEnd) {
  const startStr = weekStart.toLocaleDateString("en-US", { month: "short", day: "numeric" }).toUpperCase();
  const endStr = weekEnd.toLocaleDateString("en-US", { month: "short", day: "numeric" }).toUpperCase();
  return `${startStr} – ${endStr}`;
}

/**
 * Convert log completed_at (ISO string) to local Date
 */
export function getLogDateLocal(log) {
  return new Date(log.completed_at);
}

/**
 * Check if log falls within a date range (local timezone)
 */
export function isLogInRange(log, startDate, endDate) {
  const logDate = getLogDateLocal(log);
  return logDate >= startDate && logDate <= endDate;
}

/**
 * Get array of all 7 days in the current week (Monday-Sunday)
 */
export function getCurrentWeekDays() {
  const weekStart = getWeekStartLocal();
  const days = [];
  
  for (let i = 0; i < 7; i++) {
    const day = new Date(weekStart);
    day.setDate(weekStart.getDate() + i);
    days.push(day);
  }
  
  return days;
}

/**
 * Get local date string (YYYY-MM-DD) from Date object
 */
export function getLocalDateString(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/**
 * Persist last computed date to localStorage
 */
export function saveLastComputedDate() {
  const today = getTodayLocal();
  localStorage.setItem('analytics-last-computed', today);
}

/**
 * Check if analytics need refresh (date changed)
 */
export function shouldRefreshAnalytics() {
  const today = getTodayLocal();
  const lastComputed = localStorage.getItem('analytics-last-computed');
  return !lastComputed || lastComputed !== today;
}