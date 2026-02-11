import React, { useState, useEffect } from "react";

const SPLASH_MIN_DURATION = 900;
const SPLASH_MAX_WAIT = 3000; // Hard stop - force dismiss regardless of status
const SPLASH_FADE_OUT_DURATION = 250;

export default function RootSplash({ appGateStatus }) {
  const [showSplash, setShowSplash] = useState(false);
  const [isColdStart, setIsColdStart] = useState(false);
  const [minTimeElapsed, setMinTimeElapsed] = useState(false);
  const [maxTimeElapsed, setMaxTimeElapsed] = useState(false);
  const [startTime] = useState(Date.now());

  // Check if cold start on mount
  useEffect(() => {
    const visited = sessionStorage.getItem("app-visited");
    if (!visited) {
      // Cold start - show splash
      sessionStorage.setItem("app-visited", "true");
      setIsColdStart(true);
      setShowSplash(true);
    }
  }, []);

  // Start timers on cold start
  useEffect(() => {
    if (!isColdStart) return;

    // Minimum time timer
    const minTimer = setTimeout(() => {
      setMinTimeElapsed(true);
    }, SPLASH_MIN_DURATION);

    // Maximum wait timer (hard stop)
    const maxTimer = setTimeout(() => {
      setMaxTimeElapsed(true);
    }, SPLASH_MAX_WAIT);

    return () => {
      clearTimeout(minTimer);
      clearTimeout(maxTimer);
    };
  }, [isColdStart]);

  // Handle splash dismissal
  useEffect(() => {
    if (!isColdStart || !showSplash) return;

    // Dismiss when: (min elapsed AND ready) OR max wait exceeded (force dismiss)
    const shouldDismiss = 
      (minTimeElapsed && appGateStatus === "ready") || 
      maxTimeElapsed;

    if (shouldDismiss) {
      const fadeOutTimer = setTimeout(() => {
        setShowSplash(false);
      }, SPLASH_FADE_OUT_DURATION);
      return () => clearTimeout(fadeOutTimer);
    }
  }, [isColdStart, showSplash, minTimeElapsed, maxTimeElapsed, appGateStatus]);

  if (!showSplash || !isColdStart) {
    return null;
  }

  // Calculate if we should start fade out
  const shouldFadeOut = 
    (minTimeElapsed && appGateStatus === "ready") || 
    maxTimeElapsed; // Force fade at max wait

  return (
    <div 
      style={{ 
        position: "fixed",
        inset: 0,
        zIndex: 99999,
        height: "100vh",
        width: "100vw",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: "#2E4A70",
        opacity: shouldFadeOut ? 0 : 1,
        transition: `opacity ${SPLASH_FADE_OUT_DURATION}ms ease-in-out`,
        pointerEvents: shouldFadeOut ? "none" : "all"
      }}
    >
      <div style={{ textAlign: "center" }}>
        <h1 
          className="font-outfit"
          style={{ 
            fontSize: "56px",
            fontWeight: 700,
            color: "#FFFFFF",
            letterSpacing: "-0.02em",
            lineHeight: "1",
            margin: 0,
            marginBottom: "6px",
            opacity: shouldFadeOut ? 0 : 1,
            transition: `opacity ${SPLASH_FADE_OUT_DURATION}ms ease-in-out`,
            willChange: "opacity"
          }}
        >
          CYCLE
        </h1>
        <p
          className="font-inter"
          style={{
            fontSize: "15px",
            fontWeight: 400,
            color: "rgba(255, 255, 255, 0.68)",
            letterSpacing: "0.01em",
            margin: 0,
            marginLeft: "2px",
            opacity: shouldFadeOut ? 0 : 1,
            transition: `opacity ${SPLASH_FADE_OUT_DURATION}ms ease-in-out`,
            willChange: "opacity"
          }}
        >
          Time is the new nutrition
        </p>
      </div>
    </div>
  );
}