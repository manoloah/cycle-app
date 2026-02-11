import React, { useState, useEffect } from "react";
import { getNightFastMetrics } from "./eventMetrics";

export default function NightFastStats() {
  const [metrics, setMetrics] = useState(null);
  const [loading, setLoading] = useState(true);
  
  useEffect(() => {
    const loadMetrics = async () => {
      const data = await getNightFastMetrics();
      setMetrics(data);
      setLoading(false);
    };
    
    loadMetrics();
  }, []);
  
  if (loading || !metrics || metrics.count === 0) return null;
  
  return (
    <div style={{ padding: "0 24px", marginBottom: "20px", flexShrink: 0 }}>
      <h3 
        className="font-outfit mb-3"
        style={{
          fontSize: "14px",
          fontWeight: 700,
          color: "#1A1D21"
        }}
      >
        Night Fast Stats
      </h3>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: "10px" }}>
        <div
          className="rounded-3xl p-4"
          style={{
            backgroundColor: "#FFFFFF",
            boxShadow: "0 4px 16px rgba(0, 0, 0, 0.06)",
            border: "1px solid #E1E6ED"
          }}
        >
          <p 
            className="font-inter mb-2"
            style={{
              fontSize: "10px",
              fontWeight: 600,
              color: "#9CA3AF"
            }}
          >
            Average
          </p>
          <p 
            className="font-outfit"
            style={{
              fontSize: "18px",
              fontWeight: 700,
              color: "#1A1D21"
            }}
          >
            {metrics.avgDuration}
          </p>
        </div>
        
        <div
          className="rounded-3xl p-4"
          style={{
            backgroundColor: "#FFFFFF",
            boxShadow: "0 4px 16px rgba(0, 0, 0, 0.06)",
            border: "1px solid #E1E6ED"
          }}
        >
          <p 
            className="font-inter mb-2"
            style={{
              fontSize: "10px",
              fontWeight: 600,
              color: "#9CA3AF"
            }}
          >
            Optimal (≥10h)
          </p>
          <p 
            className="font-outfit"
            style={{
              fontSize: "18px",
              fontWeight: 700,
              color: "#1A1D21"
            }}
          >
            {metrics.optimalCount}
          </p>
        </div>
        
        <div
          className="rounded-3xl p-4"
          style={{
            backgroundColor: "#FFFFFF",
            boxShadow: "0 4px 16px rgba(0, 0, 0, 0.06)",
            border: "1px solid #E1E6ED"
          }}
        >
          <p 
            className="font-inter mb-2"
            style={{
              fontSize: "10px",
              fontWeight: 600,
              color: "#9CA3AF"
            }}
          >
            Last
          </p>
          <p 
            className="font-outfit"
            style={{
              fontSize: "18px",
              fontWeight: 700,
              color: "#1A1D21"
            }}
          >
            {metrics.lastDuration}
          </p>
        </div>
      </div>
    </div>
  );
}