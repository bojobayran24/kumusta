import { z } from "zod";

const publicEnvSchema = z.object({
  NEXT_PUBLIC_SUPABASE_URL: z.string().url(),
  NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: z.string().min(1).optional(),
  NEXT_PUBLIC_SUPABASE_ANON_KEY: z.string().min(1).optional(),
  NEXT_PUBLIC_APP_NAME: z.string().min(1).default("KUMUSTA"),
  APP_BASE_URL: z.string().url().optional(),
}).refine(
  (value) =>
    Boolean(
      value.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ??
        value.NEXT_PUBLIC_SUPABASE_ANON_KEY,
    ),
  {
    message:
      "Either NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY or NEXT_PUBLIC_SUPABASE_ANON_KEY must be set.",
    path: ["NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY"],
  },
);

export function readPublicEnv() {
  const parsed = publicEnvSchema.safeParse({
    NEXT_PUBLIC_SUPABASE_URL: process.env.NEXT_PUBLIC_SUPABASE_URL,
    NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY:
      process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
    NEXT_PUBLIC_SUPABASE_ANON_KEY: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
    NEXT_PUBLIC_APP_NAME: process.env.NEXT_PUBLIC_APP_NAME,
    APP_BASE_URL: process.env.APP_BASE_URL,
  });

  if (!parsed.success) {
    throw new Error("Missing or invalid Supabase public environment variables.");
  }

  return {
    ...parsed.data,
    SUPABASE_PUBLIC_KEY:
      parsed.data.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ??
      parsed.data.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
  };
}

export function hasSupabasePublicEnv() {
  return Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL &&
      (process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ||
        process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY),
  );
}
