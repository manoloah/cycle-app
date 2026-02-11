// Paywall utility functions - HARD LOCKED
// ONLY active subscription or trial grants access - no manual unlocks

/**
 * Centralized subscription gate check - HARD LOCKED
 * Returns: { status: "active" | "trial_active" | "inactive", details: {...} }
 */
export function getSubscriptionStatus() {
  console.log("[PAYWALL] Checking subscription status (HARD LOCKED)...");
  
  // Check trial - ONLY valid source of trial status
  const trialStart = localStorage.getItem("trial-start");
  if (trialStart) {
    const trialStartTime = parseInt(trialStart);
    const now = Date.now();
    const daysPassed = Math.floor((now - trialStartTime) / (1000 * 60 * 60 * 24));
    const trialDaysRemaining = Math.max(0, 7 - daysPassed);
    
    if (trialDaysRemaining > 0) {
      console.log(`[PAYWALL] Trial ACTIVE: ${trialDaysRemaining} days remaining`);
      return {
        status: "trial_active",
        details: { trialDaysRemaining }
      };
    }
  }
  
  // Check subscription - ONLY set by Apple StoreKit purchase flow
  const settings = localStorage.getItem("cycle-settings");
  if (settings) {
    try {
      const parsed = JSON.parse(settings);
      if (parsed.isPremium === true) {
        console.log("[PAYWALL] Subscription ACTIVE");
        return {
          status: "active",
          details: { isPremium: true }
        };
      }
    } catch (error) {
      console.error("[PAYWALL] Settings parse error:", error);
    }
  }
  
  // DENY BY DEFAULT - No active subscription
  console.log("[PAYWALL] Access DENIED - No active subscription");
  return {
    status: "inactive",
    details: { trialDaysRemaining: 0, isPremium: false }
  };
}

// Legacy helpers - preserved for backward compatibility
export function getTrialDaysRemaining() {
  const result = getSubscriptionStatus();
  return result.details.trialDaysRemaining ?? null;
}

export function hasProAccess() {
  const result = getSubscriptionStatus();
  return result.status === "active" || result.status === "trial_active";
}

export function hasAppAccess() {
  const result = getSubscriptionStatus();
  return result.status === "active" || result.status === "trial_active";
}

export function isAppLocked() {
  return !hasAppAccess();
}

/**
 * Restores purchases and re-checks subscription
 * Returns: { success: boolean, message: string, newStatus: {...} }
 */
export async function restorePurchases() {
  console.log("[SUBSCRIPTION GATE] Restore purchases triggered");
  
  try {
    // TODO: Integrate with RevenueCat Purchases.restorePurchases()
    // For now, just re-check current status
    
    const currentStatus = getSubscriptionStatus();
    
    if (currentStatus.status === "active" || currentStatus.status === "trial_active") {
      return {
        success: true,
        message: "Subscription restored successfully",
        newStatus: currentStatus
      };
    }
    
    return {
      success: false,
      message: "No active subscriptions found",
      newStatus: currentStatus
    };
  } catch (error) {
    console.error("[SUBSCRIPTION GATE] Restore purchases failed:", error);
    return {
      success: false,
      message: "Failed to restore purchases",
      newStatus: getSubscriptionStatus()
    };
  }
}