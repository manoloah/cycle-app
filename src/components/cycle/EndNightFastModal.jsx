import React, { useState, useEffect } from "react";

export default function EndNightFastModal({ onStartEating, onNotNow, nightFastDuration }) {
  const [isVisible, setIsVisible] = useState(false);
  const [isFadingOut, setIsFadingOut] = useState(false);

  useEffect(() => {
    requestAnimationFrame(() => {
      setIsVisible(true);
    });
  }, []);

  const formatDuration = (ms) => {
    const hours = Math.floor(ms / (1000 * 60 * 60));
    const minutes = Math.floor((ms % (1000 * 60 * 60)) / (1000 * 60));
    return `${hours}h ${minutes}m`;
  };

  const handleStartEating = () => {
    setIsFadingOut(true);
    setTimeout(() => {
      onStartEating();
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
          transform: isVisible && !isFadingOut ? "translateY(0) scale(1)" : "translateY(10px) scale(0.98)",
          transition: isFadingOut 
            ? "opacity 200ms ease-out, transform 200ms ease-out" 
            : "opacity 240ms ease-out, transform 240ms ease-out"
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
            New day. Fresh cycle.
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
            Ready to begin your 30-minute eating window?
          </p>
          <p
            className="font-inter"
            style={{
              fontSize: "11px",
              fontWeight: 500,
              color: "#2E4A70",
              marginTop: "8px"
            }}
          >
            Night fast: {formatDuration(nightFastDuration)}
          </p>
        </div>

        <div
          style={{
            animation: "contentFadeIn 240ms ease-out"
          }}
        >
          {/* Start Eating Window Button */}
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
              marginBottom: "10px",
              animation: "buttonStagger1 240ms ease-out 60ms backwards"
            }}
          >
            Start 30-min Eating Window
          </button>

          {/* Not Now Button */}
          <button
            onClick={handleNotNow}
            className="w-full font-outfit transition-all duration-150 active:scale-98"
            style={{
              height: "50px",
              borderRadius: "18px",
              backgroundColor: "#F3F4F6",
              color: "#2E4A70",
              fontSize: "15px",
              fontWeight: 500,
              letterSpacing: "0.02em",
              border: "1.5px solid #E5E7EB",
              cursor: "pointer",
              animation: "buttonStagger2 240ms ease-out 110ms backwards"
            }}
          >
            Not now
          </button>
        </div>
      </div>

      <style>{`
        .active\\:scale-98:active {
          transform: scale(0.98);
        }
        @keyframes contentFadeIn {
          from {
            opacity: 0;
            transform: translateY(8px) scale(0.98);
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