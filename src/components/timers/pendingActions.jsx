// Persistent pending action storage
const STORAGE_KEY = "pending_action_v1";

// Generate simple unique ID without uuid dependency
function generateId() {
  return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
}

/**
 * Get current pending action
 */
export function getPendingAction() {
  const stored = localStorage.getItem(STORAGE_KEY);
  if (!stored) return null;
  
  try {
    return JSON.parse(stored);
  } catch {
    return null;
  }
}

/**
 * Set pending action
 */
export function setPendingAction(kind, cycleId, payload = {}) {
  const now = Date.now();
  const action = {
    id: generateId(),
    createdAtMs: now,
    deadlineMs: now + 10 * 60 * 1000, // 10 minutes
    kind,
    cycleId,
    resolved: false,
    payload
  };
  
  localStorage.setItem(STORAGE_KEY, JSON.stringify(action));
  console.log("[PENDING ACTION] Set:", kind, "deadline:", new Date(action.deadlineMs).toISOString());
  return action;
}

/**
 * Clear pending action
 */
export function clearPendingAction() {
  localStorage.removeItem(STORAGE_KEY);
  console.log("[PENDING ACTION] Cleared");
}

/**
 * Mark pending action as resolved
 */
export function markPendingResolved() {
  const pending = getPendingAction();
  if (pending) {
    pending.resolved = true;
    localStorage.setItem(STORAGE_KEY, JSON.stringify(pending));
    console.log("[PENDING ACTION] Marked resolved:", pending.kind);
  }
}

/**
 * Get remaining time in ms
 */
export function getRemainingTime(pending) {
  if (!pending) return 0;
  return Math.max(0, pending.deadlineMs - Date.now());
}

/**
 * Format remaining time as MM:SS
 */
export function formatRemainingTime(remainingMs) {
  const totalSeconds = Math.floor(remainingMs / 1000);
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${minutes}:${seconds.toString().padStart(2, '0')}`;
}