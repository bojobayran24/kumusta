import type { NextRequest } from "next/server";

export function hasTrustedOrigin(request: NextRequest) {
  const origin = request.headers.get("origin");
  const referer = request.headers.get("referer");
  const host = request.headers.get("host");

  if (!host) {
    return false;
  }

  try {
    if (origin) {
      const originUrl = new URL(origin);

      return originUrl.host === host;
    }

    if (referer) {
      const refererUrl = new URL(referer);

      return refererUrl.host === host;
    }

    return false;
  } catch {
    return false;
  }
}
