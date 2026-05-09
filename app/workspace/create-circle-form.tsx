"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";

export function CreateCircleForm() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [error, setError] = useState("");
  const [isPending, startTransition] = useTransition();

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");

    startTransition(async () => {
      const response = await fetch("/api/circles", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ name }),
      });

      const payload = (await response.json().catch(() => null)) as
        | { error?: string }
        | null;

      if (!response.ok) {
        setError(payload?.error ?? "Unable to create the circle right now.");
        return;
      }

      setName("");
      router.refresh();
    });
  }

  return (
    <form className="space-y-3" onSubmit={handleSubmit}>
      <label className="block text-sm font-medium" htmlFor="circle-name">
        Circle name
      </label>
      <div className="flex flex-col gap-3 sm:flex-row">
        <input
          id="circle-name"
          name="circle-name"
          value={name}
          onChange={(event) => setName(event.target.value)}
          placeholder="Harbor Circle"
          required
          maxLength={80}
          className="min-h-12 flex-1 rounded-2xl border border-[var(--border)] bg-white px-4 outline-none transition focus:border-[var(--primary)] focus:shadow-[0_0_0_4px_var(--ring)]"
        />
        <button
          type="submit"
          disabled={isPending}
          className="min-h-12 rounded-full bg-[var(--primary)] px-5 text-sm font-medium text-[var(--primary-foreground)] disabled:cursor-not-allowed disabled:opacity-70"
        >
          {isPending ? "Creating..." : "Create circle"}
        </button>
      </div>
      {error ? (
        <p className="text-sm text-[var(--accent)]">{error}</p>
      ) : null}
    </form>
  );
}