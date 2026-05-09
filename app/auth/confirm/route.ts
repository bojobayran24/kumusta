import { NextResponse } from "next/server";
import type { EmailOtpType } from "@supabase/supabase-js";
import type { NextRequest } from "next/server";

import { createSupabaseServerClient } from "@/lib/supabase/server";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const tokenHash = searchParams.get("token_hash");
  const type = searchParams.get("type") as EmailOtpType | null;
  const next = searchParams.get("next") ?? "/workspace";
  const redirectUrl = request.nextUrl.clone();

  redirectUrl.pathname = next;
  redirectUrl.searchParams.delete("token_hash");
  redirectUrl.searchParams.delete("type");

  if (!tokenHash || !type) {
    redirectUrl.pathname = "/signin";
    redirectUrl.searchParams.set("error", "Missing auth confirmation token.");

    return NextResponse.redirect(redirectUrl);
  }

  const supabase = await createSupabaseServerClient();
  const { error } = await supabase.auth.verifyOtp({
    token_hash: tokenHash,
    type,
  });

  if (error) {
    redirectUrl.pathname = "/signin";
    redirectUrl.searchParams.set("error", error.message);

    return NextResponse.redirect(redirectUrl);
  }

  redirectUrl.searchParams.set("message", "Email confirmed. Welcome to your workspace.");

  return NextResponse.redirect(redirectUrl);
}
