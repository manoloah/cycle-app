import { useState, useEffect, useRef } from "react";

/**
 * Accurate countdown hook using target timestamp
 * Avoids drift by computing from Date.now() each tick
 * @param {number|null} deadlineMs - Target timestamp in milliseconds (Date.now() + duration)
 * @param {Function} onTimeout - Callback when countdown reaches 0
 * @returns {number|null} - Remaining milliseconds, or null if no deadline
 */
export function useCountdown(deadlineMs, onTimeout) {
  const [remaining, setRemaining] = useState(null);
  const intervalRef = useRef(null);
  const onTimeoutRef = useRef(onTimeout);

  // Keep onTimeout ref up to date
  useEffect(() => {
    onTimeoutRef.current = onTimeout;
  }, [onTimeout]);

  useEffect(() => {
    if (!deadlineMs) {
      setRemaining(null);
      return;
    }

    const tick = () => {
      const now = Date.now();
      const timeLeft = Math.max(0, deadlineMs - now);
      setRemaining(timeLeft);

      if (timeLeft === 0) {
        if (intervalRef.current) {
          clearInterval(intervalRef.current);
          intervalRef.current = null;
        }
        if (onTimeoutRef.current) {
          onTimeoutRef.current();
        }
      }
    };

    // Immediate tick
    tick();

    // Start interval - update every 250ms for smooth countdown
    intervalRef.current = setInterval(tick, 250);

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
    };
  }, [deadlineMs]);

  return remaining;
}

/**
 * Format countdown for display
 * @param {number|null} milliseconds
 * @returns {string} e.g. "9:45" or "0:05"
 */
export function formatCountdown(milliseconds) {
  if (milliseconds === null) return "--:--";
  
  const totalSeconds = Math.floor(milliseconds / 1000);
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  
  return `${minutes}:${seconds.toString().padStart(2, '0')}`;
}