import { useEffect, useRef, useState } from "react";

export type FinishedState = "completed" | "gaveup" | null;

// Extracted from all four quiz runners — this interval effect and the
// "timeup" derivation were byte-identical (or near enough) in each one.
// docs/50 full-sweep audit §7.
//
// Ticks `secondsLeft` down once a second while a timed run is actually in
// progress; untimed runs never start the interval (`timed` false). Takes
// `finishedState` (just the two user-triggered end states, "completed"/
// "gaveup"/null) rather than the fully-derived `finished` value, since the
// latter is itself computed FROM this hook's `secondsLeft` output — an
// explicit `finishedState` sidesteps that circularity while still stopping
// the interval the render `secondsLeft` reaches 0 (checked directly below,
// not via a `finished` param).
export function useQuizCountdown({
  timed,
  started,
  paused,
  finishedState,
  durationSeconds,
}: {
  timed: boolean;
  started: boolean;
  paused: boolean;
  finishedState: FinishedState;
  durationSeconds: number | undefined;
}) {
  const [secondsLeft, setSecondsLeft] = useState(durationSeconds ?? 0);
  // Throttled aria-live announcement (docs/64) — only at these thresholds,
  // never per-tick (that'd be far too noisy for a screen-reader user), same
  // convention as CharacterQuizRunner's existing "Missed: N" aria-live
  // counter. `lastAnnouncedRef` stops the same threshold firing more than
  // once (e.g. re-renders while secondsLeft is unchanged, or pause/resume
  // crossing it again isn't possible since ticking is paused too).
  const [announcement, setAnnouncement] = useState("");
  const lastAnnouncedRef = useRef<number | null>(null);

  useEffect(() => {
    if (!timed || !started) return;
    if (![60, 30, 10].includes(secondsLeft) || lastAnnouncedRef.current === secondsLeft) return;
    lastAnnouncedRef.current = secondsLeft;
    setAnnouncement(`${secondsLeft} seconds left`);
  }, [timed, started, secondsLeft]);

  useEffect(() => {
    if (!timed || !started || finishedState !== null || secondsLeft === 0 || paused) return;
    const timer = setInterval(() => {
      setSecondsLeft((s) => {
        // Clear from inside our own tick once exhausted, rather than
        // depending on secondsLeft above (docs/56 finding 56-11) — that
        // dependency made this effect tear down and recreate a fresh
        // setInterval every single tick for the whole run instead of one
        // stable interval.
        if (s <= 1) {
          clearInterval(timer);
          return 0;
        }
        return s - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
    // secondsLeft deliberately excluded — only read once per run to decide
    // whether to start an already-exhausted timer; see the tick logic above
    // for how it stops itself instead of relying on this effect re-running.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [timed, started, paused, finishedState]);

  // Same "timeup" derivation every runner needs alongside secondsLeft —
  // React's own guidance is to compute derivable state at render time
  // rather than mirror it into state via an effect.
  const finished: FinishedState | "timeup" =
    finishedState ?? (timed && started && secondsLeft === 0 ? "timeup" : null);

  return { secondsLeft, finished, announcement };
}
