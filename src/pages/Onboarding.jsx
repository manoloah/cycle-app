import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { createPageUrl } from "@/utils";

export default function OnboardingPage() {
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [transitioning, setTransitioning] = useState(false);

  const completeOnboarding = async () => {
    console.log("[ONBOARDING] Completing onboarding...");
    
    // Persist to both localStorage and user profile
    localStorage.setItem("onboarding-complete", "true");
    
    try {
      await base44.auth.updateMe({ onboardingCompleted: true });
      console.log("[ONBOARDING] ✓ Onboarding marked complete in user profile");
    } catch (error) {
      console.error("[ONBOARDING] Failed to persist onboarding status:", error);
    }
    
    // CRITICAL: Ensure membership gate is NOT bypassed
    // Remove flag to force re-check on next launch
    localStorage.removeItem("hasSeenMembershipGate");
    
    // Clear routing state to force re-evaluation
    sessionStorage.removeItem("app-gate-status");
    sessionStorage.removeItem("app-has-routed");
    
    console.log("[ONBOARDING] Navigating to AccountSetup (Membership gate will follow)");
    navigate(createPageUrl("AccountSetup"), { replace: true });
  };

  const nextStep = () => {
    setTransitioning(true);
    setTimeout(() => {
      if (step < 5) {
        setStep(step + 1);
      } else {
        completeOnboarding();
      }
      setTransitioning(false);
    }, 250);
  };



  return (
    <div 
      style={{ 
        height: "100vh",
        display: "flex",
        flexDirection: "column",
        background: "#FDFCFA",
        overflow: "hidden",
        position: "fixed",
        width: "100%",
        top: 0,
        left: 0
      }}
    >
      {/* Subtle animated gradient overlay */}
      <div 
        style={{
          position: "absolute",
          inset: 0,
          background: "radial-gradient(circle at 50% 30%, rgba(46,74,112,0.03) 0%, transparent 70%)",
          transform: transitioning ? "translateY(-10px)" : "translateY(0)",
          opacity: transitioning ? 0.5 : 1,
          transition: "transform 350ms ease-out, opacity 350ms ease-out",
          pointerEvents: "none"
        }}
      />
      {/* CYCLE Title at Top - Only on Welcome Screen */}
      {step === 1 && (
        <div style={{ paddingTop: "28px", paddingBottom: "0", textAlign: "center" }}>
          <h1 
            className="font-outfit"
            style={{ 
              fontSize: "30px",
              fontWeight: 700,
              letterSpacing: "-0.01em",
              color: "#2E4A70"
            }}
          >
            CYCLE
          </h1>
        </div>
      )}

      <div 
        key={step}
        style={{ 
          flex: 1,
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: step === 1 ? "0 32px 48px" : "80px 32px 48px",
          animation: "fadeSlideIn 500ms cubic-bezier(0.34, 1.56, 0.64, 1)",
          opacity: 1
        }}
      >
        {/* Content Area */}
        <div style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "center", alignItems: "center" }}>
          
          {/* Screen 1: Welcome to CYCLE */}
          {step === 1 && (
            <div style={{ textAlign: "center", maxWidth: "340px" }}>
              <h1 
                className="font-outfit"
                style={{ 
                  fontSize: "32px",
                  fontWeight: 700,
                  color: "#1A1D21",
                  letterSpacing: "-0.02em",
                  marginBottom: "16px",
                  lineHeight: "1.2"
                }}
              >
                Welcome
              </h1>
              <p 
                className="font-inter"
                style={{ 
                  fontSize: "16px",
                  color: "#6B7280",
                  lineHeight: "1.5"
                }}
              >
                A simple way to use time and real food to manage your body's energy — without counting calories.
              </p>
            </div>
          )}

          {/* Screen 2: 30-minute eating window */}
          {step === 2 && (
            <div style={{ textAlign: "center", maxWidth: "320px" }}>
              <div 
                style={{ 
                  width: "80px",
                  height: "80px",
                  borderRadius: "40px",
                  backgroundColor: "#2E4A7015",
                  margin: "0 auto 32px",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center"
                }}
              >
                <span className="font-outfit" style={{ fontSize: "36px", fontWeight: 700, color: "#2E4A70" }}>
                  30
                </span>
              </div>
              <h2 
                className="font-outfit"
                style={{ 
                  fontSize: "28px",
                  fontWeight: 700,
                  color: "#1A1D21",
                  letterSpacing: "-0.02em",
                  marginBottom: "16px",
                  lineHeight: "1.2"
                }}
              >
                30-minute eating window
              </h2>
              <p 
                className="font-inter"
                style={{ 
                  fontSize: "16px",
                  color: "#6B7280",
                  lineHeight: "1.5"
                }}
              >
                Eat real food for 30 minutes.
                There is no calorie counting and no portion limits during this window.
                When time ends, the window closes.
              </p>
            </div>
          )}

          {/* Screen 3: Eat → Fast → Repeat */}
          {step === 3 && (
            <div style={{ textAlign: "center", maxWidth: "320px" }}>
              <div 
                style={{ 
                  width: "80px",
                  height: "80px",
                  borderRadius: "40px",
                  backgroundColor: "#2E4A7015",
                  margin: "0 auto 32px",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center"
                }}
              >
                <span className="font-outfit" style={{ fontSize: "36px", fontWeight: 700, color: "#2E4A70" }}>
                  3h
                </span>
              </div>
              <h2 
                className="font-outfit"
                style={{ 
                  fontSize: "28px",
                  fontWeight: 700,
                  color: "#1A1D21",
                  letterSpacing: "-0.02em",
                  marginBottom: "16px",
                  lineHeight: "1.2"
                }}
              >
                Eat → Fast → Repeat
              </h2>
              <p 
                className="font-inter"
                style={{ 
                  fontSize: "16px",
                  color: "#6B7280",
                  lineHeight: "1.5"
                }}
              >
                After you eat, fast for 3 hours.
                The fast is strict: no snacking, no sipping coffee, no chewing gum — only water.
                When 3 hours end, you may eat again.
              </p>
            </div>
          )}

          {/* Screen 4: Night Fast */}
          {step === 4 && (
            <div style={{ textAlign: "center", maxWidth: "320px" }}>
              <div 
                style={{ 
                  width: "80px",
                  height: "80px",
                  borderRadius: "40px",
                  backgroundColor: "#1A1D2115",
                  margin: "0 auto 32px",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center"
                }}
              >
                <span className="font-outfit" style={{ fontSize: "36px", fontWeight: 700, color: "#1A1D21" }}>
                  ☾
                </span>
              </div>
              <h2 
                className="font-outfit"
                style={{ 
                  fontSize: "28px",
                  fontWeight: 700,
                  color: "#1A1D21",
                  letterSpacing: "-0.02em",
                  marginBottom: "16px",
                  lineHeight: "1.2"
                }}
              >
                Night Fast
              </h2>
              <p 
                className="font-inter"
                style={{ 
                  fontSize: "16px",
                  color: "#6B7280",
                  lineHeight: "1.5"
                }}
              >
                Give your body an overnight break from food.
                This resets your energy and improves tomorrow's cycles.
              </p>
            </div>
          )}

          {/* Screen 5: Track what matters */}
          {step === 5 && (
            <div style={{ textAlign: "center", maxWidth: "340px" }}>
              <div 
                style={{ 
                  width: "80px",
                  height: "80px",
                  borderRadius: "40px",
                  backgroundColor: "#2E4A7015",
                  margin: "0 auto 32px",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center"
                }}
              >
                <span style={{ fontSize: "40px" }}>✓</span>
              </div>
              <h2 
                className="font-outfit"
                style={{ 
                  fontSize: "28px",
                  fontWeight: 700,
                  color: "#1A1D21",
                  letterSpacing: "-0.02em",
                  marginBottom: "16px",
                  lineHeight: "1.2"
                }}
              >
                Track what matters
              </h2>
              <p 
                className="font-inter"
                style={{ 
                  fontSize: "16px",
                  color: "#6B7280",
                  lineHeight: "1.5"
                }}
              >
                Follow your cycles and track your energy.
                Do one cheat meal per week — enjoy it fully, then return to perfect cycles.
              </p>
            </div>
          )}

        </div>

        {/* Button + Progress dots */}
        <div style={{ flexShrink: 0 }}>
          <button
            onClick={nextStep}
            className="w-full font-outfit transition-all duration-120 active:scale-105 mb-5"
            style={{
              height: "56px",
              borderRadius: "28px",
              backgroundColor: "#2E4A70",
              color: "#FFFFFF",
              fontSize: "17px",
              fontWeight: 600,
              border: "none",
              cursor: "pointer",
              boxShadow: "0 4px 16px rgba(46,74,112,0.25)"
            }}
          >
            {step === 1 ? "Get Started" : step === 5 ? "Continue" : "Next"}
          </button>

          {/* Progress dots */}
          <div style={{ display: "flex", justifyContent: "center", gap: "8px" }}>
            {[1, 2, 3, 4, 5].map((s) => (
              <div
                key={s}
                style={{
                  width: s === step ? "32px" : "8px",
                  height: "8px",
                  borderRadius: "4px",
                  backgroundColor: s === step ? "#2E4A70" : "#E5E7EB",
                  transition: "all 300ms ease-out"
                }}
              />
            ))}
          </div>
        </div>
      </div>

      <style>{`
        @keyframes fadeSlideIn {
          from { 
            opacity: 0; 
            transform: translateY(12px); 
          }
          to { 
            opacity: 1; 
            transform: translateY(0); 
          }
        }
        .active\\:scale-105:active {
          transform: scale(1.05);
        }
      `}</style>
    </div>
  );
}