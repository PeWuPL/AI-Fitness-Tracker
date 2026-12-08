'use client';

import { useEffect, useState } from 'react';

/** Kosmetyczny stoper (bez GPS — zgodnie z SRS/DESIGN.md). */
export function useStopwatch() {
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [running, setRunning] = useState(false);

  useEffect(() => {
    if (!running) return;
    const id = window.setInterval(() => {
      setElapsedSeconds((prev) => prev + 1);
    }, 1000);
    return () => window.clearInterval(id);
  }, [running]);

  function toggle() {
    setRunning((prev) => !prev);
  }

  function reset() {
    setRunning(false);
    setElapsedSeconds(0);
  }

  function stop() {
    setRunning(false);
  }

  return { elapsedSeconds, running, toggle, reset, stop };
}
