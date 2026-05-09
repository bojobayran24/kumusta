import { appConfig } from "@/lib/config";
import {
  conversations,
  currentUser,
  dailyPrompt,
  members,
  todayPulse,
} from "@/lib/mock-data";

const pulseStyles = {
  good: "bg-[var(--pulse-good)] text-[var(--foreground)]",
  tired: "bg-[var(--pulse-tired)] text-[var(--foreground)]",
  quiet: "bg-[var(--pulse-quiet)] text-[var(--foreground)]",
  need_support: "bg-[var(--pulse-need)] text-white",
} as const;

const pulseLabel = {
  good: "Good",
  tired: "Tired",
  quiet: "Quiet",
  need_support: "Need support",
} as const;

export default function Home() {
  return (
    <main className="mx-auto flex min-h-screen w-full max-w-7xl flex-col gap-8 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
      <section className="surface-card soft-border overflow-hidden rounded-[2rem]">
        <div className="grid gap-8 p-6 md:grid-cols-[1.15fr_0.85fr] md:p-8 lg:p-10">
          <div className="space-y-6">
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="text-sm uppercase tracking-[0.3em] text-[var(--muted-foreground)]">
                  KUMUSTA
                </p>
                <h1 className="mt-3 max-w-2xl text-4xl font-semibold leading-tight text-balance sm:text-5xl">
                  Private daily check-ins for people who actually know each other.
                </h1>
              </div>
              <div className="hidden rounded-full border border-[var(--border)] bg-white/80 px-4 py-2 text-sm text-[var(--muted-foreground)] md:block">
                Max 5 people per circle
              </div>
            </div>

            <p className="max-w-xl text-base leading-7 text-[var(--muted-foreground)] sm:text-lg">
              A warm, text-first space for daily pulses, gentle support, and
              real-time one-on-one conversations. No feeds. No noise. No file uploads.
            </p>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="rounded-[1.75rem] bg-[var(--foreground)] p-5 text-[var(--primary-foreground)]">
                <p className="text-xs uppercase tracking-[0.24em] text-white/70">
                  Today&apos;s pulse
                </p>
                <div className="mt-4 flex items-center gap-3">
                  <span className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-white/12 text-2xl">
                    {todayPulse.emoji}
                  </span>
                  <div>
                    <p className="text-lg font-semibold">{pulseLabel[todayPulse.type]}</p>
                    <p className="text-sm text-white/70">Submitted at {todayPulse.submittedAt}</p>
                  </div>
                </div>
                <p className="mt-4 text-sm leading-6 text-white/78">
                  {todayPulse.note}
                </p>
              </div>

              <div className="rounded-[1.75rem] border border-[var(--border)] bg-[rgba(255,255,255,0.88)] p-5">
                <p className="text-xs uppercase tracking-[0.24em] text-[var(--muted-foreground)]">
                  Daily prompt
                </p>
                <h2 className="mt-4 text-2xl font-semibold leading-tight">
                  {dailyPrompt.title}
                </h2>
                <p className="mt-3 text-sm leading-6 text-[var(--muted-foreground)]">
                  {dailyPrompt.prompt}
                </p>
                <div className="mt-5 inline-flex items-center rounded-full bg-[var(--muted)] px-4 py-2 text-sm text-[var(--foreground)]">
                  End-to-end journaling planned in next phase
                </div>
              </div>
            </div>

            <div className="flex flex-wrap gap-3">
              <a
                className="inline-flex min-h-11 items-center justify-center rounded-full bg-[var(--primary)] px-5 py-3 text-sm font-medium text-[var(--primary-foreground)] transition hover:brightness-105"
                href="/workspace"
              >
                Open MVP workspace
              </a>
              <a
                className="inline-flex min-h-11 items-center justify-center rounded-full border border-[var(--border)] bg-white/80 px-5 py-3 text-sm font-medium text-[var(--foreground)] transition hover:bg-white"
                href="/signin"
              >
                Try sign in flow
              </a>
            </div>
          </div>

          <div className="rounded-[2rem] border border-[var(--border)] bg-[rgba(255,255,255,0.86)] p-5 sm:p-6">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs uppercase tracking-[0.24em] text-[var(--muted-foreground)]">
                  Your circle
                </p>
                <h2 className="mt-3 text-2xl font-semibold">Harbor Circle</h2>
              </div>
              <span className="rounded-full bg-[var(--muted)] px-3 py-1 text-xs font-medium text-[var(--muted-foreground)]">
                4 / 5 seats filled
              </span>
            </div>

            <div className="mt-6 space-y-4">
              {members.map((member) => (
                <article
                  key={member.id}
                  className="flex items-center justify-between gap-4 rounded-[1.5rem] border border-[var(--border)] bg-white/90 p-4"
                >
                  <div className="flex items-center gap-3">
                    <div
                      className={`inline-flex h-12 w-12 items-center justify-center rounded-full text-sm font-semibold ${pulseStyles[member.pulseType]}`}
                    >
                      {member.initials}
                    </div>
                    <div>
                      <p className="font-medium">{member.name}</p>
                      <p className="text-sm text-[var(--muted-foreground)]">
                        {pulseLabel[member.pulseType]}
                      </p>
                    </div>
                  </div>
                  <span className="text-sm text-[var(--muted-foreground)]">
                    {member.lastSeen}
                  </span>
                </article>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr_0.95fr]">
        <section className="surface-card soft-border rounded-[2rem] p-5 sm:p-6">
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="text-xs uppercase tracking-[0.24em] text-[var(--muted-foreground)]">
                Pulse board
              </p>
              <h2 className="mt-2 text-2xl font-semibold">How everyone is doing today</h2>
            </div>
            <span className="rounded-full bg-[var(--muted)] px-3 py-1 text-xs text-[var(--muted-foreground)]">
              Real-time ready
            </span>
          </div>

          <div className="mt-6 grid gap-3">
            {members.map((member) => (
              <div
                key={member.id}
                className="grid grid-cols-[auto_1fr_auto] items-center gap-4 rounded-[1.5rem] border border-[var(--border)] bg-white/85 px-4 py-3"
              >
                <span
                  className={`inline-flex h-11 w-11 items-center justify-center rounded-full text-lg ${pulseStyles[member.pulseType]}`}
                >
                  {member.emoji}
                </span>
                <div>
                  <p className="font-medium">{member.name}</p>
                  <p className="text-sm text-[var(--muted-foreground)]">{member.message}</p>
                </div>
                <span className="text-xs uppercase tracking-[0.2em] text-[var(--muted-foreground)]">
                  {member.lastSeen}
                </span>
              </div>
            ))}
          </div>
        </section>

        <section className="surface-card soft-border rounded-[2rem] p-5 sm:p-6">
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="text-xs uppercase tracking-[0.24em] text-[var(--muted-foreground)]">
                Direct messages
              </p>
              <h2 className="mt-2 text-2xl font-semibold">Low-pressure conversations</h2>
            </div>
            <span className="rounded-full bg-[var(--accent-soft)] px-3 py-1 text-xs font-medium text-[var(--foreground)]">
              Text only
            </span>
          </div>

          <div className="mt-6 space-y-4">
            {conversations.map((conversation) => {
              const isCurrentUser = conversation.senderId === currentUser.id;

              return (
                <article
                  key={conversation.id}
                  className={`max-w-[88%] rounded-[1.5rem] px-4 py-3 ${
                    isCurrentUser
                      ? "ml-auto bg-[var(--primary)] text-[var(--primary-foreground)]"
                      : "bg-[var(--muted)] text-[var(--foreground)]"
                  }`}
                >
                  <p className="text-sm leading-6">{conversation.content}</p>
                  <div className="mt-3 flex items-center gap-2 text-xs">
                    <span className={isCurrentUser ? "text-white/70" : "text-[var(--muted-foreground)]"}>
                      {conversation.time}
                    </span>
                    <div className="flex gap-1">
                      {conversation.reactions.map((reaction) => (
                        <span
                          key={`${conversation.id}-${reaction.emoji}`}
                          className={`rounded-full px-2 py-1 ${
                            isCurrentUser ? "bg-white/12" : "bg-white"
                          }`}
                        >
                          {reaction.emoji} {reaction.count}
                        </span>
                      ))}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </section>

        <section
          id="security"
          className="surface-card soft-border rounded-[2rem] p-5 sm:p-6"
        >
          <div>
            <p className="text-xs uppercase tracking-[0.24em] text-[var(--muted-foreground)]">
              Launch readiness
            </p>
            <h2 className="mt-2 text-2xl font-semibold">Security gates before production</h2>
          </div>

          <div className="mt-6 space-y-3">
            {appConfig.launchGates.map((item) => (
              <div
                key={item.title}
                className="rounded-[1.5rem] border border-[var(--border)] bg-white/90 px-4 py-4"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="font-medium">{item.title}</p>
                    <p className="mt-1 text-sm leading-6 text-[var(--muted-foreground)]">
                      {item.description}
                    </p>
                  </div>
                  <span className="rounded-full bg-[var(--foreground)] px-3 py-1 text-xs text-white">
                    {item.priority}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </section>
      </section>
    </main>
  );
}

