import { ChevronRight, Clock, Utensils, Leaf } from "lucide-react";

export default function HeroCard() {
  const rules = [
    {
      icon: Clock,
      title: "Eat every 3h (max 4h)",
      description: "Regular intervals maintain stable energy and metabolism"
    },
    {
      icon: Utensils,
      title: "30-minute eating window",
      description: "Focused eating periods improve digestion and mindfulness"
    },
    {
      icon: Leaf,
      title: "Real foods, simple prep",
      description: "Whole ingredients prepared with minimal processing"
    }
  ];

  return (
    <div 
      className="rounded-2xl p-6"
      style={{
        backgroundColor: "#FFFFFF",
        border: "1px solid #E5E7EB",
        boxShadow: "0 8px 24px rgba(15, 23, 42, 0.06)"
      }}
    >
      <h2 className="font-poppins mb-6" style={{ fontSize: "18px", fontWeight: 600, color: "#0F172A" }}>
        The Real & Simple Method
      </h2>

      <div className="space-y-3">
        {rules.map((rule, index) => {
          const Icon = rule.icon;
          return (
            <div
              key={index}
              className="flex items-start gap-4 p-4 rounded-xl transition-all duration-200 hover:bg-gray-50 cursor-pointer group"
              style={{
                border: "1px solid #E5E7EB"
              }}
            >
              <div 
                className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0"
                style={{
                  backgroundColor: "#06B6D420"
                }}
              >
                <Icon className="w-5 h-5" style={{ color: "#06B6D4", strokeWidth: 2 }} />
              </div>
              <div className="flex-1 min-w-0">
                <h3 className="font-inter font-semibold mb-1" style={{ fontSize: "13px", color: "#0F172A" }}>
                  {rule.title}
                </h3>
                <p className="font-inter leading-relaxed" style={{ fontSize: "12px", color: "#475569" }}>
                  {rule.description}
                </p>
              </div>
              <ChevronRight 
                className="w-5 h-5 flex-shrink-0 transition-transform duration-200 group-hover:translate-x-1" 
                style={{ color: "#CBD5E1" }} 
              />
            </div>
          );
        })}
      </div>
    </div>
  );
}