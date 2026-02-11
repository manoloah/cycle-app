// Single source of truth for cycle data
// All analytics and history read from this store

const STORAGE_KEY = "cycleRecords";

/**
 * Canonical day key generator - use this everywhere
 * @param {number} timestamp - Unix timestamp in ms
 * @returns {string} "YYYY-MM-DD" in local timezone
 */
export function getDayKey(timestamp) {
  const date = new Date(timestamp);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/**
 * Get all cycle records
 * @returns {Array} Array of cycle records
 */
export function getCycleRecords() {
  try {
    const data = localStorage.getItem(STORAGE_KEY);
    return data ? JSON.parse(data) : [];
  } catch (error) {
    console.error("Failed to load cycle records:", error);
    return [];
  }
}

/**
 * Save a cycle record
 * @param {Object} record - Cycle record object
 */
export function saveCycleRecord(record) {
  const records = getCycleRecords();
  
  // Generate ID if not present
  if (!record.id) {
    record.id = `cycle_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }
  
  // Ensure dayKey is set based on startEatingAt
  if (!record.dayKey && record.startEatingAt) {
    record.dayKey = getDayKey(record.startEatingAt);
  }
  
  records.push(record);
  
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(records));
    console.log("[CYCLE RECORDS] Saved record:", record);
  } catch (error) {
    console.error("Failed to save cycle record:", error);
  }
}

/**
 * Get records for a specific date range
 * @param {string} startDate - "YYYY-MM-DD"
 * @param {string} endDate - "YYYY-MM-DD"
 * @returns {Array} Filtered records
 */
export function getRecordsByDateRange(startDate, endDate) {
  const records = getCycleRecords();
  return records.filter(r => r.dayKey >= startDate && r.dayKey <= endDate);
}

/**
 * Get records for a specific day
 * @param {string} dayKey - "YYYY-MM-DD"
 * @returns {Array} Records for that day
 */
export function getRecordsForDay(dayKey) {
  const records = getCycleRecords();
  return records.filter(r => r.dayKey === dayKey);
}

/**
 * Clear all cycle records (for testing/reset)
 */
export function clearCycleRecords() {
  localStorage.removeItem(STORAGE_KEY);
}