import React, { useState, useEffect } from "react";
import { getRemainingTime, formatRemainingTime } from "../timers/pendingActions";

export default function FastCompleteModal({ onStartEating, onExtend, onNotNow, onTimeout, extensionUsed, pending }) {
  const [isVisible, setIsVisible] = useState(false);
  const [isFadingOut, setIsFadingOut] = useState(false);
  const [remainingMs, setRemainingMs] = useState(0);
  
  useEffect(() => {
    if (!pending) return;
    
    const updateRemaining = () => {
      const remaining = getRemainingTime(pending);
      setRemainingMs(remaining);
      
      if (remaining === 0) {
        if (!extensionUsed) {
          console.log("[FAST COMPLETE] 10min timeout - auto-extending");
          setIsFadingOut(true);
          setTimeout(() => {
            onExtend();
          }, 200);
        } else {
          console.log("[EXTENSION COMPLETE] 10min timeout - marking CHEAT");
          onTimeout();
        }
      }
    };
    
    updateRemaining();
    const interval = setInterval(updateRemaining, 1000);
    return () => clearInterval(interval);
  }, [pending, extensionUsed, onExtend, onTimeout]);

  useEffect(() => {
    requestAnimationFrame(() => {
      setIsVisible(true);
    });
  }, []);

  const handleStartEating = () => {
    setIsFadingOut(true);
    setTimeout(() => {
      onStartEating();
    }, 200);
  };

  const handleExtend = () => {
    setIsFadingOut(true);
    setTimeout(() => {
      onExtend();
    }, 200);
  };

  const handleNotNow = () => {
    setIsFadingOut(true);
    setTimeout(() => {
      onNotNow();
    }, 200);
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
          padding: "22px",
          boxShadow: "0 6px 20px rgba(0,0,0,0.08)",
          opacity: isVisible && !isFadingOut ? 1 : 0,
          transform: isVisible && !isFadingOut ? "translateY(0)" : "translateY(12px)",
          transition: isFadingOut 
            ? "opacity 200ms ease-out, transform 200ms ease-out" 
            : "opacity 240ms cubic-bezier(0.34, 1.56, 0.64, 1), transform 240ms cubic-bezier(0.34, 1.56, 0.64, 1)"
        }}
      >
        {/* Header */}
        <div style={{ marginBottom: "20px", textAlign: "center" }}>
          <h1 
            className="font-outfit"
            style={{ 
              fontSize: "20px",
              fontWeight: 600,
              color: "#1A1D21",
              letterSpacing: "-0.01em",
              marginBottom: "6px"
            }}
          >
            {extensionUsed ? "Extension complete" : "Fast complete"}
          </h1>
          <p
            className="font-inter"
            style={{
              fontSize: "13px",
              fontWeight: 400,
              color: "#6B7280",
              lineHeight: "1.4"
            }}
          >
            {extensionUsed 
              ? "Start your 30-minute eating window." 
              : "Start your 30-minute eating window or extend 1 hour."}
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
              Choose within {formatRemainingTime(remainingMs)}
            </p>
          )}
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
            {extensionUsed
              ? "If no action is taken within 10 minutes, this cycle will be marked as Cheat."
              : "If no action is taken within 10 minutes, a 1-hour extension will be applied automatically."}
          </p>
        </div>

        {/* Primary Button */}
        <button
          onClick={handleStartEating}
          className="w-full font-outfit transition-all duration-150 active:scale-98"
          style={{
            height: "50px",
            borderRadius: "18px",
            backgroundColor: "#2E4A70",
            color: "#FFFFFF",
            fontSize: "15px",
            fontWeight: 500,
            letterSpacing: "0.02em",
            border: "none",
            cursor: "pointer",
            boxShadow: "0 2px 8px rgba(46,74,112,0.15), 0 6px 16px rgba(46,74,112,0.12)",
            marginBottom: "10px"
          }}
        >
          Start Eating Window
        </button>

        {/* Secondary Button (Extend) */}
        {!extensionUsed && (
          <button
            onClick={handleExtend}
            className="w-full font-outfit transition-all duration-150 active:scale-98"
            style={{
              height: "44px",
              borderRadius: "18px",
              backgroundColor: "#F3F4F6",
              color: "#6B7280",
              fontSize: "13px",
              fontWeight: 600,
              border: "1.5px solid #E5E7EB",
              cursor: "pointer",
              marginBottom: "10px"
            }}
          >
            + Extend 1 Hour
          </button>
        )}

        {/* Tertiary Link (Not now) */}
        <button
          onClick={handleNotNow}
          className="w-full font-inter transition-all duration-200"
          style={{
            padding: "10px",
            fontSize: "11px",
            fontWeight: 500,
            color: "#9CA3AF",
            background: "none",
            border: "none",
            cursor: "pointer"
          }}
        >
          Not now
        </button>
      </div>

      <style>{`
        .active\\:scale-98:active {
          transform: scale(0.98);
        }
      `}</style>
    </div>
  );
}