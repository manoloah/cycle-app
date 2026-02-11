import React from "react";

export default function PlanSelector({ selectedPlan, onSelect, plans }) {
  return (
    <div 
      style={{
        width: "100%",
        maxWidth: "400px",
        display: "flex",
        padding: "4px",
        backgroundColor: "rgba(0, 0, 0, 0.04)",
        borderRadius: "16px",
        position: "relative"
      }}
    >
      {/* Selection highlight background - animated via transform only */}
      <div
        style={{
          position: "absolute",
          top: "4px",
          left: selectedPlan === "monthly" ? "4px" : "50%",
          width: "calc(50% - 4px)",
          height: "calc(100% - 8px)",
          backgroundColor: "#FFFFFF",
          borderRadius: "12px",
          boxShadow: "0 2px 8px rgba(0,0,0,0.08), 0 0 0 1px rgba(46,74,112,0.1)",
          transition: "left 200ms ease-out",
          pointerEvents: "none"
        }}
      />

      {/* Monthly Plan Button */}
      <button
        onClick={() => onSelect("monthly")}
        style={{
          flex: 1,
          padding: "18px 16px",
          borderRadius: "12px",
          border: "none",
          backgroundColor: "transparent",
          cursor: "pointer",
          position: "relative",
          zIndex: 1
        }}
      >
        <div className="font-outfit" style={{ 
          fontSize: "16px", 
          fontWeight: 600, 
          color: selectedPlan === "monthly" ? "#1A1D21" : "#9CA3AF",
          marginBottom: "4px",
          transition: "color 200ms ease-out"
        }}>
          Monthly Plan
        </div>
        <div className="font-inter" style={{ 
          fontSize: "14px", 
          fontWeight: 500,
          color: selectedPlan === "monthly" ? "#374151" : "#C9CFD6",
          transition: "color 200ms ease-out"
        }}>
          {plans.monthly.price}
        </div>
        <div className="font-inter" style={{ 
          fontSize: "12px", 
          color: "#2E4A70", 
          marginTop: "4px",
          fontWeight: 500,
          opacity: selectedPlan === "monthly" ? 1 : 0.6,
          transition: "opacity 200ms ease-out"
        }}>
          7-day free trial
        </div>
      </button>

      {/* Yearly Plan Button */}
      <button
        onClick={() => onSelect("yearly")}
        style={{
          flex: 1,
          padding: "18px 16px",
          borderRadius: "12px",
          border: "none",
          backgroundColor: "transparent",
          cursor: "pointer",
          position: "relative",
          zIndex: 1
        }}
      >
        <div className="font-outfit" style={{ 
          fontSize: "16px", 
          fontWeight: 600, 
          color: selectedPlan === "yearly" ? "#1A1D21" : "#9CA3AF",
          marginBottom: "4px",
          transition: "color 200ms ease-out"
        }}>
          Yearly Plan
        </div>
        <div className="font-inter" style={{ 
          fontSize: "14px", 
          fontWeight: 500,
          color: selectedPlan === "yearly" ? "#374151" : "#C9CFD6",
          transition: "color 200ms ease-out"
        }}>
          {plans.yearly.price}
        </div>
        <div className="font-inter" style={{ 
          fontSize: "12px", 
          color: "#2E4A70", 
          marginTop: "4px",
          fontWeight: 500,
          opacity: selectedPlan === "yearly" ? 1 : 0.6,
          transition: "opacity 200ms ease-out"
        }}>
          Save 33%
        </div>
      </button>
    </div>
  );
}