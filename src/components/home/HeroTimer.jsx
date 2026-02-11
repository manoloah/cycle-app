import React from "react";

export default function HeroTimer({ 
  mode,
  timeDisplay,
  progress = 0,
  label,
  startTime,
  endTime,
  isActive,
  isDarkMode = false,
  fastingPhase = null
}) {
  const size = 220;
  const progressStrokeWidth = 11;
  const trackStrokeWidth = 8;
  const radius = (size - progressStrokeWidth) / 2;
  const circumference = radius * 2 * Math.PI;
  const offset = circumference - (progress * circumference);

  // Use navy for all active cycles
  const strokeColor = "#2E4A70";
  const trackColor = "#E1E6ED";
  const showGlow = (mode === "fasting" || mode === "fastingExtended") && fastingPhase === "optimal";

  return (
    <div className="flex flex-col items-center">
      <div 
        className="relative transition-all duration-300 ease-in-out" 
        style={{ 
          width: size, 
          height: size,
          filter: isActive && showGlow ? "drop-shadow(0 0 20px rgba(46,74,112,0.3))" : isActive ? "drop-shadow(0 8px 24px rgba(46,74,112,0.15))" : "none"
        }}
      >
        <svg width={size} height={size} className="transform -rotate-90">
          {/* Trail (background ring) */}
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke={trackColor}
            strokeWidth={trackStrokeWidth}
            strokeLinecap="round"
          />
          
          {/* Progress arc */}
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke={strokeColor}
            strokeWidth={progressStrokeWidth}
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            strokeLinecap="round"
            style={{
              transition: "stroke-dashoffset 1.2s ease-out, stroke 400ms ease-in-out"
            }}
          />
        </svg>

        {/* Center content */}
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <div 
            className="font-outfit"
            style={{ 
              fontSize: "52px",
              fontWeight: 600,
              fontVariantNumeric: "tabular-nums lining-nums",
              color: isDarkMode ? "#FFFFFF" : "#1A1A1A",
              lineHeight: 1,
              letterSpacing: "-0.01em",
              textShadow: isDarkMode ? "0 0 20px rgba(255,255,255,0.2)" : "none",
              transition: "opacity 300ms ease-out"
            }}
          >
            {timeDisplay}
          </div>

          <div 
            className="font-inter"
            style={{ 
              fontSize: "13px",
              fontWeight: 500,
              color: isDarkMode ? "rgba(255,255,255,0.7)" : "#6B7280",
              marginTop: "6px",
              transition: "opacity 250ms ease-out, transform 250ms ease-out"
            }}
          >
            {label}
          </div>
        </div>
      </div>

      <style>{`
        @keyframes subtlePulse {
          0%, 100% { 
            opacity: 1;
          }
          50% { 
            opacity: 0.85;
          }
        }
      `}</style>
    </div>
  );
}