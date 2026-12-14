import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { requireSession } from "@/lib/auth/require-session";
import { getLevelName, getWordsForChapters } from "@/lib/queries";
import { isLevelSlug } from "@/lib/hsk-level";
import { QuizModeGate } from "@/components/quiz/QuizModeGate";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ level: string }>;
}): Promise<Metadata> {
  const { level: levelSlug } = await params;
  if (!isLevelSlug(levelSlug)) return {};
  const level = await getLevelName(levelSlug);
  if (!level) return {};
  return { title: `${level.name} — Custom Quiz` };
}

function parseChapterNumbers(raw: string | undefined): number[] {
  if (!raw) return [];
  const numbers = raw
    .split(",")
    .map((part) => Number(part.trim()))
    .filter((n) => Number.isInteger(n) && n > 0);
  return [...new Set(numbers)];
}

export default async function CustomQuizPage({
  params,
  searchParams,
}: {
  params: Promise<{ level: string }>;
  searchParams: Promise<{ chapters?: string; mode?: string }>;
}) {
  await requireSession();
  const { level: levelSlug } = await params;
  if (!isLevelSlug(levelSlug)) notFound();

  const { chapters, mode } = await searchParams;
  const initialMode =
    mode === "type" || mode === "meaning" || mode === "character" ? mode : null;
  const chapterNumbers = parseChapterNumbers(chapters);
  const backHref = "/custom-quiz";

  if (chapterNumbers.length < 2) {
    return (
      <main id="main-content" className="mx-auto flex w-full max-w-3xl flex-col gap-6 px-4 py-12 sm:px-6">
        <div>
          <Link href={backHref} className="text-sm text-muted-foreground hover:text-foreground">
            ← Custom Quiz
          </Link>
          <h1 className="mt-2 text-2xl font-bold">Not enough chapters selected</h1>
        </div>
        <p className="text-muted-foreground">
          Pick at least 2 chapters from the custom quiz picker to build a quiz.
        </p>
      </main>
    );
  }

  const [level, words] = await Promise.all([
    getLevelName(levelSlug),
    getWordsForChapters(levelSlug, chapterNumbers),
  ]);
  if (!level || words.length === 0) notFound();

  return (
    <main id="main-content" className="mx-auto flex w-full max-w-3xl flex-col gap-6 px-4 py-12 sm:px-6">
      <div>
        <Link href={backHref} className="text-sm text-muted-foreground hover:text-foreground">
          ← Custom Quiz
        </Link>
        <h1 className="mt-2 text-2xl font-bold">
          {level.name} — Custom Quiz
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Chapters {chapterNumbers.sort((a, b) => a - b).join(", ")}
        </p>
      </div>

      {/* key forces a remount when the mode tab changes, so QuizModeGate's
          internal state doesn't go stale — see docs/32 §2. */}
      <QuizModeGate
        key={initialMode ?? "picker"}
        words={words}
        backHref={backHref}
        trackAttempt={false}
        meaningVariant="choice"
        characterMode
        allowDrillMissed
        initialMode={initialMode}
      />
    </main>
  );
}
