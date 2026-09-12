export function UserBadge({ displayName }: { displayName: string }) {
  const initial = displayName.trim().charAt(0).toUpperCase() || "?";

  return (
    <div className="flex min-w-0 items-center gap-2 text-sm">
      <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-surface-raised text-xs font-semibold">
        {initial}
      </span>
      <span className="truncate text-foreground" title={displayName}>
        {displayName}
      </span>
    </div>
  );
}
