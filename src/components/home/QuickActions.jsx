import { Link } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { Play, Utensils, BookOpen, BarChart3 } from "lucide-react";

export default function QuickActions() {
  const actions = [
    { label: "Start Cycle", icon: Play, color: "#06B6D4", path: createPageUrl("Cycle") },
    { label: "Log Meal", icon: Utensils, color: "#F7B7A3", path: createPageUrl("Cycle") },
    { label: "Learn", icon: BookOpen, color: "#10B981", path: createPageUrl("Learn") },
    { label: "Stats", icon: BarChart3, color: "#8B5CF6", path: createPageUrl("Profile") },
  ];

  return (
    <div className="grid grid-cols-2 gap-4">
      {actions.map((action) => {
        const Icon = action.icon;
        return (
          <Link
            key={action.label}
            to={action.path}
            className="flex flex-col items-center gap-3 p-6 rounded-2xl transition-all duration-200 hover:scale-105 active:scale-95"
            style={{
              backgroundColor: "#FFFFFF",
              boxShadow: "0 8px 24px rgba(15, 23, 42, 0.06)",
              border: "1px solid #E5E7EB"
            }}
          >
            <div
              className="w-14 h-14 rounded-2xl flex items-center justify-center transition-transform duration-200"
              style={{
                backgroundColor: action.color + "15",
              }}
            >
              <Icon className="w-7 h-7" style={{ color: action.color, strokeWidth: 2 }} />
            </div>
            <span className="text-sm font-inter font-medium" style={{ color: "#0F172A" }}>
              {action.label}
            </span>
          </Link>
        );
      })}
    </div>
  );
}