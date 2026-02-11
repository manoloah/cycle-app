import { Play } from "lucide-react";

export default function ProgressRing({ progress = 66, size = 260, strokeWidth = 16, onContinue }) {
  const radius = (size - strokeWidth) / 2;
  const circumference = radius * 2 * Math.PI;
  const offset = circumference - (progress / 100) * circumference;

  return (
    <div className="flex flex-col items-center gap-6">
      <div className="relative" style={{ width: size, height: size }}>
        <svg width={size} height={size} className="transform -rotate-90">
          {/* Background circle */}
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke="#E5E7EB"
            strokeWidth={strokeWidth}
          />
          {/* Progress circle */}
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
            className="transition-all duration-500 ease-out"
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-6xl font-space font-medium" style={{ color: "#0F172A" }}>
            {progress}%
          </span>
          <span className="text-sm font-inter" style={{ color: "#475569" }}>
            Current Cycle
          </span>
        </div>
      </div>
      <button
        onClick={onContinue}
        className="flex items-center gap-2 px-8 py-4 rounded-2xl transition-all duration-200 hover:scale-105 active:scale-95"
        style={{
          backgroundColor: "#06B6D4",
          color: "#FFFFFF",
          fontFamily: "Poppins, sans-serif",
          fontWeight: 600,
          boxShadow: "0 8px 24px rgba(6, 182, 212, 0.3)"
        }}
      >
        <Play className="w-5 h-5" fill="#FFFFFF" />
        Continue Cycle
      </button>
    </div>
  );
}