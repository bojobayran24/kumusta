export const appConfig = {
  name: "KUMUSTA",
  description:
    "A private wellness circle for daily pulses, gentle support, and text-first messaging.",
  launchGates: [
    {
      title: "CSRF protection",
      description: "Guard every state-changing route that uses cookie or session auth.",
      priority: "P0",
    },
    {
      title: "Rate limiting",
      description:
        "Throttle auth, invites, pulse submission, messages, reactions, and journal sharing.",
      priority: "P0",
    },
    {
      title: "RLS verification",
      description:
        "Test both allowed and denied access paths for all user-facing tables in Supabase.",
      priority: "P0",
    },
    {
      title: "Monitoring and logs",
      description:
        "Capture auth failures, abuse spikes, 5xx responses, and suspicious write activity.",
      priority: "P0",
    },
  ],
} as const;
