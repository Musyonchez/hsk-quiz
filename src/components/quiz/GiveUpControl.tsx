"use client";

import { useState } from "react";
import { Flag } from "lucide-react";
import { ToolbarButton } from "@/components/ToolbarButton";

// docs/64: "Give up" used to fire setFinishedState("gaveup") directly on
// click — one mistap forfeited the whole in-progress score with no recovery.
// This is the shared inline confirm swapped in for the button on first
// click, identical across all four runners (QuizRunner, ChoiceQuizRunner,
// CharacterQuizRunner, MatchQuizRunner) — extracted rather than copy-pasted
// four times, same reasoning ToolbarButton itself was already extracted for
// (docs/46). Deliberately not a native `confirm()` dialog — nothing else in
// this app uses one, so this stays consistent with that.
export function GiveUpControl({
  onConfirm,
  disabled,
}: {
  onConfirm: () => void;
  disabled: boolean;
}) {
  const [confirming, setConfirming] = useState(false);

  if (!confirming) {
    return (
      <ToolbarButton
        onClick={() => setConfirming(true)}
        disabled={disabled}
        label="Give up"
        variant="danger"
      >
        <Flag size={16} />
        Give up
      </ToolbarButton>
    );
  }

  return (
    <span className="flex items-center gap-2 text-sm">
      <span className="text-muted-foreground">Really give up?</span>
      <ToolbarButton
        onClick={onConfirm}
        disabled={disabled}
        label="Yes, give up"
        variant="danger"
      >
        Yes
      </ToolbarButton>
      <ToolbarButton
        onClick={() => setConfirming(false)}
        disabled={disabled}
        label="No, keep going"
      >
        No
      </ToolbarButton>
    </span>
  );
}
