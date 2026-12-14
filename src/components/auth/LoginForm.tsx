"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { pillClasses } from "@/components/pill-classes";
import { PasswordField } from "@/components/auth/PasswordField";
import { authClient } from "@/lib/auth/auth-client";

export function LoginForm() {
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const errorRef = useRef<HTMLParagraphElement>(null);

  useEffect(() => {
    if (error) errorRef.current?.focus();
  }, [error]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);

    const trimmedIdentifier = identifier.trim();

    // Same single field accepts either — a bare "@" is a decent enough
    // signal, since "@" isn't in USERNAME_PATTERN (src/lib/auth.ts) so a
    // real username could never contain one.
    const { error: signInError } = trimmedIdentifier.includes("@")
      ? await authClient.signIn.email({ email: trimmedIdentifier, password })
      : await authClient.signIn.username({ username: trimmedIdentifier, password });

    setSubmitting(false);

    if (signInError) {
      setError(signInError.message ?? "Something went wrong. Try again.");
      return;
    }

    // A full navigation, not router.push(): a level link in the header can
    // get prefetched while still logged out, which bakes in a
    // redirect-to-/login response from that state. A client-side push after
    // login can replay that stale cached redirect. A real navigation always
    // hits the server fresh with the new session cookie. "/" itself is the
    // post-login landing page — see page.tsx's LoggedInHome.
    window.location.href = "/";
  }

  return (
    <main
      id="main-content"
      className="mx-auto flex min-h-screen max-w-sm flex-col justify-center gap-8 px-4"
    >
      <div className="flex flex-col items-center text-center">
        <span
          aria-hidden
          className="mb-4 flex h-14 w-14 -rotate-6 items-center justify-center rounded-md border-2 border-accent text-2xl font-bold text-accent"
        >
          词
        </span>
        <h1 className="text-2xl font-bold">HSK Quiz</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Type the pinyin for HSK vocabulary, by chapter or the full level.
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="flex flex-col gap-4 rounded-xl border border-border bg-surface p-6"
      >
        <label className="flex flex-col gap-1">
          <span className="text-sm">Username or email</span>
          <input
            type="text"
            name="username"
            value={identifier}
            onChange={(e) => setIdentifier(e.target.value)}
            autoFocus
            required
            autoComplete="username"
            spellCheck={false}
            className="rounded border border-border bg-transparent px-3 py-2 outline-none focus-visible:border-focus-ring"
          />
        </label>
        <PasswordField
          label="Password"
          value={password}
          onChange={setPassword}
          autoComplete="current-password"
        />
        <Link
          href="/forgot-password"
          className="-mt-2 self-end text-xs text-muted-foreground underline"
        >
          Forgot password?
        </Link>
        {error && (
          <p ref={errorRef} role="alert" tabIndex={-1} className="text-sm text-danger">
            {error}
          </p>
        )}
        <button
          type="submit"
          disabled={submitting}
          className={pillClasses("primary", submitting)}
        >
          {submitting ? "Logging in…" : "Log in"}
        </button>
        <p className="text-center text-sm text-muted-foreground">
          New here?{" "}
          <Link href="/register" className="text-foreground underline">
            Register
          </Link>
        </p>
      </form>
    </main>
  );
}
