// Utility functions for managing name prompt dismissal

const STORAGE_KEY = "name-prompt-dismissed";

export function shouldShowNamePrompt(userName) {
  // Don't show if user already has a name
  if (userName && userName.trim()) {
    return false;
  }

  const dismissalData = localStorage.getItem(STORAGE_KEY);
  if (!dismissalData) {
    return true;
  }

  try {
    const { timestamp, count } = JSON.parse(dismissalData);
    const now = Date.now();
    const hoursSinceDismissal = (now - timestamp) / (1000 * 60 * 60);

    // First dismissal: wait 24 hours
    if (count === 1 && hoursSinceDismissal < 24) {
      return false;
    }

    // Second+ dismissal: wait 7 days
    if (count >= 2 && hoursSinceDismissal < 24 * 7) {
      return false;
    }

    return true;
  } catch {
    return true;
  }
}

export function recordNamePromptDismissal() {
  const dismissalData = localStorage.getItem(STORAGE_KEY);
  let count = 1;

  if (dismissalData) {
    try {
      const existing = JSON.parse(dismissalData);
      count = (existing.count || 0) + 1;
    } catch {
      count = 1;
    }
  }

  localStorage.setItem(STORAGE_KEY, JSON.stringify({
    timestamp: Date.now(),
    count
  }));
}

export function clearNamePromptDismissal() {
  localStorage.removeItem(STORAGE_KEY);
}