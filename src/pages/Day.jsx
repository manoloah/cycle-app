import React, { useState, useEffect, useRef } from "react";
import { base44 } from "@/api/base44Client";
import { useMutation, useQueryClient, useQuery } from "@tanstack/react-query";
import { useLocation } from "react-router-dom";
import { createPageUrl } from "@/utils";

import HeroTimer from "../components/home/HeroTimer";
import MealCheckOverlay from "../components/cycle/MealCheckOverlay";
import EndFastConfirmOverlay from "../components/cycle/EndFastConfirmOverlay";
import FastCompleteModal from "../components/cycle/FastCompleteModal";
import TimingBrokenModal from "../components/cycle/TimingBrokenModal";
import NamePromptSheet from "../components/profile/NamePromptSheet";
import { Clock, AlertCircle, Plus } from "lucide-react";
import { generateDailyMessage, shouldShowDailyMessage, markDailyMessageShown } from "../components/engagement/generateDailyMessage";
import { 
  createSession, 
  getActiveSession, 
  updateSessionStatus, 
  extendSession, 
  clearSession, 
  canStartNewSession, 
  SessionType, 
  SessionStatus 
} from "../components/session/sessionManager";
import { MIN_FAST_SECONDS, MAX_FAST_SECONDS, isFastingTimingRespected } from "../components/cycle/timingConstants";
import SessionBlockModal from "../components/session/SessionBlockModal";
import { isAppLocked, getSubscriptionStatus } from "../components/paywall/paywallUtils";
import { shouldShowNamePrompt, recordNamePromptDismissal, clearNamePromptDismissal } from "../components/profile/namePromptUtils";
import EnergySystemGuide from "../components/guidance/EnergySystemGuide";
import { useScrollBehavior } from "../components/scroll/useScrollBehavior";
import { useNavigate } from "react-router-dom";
import { appendCycleEvent } from "../components/cycle/cycleEvents";
import { saveEatingWindowEvent, saveDayFastEvent, saveMealCheckEvent } from "../components/analytics/persistEvents";
import { setPendingAction, clearPendingAction, getPendingAction, markPendingResolved } from "../components/timers/pendingActions";

