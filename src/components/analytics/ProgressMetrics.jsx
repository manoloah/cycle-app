import React, { useState, useEffect } from "react";
import { getEatingWindowMetrics, getDayFastMetrics } from "./eventMetrics";

export default function ProgressMetrics() {
  const [eating, setEating] = useState(null);
  const [dayFast, setDayFast] = useState(null);
  const [loading, setLoading] = useState(true);
  
  useEffect(() => {
    const loadMetrics = async () => {
      const [eatingData, fastData] = await Promise.all([
        getEatingWindowMetrics(),
        getDayFastMetrics()
      ]);
      
      setEating(eatingData);
      setDayFast(fastData);
      setLoading(false);
    };
    
    loadMetrics();
  }, []);
  
  if (loading) {
    return (
      <div className="px-6 py-8 text-center">
        <p className="font-inter" style={{ fontSize: "14px", color: "#9CA3AF" }}>
          Loading metrics...
        </p>
      </div>
    );
  }
  
  const hasEatingData = eating && eating.count > 0;
  const hasFastData = dayFast && dayFast.count > 0;
  
  if (!hasEatingData && !hasFastData) {
    return (
      <div className="px-6">
        <div
          className="rounded-3xl p-8 text-center"
          style={{
            backgroundColor: "#FFFFFF",
            boxShadow: "0 4px 16px rgba(0, 0, 0, 0.06)",
            border: "1px solid #E1E6ED"
          }}
        >
          <p className="font-inter" style={{ fontSize: "14px", color: "#9CA3AF" }}>
            No rhythm data yet. Complete cycles to see metrics.
          </p>
        </div>
      </div>
    );
  }
  
  return (
    <div className="px-6" style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
      {/* Eating Window Metrics */}
      {hasEatingData && (
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px" }}>
          <div
            className="rounded-3xl p-5"
            style={{
              backgroundColor: "#FFFFFF",
              boxShadow: "0 4px 16px rgba(0, 0, 0, 0.06)",
              border: "1px solid #E1E6ED"
            }}
          >
            <p 
              className="font-inter mb-2"
              style={{
                fontSize: "12px",
                fontWeight: 600,
                color: "#9CA3AF"
              }}
            >
              Average Eating Window
            </p>
            <p 
              className="font-outfit mb-1"
              style={{
                fontSize: "24px",
                fontWeight: 700,
                color: "#1A1D21"
              }}
            >
              {eating.avgDuration}
            </p>
            <p 
              className="font-inter"
              style={{
                fontSize: "11px",
                color: "#9CA3AF"
              }}
            >
              Average eating window duration
            </p>
          </div>

          <div
            className="rounded-3xl p-5"
            style={{
              backgroundColor: "#FFFFFF",
              boxShadow: "0 4px 16px rgba(0, 0, 0, 0.06)",
              border: "1px solid #E1E6ED"
            }}
          >
            <p 
              className="font-inter mb-2"
              style={{
                fontSize: "12px",
                fontWeight: 600,
                color: "#9CA3AF"
              }}
            >
              Average Day Fast
            </p>
            <p 
              className="font-outfit mb-1"
              style={{
                fontSize: "24px",
                fontWeight: 700,
                color: "#1A1D21"
              }}
            >
              {dayFast ? dayFast.avgDuration : "0h 0m"}
            </p>
            <p 
              className="font-inter"
              style={{
                fontSize: "11px",
                color: "#9CA3AF"
              }}
            >
              Average time between eating windows
            </p>
          </div>
        </div>
      )}

      {/* Day Fast Metrics */}
      {hasFastData && (
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px" }}>
          <div
            className="rounded-3xl p-5"
            style={{
              backgroundColor: "#FFFFFF",
              boxShadow: "0 4px 16px rgba(0, 0, 0, 0.06)",
              border: "1px solid #E1E6ED"
            }}
          >
            <p 
              className="font-inter mb-2"
              style={{
                fontSize: "12px",
                fontWeight: 600,
                color: "#9CA3AF"
              }}
            >
              Average Day Fast
            </p>
            <p 
              className="font-outfit mb-1"
              style={{
                fontSize: "24px",
                fontWeight: 700,
                color: "#1A1D21"
              }}
            >
              {dayFast.avgDuration}
            </p>
            <p 
              className="font-inter"
              style={{
                fontSize: "11px",
                color: "#9CA3AF"
              }}
            >
              Time between eating windows
            </p>
          </div>

          <div
            className="rounded-3xl p-5"
            style={{
              backgroundColor: "#FFFFFF",
              boxShadow: "0 4px 16px rgba(0, 0, 0, 0.06)",
              border: "1px solid #E1E6ED"
            }}
          >
            <p 
              className="font-inter mb-2"
              style={{
                fontSize: "12px",
                fontWeight: 600,
                color: "#9CA3AF"
              }}
            >
              3-Hour Rhythm Consistency
            </p>
            <p 
              className="font-outfit mb-1"
              style={{
                fontSize: "24px",
                fontWeight: 700,
                color: "#1A1D21"
              }}
            >
              {dayFast.consistency}
            </p>
            <p 
              className="font-inter"
              style={{
                fontSize: "11px",
                color: "#9CA3AF"
              }}
            >
              Fasts ≥ 3 hours
            </p>
          </div>
        </div>
      )}
    </div>
  );
}