"use server";

import { headers } from "next/headers";
import { Resend } from "resend";
import { isRateLimited } from "@/lib/rate-limit";

export type ContactPayload = {
  name: string;
  company: string;
  email: string;
  phone: string;
  product: string;
  message: string;
  /** Honeypot — a real visitor never sees or fills this field. */
  honeypot: string;
  /** Date.now() from when the form first rendered, for a bot-speed check. */
  startedAt: number;
};

export type ContactResult = { ok: true } | { ok: false; error: string };

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MIN_FILL_TIME_MS = 1500;
const MAX_FIELD_LENGTH = 200;
const MAX_MESSAGE_LENGTH = 4000;
// Enquiries accepted per hour from all visitors together.
const MAX_SITE_ENQUIRIES_PER_HOUR = 20;
const HOUR_MS = 60 * 60 * 1000;

const TO_EMAIL = process.env.CONTACT_TO_EMAIL || "fluidteccontrols@gmail.com";
// Resend's shared sending address — works without verifying a domain first.
// Once a domain is verified in Resend, set CONTACT_FROM_EMAIL to something
// like "Fluidteccontrols <enquiries@fluidteccontrols.com>".
const FROM_EMAIL =
  process.env.CONTACT_FROM_EMAIL || "Fluidteccontrols Website <onboarding@resend.dev>";

// Strips newlines/control characters from fields that land in a single
// line (email subject, headers) so a crafted value can't inject extra
// lines into the outgoing email.
function singleLine(value: string): string {
  return value.replace(/[\r\n\t]+/g, " ").trim();
}

export async function sendContactEnquiry(data: ContactPayload): Promise<ContactResult> {
  // Honeypot: real visitors never see or fill this field, so anything in
  // it means a bot filled every input it could find. Report success
  // without sending mail so the bot doesn't learn to look elsewhere.
  if (data.honeypot) {
    console.warn("Contact form: honeypot field was filled, enquiry was not sent.");
    return { ok: true };
  }

  // Bot-speed check: a human needs at least a second or two to read the
  // form and type into it.
  if (typeof data.startedAt !== "number" || Date.now() - data.startedAt < MIN_FILL_TIME_MS) {
    return { ok: false, error: "Please try again." };
  }

  const name = singleLine(data.name || "").slice(0, MAX_FIELD_LENGTH);
  const email = singleLine(data.email || "").slice(0, MAX_FIELD_LENGTH);
  const message = (data.message || "").trim().slice(0, MAX_MESSAGE_LENGTH);
  const company = singleLine(data.company || "").slice(0, MAX_FIELD_LENGTH);
  const phone = singleLine(data.phone || "").slice(0, MAX_FIELD_LENGTH);
  const product = singleLine(data.product || "").slice(0, MAX_FIELD_LENGTH);

  if (!name || !email || !message) {
    return { ok: false, error: "Please fill in your name, email and requirement details." };
  }
  if (!EMAIL_PATTERN.test(email)) {
    return { ok: false, error: "Please enter a valid email address." };
  }

  // Cloudflare sets cf-connecting-ip to the visitor's real address and
  // replaces any copy the visitor sends. Don't trust the first
  // x-forwarded-for entry: the visitor writes it, so a bot could send a new
  // fake address with every request and never hit the per-visitor limit.
  const headersList = await headers();
  const clientIp =
    headersList.get("cf-connecting-ip") ||
    headersList.get("x-forwarded-for")?.split(",").pop()?.trim() ||
    headersList.get("x-real-ip") ||
    "unknown";
  // A bot that skips Cloudflare and calls the Hostinger server directly can
  // still forge cf-connecting-ip, so the site-wide cap stops a flood from
  // filling the inbox or using up the Resend quota.
  if (
    isRateLimited(clientIp) ||
    isRateLimited("all-visitors", MAX_SITE_ENQUIRIES_PER_HOUR, HOUR_MS)
  ) {
    return {
      ok: false,
      error: "Too many enquiries sent recently. Please try again in a few minutes, or call us directly.",
    };
  }

  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    console.error("RESEND_API_KEY is not set — contact form enquiry was not sent.");
    return {
      ok: false,
      error: "Email delivery isn't configured yet. Please call or email us directly.",
    };
  }

  try {
    const resend = new Resend(apiKey);
    const { error } = await resend.emails.send({
      from: FROM_EMAIL,
      to: TO_EMAIL,
      replyTo: email,
      subject: `New enquiry from ${name}${company ? ` (${company})` : ""}`,
      text: [
        `Name: ${name}`,
        `Company: ${company || "-"}`,
        `Email: ${email}`,
        `Phone: ${phone || "-"}`,
        `Product of interest: ${product || "-"}`,
        "",
        "Requirement details:",
        message,
      ].join("\n"),
    });

    if (error) {
      console.error("Resend error:", error);
      return {
        ok: false,
        error: "Something went wrong sending your enquiry. Please try again or email us directly.",
      };
    }

    return { ok: true };
  } catch (err) {
    console.error("Contact form send failed:", err);
    return {
      ok: false,
      error: "Something went wrong sending your enquiry. Please try again or email us directly.",
    };
  }
}
