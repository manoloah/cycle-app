import React, { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { base44 } from "@/api/base44Client";
import { Apple, AlertCircle } from "lucide-react";

const DEV_MODE = import.meta.env.DEV; // Vite dev mode detection

export default function SignInPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const [isProcessing, setIsProcessing] = useState(false);
  const [authSupported, setAuthSupported] = useState(true);
  const [longPressTimer, setLongPressTimer] = useState(null);

  // Check for DEV bypass query flag
  useEffect(() => {
    if (DEV_MODE) {
      const params = new URLSearchParams(location.search);
      if (params.get("dev_bypass") === "true") {
        console.log("[DEV] Bypassing auth - simulating authenticated user");
        handleDevBypass();
      }
    }
  }, [location.search]);

  // DEV-ONLY: Simulate authentication
  const handleDevBypass = () => {
    console.log("[DEV] Simulating authenticated user");
    localStorage.setItem("dev-auth-bypass", "true");
    // Set a mock trial
    localStorage.setItem("trial-start", Date.now().toString());
    navigate(createPageUrl("AccountSetup"), { replace: true });
  };

  const handleAppleSignIn = async () => {
    setIsProcessing(true);
    try {
      await base44.auth.redirectToLogin(createPageUrl("AccountSetup"));
    } catch (error) {
      console.error("Apple sign-in error:", error);
      setAuthSupported(false);
      setIsProcessing(false);
    }
  };

  const handleEmailSignIn = async () => {
    setIsProcessing(true);
    try {
      await base44.auth.redirectToLogin(createPageUrl("AccountSetup"));
    } catch (error) {
      console.error("Email sign-in error:", error);
      setAuthSupported(false);
      setIsProcessing(false);
    }
  };

  // DEV-ONLY: Long-press on logo to bypass
  const handleLogoPress = () => {
    if (!DEV_MODE) return;
    
    const timer = setTimeout(() => {
      if (confirm("[DEV MODE] Bypass authentication and simulate signed-in user?")) {
        handleDevBypass();
      }
    }, 3000);
    
    setLongPressTimer(timer);
  };

  const handleLogoRelease = () => {
    if (longPressTimer) {
      clearTimeout(longPressTimer);
      setLongPressTimer(null);
    }
  };

  return (
    <>
      <div 
        style={{ 
          height: "100vh",
          display: "flex",
          flexDirection: "column",
          background: "linear-gradient(180deg, #F4F7FB 0%, #EEF3F8 100%)",
          overflow: "hidden",
          position: "fixed",
          width: "100%",
          top: 0,
          left: 0
        }}
      >
        {/* Header */}
        <div style={{ paddingTop: "24px", paddingBottom: "4px", textAlign: "center", flexShrink: 0 }}>
          <h1 
            className="font-outfit"
            onMouseDown={handleLogoPress}
            onMouseUp={handleLogoRelease}
            onTouchStart={handleLogoPress}
            onTouchEnd={handleLogoRelease}
            style={{ 
              fontSize: "24px",
              fontWeight: 700,
              letterSpacing: "-0.01em",
              color: "#1A1A1A",
              userSelect: "none",
              WebkitUserSelect: "none"
            }}
          >
            CYCLE
          </h1>
        </div>

        {/* Hero Section */}
        <div style={{ 
          flex: 1, 
          display: "flex", 
          flexDirection: "column", 
          justifyContent: "center", 
          alignItems: "center",
          padding: "0 24px",
          minHeight: 0
        }}>
          {/* Headline */}
          <h2 
            className="font-outfit text-center"
            style={{ 
              fontSize: "32px",
              fontWeight: 700,
              color: "#1A1D21",
              lineHeight: "1.1",
              marginBottom: "12px",
              opacity: 0,
              animation: "fadeSlideUp 350ms ease-out forwards",
              animationDelay: "0ms"
            }}
          >
            Welcome to CYCLE
          </h2>
          
          {/* Subtext */}
          <p 
            className="font-inter text-center"
            style={{ 
              fontSize: "15px",
              color: "#374151",
              lineHeight: "1.4",
              maxWidth: "300px",
              marginBottom: "48px",
              opacity: 0,
              animation: "fadeSlideUp 350ms ease-out forwards",
              animationDelay: "100ms"
            }}
          >
            Your personalized energy system for balanced eating and optimal rhythm.
          </p>
        </div>

        {/* CTA Section - Above Bottom Nav */}
        <div style={{ padding: "0 24px", marginBottom: "48px", flexShrink: 0 }}>
          <div style={{
            opacity: 0,
            animation: "fadeSlideUp 350ms ease-out forwards",
            animationDelay: "200ms"
          }}>

            {authSupported ? (
              <>
                {/* Apple Sign In Button */}
                <button
                  onClick={handleAppleSignIn}
                  disabled={isProcessing}
                  className="w-full font-outfit transition-all duration-120 ease-out active:scale-105"
                  style={{
                    height: "54px",
                    borderRadius: "22px",
                    backgroundColor: "#000000",
                    color: "#FFFFFF",
                    fontSize: "15px",
                    fontWeight: 600,
                    border: "none",
                    cursor: isProcessing ? "not-allowed" : "pointer",
                    boxShadow: "0 8px 18px rgba(0,0,0,0.15)",
                    marginBottom: "12px",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    gap: "8px",
                    opacity: isProcessing ? 0.6 : 1
                  }}
                >
                  <Apple className="w-5 h-5" strokeWidth={2} />
                  Continue with Apple
                </button>

                {/* Email Sign In Button */}
                <button
                  onClick={handleEmailSignIn}
                  disabled={isProcessing}
                  className="w-full font-outfit transition-all duration-120 ease-out active:scale-105"
                  style={{
                    height: "54px",
                    borderRadius: "22px",
                    backgroundColor: "#FFFFFF",
                    color: "#1A1D21",
                    fontSize: "15px",
                    fontWeight: 600,
                    border: "2px solid #E5E7EB",
                    cursor: isProcessing ? "not-allowed" : "pointer",
                    boxShadow: "0 2px 8px rgba(0,0,0,0.05)",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    gap: "8px",
                    opacity: isProcessing ? 0.6 : 1
                  }}
                >
                  Continue with Email
                </button>

                {/* Helper Text */}
                <p 
                  className="font-inter text-center"
                  style={{
                    fontSize: "12px",
                    color: "#9CA3AF",
                    lineHeight: "1.3",
                    marginTop: "16px"
                  }}
                >
                  By continuing, you agree to our Terms of Service and Privacy Policy.
                </p>
              </>
            ) : (
              // Preview / Unsupported Environment Message
              <div 
                className="rounded-3xl p-6 text-center"
                style={{
                  backgroundColor: "#FFFFFF",
                  border: "1px solid #E5E7EB",
                  boxShadow: "0 4px 16px rgba(0,0,0,0.06)"
                }}
              >
                <div
                  className="inline-flex items-center justify-center mb-4"
                  style={{
                    width: "56px",
                    height: "56px",
                    borderRadius: "16px",
                    backgroundColor: "#FEF3C7"
                  }}
                >
                  <AlertCircle className="w-7 h-7" style={{ color: "#F59E0B" }} />
                </div>
                <h3 
                  className="font-outfit mb-2"
                  style={{ 
                    fontSize: "18px",
                    fontWeight: 700,
                    color: "#1A1D21"
                  }}
                >
                  Preview Mode
                </h3>
                <p 
                  className="font-inter mb-4"
                  style={{ 
                    fontSize: "14px",
                    color: "#6B7280",
                    lineHeight: "1.5"
                  }}
                >
                  Sign-in is not available in this preview environment. Please test on a device or production build.
                </p>
                {DEV_MODE && (
                  <p 
                    className="font-inter"
                    style={{ 
                      fontSize: "12px",
                      color: "#9CA3AF",
                      fontStyle: "italic"
                    }}
                  >
                    [DEV] Long-press the logo above to bypass authentication
                  </p>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Hide bottom navigation */}
      <style>{`
        nav { display: none !important; }
        
        @keyframes fadeSlideUp {
          from {
            opacity: 0;
            transform: translateY(12px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        .active\\:scale-105:active {
          transform: scale(1.05);
        }
      `}</style>
    </>
  );
}