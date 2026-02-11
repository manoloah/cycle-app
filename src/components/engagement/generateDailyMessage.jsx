// Generate daily rhythm message based on yesterday's behavior
export function generateDailyMessage(logs) {
  const now = new Date();
  const yesterday = new Date(now);
  yesterday.setDate(yesterday.getDate() - 1);
  yesterday.setHours(0, 0, 0, 0);
  const yesterdayEnd = new Date(yesterday);
  yesterdayEnd.setHours(23, 59, 59, 999);

  // Get yesterday's logs
  const yesterdayLogs = logs.filter(log => {
    const logDate = new Date(log.completed_at);
    return logDate >= yesterday && logDate <= yesterdayEnd;
  });

  // Check for 48+ hour gap
  if (logs.length > 0) {
    const lastLog = logs[0]; // Most recent (list is sorted by -completed_at)
    const lastLogDate = new Date(lastLog.completed_at);
    const hoursSinceLastCycle = (now - lastLogDate) / (1000 * 60 * 60);
    
    if (hoursSinceLastCycle >= 48) {
      const reentryMessages = [
        "Welcome back. Let's restart your rhythm.",
        "Your rhythm is waiting.",
        "One cycle is enough to begin again."
      ];
      return {
        type: "reentry",
        message: reentryMessages[Math.floor(Math.random() * reentryMessages.length)]
      };
    }
  }

  // Check for Monday (weekly reset)
  const isMonday = now.getDay() === 1;
  const lastMondayCheck = localStorage.getItem("last-monday-message");
  const todayStr = now.toDateString();
  
  if (isMonday && lastMondayCheck !== todayStr) {
    localStorage.setItem("last-monday-message", todayStr);
    return {
      type: "weekly",
      message: "New week. New rhythm."
    };
  }

  // Generate message based on yesterday's performance
  if (yesterdayLogs.length === 0) {
    const messages = [
      "One good cycle today keeps the rhythm alive.",
      "Your rhythm is built one cycle at a time.",
      "Today is a new opportunity for balance."
    ];
    return {
      type: "daily",
      message: messages[Math.floor(Math.random() * messages.length)]
    };
  }

  const eatingLogs = yesterdayLogs.filter(l => l.cycle_type === "eating");
  const perfectCycles = eatingLogs.filter(l => 
    l.energy_balance === "yes" && l.cheat_meal === false
  ).length;

  // Strong performance yesterday
  if (perfectCycles >= 2) {
    const messages = [
      "Nice work protecting your rhythm yesterday.",
      "Strong consistency this week so far.",
      "Your energy was balanced yesterday."
    ];
    return {
      type: "daily",
      message: messages[Math.floor(Math.random() * messages.length)]
    };
  }

  // Light activity yesterday
  if (yesterdayLogs.length < 2) {
    const messages = [
      "Your cycles were lighter yesterday — today is a reset.",
      "One good cycle today keeps the rhythm alive.",
      "Build on yesterday's foundation."
    ];
    return {
      type: "daily",
      message: messages[Math.floor(Math.random() * messages.length)]
    };
  }

  // Default positive message
  const defaultMessages = [
    "Nice work protecting your rhythm yesterday.",
    "Your rhythm is building.",
    "Keep your energy balanced today."
  ];
  return {
    type: "daily",
    message: defaultMessages[Math.floor(Math.random() * defaultMessages.length)]
  };
}

export function shouldShowDailyMessage() {
  const lastShown = localStorage.getItem("last-daily-message-date");
  const today = new Date().toDateString();
  return lastShown !== today;
}

export function markDailyMessageShown(message) {
  const today = new Date().toDateString();
  localStorage.setItem("last-daily-message-date", today);
  localStorage.setItem("last-daily-message-text", message);
}