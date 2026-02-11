// Global reconciliation for pending actions
import { getPendingAction, clearPendingAction } from "./pendingActions";
import { appendCycleEvent } from "../cycle/cycleEvents";
import { createSession, extendSession, SessionType } from "../session/sessionManager";
import { createPageUrl } from "@/utils";

/**
 * Global reconciliation - call on startup, route change, visibility change
 */
export async function reconcilePendingAction(navigate, toast) {
  const pending = getPendingAction();
  
  if (!pending) return;
  
  if (pending.resolved) {
    clearPendingAction();
    return;
  }
  
  const now = Date.now();
  if (now < pending.deadlineMs) {
    // Still within deadline - show appropriate modal
    console.log("[RECONCILE] Pending action active:", pending.kind, "remaining:", Math.floor((pending.deadlineMs - now) / 1000), "s");
    return;
  }
  
  // Deadline passed - apply timeout rules
  console.log("[RECONCILE] Deadline passed for:", pending.kind);
  
  try {
    if (pending.kind === "MEAL_CHECK") {
      // Meal check timeout → cheat
      appendCycleEvent({
        type: "CYCLE_OUTCOME",
        cycleId: pending.cycleId,
        outcome: "cheat",
        reason: "meal_check_timeout"
      });
      
      clearPendingAction();
      
      if (toast) {
        toast("Meal check timeout. Cycle marked as cheat.");
      }
      
      if (navigate) {
        navigate(createPageUrl("Day"), { replace: true });
      }
      
    } else if (pending.kind === "POST_FAST_DECISION") {
      // Post-fast timeout → auto-extend
      appendCycleEvent({
        type: "EXTENSION_APPLIED",
        cycleId: pending.cycleId,
        reason: "auto_extension_no_action"
      });
      
      clearPendingAction();
      
      // Start extension session
      const now = Date.now();
      const endAt = now + 60 * 60 * 1000;
      createSession(SessionType.FASTING_3H, now, endAt, pending.cycleId);
      extendSession(60);
      
      if (toast) {
        toast("Auto-extended — 1 hour added");
      }
      
    } else if (pending.kind === "POST_EXTENSION_DECISION") {
      // Post-extension timeout → cheat
      appendCycleEvent({
        type: "CYCLE_OUTCOME",
        cycleId: pending.cycleId,
        outcome: "cheat",
        reason: "missed_post_extension_action"
      });
      
      clearPendingAction();
      
      if (toast) {
        toast("Extension timeout. Cycle marked as cheat.");
      }
      
      if (navigate) {
        navigate(createPageUrl("Day"), { replace: true });
      }
    }
  } catch (error) {
    console.error("[RECONCILE] Error handling timeout:", error);
    clearPendingAction();
  }
}