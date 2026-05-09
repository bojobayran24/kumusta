"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";

type SignInFormProps = {
  errorMessage?: string;
  successMessage?: string;
};

type Mode = "signin" | "signup";

export function SignInForm({ errorMessage, successMessage }: SignInFormProps) {
  const router = useRouter();
  const [mode, setMode] = useState<Mode>("signin");
  const [email, setEmail] = useState("");
  const [username, setUsername] = useState("");
  const [feedback, setFeedback] = useState(successMessage ?? "");
  const [error, setError] = useState(errorMessage ?? "");
  const [isPending, startTransition] = useTransition();

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFeedback("");
    setError("");

    startTransition(async () => {
      const endpoint = mode === "signin" ? "/api/auth/signin" : "/api/auth/signup";
      const response = await fetch(endpoint, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(
          mode === "signin" ? { email } : { email, username },
        ),
      });

      const result = (await response.json().catch(() => null)) as
        | { message?: string; error?: string }
        | null;

      if (!response.ok) {
        setError(result?.error ?? "Something went wrong. Please try again.");
        return;
      }

      setFeedback(
        result?.message ??
          "Check your email for the next step to finish signing in.",
      );
      router.refresh();
    });
  }

  return (
    <form className="space-y-5" onSubmit={handleSubmit}>
      <div className="inline-flex rounded-full bg-[var(--muted)] p-1">
        <button
          className={`rounded-full px-4 py-2 text-sm ${
            mode === "signin" ? "bg-white text-[var(--foreground)]" : "text-[var(--muted-foreground)]"
          }`}
          type="button"
          onClick={() => setMode("signin")}
        >
          Sign in
        </button>
        <button
          className={`rounded-full px-4 py-2 text-sm ${
            mode === "signup" ? "bg-white text-[var(--foreground)]" : "text-[var(--muted-foreground)]"
          }`}
          type="button"
          onClick={() => setMode("signup")}
        >
          Create account
        </button>
      </div>

      <div>
        <label className="mb-2 block text-sm font-medium" htmlFor="email">
          Email address
        </label>
        <input
          id="email"
          name="email"
          type="email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          placeholder="you@example.com"
          required
          className="min-h-12 w-full rounded-2xl border border-[var(--border)] bg-white px-4 outline-none ring-0 transition focus:border-[var(--primary)] focus:shadow-[0_0_0_4px_var(--ring)]"
        />
      </div>

      {mode === "signup" ? (
        <div>
          <label className="mb-2 block text-sm font-medium" htmlFor="username">
            Username
          </label>
          <input
            id="username"
            name="username"
            type="text"
            value={username}
            onChange={(event) => setUsername(event.target.value)}
            placeholder="kumusta_name"
            required
            minLength={3}
            maxLength={24}
            className="min-h-12 w-full rounded-2xl border border-[var(--border)] bg-white px-4 outline-none ring-0 transition focus:border-[var(--primary)] focus:shadow-[0_0_0_4px_var(--ring)]"
          />
        </div>
      ) : null}

      <div className="grid gap-3 sm:grid-cols-2">
        <button
          type="submit"
          disabled={isPending}
          className="min-h-12 rounded-full bg-[var(--primary)] px-5 text-sm font-medium text-[var(--primary-foreground)] transition hover:brightness-105 disabled:cursor-not-allowed disabled:opacity-70"
        >
          {isPending
            ? "Sending..."
            : mode === "signin"
              ? "Send magic link"
              : "Create account"}
        </button>
        <button
          type="button"
          disabled
          className="min-h-12 rounded-full border border-[var(--border)] bg-white px-5 text-sm font-medium text-[var(--muted-foreground)]"
        >
          Google OAuth next
        </button>
      </div>

      {feedback ? (
        <div className="rounded-[1.5rem] border border-[var(--border)] bg-[var(--accent-soft)] p-4 text-sm leading-6 text-[var(--foreground)]">
          {feedback}
        </div>
      ) : null}

      {error ? (
        <div className="rounded-[1.5rem] border border-[var(--border)] bg-white p-4 text-sm leading-6 text-[var(--accent)]">
          {error}
        </div>
      ) : null}

      <div className="rounded-[1.5rem] bg-[var(--muted)] p-4 text-sm leading-6 text-[var(--muted-foreground)]">
        The confirmation email should redirect to `/auth/confirm`, exchange the token for a
        session cookie, and land you directly in `/workspace`.
      </div>
    </form>
  );
}
