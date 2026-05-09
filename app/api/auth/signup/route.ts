import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

import { hasSupabasePublicEnv, readPublicEnv } from "@/lib/env";
import { hasTrustedOrigin } from "@/lib/security/origin";
import { checkRateLimit } from "@/lib/security/rate-limit";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { signUpSchema } from "@/lib/validations/auth";

const WINDOW_MS = Number(process.env.RATE_LIMIT_WINDOW_MS ?? 60_000);
const MAX_REQUESTS = Number(process.env.RATE_LIMIT_MAX_REQUESTS ?? 20);

export async function POST(request: NextRequest) {
  if (!hasTrustedOrigin(request)) {
    return NextResponse.json({ error: "Untrusted origin." }, { status: 403 });
  }

  const forwardedFor = request.headers.get("x-forwarded-for") ?? "unknown";
  const rateLimitKey = `signup:${forwardedFor}`;
  const rateLimit = checkRateLimit(rateLimitKey, WINDOW_MS, MAX_REQUESTS);

  if (!rateLimit.allowed) {
    return NextResponse.json(
      { error: "Too many requests. Try again shortly." },
      {
        status: 429,
        headers: {
          "Retry-After": String(Math.ceil((rateLimit.resetAt - Date.now()) / 1000)),
        },
      },
    );
  }

  const payload = await request.json().catch(() => null);
  const parsed = signUpSchema.safeParse(payload);

  if (!parsed.success) {
    return NextResponse.json(
      {
        error: "Invalid request payload.",
        details: parsed.error.flatten(),
      },
      { status: 400 },
    );
  }

  if (!hasSupabasePublicEnv()) {
    return NextResponse.json(
      { error: "Supabase environment variables are not configured yet." },
      { status: 503 },
    );
  }

  const env = readPublicEnv();
  const supabase = await createSupabaseServerClient();
  const { error } = await supabase.auth.signInWithOtp({
    email: parsed.data.email,
    options: {
      emailRedirectTo: `${env.APP_BASE_URL ?? request.nextUrl.origin}/auth/confirm?next=/workspace`,
      data: {
        username: parsed.data.username,
      },
    },
  });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  return NextResponse.json({
    ok: true,
    message: "Signup link sent. Confirm the email to finish the first login.",
  });
}
