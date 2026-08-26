"use server";

import { Resend } from "resend";

export type ContactPayload = {
  name: string;
  company: string;
  email: string;
  phone: string;
  product: string;
  message: string;
};

export type ContactResult = { ok: true } | { ok: false; error: string };

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const TO_EMAIL = process.env.CONTACT_TO_EMAIL || "fluidteccontrols@gmail.com";
// Resend's shared sending address — works without verifying a domain first.
// Once a domain is verified in Resend, set CONTACT_FROM_EMAIL to something
// like "Fluidteccontrols <enquiries@fluidteccontrols.com>".
const FROM_EMAIL =
  process.env.CONTACT_FROM_EMAIL || "Fluidteccontrols Website <onboarding@resend.dev>";

export async function sendContactEnquiry(data: ContactPayload): Promise<ContactResult> {
  const name = data.name?.trim();
  const email = data.email?.trim();
  const message = data.message?.trim();

  if (!name || !email || !message) {
    return { ok: false, error: "Please fill in your name, email and requirement details." };
  }
  if (!EMAIL_PATTERN.test(email)) {
    return { ok: false, error: "Please enter a valid email address." };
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
      subject: `New enquiry from ${name}${data.company ? ` (${data.company})` : ""}`,
      text: [
        `Name: ${name}`,
        `Company: ${data.company?.trim() || "-"}`,
        `Email: ${email}`,
        `Phone: ${data.phone?.trim() || "-"}`,
        `Product of interest: ${data.product || "-"}`,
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
