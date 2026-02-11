import React, { useState, useEffect, useRef } from "react";
import { base44 } from "@/api/base44Client";
import { useMutation, useQueryClient } from "@tanstack/react-query";

import HeroTimer from "../components/home/HeroTimer";
import EndNightFastModal from "../components/cycle/EndNightFastModal";
import { 
  createSession, 
  getActiveSession, 
  updateSessionStatus, 
  clearSession, 
  canStartNewSession, 
  SessionType, 
  SessionStatus 
} from "../components/session/sessionManager";
import SessionBlockModal from "../components/session/SessionBlockModal";
import { isAppLocked } from "../components/paywall/paywallUtils";
import { useScrollBehavior } from "../components/scroll/useScrollBehavior";
import { useNavigate, useLocation } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { appendCycleEvent } from "../components/cycle/cycleEvents";
import { saveNightFastEvent } from "../components/analytics/persistEvents";
import NightFastStats from "../components/analytics/NightFastStats";

export default function NightPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const [mode, setMode] = useState("nightIdle");
  const [startedAt, setStartedAt] = useState(null);
  const [elapsed, setElapsed] = useState(0);
  const [showToast, setShowToast] = useState(false);
  const [toastMessage, setToastMessage] = useState("");
  const [showSessionBlock, setShowSessionBlock] = useState(false);
  const [blockedSessionType, setBlockedSessionType] = useState(null);
  const [showEndModal, setShowEndModal] = useState(false);
  const [nightFastDuration, setNightFastDuration] = useState(0);
  const timerRef = useRef(null);
  
  const queryClient = useQueryClient();
  
  // Always scroll to top on Home
  useScrollBehavior("scrollToTop");

  const createLogMutation = useMutation({
    mutationFn: (logData) => base44.entities.CycleLog.create(logData),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['cycle-logs'] }),
  });

  useEffect(() => {
    // Check for active session from unified system
    const session = getActiveSession();
    if (session && session.sessionType === SessionType.NIGHT_FAST) {
      setMode("nightFast");
      setStartedAt(session.startAt);
    } else if (location.state?.autoStartNight) {
      // Auto-start night fast if coming from Day page
      startNightFast();
    }
  }, [location.state]);

  // Session persistence handled within create/clear functions

  useEffect(() => {
    if (mode === "nightFast") {
      timerRef.current = setInterval(() => tick(), 1000);
    } else {
      if (timerRef.current) clearInterval(timerRef.current);
    }
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [mode, startedAt]);

  const tick = () => {
    const now = Date.now();
    const elapsedMs = now - startedAt;
    setElapsed(elapsedMs);
  };

  const recordToHistory = async (data) => {
    await createLogMutation.mutateAsync({
      cycle_type: "night_fast",
      duration_minutes: Math.round(data.actualDuration / 60000),
      completed_at: new Date(data.endedAt).toISOString(),
      early_ended: false,
      missed: false
    });
  };

  const toast = (message) => {
    setToastMessage(message);
    setShowToast(true);
    setTimeout(() => setShowToast(false), 3000);
  };

  const startNightFast = () => {
    // PAYWALL: Block if app is locked
    if (isAppLocked()) {
      navigate(createPageUrl("StartMembership"), { replace: true });
      return;
    }

    // Check for active/waiting session
    if (!canStartNewSession()) {
      const session = getActiveSession();
      setBlockedSessionType(session?.sessionType);
      setShowSessionBlock(true);
      return;
    }
    
    const now = Date.now();
    // Night fast has no fixed end time (open-ended)
    const session = createSession(SessionType.NIGHT_FAST, now, now + 12 * 60 * 60 * 1000); // 12h placeholder
    
    // Save NIGHT_FAST_START event
    appendCycleEvent({
      type: "NIGHT_FAST_START",
      cycleId: session.cycleId,
      timestamp: now
    });
    
    setMode("nightFast");
    setStartedAt(now);
  };

  const endNightFast = async () => {
    const duration = Date.now() - startedAt;
    setNightFastDuration(duration);
    
    // Show modal instead of immediately ending
    setShowEndModal(true);
  };

  const handleStartEatingWindow = async () => {
    const duration = nightFastDuration;
    const now = Date.now();
    
    // Get current session for cycleId
    const session = getActiveSession();
    
    // Save NIGHT_FAST_END event
    if (session) {
      appendCycleEvent({
        type: "NIGHT_FAST_END",
        cycleId: session.cycleId,
        timestamp: now
      });
      
      // Save night fast event to analytics
      await saveNightFastEvent(startedAt, now, session.cycleId);
    }
    
    // Record night fast (legacy)
    await recordToHistory({
      startedAt,
      endedAt: now,
      actualDuration: duration
    });
    
    clearSession();
    
    // Clear dayClosed flag
    localStorage.removeItem("dayClosed");
    
    setMode("nightIdle");
    setStartedAt(null);
    setElapsed(0);
    setShowEndModal(false);
    
    // Navigate to Day page and auto-start eating window
    navigate(createPageUrl("Day"), { state: { autoStartEating: true } });
  };

  const handleNotNow = async () => {
    const duration = nightFastDuration;
    const now = Date.now();
    
    // Get current session for cycleId
    const session = getActiveSession();
    
    // Save NIGHT_FAST_END event
    if (session) {
      appendCycleEvent({
        type: "NIGHT_FAST_END",
        cycleId: session.cycleId,
        timestamp: now
      });
      
      // Save night fast event to analytics
      await saveNightFastEvent(startedAt, now, session.cycleId);
    }
    
    // Record night fast (legacy)
    await recordToHistory({
      startedAt,
      endedAt: now,
      actualDuration: duration
    });
    
    clearSession();
    
    // Clear dayClosed flag
    localStorage.removeItem("dayClosed");
    
    const hours = Math.floor(duration / (1000 * 60 * 60));
    const minutes = Math.floor((duration % (1000 * 60 * 60)) / (1000 * 60));
    toast(`Night fast: ${hours}h ${minutes}m. Great consistency.`);
    
    setMode("nightIdle");
    setStartedAt(null);
    setElapsed(0);
    setShowEndModal(false);
  };

  const formatTimeDisplay = () => {
    if (mode === "nightIdle") return "00:00";
    
    const seconds = Math.floor(elapsed / 1000);
    const hrs = Math.floor(seconds / 3600);
    const mins = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;

    if (hrs > 0) {
      return `${hrs}:${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    }
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const getProgress = () => {
    if (mode === "nightIdle") return 0;
    const target = 8 * 60 * 60 * 1000;
    return Math.min(elapsed / target, 1);
  };

  const getPrimaryAction = () => {
    const actions = {
      nightIdle: { label: "Start Night Fast", handler: startNightFast },
      nightFast: { label: "End Night Fast", handler: endNightFast }
    };
    return actions[mode];
  };

  const primaryAction = getPrimaryAction();

  const formatTime = (date) => {
    if (!date) return "";
    return new Date(date).toLocaleTimeString("en-US", { 
      hour: "numeric", 
      minute: "2-digit",
      hour12: true 
    });
  };

  const isOptimalReached = mode === "nightFast" && elapsed >= 10 * 60 * 60 * 1000;
  
  const getTimePillText = () => {
    if (mode === "nightFast") {
      const baseText = `Started ${formatTime(startedAt)}`;
      if (isOptimalReached) {
        return `${baseText} • Optimal reached`;
      }
      return baseText;
    }
    return null;
  };
  
  const timePillText = getTimePillText();

  return (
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
          style={{ 
            fontSize: "24px",
            fontWeight: 700,
            letterSpacing: "-0.01em",
            color: "#1A1A1A"
          }}
        >
          CYCLE
        </h1>
      </div>

      {/* Main Timer Section */}
      <div 
        style={{ 
          flex: 1,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          padding: "0 24px",
          minHeight: 0
        }}
      >
        {/* Timer Circle */}
        <HeroTimer
          mode={mode === "nightFast" ? "night" : "idle"}
          timeDisplay={formatTimeDisplay()}
          progress={getProgress()}
          label="Night Fast"
          startTime={startedAt}
          endTime={null}
          isActive={mode === "nightFast"}
          isDarkMode={false}
          fastingPhase={null}
        />
        
        {/* Optimal reference - shown below timer when active */}
        {mode === "nightFast" && (
          <div 
            style={{
              marginTop: "12px",
              paddingLeft: "16px",
              paddingRight: "16px",
              paddingTop: "6px",
              paddingBottom: "6px",
              borderRadius: "999px",
              backgroundColor: isOptimalReached ? "rgba(46, 74, 112, 0.1)" : "rgba(0, 0, 0, 0.03)",
              border: isOptimalReached ? "1px solid rgba(46, 74, 112, 0.3)" : "1px solid rgba(0, 0, 0, 0.05)"
            }}
          >
            <p 
              className="font-inter"
              style={{ 
                fontSize: "10px",
                fontWeight: 500,
                color: isOptimalReached ? "#2E4A70" : "#9CA3AF",
                textAlign: "center"
              }}
            >
              {isOptimalReached ? "✓ " : ""}Optimal Night Fast: 10h
            </p>
          </div>
        )}
        
        {/* Timing Pill */}
        {timePillText && (
          <div 
            style={{
              marginTop: "10px",
              marginBottom: "16px",
              paddingLeft: "18px",
              paddingRight: "18px",
              paddingTop: "7px",
              paddingBottom: "7px",
              borderRadius: "999px",
              backgroundColor: "rgba(255, 255, 255, 0.5)",
              backdropFilter: "blur(10px)",
              boxShadow: "0 2px 8px rgba(0,0,0,0.06)",
              maxWidth: "90%"
            }}
          >
            <p 
              className="font-inter"
              style={{ 
                fontSize: "11px",
                fontWeight: 500,
                color: "#1A1D21",
                lineHeight: "1.3",
                textAlign: "center"
              }}
            >
              {timePillText}
            </p>
          </div>
        )}
      </div>

      {/* Analytics - Night Fast Stats */}
      {mode === "nightIdle" && <NightFastStats />}

      {/* CTA Button - Above Bottom Nav */}
      <div style={{ padding: "0 24px", marginBottom: "116px", flexShrink: 0 }}>
        <button
          onClick={primaryAction.handler}
          className="w-full font-outfit transition-all duration-120 ease-out active:scale-105"
          style={{
            height: "54px",
            borderRadius: "22px",
            backgroundColor: "#2E4A70",
            color: "#FFFFFF",
            fontSize: "15px",
            fontWeight: 600,
            border: "none",
            cursor: "pointer",
            boxShadow: "0 8px 18px rgba(46,74,112,0.25)"
          }}
        >
          {primaryAction.label}
        </button>
      </div>

      {/* Toast */}
      {showToast && (
        <div
          className="fixed bottom-32 left-6 right-6 z-50"
          style={{
            backgroundColor: "rgba(0, 0, 0, 0.8)",
            borderRadius: "20px",
            padding: "16px",
            boxShadow: "0 8px 24px rgba(0,0,0,0.2)"
          }}
        >
          <p className="font-inter text-center" style={{ fontSize: "14px", color: "#FFFFFF" }}>
            {toastMessage}
          </p>
        </div>
      )}

      {/* Session Block Modal */}
      {showSessionBlock && (
        <SessionBlockModal
          sessionType={blockedSessionType}
          onClose={() => setShowSessionBlock(false)}
        />
      )}

      {/* End Night Fast Modal */}
      {showEndModal && (
        <EndNightFastModal
          onStartEating={handleStartEatingWindow}
          onNotNow={handleNotNow}
          nightFastDuration={nightFastDuration}
        />
      )}

      <style>{`
        .active\\:scale-105:active {
          transform: scale(1.05);
        }
      `}</style>
    </div>
  );
}