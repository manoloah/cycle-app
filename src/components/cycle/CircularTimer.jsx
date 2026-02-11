import { useState, useEffect } from "react";
import { Play, Pause, RotateCcw } from "lucide-react";

export default function CircularTimer({ 
  totalSeconds = 1800,
  cycleType = "eating",
  onComplete 
}) {
  const [timeRemaining, setTimeRemaining] = useState(totalSeconds);
  const [isRunning, setIsRunning] = useState(false);
  const size = 280;
  const strokeWidth = 20;
  const radius = (size - strokeWidth) / 2;
  const circumference = radius * 2 * Math.PI;

  const progress = ((totalSeconds - timeRemaining) / totalSeconds) * 100;
  const offset = circumference - (progress / 100) * circumference;

  useEffect(() => {
    let interval = null;
    if (isRunning && timeRemaining > 0) {
      interval = setInterval(() => {
        setTimeRemaining((time) => time - 1);
      }, 1000);
    } else if (timeRemaining === 0) {
      setIsRunning(false);
      if (onComplete) onComplete();
    }
    return () => clearInterval(interval);
  }, [isRunning, timeRemaining, onComplete]);

  const formatTime = (seconds) => {
    const hrs = Math.floor(seconds / 3600);
    const mins = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    if (hrs > 0) {
      return `${hrs}:${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    }
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const handleReset = () => {
    setIsRunning(false);
    setTimeRemaining(totalSeconds);
  };

  return (
    <div className="flex flex-col items-center gap-8">
      <div className="relative" style={{ width: size, height: size }}>
        <svg width={size} height={size} className="transform -rotate-90">
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke="#E5E7EB"
            strokeWidth={strokeWidth}
          />
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke="#06B6D4"
            strokeWidth={strokeWidth}
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            strokeLinecap="round"
            className="transition-all duration-300 ease-out"
            style={{
              filter: "drop-shadow(0 0 12px rgba(6, 182, 212, 0.4))"
            }}
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-2">
          <span className="text-7xl font-space font-medium" style={{ color: "#0F172A" }}>
            {formatTime(timeRemaining)}
          </span>
          <span className="text-base font-inter font-medium" style={{ color: "#475569" }}>
            {cycleType === "eating" ? "Eating Window" : cycleType === "fasting" ? "Fasting" : "Night Fast"}
          </span>
        </div>
      </div>

      <div className="flex items-center gap-4">
        <button
          onClick={handleReset}
          className="p-4 rounded-2xl transition-all duration-200 hover:scale-105 active:scale-95"
          style={{
            backgroundColor: "#FFFFFF",
            border: "2px solid #E5E7EB",
            color: "#475569",
            boxShadow: "0 4px 12px rgba(15, 23, 42, 0.06)"
          }}
        >
          <RotateCcw className="w-6 h-6" strokeWidth={2} />
        </button>

        <button
          onClick={() => setIsRunning(!isRunning)}
          className="flex items-center gap-3 px-10 py-5 rounded-2xl transition-all duration-200 hover:scale-105 active:scale-95"
          style={{
            backgroundColor: "#06B6D4",
            color: "#FFFFFF",
            fontFamily: "Poppins, sans-serif",
            fontWeight: 600,
            fontSize: "1.125rem",
            boxShadow: "0 8px 24px rgba(6, 182, 212, 0.3)"
          }}
        >
          {isRunning ? (
            <>
              <Pause className="w-6 h-6" fill="#FFFFFF" />
              Pause
            </>
          ) : (
            <>
              <Play className="w-6 h-6" fill="#FFFFFF" />
              {timeRemaining === totalSeconds ? "Start" : "Resume"}
            </>
          )}
        </button>
      </div>
    </div>
  );
}