export default function DayPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const autoStartEating = location.state?.autoStartEating;
  const [mode, setMode] = useState("idle");
  const [startedAt, setStartedAt] = useState(null);
  const [endsAt, setEndsAt] = useState(null);
  const [elapsed, setElapsed] = useState(0);
  const [remaining, setRemaining] = useState(0);
  const [extensionUsed, setExtensionUsed] = useState(false);
  const [cycleId, setCycleId] = useState(null);
  const [fastStartedAt, setFastStartedAt] = useState(null);
  const [fastEndedAt, setFastEndedAt] = useState(null);
  const [extensionStartedAt, setExtensionStartedAt] = useState(null);
  const [showToast, setShowToast] = useState(false);
  const [toastMessage, setToastMessage] = useState("");
  const [showConfirm, setShowConfirm] = useState(false);
  const [confirmConfig, setConfirmConfig] = useState(null);
  const [showMealCheck, setShowMealCheck] = useState(false);
  const [pendingEatingLog, setPendingEatingLog] = useState(null);
  const [showEndFastConfirm, setShowEndFastConfirm] = useState(false);
  const [showFastingComplete, setShowFastingComplete] = useState(false);
  const [showExtensionExpired, setShowExtensionExpired] = useState(false);
  const [mealCheckCompleted, setMealCheckCompleted] = useState(true);
  const [dailyMessage, setDailyMessage] = useState(null);
  const [showDailyMessage, setShowDailyMessage] = useState(false);
  const [showNamePrompt, setShowNamePrompt] = useState(false);
  const [currentUser, setCurrentUser] = useState(null);
  const [showSessionBlock, setShowSessionBlock] = useState(false);
  const [blockedSessionType, setBlockedSessionType] = useState(null);
  const [showEnergyGuide, setShowEnergyGuide] = useState(false);
  const [profileLoaded, setProfileLoaded] = useState(false);
  const [showTimingBroken, setShowTimingBroken] = useState(false);
  const [timingBrokenReason, setTimingBrokenReason] = useState(null);
  const timerRef = useRef(null);
  const reminderRef = useRef(null);
  
  const queryClient = useQueryClient();
  
  // Always scroll to top on Home
  useScrollBehavior("scrollToTop");

  // CRITICAL: Guard - check authentication and subscription
  useEffect(() => {
    const checkAccess = async () => {
      try {
        await base44.auth.me();
      } catch {
        console.log("[DAY] Not authenticated -> Routing to RootGate");
        navigate(createPageUrl("RootGate"), { replace: true });
        return;
      }

      const subscriptionResult = getSubscriptionStatus();
      const hasAccess = 
        subscriptionResult.status === "active" || 
        subscriptionResult.status === "trial_active";
      
      if (!hasAccess) {
        console.log("[DAY] No subscription -> Routing to StartMembership");
        navigate(createPageUrl("StartMembership"), { replace: true });
      }
    };

    checkAccess();
  }, [navigate]);

  const createLogMutation = useMutation({
    mutationFn: (logData) => base44.entities.CycleLog.create(logData),
    onMutate: async (newLog) => {
      await queryClient.cancelQueries({ queryKey: ['cycle-logs'] });
      const previousLogs = queryClient.getQueryData(['cycle-logs']);
      
      queryClient.setQueryData(['cycle-logs'], (old = []) => [
        { ...newLog, id: `temp-${Date.now()}` },
        ...old
      ]);
      
      return { previousLogs };
    },
    onError: (err, newLog, context) => {
      queryClient.setQueryData(['cycle-logs'], context.previousLogs);
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['cycle-logs'] }),
  });

  const { data: logs = [] } = useQuery({
    queryKey: ['cycle-logs'],
    queryFn: () => base44.entities.CycleLog.list("-completed_at", 100),
    initialData: [],
  });

  useEffect(() => {
    // Auto-start eating if coming from Night Fast modal
    if (autoStartEating && canStartNewSession()) {
      setTimeout(() => {
        startEating();
      }, 100);
      return;
    }

    // Check for active session from unified system
    const session = getActiveSession();
    if (session) {
      if (session.sessionType === SessionType.EATING_30) {
        setMode(session.status === SessionStatus.ENDED_WAITING ? "waitingMealCheck" : "eating");
        setStartedAt(session.startAt);
        setEndsAt(session.endAt);
        setCycleId(session.cycleId);
        
        if (session.status === SessionStatus.ENDED_WAITING) {
          // Resume meal check waiting state
          setPendingEatingLog({
            phase: "eating",
            startedAt: session.startAt,
            endedAt: session.endAt,
            actualDuration: session.endAt - session.startAt
          });
          setShowMealCheck(true);
        } else if (!session.isActive && session.status === SessionStatus.ACTIVE) {
          // Timer expired, trigger auto-complete
          eatingAutoComplete({ startedAt: session.startAt, endsAt: session.endAt });
        }
      } else if (session.sessionType === SessionType.FASTING_3H) {
        const isExtended = session.extensionUsed;
        setMode(session.status === SessionStatus.ENDED_WAITING ? "waitingFastingAction" : (isExtended ? "extension" : "fasting"));
        setStartedAt(session.startAt);
        setEndsAt(session.endAt);
        setExtensionUsed(isExtended);
        setFastStartedAt(session.startAt);
        setCycleId(session.cycleId);
        
        if (session.status === SessionStatus.ENDED_WAITING) {
          setFastEndedAt(session.endAt);
          if (isExtended) {
            setShowExtensionExpired(true);
          } else {
            setShowFastingComplete(true);
          }
        } else if (!session.isActive && session.status === SessionStatus.ACTIVE) {
          // Timer expired, trigger auto-complete
          if (isExtended) {
            extensionAutoComplete();
          } else {
            fastingAutoComplete({ startedAt: session.startAt, endsAt: session.endAt });
          }
        }
      }
    }
  }, []);

  // Generate and show daily message
  useEffect(() => {
    if (logs.length > 0 && shouldShowDailyMessage()) {
      const messageData = generateDailyMessage(logs);
      if (messageData) {
        setDailyMessage(messageData.message);
        markDailyMessageShown(messageData.message);
        setShowDailyMessage(true);
        
        // Auto-hide after 5 seconds
        setTimeout(() => {
          setShowDailyMessage(false);
        }, 5000);
      }
    }
  }, [logs.length]);

  // Load user profile and check for first-time Energy Guide
  useEffect(() => {
    const loadUserProfile = async () => {
      try {
        const user = await base44.auth.me();
        setCurrentUser(user);
        setProfileLoaded(true);
        
        // Check name prompt
        if (shouldShowNamePrompt(user.full_name)) {
          setTimeout(() => {
            setShowNamePrompt(true);
          }, 800);
        }

        // Check if we should show Energy Guide (first-time)
        const hasActiveSession = getActiveSession() !== null;
        const shouldShowGuide = 
          !user.energySystemLearned && 
          !user.firstCycleStarted && 
          !hasActiveSession &&
          mode === "idle";
        
        if (shouldShowGuide) {
          setTimeout(() => {
            setShowEnergyGuide(true);
          }, 1200);
        }
      } catch (error) {
        console.error("Failed to fetch user:", error);
        setProfileLoaded(true);
      }
    };
    
    loadUserProfile();
  }, []);





  // Session persistence is handled within create/update functions

  useEffect(() => {
    if (mode !== "idle") {
      timerRef.current = setInterval(() => tick(), 1000);
    } else {
      if (timerRef.current) clearInterval(timerRef.current);
    }
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [mode, startedAt, endsAt]);

  const reconcileTimers = (state) => {
    const now = Date.now();
    setMode(state.mode);
    setStartedAt(state.startedAt);
    setEndsAt(state.endsAt);
    setExtensionUsed(state.extensionUsed || false);

    if (state.endsAt && now >= state.endsAt) {
      if (state.mode === "eating") {
        eatingAutoComplete(state);
      } else if (state.mode === "fasting" || state.mode === "fastingExtended") {
        fastingAutoComplete(state);
      }
    }
  };

  const tick = () => {
    const now = Date.now();
    const elapsedMs = now - startedAt;
    setElapsed(elapsedMs);

    if (endsAt) {
      const remainingMs = Math.max(0, endsAt - now);
      setRemaining(remainingMs);
      
      if (remainingMs === 0) {
        if (mode === "eating") eatingAutoComplete();
        else if (mode === "fasting") fastingAutoComplete();
        else if (mode === "extension") extensionAutoComplete();
      }
    }
  };

  const recordToHistory = async (data) => {
    await createLogMutation.mutateAsync({
      cycle_type: data.phase,
      duration_minutes: Math.round(data.actualDuration / 60000),
      completed_at: new Date(data.endedAt).toISOString(),
      early_ended: data.earlyEnded || false,
      missed: data.missed || false,
      energy_balance: data.energy_balance || null,
      cheat_meal: data.cheat_meal !== undefined ? data.cheat_meal : null,
      cheat_reason: data.cheat_reason || null
    });
  };

  const toast = (message) => {
    setToastMessage(message);
    setShowToast(true);
    setTimeout(() => setShowToast(false), 3000);
  };

  const showConfirmDialog = (config) => {
    setConfirmConfig(config);
    setShowConfirm(true);
  };

  const startEating = async () => {
    if (isAppLocked()) {
      navigate(createPageUrl("StartMembership"), { replace: true });
      return;
    }

    // Check if day is closed
    if (localStorage.getItem("dayClosed") === "true") {
      toast("Day closed. Complete your Night Fast to start a new day cycle.");
      return;
    }

    // Check Energy Guide - show if not learned yet
    if (profileLoaded && currentUser && !currentUser.energySystemLearned) {
      setShowEnergyGuide(true);
      return;
    }

    // Check for active/waiting session
    if (!canStartNewSession()) {
      const session = getActiveSession();
      setBlockedSessionType(session?.sessionType);
      setShowSessionBlock(true);
      return;
    }

    // Mark first cycle started
    if (profileLoaded && currentUser && !currentUser.firstCycleStarted) {
      try {
        await base44.auth.updateMe({ firstCycleStarted: true });
        setCurrentUser({ ...currentUser, firstCycleStarted: true });
      } catch (error) {
        console.error("Failed to mark first cycle:", error);
      }
    }
    
    // Clear any pending reminders
    Object.keys(localStorage).forEach(key => {
      if (key.startsWith("fast-reminder-") || key.startsWith("meal-check-reminder-") || key.startsWith("extension-reminder-")) {
        localStorage.removeItem(key);
      }
    });
    if (reminderRef.current) {
      clearInterval(reminderRef.current);
      reminderRef.current = null;
    }
    
    const now = Date.now();
    const endAt = now + 30 * 60 * 1000;
    const session = createSession(SessionType.EATING_30, now, endAt);
    
    // Save EATING_START event
    appendCycleEvent({
      type: "EATING_START",
      cycleId: session.cycleId,
      timestamp: now
    });
    
    setMode("eating");
    setStartedAt(now);
    setEndsAt(endAt);
    setCycleId(session.cycleId);
    setExtensionUsed(false);
    setMealCheckCompleted(false);
  };

  const endEatingEarly = () => {
    const now = Date.now();
    
    // Save EATING_END event
    appendCycleEvent({
      type: "EATING_END",
      cycleId: cycleId,
      timestamp: now
    });
    
    // Manual end - no countdown, immediate meal check
    setPendingEatingLog({
      phase: "eating",
      startedAt,
      endedAt: now,
      actualDuration: now - startedAt,
      earlyEnded: true,
      eatingEndedReason: "manual",
      mealCheckDeadlineMs: null
    });
    setShowMealCheck(true);
  };

  const eatingAutoComplete = (state) => {
    const s = state || { startedAt, endsAt };
    
    // Save EATING_END event
    appendCycleEvent({
      type: "EATING_END",
      cycleId: cycleId,
      timestamp: s.endsAt
    });
    
    // Show reminder notification
    if ("Notification" in window && Notification.permission === "granted") {
      new Notification("CYCLE", {
        body: "Eating window complete",
        icon: "/favicon.ico"
      });
    }
    
    // Update session to ENDED_WAITING
    updateSessionStatus(SessionStatus.ENDED_WAITING);
    
    // Set persistent pending action
    setPendingAction("MEAL_CHECK", cycleId, {
      startedAt: s.startedAt,
      endedAt: s.endsAt,
      actualDuration: s.endsAt - s.startedAt,
      eatingEndedReason: "natural"
    });
    
    // Pause timer, set to waiting state
    setMode("waitingMealCheck");
    
    setPendingEatingLog({
      phase: "eating",
      startedAt: s.startedAt,
      endedAt: s.endsAt,
      actualDuration: s.endsAt - s.startedAt,
      eatingEndedReason: "natural",
      mealCheckDeadlineMs: null // Now using persistent timer
    });
    setShowMealCheck(true);
  };

  const handleMealCheckCloseDay = async (mealData) => {
    // Clear persistent pending action
    clearPendingAction();
    
    // Close day flow: save meal check, set dayClosed flag, skip 3h fast, navigate to Night
    if (reminderRef.current) {
      clearInterval(reminderRef.current);
      reminderRef.current = null;
    }
    Object.keys(localStorage).forEach(key => {
      if (key.startsWith("meal-check-reminder-")) {
        localStorage.removeItem(key);
      }
    });
    
    // Determine outcome
    const outcome = mealData.energy_balance === "yes" ? "perfect" : "cheat";
    const reason = mealData.energy_balance === "yes" ? "meal_check_yes" : "meal_check_no";
    
    // Write CYCLE_OUTCOME event
    appendCycleEvent({
      type: "CYCLE_OUTCOME",
      cycleId,
      outcome,
      reason
    });
    
    // Save eating window event
    await saveEatingWindowEvent(
      pendingEatingLog.startedAt,
      pendingEatingLog.endedAt,
      cycleId,
      pendingEatingLog.earlyEnded || false
    );
    
    // Save meal check event
    await saveMealCheckEvent(mealData.energy_balance, cycleId);
    
    // Record eating log (legacy)
    await recordToHistory({
      ...pendingEatingLog,
      energy_balance: mealData.energy_balance,
      cheat_meal: mealData.cheat_meal,
      cheat_reason: mealData.cheat_reason || null
    });
    
    // Set dayClosed flag
    localStorage.setItem("dayClosed", "true");
    
    // Clear eating session
    clearSession();
    
    setMealCheckCompleted(true);
    setShowMealCheck(false);
    setPendingEatingLog(null);
    resetToIdle();
    
    // Navigate to Night page and start night fast
    navigate(createPageUrl("Night"), { state: { autoStartNight: true } });
  };

  const handleMealCheckSubmit = async (mealData) => {
    // Clear persistent pending action
    clearPendingAction();
    
    // Clear meal check reminders
    if (reminderRef.current) {
      clearInterval(reminderRef.current);
      reminderRef.current = null;
    }
    Object.keys(localStorage).forEach(key => {
      if (key.startsWith("meal-check-reminder-")) {
        localStorage.removeItem(key);
      }
    });
    
    // Determine outcome: perfect or cheat
    const outcome = mealData.energy_balance === "yes" ? "perfect" : "cheat";
    const reason = mealData.energy_balance === "yes" ? "meal_check_yes" : "meal_check_no";
    
    // Write CYCLE_OUTCOME event (single source of truth)
    appendCycleEvent({
      type: "CYCLE_OUTCOME",
      cycleId,
      outcome,
      reason
    });
    
    // Save eating window event
    await saveEatingWindowEvent(
      pendingEatingLog.startedAt,
      pendingEatingLog.endedAt,
      cycleId,
      pendingEatingLog.earlyEnded || false
    );
    
    // Save meal check event
    await saveMealCheckEvent(mealData.energy_balance, cycleId);
    
    // Record eating log with meal check data (legacy)
    await recordToHistory({
      ...pendingEatingLog,
      energy_balance: mealData.energy_balance,
      cheat_meal: mealData.cheat_meal,
      cheat_reason: mealData.cheat_reason || null
    });
    
    // Clear eating session
    clearSession();
    
    // Show micro-feedback
    const isPerfect = outcome === "perfect";
    toast(isPerfect ? "Perfect cycle. Balanced energy." : "Cycle complete. Rhythm protected.");
    
    setMealCheckCompleted(true);
    setShowMealCheck(false);
    setPendingEatingLog(null);
    startFasting();
  };

  const handleMealCheckSkip = async () => {
    // Clear meal check reminders
    if (reminderRef.current) {
      clearInterval(reminderRef.current);
      reminderRef.current = null;
    }
    Object.keys(localStorage).forEach(key => {
      if (key.startsWith("meal-check-reminder-")) {
        localStorage.removeItem(key);
      }
    });
    
    // Record eating log with skipped meal check
    await recordToHistory({
      ...pendingEatingLog,
      energy_balance: "skipped",
      cheat_meal: null
    });
    
    // Clear eating session
    clearSession();
    
    setMealCheckCompleted(true);
    setShowMealCheck(false);
    setPendingEatingLog(null);
    startFasting();
  };

  const handleMealCheckTimeout = async () => {
    // Only trigger timeout if this was a natural end (has deadline)
    if (!pendingEatingLog?.mealCheckDeadlineMs) {
      console.log("[CYCLE] Meal check timeout ignored - manual end has no deadline");
      return;
    }

    console.log("[CYCLE] Meal check timeout - marking as CHEAT");
    
    // Write CYCLE_OUTCOME: cheat
    appendCycleEvent({
      type: "CYCLE_OUTCOME",
      cycleId,
      outcome: "cheat",
      reason: "meal_check_timeout"
    });
    
    // Clear reminders
    if (reminderRef.current) {
      clearInterval(reminderRef.current);
      reminderRef.current = null;
    }
    Object.keys(localStorage).forEach(key => {
      if (key.startsWith("meal-check-reminder-")) {
        localStorage.removeItem(key);
      }
    });
    
    // Record eating log (legacy)
    await recordToHistory({
      ...pendingEatingLog,
      energy_balance: "skipped",
      cheat_meal: null,
      cycle_broken: true
    });
    
    // Clear session
    clearSession();
    setShowMealCheck(false);
    setPendingEatingLog(null);
    setMealCheckCompleted(true);
    
    // Show timing broken modal
    setTimingBrokenReason("mealcheck_timeout");
    setShowTimingBroken(true);
  };

  const startFasting = () => {
    const now = Date.now();
    const endAt = now + 3 * 60 * 60 * 1000;
    const session = createSession(SessionType.FASTING_3H, now, endAt);
    
    // Save DAY_FAST_START event
    appendCycleEvent({
      type: "DAY_FAST_START",
      cycleId: session.cycleId,
      timestamp: now
    });
    
    setCycleId(session.cycleId);
    setFastStartedAt(now);
    setMode("fasting");
    setStartedAt(now);
    setEndsAt(endAt);
    setExtensionUsed(false);
  };

  const handleExtendDuringFast = () => {
    const now = Date.now();
    const newEndAt = endsAt + 60 * 60 * 1000;
    
    // Update session with extension
    extendSession(60);
    
    setExtensionUsed(true);
    setExtensionStartedAt(now);
    setEndsAt(newEndAt);
    toast("Extended +1 hour");
  };

  const cancelCycle = () => {
    const elapsedMinutes = (Date.now() - startedAt) / 60000;
    if (mode === "fasting" || mode === "fastingExtended") {
      if (elapsedMinutes < 150) {
        // Show full-screen confirmation overlay
        setShowEndFastConfirm(true);
        return;
      }
    }
    
    // If past 2h 30m, end immediately
    endFastNow();
  };

  const endFastNow = async () => {
    const now = Date.now();
    const fastingDurationSeconds = Math.floor((now - fastStartedAt) / 1000);
    
    // Save DAY_FAST_END event
    appendCycleEvent({
      type: "DAY_FAST_END",
      cycleId: cycleId,
      timestamp: now
    });
    
    // Write CYCLE_OUTCOME: cheat (ended before optimal)
    appendCycleEvent({
      type: "CYCLE_OUTCOME",
      cycleId,
      outcome: "cheat",
      reason: "fast_ended_before_optimal"
    });
    
    // Check if timing is respected using single source of truth
    const timingRespected = isFastingTimingRespected(fastingDurationSeconds);
    const cycleBroken = !timingRespected;
    
    // Log the fasting phase (legacy)
    await recordToHistory({
      phase: "fasting",
      startedAt,
      endedAt: now,
      actualDuration: now - startedAt,
      earlyEnded: true,
      cycle_id: cycleId,
      fast_started_at: fastStartedAt ? new Date(fastStartedAt).toISOString() : null,
      fast_ended_at: new Date(now).toISOString(),
      fast_ended_reason: "ended_early",
      extension_used: extensionUsed,
      cycle_broken: cycleBroken
    });

    // Update the eating cycle log to mark it as broken if timing not respected
    if (cycleBroken && cycleId) {
      try {
        const eatingLogs = await base44.entities.CycleLog.filter({
          cycle_id: cycleId,
          cycle_type: "eating"
        });
        
        if (eatingLogs && eatingLogs.length > 0) {
          const eatingLog = eatingLogs[0];
          await base44.entities.CycleLog.update(eatingLog.id, {
            cycle_broken: true,
            fast_ended_at: new Date(now).toISOString(),
            fast_ended_reason: "ended_early"
          });
          
          // Invalidate to refresh analytics
          queryClient.invalidateQueries({ queryKey: ['cycle-logs'] });
        }
      } catch (error) {
        console.error("Failed to update eating log:", error);
      }
    }

    clearSession();
    resetToIdle();
    
    // Start eating window immediately
    startEating();
  };

  const fastingAutoComplete = async (state) => {
    const s = state || { startedAt, endsAt };
    const now = Date.now();
    setFastEndedAt(now);
    
    // Save DAY_FAST_END event
    appendCycleEvent({
      type: "DAY_FAST_END",
      cycleId: cycleId,
      timestamp: now
    });

    // Update session to ENDED_WAITING
    updateSessionStatus(SessionStatus.ENDED_WAITING);
    
    // Set persistent pending action
    setPendingAction("POST_FAST_DECISION", cycleId, {
      fastStartedAt,
      fastEndedAt: now
    });

    // Show notification with new copy
    if ("Notification" in window && Notification.permission === "granted") {
      new Notification("Fast complete", {
        body: "Your fast has ended. Start your 30-minute eating window.",
        icon: "/favicon.ico"
      });
    }

    // Show in-app message
    toast("Your fast has ended. Start your 30-minute eating window.");

    // Pause and show modal (don't log yet - wait for user action)
    setMode("waitingFastingAction");
    setShowFastingComplete(true);

    // Start 10-minute grace period
    const graceKey = `grace-fast-${Date.now()}`;
    localStorage.setItem(graceKey, now.toString());

    setTimeout(async () => {
      if (mode === "waitingFastingAction") {
        // Grace period expired - mark cycle as unbalanced
        console.log("[CYCLE] Grace period expired - marking cycle as UNBALANCED");

        // Log the unbalanced fast
        await recordToHistory({
          phase: "fasting",
          startedAt: fastStartedAt,
          endedAt: fastEndedAt,
          actualDuration: fastEndedAt - fastStartedAt,
          cycle_id: cycleId,
          fast_started_at: new Date(fastStartedAt).toISOString(),
          fast_ended_at: new Date(fastEndedAt).toISOString(),
          fast_ended_reason: extensionUsed ? "completed_extension" : "completed_3h",
          extension_used: extensionUsed,
          cycle_broken: true,
          post_fast_delay_seconds: 600
        });

        clearSession();
        setShowFastingComplete(false);
        resetToIdle();

        // Show unbalanced message
        toast("Cycle marked unbalanced. Rhythm broken. Start a 30-minute eating window now to return to your cycle.");

        // Send notification
        if ("Notification" in window && Notification.permission === "granted") {
          new Notification("Cycle marked unbalanced", {
            body: "Rhythm broken. Start a 30-minute eating window now to return to your cycle.",
            icon: "/favicon.ico"
          });
        }
      }
      localStorage.removeItem(graceKey);
    }, 10 * 60 * 1000); // 10 minutes
  };

  const handleStartNextCycle = async () => {
    // Clear persistent pending action
    clearPendingAction();
    
    const now = Date.now();
    const postFastDelay = Math.round((now - fastEndedAt) / 1000);
    const fastingDurationSeconds = Math.round((fastEndedAt - fastStartedAt) / 1000);
    
    // Check timing + delay
    const timingRespected = isFastingTimingRespected(fastingDurationSeconds);
    const cycleBroken = !timingRespected || postFastDelay > 10 * 60;

    // Clear grace timer
    Object.keys(localStorage).forEach(key => {
      if (key.startsWith("grace-fast-")) {
        localStorage.removeItem(key);
      }
    });

    // Save day fast event
    await saveDayFastEvent(fastStartedAt, fastEndedAt, cycleId);

    // Log fasting completion (legacy)
    await recordToHistory({
      phase: "fasting",
      startedAt: fastStartedAt,
      endedAt: fastEndedAt,
      actualDuration: fastEndedAt - fastStartedAt,
      cycle_id: cycleId,
      fast_started_at: new Date(fastStartedAt).toISOString(),
      fast_ended_at: new Date(fastEndedAt).toISOString(),
      fast_ended_reason: "completed_3h",
      extension_used: false,
      post_fast_delay_seconds: postFastDelay,
      cycle_broken: cycleBroken
    });

    // Update eating cycle if broken
    if (cycleBroken && cycleId) {
      try {
        const eatingLogs = await base44.entities.CycleLog.filter({
          cycle_id: cycleId,
          cycle_type: "eating"
        });
        
        if (eatingLogs && eatingLogs.length > 0) {
          await base44.entities.CycleLog.update(eatingLogs[0].id, {
            cycle_broken: true,
            fast_ended_at: new Date(fastEndedAt).toISOString(),
            fast_ended_reason: "completed_3h",
            post_fast_delay_seconds: postFastDelay
          });
          queryClient.invalidateQueries({ queryKey: ['cycle-logs'] });
        }
      } catch (error) {
        console.error("Failed to update eating log:", error);
      }
    }

    clearSession();
    setShowFastingComplete(false);
    resetToIdle();

    // Start eating window immediately
    startEating();
  };

  const handleExtendFasting = () => {
    // Clear persistent pending action
    clearPendingAction();
    
    // Write extension event
    appendCycleEvent({
      type: "EXTENSION_APPLIED",
      cycleId,
      reason: "user_action"
    });
    
    // Clear grace timer
    Object.keys(localStorage).forEach(key => {
      if (key.startsWith("grace-fast-")) {
        localStorage.removeItem(key);
      }
    });

    setShowFastingComplete(false);
    const now = Date.now();
    const endAt = now + 60 * 60 * 1000;

    // Update session with extension
    extendSession(60);
    updateSessionStatus(SessionStatus.ACTIVE);

    setExtensionUsed(true);
    setExtensionStartedAt(now);
    setMode("extension");
    setStartedAt(now);
    setEndsAt(endAt);
    toast("Extension started — 1 hour added");
  };

  const extensionAutoComplete = () => {
    const now = Date.now();
    setFastEndedAt(now);

    // Update session to ENDED_WAITING
    updateSessionStatus(SessionStatus.ENDED_WAITING);
    
    // Set persistent pending action
    setPendingAction("POST_EXTENSION_DECISION", cycleId, {
      fastStartedAt,
      fastEndedAt: now,
      extensionStartedAt
    });

    // Show notification with new copy
    if ("Notification" in window && Notification.permission === "granted") {
      new Notification("Fast complete", {
        body: "Your fast has ended. Start your 30-minute eating window.",
        icon: "/favicon.ico"
      });
    }

    // Show in-app message
    toast("Your fast has ended. Start your 30-minute eating window.");

    setMode("waitingExtensionAction");
    setShowExtensionExpired(true);

    // Start 10-minute grace period
    const graceKey = `grace-extension-${Date.now()}`;
    localStorage.setItem(graceKey, now.toString());

    setTimeout(async () => {
      if (mode === "waitingExtensionAction") {
        // Grace period expired - mark cycle as unbalanced
        console.log("[CYCLE] Grace period expired - marking cycle as UNBALANCED");

        // Log the unbalanced extension
        await recordToHistory({
          phase: "extension",
          startedAt: extensionStartedAt,
          endedAt: fastEndedAt,
          actualDuration: fastEndedAt - extensionStartedAt,
          cycle_id: cycleId,
          fast_started_at: new Date(fastStartedAt).toISOString(),
          fast_ended_at: new Date(fastEndedAt).toISOString(),
          fast_ended_reason: "completed_extension",
          extension_used: true,
          extension_started_at: new Date(extensionStartedAt).toISOString(),
          extension_ended_at: new Date(fastEndedAt).toISOString(),
          cycle_broken: true,
          post_fast_delay_seconds: 600
        });

        clearSession();
        setShowExtensionExpired(false);
        resetToIdle();

        // Show unbalanced message
        toast("Cycle marked unbalanced. Rhythm broken. Start a 30-minute eating window now to return to your cycle.");

        // Send notification
        if ("Notification" in window && Notification.permission === "granted") {
          new Notification("Cycle marked unbalanced", {
            body: "Rhythm broken. Start a 30-minute eating window now to return to your cycle.",
            icon: "/favicon.ico"
          });
        }
      }
      localStorage.removeItem(graceKey);
    }, 10 * 60 * 1000); // 10 minutes
  };

  const handleContinueFromExtension = async () => {
    // Clear persistent pending action
    clearPendingAction();
    
    const now = Date.now();
    const postFastDelay = Math.round((now - fastEndedAt) / 1000);
    const totalFastingSeconds = Math.round((fastEndedAt - fastStartedAt) / 1000);
    
    // Check timing + delay (extension can go beyond 4h, so check total)
    const timingRespected = totalFastingSeconds >= MIN_FAST_SECONDS && totalFastingSeconds <= (MAX_FAST_SECONDS + 3600);
    const cycleBroken = !timingRespected || postFastDelay > 10 * 60;

    // Clear grace timer
    Object.keys(localStorage).forEach(key => {
      if (key.startsWith("grace-extension-")) {
        localStorage.removeItem(key);
      }
    });

    // Save day fast event (total fast from start to end)
    await saveDayFastEvent(fastStartedAt, fastEndedAt, cycleId);

    // Log extension completion (legacy)
    await recordToHistory({
      phase: "extension",
      startedAt: extensionStartedAt,
      endedAt: fastEndedAt,
      actualDuration: fastEndedAt - extensionStartedAt,
      cycle_id: cycleId,
      fast_started_at: new Date(fastStartedAt).toISOString(),
      fast_ended_at: new Date(fastEndedAt).toISOString(),
      fast_ended_reason: "completed_extension",
      extension_used: true,
      extension_started_at: new Date(extensionStartedAt).toISOString(),
      extension_ended_at: new Date(fastEndedAt).toISOString(),
      post_fast_delay_seconds: postFastDelay,
      cycle_broken: cycleBroken
    });

    // Update eating cycle if broken
    if (cycleBroken && cycleId) {
      try {
        const eatingLogs = await base44.entities.CycleLog.filter({
          cycle_id: cycleId,
          cycle_type: "eating"
        });
        
        if (eatingLogs && eatingLogs.length > 0) {
          await base44.entities.CycleLog.update(eatingLogs[0].id, {
            cycle_broken: true,
            fast_ended_at: new Date(fastEndedAt).toISOString(),
            fast_ended_reason: "completed_extension",
            post_fast_delay_seconds: postFastDelay
          });
          queryClient.invalidateQueries({ queryKey: ['cycle-logs'] });
        }
      } catch (error) {
        console.error("Failed to update eating log:", error);
      }
    }

    clearSession();
    setShowExtensionExpired(false);
    resetToIdle();

    // Start eating window immediately
    startEating();
  };

  const resetToIdle = () => {
    setMode("idle");
    setStartedAt(null);
    setEndsAt(null);
    setElapsed(0);
    setRemaining(0);
    setExtensionUsed(false);
  };

  // Removed - extension now handled via modal

  const formatTimeDisplay = () => {
    if (mode === "idle") return "00:00";
    
    const seconds = Math.floor(remaining / 1000);
    const hrs = Math.floor(seconds / 3600);
    const mins = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;

    if (hrs > 0) {
      return `${hrs}:${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    }
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const getProgress = () => {
    if (mode === "idle") return 0;
    const duration = endsAt - startedAt;
    return Math.min((duration - remaining) / duration, 1);
  };

  const getFastingPhase = () => {
    if (mode !== "fasting" && mode !== "fastingExtended") return null;
    const elapsedMinutes = (Date.now() - startedAt) / 60000;
    if (elapsedMinutes < 150) return "early";
    if (elapsedMinutes >= 150 && elapsedMinutes < 180) return "optimal";
    return "extended";
  };

  const getModeLabel = () => {
    const labels = {
      eating: "Eating Window",
      fasting: extensionUsed ? "Fasting — Extended (+1h)" : "Fasting",
      extension: "Fasting — Extended (+1h)",
      waitingMealCheck: "Complete Meal Check",
      waitingFastingAction: "", // Remove label for fasting complete
      waitingExtensionAction: "Extension Complete",
      idle: "Ready to Start"
    };
    return labels[mode];
  };

  const getPrimaryAction = () => {
    const actions = {
      idle: { label: "Start Eating Window", handler: startEating },
      eating: { label: "End Eating Early", handler: endEatingEarly },
      fasting: { label: "End Fast", handler: cancelCycle, secondary: !extensionUsed ? { label: "Extend 1 Hour", handler: handleExtendDuringFast } : null },
      extension: { label: "End Extension", handler: cancelCycle },
      waitingMealCheck: { label: "Complete Meal Check", handler: () => setShowMealCheck(true) },
      waitingFastingAction: { label: "Start Next Cycle", handler: handleStartNextCycle },
      waitingExtensionAction: { label: "Continue Cycle", handler: handleContinueFromExtension }
    };
    return actions[mode];
  };

  const primaryAction = getPrimaryAction();

  const formatTime = (date) => {
    if (!date) return "";
    return new Date(date).toLocaleTimeString("en-US", { 
      hour: "numeric", 
      minute: "2-digit",
      hour12: true 
    });
  };

  const getTimePillText = () => {
    if (mode === "idle") return null;
    
    const elapsedMinutes = (Date.now() - startedAt) / 60000;
    
    if (mode === "eating") {
      return `Started ${formatTime(startedAt)} · Ends ${formatTime(endsAt)}`;
    } else if (mode === "fasting" || mode === "fastingExtended") {
      const baseText = `Started ${formatTime(startedAt)} · Ends ${formatTime(endsAt)}`;
      if (elapsedMinutes < 150) {
        return `${baseText} · Optimal fasting starts after 2h 30m`;
      }
      return baseText;
    }
    
    return null;
  };

  const timePillText = getTimePillText();

  // If Timing Broken modal is active
  if (showTimingBroken) {
    return (
      <>
        <TimingBrokenModal
          reason={timingBrokenReason}
          onStartEating={() => {
            setShowTimingBroken(false);
            setTimingBrokenReason(null);
            resetToIdle();
            startEating();
          }}
        />
        <style>{`
          nav { display: none !important; }
        `}</style>
      </>
    );
  }

  // If Meal Check is active, show full-screen overlay
  if (showMealCheck) {
    const pending = getPendingAction();
    return (
      <>
        <MealCheckOverlay
          onSubmit={handleMealCheckSubmit}
          onSkip={handleMealCheckSkip}
          onTimeout={handleMealCheckTimeout}
          onCloseDay={handleMealCheckCloseDay}
          pending={pending}
        />
        {/* Hide bottom navigation during Meal Check */}
        <style>{`
          nav { display: none !important; }
        `}</style>
      </>
    );
  }

  // If End Fast Confirm is active, show full-screen overlay
  if (showEndFastConfirm) {
    return (
      <EndFastConfirmOverlay
        onEndNow={async () => {
          setShowEndFastConfirm(false);
          await endFastNow();
        }}
        onKeepFasting={() => setShowEndFastConfirm(false)}
      />
    );
  }

  // If Fasting Complete modal is active, show it as overlay
  if (showFastingComplete) {
    const pending = getPendingAction();
    return (
      <>
        <div 
          style={{ 
            height: "100vh",
            display: "flex",
            flexDirection: "column",
            background: "linear-gradient(180deg, #F4F7FB 0%, #EEF3F8 100%)",
            overflow: "hidden",
            position: "fixed",
            width: "100%",
            top: 0,
            left: 0
          }}
        >
          <div style={{ paddingTop: "24px", paddingBottom: "4px", textAlign: "center", flexShrink: 0 }}>
            <h1 
              className="font-outfit"
              style={{ 
                fontSize: "24px",
                fontWeight: 700,
                letterSpacing: "-0.01em",
                color: "#1A1A1A"
              }}
            >
              CYCLE
            </h1>
          </div>

          <div 
            style={{ 
              flex: 1,
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              padding: "0 24px",
              position: "relative",
              minHeight: 0
            }}
          >
            <div style={{ position: "relative", opacity: 0.6 }}>
              <HeroTimer
                mode="idle"
                timeDisplay="00:00"
                progress={1}
                label=""
                startTime={null}
                endTime={null}
                isActive={false}
                isDarkMode={false}
                fastingPhase={null}
              />
            </div>
          </div>
        </div>

        <FastCompleteModal
          onStartEating={handleStartNextCycle}
          onExtend={handleExtendFasting}
          onNotNow={() => {
            clearPendingAction();
            clearSession();
            setShowFastingComplete(false);
            resetToIdle();
          }}
          onTimeout={async () => {
            console.log("[CYCLE] Post-fast timeout - auto-extending");
            
            // Auto-extend (write event)
            appendCycleEvent({
              type: "EXTENSION_APPLIED",
              cycleId,
              reason: "auto_extension_no_action"
            });
            
            clearPendingAction();
            clearSession();
            setShowFastingComplete(false);
            
            // Start extension
            const now = Date.now();
            const endAt = now + 60 * 60 * 1000;
            const session = createSession(SessionType.FASTING_3H, now, endAt);
            extendSession(60);
            
            setExtensionUsed(true);
            setExtensionStartedAt(now);
            setMode("extension");
            setStartedAt(now);
            setEndsAt(endAt);
            toast("Auto-extended — 1 hour added");
          }}
          extensionUsed={extensionUsed}
          pending={pending}
        />
      </>
    );
  }

  // If Extension Expired modal is active, show it as overlay
  if (showExtensionExpired) {
    const pending = getPendingAction();
    return (
      <>
        <div 
          style={{ 
            height: "100vh",
            display: "flex",
            flexDirection: "column",
            background: "linear-gradient(180deg, #F4F7FB 0%, #EEF3F8 100%)",
            overflow: "hidden",
            position: "fixed",
            width: "100%",
            top: 0,
            left: 0
          }}
        >
          <div style={{ paddingTop: "24px", paddingBottom: "4px", textAlign: "center", flexShrink: 0 }}>
            <h1 
              className="font-outfit"
              style={{ 
                fontSize: "24px",
                fontWeight: 700,
                letterSpacing: "-0.01em",
                color: "#1A1A1A"
              }}
            >
              CYCLE
            </h1>
          </div>

          <div 
            style={{ 
              flex: 1,
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              padding: "0 24px",
              position: "relative",
              minHeight: 0
            }}
          >
            <div style={{ position: "relative", opacity: 0.6 }}>
              <HeroTimer
                mode="idle"
                timeDisplay="00:00"
                progress={1}
                label=""
                startTime={null}
                endTime={null}
                isActive={false}
                isDarkMode={false}
                fastingPhase={null}
              />
            </div>
          </div>
        </div>

        <FastCompleteModal
          onStartEating={handleContinueFromExtension}
          onExtend={() => {}}
          onNotNow={() => {
            clearPendingAction();
            clearSession();
            setShowExtensionExpired(false);
            resetToIdle();
          }}
          onTimeout={async () => {
            console.log("[CYCLE] Post-extension timeout - marking as CHEAT");
            
            // Write CYCLE_OUTCOME: cheat
            appendCycleEvent({
              type: "CYCLE_OUTCOME",
              cycleId,
              outcome: "cheat",
              reason: "missed_post_extension_action"
            });
            
            // Mark cycle as unbalanced (legacy)
            await recordToHistory({
              phase: "extension",
              startedAt: extensionStartedAt,
              endedAt: fastEndedAt,
              actualDuration: fastEndedAt - extensionStartedAt,
              cycle_id: cycleId,
              fast_started_at: new Date(fastStartedAt).toISOString(),
              fast_ended_at: new Date(fastEndedAt).toISOString(),
              fast_ended_reason: "completed_extension",
              extension_used: true,
              extension_started_at: new Date(extensionStartedAt).toISOString(),
              extension_ended_at: new Date(fastEndedAt).toISOString(),
              post_fast_delay_seconds: 600,
              cycle_broken: true
            });

            clearPendingAction();
            clearSession();
            setShowExtensionExpired(false);
            setTimingBrokenReason("postextension_timeout");
            setShowTimingBroken(true);
          }}
          extensionUsed={true}
          pending={pending}
        />
      </>
    );
  }



  const handleNamePromptSave = async () => {
    setShowNamePrompt(false);
    clearNamePromptDismissal();
    toast("Welcome! Your profile is complete.");
    
    // Refresh user data (important for energyGuideCompleted check)
    try {
      const user = await base44.auth.me();
      setCurrentUser(user);
    } catch (error) {
      console.error("Failed to refresh user:", error);
    }
  };

  const handleNamePromptDismiss = () => {
    setShowNamePrompt(false);
    recordNamePromptDismissal();
  };

  return (
    <>
    <div 
      style={{ 
        height: "100vh",
        display: "flex",
        flexDirection: "column",
        background: "linear-gradient(180deg, #F4F7FB 0%, #EEF3F8 100%)",
        overflow: "hidden",
        position: "fixed",
        width: "100%",
        top: 0,
        left: 0
      }}
    >
      {/* Header */}
      <div style={{ paddingTop: "24px", paddingBottom: "4px", textAlign: "center", flexShrink: 0 }}>
        <h1 
          className="font-outfit"
          style={{ 
            fontSize: "24px",
            fontWeight: 700,
            letterSpacing: "-0.01em",
            color: "#1A1A1A"
          }}
        >
          CYCLE
        </h1>

        {/* Daily Message */}
        {showDailyMessage && dailyMessage && (
          <div 
            style={{
              marginTop: "12px",
              paddingLeft: "18px",
              paddingRight: "18px",
              paddingTop: "10px",
              paddingBottom: "10px",
              borderRadius: "16px",
              backgroundColor: "#E3EBF5",
              display: "inline-block",
              maxWidth: "90%",
              animation: "messageFadeIn 600ms ease-out"
            }}
          >
            <p 
              className="font-inter"
              style={{ 
                fontSize: "13px",
                fontWeight: 500,
                color: "#1A1D21",
                lineHeight: "1.4"
              }}
            >
              {dailyMessage}
            </p>
          </div>
        )}
        

      </div>

      {/* Main Timer Section */}
      <div 
        style={{ 
          flex: 1,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          padding: "0 24px",
          position: "relative",
          minHeight: 0
        }}
      >
        {/* Timer Circle */}
        <div style={{ position: "relative" }}>
          <HeroTimer
            mode={mode}
            timeDisplay={formatTimeDisplay()}
            progress={getProgress()}
            label={getModeLabel()}
            startTime={startedAt}
            endTime={endsAt}
            isActive={mode !== "idle"}
            isDarkMode={false}
            fastingPhase={getFastingPhase()}
          />
          

        </div>
        
        {/* Timing Pill */}
        {timePillText && (
          <div 
            style={{
              marginTop: "10px",
              paddingLeft: "18px",
              paddingRight: "18px",
              paddingTop: "7px",
              paddingBottom: "7px",
              borderRadius: "999px",
              backgroundColor: "rgba(255, 255, 255, 0.5)",
              backdropFilter: "blur(10px)",
              boxShadow: "0 2px 8px rgba(0,0,0,0.06)",
              maxWidth: "90%"
            }}
          >
            <p 
              className="font-inter"
              style={{ 
                fontSize: "11px",
                fontWeight: 500,
                color: "#1A1D21",
                lineHeight: "1.3",
                textAlign: "center"
              }}
            >
              {timePillText}
            </p>
          </div>
        )}
      </div>

      {/* Main Action Button - Above Bottom Nav */}
      <div style={{ padding: "0 24px", marginBottom: `calc(116px + env(safe-area-inset-bottom))`, flexShrink: 0 }}>
        {/* Normal Action Buttons */}
        {(
          <>
            <button
              onClick={primaryAction.handler}
              className="w-full font-outfit transition-all duration-120 ease-out active:scale-105"
              style={{
                height: "54px",
                borderRadius: "22px",
                backgroundColor: "#2E4A70",
                color: "#FFFFFF",
                fontSize: "15px",
                fontWeight: 600,
                border: "none",
                cursor: "pointer",
                boxShadow: "0 8px 18px rgba(46,74,112,0.25)",
                marginBottom: primaryAction.secondary ? "12px" : "0"
              }}
            >
              {primaryAction.label}
            </button>

            {/* Secondary Action (Extend) - Subtle text button */}
            {primaryAction.secondary && (
              <button
                onClick={primaryAction.secondary.handler}
                className="w-full font-inter transition-all duration-120 ease-out"
                style={{
                  padding: "14px",
                  fontSize: "14px",
                  fontWeight: 500,
                  color: "#2E4A70",
                  backgroundColor: "transparent",
                  border: "none",
                  cursor: "pointer",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: "6px"
                }}
              >
                <span style={{ fontSize: "16px", fontWeight: 600 }}>+</span>
                {primaryAction.secondary.label}
              </button>
            )}
          </>
        )}
      </div>





      {/* Toast - Subtle micro-feedback */}
      {showToast && (
        <div
          className="fixed bottom-32 left-6 right-6 z-50"
          style={{
            backgroundColor: "rgba(26, 29, 33, 0.92)",
            borderRadius: "16px",
            padding: "12px 18px",
            backdropFilter: "blur(10px)",
            boxShadow: "0 4px 16px rgba(0,0,0,0.15)",
            animation: "toastSlideIn 200ms ease-out"
          }}
        >
          <p className="font-inter text-center" style={{ fontSize: "13px", fontWeight: 500, color: "#FFFFFF", letterSpacing: "0.01em" }}>
            {toastMessage}
          </p>
        </div>
      )}

      {/* Name Prompt Sheet */}
      {showNamePrompt && (
        <NamePromptSheet
          onSave={handleNamePromptSave}
          onDismiss={handleNamePromptDismiss}
        />
      )}

      {/* Session Block Modal */}
      {showSessionBlock && (
        <SessionBlockModal
          sessionType={blockedSessionType}
          onClose={() => setShowSessionBlock(false)}
        />
      )}

      {/* Energy System Guide */}
      {showEnergyGuide && (
        <EnergySystemGuide
          onDismiss={() => setShowEnergyGuide(false)}
          onComplete={() => {
            setShowEnergyGuide(false);
            // Start eating cycle immediately after completing guide
            if (canStartNewSession()) {
              const now = Date.now();
              const endAt = now + 30 * 60 * 1000;
              const session = createSession(SessionType.EATING_30, now, endAt);
              
              setMode("eating");
              setStartedAt(now);
              setEndsAt(endAt);
              setCycleId(session.cycleId);
              setExtensionUsed(false);
              setMealCheckCompleted(false);

              // Mark first cycle as started
              if (currentUser && !currentUser.firstCycleStarted) {
                base44.auth.updateMe({ firstCycleStarted: true })
                  .then(() => setCurrentUser({ ...currentUser, firstCycleStarted: true }))
                  .catch(err => console.error("Failed to mark first cycle:", err));
              }
            }
          }}
          isManualView={false}
          hasActiveTimer={false}
        />
      )}

      <style>{`
        .active\\:scale-105:active {
          transform: scale(1.05);
        }
        .active\\:scale-96:active {
          transform: scale(0.96);
        }
        .active\\:scale-98:active {
          transform: scale(0.98);
        }

        @keyframes overlayFadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }

        @keyframes modalSlideIn {
          from { 
            opacity: 0; 
            transform: translateY(12px);
          }
          to { 
            opacity: 1; 
            transform: translateY(0);
          }
        }

        @keyframes toastSlideIn {
          from { 
            opacity: 0; 
            transform: translateY(8px);
          }
          to { 
            opacity: 1; 
            transform: translateY(0);
          }
        }

        @keyframes messageFadeIn {
          0% { 
            opacity: 0; 
            transform: translateY(-6px);
          }
          100% { 
            opacity: 1; 
            transform: translateY(0);
          }
        }

        @keyframes fadeSlideUp {
          from {
            opacity: 0;
            transform: translateY(12px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
      `}</style>
    </div>




    </>
  );
}