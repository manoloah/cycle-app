import React, { useState, useMemo } from "react";
import { BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";

export default function InsightsTab({ analytics }) {
  const [timeRange, setTimeRange] = useState("7D");
  const [selectedDay, setSelectedDay] = useState(null);

  // Use analytics data directly
  const dailyData = useMemo(() => {
    if (!analytics?.daily) return [];
    
    return analytics.daily.map((day, index) => ({
      date: day.dateKey,
      dayLabel: new Date(day.dateKey + "T00:00:00").toLocaleDateString("en-US", { month: "short", day: "numeric" }),
      shortLabel: day.dayName.charAt(0),
      totalCycles: day.cycles,
      perfectCycles: day.perfect,
      cheatMeals: day.cheat,
      unbalancedCycles: 0,
      skippedCheckins: 0,
      consistency: day.consistency
    }));
  }, [analytics]);

  // Calculate consistency trend (rolling average)
  const consistencyTrendData = useMemo(() => {
    return dailyData.map((day, idx) => {
      // Simple moving average over last 3 days
      const start = Math.max(0, idx - 2);
      const slice = dailyData.slice(start, idx + 1);
      const avg = slice.reduce((sum, d) => sum + d.consistency, 0) / slice.length;
      return {
        ...day,
        consistencyTrend: Math.round(avg)
      };
    });
  }, [dailyData]);

  const selectedDayData = selectedDay 
    ? dailyData.find(d => d.date === selectedDay)
    : null;

  const handleBarClick = (data) => {
    if (data && data.date) {
      setSelectedDay(data.date === selectedDay ? null : data.date);
    }
  };

  return (
    <div className="px-6">
      {/* Time Range Selector */}
      <div 
        className="flex gap-2 p-1 rounded-2xl mb-5"
        style={{
          backgroundColor: "#F3F4F6",
          display: "inline-flex"
        }}
      >
        {["7D", "14D", "30D"].map(range => (
          <button
            key={range}
            onClick={() => {
              setTimeRange(range);
              setSelectedDay(null);
            }}
            className="px-4 py-2 rounded-xl font-inter transition-all duration-150"
            style={{
              fontSize: "13px",
              fontWeight: 600,
              backgroundColor: timeRange === range ? "#FFFFFF" : "transparent",
              color: timeRange === range ? "#1A1D21" : "#64748B",
              border: "none",
              cursor: "pointer",
              boxShadow: timeRange === range ? "0 1px 3px rgba(0,0,0,0.1)" : "none"
            }}
          >
            {range}
          </button>
        ))}
      </div>

      {/* Chart A: Cycles per day (Bars) */}
      <div 
        className="rounded-3xl mb-5"
        style={{
          backgroundColor: "#FFFFFF",
          boxShadow: "0 4px 16px rgba(0, 0, 0, 0.06)",
          border: "1px solid #E1E6ED",
          padding: "20px"
        }}
      >
        <h3 
          className="font-outfit mb-4"
          style={{
            fontSize: "15px",
            fontWeight: 700,
            color: "#1A1D21"
          }}
        >
          Cycles per Day
        </h3>
        <ResponsiveContainer width="100%" height={200}>
          <BarChart data={dailyData} onClick={handleBarClick}>
            <CartesianGrid strokeDasharray="3 3" stroke="#F3F4F6" vertical={false} />
            <XAxis 
              dataKey="shortLabel" 
              tick={{ fill: "#9CA3AF", fontSize: 12 }}
              axisLine={{ stroke: "#E5E7EB" }}
              tickLine={false}
            />
            <YAxis 
              tick={{ fill: "#9CA3AF", fontSize: 12 }}
              axisLine={{ stroke: "#E5E7EB" }}
              tickLine={false}
            />
            <Tooltip 
              cursor={{ fill: "rgba(46, 74, 112, 0.05)" }}
              contentStyle={{
                backgroundColor: "#FFFFFF",
                border: "1px solid #E5E7EB",
                borderRadius: "12px",
                fontSize: "12px",
                padding: "8px 12px",
                boxShadow: "0 4px 12px rgba(0,0,0,0.1)"
              }}
              labelFormatter={(label) => {
                const day = dailyData.find(d => d.shortLabel === label);
                return day ? day.dayLabel : label;
              }}
            />
            <Bar 
              dataKey="totalCycles" 
              fill="#2E4A70" 
              radius={[8, 8, 0, 0]}
              onClick={handleBarClick}
              style={{ cursor: "pointer" }}
            />
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Chart B: Consistency trend (Line) */}
      <div 
        className="rounded-3xl mb-5"
        style={{
          backgroundColor: "#FFFFFF",
          boxShadow: "0 4px 16px rgba(0, 0, 0, 0.06)",
          border: "1px solid #E1E6ED",
          padding: "20px"
        }}
      >
        <h3 
          className="font-outfit mb-4"
          style={{
            fontSize: "15px",
            fontWeight: 700,
            color: "#1A1D21"
          }}
        >
          Consistency Trend
        </h3>
        <ResponsiveContainer width="100%" height={180}>
          <LineChart data={consistencyTrendData}>
            <CartesianGrid strokeDasharray="3 3" stroke="#F3F4F6" vertical={false} />
            <XAxis 
              dataKey="shortLabel" 
              tick={{ fill: "#9CA3AF", fontSize: 12 }}
              axisLine={{ stroke: "#E5E7EB" }}
              tickLine={false}
            />
            <YAxis 
              tick={{ fill: "#9CA3AF", fontSize: 12 }}
              axisLine={{ stroke: "#E5E7EB" }}
              tickLine={false}
              domain={[0, 100]}
              ticks={[0, 25, 50, 75, 100]}
            />
            <Tooltip 
              contentStyle={{
                backgroundColor: "#FFFFFF",
                border: "1px solid #E5E7EB",
                borderRadius: "12px",
                fontSize: "12px",
                padding: "8px 12px",
                boxShadow: "0 4px 12px rgba(0,0,0,0.1)"
              }}
              labelFormatter={(label) => {
                const day = consistencyTrendData.find(d => d.shortLabel === label);
                return day ? day.dayLabel : label;
              }}
              formatter={(value) => [`${value}%`, "Consistency"]}
            />
            <Line 
              type="monotone" 
              dataKey="consistencyTrend" 
              stroke="#2E4A70" 
              strokeWidth={2.5}
              dot={{ fill: "#2E4A70", strokeWidth: 0, r: 4 }}
              activeDot={{ r: 6, fill: "#2E4A70" }}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>

      {/* Chart C: Cycle quality (Stacked Bars) */}
      <div 
        className="rounded-3xl mb-5"
        style={{
          backgroundColor: "#FFFFFF",
          boxShadow: "0 4px 16px rgba(0, 0, 0, 0.06)",
          border: "1px solid #E1E6ED",
          padding: "20px"
        }}
      >
        <h3 
          className="font-outfit mb-4"
          style={{
            fontSize: "15px",
            fontWeight: 700,
            color: "#1A1D21"
          }}
        >
          Cycle Quality
        </h3>
        <ResponsiveContainer width="100%" height={200}>
          <BarChart data={dailyData} onClick={handleBarClick}>
            <CartesianGrid strokeDasharray="3 3" stroke="#F3F4F6" vertical={false} />
            <XAxis 
              dataKey="shortLabel" 
              tick={{ fill: "#9CA3AF", fontSize: 12 }}
              axisLine={{ stroke: "#E5E7EB" }}
              tickLine={false}
            />
            <YAxis 
              tick={{ fill: "#9CA3AF", fontSize: 12 }}
              axisLine={{ stroke: "#E5E7EB" }}
              tickLine={false}
            />
            <Tooltip 
              cursor={{ fill: "rgba(46, 74, 112, 0.05)" }}
              contentStyle={{
                backgroundColor: "#FFFFFF",
                border: "1px solid #E5E7EB",
                borderRadius: "12px",
                fontSize: "12px",
                padding: "8px 12px",
                boxShadow: "0 4px 12px rgba(0,0,0,0.1)"
              }}
              labelFormatter={(label) => {
                const day = dailyData.find(d => d.shortLabel === label);
                return day ? day.dayLabel : label;
              }}
            />
            <Bar 
              dataKey="perfectCycles" 
              stackId="quality" 
              fill="#2E4A70" 
              radius={[0, 0, 0, 0]}
              onClick={handleBarClick}
              style={{ cursor: "pointer" }}
            />

            <Bar 
              dataKey="cheatMeals" 
              stackId="quality" 
              fill="#E5A663" 
              radius={[8, 8, 0, 0]}
              onClick={handleBarClick}
              style={{ cursor: "pointer" }}
            />
          </BarChart>
        </ResponsiveContainer>
        
        {/* Legend */}
        <div className="flex gap-4 mt-4 justify-center">
          <div className="flex items-center gap-2">
            <div style={{ width: "12px", height: "12px", borderRadius: "3px", backgroundColor: "#2E4A70" }} />
            <span className="font-inter" style={{ fontSize: "11px", color: "#64748B" }}>Perfect</span>
          </div>

          <div className="flex items-center gap-2">
            <div style={{ width: "12px", height: "12px", borderRadius: "3px", backgroundColor: "#E5A663" }} />
            <span className="font-inter" style={{ fontSize: "11px", color: "#64748B" }}>Cheat</span>
          </div>
        </div>
      </div>

      {/* Day Summary Card */}
      {selectedDayData && (
        <div 
          className="rounded-3xl mb-5"
          style={{
            backgroundColor: "#FFFFFF",
            boxShadow: "0 4px 16px rgba(0, 0, 0, 0.06)",
            border: "1px solid #E1E6ED",
            padding: "20px"
          }}
        >
          <h3 
            className="font-outfit mb-4"
            style={{
              fontSize: "15px",
              fontWeight: 700,
              color: "#1A1D21"
            }}
          >
            {selectedDayData.dayLabel}
          </h3>
          
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "16px 12px" }}>
            <div>
              <p 
                className="font-inter mb-1"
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
              <p 
                className="font-outfit"
                style={{
                  fontSize: "26px",
                  fontWeight: 700,
                  color: "#2E4A70"
                }}
              >
                {selectedDayData.totalCycles}
              </p>
            </div>
            
            <div>
              <p 
                className="font-inter mb-1"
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
              <p 
                className="font-outfit"
                style={{
                  fontSize: "26px",
                  fontWeight: 700,
                  color: "#2E4A70"
                }}
              >
                {selectedDayData.perfectCycles}
              </p>
            </div>
            
            <div>
              <p 
                className="font-inter mb-1"
                style={{
                  fontSize: "11px",
                  fontWeight: 600,
                  color: "#64748B",
                  textTransform: "uppercase",
                  letterSpacing: "0.05em"
                }}
              >
                Cheat Meals
              </p>
              <p 
                className="font-outfit"
                style={{
                  fontSize: "26px",
                  fontWeight: 700,
                  color: "#E5A663"
                }}
              >
                {selectedDayData.cheatMeals}
              </p>
            </div>
            
            <div>
              <p 
                className="font-inter mb-1"
                style={{
                  fontSize: "11px",
                  fontWeight: 600,
                  color: "#64748B",
                  textTransform: "uppercase",
                  letterSpacing: "0.05em"
                }}
              >
                Consistency
              </p>
              <p 
                className="font-outfit"
                style={{
                  fontSize: "26px",
                  fontWeight: 700,
                  color: "#2E4A70"
                }}
              >
                {selectedDayData.consistency > 0 ? `${selectedDayData.consistency}%` : "—"}
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}