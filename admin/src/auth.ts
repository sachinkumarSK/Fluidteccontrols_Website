// Checks that a request really came through Cloudflare Access (the email
// one-time-code sign-in in front of admin.fluidteccontrols.com). Cloudflare
// adds a signed token to every request it lets through; we verify that
// signature ourselves, so the editor stays locked even if the Access
// settings were ever removed by mistake.

import { createRemoteJWKSet, jwtVerify } from "jose";

export type AuthSettings = {
  /** e.g. https://your-team.cloudflareaccess.com */
  teamDomain?: string;
  /** "Application Audience (AUD) Tag" of the Access application. */
  audience?: string;
  /** Optional comma-separated list of emails allowed in, as a second check. */
  allowedEmails?: string;
  /** Local development only: pretend to be signed in as this email on localhost. */
  devEmail?: string;
};

export type AuthResult = { ok: true; email: string } | { ok: false; status: number; message: string };

let cachedKeys: { url: string; keys: ReturnType<typeof createRemoteJWKSet> } | null = null;

function keysFor(teamDomain: string) {
  const url = `${teamDomain}/cdn-cgi/access/certs`;
  if (!cachedKeys || cachedKeys.url !== url) {
    cachedKeys = { url, keys: createRemoteJWKSet(new URL(url)) };
  }
  return cachedKeys.keys;
}

export async function authenticate(request: Request, settings: AuthSettings): Promise<AuthResult> {
  const url = new URL(request.url);
  const isLocal = url.hostname === "localhost" || url.hostname === "127.0.0.1";
  if (isLocal && settings.devEmail) return { ok: true, email: settings.devEmail };

  const teamDomain = settings.teamDomain?.trim().replace(/\/+$/, "");
  const audience = settings.audience?.trim();
  if (!teamDomain || !audience) {
    return {
      ok: false,
      status: 503,
      message: "The product editor is not set up yet: ACCESS_TEAM_DOMAIN and ACCESS_AUD are missing.",
    };
  }

  const token = request.headers.get("Cf-Access-Jwt-Assertion");
  if (!token) return { ok: false, status: 403, message: "Please sign in through admin.fluidteccontrols.com." };

  let email: string;
  try {
    const { payload } = await jwtVerify(token, keysFor(teamDomain), { issuer: teamDomain, audience });
    email = typeof payload.email === "string" ? payload.email.toLowerCase() : "";
  } catch {
    return { ok: false, status: 403, message: "Your sign-in has expired or is not valid. Please reload the page." };
  }
  if (!email) return { ok: false, status: 403, message: "Your sign-in has no email address." };

  const allowed = (settings.allowedEmails ?? "")
    .split(",")
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean);
  if (allowed.length > 0 && !allowed.includes(email)) {
    return { ok: false, status: 403, message: `${email} is not allowed to use the product editor.` };
  }
  return { ok: true, email };
}
