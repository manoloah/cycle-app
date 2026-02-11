import { useEffect, useRef } from "react";
import { useLocation } from "react-router-dom";

const SCROLL_POSITIONS = {};

export function useScrollBehavior(behavior = "preserve") {
  const location = useLocation();
  const scrollRef = useRef(null);
  const pageName = location.pathname;

  useEffect(() => {
    const scrollContainer = scrollRef.current || window;
    
    if (behavior === "scrollToTop") {
      // Always scroll to top on enter
      if (scrollContainer === window) {
        window.scrollTo(0, 0);
      } else {
        scrollContainer.scrollTop = 0;
      }
    } else if (behavior === "preserve") {
      // Restore previous scroll position
      const savedPosition = SCROLL_POSITIONS[pageName];
      if (savedPosition !== undefined) {
        requestAnimationFrame(() => {
          if (scrollContainer === window) {
            window.scrollTo(0, savedPosition);
          } else {
            scrollContainer.scrollTop = savedPosition;
          }
        });
      }
    } else if (behavior === "preserveFirstTop") {
      // Preserve scroll, but first visit starts at top
      const savedPosition = SCROLL_POSITIONS[pageName];
      if (savedPosition !== undefined) {
        requestAnimationFrame(() => {
          if (scrollContainer === window) {
            window.scrollTo(0, savedPosition);
          } else {
            scrollContainer.scrollTop = savedPosition;
          }
        });
      } else {
        // First visit - scroll to top
        if (scrollContainer === window) {
          window.scrollTo(0, 0);
        } else {
          scrollContainer.scrollTop = 0;
        }
      }
    }

    // Save scroll position on unmount (for preserve modes)
    return () => {
      if (behavior === "preserve" || behavior === "preserveFirstTop") {
        const currentScroll = scrollContainer === window 
          ? window.scrollY 
          : scrollContainer.scrollTop;
        SCROLL_POSITIONS[pageName] = currentScroll;
      }
    };
  }, [pageName, behavior]);

  return scrollRef;
}