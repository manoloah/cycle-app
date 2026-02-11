import { useEffect, useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { base44 } from "@/api/base44Client";
import { createPageUrl } from "@/utils";
import { getActiveTimer } from "../timers/timerPersistence";
import { getSubscriptionStatus } from "../paywall/paywallUtils";

const APP_GATE_STATUS_KEY = "app-gate-status";
const HAS_ROUTED_KEY = "app-has-routed";

export function useAppRouter() {
  const navigate = useNavigate();
  const location = useLocation();
  const [appGateStatus, setAppGateStatus] = useState("loading");
  const [authStatus, setAuthStatus] = useState("loading");
  const [onboardingStatus, setOnboardingStatus] = useState("loading");
  const [entitlementStatus, setEntitlementStatus] = useState("loading");
  const [hasRouted, setHasRouted] = useState(false);
  const [initialRoute, setInitialRoute] = useState(null);

  // DISABLED: Root-level gating now handled by RootGate component
  useEffect(() => {
    console.log("[APP ROUTER] DEPRECATED - Use RootGate for initial routing");
    setAppGateStatus("ready");
    setHasRouted(true);
  }, []);

  const routeUser = async () => {
    try {
      console.log("[APP ROUTER] Starting deterministic routing flow...");
      setAppGateStatus("loading");
      setAuthStatus("loading");
      setOnboardingStatus("loading");
      setEntitlementStatus("loading");

      // Step 1: Check authentication
      console.log("[APP ROUTER] Step 1: Checking authentication...");
      let user = null;
      try {
        user = await base44.auth.me();
        setAuthStatus("authenticated");
        console.log("[APP ROUTER] ✓ User authenticated:", user.email);
      } catch {
        setAuthStatus("unauthenticated");
        console.log("[APP ROUTER] ✗ User not authenticated -> Routing to Welcome");
        setInitialRoute("Welcome");
        navigate(createPageUrl("Welcome"), { replace: true });
        setAppGateStatus("ready");
        sessionStorage.setItem(APP_GATE_STATUS_KEY, "ready");
        sessionStorage.setItem(HAS_ROUTED_KEY, "true");
        setHasRouted(true);
        return;
      }

      // Step 2: Check onboarding (persisted per user)
      console.log("[APP ROUTER] Step 2: Checking onboarding status...");
      const hasCompletedOnboarding = 
        user.onboardingCompleted === true || 
        localStorage.getItem("onboarding-complete") === "true";
      
      setOnboardingStatus(hasCompletedOnboarding ? "complete" : "incomplete");
      
      if (!hasCompletedOnboarding) {
        console.log("[APP ROUTER] ✗ Onboarding incomplete -> Routing to Onboarding");
        setInitialRoute("Onboarding");
        navigate(createPageUrl("Onboarding"), { replace: true });
        setAppGateStatus("ready");
        sessionStorage.setItem(APP_GATE_STATUS_KEY, "ready");
        sessionStorage.setItem(HAS_ROUTED_KEY, "true");
        setHasRouted(true);
        return;
      }
      console.log("[APP ROUTER] ✓ Onboarding complete");

      // Step 3: Check account setup completion
      console.log("[APP ROUTER] Step 3: Checking account setup...");
      const needsSetup = !user.full_name || !user.age;
      if (needsSetup) {
        console.log("[APP ROUTER] ✗ Account setup incomplete -> Routing to AccountSetup");
        setInitialRoute("AccountSetup");
        navigate(createPageUrl("AccountSetup"), { replace: true });
        setAppGateStatus("ready");
        sessionStorage.setItem(APP_GATE_STATUS_KEY, "ready");
        sessionStorage.setItem(HAS_ROUTED_KEY, "true");
        setHasRouted(true);
        return;
      }
      console.log("[APP ROUTER] ✓ Account setup complete");

      // Step 4: CRITICAL - Check membership gate (persistent flag)
      console.log("[APP ROUTER] Step 4: CRITICAL - Checking membership gate...");
      const hasSeenMembershipGate = localStorage.getItem("hasSeenMembershipGate") === "true";
      const subscriptionResult = getSubscriptionStatus();
      console.log("[APP ROUTER] Membership gate status:", { hasSeenMembershipGate, subscriptionResult });
      
      const hasActiveAccess = 
        subscriptionResult.status === "active" || 
        subscriptionResult.status === "trial_active";
      
      setEntitlementStatus(hasActiveAccess ? "active" : "inactive");

      // ENFORCE: Must see membership gate first, OR must have active subscription
      if (!hasSeenMembershipGate || !hasActiveAccess) {
        console.log("[APP ROUTER] ✗ MEMBERSHIP GATE ENFORCED");
        console.log("[APP ROUTER] hasSeenGate:", hasSeenMembershipGate, "hasAccess:", hasActiveAccess);
        setInitialRoute("StartMembership");
        navigate(createPageUrl("StartMembership"), { replace: true });
        setAppGateStatus("ready");
        sessionStorage.setItem(APP_GATE_STATUS_KEY, "ready");
        sessionStorage.setItem(HAS_ROUTED_KEY, "true");
        setHasRouted(true);
        return;
      }
      console.log("[APP ROUTER] ✓ Membership gate passed - Access granted");

      // Step 5: Route to Home/Day with active session check
      console.log("[APP ROUTER] Step 5: Routing to main app...");
      const activeTimer = getActiveTimer();
      
      let targetRoute = "Day";
      if (activeTimer && activeTimer.isActive) {
        if (activeTimer.activeMode === "night_fast") {
          console.log("[APP ROUTER] -> Routing to Night (active timer)");
          targetRoute = "Night";
          navigate(createPageUrl("Night"), { replace: true });
        } else {
          console.log("[APP ROUTER] -> Routing to Day (active timer)");
          navigate(createPageUrl("Day"), { replace: true });
        }
      } else {
        console.log("[APP ROUTER] -> Routing to Day (no active timer)");
        navigate(createPageUrl("Day"), { replace: true });
      }

      setInitialRoute(targetRoute);
      setAppGateStatus("ready");
      sessionStorage.setItem(APP_GATE_STATUS_KEY, "ready");
      sessionStorage.setItem(HAS_ROUTED_KEY, "true");
      setHasRouted(true);
      console.log("[APP ROUTER] Routing flow complete ✓");
      console.log("[APP ROUTER] Final state:", { 
        authStatus: "authenticated", 
        onboardingStatus: "complete", 
        entitlementStatus: hasActiveAccess ? "active" : "inactive",
        initialRoute: targetRoute
      });
    } catch (error) {
      console.error("[APP ROUTER] CRITICAL ERROR:", error);
      
      // Emergency fallback
      setInitialRoute("Welcome");
      navigate(createPageUrl("Welcome"), { replace: true });
      setAppGateStatus("ready");
      sessionStorage.setItem(APP_GATE_STATUS_KEY, "ready");
      sessionStorage.setItem(HAS_ROUTED_KEY, "true");
      setHasRouted(true);
    }
  };

  return { 
    isRouting: appGateStatus === "loading" && !hasRouted,
    appGateStatus,
    authStatus,
    onboardingStatus,
    entitlementStatus,
    initialRoute
  };
}

/**
 * Force re-routing (use only after logout, purchase, or onboarding completion)
 */
export function forceReRoute() {
  console.log("[APP ROUTER] Force re-route triggered - clearing routing state");
  sessionStorage.removeItem(APP_GATE_STATUS_KEY);
  sessionStorage.removeItem(HAS_ROUTED_KEY);
  window.location.href = "/";
}

// Export hook for root-level splash integration
export function useAppGateStatus() {
  const [appGateStatus, setAppGateStatus] = useState(() => {
    const status = sessionStorage.getItem(APP_GATE_STATUS_KEY);
    return status === "ready" ? "ready" : "loading";
  });

  useEffect(() => {
    const checkStatus = () => {
      const status = sessionStorage.getItem(APP_GATE_STATUS_KEY);
      setAppGateStatus(status === "ready" ? "ready" : "loading");
    };

    // Check immediately
    checkStatus();

    // Poll for status changes
    const interval = setInterval(checkStatus, 100);
    return () => clearInterval(interval);
  }, []);

  return appGateStatus;
}