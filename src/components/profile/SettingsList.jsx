import { ChevronRight } from "lucide-react";

export default function SettingsList({ items, onItemClick }) {
  return (
    <div 
      className="rounded-2xl overflow-hidden"
      style={{
        backgroundColor: "#FFFFFF",
        border: "1px solid #E5E7EB",
        boxShadow: "0 4px 12px rgba(15, 23, 42, 0.05)"
      }}
    >
      {items.map((item, index) => {
        const Icon = item.icon;
        return (
          <button
            key={item.label}
            onClick={() => onItemClick(item)}
            className="w-full flex items-center gap-4 p-4 transition-colors duration-200 hover:bg-gray-50"
            style={{
              borderBottom: index < items.length - 1 ? "1px solid #E5E7EB" : "none",
              background: "none",
              border: index < items.length - 1 ? "none" : "none",
              borderBottomWidth: index < items.length - 1 ? "1px" : "0",
              borderBottomStyle: "solid",
              borderBottomColor: "#E5E7EB",
              cursor: "pointer"
            }}
          >
            <div
              className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0"
              style={{
                backgroundColor: item.color + "20"
              }}
            >
              <Icon className="w-5 h-5" style={{ color: item.color, strokeWidth: 2 }} />
            </div>
            <span className="flex-1 text-left font-inter font-medium" style={{ fontSize: "14px", color: "#0F172A" }}>
              {item.label}
            </span>
            {item.value && (
              <span className="font-inter text-sm" style={{ color: "#475569" }}>
                {item.value}
              </span>
            )}
            <ChevronRight className="w-5 h-5 flex-shrink-0" style={{ color: "#CBD5E1" }} />
          </button>
        );
      })}
    </div>
  );
}