import React from "react";
import { useNavigate } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { getActiveTimer } from "../components/timers/timerPersistence";

export default function SubscriptionSuccessPage() {
  const navigate = useNavigate();
  const [isNavigating, setIsNavigating] = React.useState(false);

  const handleContinue = () => {
    console.log("[SUBSCRIPTION SUCCESS] User continuing to app");
    // Immediate feedback
    setIsNavigating(true);
    
    if (navigator.vibrate) {
      navigator.vibrate(10);
    }

    // Clear routing state and force re-route
    sessionStorage.removeItem("app-gate-status");
    sessionStorage.removeItem("app-has-routed");

    // Navigate with minimal delay for smooth transition
    setTimeout(() => {
      console.log("[SUBSCRIPTION SUCCESS] Forcing router re-check");
      window.location.href = "/";
    }, 250);
  };

  return (
    <div 
      style={{ 
        height: "100vh",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        background: "linear-gradient(180deg, #F6FAF7 0%, #E3F0EB 100%)",
        padding: "0 32px",
        opacity: 0,
        animation: "fadeSlideUp 320ms ease-out forwards"
      }}
    >
      {/* Centered content */}
      <div style={{ textAlign: "center", maxWidth: "380px" }}>
        <h1 
          className="font-outfit"
          style={{ 
            fontSize: "28px",
            fontWeight: 700,
            color: "#1A1D21",
            lineHeight: "1.2",
            marginBottom: "12px",
            opacity: 0,
            animation: "fadeIn 320ms ease-out forwards 80ms"
          }}
        >
          You're all set
        </h1>
        
        <p 
          className="font-inter"
          style={{ 
            fontSize: "16px",
            color: "#4B5563",
            lineHeight: "1.6",
            marginBottom: "32px",
            opacity: 0,
            animation: "fadeIn 320ms ease-out forwards 160ms"
          }}
        >
          Thank you for choosing CYCLE. Your full access is now active.
        </p>

        <button
          onClick={handleContinue}
          disabled={isNavigating}
          className="w-full font-outfit transition-all duration-120"
          style={{
            height: "56px",
            borderRadius: "28px",
            backgroundColor: isNavigating ? "#7A98BA" : "#2E4A70",
            color: "#FFFFFF",
            fontSize: "16px",
            fontWeight: 700,
            border: "none",
            cursor: isNavigating ? "not-allowed" : "pointer",
            boxShadow: "0 4px 12px rgba(46,74,112,0.2)",
            opacity: 0,
            animation: "scaleIn 320ms ease-out forwards 240ms",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: "8px"
          }}
        >
          {isNavigating ? (
            <>
              <div className="spinner" style={{
                width: "16px",
                height: "16px",
                border: "2px solid rgba(255,255,255,0.3)",
                borderTopColor: "#FFFFFF",
                borderRadius: "50%",
                animation: "spin 0.8s linear infinite"
              }} />
              Loading…
            </>
          ) : (
            "Continue"
          )}
        </button>
      </div>

      <style>{`
        @keyframes fadeSlideUp {
          from { 
            opacity: 0;
            transform: translateY(8px);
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
        
        @keyframes scaleIn {
          from { 
            opacity: 0;
            transform: scale(0.98);
          }
          to { 
            opacity: 1;
            transform: scale(1);
          }
        }
        
        button:active {
          transform: scale(0.97);
        }
        
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
}