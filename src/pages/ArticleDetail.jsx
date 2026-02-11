import { useState, useEffect } from "react";
import { Article } from "@/entities/Article";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, Clock } from "lucide-react";
import ReactMarkdown from "react-markdown";

export default function ArticleDetailPage() {
  const [article, setArticle] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    loadArticle();
  }, []);

  const loadArticle = async () => {
    const urlParams = new URLSearchParams(window.location.search);
    const articleId = urlParams.get("id");
    
    if (!articleId) {
      navigate(-1);
      return;
    }

    setIsLoading(true);
    try {
      const articles = await Article.list();
      const found = articles.find(a => a.id === articleId);
      if (found) {
        setArticle(found);
      } else {
        navigate(-1);
      }
    } catch (error) {
      console.error("Error loading article:", error);
      navigate(-1);
    }
    setIsLoading(false);
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="inline-block w-12 h-12 border-4 rounded-full animate-spin" 
          style={{ 
            borderColor: "#E5E7EB",
            borderTopColor: "#06B6D4"
          }}
        />
      </div>
    );
  }

  if (!article) return null;

  return (
    <div className="min-h-screen pb-8">
      {/* Header */}
      <div className="px-6 pt-8 pb-6 sticky top-0 z-10" style={{ backgroundColor: "#FAFAFA" }}>
        <button
          onClick={() => navigate(-1)}
          className="flex items-center gap-2 mb-4 transition-colors duration-200"
          style={{ color: "#06B6D4" }}
        >
          <ArrowLeft className="w-5 h-5" />
          <span className="font-inter font-medium">Back</span>
        </button>
      </div>

      {/* Article Content */}
      <div className="px-6">
        {article.thumbnail_url && (
          <img
            src={article.thumbnail_url}
            alt={article.title}
            className="w-full h-64 object-cover rounded-3xl mb-6"
            style={{ boxShadow: "0 8px 24px rgba(15, 23, 42, 0.06)" }}
          />
        )}

        <div className="flex items-center gap-3 mb-4">
          <span
            className="px-4 py-2 rounded-full font-inter text-sm font-medium"
            style={{
              backgroundColor: "#06B6D420",
              color: "#06B6D4"
            }}
          >
            {article.category?.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase())}
          </span>
          <div className="flex items-center gap-2" style={{ color: "#475569" }}>
            <Clock className="w-4 h-4" />
            <span className="font-inter text-sm">{article.read_time_minutes} min read</span>
          </div>
        </div>

        <h1 className="font-poppins text-3xl font-semibold mb-6" style={{ color: "#0F172A" }}>
          {article.title}
        </h1>

        {article.excerpt && (
          <p className="font-inter text-lg mb-8" style={{ color: "#475569" }}>
            {article.excerpt}
          </p>
        )}

        <div 
          className="prose prose-lg max-w-none"
          style={{
            color: "#0F172A",
            fontFamily: "Inter, sans-serif",
            lineHeight: "1.75"
          }}
        >
          <ReactMarkdown>{article.content}</ReactMarkdown>
        </div>
      </div>

      <style>{`
        .prose h2 {
          font-family: 'Poppins', sans-serif;
          font-weight: 600;
          font-size: 1.5rem;
          color: #0F172A;
          margin-top: 2rem;
          margin-bottom: 1rem;
        }
        .prose h3 {
          font-family: 'Poppins', sans-serif;
          font-weight: 600;
          font-size: 1.25rem;
          color: #0F172A;
          margin-top: 1.5rem;
          margin-bottom: 0.75rem;
        }
        .prose p {
          margin-bottom: 1rem;
        }
        .prose ul, .prose ol {
          margin-left: 1.5rem;
          margin-bottom: 1rem;
        }
        .prose li {
          margin-bottom: 0.5rem;
        }
        .prose strong {
          color: #06B6D4;
          font-weight: 600;
        }
      `}</style>
    </div>
  );
}