import { redirect } from "next/navigation";

import { createSupabaseServerClient } from "@/lib/supabase/server";
import { SignInForm } from "@/app/signin/signin-form";

const authOptions = [
  {
    title: "Magic link",
    description: "Best default for low-friction private circles with SSR-safe session handling.",
  },
  {
    title: "Google OAuth",
    description: "Planned next. Magic link is already wired end-to-end.",
  },
];

type SignInPageProps = {
  searchParams?: {
    message?: string;
    error?: string;
  };
};

export default async function SignInPage({ searchParams }: SignInPageProps) {
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (user) {
    redirect("/workspace");
  }

  return (
    <main className="mx-auto flex min-h-screen w-full max-w-6xl items-center px-4 py-8 sm:px-6 lg:px-8">
      <section className="grid w-full gap-6 lg:grid-cols-[0.95fr_1.05fr]">
        <div className="surface-card soft-border rounded-[2rem] p-6 sm:p-8">
          <p className="text-sm uppercase tracking-[0.28em] text-[var(--muted-foreground)]">
            Welcome back
          </p>
          <h1 className="mt-4 text-4xl font-semibold leading-tight text-balance">
            Enter your circle quietly.
          </h1>
          <p className="mt-4 max-w-md text-base leading-7 text-[var(--muted-foreground)]">
            This screen is ready to connect to Supabase Auth next. For now it gives
            the exact structure needed for magic links, OAuth, and secure session-first access.
          </p>

          <div className="mt-8 space-y-4">
            {authOptions.map((option) => (
              <div
                key={option.title}
                className="rounded-[1.5rem] border border-[var(--border)] bg-white/90 p-4"
              >
                <p className="font-medium">{option.title}</p>
                <p className="mt-1 text-sm leading-6 text-[var(--muted-foreground)]">
                  {option.description}
                </p>
              </div>
            ))}
          </div>
        </div>

        <div className="surface-card soft-border rounded-[2rem] p-6 sm:p-8">
          <SignInForm
            errorMessage={searchParams?.error}
            successMessage={searchParams?.message}
          />
        </div>
      </section>
    </main>
  );
}
