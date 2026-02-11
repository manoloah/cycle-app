// Unified session management with persistence
const ACTIVE_SESSION_KEY = "cycle-active-session";

export const SessionType = {
  EATING_30: "EATING_30",
  FASTING_3H: "FASTING_3H",
  NIGHT_FAST: "NIGHT_FAST"
};

export const SessionStatus = {
  ACTIVE: "ACTIVE",
  ENDED_WAITING: "ENDED_WAITING",
  CANCELED: "CANCELED"
};

// Priority order (highest to lowest)
const SESSION_PRIORITY = {
  NIGHT_FAST: 3,
  FASTING_3H: 2,
  EATING_30: 1
};

export function createSession(sessionType, startAt, endAt, cycleId = null, extensionUsed = false) {
  const session = {
    sessionType,
    status: SessionStatus.ACTIVE,
    startAt,
    endAt,
    cycleId: cycleId || `cycle-${Date.now()}`,
    extensionUsed,
    createdAt: Date.now()
  };
  
  localStorage.setItem(ACTIVE_SESSION_KEY, JSON.stringify(session));
  return session;
}

export function getActiveSession() {
  const saved = localStorage.getItem(ACTIVE_SESSION_KEY);
  if (!saved) return null;
  
  try {
    const session = JSON.parse(saved);
    const now = Date.now();
    const remainingTime = session.endAt - now;
    
    return {
      ...session,
      remainingTime,
      isActive: session.status === SessionStatus.ACTIVE && remainingTime > 0
    };
  } catch (e) {
    console.error("Failed to parse active session:", e);
    return null;
  }
}

export function updateSessionStatus(status) {
  const session = getActiveSession();
  if (!session) return null;
  
  const updated = { ...session, status };
  localStorage.setItem(ACTIVE_SESSION_KEY, JSON.stringify(updated));
  return updated;
}

export function extendSession(additionalMinutes) {
  const session = getActiveSession();
  if (!session || session.sessionType !== SessionType.FASTING_3H) return null;
  
  const updated = {
    ...session,
    endAt: session.endAt + (additionalMinutes * 60 * 1000),
    extensionUsed: true
  };
  
  localStorage.setItem(ACTIVE_SESSION_KEY, JSON.stringify(updated));
  return updated;
}

export function clearSession() {
  localStorage.removeItem(ACTIVE_SESSION_KEY);
}

export function hasActiveOrWaitingSession() {
  const session = getActiveSession();
  return session && (session.status === SessionStatus.ACTIVE || session.status === SessionStatus.ENDED_WAITING);
}

export function getHighestPrioritySession() {
  const session = getActiveSession();
  if (!session) return null;
  
  // Only return if ACTIVE or ENDED_WAITING
  if (session.status === SessionStatus.ACTIVE || session.status === SessionStatus.ENDED_WAITING) {
    return session;
  }
  
  return null;
}

export function canStartNewSession() {
  return !hasActiveOrWaitingSession();
}

export function getSessionPriority(sessionType) {
  return SESSION_PRIORITY[sessionType] || 0;
}