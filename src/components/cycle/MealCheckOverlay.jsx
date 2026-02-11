import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { getRemainingTime, formatRemainingTime } from "../timers/pendingActions";

export default function MealCheckOverlay({ onSubmit, onSkip, onTimeout, pending, onCloseDay }) {
  const navigate = useNavigate();
  const [step, setStep] = useState(1); // 1: meal check, 2: what's next
  const [realAndSimple, setRealAndSimple] = useState(null);
  const [cheatReason, setCheatReason] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isFadingOut, setIsFadingOut] = useState(false);
  const [isVisible, setIsVisible] = useState(false);
  const [remainingMs, setRemainingMs] = useState(0);

  const canSubmit = realAndSimple !== null;
  
  useEffect(() => {
    if (!pending) return;
    
    const updateRemaining = () => {
      const remaining = getRemainingTime(pending);
      setRemainingMs(remaining);
      
      if (remaining === 0 && onTimeout) {
        onTimeout();
      }
    };
    
    updateRemaining();
    const interval = setInterval(updateRemaining, 1000);
    return () => clearInterval(interval);
  }, [pending, onTimeout]);

  useEffect(() => {
    // Mount invisible, then animate in next frame
    requestAnimationFrame(() => {
      setIsVisible(true);
    });
  }, []);

  const handleContinue = () => {
    if (!canSubmit || isLoading) return;
    setIsFadingOut(true);
    setTimeout(() => {
      setIsFadingOut(false);
      setStep(2);
    }, 120);
  };

  const handleContinueDayCycle = async () => {
    setIsLoading(true);
    
    setTimeout(() => {
      setIsFadingOut(true);
      
      setTimeout(() => {
        const isCheatMeal = realAndSimple === "no";
        onSubmit({
          energy_balance: realAndSimple === "yes" ? "yes" : "no",
          cheat_meal: isCheatMeal,
          cheat_reason: isCheatMeal ? (cheatReason || null) : null
        });
      }, 200);
    }, 250);
  };

  const handleCloseDayStartNight = async () => {
    setIsLoading(true);
    
    setTimeout(() => {
      setIsFadingOut(true);
      
      setTimeout(() => {
        const isCheatMeal = realAndSimple === "no";
        onCloseDay({
          energy_balance: realAndSimple === "yes" ? "yes" : "no",
          cheat_meal: isCheatMeal,
          cheat_reason: isCheatMeal ? (cheatReason || null) : null
        });
      }, 200);
    }, 250);
  };

  // Skip removed - meal check is mandatory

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
        backgroundColor: "rgba(0, 0, 0, 0.20)",
        backdropFilter: "blur(2px)",
        WebkitBackdropFilter: "blur(2px)",
        zIndex: 10000,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        padding: "24px",
        opacity: isVisible && !isFadingOut ? 1 : 0,
        transition: isFadingOut ? "opacity 200ms ease-out" : "opacity 180ms ease-out"
      }}
    >
      <div 
        style={{ 
          maxWidth: "340px", 
          width: "100%",
          backgroundColor: "#FFFFFF",
          borderRadius: "22px",
          padding: step === 1 ? "22px" : "20px 22px",
          boxShadow: "0 6px 20px rgba(0,0,0,0.08)",
          opacity: isVisible && !isFadingOut ? 1 : 0,
          transform: isVisible && !isFadingOut ? "translateY(0)" : "translateY(12px)",
          transition: isFadingOut 
            ? "opacity 200ms ease-out, transform 200ms ease-out" 
            : "opacity 240ms cubic-bezier(0.34, 1.56, 0.64, 1), transform 240ms cubic-bezier(0.34, 1.56, 0.64, 1)"
        }}
      >
        {/* Header */}
        <div style={{ marginBottom: step === 1 ? "20px" : "18px", textAlign: "center" }}>
          <h1 
            className="font-outfit"
            style={{ 
              fontSize: "20px",
              fontWeight: 600,
              color: "#1A1D21",
              letterSpacing: "-0.01em",
              marginBottom: step === 1 ? "6px" : "7px"
            }}
          >
            {step === 1 ? "Meal Check" : "What's next?"}
          </h1>
          {step === 1 && (
            <>
              <p
                className="font-inter"
                style={{
                  fontSize: "13px",
                  fontWeight: 400,
                  color: "#6B7280",
                  lineHeight: "1.4"
                }}
              >
                Quick check to continue your rhythm
              </p>
              {pending && (
                <p
                  className="font-inter"
                  style={{
                    fontSize: "11px",
                    fontWeight: 500,
                    color: "#2E4A70",
                    marginTop: "6px"
                  }}
                >
                  Complete within {formatRemainingTime(remainingMs)}
                </p>
              )}
            </>
          )}
          {step === 2 && (
            <p
              className="font-inter"
              style={{
                fontSize: "13px",
                fontWeight: 400,
                color: "#6B7280",
                lineHeight: "1.4"
              }}
            >
              Choose how to continue
            </p>
          )}
        </div>

        {step === 1 && (
          <>
            {/* Main Question */}
            <div style={{ marginBottom: "14px" }}>
              <label 
                className="font-inter block"
                style={{ fontSize: "13px", fontWeight: 600, color: "#1A1D21", marginBottom: "10px" }}
              >
                Did you eat Real & Simple food?
              </label>
              <div 
                style={{ 
                  display: "flex", 
                  gap: "8px"
                }}
              >
                {[
                  { value: "yes", label: "Yes" },
                  { value: "no", label: "No" }
                ].map((option) => (
                  <button
                    key={option.value}
                    onClick={() => setRealAndSimple(option.value)}
                    className="flex-1 font-inter transition-all duration-150 active:scale-98"
                    style={{
                      height: "44px",
                      borderRadius: "22px",
                      fontSize: "13px",
                      fontWeight: 600,
                      backgroundColor: realAndSimple === option.value ? "#2E4A70" : "#F3F4F6",
                      color: realAndSimple === option.value ? "#FFFFFF" : "#6B7280",
                      border: realAndSimple === option.value ? "1.5px solid #2E4A70" : "1.5px solid #E5E7EB",
                      cursor: "pointer",
                      boxShadow: realAndSimple === option.value ? "0 2px 8px rgba(46,74,112,0.2)" : "none"
                    }}
                  >
                    {option.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Helper Text */}
            <div 
              style={{ 
                marginBottom: "22px",
                padding: "10px 12px",
                backgroundColor: "#F9FAFB",
                borderRadius: "12px",
                border: "1px solid #E5E7EB"
              }}
            >
              <p 
                className="font-inter"
                style={{ 
                  fontSize: "11px", 
                  fontWeight: 500,
                  color: "#6B7280",
                  lineHeight: "1.4"
                }}
              >
                A perfect cycle happens when you eat Real & Simple food and respect your 3–4 hour rhythm.
              </p>
            </div>

            {/* Optional cheat reason */}
            {realAndSimple === "no" && (
              <div style={{ marginBottom: "22px" }}>
                <label 
                  className="font-inter block"
                  style={{ fontSize: "12px", fontWeight: 500, color: "#6B7280", marginBottom: "8px" }}
                >
                  What happened? (optional)
                </label>
                <div 
                  style={{ 
                    display: "flex", 
                    gap: "6px",
                    flexWrap: "wrap"
                  }}
                >
                  {[
                    { value: "social", label: "Social event" },
                    { value: "cravings", label: "Cravings" },
                    { value: "convenience", label: "Convenience" }
                  ].map((reason) => (
                    <button
                      key={reason.value}
                      onClick={() => setCheatReason(cheatReason === reason.value ? null : reason.value)}
                      className="font-inter transition-all duration-150 active:scale-98"
                      style={{
                        padding: "8px 14px",
                        borderRadius: "18px",
                        fontSize: "12px",
                        fontWeight: 500,
                        backgroundColor: cheatReason === reason.value ? "#E3EBF5" : "#F9FAFB",
                        color: cheatReason === reason.value ? "#2E4A70" : "#6B7280",
                        border: cheatReason === reason.value ? "1px solid #2E4A70" : "1px solid #E5E7EB",
                        cursor: "pointer"
                      }}
                    >
                      {reason.label}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Continue Button */}
            <button
              onClick={handleContinue}
              disabled={!canSubmit || isLoading}
              className="w-full font-outfit transition-all duration-150 active:scale-98"
              style={{
                height: "50px",
                borderRadius: "18px",
                backgroundColor: canSubmit && !isLoading ? "#2E4A70" : "#D1D5DB",
                color: "#FFFFFF",
                fontSize: "15px",
                fontWeight: 500,
                letterSpacing: "0.02em",
                border: "none",
                cursor: canSubmit && !isLoading ? "pointer" : "not-allowed",
                boxShadow: canSubmit && !isLoading ? "0 2px 8px rgba(46,74,112,0.15), 0 6px 16px rgba(46,74,112,0.12)" : "none",
                opacity: isLoading ? 0.8 : 1,
                marginBottom: "10px"
              }}
            >
              Continue
            </button>
          </>
        )}

        {step === 2 && (
          <div
            style={{
              animation: "stepFadeIn 240ms ease-out"
            }}
          >
            {/* Continue Day Cycle Button */}
            <button
              onClick={handleContinueDayCycle}
              disabled={isLoading}
              className="w-full font-outfit transition-all duration-150 active:scale-98"
              style={{
                height: "50px",
                borderRadius: "18px",
                backgroundColor: !isLoading ? "#2E4A70" : "#D1D5DB",
                color: "#FFFFFF",
                fontSize: "15px",
                fontWeight: 500,
                letterSpacing: "0.02em",
                border: "none",
                cursor: !isLoading ? "pointer" : "not-allowed",
                boxShadow: !isLoading ? "0 2px 8px rgba(46,74,112,0.15), 0 6px 16px rgba(46,74,112,0.12)" : "none",
                opacity: isLoading ? 0.8 : 1,
                marginBottom: "11px",
                animation: "buttonStagger1 240ms ease-out 60ms backwards"
              }}
            >
              {isLoading ? "Starting fast..." : "Continue Day Cycle"}
            </button>

            {/* Close Day & Start Night Fast Button */}
            <button
              onClick={handleCloseDayStartNight}
              disabled={isLoading}
              className="w-full font-outfit transition-all duration-150 active:scale-98"
              style={{
                height: "50px",
                borderRadius: "18px",
                backgroundColor: !isLoading ? "#F3F4F6" : "#D1D5DB",
                color: !isLoading ? "#2E4A70" : "#9CA3AF",
                fontSize: "15px",
                fontWeight: 500,
                letterSpacing: "0.02em",
                border: "1.5px solid #E5E7EB",
                cursor: !isLoading ? "pointer" : "not-allowed",
                opacity: isLoading ? 0.8 : 1,
                marginBottom: "0",
                animation: "buttonStagger2 240ms ease-out 110ms backwards"
              }}
            >
              Close Day & Start Night Fast
            </button>
          </div>
        )}
        {/* Skip removed - meal check is mandatory */}
      </div>

      <style>{`
        .active\\:scale-98:active {
          transform: scale(0.98);
        }
        @keyframes stepFadeIn {
          from {
            opacity: 0;
            transform: translateY(10px) scale(0.98);
          }
          to {
            opacity: 1;
            transform: translateY(0) scale(1);
          }
        }
        @keyframes buttonStagger1 {
          from {
            opacity: 0;
            transform: translateY(8px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        @keyframes buttonStagger2 {
          from {
            opacity: 0;
            transform: translateY(8px);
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