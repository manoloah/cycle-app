import { Utensils, RefreshCw, Moon } from "lucide-react";

export default function CycleTypeCard({ type, onSelect, isActive }) {
  const types = {
    eating: {
      icon: Utensils,
      title: "Eating",
      duration: "30 min",
      color: "#F7B7A3",
      emoji: "🍽"
    },
    fasting: {
      icon: RefreshCw,
      title: "Fasting",
      duration: "3 hr (+1 opt)",
      color: "#06B6D4",
      emoji: "🔄"
    },
    night_fast: {
      icon: Moon,
      title: "Night Fast",
      duration: "8-12 hr",
      color: "#8B5CF6",
      emoji: "🌙"
    }
  };

  const config = types[type];
  const Icon = config.icon;

  return (
    <button
      onClick={() => onSelect(type)}
      className="flex items-center gap-4 p-6 rounded-2xl transition-all duration-200 hover:scale-105 active:scale-95 w-full"
      style={{
        backgroundColor: isActive ? config.color + "20" : "#FFFFFF",
        border: `2px solid ${isActive ? config.color : "#E5E7EB"}`,
        boxShadow: isActive ? `0 8px 24px ${config.color}40` : "0 4px 12px rgba(15, 23, 42, 0.06)"
      }}
    >
      <div
        className="w-16 h-16 rounded-2xl flex items-center justify-center text-2xl"
        style={{
          backgroundColor: config.color + "20"
        }}
      >
        {config.emoji}
      </div>
      <div className="flex-1 text-left">
        <h3 className="font-poppins text-lg font-semibold" style={{ color: "#0F172A" }}>
          {config.title}
        </h3>
        <p className="font-inter text-sm" style={{ color: "#475569" }}>
          {config.duration}
        </p>
      </div>
      <Icon className="w-6 h-6" style={{ color: config.color, strokeWidth: 2 }} />
    </button>
  );
}