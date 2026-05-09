import { redirect } from "next/navigation";

import { createSupabaseServerClient } from "@/lib/supabase/server";

import { CreateCircleForm } from "./create-circle-form";

const dailyPrompt = {
  title: "One honest line is enough.",
  prompt:
    "What feeling has been quiet all week but keeps asking for your attention today?",
};

const selfCheck = [
  { label: "Energy", value: 3, tone: "🙂" },
  { label: "Stress", value: 4, tone: "😵" },
  { label: "Sleep", value: 2, tone: "🌙" },
];

function formatDisplayName(value: string | null | undefined, fallback: string) {
  if (!value) {
    return fallback;
  }

  return value;
}

function getInitials(value: string) {
  const words = value.trim().split(/\s+/).slice(0, 2);

  return words.map((word) => word[0]?.toUpperCase() ?? "").join("") || "KM";
}

export default async function WorkspacePage() {
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/signin?error=Please%20sign%20in%20to%20open%20your%20workspace.");
  }

  const fallbackName =
    (user.user_metadata.username as string | undefined) ??
    user.email?.split("@")[0] ??
    "there";

  const [{ data: profile }, { data: ownMemberships }] = await Promise.all([
    supabase
      .from("profiles")
      .select("id, username, avatar_url, created_at, updated_at")
      .eq("id", user.id)
      .maybeSingle(),
    supabase
      .from("circle_members")
      .select("circle_id, role")
      .eq("user_id", user.id),
  ]);

  const circleIds = ownMemberships?.map((membership) => membership.circle_id) ?? [];

  const [circlesResult, memberRowsResult, profileRowsResult] = circleIds.length
    ? await Promise.all([
        supabase
          .from("circles")
          .select("id, name, owner_id, created_at")
          .in("id", circleIds)
          .order("created_at", { ascending: true }),
        supabase
          .from("circle_members")
          .select("circle_id, user_id, role, joined_at")
          .in("circle_id", circleIds)
          .order("joined_at", { ascending: true }),
        supabase
          .from("profiles")
          .select("id, username, avatar_url")
          .in(
            "id",
            Array.from(
              new Set(
                (await supabase
                  .from("circle_members")
                  .select("user_id")
                  .in("circle_id", circleIds)).data?.map((row) => row.user_id) ?? [],
              ),
            ),
          ),
      ])
    : [
        { data: [] as Array<{ id: string; name: string; owner_id: string; created_at: string }> },
        { data: [] as Array<{ circle_id: string; user_id: string; role: string; joined_at: string }> },
        { data: [] as Array<{ id: string; username: string | null; avatar_url: string | null }> },
      ];

  const circles = circlesResult.data ?? [];
  const memberRows = memberRowsResult.data ?? [];
  const profileRows = profileRowsResult.data ?? [];
  const activeCircle = circles[0] ?? null;

  const members = activeCircle
    ? memberRows
        .filter((row) => row.circle_id === activeCircle.id)
        .map((row) => {
          const memberProfile = profileRows.find((item) => item.id === row.user_id);
          const displayName = formatDisplayName(
            memberProfile?.username,
            row.user_id === user.id ? fallbackName : `Member ${row.user_id.slice(0, 4)}`,
          );

          return {
            id: row.user_id,
            name: displayName,
            initials: getInitials(displayName),
            role: row.role,
            joinedAt: new Date(row.joined_at).toLocaleDateString(),
          };
        })
    : [];

  const displayName = formatDisplayName(profile?.username, fallbackName);

  return (
    <main className="mx-auto flex min-h-screen w-full max-w-7xl flex-col gap-6 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
      <section className="surface-card soft-border rounded-[2rem] p-6 sm:p-8">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="text-sm uppercase tracking-[0.28em] text-[var(--muted-foreground)]">
              Workspace
            </p>
            <h1 className="mt-3 text-4xl font-semibold leading-tight text-balance">
              Good evening, {displayName}.
            </h1>
            <p className="mt-3 max-w-2xl text-base leading-7 text-[var(--muted-foreground)]">
              Your workspace is now reading live profile, circle, and membership data from
              Supabase instead of local mock data.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="rounded-[1.5rem] bg-[var(--foreground)] px-5 py-4 text-[var(--primary-foreground)]">
              <p className="text-xs uppercase tracking-[0.24em] text-white/70">Current circle</p>
              <p className="mt-2 text-xl font-semibold">{activeCircle?.name ?? "No circle yet"}</p>
            </div>
            <form action="/api/auth/signout" method="post">
              <button className="min-h-11 rounded-full border border-[var(--border)] bg-white px-5 text-sm font-medium text-[var(--foreground)]">
                Sign out
              </button>
            </form>
          </div>
        </div>
      </section>

      <section className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
        <div className="space-y-6">
          <section className="surface-card soft-border rounded-[2rem] p-5 sm:p-6">
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="text-xs uppercase tracking-[0.24em] text-[var(--muted-foreground)]">
                  Circle pulses
                </p>
                <h2 className="mt-2 text-2xl font-semibold">Tonight&apos;s check-ins</h2>
              </div>
              <button className="min-h-11 rounded-full bg-[var(--primary)] px-4 text-sm font-medium text-[var(--primary-foreground)]">
                {activeCircle ? "Pulse table next" : "Create your first circle next"}
              </button>
            </div>

            {activeCircle ? (
              <div className="mt-6 grid gap-3">
                {members.map((member) => (
                  <article
                    key={member.id}
                    className="rounded-[1.5rem] border border-[var(--border)] bg-white/90 p-4"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <div className="flex items-center gap-3">
                          <span className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-[var(--muted)] text-sm font-semibold">
                            {member.initials}
                          </span>
                          <div>
                            <p className="font-medium">{member.name}</p>
                            <p className="text-sm text-[var(--muted-foreground)]">
                              {member.role === "owner" ? "Circle owner" : "Circle member"}
                            </p>
                          </div>
                        </div>
                      </div>
                      <span className="rounded-full bg-[var(--muted)] px-3 py-1 text-xs text-[var(--muted-foreground)]">
                        Joined {member.joinedAt}
                      </span>
                    </div>
                  </article>
                ))}
              </div>
            ) : (
              <div className="mt-6 rounded-[1.5rem] border border-dashed border-[var(--border)] bg-white/75 p-5">
                <p className="font-medium">No circle yet</p>
                <p className="mt-2 text-sm leading-6 text-[var(--muted-foreground)]">
                  Your profile is live in Supabase. The next useful move is to create a
                  circle so memberships and real-time features have data to work with.
                </p>
                <div className="mt-4">
                  <CreateCircleForm />
                </div>
              </div>
            )}
          </section>

          <section className="surface-card soft-border rounded-[2rem] p-5 sm:p-6">
            <p className="text-xs uppercase tracking-[0.24em] text-[var(--muted-foreground)]">
              Journal
            </p>
            <h2 className="mt-2 text-2xl font-semibold">{dailyPrompt.title}</h2>
            <p className="mt-3 text-base leading-7 text-[var(--muted-foreground)]">
              {dailyPrompt.prompt}
            </p>

            <textarea
              className="mt-5 min-h-40 w-full rounded-[1.5rem] border border-[var(--border)] bg-white px-4 py-4 outline-none transition focus:border-[var(--primary)] focus:shadow-[0_0_0_4px_var(--ring)]"
              placeholder="Write one honest paragraph. Encryption wiring comes next."
            />

            <div className="mt-4 flex flex-wrap gap-3">
              <button className="min-h-11 rounded-full bg-[var(--foreground)] px-5 text-sm font-medium text-white">
                Save journal entry
              </button>
              <button className="min-h-11 rounded-full border border-[var(--border)] bg-white px-5 text-sm font-medium text-[var(--foreground)]">
                Share snippet privately
              </button>
            </div>
          </section>
        </div>

        <div className="space-y-6">
          <section className="surface-card soft-border rounded-[2rem] p-5 sm:p-6">
            <p className="text-xs uppercase tracking-[0.24em] text-[var(--muted-foreground)]">
              Self-check
            </p>
            <h2 className="mt-2 text-2xl font-semibold">Quick private reflection</h2>

            <div className="mt-6 space-y-4">
              {selfCheck.map((item) => (
                <div key={item.label}>
                  <div className="mb-2 flex items-center justify-between text-sm">
                    <span>{item.label}</span>
                    <span className="text-[var(--muted-foreground)]">
                      {item.tone} {item.value}/5
                    </span>
                  </div>
                  <div className="h-3 rounded-full bg-[var(--muted)]">
                    <div
                      className="h-3 rounded-full bg-[var(--primary)]"
                      style={{ width: `${(item.value / 5) * 100}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </section>

          <section className="surface-card soft-border rounded-[2rem] p-5 sm:p-6">
            <p className="text-xs uppercase tracking-[0.24em] text-[var(--muted-foreground)]">
              Live data status
            </p>
            <h2 className="mt-2 text-2xl font-semibold">What is already connected</h2>
            <ul className="mt-5 space-y-3 text-sm leading-6 text-[var(--muted-foreground)]">
              <li>Supabase SSR auth session and confirm route.</li>
              <li>Remote database schema plus RLS for profiles, circles, and circle_members.</li>
              <li>Protected workspace route with live user and membership reads.</li>
              <li>Rate-limited auth endpoints with server-side validation.</li>
            </ul>
          </section>
        </div>
      </section>
    </main>
  );
}

