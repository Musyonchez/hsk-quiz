"use client";

// docs/57-saved-words-plan.md — client-side source of truth for "is this
// word saved" (so SaveWordButton, wired into 5 different call sites, doesn't
// need its own fetch) and the save/unsave mutations themselves. Seeded from
// a server-fetched snapshot (RootLayout → getSavedWordsInitialState) so the
// plus icon's saved-state survives a fresh page load, not just optimistic
// updates made in the current tab.
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { useToast } from "@/components/toast/ToastProvider";
import type { SavedWordsInitialState } from "@/lib/queries";

type SavedWordInput = { chinese: string; pinyin: string; meaning: string | null };

type SavedWordsContextValue = {
  enabled: boolean;
  // docs/58-audit-2026-08-20.md finding 58-2 — exposed so a caller that just
  // confirmed a server-side change (SavedWordsToggle's POST) can push it
  // into this context directly, instead of relying on `router.refresh()`
  // alone: RootLayout's `initial` prop only feeds this provider's `useState`
  // initializer, which (correctly, per React/Next's own docs — a soft
  // refresh preserves existing Client Component state) never re-runs on a
  // later render, so a bare refresh doesn't actually reach here.
  setEnabled: (enabled: boolean) => void;
  isSaved: (chinese: string) => boolean;
  // Returns the SavedWord id on success (new or pre-existing), null on
  // failure — callers that need the id back (SavedWordsPanel's remove-undo,
  // docs/65 finding 1) can use it; SaveWordButton just ignores it.
  save: (word: SavedWordInput) => Promise<number | null>;
  // Pure state sync, no fetch — for a caller that already ran its own
  // DELETE (SavedWordsPanel's remove()) and just needs the shared map to
  // stay in sync, same reasoning as `setEnabled` above (58-2).
  unsave: (chinese: string) => void;
};

const SavedWordsContext = createContext<SavedWordsContextValue | null>(null);

export function SavedWordsProvider({
  initial,
  children,
}: {
  initial: SavedWordsInitialState;
  children: React.ReactNode;
}) {
  const { show } = useToast();
  const [enabled, setEnabled] = useState(initial.enabled);
  // chinese -> SavedWord id, so Undo can DELETE /api/saved-words/:id right
  // away without a lookup round trip.
  const [saved, setSaved] = useState<Map<string, number>>(
    () => new Map(initial.saved.map((w) => [w.chinese, w.id]))
  );

  const isSaved = useCallback((chinese: string) => saved.has(chinese), [saved]);

  // A caller can hold onto `save` across a render it wasn't captured in —
  // SavedWordsPanel's remove()-then-Undo (docs/65 finding 1) calls unsave()
  // and hands a `save` closure to a toast's onClick in the same breath, and
  // that onClick may not run until well after several re-renders. Without
  // this ref, `save`'s own dedup check below would read the `saved` map as
  // it stood at closure-creation time (still containing the just-unsaved
  // word), wrongly conclude "already saved," and skip the re-POST entirely
  // — Undo would restore the row in the UI while the server copy stays
  // deleted. Mirroring `saved` into a ref makes the check always see the
  // latest state no matter when the closure is actually invoked.
  const savedRef = useRef(saved);
  useEffect(() => {
    savedRef.current = saved;
  }, [saved]);

  const unsave = useCallback((chinese: string) => {
    setSaved((prev) => {
      const next = new Map(prev);
      next.delete(chinese);
      return next;
    });
  }, []);

  const save = useCallback(
    async (word: SavedWordInput) => {
      if (savedRef.current.has(word.chinese)) {
        show({ message: "Already saved." });
        return savedRef.current.get(word.chinese) ?? null;
      }

      const res = await fetch("/api/saved-words", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(word),
      });
      if (!res.ok) {
        show({ message: "Couldn't save that word — try again." });
        return null;
      }
      const data: { id: number; alreadySaved: boolean } = await res.json();

      setSaved((prev) => new Map(prev).set(word.chinese, data.id));

      if (data.alreadySaved) {
        show({ message: "Already saved." });
        return data.id;
      }

      // Deliberately only ever the Chinese character, never `word.pinyin`/
      // `word.meaning` — this is what keeps the plus icon safe to use
      // in-quiz (docs/58 finding 58-1's fix, docs/57 §1): whichever field a
      // quiz mode is testing (pinyin recall, meaning recall), this toast
      // never names it, regardless of mode.
      show({
        message: `Saved ${word.chinese}.`,
        action: {
          label: "Undo",
          onClick: async () => {
            unsave(word.chinese);
            await fetch(`/api/saved-words/${data.id}`, { method: "DELETE" }).catch(() => {});
          },
        },
      });
      return data.id;
    },
    [show, unsave]
  );

  const value = useMemo(
    () => ({ enabled, setEnabled, isSaved, save, unsave }),
    [enabled, isSaved, save, unsave]
  );

  return <SavedWordsContext.Provider value={value}>{children}</SavedWordsContext.Provider>;
}

export function useSavedWords(): SavedWordsContextValue {
  const ctx = useContext(SavedWordsContext);
  if (!ctx) throw new Error("useSavedWords must be used within a SavedWordsProvider");
  return ctx;
}
