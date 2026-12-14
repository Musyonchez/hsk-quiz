"use client";

// docs/65 finding 5 — see leaderboard/error.tsx for the shared reasoning;
// this one covers a thrown error in getSavedWordsForList/getDefaultSavedWordList.
import { AlertTriangle } from "lucide-react";
import { pillClasses } from "@/components/pill-classes";

export default function SavedWordsError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <main
      id="main-content"
      className="mx-auto flex min-h-screen max-w-sm flex-col items-center justify-center gap-6 px-4 text-center"
    >
      <span
        aria-hidden
        className="flex h-14 w-14 -rotate-6 items-center justify-center rounded-md border-2 border-danger text-danger"
      >
        <AlertTriangle size={28} />
      </span>
      <div>
        <h1 className="text-2xl font-bold">Something went wrong</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Couldn&rsquo;t load your saved words. Try again.
        </p>
      </div>
      <button type="button" onClick={reset} className={pillClasses("primary")}>
        Try again
      </button>
    </main>
  );
}
