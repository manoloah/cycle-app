// Unified timer persistence system
const TIMER_STATE_KEY = "cycle-active-timer";

export function saveTimerState(timerData) {
  localStorage.setItem(TIMER_STATE_KEY, JSON.stringify(timerData));
}

export function getActiveTimer() {
  const saved = localStorage.getItem(TIMER_STATE_KEY);
  if (!saved) return null;
  
  try {
    const state = JSON.parse(saved);
    const now = Date.now();
    const remaining = state.endTime - now;
    
    return {
      ...state,
      remaining,
      isActive: remaining > 0
    };
  } catch (e) {
    console.error("Failed to parse timer state:", e);
    return null;
  }
}

export function clearTimerState() {
  localStorage.removeItem(TIMER_STATE_KEY);
}

// activeMode: "night_fast" | "eating_window" | "fasting" | "none"
export function createTimerState(activeMode, startTime, endTime, extensionMinutes = 0) {
  return {
    activeMode,
    startTime,
    endTime,
    extensionMinutes
  };
}