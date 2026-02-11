import { ChevronRight } from "lucide-react";

export default function HighlightsCarousel() {
  const highlights = [
    {
      title: "What to Eat Next",
      image: "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=400",
      color: "#10B981"
    },
    {
      title: "Reset Your Energy",
      image: "https://images.unsplash.com/photo-1499728603263-13726abce5fd?w=400",
      color: "#06B6D4"
    },
    {
      title: "Timing Perfection",
      image: "https://images.unsplash.com/photo-1495364141860-b0d03eccd065?w=400",
      color: "#F7B7A3"
    },
  ];

  return (
    <div className="overflow-x-auto -mx-6 px-6 scrollbar-hide">
      <div className="flex gap-4 pb-2">
        {highlights.map((highlight, index) => (
          <div
            key={index}
            className="flex-shrink-0 w-72 rounded-2xl overflow-hidden relative group cursor-pointer transition-transform duration-200 hover:scale-105"
            style={{
              boxShadow: "0 8px 24px rgba(15, 23, 42, 0.06)"
            }}
          >
            <img
              src={highlight.image}
              alt={highlight.title}
              className="w-full h-44 object-cover"
            />
            <div
              className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent flex items-end p-6"
            >
              <div className="flex items-center justify-between w-full">
                <h3 className="text-white font-poppins text-lg font-semibold">
                  {highlight.title}
                </h3>
                <ChevronRight className="w-5 h-5 text-white group-hover:translate-x-1 transition-transform duration-200" />
              </div>
            </div>
          </div>
        ))}
      </div>
      <style>{`
        .scrollbar-hide::-webkit-scrollbar {
          display: none;
        }
        .scrollbar-hide {
          -ms-overflow-style: none;
          scrollbar-width: none;
        }
      `}</style>
    </div>
  );
}