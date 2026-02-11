import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { BookOpen, ArrowRight, ArrowLeft } from "lucide-react";
import { base44 } from "@/api/base44Client";

const STEPS = [
  {
    title: "What is Real & Simple?",
    body: "Whole foods prepared without processing. The closer to nature, the better your results.\n\nThis isn't about restriction—it's about removing what disrupts your rhythm.",
    bullets: null,
    primaryButton: "Next",
    secondaryButton: "Skip for now"
  },
  {
    title: "How to build a meal",
    body: null,
    bullets: [
      "Start with real ingredients you recognize",
      "Cook simply: baked, grilled, steamed, boiled",
      "Use olive oil, butter, or animal fats—avoid seed oils",
      "Skip added sugars or ultra-processed items"
    ],
    primaryButton: "Next",
    secondaryButton: "Back"
  },
  {
    title: "How to eat",
    body: null,
    bullets: [
      "Eat within your 30-minute window",
      "Eat until satisfied—no calorie counting",
      "Focus on the meal, not distractions",
      "Your body will regulate naturally"
    ],
    primaryButton: "Next",
    secondaryButton: "Back"
  },
  {
    title: "Why timing matters",
    body: "The 3–4 hour rhythm creates metabolic flexibility.\n\nConsistent timing trains your body to burn efficiently, stabilize energy, and reset naturally.",
    bullets: null,
    primaryButton: "Next",
    secondaryButton: "Back"
  },
  {
    title: "Cheat meals explained",
    body: null,
    bullets: [
      "One cheat meal per week keeps you flexible",
      "Track it honestly—awareness protects your rhythm",
      "Return to perfect cycles immediately after",
      "Results come from consistency, not perfection"
    ],
    primaryButton: "Next",
    secondaryButton: "Back"
  },
  {
    title: "Alcohol breaks the cycle",
    body: "Alcohol is more disruptive than a cheat meal.\n\nIt breaks your cycle for up to 48 hours.\n\nYou may use alcohol as your weekly cheat meal, but the next two days should be perfect cycles.",
    bullets: null,
    primaryButton: "Next",
    secondaryButton: "Back"
  },
  {
    title: "Long-term success",
    body: "Perfect cycles + maximum 1 cheat meal per week = highest results.\n\nYour body will adapt. Energy stabilizes. Cravings fade. The rhythm becomes effortless.",
    bullets: null,
    primaryButton: "Start My First Cycle",
    secondaryButton: "Back"
  }
];

