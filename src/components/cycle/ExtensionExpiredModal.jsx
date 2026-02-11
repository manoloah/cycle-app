import React, { useEffect, useState } from "react";
import { AlertCircle } from "lucide-react";

export default function ExtensionExpiredModal({ onContinue }) {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    setVisible(true);
  }, []);

  const handleContinue = () => {
    setVisible(false);
    setTimeout(onContinue, 200);
  };

  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 100,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "24px",
        backgroundColor: "rgba(0, 0, 0, 0.5)",
        backdropFilter: "blur(4px)",
        opacity: visible ? 1 : 0,
        transition: "opacity 250ms ease-out"
      }}
    >
      <div
        style={{
          backgroundColor: "#FFFFFF",
          borderRadius: "24px",
          padding: "32px 24px",
          maxWidth: "360px",
          width: "100%",
          boxShadow: "0 12px 32px rgba(0,0,0,0.16)",
          transform: visible ? "scale(1) translateY(0)" : "scale(0.95) translateY(12px)",
          transition: "transform 280ms ease-out"
        }}
      >
        <div className="text-center mb-6">
          <div
            className="inline-flex items-center justify-center mb-4"
            style={{
              width: "56px",
              height: "56px",
              borderRadius: "16px",
              backgroundColor: "rgba(249, 115, 22, 0.1)"
            }}
          >
            <AlertCircle className="w-7 h-7" style={{ color: "#F97316" }} />
          </div>
          <h3
            className="font-outfit mb-2"
            style={{
              fontSize: "20px",
              fontWeight: 700,
              color: "#1A1D21"
            }}
          >
            Time to Continue
          </h3>
          <p
            className="font-inter"
            style={{
              fontSize: "14px",
              color: "#6B7280",
              lineHeight: "1.4"
            }}
          >
            Your extension has ended. Return to your rhythm and start your next cycle.
          </p>
        </div>

        <button
          onClick={handleContinue}
          className="font-outfit transition-all duration-120 active:scale-98"
          style={{
            width: "100%",
            height: "52px",
            borderRadius: "20px",
            backgroundColor: "#2E4A70",
            color: "#FFFFFF",
            fontSize: "15px",
            fontWeight: 600,
            border: "none",
            cursor: "pointer",
            boxShadow: "0 4px 12px rgba(46,74,112,0.25)",
            marginBottom: "12px"
          }}
        >
          Continue Cycle
        </button>

        <button
          onClick={() => {
            setVisible(false);
            setTimeout(() => {}, 300);
          }}
          className="font-inter transition-all duration-120"
          style={{
            width: "100%",
            padding: "12px",
            fontSize: "14px",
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