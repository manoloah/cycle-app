import { Link } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { ChevronRight, Clock } from "lucide-react";

export default function ArticleCard({ article }) {
  return (
    <Link
      to={`${createPageUrl("ArticleDetail")}?id=${article.id}`}
      className="flex gap-4 p-4 rounded-2xl transition-all duration-200 hover:scale-102 active:scale-98"
      style={{
        backgroundColor: "#FFFFFF",
        border: "1px solid #E5E7EB",
        boxShadow: "0 4px 12px rgba(15, 23, 42, 0.06)"
      }}
    >
      {article.thumbnail_url && (
        <img
          src={article.thumbnail_url}
          alt={article.title}
          className="w-24 h-24 rounded-xl object-cover flex-shrink-0"
        />
      )}
      <div className="flex-1 flex flex-col justify-between min-w-0">
        <div>
          <h3 className="font-poppins text-base font-semibold mb-1 line-clamp-2" style={{ color: "#0F172A" }}>
            {article.title}
          </h3>
          <p className="font-inter text-sm line-clamp-2" style={{ color: "#475569" }}>
            {article.excerpt}
          </p>
        </div>
        <div className="flex items-center gap-2 mt-2">
          <Clock className="w-4 h-4" style={{ color: "#06B6D4" }} />
          <span className="font-inter text-xs" style={{ color: "#475569" }}>
            {article.read_time_minutes} min read
          </span>
        </div>
      </div>
      <ChevronRight className="w-5 h-5 self-center flex-shrink-0" style={{ color: "#06B6D4" }} />
    </Link>
  );
}