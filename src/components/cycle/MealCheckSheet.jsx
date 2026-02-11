import React, { useState } from "react";
import { X } from "lucide-react";

export default function MealCheckSheet({ onSubmit, onSkip }) {
  const [energyBalance, setEnergyBalance] = useState(null);
  const [cheatMeal, setCheatMeal] = useState(null);
  const [note, setNote] = useState("");

  const canSubmit = energyBalance !== null && cheatMeal !== null;

  const handleSubmit = () => {
    if (!canSubmit) return;
    onSubmit({
      energy_balance: energyBalance,
      cheat_meal: cheatMeal,
      meal_note: note.trim() || null
    });
  };

  const handleSkip = () => {
    onSkip();
  };

  return (
    <>
      {/* Backdrop Overlay */}
      <div 
        className="fixed"
        style={{
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          zIndex: 9999,
          backgroundColor: "rgba(0, 0, 0, 0.4)",
          backdropFilter: "blur(4px)",
          animation: "overlayFadeIn 200ms ease-out",
          paddingTop: "env(safe-area-inset-top)",
          paddingBottom: "env(safe-area-inset-bottom)",
          paddingLeft: "16px",
          paddingRight: "16px"
        }}
        onClick={handleSkip}
      />
      
      {/* Modal Card - Transform Centered */}
      <div 
        style={{
          position: "fixed",
          left: "50%",
          top: "50%",
          transform: "translate(-50%, -50%)",
          width: "calc(100% - 48px)",
          maxWidth: "400px",
          maxHeight: "80vh",
          zIndex: 10000,
          backgroundColor: "#FFFFFF",
          borderRadius: "28px",
          padding: "32px 24px",
          boxShadow: "0 8px 32px rgba(0,0,0,0.2)",
          animation: "modalScaleIn 250ms cubic-bezier(0.34, 1.56, 0.64, 1)",
          overflowY: "auto"
        }}
      >
        <div className="flex items-center justify-between mb-6">
          <h3 
            className="font-outfit"
            style={{
              fontSize: "22px",
              fontWeight: 700,
              color: "#1A1D21"
            }}
          >
            Meal Check
          </h3>
          <button 
            onClick={handleSkip}
            style={{ background: "none", border: "none", cursor: "pointer" }}
          >
            <X className="w-6 h-6" style={{ color: "#9CA3AF" }} />
          </button>
        </div>

        {/* Question 1 */}
        <div className="mb-6">
          <label 
            className="font-inter block mb-3"
            style={{ fontSize: "14px", fontWeight: 600, color: "#1A1D21" }}
          >
            Did you balance the 3 energies?
          </label>
          <div style={{ display: "flex", gap: "8px" }}>
            {[
              { value: "yes", label: "Yes" },
              { value: "not_sure", label: "Not sure" },
              { value: "no", label: "No" }
            ].map((option) => (
              <button
                key={option.value}
                onClick={() => setEnergyBalance(option.value)}
                className="flex-1 font-inter transition-all duration-120"
                style={{
                  padding: "12px",
                  borderRadius: "16px",
                  fontSize: "14px",
                  fontWeight: 600,
                  backgroundColor: energyBalance === option.value ? "#0FAF86" : "#F3F4F6",
                  color: energyBalance === option.value ? "#FFFFFF" : "#64748B",
                  border: "none",
                  cursor: "pointer"
                }}
              >
                {option.label}
              </button>
            ))}
          </div>
        </div>

        {/* Question 2 */}
        <div className="mb-6">
          <label 
            className="font-inter block mb-3"
            style={{ fontSize: "14px", fontWeight: 600, color: "#1A1D21" }}
          >
            Was this a cheat meal?
          </label>
          <div style={{ display: "flex", gap: "8px" }}>
            {[
              { value: false, label: "No" },
              { value: true, label: "Yes" }
            ].map((option) => (
              <button
                key={String(option.value)}
                onClick={() => setCheatMeal(option.value)}
                className="flex-1 font-inter transition-all duration-120"
                style={{
                  padding: "12px",
                  borderRadius: "16px",
                  fontSize: "14px",
                  fontWeight: 600,
                  backgroundColor: cheatMeal === option.value ? "#0FAF86" : "#F3F4F6",
                  color: cheatMeal === option.value ? "#FFFFFF" : "#64748B",
                  border: "none",
                  cursor: "pointer"
                }}
              >
                {option.label}
              </button>
            ))}
          </div>
        </div>

        {/* Optional Note */}
        <div className="mb-6">
          <input
            type="text"
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="Add note (optional)"
            className="w-full font-inter"
            style={{
              padding: "12px 16px",
              borderRadius: "16px",
              border: "1px solid #E5E7EB",
              fontSize: "14px",
              color: "#1A1D21",
              outline: "none"
            }}
          />
        </div>

        {/* Buttons */}
        <button
          onClick={handleSubmit}
          disabled={!canSubmit}
          className="w-full font-outfit py-4 rounded-3xl transition-all duration-120 active:scale-98 mb-2"
          style={{
            backgroundColor: canSubmit ? "#0FAF86" : "#D1D5DB",
            color: "#FFFFFF",
            fontSize: "15px",
            fontWeight: 600,
            border: "none",
            cursor: canSubmit ? "pointer" : "not-allowed",
            boxShadow: canSubmit ? "0 4px 16px rgba(15,175,134,0.3)" : "none"
          }}
        >
          Continue → Start Fast
        </button>
        <button
          onClick={handleSkip}
          className="w-full font-inter py-2 transition-all duration-120"
          style={{
            backgroundColor: "transparent",
            color: "#9CA3AF",
            fontSize: "13px",
            fontWeight: 500,
            border: "none",
            cursor: "pointer"
          }}
        >
          Skip
        </button>

        <style>{`
          @keyframes overlayFadeIn {
            from { opacity: 0; }
            to { opacity: 1; }
          }
          @keyframes modalScaleIn {
            from {
              opacity: 0;
              transform: scale(0.95);
            }
            to {
              opacity: 1;
              transform: scale(1);
            }
          }
          .active\\:scale-98:active {
            transform: scale(0.98);
          }
        `}</style>
      </div>
    </>
  );
}