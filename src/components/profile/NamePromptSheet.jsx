import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { X } from "lucide-react";

export default function NamePromptSheet({ onDismiss, onSave }) {
  const [name, setName] = useState("");
  const [visible, setVisible] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setTimeout(() => setVisible(true), 50);
  }, []);

  const handleSave = async () => {
    if (!name.trim()) return;
    
    setSaving(true);
    try {
      await base44.auth.updateMe({ full_name: name.trim() });
      handleClose(() => onSave?.());
    } catch (error) {
      console.error("Failed to save name:", error);
      alert("Failed to save name. Please try again.");
      setSaving(false);
    }
  };

  const handleNotNow = () => {
    handleClose(() => onDismiss?.(false));
  };

  const handleClose = (callback) => {
    setVisible(false);
    setTimeout(callback, 300);
  };

  return (
    <>
      {/* Backdrop */}
      <div
        onClick={handleNotNow}
        style={{
          position: "fixed",
          inset: 0,
          backgroundColor: "rgba(0, 0, 0, 0.4)",
          zIndex: 999,
          opacity: visible ? 1 : 0,
          transition: "opacity 250ms ease-out"
        }}
      />

      {/* Bottom Sheet */}
      <div
        style={{
          position: "fixed",
          bottom: 0,
          left: 0,
          right: 0,
          backgroundColor: "#FFFFFF",
          borderTopLeftRadius: "24px",
          borderTopRightRadius: "24px",
          padding: "24px 24px 40px",
          boxShadow: "0 -4px 24px rgba(0,0,0,0.12)",
          zIndex: 1000,
          transform: visible ? "translateY(0)" : "translateY(100%)",
          transition: "transform 300ms cubic-bezier(0.34, 1.56, 0.64, 1)"
        }}
      >
        {/* Close button */}
        <button
          onClick={handleNotNow}
          style={{
            position: "absolute",
            top: "16px",
            right: "16px",
            width: "32px",
            height: "32px",
            borderRadius: "50%",
            border: "none",
            backgroundColor: "rgba(0,0,0,0.04)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            cursor: "pointer"
          }}
        >
          <X className="w-4 h-4" style={{ color: "#6B7280" }} />
        </button>

        {/* Content */}
        <div style={{ marginBottom: "24px" }}>
          <h3
            className="font-outfit"
            style={{
              fontSize: "22px",
              fontWeight: 700,
              color: "#1A1D21",
              marginBottom: "8px"
            }}
          >
            Make CYCLE yours
          </h3>
          <p
            className="font-inter"
            style={{
              fontSize: "14px",
              color: "#6B7280",
              lineHeight: "1.4"
            }}
          >
            What should we call you inside the app?
          </p>
        </div>

        {/* Name Input */}
        <input
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Enter your name"
          autoFocus
          className="font-inter"
          style={{
            width: "100%",
            height: "52px",
            borderRadius: "16px",
            border: "1px solid #E5E7EB",
            backgroundColor: "#F9FAFB",
            padding: "0 18px",
            fontSize: "15px",
            color: "#1A1D21",
            outline: "none",
            marginBottom: "16px",
            transition: "all 200ms ease-out"
          }}
          onFocus={(e) => {
            e.target.style.borderColor = "#2E4A70";
            e.target.style.backgroundColor = "#FFFFFF";
          }}
          onBlur={(e) => {
            e.target.style.borderColor = "#E5E7EB";
            e.target.style.backgroundColor = "#F9FAFB";
          }}
          onKeyPress={(e) => {
            if (e.key === "Enter" && name.trim()) {
              handleSave();
            }
          }}
        />

        {/* Actions */}
        <div style={{ display: "flex", gap: "12px" }}>
          <button
            onClick={handleSave}
            disabled={!name.trim() || saving}
            className="font-outfit transition-all duration-120 active:scale-98"
            style={{
              flex: 1,
              height: "52px",
              borderRadius: "16px",
              backgroundColor: !name.trim() || saving ? "#D1D5DB" : "#2E4A70",
              color: "#FFFFFF",
              fontSize: "15px",
              fontWeight: 600,
              border: "none",
              cursor: !name.trim() || saving ? "not-allowed" : "pointer",
              boxShadow: !name.trim() || saving ? "none" : "0 4px 12px rgba(46,74,112,0.25)"
            }}
          >
            {saving ? "Saving..." : "Save"}
          </button>
          <button
            onClick={handleNotNow}
            disabled={saving}
            className="font-outfit transition-all duration-120 active:scale-98"
            style={{
              height: "52px",
              paddingLeft: "20px",
              paddingRight: "20px",
              borderRadius: "16px",
              backgroundColor: "transparent",
              color: "#6B7280",
              fontSize: "14px",
              fontWeight: 600,
              border: "1.5px solid #E5E7EB",
              cursor: saving ? "not-allowed" : "pointer"
            }}
          >
            Not now
          </button>
        </div>
      </div>

      <style>{`
        .active\\:scale-98:active {
          transform: scale(0.98);
        }
      `}</style>
    </>
  );
}