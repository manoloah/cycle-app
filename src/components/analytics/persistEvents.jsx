// Persist analytics events to database
import { base44 } from "@/api/base44Client";

/**
 * Save eating window completion
 */
export async function saveEatingWindowEvent(startMs, endMs, cycleId, endedEarly = false) {
  const durationMinutes = Math.round((endMs - startMs) / (1000 * 60));
  
  // Prevent duplicates - check if already saved for this cycle
  const existing = await base44.entities.EatingWindowEvent.filter({ cycle_id: cycleId });
  if (existing && existing.length > 0) {
    console.log("[ANALYTICS] Eating window event already exists for cycle", cycleId);
    return;
  }
  
  await base44.entities.EatingWindowEvent.create({
    start_time_local: new Date(startMs).toISOString(),
    end_time_local: new Date(endMs).toISOString(),
    duration_minutes: durationMinutes,
    ended_early: endedEarly,
    cycle_id: cycleId
  });
  
  console.log("[ANALYTICS] Saved eating window event:", { cycleId, durationMinutes, endedEarly });
}

/**
 * Save day fast completion
 */
export async function saveDayFastEvent(startMs, endMs, cycleId) {
  const durationMinutes = Math.round((endMs - startMs) / (1000 * 60));
  const isExtension = durationMinutes > 180;
  
  // Prevent duplicates
  const existing = await base44.entities.DayFastEvent.filter({ cycle_id: cycleId });
  if (existing && existing.length > 0) {
    console.log("[ANALYTICS] Day fast event already exists for cycle", cycleId);
    return;
  }
  
  await base44.entities.DayFastEvent.create({
    start_time_local: new Date(startMs).toISOString(),
    end_time_local: new Date(endMs).toISOString(),
    duration_minutes: durationMinutes,
    is_extension: isExtension,
    cycle_id: cycleId
  });
  
  console.log("[ANALYTICS] Saved day fast event:", { cycleId, durationMinutes, isExtension });
}

/**
 * Save night fast completion
 */
export async function saveNightFastEvent(startMs, endMs, cycleId) {
  const durationMinutes = Math.round((endMs - startMs) / (1000 * 60));
  const optimalReached = durationMinutes >= 600; // 10 hours
  
  // Prevent duplicates
  const existing = await base44.entities.NightFastEvent.filter({ cycle_id: cycleId });
  if (existing && existing.length > 0) {
    console.log("[ANALYTICS] Night fast event already exists for cycle", cycleId);
    return;
  }
  
  await base44.entities.NightFastEvent.create({
    start_time_local: new Date(startMs).toISOString(),
    end_time_local: new Date(endMs).toISOString(),
    duration_minutes: durationMinutes,
    optimal_reached: optimalReached,
    cycle_id: cycleId
  });
  
  console.log("[ANALYTICS] Saved night fast event:", { cycleId, durationMinutes, optimalReached });
}

/**
 * Save meal check result
 */
export async function saveMealCheckEvent(result, cycleId) {
  const now = Date.now();
  
  // Prevent duplicates
  const existing = await base44.entities.MealCheckEvent.filter({ cycle_id: cycleId });
  if (existing && existing.length > 0) {
    console.log("[ANALYTICS] Meal check event already exists for cycle", cycleId);
    return;
  }
  
  await base44.entities.MealCheckEvent.create({
    timestamp_local: new Date(now).toISOString(),
    result: result === "yes" ? "real_simple" : "cheat",
    cycle_id: cycleId
  });
  
  console.log("[ANALYTICS] Saved meal check event:", { cycleId, result });
}