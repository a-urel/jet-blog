import { createHash } from "node:crypto";

// Subjects for the Auth flow rate limits. The database stores only these
// SHA-256 digests, never the raw email or IP address.
export type AuthRateLimitSubjects = Readonly<{
  emailHash: string | null;
  ipHash: string | null;
}>;

function digest(kind: string, value: string) {
  return createHash("sha256").update(`${kind}:${value}`).digest("hex");
}

export function normalizeEmail(email: string) {
  return email.trim().toLowerCase();
}

// Header names are lowercase letters, digits and hyphens here; anything else
// is a configuration mistake and must not silently fall back to a spoofable
// default.
const headerNamePattern = /^[a-z0-9-]+$/;

// CLIENT_IP_HEADER names the single header the host's edge sets to the client
// address (for example "cf-connecting-ip" on Cloudflare, which appends to a
// client-sent X-Forwarded-For instead of overwriting it). It is opt-in: on a
// host that does not set that header, a client could send it itself.
export function trustedClientIpHeader(
  value: string | undefined = process.env.CLIENT_IP_HEADER,
): string | null {
  const name = value?.trim().toLowerCase();
  if (!name) return null;

  if (!headerNamePattern.test(name)) {
    throw new Error("CLIENT_IP_HEADER must be a single HTTP header name.");
  }

  return name;
}

// With a configured header, only that header is read: falling back to
// X-Forwarded-For would let a client choose its own address. Without one, the
// first X-Forwarded-For entry is the client as seen by the outermost proxy,
// which is only trustworthy behind a proxy that overwrites it; see the README
// rate-limit notes before deploying.
export function clientIpFromHeaders(
  headers: Pick<Headers, "get">,
  trustedHeader: string | null = trustedClientIpHeader(),
): string | null {
  if (trustedHeader) {
    return headers.get(trustedHeader)?.trim() || null;
  }

  const forwarded = headers.get("x-forwarded-for")?.split(",")[0]?.trim();
  if (forwarded) return forwarded;

  const realIp = headers.get("x-real-ip")?.trim();
  return realIp || null;
}

export function authRateLimitSubjects(
  email: string | null,
  ip: string | null,
): AuthRateLimitSubjects {
  const normalizedEmail = email ? normalizeEmail(email) : "";

  return {
    emailHash: normalizedEmail ? digest("email", normalizedEmail) : null,
    ipHash: ip ? digest("ip", ip) : null,
  };
}
