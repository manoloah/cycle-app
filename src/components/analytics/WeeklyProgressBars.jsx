import React, { useState } from "react";
import { CheckCircle2 } from "lucide-react";

export default function WeeklyProgressBars({ weeklyProgress = [], onDaySelect }) {
  const [selectedDayIndex, setSelectedDayIndex] = useState(null);

  const dayLabels = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

  const handleDayClick = (index) => {
    if (selectedDayIndex === index) {
      // Deselect
      setSelectedDayIndex(null);
      onDaySelect?.(null);
    } else {
      // Select
      setSelectedDayIndex(index);
      onDaySelect?.(weeklyProgress[index]);
    }
  };

  return (
    <div>
      {/* Cycles Row */}
      <div className="mb-4">
        <div className="flex items-center gap-2 mb-2">
          <p 
            className="font-inter"
            style={{
              fontSize: "11px",
              fontWeight: 600,
              color: "#64748B",
              textTransform: "uppercase",
              letterSpacing: "0.05em"
            }}
          >
            Cycles
          </p>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(7, 1fr)", gap: "6px" }}>
          {weeklyProgress.map((day, idx) => {
            const hasCycles = (day.totalCycles || day.cycles || 0) > 0;
            const isSelected = selectedDayIndex === idx;
            return (
              <button
                key={idx}
                onClick={() => handleDayClick(idx)}
                className="transition-all duration-150"
                style={{
                  width: "100%",
                  aspectRatio: "1",
                  maxWidth: "42px",
                  borderRadius: "50%",
                  backgroundColor: hasCycles ? "#2E4A70" : "#F3F4F6",
                  border: isSelected ? "3px solid #2E4A70" : "none",
                  cursor: "pointer",
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  justifyContent: "center",
                  boxShadow: isSelected 
                    ? "0 0 0 3px rgba(46,74,112,0.2), 0 2px 8px rgba(46,74,112,0.25)" 
                    : (hasCycles ? "0 2px 8px rgba(46,74,112,0.15)" : "none"),
                  margin: "0 auto",
                  transform: isSelected ? "scale(1.05)" : "scale(1)"
                }}
              >
                <span 
                  className="font-inter"
                  style={{
                    fontSize: "9px",
                    fontWeight: 600,
                    color: hasCycles ? "#FFFFFF" : "#C9CFD6",
                    textTransform: "uppercase",
                    letterSpacing: "0.02em"
                  }}
                >
                  {dayLabels[idx]}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Perfect Cycles Row */}
      <div>
        <div className="flex items-center gap-2 mb-2">
          <p 
            className="font-inter"
            style={{
              fontSize: "11px",
              fontWeight: 600,
              color: "#64748B",
              textTransform: "uppercase",
              letterSpacing: "0.05em"
            }}
          >
            Perfect
          </p>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(7, 1fr)", gap: "6px" }}>
          {weeklyProgress.map((day, idx) => {
            const hasPerfect = (day.perfect || 0) > 0;
            const isSelected = selectedDayIndex === idx;
            return (
              <button
                key={idx}
                onClick={() => handleDayClick(idx)}
                className="transition-all duration-150"
                style={{
                  width: "100%",
                  aspectRatio: "1",
                  maxWidth: "42px",
                  borderRadius: "50%",
                  backgroundColor: hasPerfect ? "#2E4A70" : "#F3F4F6",
                  border: isSelected ? "3px solid #2E4A70" : "none",
                  cursor: "pointer",
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  justifyContent: "center",
                  boxShadow: isSelected 
                    ? "0 0 0 3px rgba(46,74,112,0.2), 0 2px 8px rgba(46,74,112,0.25)" 
                    : (hasPerfect ? "0 2px 8px rgba(46,74,112,0.15)" : "none"),
                  margin: "0 auto",
                  transform: isSelected ? "scale(1.05)" : "scale(1)"
                }}
              >
                {hasPerfect ? (
                  <CheckCircle2 className="w-4 h-4" style={{ color: "#FFFFFF" }} strokeWidth={2.5} />
                ) : (
                  <span 
                    className="font-inter"
                    style={{
                      fontSize: "9px",
                      fontWeight: 600,
                      color: "#C9CFD6",
                      textTransform: "uppercase",
                      letterSpacing: "0.02em"
                    }}
                  >
                    {dayLabels[idx]}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Day Summary */}
      {selectedDayIndex !== null && weeklyProgress[selectedDayIndex] && (
        <div 
          style={{
            marginTop: "16px",
            paddingTop: "16px",
            borderTop: "1px solid #E5E7EB"
          }}
        >
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <div>
              <p 
                className="font-outfit"
                style={{
                  fontSize: "13px",
                  fontWeight: 700,
                  color: "#1A1D21"
                }}
              >
                {weeklyProgress[selectedDayIndex].dayName}, {new Date(weeklyProgress[selectedDayIndex].dateKey + "T00:00:00").toLocaleDateString("en-US", { month: "short", day: "numeric" })}
              </p>
            </div>
            <div style={{ display: "flex", gap: "12px" }}>
              <div style={{ textAlign: "center" }}>
                <p className="font-inter" style={{ fontSize: "10px", color: "#64748B", marginBottom: "2px" }}>Cycles</p>
                <p className="font-outfit" style={{ fontSize: "16px", fontWeight: 700, color: "#2E4A70" }}>
                  {weeklyProgress[selectedDayIndex].cycles || 0}
                </p>
              </div>
              <div style={{ textAlign: "center" }}>
                <p className="font-inter" style={{ fontSize: "10px", color: "#64748B", marginBottom: "2px" }}>Perfect</p>
                <p className="font-outfit" style={{ fontSize: "16px", fontWeight: 700, color: "#2E4A70" }}>
                  {weeklyProgress[selectedDayIndex].perfect || 0}
                </p>
              </div>
              <div style={{ textAlign: "center" }}>
                <p className="font-inter" style={{ fontSize: "10px", color: "#64748B", marginBottom: "2px" }}>Cheat</p>
                <p className="font-outfit" style={{ fontSize: "16px", fontWeight: 700, color: "#F59E0B" }}>
                  {weeklyProgress[selectedDayIndex].cheat || 0}
                </p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}