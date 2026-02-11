import React, { useState, useEffect } from "react";

export default function EndFastConfirmOverlay({ onEndNow, onKeepFasting }) {
  const [isExiting, setIsExiting] = useState(false);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    // Mount invisible, then animate in next frame
    requestAnimationFrame(() => {
      setIsVisible(true);
    });
  }, []);

  const handleEndNow = () => {
    setIsExiting(true);
    setTimeout(() => {
      onEndNow();
    }, 200);
  };

  const handleKeepFasting = () => {
    setIsExiting(true);
    setTimeout(() => {
      onKeepFasting();
    }, 200);
  };

  return (
    <div 
      style={{ 
        position: "fixed",
        top: 0,
        left: 0,
        width: "100%",
        height: "100vh",
        backgroundColor: "rgba(0, 0, 0, 0.4)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "24px",
        zIndex: 9999,
        opacity: isVisible && !isExiting ? 1 : 0,
        transition: isExiting ? "opacity 200ms ease-out" : "opacity 180ms ease-out"
      }}
    >
      <div 
        style={{
          backgroundColor: "#FFFFFF",
          borderRadius: "28px",
          padding: "32px 28px",
          maxWidth: "380px",
          width: "100%",
          boxShadow: "0 8px 32px rgba(0,0,0,0.2)",
          opacity: isVisible && !isExiting ? 1 : 0,
          transform: isVisible && !isExiting ? "translateY(0)" : "translateY(12px)",
          transition: isExiting 
            ? "opacity 200ms ease-out, transform 200ms ease-out" 
            : "opacity 240ms cubic-bezier(0.34, 1.56, 0.64, 1), transform 240ms cubic-bezier(0.34, 1.56, 0.64, 1)"
        }}
      >
        <h2 
          className="font-outfit"
          style={{
            fontSize: "24px",
            fontWeight: 700,
            color: "#1A1D21",
            marginBottom: "12px",
            textAlign: "center",
            letterSpacing: "-0.01em"
          }}
        >
          End fast now?
        </h2>
        
        <div style={{ marginBottom: "28px" }}>
          <p 
            className="font-inter"
            style={{
              fontSize: "15px",
              color: "#64748B",
              textAlign: "center",
              lineHeight: "1.5"
            }}
          >
            Ending before 2h 30m may reduce results.
          </p>
          <div
            style={{
              backgroundColor: "#FEF3C7",
              padding: "8px 12px",
              borderRadius: "10px",
              marginTop: "12px",
              border: "1px solid #FDE68A"
            }}
          >
            <p 
              className="font-inter"
              style={{ 
                fontSize: "11px", 
                fontWeight: 500,
                color: "#92400E",
                lineHeight: "1.3",
                textAlign: "center"
              }}
            >
              Ending early marks this cycle as Cheat.
            </p>
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
          <button
            onClick={handleEndNow}
            className="w-full font-outfit transition-all duration-120 active:scale-98"
            style={{
              height: "54px",
              borderRadius: "22px",
              backgroundColor: "#F97316",
              color: "#FFFFFF",
              fontSize: "15px",
              fontWeight: 600,
              border: "none",
              cursor: "pointer",
              boxShadow: "0 4px 16px rgba(249,115,22,0.3)"
            }}
          >
            End Now
          </button>

          <button
            onClick={handleKeepFasting}
            className="w-full font-outfit transition-all duration-120 active:scale-98"
            style={{
              height: "54px",
              borderRadius: "22px",
              backgroundColor: "#FFFFFF",
              color: "#1A1D21",
              fontSize: "15px",
              fontWeight: 600,
              border: "2px solid #E5E7EB",
              cursor: "pointer"
            }}
          >
            Keep Fasting
          </button>
        </div>
      </div>

      <style>{`
        .active\\:scale-98:active {
          transform: scale(0.98);
        }
      `}</style>
    </div>
  );
}