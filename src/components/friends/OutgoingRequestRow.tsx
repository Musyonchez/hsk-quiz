"use client";

// docs/65 finding 4 — outgoing rows were static server-rendered <span>s with
// no action; this gives the sender a way to back out of a misclick/change
// of mind. Mirrors FriendRequestRow.tsx's in-flight/error pattern exactly.
import { useState } from "react";
import { useRouter } from "next/navigation";
import { UserBadge } from "./UserBadge";
import { pillClasses } from "@/components/pill-classes";

export function OutgoingRequestRow({
  requestId,
  displayName,
}: {
  requestId: number;
  displayName: string;
}) {
  const router = useRouter();
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function cancel() {
    setError(null);
    setSubmitting(true);

    let res: Response;
    try {
      res = await fetch(`/api/friends/requests/${requestId}/cancel`, { method: "POST" });
    } catch {
      setSubmitting(false);
      setError("Couldn't reach the server — try again.");
      return;
    }

    setSubmitting(false);

    if (!res.ok) {
      const data = await res.json().catch(() => null);
      setError(data?.error ?? "That didn't work — try again.");
      return;
    }

    router.refresh();
  }

  return (
    <div className="flex items-center justify-between rounded-lg border border-border bg-surface px-4 py-3">
      <UserBadge displayName={displayName} />
      <div className="flex flex-col items-end gap-1">
        <button
          type="button"
          onClick={cancel}
          disabled={submitting}
          className={pillClasses("secondary", submitting, "sm")}
        >
          {submitting ? "Cancelling…" : "Cancel"}
        </button>
        {error && (
          <p role="alert" className="text-sm text-danger">
            {error}
          </p>
        )}
      </div>
    </div>
  );
}
