import React from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";

export default function WelcomePage() {
  const navigate = useNavigate();
  const location = useLocation();
  
  const { data: user } = useQuery({
    queryKey: ['current-user'],
    queryFn: () => base44.auth.me(),
    retry: false
  });

  const isSignedIn = !!user;
  const firstName = user?.full_name?.split(' ')[0] || "there";
  
  // Check if all setup steps completed
  const hasCompletedOnboarding = localStorage.getItem("onboardingCompleted") === "true";
  const hasCompletedAccountSetup = localStorage.getItem("accountSetupCompleted") === "true";
  const allSetupCompleted = hasCompletedOnboarding && hasCompletedAccountSetup;

  const handleAction = () => {
    if (!isSignedIn) {
      navigate(createPageUrl("SignIn"));
      return;
    }
    
    // Signed in with setup completed
    navigate(createPageUrl("Day"));
  };

  return (
    <div 
      style={{ 
        height: "100vh",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        background: "#FDFCFA",
        overflow: "hidden",
        position: "fixed",
        width: "100%",
        top: 0,
        left: 0,
        padding: "80px 32px 48px"
      }}
    >
      {/* Subtle gradient overlay */}
      <div 
        style={{
          position: "absolute",
          inset: 0,
          background: "radial-gradient(circle at 50% 30%, rgba(46,74,112,0.03) 0%, transparent 70%)",
          pointerEvents: "none"
        }}
      />

      {/* Content Area */}
      <div style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "center", alignItems: "center", textAlign: "center", maxWidth: "360px", margin: "0 auto" }}>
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
          {isSignedIn && allSetupCompleted ? `Welcome back, ${firstName}` : "Welcome"}
        </h1>

        <p 
          className="font-inter"
          style={{ 
            fontSize: "16px",
            color: "#6B7280",
            lineHeight: "1.5"
          }}
        >
          {isSignedIn && allSetupCompleted ? "Your rhythm is waiting." : "Begin your rhythm with CYCLE."}
        </p>
      </div>

      {/* Button */}
      <div style={{ flexShrink: 0 }}>
        <button
          onClick={handleAction}
          className="w-full font-outfit transition-all duration-120 active:scale-105"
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
          {isSignedIn && allSetupCompleted ? "Continue" : "Get Started"}
        </button>
      </div>

      <style>{`
        .active\\:scale-105:active {
          transform: scale(1.05);
        }
      `}</style>
    </div>
  );
}