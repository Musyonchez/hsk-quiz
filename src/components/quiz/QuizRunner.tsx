"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, EyeOff, Pause, Play, Shuffle } from "lucide-react";
import { matchesPinyin } from "@/quiz/pinyin-match";
import { formatDuration } from "@/quiz/format-time";
import { withHardSuffix } from "@/quiz/quiz-key";
import { shuffle } from "@/quiz/shuffle";
import { useQuizRunLifecycle } from "@/quiz/use-quiz-run-lifecycle";
import { useQuizAttemptSubmission, useStatsVisibility } from "@/quiz/use-quiz-attempt-submission";
import { useQuizCountdown } from "@/quiz/use-quiz-countdown";
import { useProgressiveReveal } from "@/lib/use-progressive-reveal";
import type { QuizNavTarget } from "@/quiz/quiz-navigation";
import type { QuizWord } from "@/quiz/types";
import { pillClasses } from "@/components/pill-classes";
import { ToolbarButton } from "@/components/ToolbarButton";
import { QuizResultsScreen } from "@/components/quiz/QuizResultsScreen";
import { GiveUpControl } from "@/components/quiz/GiveUpControl";
import { SpeakerButton } from "@/components/SpeakerButton";
import { SaveWordButton } from "@/components/SaveWordButton";
import { RevealMoreButton } from "@/components/RevealMoreButton";

export type { QuizWord };

export function QuizRunner({
  words,
  backHref,
  quizKey,
  trackAttempt = true,
  allowDrillMissed = false,
  nextQuiz = null,
  anotherQuiz,
  durationSeconds,
}: {
  words: QuizWord[];
  backHref: string;
  quizKey?: string;
  trackAttempt?: boolean;
  allowDrillMissed?: boolean;
  nextQuiz?: QuizNavTarget | null;
  anotherQuiz?: QuizNavTarget;
  durationSeconds?: number;
}) {
  const {
    runId,
    activeWords,
    activeTrackAttempt,
    activeDurationSeconds,
    onReplay,
    onDrillMissed,
  } = useQuizRunLifecycle(words, trackAttempt, durationSeconds);

  return (
    <QuizRunnerInner
      key={runId}
      words={activeWords}
      backHref={backHref}
      quizKey={quizKey}
      trackAttempt={activeTrackAttempt}
      allowDrillMissed={allowDrillMissed}
      nextQuiz={nextQuiz}
      anotherQuiz={anotherQuiz}
      durationSeconds={activeDurationSeconds}
      onReplay={onReplay}
      onDrillMissed={onDrillMissed}
    />
  );
}