export default function EnergySystemGuide({ onDismiss, onComplete, isManualView = false, hasActiveTimer = false }) {
  const navigate = useNavigate();
  const [currentStep, setCurrentStep] = useState(0);
  const [isExiting, setIsExiting] = useState(false);
  const [direction, setDirection] = useState("forward");

  const step = STEPS[currentStep];

  // Lock body scroll when guide is active
  useEffect(() => {
    document.body.style.overflow = 'hidden';
    document.body.style.position = 'fixed';
    document.body.style.width = '100%';
    document.body.style.height = '100%';
    
    return () => {
      document.body.style.overflow = '';
      document.body.style.position = '';
      document.body.style.width = '';
      document.body.style.height = '';
    };
  }, []);

  const handleNext = () => {
    if (currentStep < STEPS.length - 1) {
      setDirection("forward");
      setCurrentStep(currentStep + 1);
    } else {
      // Final step - complete the guide
      handleComplete();
    }
  };

  const handleBack = () => {
    if (currentStep > 0) {
      setDirection("backward");
      setCurrentStep(currentStep - 1);
    }
  };

  const handleSkip = async () => {
    setIsExiting(true);
    
    // Mark as learned so it doesn't show again
    if (!isManualView) {
      try {
        await base44.auth.updateMe({ energySystemLearned: true });
      } catch (error) {
        console.error("Failed to update profile:", error);
      }
    }
    
    setTimeout(() => {
      onDismiss();
    }, 320);
  };

  const handleComplete = async () => {
    setIsExiting(true);
    
    // Mark as learned
    if (!isManualView) {
      try {
        await base44.auth.updateMe({ energySystemLearned: true });
      } catch (error) {
        console.error("Failed to update profile:", error);
      }
    }
    
    setTimeout(() => {
      if (onComplete) {
        onComplete();
      } else {
        onDismiss();
      }
    }, 320);
  };

  return (
    <div 
      style={{ 
        position: "fixed",
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        width: "100%",
        height: "100vh",
        backgroundColor: "transparent",
        zIndex: 10000,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "flex-end",
        pointerEvents: isExiting ? "none" : "auto",
        overflow: "hidden"
      }}
    >
      {/* Active Timer Warning */}
      {hasActiveTimer && isManualView && (
        <div
          style={{
            position: "absolute",
            top: "60px",
            left: "24px",
            right: "24px",
            backgroundColor: "rgba(255, 193, 7, 0.95)",
            borderRadius: "12px",
            padding: "10px 14px",
            boxShadow: "0 4px 12px rgba(0,0,0,0.15)",
            animation: "slideDown 250ms ease-out",
            zIndex: 1
          }}
        >
          <p className="font-inter text-center" style={{ fontSize: "12px", fontWeight: 600, color: "#1A1D21" }}>
            You have an active timer. Return to Timer anytime.
          </p>
        </div>
      )}

      <div 
        style={{ 
          width: "100%",
          height: "100%",
          backgroundColor: "#FFFFFF",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          padding: "0 24px 40px",
          transform: isExiting ? "translateY(100%)" : "translateY(0)",
          transition: "transform 320ms cubic-bezier(0.32, 0.72, 0, 1)",
          animation: isExiting ? "none" : "slideUpSheet 320ms cubic-bezier(0.32, 0.72, 0, 1)",
          overflowY: "auto"
        }}
      >
        {/* Step Counter - Top */}
        <div style={{ textAlign: "center", marginBottom: "32px", flexShrink: 0 }}>
          <p className="font-inter" style={{ fontSize: "11px", fontWeight: 600, color: "#9CA3AF", letterSpacing: "0.1em", textTransform: "uppercase" }}>
            Step {currentStep + 1} of {STEPS.length}
          </p>
        </div>

        {/* Content - Animated */}
        <div
          key={currentStep}
          style={{
            flexShrink: 0,
            animation: direction === "forward" 
              ? "slideInFromRight 300ms cubic-bezier(0.22, 0.61, 0.36, 1)" 
              : "slideInFromLeft 300ms cubic-bezier(0.22, 0.61, 0.36, 1)"
          }}
        >
          {/* Title */}
          <h1 
            className="font-outfit"
            style={{ 
              fontSize: "28px",
              fontWeight: 700,
              color: "#1A1D21",
              letterSpacing: "-0.02em",
              marginBottom: "16px",
              textAlign: "center",
              lineHeight: "1.2"
            }}
          >
            {step.title}
          </h1>

          {/* Body or Bullets */}
          {step.body && (
            <p
              className="font-inter"
              style={{
                fontSize: "15px",
                fontWeight: 400,
                color: "#6B7280",
                lineHeight: "1.5",
                textAlign: "center",
                whiteSpace: "pre-line",
                maxWidth: "320px",
                margin: "0 auto"
              }}
            >
              {step.body}
            </p>
          )}

          {step.bullets && (
            <ul
              className="font-inter"
              style={{
                fontSize: "15px",
                fontWeight: 400,
                color: "#6B7280",
                lineHeight: "1.6",
                paddingLeft: "24px",
                listStyleType: "disc",
                maxWidth: "340px",
                margin: "0 auto"
              }}
            >
              {step.bullets.map((bullet, idx) => (
                <li key={idx} style={{ marginBottom: "10px" }}>
                  {bullet}
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Buttons - Bottom anchored */}
        <div style={{ marginTop: "48px", flexShrink: 0 }}>
          {/* Primary Button */}
          <button
            onClick={handleNext}
            className="w-full font-outfit transition-all duration-120 active:scale-98"
            style={{
              height: "54px",
              borderRadius: "27px",
              backgroundColor: "#2E4A70",
              color: "#FFFFFF",
              fontSize: "16px",
              fontWeight: 600,
              border: "none",
              cursor: "pointer",
              boxShadow: "0 4px 12px rgba(46,74,112,0.25)",
              marginBottom: "10px",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: "8px"
            }}
          >
            {step.primaryButton}
            {currentStep < STEPS.length - 1 && <ArrowRight className="w-4 h-4" strokeWidth={2.5} />}
          </button>

          {/* Secondary Button */}
          <button
            onClick={currentStep === 0 ? handleSkip : handleBack}
            className="w-full font-inter transition-all duration-200"
            style={{
              padding: "14px",
              fontSize: "14px",
              fontWeight: 500,
              color: "#9CA3AF",
              background: "none",
              border: "none",
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: "6px"
            }}
          >
            {currentStep > 0 && <ArrowLeft className="w-4 h-4" strokeWidth={2} />}
            {step.secondaryButton}
          </button>
        </div>
      </div>

      <style>{`
        .active\\:scale-98:active {
          transform: scale(0.98);
        }

        @keyframes slideUpSheet {
          from {
            transform: translateY(100%);
          }
          to {
            transform: translateY(0);
          }
        }

        @keyframes slideInFromRight {
          from {
            opacity: 0;
            transform: translateX(20px);
          }
          to {
            opacity: 1;
            transform: translateX(0);
          }
        }

        @keyframes slideInFromLeft {
          from {
            opacity: 0;
            transform: translateX(-20px);
          }
          to {
            opacity: 1;
            transform: translateX(0);
          }
        }

        @keyframes slideDown {
          from {
            opacity: 0;
            transform: translateY(-10px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
      `}</style>
    </div>
  );
}