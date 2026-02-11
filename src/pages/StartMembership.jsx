import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { getSubscriptionStatus, restorePurchases } from "../components/paywall/paywallUtils";
import PlanSelector from "../components/membership/PlanSelector";
import { useScrollBehavior } from "../components/scroll/useScrollBehavior";

// Static plan data - no API calls needed
const PLANS = {
  monthly: {
    id: "cycle_monthly_subscription",
    price: "$9.99/month",
    trial: "7-day free trial",
    savings: null
  },
  yearly: {
    id: "cycle_yearly_subscription",
    price: "$79.99/year",
    trial: null,
    savings: "Save 33%"
  }
};

export default function StartMembershipPage() {
  const navigate = useNavigate();
  const [selectedPlan, setSelectedPlan] = useState("monthly");
  const [isProcessing, setIsProcessing] = useState(false);
  const [isRestoring, setIsRestoring] = useState(false);
  const [checkingAccess, setCheckingAccess] = useState(true);
  
  // Always scroll to top on Membership
  useScrollBehavior("scrollToTop");

  // CRITICAL: Check access on mount - redirect if active subscription exists
  useEffect(() => {
    const checkAccess = async () => {
      console.log("[MEMBERSHIP] Checking subscription status on mount...");
      try {
        const subscriptionResult = getSubscriptionStatus();
        console.log("[MEMBERSHIP] Subscription status:", subscriptionResult);
        
        const hasAccess = 
          subscriptionResult.status === "active" || 
          subscriptionResult.status === "trial_active";
        
        if (hasAccess) {
          console.log("[MEMBERSHIP] Active subscription detected -> Redirecting to Day");
          navigate(createPageUrl("Day"), { replace: true });
        } else {
          console.log("[MEMBERSHIP] No active subscription -> Showing paywall");
        }
      } catch (error) {
        console.error("[MEMBERSHIP] Access check failed:", error);
      } finally {
        setCheckingAccess(false);
      }
    };
    
    checkAccess();
  }, [navigate]);

  // Prevent back navigation to premium areas when inactive
  useEffect(() => {
    const handlePopState = (event) => {
      const subscriptionResult = getSubscriptionStatus();
      const hasAccess = 
        subscriptionResult.status === "active" || 
        subscriptionResult.status === "trial_active";
      
      if (!hasAccess) {
        console.log("[MEMBERSHIP] Back navigation blocked - subscription inactive");
        event.preventDefault();
        window.history.pushState(null, "", window.location.href);
      }
    };
    
    window.history.pushState(null, "", window.location.href);
    window.addEventListener("popstate", handlePopState);
    
    return () => {
      window.removeEventListener("popstate", handlePopState);
    };
  }, []);

  // Lightweight plan selection - UI state only
  const handlePlanSelect = (plan) => {
    setSelectedPlan(plan);
    if (navigator.vibrate) {
      navigator.vibrate(5);
    }
  };

  const handlePurchase = async () => {
    console.log("[MEMBERSHIP] Purchase initiated for plan:", selectedPlan);
    setIsProcessing(true);
    
    try {
      // Simulate processing delay
      await new Promise(resolve => setTimeout(resolve, 1500));
      
      // TODO: Integrate with Apple StoreKit
      // const productId = PLANS[selectedPlan].id;
      // const result = await Purchases.purchaseProduct(productId);
      // if (result) {
      //   navigate(createPageUrl("SubscriptionSuccess"), { replace: true });
      // }
      
      // SIMULATION: Activate subscription
      console.log("[MEMBERSHIP] Simulating successful purchase...");
      const settings = JSON.parse(localStorage.getItem("cycle-settings") || "{}");
      settings.isPremium = true;
      localStorage.setItem("cycle-settings", JSON.stringify(settings));
      localStorage.removeItem("trial-start");

      // CRITICAL: Set membership gate flag
      localStorage.setItem("hasSeenMembershipGate", "true");
      console.log("[MEMBERSHIP] Membership gate flag set");

      // Re-check subscription status
      const newStatus = getSubscriptionStatus();
      console.log("[MEMBERSHIP] Post-purchase subscription status:", newStatus);

      // Clear routing state to allow re-entry to app
      sessionStorage.removeItem("app-gate-status");
      sessionStorage.removeItem("app-has-routed");

      // Route to success screen
      console.log("[MEMBERSHIP] Purchase successful -> Routing to SubscriptionSuccess");
      navigate(createPageUrl("SubscriptionSuccess"), { replace: true });
    } catch (error) {
      console.error("[MEMBERSHIP] Purchase error:", error);
      alert("Unable to complete purchase. Please try again.");
    } finally {
      setIsProcessing(false);
    }
  };

  const handleRestorePurchases = async () => {
    console.log("[MEMBERSHIP] Restore purchases initiated...");
    setIsRestoring(true);
    
    try {
      const result = await restorePurchases();
      console.log("[MEMBERSHIP] Restore result:", result);
      
      if (result.success) {
        // CRITICAL: Set membership gate flag
        localStorage.setItem("hasSeenMembershipGate", "true");
        console.log("[MEMBERSHIP] Membership gate flag set (restore)");

        alert("Subscription restored successfully!");
        // Re-check and navigate if active
        if (result.newStatus.status === "active" || result.newStatus.status === "trial_active") {
          console.log("[MEMBERSHIP] Active subscription restored -> Forcing re-route");
          // Clear routing state and reload
          sessionStorage.removeItem("app-gate-status");
          sessionStorage.removeItem("app-has-routed");
          window.location.href = "/";
        }
      } else {
        alert(result.message || "No active subscriptions found");
      }
    } catch (error) {
      console.error("[MEMBERSHIP] Restore failed:", error);
      alert("Failed to restore purchases. Please try again.");
    } finally {
      setIsRestoring(false);
    }
  };

  // Show loading state while checking access
  if (checkingAccess) {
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

  return (
    <>
      <div 
        style={{ 
          height: "100vh",
          display: "flex",
          flexDirection: "column",
          background: "linear-gradient(180deg, #F4F7FB 0%, #EEF3F8 100%)",
          overflow: "hidden",
          position: "fixed",
          width: "100%",
          top: 0,
          left: 0
        }}
      >
        {/* Header */}
        <div style={{ paddingTop: "24px", paddingBottom: "4px", textAlign: "center", flexShrink: 0 }}>
          <h1 
            className="font-outfit"
            style={{ 
              fontSize: "24px",
              fontWeight: 700,
              letterSpacing: "-0.01em",
              color: "#1A1A1A"
            }}
          >
            CYCLE
          </h1>
        </div>

        {/* Hero Section */}
        <div style={{ 
          flex: 1, 
          display: "flex", 
          flexDirection: "column", 
          justifyContent: "center", 
          alignItems: "center",
          padding: "0 24px",
          minHeight: 0
        }}>
          {/* Headline */}
          <h2 
            className="font-outfit text-center"
            style={{ 
              fontSize: "32px",
              fontWeight: 700,
              color: "#1A1D21",
              lineHeight: "1.1",
              marginBottom: "12px",
              opacity: 0,
              animation: "fadeSlideUp 350ms ease-out forwards",
              animationDelay: "0ms"
            }}
          >
            Become part of the rhythm
          </h2>
          
          {/* Subtext */}
          <p 
            className="font-inter text-center"
            style={{ 
              fontSize: "15px",
              color: "#374151",
              lineHeight: "1.4",
              maxWidth: "300px",
              marginBottom: "40px",
              opacity: 0,
              animation: "fadeSlideUp 350ms ease-out forwards",
              animationDelay: "100ms"
            }}
          >
            Full access to your personalized energy system.
          </p>

          {/* Plan Selector */}
          <div 
            style={{
              marginBottom: "28px",
              opacity: 0,
              animation: "fadeSlideUp 350ms ease-out forwards",
              animationDelay: "200ms"
            }}
          >
            <PlanSelector
              selectedPlan={selectedPlan}
              onSelect={handlePlanSelect}
              plans={PLANS}
            />
          </div>
        </div>

        {/* CTA Section - Above Bottom Nav */}
        <div style={{ padding: "0 24px", marginBottom: "100px", flexShrink: 0 }}>
          <div style={{
            opacity: 0,
            animation: "fadeSlideUp 350ms ease-out forwards",
            animationDelay: "300ms"
          }}>

            {/* Primary Button */}
            <button
              onClick={handlePurchase}
              disabled={isProcessing}
              className="w-full font-outfit transition-all duration-120 ease-out active:scale-105"
              style={{
                height: "54px",
                borderRadius: "22px",
                backgroundColor: isProcessing ? "#7A98BA" : "#2E4A70",
                color: "#FFFFFF",
                fontSize: "15px",
                fontWeight: 600,
                border: "none",
                cursor: isProcessing ? "not-allowed" : "pointer",
                boxShadow: "0 8px 18px rgba(46,74,112,0.25)",
                marginBottom: "12px",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                gap: "8px"
              }}
            >
              {isProcessing ? (
                <>
                  <div className="spinner" />
                  Connecting to Apple…
                </>
              ) : (
                selectedPlan === "monthly" ? "Start 7-Day Free Trial" : "Subscribe Now"
              )}
            </button>

            {/* Subscription Terms */}
            <p 
              className="font-inter text-center"
              style={{
                fontSize: "11px",
                color: "#9CA3AF",
                lineHeight: "1.4",
                marginBottom: "12px"
              }}
            >
              {selectedPlan === "monthly" 
                ? "Then $9.99/month. "
                : "Then $79.99/year. "}
              Auto-renewable subscription. Cancel anytime in Settings.
            </p>

            {/* Restore Purchases */}
            <button
              onClick={handleRestorePurchases}
              disabled={isRestoring}
              className="w-full font-inter transition-all duration-120"
              style={{
                padding: "12px",
                fontSize: "13px",
                fontWeight: 500,
                color: "#2E4A70",
                background: "none",
                border: "none",
                cursor: isRestoring ? "not-allowed" : "pointer",
                opacity: isRestoring ? 0.5 : 1,
                marginBottom: "12px"
              }}
            >
              {isRestoring ? "Restoring..." : "Restore Purchases"}
            </button>

            {/* Terms & Privacy Links */}
            <div 
              className="flex justify-center gap-3"
              style={{
                fontSize: "11px",
                color: "#9CA3AF"
              }}
            >
              <a 
                href="https://www.cycleapp.com/terms" 
                target="_blank" 
                rel="noopener noreferrer"
                className="font-inter underline"
                style={{ color: "#9CA3AF" }}
              >
                Terms of Service
              </a>
              <span>•</span>
              <a 
                href="https://www.cycleapp.com/privacy" 
                target="_blank" 
                rel="noopener noreferrer"
                className="font-inter underline"
                style={{ color: "#9CA3AF" }}
              >
                Privacy Policy
              </a>
            </div>
            </div>
            </div>
            </div>

      {/* Hide bottom navigation */}
      <style>{`
        nav { display: none !important; }
        
        @keyframes fadeSlideUp {
          from {
            opacity: 0;
            transform: translateY(12px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        @keyframes fadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }



        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }

        .active\\:scale-105:active {
          transform: scale(1.05);
        }

        .plan-selector:active {
          transform: scale(0.98);
        }

        .spinner {
          width: 16px;
          height: 16px;
          border: 2px solid rgba(255,255,255,0.3);
          border-top-color: #FFFFFF;
          border-radius: 50%;
          animation: spin 0.8s linear infinite;
        }
      `}</style>
    </>
  );
}