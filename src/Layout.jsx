import React, { useState, useEffect, useRef } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { BookOpen, BarChart3, Plus, Book, User, Sun, Moon } from "lucide-react";
import { getSubscriptionStatus } from "./components/paywall/paywallUtils";
import RootSplash from "./components/splash/RootSplash";
import { useAppGateStatus } from "./components/routing/AppRouter";
import { reconcilePendingAction } from "./components/timers/reconcilePendingAction";
import { AnimatePresence, motion } from "framer-motion";

export default function Layout({ children, currentPageName }) {
  const appGateStatus = useAppGateStatus();
  const location = useLocation();
  const navigate = useNavigate();
  const [hubExpanded, setHubExpanded] = useState(false);
  const [locked, setLocked] = useState(false);
  const [toastMessage, setToastMessage] = useState("");
  const previousPageRef = useRef(null);
  const isSplashScreen = currentPageName === "Splash";
  const isSignIn = currentPageName === "SignIn";
  const isOnboarding = currentPageName === "Onboarding";
  const isAccountSetup = currentPageName === "AccountSetup";
  const isWelcome = currentPageName === "Welcome";
  const isSubscriptionSuccess = currentPageName === "SubscriptionSuccess";
  const isStartMembership = currentPageName === "StartMembership";
  
  const toast = (message) => {
    setToastMessage(message);
    setTimeout(() => setToastMessage(""), 3000);
  };

  // Determine slide direction for iOS-style transitions
  const getSlideDirection = () => {
    const tabOrder = ["Notes", "Analytics", "Day", "Learn", "Profile"];
    const currentIndex = tabOrder.indexOf(currentPageName);
    const previousIndex = tabOrder.indexOf(previousPageRef.current);
    
    if (currentIndex === -1 || previousIndex === -1) return 0;
    return currentIndex > previousIndex ? 1 : -1;
  };

  useEffect(() => {
    previousPageRef.current = currentPageName;
  }, [currentPageName]);

  // CRITICAL: Check paywall status - but ONLY enforce for manual navigation
  useEffect(() => {
    const subscriptionResult = getSubscriptionStatus();
    const hasAccess = 
      subscriptionResult.status === "active" || 
      subscriptionResult.status === "trial_active";
    
    setLocked(!hasAccess);
    
    // Only log, do not redirect (AppRouter handles initial routing)
    const isPremiumPage = !isStartMembership && !isSplashScreen && !isSignIn && !isOnboarding && !isAccountSetup && !isWelcome && !isSubscriptionSuccess;
    
    if (!hasAccess && isPremiumPage) {
      console.log("[LAYOUT] User on premium page without subscription:", location.pathname);
      console.log("[LAYOUT] Subscription status:", subscriptionResult);
      // Deep link protection - only redirect if this is a direct navigation attempt
      const isDirectNavigation = window.performance && window.performance.navigation.type === 1;
      if (isDirectNavigation) {
        console.log("[LAYOUT] Direct navigation detected - enforcing paywall");
        navigate(createPageUrl("StartMembership"), { replace: true });
      }
    }
  }, [location.pathname]);
  
  // CRITICAL: Reconcile pending actions on mount and route changes
  useEffect(() => {
    reconcilePendingAction(navigate, toast);
  }, [location.pathname, navigate]);
  
  // CRITICAL: Reconcile on visibility change
  useEffect(() => {
    const handleVisibilityChange = () => {
      if (document.visibilityState === "visible") {
        console.log("[LAYOUT] Tab became visible - reconciling pending actions");
        reconcilePendingAction(navigate, toast);
      }
    };
    
    document.addEventListener("visibilitychange", handleVisibilityChange);
    return () => document.removeEventListener("visibilitychange", handleVisibilityChange);
  }, [navigate]);
  
  // CRITICAL: Reconcile on window focus
  useEffect(() => {
    const handleFocus = () => {
      console.log("[LAYOUT] Window focused - reconciling pending actions");
      reconcilePendingAction(navigate, toast);
    };
    
    window.addEventListener("focus", handleFocus);
    return () => window.removeEventListener("focus", handleFocus);
  }, [navigate]);

  const navItems = [
    { name: "Notes", path: createPageUrl("Notes"), icon: Book, label: "Notes" },
    { name: "Analytics", path: createPageUrl("Analytics"), icon: BarChart3, label: "Analytics" },
    { name: "Center", path: "#", icon: Plus, label: "", isCenter: true },
    { name: "Learn", path: createPageUrl("Learn"), icon: BookOpen, label: "Learn" },
    { name: "Profile", path: createPageUrl("Profile"), icon: User, label: "Profile" },
  ];

  const isActive = (path) => {
    if (path === "#") return false;
    return location.pathname === path;
  };

  const handleCenterClick = (e) => {
    e.preventDefault();
    setHubExpanded(!hubExpanded);
    // Light haptic feedback
    if (navigator.vibrate) {
      navigator.vibrate(10);
    }
  };

  const handleDayCycle = () => {
    // Medium haptic feedback
    if (navigator.vibrate) {
      navigator.vibrate(20);
    }
    // Close modal with smooth animation
    setHubExpanded(false);
    // Navigate after animation completes
    setTimeout(() => {
      navigate(createPageUrl("Day"));
    }, 200);
  };

  const handleNightFast = () => {
    // Medium haptic feedback
    if (navigator.vibrate) {
      navigator.vibrate(20);
    }
    // Close modal with smooth animation
    setHubExpanded(false);
    // Navigate after animation completes
    setTimeout(() => {
      navigate(createPageUrl("Night"));
    }, 200);
  };

  if (isSplashScreen || isSignIn || isOnboarding || isAccountSetup || isWelcome || isSubscriptionSuccess || isStartMembership) {
    return <>{children}</>;
  }

  // If locked, only show StartMembership page without navigation
  if (locked) {
    return <>{children}</>;
  }

  return (
    <>
      {/* Root-level Splash Overlay */}
      <RootSplash appGateStatus={appGateStatus} />

      <div className="min-h-screen" style={{ background: "linear-gradient(180deg, #F4F7FB 0%, #EEF3F8 100%)" }}>
        <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&family=Outfit:wght@400;500;600;700&display=swap');

        :root {
          /* Light mode colors */
          --bg-gradient-start: #F4F7FB;
          --bg-gradient-end: #EEF3F8;
          --text-primary: #1A1D21;
          --text-secondary: #6B7280;
          --card-bg: #FFFFFF;
          --card-border: #E5E7EB;
          --nav-bg: #0F1113;
          --button-primary: #2E4A70;
          --button-hover: #3A5A85;
        }

        @media (prefers-color-scheme: dark) {
          :root {
            --bg-gradient-start: #0F1113;
            --bg-gradient-end: #1A1D21;
            --text-primary: #F9FAFB;
            --text-secondary: #9CA3AF;
            --card-bg: #1F2937;
            --card-border: #374151;
            --nav-bg: #0F1113;
            --button-primary: #3A5A85;
            --button-hover: #4A6A95;
          }
        }

        * {
          font-family: 'Inter', sans-serif;
          -webkit-font-smoothing: antialiased;
          -moz-osx-font-smoothing: grayscale;
        }

        /* Preload fonts for splash */
        .font-outfit {
          font-family: 'Outfit', sans-serif;
        }

        html, body {
          overscroll-behavior: none;
          -webkit-overflow-scrolling: touch;
          background: linear-gradient(180deg, var(--bg-gradient-start) 0%, var(--bg-gradient-end) 100%);
        }

        /* Hide all scrollbars */
        * {
          scrollbar-width: none; /* Firefox */
          -ms-overflow-style: none; /* IE and Edge */
        }
        *::-webkit-scrollbar {
          display: none; /* Chrome, Safari, Opera */
        }

        /* Disable text selection on interactive elements */
        button, nav, a, [role="button"], [role="link"] {
          -webkit-user-select: none;
          -moz-user-select: none;
          -ms-user-select: none;
          user-select: none;
          -webkit-touch-callout: none;
        }

        .font-inter { font-family: 'Inter', sans-serif; }
        .font-outfit { font-family: 'Outfit', sans-serif; }
        
        @keyframes bloomExpand {
          0% {
            opacity: 0;
            transform: scale(0.92) translateY(8px);
          }
          100% {
            opacity: 1;
            transform: scale(1) translateY(0);
          }
        }

        @keyframes buttonStagger1 {
          0% {
            opacity: 0;
            transform: translateY(12px);
          }
          100% {
            opacity: 1;
            transform: translateY(0);
          }
        }

        @keyframes buttonStagger2 {
          0% {
            opacity: 0;
            transform: translateY(12px);
          }
          100% {
            opacity: 1;
            transform: translateY(0);
          }
        }
      `}</style>

      <main className="pb-24" style={{ 
        opacity: hubExpanded ? 0.6 : 1, 
        transform: hubExpanded ? "scale(0.98)" : "scale(1)",
        transition: "opacity 250ms ease-out, transform 250ms ease-out",
        pointerEvents: hubExpanded ? "none" : "auto",
        position: "relative"
      }}>
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={location.pathname}
            initial={{ 
              x: getSlideDirection() * 100,
              opacity: 0
            }}
            animate={{ 
              x: 0,
              opacity: 1
            }}
            exit={{ 
              x: getSlideDirection() * -100,
              opacity: 0
            }}
            transition={{
              type: "tween",
              ease: [0.4, 0, 0.2, 1],
              duration: 0.3
            }}
            style={{
              width: "100%",
              position: "absolute",
              top: 0,
              left: 0,
              right: 0
            }}
          >
            {children}
          </motion.div>
        </AnimatePresence>
      </main>

      {/* Backdrop overlay when expanded */}
      {hubExpanded && (
        <div 
          className="fixed inset-0 z-40"
          style={{
            backgroundColor: "rgba(0, 0, 0, 0.1)",
            backdropFilter: "blur(3px)",
            WebkitBackdropFilter: "blur(3px)",
            animation: "fadeIn 200ms ease-out"
          }}
          onClick={() => setHubExpanded(false)}
        />
      )}

      {/* Mode Selection Buttons (when expanded) */}
      {hubExpanded && (
        <div 
          className="fixed left-6 right-6 z-50"
          style={{
            bottom: `calc(110px + env(safe-area-inset-bottom))`,
            display: "flex",
            gap: "12px",
            opacity: hubExpanded ? 1 : 0,
            transform: hubExpanded ? "scale(1) translateY(0)" : "scale(0.95) translateY(10px)",
            transition: "opacity 250ms ease-out, transform 250ms cubic-bezier(0.34, 1.56, 0.64, 1)"
          }}
        >
          <button
            onClick={handleDayCycle}
            className="flex-1 flex items-center justify-center gap-3 py-5 rounded-3xl font-outfit transition-all duration-120 active:scale-98"
            style={{
              backgroundColor: "#2E4A70",
              color: "#FFFFFF",
              fontSize: "15px",
              fontWeight: 600,
              border: "none",
              boxShadow: "0 8px 18px rgba(46,74,112,0.3)",
              cursor: "pointer"
            }}
          >
            <Sun className="w-5 h-5" strokeWidth={2.5} />
            Day Cycle
          </button>

          <button
            onClick={handleNightFast}
            className="flex-1 flex items-center justify-center gap-3 py-5 rounded-3xl font-outfit transition-all duration-120 active:scale-98"
            style={{
              backgroundColor: "#1F2937",
              color: "#FFFFFF",
              fontSize: "15px",
              fontWeight: 600,
              border: "none",
              boxShadow: "0 8px 18px rgba(31,41,55,0.3)",
              cursor: "pointer"
            }}
          >
            <Moon className="w-5 h-5" strokeWidth={2.5} />
            Night Fast
          </button>
        </div>
      )}

      {/* Premium Bottom Hub */}
      <nav 
        className="fixed left-6 right-6 z-50"
        style={{
          bottom: "calc(24px + env(safe-area-inset-bottom))",
          backgroundColor: "#0F1113",
          borderRadius: "24px",
          height: "76px",
          boxShadow: "0 -2px 12px rgba(0,0,0,0.25)"
        }}
      >
        <div className="flex items-center justify-around h-full px-4">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = isActive(item.path);
            
            if (item.isCenter) {
              return (
                <button
                  key={item.name}
                  onClick={handleCenterClick}
                  className="flex flex-col items-center justify-center transition-all duration-150 ease-out active:scale-96"
                  style={{
                    transform: hubExpanded ? "scale(1.05)" : "scale(1)"
                  }}
                >
                  <div
                    className="rounded-full flex items-center justify-center"
                    style={{
                      width: "56px",
                      height: "56px",
                      backgroundColor: "#2E4A70",
                      boxShadow: hubExpanded 
                        ? "0 0 24px rgba(46,74,112,0.6)" 
                        : "0 0 12px rgba(46,74,112,0.25)",
                      transform: hubExpanded ? "rotate(45deg)" : "rotate(0deg)",
                      transition: "all 300ms cubic-bezier(0.34, 1.56, 0.64, 1)",
                      animation: !hubExpanded ? "pulse 2s ease-in-out infinite" : "none"
                    }}
                  >
                    <Icon 
                      className="w-7 h-7"
                      strokeWidth={2.5}
                      style={{ color: "#FFFFFF" }}
                    />
                  </div>
                </button>
              );
            }

            return (
              <Link
                key={item.name}
                to={item.path}
                className="flex flex-col items-center justify-center gap-1 transition-all duration-150 ease-out active:scale-96"
                style={{
                  transform: active ? "scale(1.05)" : "scale(1)"
                }}
              >
                <Icon 
                  className="w-6 h-6"
                  strokeWidth={2}
                  style={{ 
                    color: active ? "#FFFFFF" : "#A8B0BA",
                    filter: active ? "drop-shadow(0 0 8px rgba(255,255,255,0.3))" : "none"
                  }}
                />
                {item.label && (
                  <span 
                    className="text-xs font-inter"
                    style={{
                      fontWeight: 500,
                      fontSize: "10px",
                      color: active ? "#FFFFFF" : "#C9CFD6"
                    }}
                  >
                    {item.label}
                  </span>
                )}
              </Link>
            );
          })}
        </div>
      </nav>

      <style>{`
        .active\\:scale-96:active {
          transform: scale(0.96) !important;
        }
        .active\\:scale-98:active {
          transform: scale(0.98) !important;
        }
        @keyframes fadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        @keyframes pulse {
          0%, 100% { box-shadow: 0 0 12px rgba(46,74,112,0.25); }
          50% { box-shadow: 0 0 20px rgba(46,74,112,0.4); }
        }
      `}</style>
      </div>
    </>
  );
}