import React, { useEffect, useState } from "react";
import { Clock, Plus } from "lucide-react";

export default function FastingCompleteModal({ onStartNext, onExtend, canExtend }) {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    setVisible(true);
    // Lock body scroll
    document.body.style.overflow = 'hidden';
    document.body.style.position = 'fixed';
    document.body.style.width = '100%';
    
    return () => {
      document.body.style.overflow = '';
      document.body.style.position = '';
      document.body.style.width = '';
    };
  }, []);

  const handleStartNext = () => {
    setVisible(false);
    setTimeout(onStartNext, 200);
  };

  const handleExtend = () => {
    setVisible(false);
    setTimeout(onExtend, 200);
  };

  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 100,
        backgroundColor: "rgba(0, 0, 0, 0.2)",
        backdropFilter: "blur(8px)",
        WebkitBackdropFilter: "blur(8px)",
        display: "flex",
        flexDirection: "column",
        justifyContent: "flex-end",
        overflow: "hidden",
        opacity: visible ? 1 : 0,
        transition: "opacity 280ms ease-out"
      }}
    >
      <div
        style={{
          width: "100%",
          backgroundColor: "#FFFFFF",
          borderTopLeftRadius: "28px",
          borderTopRightRadius: "28px",
          padding: "32px 24px",
          paddingBottom: "calc(24px + env(safe-area-inset-bottom))",
          transform: visible ? "translateY(0)" : "translateY(100%)",
          transition: "transform 320ms cubic-bezier(0.32, 0.72, 0, 1)",
          boxShadow: "none"
        }}
      >
        <div className="text-center" style={{ marginBottom: "28px" }}>
          <div
            className="inline-flex items-center justify-center"
            style={{
              width: "56px",
              height: "56px",
              borderRadius: "16px",
              backgroundColor: "#E3EBF5",
              marginBottom: "16px"
            }}
          >
            <Clock className="w-7 h-7" style={{ color: "#2E4A70" }} />
          </div>
          <h3
            className="font-outfit"
            style={{
              fontSize: "22px",
              fontWeight: 700,
              color: "#1A1D21",
              marginBottom: "8px"
            }}
          >
            Fasting Complete
          </h3>
          <p
            className="font-inter"
            style={{
              fontSize: "15px",
              color: "#6B7280",
              lineHeight: "1.5"
            }}
          >
            Your 3-hour fasting window is complete. Ready to continue your rhythm?
          </p>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
          {/* Primary: Start Next Cycle */}
          <button
            onClick={handleStartNext}
            className="font-outfit transition-all duration-120 active:scale-98"
            style={{
              width: "100%",
              height: "54px",
              borderRadius: "22px",
              backgroundColor: "#2E4A70",
              color: "#FFFFFF",
              fontSize: "15px",
              fontWeight: 600,
              border: "none",
              cursor: "pointer",
              boxShadow: "0 6px 16px rgba(46,74,112,0.2)"
            }}
          >
            Start Next Cycle
          </button>

          {/* Secondary: Extend */}
          {canExtend && (
            <button
              onClick={handleExtend}
              className="font-outfit transition-all duration-120 active:scale-98"
              style={{
                width: "100%",
                height: "50px",
                borderRadius: "20px",
                backgroundColor: "transparent",
                color: "#6B7280",
                fontSize: "14px",
                fontWeight: 600,
                border: "1.5px solid #E5E7EB",
                cursor: "pointer",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                gap: "6px"
              }}
            >
              <Plus className="w-4 h-4" />
              Extend 1 Hour
            </button>
          )}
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