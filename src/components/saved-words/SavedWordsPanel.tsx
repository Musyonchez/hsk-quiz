"use client";

// docs/57-saved-words-plan.md §8 — v1's flat list + quiz-mode integration.
// No new quiz runner: QuizModeGate already does "drill words from selection
// X" generically once handed a QuizWord[], same as the cross-level custom
// quiz page (src/app/custom-quiz/quiz/page.tsx) uses it.
import { useState } from "react";
import { Trash2 } from "lucide-react";
import type { QuizWord } from "@/quiz/types";
import { QuizModeGate } from "@/components/quiz/QuizModeGate";
import { SpeakerButton } from "@/components/SpeakerButton";
import { SaveWordButton } from "@/components/SaveWordButton";
import { useSavedWords } from "@/lib/saved-words/context";
import { useToast } from "@/components/toast/ToastProvider";

export type SavedWord = {
  id: number;
  chinese: string;
  pinyin: string;
  meaning: string | null;
  mnemonic: string | null;
};

export function SavedWordsPanel({ words }: { words: SavedWord[] }) {
  const [list, setList] = useState(words);
  const [removingId, setRemovingId] = useState<number | null>(null);
  // Remounts QuizModeGate whenever a word's removed mid-review — its
  // internal mode/progress state would otherwise go stale against a word
  // list that's shrunk out from under it (same reasoning docs/32 §2 gives
  // for keying it on the mode itself).
  const [quizKey, setQuizKey] = useState(0);
  const { save, unsave } = useSavedWords();
  const { show } = useToast();

  // docs/65 finding 1 — mirrors context.tsx's save() Undo pattern (confirm
  // via toast, Undo re-POSTs) instead of removing with no confirmation, and
  // syncs the shared SavedWordsContext map on success so this word's
  // saved-state is correct everywhere else without a reload (same root
  // cause as docs/58's 58-3/58-4).
  async function remove(word: SavedWord) {
    setRemovingId(word.id);
    const res = await fetch(`/api/saved-words/${word.id}`, { method: "DELETE" });
    setRemovingId(null);

    if (!res.ok) {
      show({ message: "Couldn't remove that word — try again." });
      return;
    }

    setList((prev) => prev.filter((w) => w.id !== word.id));
    setQuizKey((k) => k + 1);
    unsave(word.chinese);

    show({
      message: `Removed ${word.chinese}.`,
      action: {
        label: "Undo",
        onClick: async () => {
          const id = await save({
            chinese: word.chinese,
            pinyin: word.pinyin,
            meaning: word.meaning,
          });
          if (id != null) {
            setList((prev) => [...prev, { ...word, id }]);
            setQuizKey((k) => k + 1);
          }
        },
      },
    });
  }

  if (list.length === 0) {
    return (
      <p className="rounded-xl border border-border bg-surface p-10 text-center text-muted-foreground">
        No saved words yet — tap the + icon next to any word to add it here.
      </p>
    );
  }

  const quizWords: QuizWord[] = list.map((w) => ({
    id: w.id,
    chinese: w.chinese,
    pinyin: w.pinyin,
    meaning: w.meaning,
    mnemonic: w.mnemonic,
  }));

  return (
    <div className="flex flex-col gap-8">
      {/* Mode picker leads, same position it takes on every chapter/combined/
          custom-quiz page (docs/09) — Saved Words is meant to behave like
          any other quiz source, just with a different word selection, not
          like a secondary feature bolted below a management screen. */}
      {/* Not tracked on the leaderboard (docs/57's Open Questions #1) — a
          personal, freely-edited word list doesn't rank the same way a
          fixed chapter does. */}
      <QuizModeGate
        key={quizKey}
        words={quizWords}
        backHref="/saved-words"
        trackAttempt={false}
        meaningVariant="choice"
        characterMode
        allowDrillMissed
      />

      <div>
        <h2 className="mb-3 text-lg font-bold">Your Saved Words</h2>
        <div className="overflow-x-auto rounded-lg border border-border">
          <table className="w-full min-w-lg text-sm">
            <thead className="bg-surface-raised text-left text-xs uppercase tracking-wide text-muted-foreground">
              <tr>
                <th className="px-3 py-2">Chinese</th>
                <th className="px-3 py-2">Pinyin</th>
                <th className="px-3 py-2">English</th>
                <th className="px-3 py-2" />
              </tr>
            </thead>
            <tbody>
              {list.map((word) => (
                <tr key={word.id} className="border-t border-border">
                  <td className="px-3 py-2 font-medium">
                    {/* Same speaker + plus-icon treatment every other word
                        table gets (VocabTable, quiz pre-start rows) — this
                        table is itself a word list, no reason it should be
                        the one place missing them. The plus icon here just
                        shows its already-saved state, same as anywhere else
                        a saved word is displayed. */}
                    <span className="inline-flex items-center gap-1.5">
                      {word.chinese}
                      <SaveWordButton chinese={word.chinese} pinyin={word.pinyin} meaning={word.meaning} />
                      <SpeakerButton text={word.chinese} kind="word" />
                    </span>
                  </td>
                  <td className="px-3 py-2 text-muted-foreground">{word.pinyin}</td>
                  <td className="px-3 py-2">{word.meaning ?? "—"}</td>
                  <td className="px-3 py-2 text-right">
                    <button
                      type="button"
                      onClick={() => remove(word)}
                      disabled={removingId === word.id}
                      aria-label={`Remove ${word.chinese}`}
                      className="inline-flex items-center justify-center rounded-full p-1 text-muted-foreground transition-colors hover:bg-surface-raised hover:text-danger disabled:opacity-50"
                    >
                      <Trash2 size={16} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
