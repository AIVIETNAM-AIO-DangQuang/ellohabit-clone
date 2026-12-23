"use client";

import { useEffect, useState } from "react";

export function formatDurationHuman(totalSec: number): string {
  const safe = Math.max(0, Math.floor(totalSec));
  const days = Math.floor(safe / 86400);
  const hours = Math.floor((safe % 86400) / 3600);
  const minutes = Math.floor((safe % 3600) / 60);
  const seconds = safe % 60;
  if (days > 0) {
    return `${days} ngày ${String(hours).padStart(2, "0")}:${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
  }
  return `${String(hours).padStart(2, "0")}:${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
}

interface QuitElapsedClockProps {
  quitStartAtIso: string;
  className?: string;
}

/** Isolated 1-second live counter so parent cards never re-render every second. */
export function QuitElapsedClock({ quitStartAtIso, className }: QuitElapsedClockProps) {
  const startMs = new Date(quitStartAtIso).getTime();
  const [elapsedSec, setElapsedSec] = useState(() =>
    Math.max(0, Math.floor((Date.now() - startMs) / 1000)),
  );

  useEffect(() => {
    const sync = () => setElapsedSec(Math.max(0, Math.floor((Date.now() - startMs) / 1000)));
    sync();
    const id = window.setInterval(sync, 1000);
    return () => window.clearInterval(id);
  }, [startMs]);

  return (
    <span className={className} data-testid="quit-elapsed-clock">
      {formatDurationHuman(elapsedSec)}
    </span>
  );
}
