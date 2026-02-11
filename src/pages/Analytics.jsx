import React, { useState, useEffect, useRef } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { TrendingUp, Clock, Moon, CheckCircle, Lock } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { createPageUrl } from "@/utils";

import WeeklyProgressBars from "../components/analytics/WeeklyProgressBars";
import InsightsTab from "../components/analytics/InsightsTab";
import ProgressMetrics from "../components/analytics/ProgressMetrics";
import { useScrollBehavior } from "../components/scroll/useScrollBehavior";
import { getSubscriptionStatus } from "../components/paywall/paywallUtils";
import { getWeeklyAnalytics, getDailyBreakdown, formatWeekRange } from "../components/analytics/analyticsCore";
import { loadCycleEvents } from "../components/cycle/cycleEvents";
import { 
  getOutcomeMetrics,
  getDebugEvents
} from "../components/analytics/eventMetrics";

export default function AnalyticsPage() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [membershipStatus, setMembershipStatus] = useState(() => {
    // Load cached status to prevent flicker
    const cached = sessionStorage.getItem("membership-status-cache");
    return cached || "loading";
  });
  const [showUpgradeModal, setShowUpgradeModal] = useState(false);
  const [activeTab, setActiveTab] = useState("overview");
  const [analytics, setAnalytics] = useState(null);
  const [selectedDay, setSelectedDay] = useState(null);
  const [showDebug, setShowDebug] = useState(false);
  const [debugData, setDebugData] = useState(null);
  const [metricsData, setMetricsData] = useState(null);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const startYRef = useRef(0);
  
  // Always scroll to top on Analytics
  useScrollBehavior("scrollToTop");

  // CRITICAL: Guard - check authentication and subscription
  useEffect(() => {
    const checkAccess = async () => {
      try {
        await base44.auth.me();
      } catch {
        console.log("[ANALYTICS] Not authenticated -> Routing to RootGate");
        navigate(createPageUrl("RootGate"), { replace: true });
        return;
      }

      const subscriptionResult = getSubscriptionStatus();
      const hasAccess = 
        subscriptionResult.status === "active" || 
        subscriptionResult.status === "trial_active";
      
      if (!hasAccess) {
        console.log("[ANALYTICS] No subscription -> Routing to StartMembership");
        navigate(createPageUrl("StartMembership"), { replace: true });
        return;
      }

      const newStatus = hasAccess ? "active" : "inactive";
      setMembershipStatus(newStatus);
      // Cache status to prevent flicker on tab switches
      sessionStorage.setItem("membership-status-cache", newStatus);
    };

    checkAccess();
  }, [navigate]);

  // Compute analytics from cycle events AND persisted metrics
  useEffect(() => {
    const computeAnalytics = async () => {
      const weeklyData = getWeeklyAnalytics();
      const dailyData = getDailyBreakdown();
      
      // Load metrics from persisted events
      const outcomes = await getOutcomeMetrics();
      
      setAnalytics({
        weekly: weeklyData,
        daily: dailyData
      });
      
      setMetricsData(outcomes);
      
      // Debug logging
      const events = loadCycleEvents();
      console.log("[ANALYTICS] Total events:", events.length);
      console.log("[ANALYTICS] Outcomes in last 7 days:", weeklyData);
      console.log("[ANALYTICS] Daily breakdown:", dailyData);
      console.log("[ANALYTICS] Metrics from DB:", outcomes);
    };
    
    computeAnalytics();
    
    // Recompute on visibility change
    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        computeAnalytics();
      }
    };
    
    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => document.removeEventListener('visibilitychange', handleVisibilityChange);
  }, []);

  // Pull-to-refresh
  const handleTouchStart = (e) => {
    if (window.scrollY === 0) {
      startYRef.current = e.touches[0].clientY;
    }
  };

  const handleTouchMove = (e) => {
    if (window.scrollY === 0 && !isRefreshing) {
      const currentY = e.touches[0].clientY;
      const diff = currentY - startYRef.current;
      
      if (diff > 80) {
        setIsRefreshing(true);
        // Recompute analytics
        const weeklyData = getWeeklyAnalytics();
        const dailyData = getDailyBreakdown();
        setAnalytics({ weekly: weeklyData, daily: dailyData });
        getOutcomeMetrics().then(outcomes => setMetricsData(outcomes));
        setTimeout(() => setIsRefreshing(false), 1000);
      }
    }
  };

  useEffect(() => {
    document.addEventListener("touchstart", handleTouchStart);
    document.addEventListener("touchmove", handleTouchMove);
    return () => {
      document.removeEventListener("touchstart", handleTouchStart);
      document.removeEventListener("touchmove", handleTouchMove);
    };
  }, [isRefreshing]);



  // Calculate stats from persisted events
  const completedCycles = metricsData?.completedCycles || 0;
  const perfectCycles = metricsData?.perfectCycles || 0;
  const cheatCycles = metricsData?.cheatCycles || 0;
  const weekRange = formatWeekRange();
  
  const qualityStats = [
    {
      label: "Perfect cycles",
      value: perfectCycles,
      color: "#2E4A70",
      description: "Real & Simple food + timing respected"
    },
    {
      label: "Cheat cycles",
      value: cheatCycles,
      color: "#F59E0B",
      description: "Timing or food rule broken"
    }
  ];

  const stats = [
    {
      icon: CheckCircle,
      color: "#10B981",
      title: "Completed cycles this week",
      value: completedCycles > 0 ? completedCycles : "—",
      subtitle: completedCycles > 0 ? `Full cycles in the last 7 days` : "Start your first cycle to track progress"
    }
  ];

  return (
    <div 
      style={{ 
        background: "linear-gradient(180deg, #F4F7FB 0%, #EEF3F8 100%)",
        paddingTop: "40px",
        paddingBottom: "140px",
        minHeight: "100vh",
        overflowY: "auto",
        overscrollBehavior: "contain"
      }}
    >
      {/* Pull-to-refresh indicator */}
      {isRefreshing && (
        <div
          style={{
            position: "fixed",
            top: "40px",
            left: "50%",
            transform: "translateX(-50%)",
            zIndex: 100,
            backgroundColor: "rgba(46, 74, 112, 0.95)",
            padding: "8px 16px",
            borderRadius: "20px",
            color: "#FFFFFF",
            fontSize: "13px",
            fontWeight: 500,
            animation: "fadeIn 200ms ease-out"
          }}
          className="font-inter"
        >
          Refreshing...
        </div>
      )}
      {/* Header */}
      <div className="px-6 mb-8">
        <h1 
          className="font-outfit text-center mb-6"
          style={{ 
            fontSize: "20px",
            fontWeight: 700,
            letterSpacing: "-0.01em",
            color: "#1A1A1A"
          }}
        >
          CYCLE
        </h1>
        <h2 
          className="font-outfit mb-2"
          style={{ 
            fontSize: "24px",
            fontWeight: 700,
            color: "#1A1D21"
          }}
        >
          Analytics
        </h2>
        <p 
          className="font-inter mb-5"
          style={{ 
            fontSize: "14px",
            color: "#6B7280"
          }}
        >
          Track your Real & Simple rhythm
        </p>

        {/* Tabs */}
        {membershipStatus === "active" && (
          <div 
            className="flex gap-2 p-1 rounded-2xl mb-6"
            style={{
              backgroundColor: "#F3F4F6"
            }}
          >
            <button
              onClick={() => setActiveTab("overview")}
              className="flex-1 py-2 rounded-xl font-inter transition-all duration-150"
              style={{
                fontSize: "13px",
                fontWeight: 600,
                backgroundColor: activeTab === "overview" ? "#FFFFFF" : "transparent",
                color: activeTab === "overview" ? "#1A1D21" : "#64748B",
                border: "none",
                cursor: "pointer",
                boxShadow: activeTab === "overview" ? "0 1px 3px rgba(0,0,0,0.1)" : "none"
              }}
            >
              Overview
            </button>
            <button
              onClick={() => setActiveTab("progress")}
              className="flex-1 py-2 rounded-xl font-inter transition-all duration-150"
              style={{
                fontSize: "13px",
                fontWeight: 600,
                backgroundColor: activeTab === "progress" ? "#FFFFFF" : "transparent",
                color: activeTab === "progress" ? "#1A1D21" : "#64748B",
                border: "none",
                cursor: "pointer",
                boxShadow: activeTab === "progress" ? "0 1px 3px rgba(0,0,0,0.1)" : "none"
              }}
            >
              Progress
            </button>
            <button
              onClick={() => setActiveTab("insights")}
              className="flex-1 py-2 rounded-xl font-inter transition-all duration-150"
              style={{
                fontSize: "13px",
                fontWeight: 600,
                backgroundColor: activeTab === "insights" ? "#FFFFFF" : "transparent",
                color: activeTab === "insights" ? "#1A1D21" : "#64748B",
                border: "none",
                cursor: "pointer",
                boxShadow: activeTab === "insights" ? "0 1px 3px rgba(0,0,0,0.1)" : "none"
              }}
            >
              Insights
            </button>
          </div>
        )}
      </div>

      {/* Content based on active tab */}
      {membershipStatus === "loading" ? (
        // Loading State - Neutral skeleton
        <div className="px-6">
          <div
            className="rounded-3xl p-8 text-center"
            style={{
              backgroundColor: "#FFFFFF",
              boxShadow: "0 4px 16px rgba(0, 0, 0, 0.06)",
              border: "1px solid #E1E6ED"
            }}
          >
            <div 
              className="animate-spin rounded-full h-12 w-12 border-b-2 mx-auto mb-4"
              style={{ borderColor: "#2E4A70" }}
            />
            <p className="font-inter" style={{ fontSize: "14px", color: "#9CA3AF" }}>
              Loading...
            </p>
          </div>
        </div>
      ) : membershipStatus === "inactive" ? (
        <div className="px-6">
          <div
            onClick={() => setShowUpgradeModal(true)}
            className="rounded-3xl p-8 text-center transition-all duration-150 active:scale-98"
            style={{
              backgroundColor: "#FFFFFF",
              boxShadow: "0 4px 16px rgba(0, 0, 0, 0.06)",
              border: "1px solid #E1E6ED",
              cursor: "pointer"
            }}
          >
            <div 
              className="inline-flex items-center justify-center mb-4"
              style={{
                width: "64px",
                height: "64px",
                borderRadius: "20px",
                backgroundColor: "#E3EBF5"
              }}
            >
              <Lock className="w-8 h-8" style={{ color: "#2E4A70" }} strokeWidth={2} />
            </div>
            <h3 
              className="font-outfit mb-2"
              style={{
                fontSize: "20px",
                fontWeight: 700,
                color: "#1A1D21"
              }}
            >
              Unlock Full Analytics
            </h3>
            <p 
              className="font-inter mb-6"
              style={{
                fontSize: "14px",
                color: "#6B7280",
                lineHeight: "1.5"
              }}
            >
              Get detailed insights with sparklines, averages, and trends to optimize your cycles
            </p>
            <div
              className="w-full py-4 rounded-3xl font-outfit"
              style={{
                backgroundColor: "#2E4A70",
                color: "#FFFFFF",
                fontSize: "15px",
                fontWeight: 600,
                boxShadow: "0 4px 16px rgba(46,74,112,0.25)"
              }}
            >
              Start 7-Day Free Trial
            </div>
          </div>
        </div>
      ) : activeTab === "progress" ? (
        <>
          <div className="px-6 mb-5">
            <div 
              className="rounded-3xl"
              style={{
                backgroundColor: "#FFFFFF",
                boxShadow: "0 4px 16px rgba(0, 0, 0, 0.06)",
                border: "1px solid #E1E6ED",
                padding: "20px"
              }}
            >
              <h3 
                className="font-outfit mb-3"
                style={{
                  fontSize: "15px",
                  fontWeight: 700,
                  color: "#1A1D21"
                }}
              >
                This Week
              </h3>
              <WeeklyProgressBars 
                weeklyProgress={analytics?.daily || []} 
                onDaySelect={setSelectedDay}
              />
            </div>
          </div>
          
          <ProgressMetrics />
        </>
      ) : activeTab === "insights" ? (
        <InsightsTab analytics={analytics} />
      ) : (
        <div className="px-6" style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
          {completedCycles === 0 ? (
            <div
              className="rounded-3xl p-8 text-center"
              style={{
                backgroundColor: "#FFFFFF",
                boxShadow: "0 4px 16px rgba(0, 0, 0, 0.06)",
                border: "1px solid #E1E6ED"
              }}
            >
              <p 
                className="font-inter"
                style={{
                  fontSize: "14px",
                  color: "#9CA3AF"
                }}
              >
                No data yet. Start your first cycle to see analytics.
              </p>
            </div>
          ) : (
            <>
              {/* Cycle Quality Section */}
              <div>
                <h3 
                  className="font-outfit mb-4"
                  style={{
                    fontSize: "18px",
                    fontWeight: 700,
                    color: "#1A1D21"
                  }}
                >
                  Cycle Quality
                </h3>
                <div 
                  className="rounded-3xl p-5"
                  style={{
                    backgroundColor: "#FFFFFF",
                    boxShadow: "0 4px 16px rgba(0, 0, 0, 0.06)",
                    border: "1px solid #E1E6ED"
                  }}
                >
                  {qualityStats.map((item, idx) => (
                    <div 
                      key={idx}
                      style={{
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                        paddingTop: idx > 0 ? "12px" : "0",
                        paddingBottom: "12px",
                        borderBottom: idx < qualityStats.length - 1 ? "1px solid #F3F4F6" : "none"
                      }}
                    >
                      <div style={{ flex: 1 }}>
                        <p 
                          className="font-inter mb-1"
                          style={{
                            fontSize: "14px",
                            fontWeight: 600,
                            color: "#1A1D21"
                          }}
                        >
                          {item.label}
                        </p>
                        <p 
                          className="font-inter"
                          style={{
                            fontSize: "12px",
                            color: "#9CA3AF"
                          }}
                        >
                          {item.description}
                        </p>
                      </div>
                      <div 
                        className="font-outfit"
                        style={{
                          fontSize: "24px",
                          fontWeight: 700,
                          color: item.color,
                          minWidth: "40px",
                          textAlign: "right"
                        }}
                      >
                        {item.value}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Completed Cycles */}
              <div
                className="rounded-3xl p-5"
                style={{
                  backgroundColor: "#FFFFFF",
                  boxShadow: "0 4px 16px rgba(0, 0, 0, 0.06)",
                  border: "1px solid #E1E6ED"
                }}
              >
                <div className="flex items-start gap-4">
                  <div 
                    className="flex items-center justify-center flex-shrink-0"
                    style={{
                      width: "48px",
                      height: "48px",
                      borderRadius: "12px",
                      backgroundColor: "#10B98120"
                    }}
                  >
                    <CheckCircle className="w-6 h-6" style={{ color: "#10B981", strokeWidth: 2 }} />
                  </div>
                  <div className="flex-1">
                    <h3 
                      className="font-outfit mb-2"
                      style={{ 
                        fontSize: "14px",
                        fontWeight: 600,
                        color: "#64748B"
                      }}
                    >
                      Completed cycles this week
                    </h3>
                    <p 
                      className="font-outfit mb-1"
                      style={{ 
                        fontSize: "28px",
                        fontWeight: 700,
                        color: "#1A1D21"
                      }}
                    >
                      {completedCycles}
                    </p>
                    <p 
                      className="font-inter"
                      style={{ 
                        fontSize: "13px",
                        color: "#9CA3AF"
                      }}
                    >
                      Full cycles in the last 7 days
                    </p>
                  </div>
                </div>
              </div>

              {/* Debug Toggle */}
              <button
                onClick={async () => {
                  if (!showDebug) {
                    const data = await getDebugEvents();
                    setDebugData(data);
                  }
                  setShowDebug(!showDebug);
                }}
                className="font-inter text-xs"
                style={{
                  color: "#9CA3AF",
                  textDecoration: "underline",
                  background: "none",
                  border: "none",
                  cursor: "pointer",
                  padding: "8px"
                }}
              >
                {showDebug ? "Hide Debug" : "Show Analytics Debug"}
              </button>

              {/* Debug Section */}
              {showDebug && debugData && (
                <div
                  className="rounded-3xl p-4"
                  style={{
                    backgroundColor: "#F9FAFB",
                    border: "1px solid #E5E7EB"
                  }}
                >
                  <h4 className="font-outfit mb-3" style={{ fontSize: "13px", fontWeight: 700, color: "#1A1D21" }}>
                    Analytics Debug (Last 5 Events)
                  </h4>
                  
                  {Object.entries(debugData).map(([key, events]) => (
                    <div key={key} style={{ marginBottom: "16px" }}>
                      <p className="font-inter mb-2" style={{ fontSize: "11px", fontWeight: 600, color: "#6B7280" }}>
                        {key}:
                      </p>
                      {events.length === 0 ? (
                        <p className="font-inter" style={{ fontSize: "10px", color: "#9CA3AF" }}>
                          No events
                        </p>
                      ) : (
                        <div style={{ fontSize: "10px", fontFamily: "monospace", color: "#374151" }}>
                          {events.map((e, i) => (
                            <div key={i} style={{ marginBottom: "4px" }}>
                              {JSON.stringify({
                                id: e.id.slice(0, 8),
                                duration: e.duration_minutes ? `${e.duration_minutes}m` : undefined,
                                result: e.result,
                                created: new Date(e.created_date).toLocaleString()
                              }, null, 2).replace(/[{}"]/g, '')}
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </>
          )}
        </div>
      )}

      {/* Bottom fade gradient for depth */}
      <div 
        style={{
          position: "fixed",
          bottom: "102px",
          left: 0,
          right: 0,
          height: "40px",
          background: "linear-gradient(to top, rgba(249,251,249,0.95), transparent)",
          pointerEvents: "none",
          zIndex: 10
        }}
      />

      {/* Upgrade Modal */}
      {showUpgradeModal && (
        <>
          <div 
            className="fixed inset-0 z-50"
            style={{
              backgroundColor: "rgba(0, 0, 0, 0.4)",
              animation: "overlayFadeIn 180ms ease-out"
            }}
            onClick={() => setShowUpgradeModal(false)}
          />
          <div 
            className="fixed inset-0 z-50 flex items-center justify-center"
            style={{
              paddingTop: "max(env(safe-area-inset-top, 0px), 16px)",
              paddingBottom: "max(env(safe-area-inset-bottom, 0px), 16px)",
              paddingLeft: "24px",
              paddingRight: "24px"
            }}
          >
            <div 
              className="rounded-3xl p-6"
              style={{
                backgroundColor: "#FFFFFF",
                boxShadow: "0 8px 32px rgba(0,0,0,0.2)",
                animation: "modalSlideIn 240ms cubic-bezier(0.34, 1.56, 0.64, 1)",
                maxWidth: "400px",
                width: "100%",
                maxHeight: "85vh",
                overflowY: "auto"
              }}
            >
            <h3 className="font-outfit mb-3 text-center" style={{ fontSize: "22px", fontWeight: 700, color: "#1A1D21" }}>
              Unlock Full Analytics
            </h3>
            <p className="font-inter mb-6 text-center" style={{ fontSize: "14px", color: "#6B7280", lineHeight: "1.5" }}>
              Get detailed insights, trends, and sparklines to optimize your cycles with CYCLE Pro.
            </p>
            
            <div className="mb-6" style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
              <div className="flex items-center gap-3">
                <div style={{ width: "4px", height: "4px", borderRadius: "2px", backgroundColor: "#2E4A70" }} />
                <span className="font-inter" style={{ fontSize: "13px", color: "#1A1D21" }}>Full analytics dashboard</span>
              </div>
              <div className="flex items-center gap-3">
                <div style={{ width: "4px", height: "4px", borderRadius: "2px", backgroundColor: "#2E4A70" }} />
                <span className="font-inter" style={{ fontSize: "13px", color: "#1A1D21" }}>Unlimited notes</span>
              </div>
              <div className="flex items-center gap-3">
                <div style={{ width: "4px", height: "4px", borderRadius: "2px", backgroundColor: "#2E4A70" }} />
                <span className="font-inter" style={{ fontSize: "13px", color: "#1A1D21" }}>1-hour fast extension</span>
              </div>
            </div>

            <button
              onClick={() => {
                setShowUpgradeModal(false);
                setTimeout(() => {
                  navigate(createPageUrl("Subscription"));
                }, 200);
              }}
              className="w-full font-outfit py-4 rounded-3xl transition-all duration-120 active:scale-105 mb-3"
              style={{
                backgroundColor: "#2E4A70",
                color: "#FFFFFF",
                fontSize: "15px",
                fontWeight: 600,
                border: "none",
                cursor: "pointer",
                boxShadow: "0 4px 16px rgba(46,74,112,0.3)"
              }}
            >
              Start 7-Day Free Trial
            </button>
            
            <button
              onClick={() => setShowUpgradeModal(false)}
              className="w-full font-inter py-3 rounded-2xl transition-all duration-120 active:scale-98"
              style={{
                backgroundColor: "transparent",
                color: "#64748B",
                fontSize: "14px",
                fontWeight: 500,
                border: "none",
                cursor: "pointer"
              }}
            >
              Maybe Later
            </button>
            </div>
          </div>
        </>
      )}

      <style>{`
        @keyframes overlayFadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        @keyframes modalSlideIn {
          from { 
            opacity: 0; 
            transform: translateY(12px);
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
        .active\\:scale-105:active {
          transform: scale(1.05);
        }
        .active\\:scale-98:active {
          transform: scale(0.98);
        }
      `}</style>
    </div>
  );
}