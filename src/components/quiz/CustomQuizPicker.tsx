"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Check, ChevronDown, ChevronUp } from "lucide-react";
import { pillClasses } from "@/components/pill-classes";

const STORAGE_KEY = "hsk-quiz:custom-quiz-selections";

type StoredSelection = { combined: boolean; chapters: number[] };

function toStored(
  selections: Record<string, Selection>
): Record<string, StoredSelection> {
  return Object.fromEntries(
    Object.entries(selections).map(([slug, s]) => [
      slug,
      { combined: s.combined, chapters: [...s.chapters] },
    ])
  );
}

function fromStored(raw: string | null): Record<string, Selection> {
  if (!raw) return {};
  try {
    const parsed: Record<string, StoredSelection> = JSON.parse(raw);
    return Object.fromEntries(
      Object.entries(parsed).map(([slug, s]) => [
        slug,
        { combined: s.combined, chapters: new Set(s.chapters) },
      ])
    );
  } catch {
    return {};
  }
}

type LevelWithChapters = {
  slug: string;
  name: string;
  chapters: { number: number; title: string }[];
};

type Selection = { combined: boolean; chapters: Set<number> };

function emptySelection(): Selection {
  return { combined: false, chapters: new Set() };
}

function summarize(selection: Selection | undefined): string | null {
  if (!selection) return null;
  if (selection.combined) return "Combined selected";
  if (selection.chapters.size > 0) {
    const numbers = [...selection.chapters].sort((a, b) => a - b).join(", ");
    return `Chapter${selection.chapters.size > 1 ? "s" : ""} ${numbers} selected`;
  }
  return null;
}

// Builds the quiz href from every level's selection, with the chosen mode
// (docs/hold/19-meaning-quiz-mode-plan.md, docs/hold/27-character-quiz-plan.md) baked
// into the URL so the quiz page skips its own mode-picker screen — one
// click from here straight into the quiz instead of two. A single level
// picked with just 1 chapter isn't enough on its own (that's the existing
// per-chapter quiz page) — but once a second level contributes anything,
// even one chapter each is a genuinely new combination. See docs/17.
function buildQuizHref(
  selections: Record<string, Selection>,
  mode: "type" | "meaning" | "character"
): string | null {
  const picked = Object.entries(selections).filter(
    ([, s]) => s.combined || s.chapters.size > 0
  );
  if (picked.length === 0) return null;

  if (picked.length === 1) {
    const [slug, selection] = picked[0];
    if (selection.combined) return `/hsk/${slug}/combined/quiz?mode=${mode}`;
    if (selection.chapters.size >= 2) {
      const chapters = [...selection.chapters].sort((a, b) => a - b).join(",");
      return `/hsk/${slug}/custom/quiz?chapters=${chapters}&mode=${mode}`;
    }
    return null;
  }

  const parts = picked.map(([slug, selection]) =>
    selection.combined
      ? `${slug}:combined`
      : `${slug}:${[...selection.chapters].sort((a, b) => a - b).join("-")}`
  );
  return `/custom-quiz/quiz?picks=${parts.join(",")}&mode=${mode}`;
}

export function CustomQuizPicker({ levels }: { levels: LevelWithChapters[] }) {
  const router = useRouter();
  const [openSlug, setOpenSlug] = useState<string | null>(null);
  const [selections, setSelections] = useState<Record<string, Selection>>({});
  // Guards the persist effect below until the load effect has actually run
  // (docs/56 finding 56-10) — without it, the persist effect's first pass
  // reads the pre-hydrate `{}` from the initial render (setSelections in the
  // load effect doesn't synchronously update this closure in the same
  // pass), briefly clobbering localStorage with an empty object before the
  // real value is written back on the next pass. Self-corrects within the
  // same tick either way, so this was never a real data-loss risk — the
  // guard just makes the persist effect's own "harmless, same data written
  // back" comment actually true instead of "empty, then corrected."
  const hydratedRef = useRef(false);

  // Loaded post-mount (not in the useState initializer) so the first render
  // matches the server's empty output — reading localStorage during the
  // initializer would mismatch what was actually server-rendered. A true
  // one-time hydrate-from-storage read, not a case the set-state-in-effect
  // rule is meant to catch (that rule steers away from effects that
  // needlessly mirror render-available data; this genuinely can't run until
  // the browser APIs exist).
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setSelections(fromStored(localStorage.getItem(STORAGE_KEY)));
    hydratedRef.current = true;
  }, []);

  useEffect(() => {
    if (!hydratedRef.current) return;
    localStorage.setItem(STORAGE_KEY, JSON.stringify(toStored(selections)));
  }, [selections]);

  function toggleCombined(slug: string) {
    setSelections((prev) => {
      const current = prev[slug] ?? emptySelection();
      const turningOn = !current.combined;
      const next: Record<string, Selection> = {
        ...prev,
        [slug]: { combined: turningOn, chapters: new Set() },
      };
      // A level's Combined quiz is cumulative through every earlier level
      // (see hsk1-combined-data.ts's own comment — "combined" has always
      // meant "everything up through this level," not just this level's own
      // new words), so picking it makes any selection in an earlier, lower-
      // tier level entirely redundant. `levels` is already ordered by
      // number/part (see getLevelsOverviewWithChapters), so its index is the
      // tier ranking — clear every level before this one, leave later
      // (higher-tier) levels' selections alone.
      if (turningOn) {
        const index = levels.findIndex((l) => l.slug === slug);
        for (let i = 0; i < index; i++) {
          delete next[levels[i].slug];
        }
      }
      return next;
    });
  }

  function toggleChapter(slug: string, number: number) {
    setSelections((prev) => {
      const current = prev[slug] ?? emptySelection();
      const chapters = new Set(current.chapters);
      if (chapters.has(number)) chapters.delete(number);
      else chapters.add(number);
      return { ...prev, [slug]: { combined: false, chapters } };
    });
  }

  const typeHref = buildQuizHref(selections, "type");
  const meaningHref = buildQuizHref(selections, "meaning");
  const characterHref = buildQuizHref(selections, "character");
  const anySingleChapterOnly =
    Object.values(selections).some((s) => !s.combined && s.chapters.size === 1) && !typeHref;
  const hasAnySelection = Object.values(selections).some(
    (s) => s.combined || s.chapters.size > 0
  );

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-2">
        {anySingleChapterOnly && (
          <p className="text-sm text-muted-foreground">
            Select at least 2 chapters within a level, or add chapters from another level too.
          </p>
        )}
        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            onClick={() => typeHref && router.push(typeHref)}
            disabled={!typeHref}
            className={pillClasses("primary", !typeHref)}
          >
            Type pinyin
          </button>
          <button
            type="button"
            onClick={() => meaningHref && router.push(meaningHref)}
            disabled={!meaningHref}
            className={pillClasses("secondary", !meaningHref)}
          >
            English
          </button>
          <button
            type="button"
            onClick={() => characterHref && router.push(characterHref)}
            disabled={!characterHref}
            className={pillClasses("secondary", !characterHref)}
          >
            Character
          </button>
          <button
            type="button"
            onClick={() => setSelections({})}
            disabled={!hasAnySelection}
            className={pillClasses("secondary", !hasAnySelection)}
          >
            Reset
          </button>
        </div>
      </div>

      {levels.map((level) => (
        <LevelAccordionItem
          key={level.slug}
          level={level}
          open={openSlug === level.slug}
          onToggle={() =>
            setOpenSlug((current) => (current === level.slug ? null : level.slug))
          }
          selection={selections[level.slug]}
          onToggleCombined={() => toggleCombined(level.slug)}
          onToggleChapter={(number) => toggleChapter(level.slug, number)}
        />
      ))}
    </div>
  );
}

