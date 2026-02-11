import React, { useState, useEffect } from "react";
import { X } from "lucide-react";

export default function TopNotice({ 
  message, 
  actionLabel = null, 
  onAction = null, 
  onDismiss = null,
  type = "info", // "info" | "warning" | "success" | "error"
  autoDismiss = false,
  dismissDelay = 5000
}) {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    // Trigger animation on mount
    const timer = setTimeout(() => setVisible(true), 10);
    
    // Auto-dismiss if enabled
    if (autoDismiss && onDismiss) {
      const dismissTimer = setTimeout(() => {
        handleDismiss();
      }, dismissDelay);
      return () => {
        clearTimeout(timer);
        clearTimeout(dismissTimer);
      };
    }
    
    return () => clearTimeout(timer);
  }, [autoDismiss, dismissDelay]);

  const handleDismiss = () => {
    setVisible(false);
    setTimeout(() => {
      onDismiss?.();
    }, 250);
  };

  const typeStyles = {
    info: {
      bg: "rgba(46, 74, 112, 0.95)",
      border: "rgba(46, 74, 112, 1)",
      text: "#FFFFFF"
    },
    warning: {
      bg: "rgba(249, 115, 22, 0.95)",
      border: "rgba(249, 115, 22, 1)",
      text: "#FFFFFF"
    },
    success: {
      bg: "rgba(46, 74, 112, 0.95)",
      border: "rgba(46, 74, 112, 1)",
      text: "#FFFFFF"
    },
    error: {
      bg: "rgba(239, 68, 68, 0.95)",
      border: "rgba(239, 68, 68, 1)",
      text: "#FFFFFF"
    }
  };

  const style = typeStyles[type];

  return (
    <div
      style={{
        position: "fixed",
        top: 0,
        left: 0,
        right: 0,
        zIndex: 9999,
        pointerEvents: "none",
        display: "flex",
        justifyContent: "center",
        paddingTop: "calc(env(safe-area-inset-top, 0px) + 12px)",
        paddingLeft: "16px",
        paddingRight: "16px"
      }}
    >
      <div
        style={{
          backgroundColor: style.bg,
          borderRadius: "20px",
          padding: "14px 18px",
          boxShadow: "0 8px 24px rgba(0,0,0,0.2)",
          backdropFilter: "blur(12px)",
          WebkitBackdropFilter: "blur(12px)",
          border: `1px solid ${style.border}`,
          maxWidth: "500px",
          width: "100%",
          pointerEvents: "auto",
          opacity: visible ? 1 : 0,
          transform: visible ? "translateY(0)" : "translateY(-20px)",
          transition: "all 250ms cubic-bezier(0.34, 1.56, 0.64, 1)"
        }}
      >
        <div className="flex items-start gap-3">
          <p
            className="font-inter flex-1"
            style={{
              fontSize: "13px",
              fontWeight: 500,
              color: style.text,
              lineHeight: "1.5",
              wordWrap: "break-word",
              overflowWrap: "break-word"
            }}
          >
            {message}
          </p>

          {onDismiss && (
            <button
              onClick={handleDismiss}
              style={{
                backgroundColor: "transparent",
                border: "none",
                padding: 0,
                cursor: "pointer",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                flexShrink: 0,
                opacity: 0.8,
                transition: "opacity 120ms"
              }}
              onMouseEnter={(e) => e.currentTarget.style.opacity = 1}
              onMouseLeave={(e) => e.currentTarget.style.opacity = 0.8}
            >
              <X className="w-4 h-4" style={{ color: style.text }} />
            </button>
          )}
        </div>

        {actionLabel && onAction && (
          <button
            onClick={onAction}
            className="font-outfit mt-3 w-full transition-all duration-120 active:scale-98"
            style={{
              height: "42px",
              borderRadius: "21px",
              backgroundColor: "rgba(255, 255, 255, 0.2)",
              color: style.text,
              fontSize: "14px",
              fontWeight: 600,
              border: `1px solid rgba(255, 255, 255, 0.3)`,
              cursor: "pointer",
              backdropFilter: "blur(8px)",
              WebkitBackdropFilter: "blur(8px)"
            }}
          >
            {actionLabel}
          </button>
        )}
      </div>

      <style>{`
        .active\\:scale-98:active {
          transform: scale(0.98) !important;
        }
      `}</style>
    </div>
  );
}