import { getCurrentWeekDays, getLogDateLocal } from './dateHelpers';

// Calculate streaks from cycle logs
export function calculateStreaks(logs) {
  if (logs.length === 0) {
    return { cycleStreak: 0, perfectStreak: 0 };
  }

  // Group logs by day
  const logsByDay = {};
  logs.forEach(log => {
    const date = new Date(log.completed_at).toDateString();
    if (!logsByDay[date]) {
      logsByDay[date] = [];
    }
    logsByDay[date].push(log);
  });

  // Get sorted unique days
  const sortedDays = Object.keys(logsByDay).sort((a, b) => 
    new Date(b) - new Date(a)
  );

  // Calculate cycle streak
  let cycleStreak = 0;
  const today = new Date().toDateString();
  
  for (let i = 0; i < sortedDays.length; i++) {
    const day = sortedDays[i];
    const dayLogs = logsByDay[day];
    
    // Check if this day has at least one complete cycle
    const hasCompleteCycle = dayLogs.some(log => 
      (log.cycle_type === "eating" || log.cycle_type === "fasting") && !log.missed
    );
    
    if (!hasCompleteCycle) break;
    
    // Check if this is consecutive
    if (i === 0) {
      cycleStreak = 1;
    } else {
      const prevDay = new Date(sortedDays[i - 1]);
      const currDay = new Date(day);
      const dayDiff = Math.floor((prevDay - currDay) / (1000 * 60 * 60 * 24));
      
      if (dayDiff === 1) {
        cycleStreak++;
      } else {
        break;
      }
    }
  }

  // Calculate perfect streak
  let perfectStreak = 0;
  
  for (let i = 0; i < sortedDays.length; i++) {
    const day = sortedDays[i];
    const dayLogs = logsByDay[day];
    
    // Check if this day has at least one perfect cycle
    const hasPerfectCycle = dayLogs.some(log => 
      log.cycle_type === "eating" && 
      log.energy_balance === "yes" && 
      log.cheat_meal === false
    );
    
    if (!hasPerfectCycle) break;
    
    // Check if this is consecutive
    if (i === 0) {
      perfectStreak = 1;
    } else {
      const prevDay = new Date(sortedDays[i - 1]);
      const currDay = new Date(day);
      const dayDiff = Math.floor((prevDay - currDay) / (1000 * 60 * 60 * 24));
      
      if (dayDiff === 1) {
        perfectStreak++;
      } else {
        break;
      }
    }
  }

  return { cycleStreak, perfectStreak };
}

// Get weekly progress data (uses local timezone)
export function getWeeklyProgress(logs) {
  const weekDays = getCurrentWeekDays();

  return weekDays.map(day => {
    const dayEnd = new Date(day);
    dayEnd.setHours(23, 59, 59, 999);
    
    const dayLogs = logs.filter(log => {
      const logDate = getLogDateLocal(log);
      return logDate >= day && logDate <= dayEnd;
    });

    const eatingLogs = dayLogs.filter(l => l.cycle_type === "eating");
    const totalCycles = dayLogs.length;
    const perfectCycles = eatingLogs.filter(l => 
      l.energy_balance === "yes" && l.cheat_meal === false
    ).length;
    const cheatMeals = eatingLogs.filter(l => l.cheat_meal === true).length;

    return {
      date: day,
      hasCycle: totalCycles > 0,
      hasPerfectCycle: perfectCycles > 0,
      totalCycles,
      perfectCycles,
      cheatMeals
    };
  });
}

// Calculate consistency score
export function calculateConsistencyScore(logs) {
  const weekProgress = getWeeklyProgress(logs);
  
  const daysWithCycles = weekProgress.filter(day => {
    const dayLogs = logs.filter(log => {
      const logDate = new Date(log.completed_at);
      const dayStart = new Date(day.date);
      dayStart.setHours(0, 0, 0, 0);
      const dayEnd = new Date(day.date);
      dayEnd.setHours(23, 59, 59, 999);
      return logDate >= dayStart && logDate <= dayEnd;
    });
    
    const eatingLogs = dayLogs.filter(l => l.cycle_type === "eating");
    const hasCompletedCheckin = eatingLogs.some(l => l.energy_balance !== "skipped");
    
    return day.hasCycle && hasCompletedCheckin;
  }).length;
  
  return Math.round((daysWithCycles / 7) * 100);
}