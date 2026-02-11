import React, { useState, useEffect } from "react";

export default function TimingBrokenModal({ onStartEating, reason }) {
  const [isVisible, setIsVisible] = useState(false);
  const [isFadingOut, setIsFadingOut] = useState(false);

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

  const getMessage = () => {
    switch (reason) {
      case "mealcheck_timeout":
        return "Meal check wasn't completed in time. This cycle is marked Unbalanced. Start a new eating window to return to rhythm.";
      case "postfast_timeout":
      case "postextension_timeout":
        return "The 10-minute window passed. Timing was broken, so this cycle is Unbalanced. Start a new eating window to reset your rhythm.";
      default:
        return "Timing was broken. This cycle is marked Unbalanced.";
    }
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
            Timing Broken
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
            Cycle marked Unbalanced
          </p>
        </div>

        {/* Message */}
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
            {getMessage()}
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
            boxShadow: "0 2px 8px rgba(46,74,112,0.15), 0 6px 16px rgba(46,74,112,0.12)"
          }}
        >
          Start New Eating Window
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