import { X, Clock, Moon, RefreshCw } from "lucide-react";

export default function DayStatsSheet({ isOpen, onClose, dayData }) {
  if (!isOpen || !dayData) return null;

  const formatDate = (date) => {
    return new Date(date).toLocaleDateString("en-US", { 
      weekday: "short", 
      month: "short", 
      day: "numeric" 
    });
  };

  const stats = [
    { 
      label: "Avg fasting", 
      value: dayData.avgFasting || "0h 0m", 
      icon: Clock,
      color: "#06B6D4"
    },
    { 
      label: "Avg night fast", 
      value: dayData.avgNight || "0h 0m", 
      icon: Moon,
      color: "#475569"
    },
    { 
      label: "Cycles completed", 
      value: dayData.cycles || 0, 
      icon: RefreshCw,
      color: "#10B981"
    },
  ];

  return (
    <>
      {/* Backdrop */}
      <div 
        className="fixed inset-0 bg-black/40 z-40 transition-opacity duration-200"
        onClick={onClose}
        style={{ opacity: isOpen ? 1 : 0 }}
      />
      
      {/* Sheet */}
      <div 
        className="fixed bottom-0 left-0 right-0 z-50 rounded-t-3xl transition-transform duration-200"
        style={{
          backgroundColor: "#FFFFFF",
          transform: isOpen ? "translateY(0)" : "translateY(100%)",
          maxHeight: "60vh",
          boxShadow: "0 -8px 32px rgba(15, 23, 42, 0.12)"
        }}
      >
        <div className="p-6">
          {/* Header */}
          <div className="flex items-center justify-between mb-6">
            <h3 className="font-poppins" style={{ fontSize: "18px", fontWeight: 600, color: "#0F172A" }}>
              {formatDate(dayData.date)}
            </h3>
            <button
              onClick={onClose}
              className="p-2 rounded-full transition-colors duration-200 hover:bg-gray-100"
              style={{ color: "#475569" }}
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Stats */}
          <div className="space-y-0">
            {stats.map((stat, index) => {
              const Icon = stat.icon;
              return (
                <div
                  key={stat.label}
                  className="flex items-center justify-between py-4"
                  style={{
                    borderBottom: index < stats.length - 1 ? "1px solid #E5E7EB" : "none"
                  }}
                >
                  <div className="flex items-center gap-3">
                    <div
                      className="w-10 h-10 rounded-xl flex items-center justify-center"
                      style={{ backgroundColor: stat.color + "20" }}
                    >
                      <Icon className="w-5 h-5" style={{ color: stat.color, strokeWidth: 2 }} />
                    </div>
                    <span className="font-inter" style={{ fontSize: "14px", fontWeight: 500, color: "#0F172A" }}>
                      {stat.label}
                    </span>
                  </div>
                  <span className="font-poppins" style={{ fontSize: "16px", fontWeight: 600, color: "#0F172A" }}>
                    {stat.value}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </>
  );
}