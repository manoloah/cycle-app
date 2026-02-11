
export default function WeekProgress({ weekStats = [], onDayTap = () => {}, adaptationMode = false, adaptationStats = [], showOnlyCurrentDay = false }) {
  const today = new Date();
  
  if (adaptationMode) {
    // Show only current day indicator
    const currentDay = adaptationStats.find(s => s.status === "active");
    if (!currentDay) return null;
    
    return (
      <div className="flex justify-end" style={{ paddingRight: "20px", marginBottom: "12px" }}>
        <div 
          className="transition-all duration-250 ease-in-out"
          style={{
            paddingLeft: "12px",
            paddingRight: "12px",
            paddingTop: "4px",
            paddingBottom: "4px",
            borderRadius: "12px",
            backgroundColor: "rgba(255, 255, 255, 0.25)",
            backdropFilter: "blur(10px)",
            display: "flex",
            alignItems: "center",
            gap: "6px"
          }}
        >
          <div
            style={{
              width: "8px",
              height: "8px",
              borderRadius: "50%",
              backgroundColor: "#FFFFFF"
            }}
          />
          <span 
            className="font-poppins"
            style={{
              fontSize: "13px",
              fontWeight: 600,
              color: "#FFFFFF",
              letterSpacing: "0.3px"
            }}
          >
            D{currentDay.day}
          </span>
        </div>
      </div>
    );
  }

  // Show only current day for standard mode on Home
  const currentDayIndex = 6; // Today is always the last day
  const day = weekStats[currentDayIndex] || { cycles: 0 };
  const date = new Date();
  
  return (
    <div className="flex justify-end" style={{ paddingRight: "20px", marginBottom: "12px" }}>
      <div 
        className="transition-all duration-250 ease-in-out"
        style={{
          paddingLeft: "12px",
          paddingRight: "12px",
          paddingTop: "4px",
          paddingBottom: "4px",
          borderRadius: "12px",
          backgroundColor: "rgba(255, 255, 255, 0.25)",
          backdropFilter: "blur(10px)",
          display: "flex",
          alignItems: "center",
          gap: "6px"
        }}
      >
        <div
          style={{
            width: "8px",
            height: "8px",
            borderRadius: "50%",
            backgroundColor: "#FFFFFF"
          }}
        />
        <span 
          className="font-poppins"
          style={{
            fontSize: "13px",
            fontWeight: 600,
            color: "#FFFFFF",
            letterSpacing: "0.3px"
          }}
        >
          {date.toLocaleDateString("en-US", { weekday: "short" }).toUpperCase().substring(0, 3)}
        </span>
      </div>
    </div>
  );
}