function QuizRunnerInner({
  words,
  backHref,
  quizKey,
  trackAttempt,
  allowDrillMissed,
  nextQuiz,
  anotherQuiz,
  durationSeconds,
  onReplay,
  onDrillMissed,
}: {
  words: QuizWord[];
  backHref: string;
  quizKey?: string;
  trackAttempt: boolean;
  allowDrillMissed: boolean;
  nextQuiz: QuizNavTarget | null;
  anotherQuiz?: QuizNavTarget;
  durationSeconds?: number;
  onReplay: () => void;
  onDrillMissed: (missed: QuizWord[]) => void;
}) {
  const timed = durationSeconds !== undefined;
  const [order, setOrder] = useState(words);
  // docs/48-quiz-pre-start-progressive-reveal-plan.md — only used pre-start,
  // see the tbody comment below.
  const { visible: visibleWords, hasMore: hasMoreWords, revealMore: revealMoreWords } =
    useProgressiveReveal(order);
  const [started, setStarted] = useState(false);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [input, setInput] = useState("");
  const [correctIds, setCorrectIds] = useState<Set<number>>(new Set());
  // docs/hold/28-progressive-difficulty-plan.md: optional harder tier, blanking
  // the English column too (normally always visible) so the player recalls
  // from Chinese alone instead of Chinese+English. Only settable pre-start
  // (see the ToolbarButton below, rendered only in the !started branch), so
  // once a run begins this can't change mid-run — safe to read directly at
  // submit time without a separate "locked in" ref.
  const [hideSecondColumn, setHideSecondColumn] = useState(false);
  const [paused, setPaused] = useState(false);
  // Only the two user-triggered end states are stored here — "timeup" is
  // derived from secondsLeft inside useQuizCountdown.
  const [finishedState, setFinishedState] = useState<"completed" | "gaveup" | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const stickyRef = useRef<HTMLDivElement>(null);

  const currentWord = order[currentIndex];
  const score = correctIds.size;
  const total = order.length;
  const effectiveQuizKey = quizKey ? withHardSuffix(quizKey, hideSecondColumn) : quizKey;

  const { secondsLeft, finished, announcement } = useQuizCountdown({
    timed,
    started,
    paused,
    finishedState,
    durationSeconds,
  });
  const { bestPercent, avgGlobalPercent, avgFriendPercent, saveFailed } =
    useQuizAttemptSubmission({
      finished,
      trackAttempt,
      quizKey: effectiveQuizKey,
      score,
      total,
      secondsLeft,
      durationSeconds,
    });
  const { showStats, toggleStats } = useStatsVisibility({ finished, score, total });

  useEffect(() => {
    if (started && !finished && !paused) inputRef.current?.focus();
  }, [currentIndex, started, finished, paused]);

  // Centers a row in the space actually visible below the sticky
  // score/timer/input bar — not the full viewport (scrollIntoView's
  // block:"center" would tuck the row half-behind that sticky bar instead).
  // `stickyRef` is a stable ref object, so this callback's identity never
  // changes — safe to list in the effect below without re-running on every
  // render. docs/64: also checks prefers-reduced-motion before animating,
  // and is called directly from a row's onFocus (not just the effect below)
  // so Tab-focusing a row re-centers it too, since the browser's own default
  // focus-scroll knows nothing about the sticky bar's height.
  const centerRow = useCallback((row: HTMLElement) => {
    const sticky = stickyRef.current;
    if (!sticky) return;
    const stickyBottom = sticky.getBoundingClientRect().bottom;
    const remainingSpace = window.innerHeight - stickyBottom;
    const rowRect = row.getBoundingClientRect();
    const rowCenter = rowRect.top + rowRect.height / 2;
    const targetCenter = stickyBottom + remainingSpace / 2;
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.scrollBy({ top: rowCenter - targetCenter, behavior: reduceMotion ? "auto" : "smooth" });
  }, []);

  // Covers every way currentIndex changes: auto-advance on a correct
  // answer, Prev/Next, and clicking a row directly (all funnel through
  // goTo).
  useEffect(() => {
    if (!started || finished) return;
    const container = containerRef.current;
    if (!container) return;
    const row = container.querySelector<HTMLElement>(`[data-row-index="${currentIndex}"]`);
    if (!row) return;
    centerRow(row);
  }, [currentIndex, started, finished, centerRow]);

  function goTo(index: number) {
    const next = ((index % total) + total) % total;
    setCurrentIndex(next);
    setInput("");
  }

  // Walks from `from` in `step` direction (1 = forward, -1 = backward),
  // wrapping around, skipping any already-correct word — there's no reason
  // to land Next/Prev on one you've already answered. Falls back to `from`
  // itself if every other word is already done (finishing the quiz makes
  // that moot in practice). Shared by the auto-advance-on-correct-answer
  // path and the Prev/Next toolbar buttons so both skip the same way.
  function nextIncompleteIndex(from: number, step: 1 | -1, ids: Set<number>): number {
    for (let i = 1; i <= total; i++) {
      const index = (((from + step * i) % total) + total) % total;
      if (!ids.has(order[index].id)) return index;
    }
    return from;
  }

  function handleInputChange(value: string) {
    setInput(value);
    if (!currentWord || !matchesPinyin(value, currentWord.pinyin)) return;

    const updatedCorrectIds = new Set(correctIds).add(currentWord.id);
    setCorrectIds(updatedCorrectIds);
    setInput("");

    if (updatedCorrectIds.size === total) {
      setFinishedState("completed");
      return;
    }

    goTo(nextIncompleteIndex(currentIndex, 1, updatedCorrectIds));
  }

  if (finished) {
    const percent = total > 0 ? Math.round((score / total) * 100) : 0;
    const heading =
      finished === "timeup"
        ? "Time's up!"
        : finished === "gaveup"
          ? "Quiz ended"
          : "Quiz complete!";
    // The stats breakdown is derived from correctIds, the same state already
    // submitted via POST /api/attempts — no extra API call needed, per
    // docs/09-pages.md §6.
    const missedWords = order.filter((word) => !correctIds.has(word.id));

    return (
      <QuizResultsScreen
        heading={heading}
        percent={percent}
        score={score}
        total={total}
        bestPercent={bestPercent}
        avgGlobalPercent={avgGlobalPercent}
        avgFriendPercent={avgFriendPercent}
        saveFailed={saveFailed}
        trackAttempt={trackAttempt}
        quizKey={effectiveQuizKey}
        backHref={backHref}
        allowDrillMissed={allowDrillMissed}
        missedWords={missedWords}
        onReplay={onReplay}
        onDrillMissed={onDrillMissed}
        showStats={showStats}
        onToggleStats={toggleStats}
        nextQuiz={nextQuiz}
        anotherQuiz={anotherQuiz}
      />
    );
  }

  return (
    <div className="flex flex-col gap-6" ref={containerRef}>
      <div className="sticky top-[var(--header-height)] z-5 flex flex-col gap-4 bg-background pb-4" ref={stickyRef}>
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-border bg-surface px-5 py-4">
          <span className="text-sm font-semibold tabular-nums">
            SCORE {score}/{total}
          </span>
          {timed && (
            <span className="text-sm font-semibold tabular-nums">
              {formatDuration(secondsLeft)}
            </span>
          )}
          {/* Visually-hidden throttled announcement (docs/64) — the visible
              span above never gets aria-live (a per-tick announcement would
              be far too noisy), but a screen-reader user still needs to
              know time is running out. */}
          {timed && (
            <span aria-live="polite" aria-atomic="true" className="sr-only">
              {announcement}
            </span>
          )}
          <div className="flex flex-wrap items-center gap-2">
            <ToolbarButton
              onClick={() => goTo(nextIncompleteIndex(currentIndex, -1, correctIds))}
              disabled={!started}
              label="Prev"
            >
              <ChevronLeft size={16} />
              Prev
            </ToolbarButton>
            {timed && (
              <ToolbarButton
                onClick={() => setPaused((p) => !p)}
                disabled={!started}
                label="Pause"
              >
                {paused ? <Play size={16} /> : <Pause size={16} />}
                {paused ? "Resume" : "Pause"}
              </ToolbarButton>
            )}
            <ToolbarButton
              onClick={() => goTo(nextIncompleteIndex(currentIndex, 1, correctIds))}
              disabled={!started}
              label="Next"
            >
              Next
              <ChevronRight size={16} />
            </ToolbarButton>
            <GiveUpControl onConfirm={() => setFinishedState("gaveup")} disabled={!started} />
          </div>
        </div>

        {!started ? (
          <div className="flex flex-col items-center gap-4 rounded-xl border border-border bg-surface p-10 text-center shadow-lg shadow-background/50">
            <p className="text-muted-foreground">
              {total} words
              {timed && <> · {formatDuration(durationSeconds ?? 0)} on the clock</>}
            </p>
            <div className="flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => setStarted(true)}
                className={pillClasses("primary")}
              >
                Start quiz
              </button>
              <ToolbarButton
                onClick={() => setOrder((prev) => shuffle(prev))}
                disabled={false}
                label="Shuffle word order"
              >
                <Shuffle size={16} />
                Shuffle
              </ToolbarButton>
              {/* docs/hold/28-progressive-difficulty-plan.md: opt-in harder tier,
                  set once before Start quiz like Shuffle above — see the
                  hideSecondColumn state comment for why it's safe to read
                  directly (no separate "locked in" value) once a run starts. */}
              <ToolbarButton
                onClick={() => setHideSecondColumn((v) => !v)}
                disabled={false}
                label="Toggle hard mode"
                variant={hideSecondColumn ? "active" : "default"}
              >
                <EyeOff size={16} />
                {hideSecondColumn ? "Hard mode: on" : "Hard mode"}
              </ToolbarButton>
            </div>
            {hideSecondColumn && (
              <p className="text-xs text-muted-foreground">
                English stays hidden too — only the Chinese character shows until you answer.
              </p>
            )}
          </div>
        ) : paused ? (
          <div className="rounded-xl border border-border bg-surface p-10 text-center text-muted-foreground shadow-lg shadow-background/50">
            Paused
          </div>
        ) : (
          currentWord && (
            <div className="rounded-xl border border-border bg-surface p-8 shadow-lg shadow-background/50">
              <p className="text-4xl font-bold">{currentWord.chinese}:</p>
              <input
                ref={inputRef}
                type="text"
                value={input}
                onChange={(e) => handleInputChange(e.target.value)}
                autoFocus
                placeholder="type the pinyin"
                aria-label={`Type the pinyin for ${currentWord.chinese}`}
                className="mt-4 w-full rounded border border-border bg-transparent px-3 py-2 outline-none focus:border-focus-ring"
              />
            </div>
          )
        )}
      </div>

      {/* See VocabTable.tsx's VocabTableGroup for why the scroll wrapper/
          border split (docs/hold/24-responsive-design-plan.md). */}
      <div className="overflow-x-auto rounded-lg border border-border">
        <table className="w-full min-w-lg text-sm">
          <thead className="bg-surface-raised text-left text-xs uppercase tracking-wide text-muted-foreground">
            <tr>
              <th className="px-3 py-2">Chinese</th>
              <th className="px-3 py-2">Pinyin</th>
              <th className="px-3 py-2">English</th>
            </tr>
          </thead>
          <tbody>
            {/* docs/48: only the pre-start list gets progressively revealed
                — once started, every row needs to stay clickable/visible for
                Prev/Next-via-row-click and the current-row highlight to keep
                working, so the full list renders unconditionally there. */}
            {(started ? order : visibleWords).map((word, index) => {
              const isCorrect = correctIds.has(word.id);
              const isCurrent = index === currentIndex;
              return (
                <tr
                  key={word.id}
                  data-row-index={index}
                  onClick={() => started && goTo(index)}
                  // Same click target, reachable by keyboard too — a <tr>
                  // isn't natively focusable/actionable, so tabIndex +
                  // onKeyDown are what actually make Tab+Enter/Space jump to
                  // a word row, not just mouse/touch. role="button" +
                  // aria-label (docs/64) give it an accessible name too —
                  // without them a screen-reader user tabbing through hears
                  // a plain table row with no indication it's actionable.
                  tabIndex={started ? 0 : undefined}
                  role={started ? "button" : undefined}
                  aria-label={started ? `Go to ${word.chinese}` : undefined}
                  // The browser's own default focus-scroll (Tab-browsing)
                  // knows nothing about the sticky bar's height, so a
                  // Tab-focused row can land right under it — re-run the
                  // same centering logic the currentIndex effect above uses
                  // (docs/64).
                  onFocus={(e) => {
                    if (started) centerRow(e.currentTarget);
                  }}
                  onKeyDown={(e) => {
                    if (started && (e.key === "Enter" || e.key === " ")) {
                      e.preventDefault();
                      goTo(index);
                    }
                  }}
                  className={
                    (started
                      ? "cursor-pointer touch-manipulation [content-visibility:auto] [contain-intrinsic-size:auto_2.5rem] "
                      : "") +
                    (isCurrent
                      ? "border-l-4 border-l-current-row bg-current-row-surface"
                      : isCorrect
                        ? "border-l-4 border-l-success bg-success-surface hover:bg-surface-raised"
                        : "border-l-4 border-l-transparent border-t border-border hover:bg-surface-raised")
                  }
                >
                  <td className="px-3 py-2 font-medium">
                    <span className="inline-flex items-center gap-1.5">
                      {word.chinese}
                      {/* Available in-quiz too, not just pre-start (docs/57
                          §1's revised placement rule) — this row's Chinese
                          text is already unmasked either way, and neither
                          the icon's saved-state nor its toast (chinese only,
                          see SavedWordsProvider) surfaces the pinyin/meaning
                          Hard mode is hiding below, so there's nothing here
                          for the icon to leak. */}
                      <SaveWordButton chinese={word.chinese} pinyin={word.pinyin} meaning={word.meaning} />
                      {/* Speaker stays pre-start only (docs/58 finding
                          58-1's fix) — playing this word's pronunciation
                          mid-quiz would say its pinyin out loud, handing the
                          player the exact answer this mode asks them to
                          type. The plus icon carries no such risk (see
                          comment above), so it keeps working in-quiz. */}
                      {!started && <SpeakerButton text={word.chinese} kind="word" />}
                    </span>
                  </td>
                  <td className="px-3 py-2 text-muted-foreground">
                    {isCorrect ? word.pinyin : "—"}
                  </td>
                  <td className="px-3 py-2">
                    {!hideSecondColumn || isCorrect ? (word.meaning ?? "—") : "—"}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
        {!started && <RevealMoreButton hasMore={hasMoreWords} onClick={revealMoreWords} />}
      </div>
    </div>
  );
}
