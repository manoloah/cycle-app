import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { base44 } from "@/api/base44Client";
import { createPageUrl } from "@/utils";
import { getSubscriptionStatus } from "../components/paywall/paywallUtils";

export default function RootGate() {
  const navigate = useNavigate();
  const [checking, setChecking] = useState(true);

  useEffect(() => {
    // Defer routing logic to ensure splash renders first
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        checkAndRoute();
      });
    });
  }, []);

  const checkAndRoute = async () => {
    try {
      console.log("[ROOT GATE] Starting routing flow...");

      // Step 1: Check authentication
      let user = null;
      try {
        user = await base44.auth.me();
        console.log("[ROOT GATE] ✓ Authenticated:", user.email);
      } catch {
        console.log("[ROOT GATE] ✗ Not authenticated -> Routing to Welcome");
        navigate(createPageUrl("Welcome"), { replace: true });
        return;
      }

      // Step 2: Check account setup (profile completion)
      const needsAccountSetup = !user.full_name || !user.age;
      if (needsAccountSetup) {
        console.log("[ROOT GATE] ✗ Profile incomplete -> Routing to AccountSetup");
        navigate(createPageUrl("AccountSetup"), { replace: true });
        return;
      }
      console.log("[ROOT GATE] ✓ Profile complete");

      // Step 3: Check onboarding
      const hasCompletedOnboarding = 
        user.onboardingCompleted === true || 
        localStorage.getItem("onboarding-complete") === "true";
      
      if (!hasCompletedOnboarding) {
        console.log("[ROOT GATE] ✗ Onboarding incomplete -> Routing to Onboarding");
        navigate(createPageUrl("Onboarding"), { replace: true });
        return;
      }
      console.log("[ROOT GATE] ✓ Onboarding complete");

      // Step 4: Check subscription (DENY-BY-DEFAULT)
      console.log("[ROOT GATE] Verifying subscription...");
      
      let hasActiveSubscription = false;
      
      try {
        const subscriptionResult = getSubscriptionStatus();
        console.log("[ROOT GATE] Subscription status:", subscriptionResult);
        
        if (subscriptionResult && 
            (subscriptionResult.status === "active" || subscriptionResult.status === "trial_active")) {
          hasActiveSubscription = true;
          console.log("[ROOT GATE] ✓ Active subscription verified");
        } else {
          console.log("[ROOT GATE] ✗ No active subscription");
        }
      } catch (error) {
        console.error("[ROOT GATE] Subscription check failed:", error);
        hasActiveSubscription = false;
      }

      if (!hasActiveSubscription) {
        console.log("[ROOT GATE] -> Routing to StartMembership");
        navigate(createPageUrl("StartMembership"), { replace: true });
        return;
      }

      // Step 5: All checks passed - route to main app
      console.log("[ROOT GATE] ✅ All checks passed -> Routing to Day");
      navigate(createPageUrl("Day"), { replace: true });

    } catch (error) {
      console.error("[ROOT GATE] CRITICAL ERROR:", error);
      navigate(createPageUrl("Welcome"), { replace: true });
    }
  };

  return (
    <div 
      style={{ 
        height: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: "linear-gradient(180deg, #F4F7FB 0%, #EEF3F8 100%)"
      }}
    >
      <div className="text-center">
        <div 
          className="animate-spin rounded-full h-10 w-10 border-b-2 mx-auto mb-3"
          style={{ borderColor: "#2E4A70" }}
        />
        <p className="font-inter" style={{ fontSize: "13px", color: "#6B7280" }}>
          Loading...
        </p>
      </div>
    </div>
  );
}