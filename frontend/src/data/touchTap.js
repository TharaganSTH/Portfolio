// Short, single-finger taps only. A scroll, drag, pinch or long hold is never
// treated as a decorative background interaction.
export const TAP_MAX_DISTANCE = 12;
export const TAP_MAX_DURATION = 420;

export function createTouchTapTracker() {
  let pending = null;

  function cancel() {
    pending = null;
  }

  function moved(event) {
    return Math.hypot(event.clientX - pending.x, event.clientY - pending.y) > TAP_MAX_DISTANCE;
  }

  return {
    start(event) {
      if (event.pointerType !== "touch") return;
      if (!event.isPrimary || pending) {
        cancel();
        return;
      }
      pending = {
        id: event.pointerId,
        x: event.clientX,
        y: event.clientY,
        time: event.timeStamp,
      };
    },
    move(event) {
      if (pending && event.pointerId === pending.id && moved(event)) cancel();
    },
    end(event) {
      if (!pending || event.pointerId !== pending.id) return null;
      const elapsed = event.timeStamp - pending.time;
      const valid = event.pointerType === "touch"
        && elapsed >= 0 && elapsed <= TAP_MAX_DURATION && !moved(event);
      cancel();
      return valid ? { x: event.clientX, y: event.clientY } : null;
    },
    cancel,
  };
}

// Use passive pointer listeners so the browser keeps ownership of scrolling,
// native taps, page links, portrait holds and accessibility gestures.
export function listenForTouchTaps({ within, shouldAnimate, onTap }) {
  const tracker = createTouchTapTracker();
  const passive = { passive: true };

  function enabled(event) {
    return shouldAnimate() && !within.inert && within.contains(event.target);
  }

  function start(event) {
    if (event.pointerType !== "touch") return;
    if (!enabled(event)) {
      tracker.cancel();
      return;
    }
    tracker.start(event);
  }

  function end(event) {
    const point = tracker.end(event);
    if (point && enabled(event)) onTap(point);
  }

  function cancel() { tracker.cancel(); }

  window.addEventListener("pointerdown", start, passive);
  window.addEventListener("pointermove", tracker.move, passive);
  window.addEventListener("pointerup", end, passive);
  window.addEventListener("pointercancel", cancel, passive);
  window.addEventListener("scroll", cancel, passive);
  window.addEventListener("blur", cancel);
  window.addEventListener("resize", cancel);
  document.addEventListener("visibilitychange", cancel);

  return () => {
    tracker.cancel();
    window.removeEventListener("pointerdown", start);
    window.removeEventListener("pointermove", tracker.move);
    window.removeEventListener("pointerup", end);
    window.removeEventListener("pointercancel", cancel);
    window.removeEventListener("scroll", cancel);
    window.removeEventListener("blur", cancel);
    window.removeEventListener("resize", cancel);
    document.removeEventListener("visibilitychange", cancel);
  };
}