function LevelAccordionItem({
  level,
  open,
  onToggle,
  selection,
  onToggleCombined,
  onToggleChapter,
}: {
  level: LevelWithChapters;
  open: boolean;
  onToggle: () => void;
  selection: Selection | undefined;
  onToggleCombined: () => void;
  onToggleChapter: (number: number) => void;
}) {
  const combined = selection?.combined ?? false;
  const chapters = selection?.chapters ?? new Set<number>();
  const summary = summarize(selection);

  return (
    <div className="rounded-xl border border-border bg-surface">
      <button
        type="button"
        onClick={onToggle}
        className="flex w-full items-center justify-between px-6 py-4 text-left"
      >
        <span className="flex items-center gap-3">
          <span className="text-lg font-semibold">{level.name}</span>
          {summary && !open && (
            <span className="rounded-full bg-success-surface px-2.5 py-0.5 text-xs font-medium text-success">
              {summary}
            </span>
          )}
        </span>
        {open ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
      </button>

      {open && (
        <div className="flex flex-col gap-4 border-t border-border px-6 py-5">
          <Checkbox checked={combined} onChange={onToggleCombined}>
            Combined (all {level.chapters.length} chapters)
          </Checkbox>

          <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
            {level.chapters.map((chapter) => (
              <Checkbox
                key={chapter.number}
                checked={chapters.has(chapter.number)}
                disabled={combined}
                onChange={() => onToggleChapter(chapter.number)}
              >
                Chapter {chapter.number} — {chapter.title}
              </Checkbox>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

// Custom-styled checkbox matching the app's ink/paper/seal system instead of
// the browser's native control. The real <input> stays in the DOM (visually
// hidden, not display:none) so focus/keyboard/screen-reader behavior is
// untouched — only the visible box is custom-drawn, driven directly by the
// `checked` prop rather than a CSS peer-checked selector, since the
// checkmark icon is nested inside that box rather than a direct sibling of
// the input (peer-* only matches siblings, not descendants of one).
function Checkbox({
  checked,
  disabled = false,
  onChange,
  children,
}: {
  checked: boolean;
  disabled?: boolean;
  onChange: () => void;
  children: React.ReactNode;
}) {
  return (
    <label
      className={`flex items-center gap-2 text-sm ${
        disabled ? "cursor-not-allowed opacity-40" : "cursor-pointer"
      }`}
    >
      <span className="relative inline-flex h-6 w-6 shrink-0 items-center justify-center">
        <input
          type="checkbox"
          checked={checked}
          disabled={disabled}
          onChange={onChange}
          className="peer absolute inset-0 h-full w-full cursor-pointer touch-manipulation opacity-0 disabled:cursor-not-allowed"
        />
        <span
          aria-hidden
          className={`flex h-6 w-6 items-center justify-center rounded border transition-colors ${
            checked ? "border-success bg-success" : "border-border-strong bg-transparent"
          } peer-focus-visible:ring-2 peer-focus-visible:ring-focus-ring peer-focus-visible:ring-offset-2 peer-focus-visible:ring-offset-surface`}
        >
          {checked && <Check size={12} strokeWidth={3} className="text-foreground" />}
        </span>
      </span>
      {children}
    </label>
  );
}
