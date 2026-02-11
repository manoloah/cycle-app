// Calculate user's energy profile from historical cycle logs
export function calculateEnergyProfile(logs) {
  if (logs.length < 5) {
    return null; // Not enough data
  }

  // 1. Consistency Type
  const daysWithCycles = new Set(
    logs.map(l => new Date(l.completed_at).toDateString())
  ).size;
  
  const dateRange = logs.length > 0 
    ? Math.ceil((new Date(logs[0].completed_at) - new Date(logs[logs.length - 1].completed_at)) / (1000 * 60 * 60 * 24))
    : 0;
  
  const consistencyRate = dateRange > 0 ? (daysWithCycles / dateRange) * 100 : 0;
  
  let consistencyType;
  if (consistencyRate >= 75) {
    consistencyType = "Structured";
  } else if (consistencyRate >= 50) {
    consistencyType = "Moderate";
  } else {
    consistencyType = "Irregular";
  }

  // 2. Energy Balance Pattern
  const eatingLogs = logs.filter(l => l.cycle_type === "eating");
  const perfectCycles = eatingLogs.filter(l => 
    l.energy_balance === "yes" && l.cheat_meal === false
  ).length;
  
  const balanceRate = eatingLogs.length > 0 ? (perfectCycles / eatingLogs.length) * 100 : 0;
  
  let energyBalancePattern;
  if (balanceRate >= 60) {
    energyBalancePattern = "Strong";
  } else if (balanceRate >= 30) {
    energyBalancePattern = "Developing";
  } else {
    energyBalancePattern = "Unstable";
  }

  // 3. Cheat Sensitivity
  const cheatDays = new Set();
  eatingLogs.forEach(log => {
    if (log.cheat_meal === true) {
      const date = new Date(log.completed_at);
      cheatDays.add(date.toDateString());
    }
  });
  
  let impactedNextDays = 0;
  let totalCheatDays = 0;
  
  cheatDays.forEach(cheatDay => {
    totalCheatDays++;
    const nextDay = new Date(cheatDay);
    nextDay.setDate(nextDay.getDate() + 1);
    const nextDayStr = nextDay.toDateString();
    
    const nextDayLogs = logs.filter(l => 
      new Date(l.completed_at).toDateString() === nextDayStr
    );
    
    if (nextDayLogs.length === 0) {
      impactedNextDays++;
    }
  });
  
  const cheatImpactRate = totalCheatDays > 0 ? (impactedNextDays / totalCheatDays) * 100 : 0;
  
  let cheatSensitivity;
  if (cheatImpactRate >= 60) {
    cheatSensitivity = "High";
  } else if (cheatImpactRate >= 30) {
    cheatSensitivity = "Moderate";
  } else {
    cheatSensitivity = "Low";
  }

  // 4. Night Fast Impact
  const nightFastLogs = logs.filter(l => l.cycle_type === "night_fast");
  const nightFastDays = new Set(
    nightFastLogs.map(l => new Date(l.completed_at).toDateString())
  );
  
  let nightFastFollowupDays = 0;
  let totalNightFasts = 0;
  
  nightFastDays.forEach(nightDay => {
    totalNightFasts++;
    const nextDay = new Date(nightDay);
    nextDay.setDate(nextDay.getDate() + 1);
    const nextDayStr = nextDay.toDateString();
    
    const nextDayLogs = logs.filter(l => 
      new Date(l.completed_at).toDateString() === nextDayStr
    );
    
    if (nextDayLogs.length > 0) {
      nightFastFollowupDays++;
    }
  });
  
  const nightFastImpactRate = totalNightFasts > 0 ? (nightFastFollowupDays / totalNightFasts) * 100 : 0;
  
  let nightFastImpact;
  if (nightFastImpactRate >= 70) {
    nightFastImpact = "High";
  } else if (nightFastImpactRate >= 40) {
    nightFastImpact = "Moderate";
  } else {
    nightFastImpact = "Low";
  }

  return {
    consistencyType,
    energyBalancePattern,
    cheatSensitivity,
    nightFastImpact
  };
}