import { env } from "../config/env";

export interface SendEmailInput {
  to: string;
  subject: string;
  html: string;
  fromName?: string;
}

function resolveFromAddress(fromName?: string): string {
  if (!fromName?.trim()) {
    return env.EMAIL_FROM;
  }
  const safeName = fromName.replace(/[<>"]/g, "").trim();
  const match = env.EMAIL_FROM.match(/<([^>]+)>/);
  const emailOnly = match ? match[1] : env.EMAIL_FROM.trim();
  return `${safeName} <${emailOnly}>`;
}

export async function sendEmail(
  input: SendEmailInput,
): Promise<{ sent: boolean; id?: string }> {
  if (!env.RESEND_API_KEY || env.NODE_ENV === "test") {
    if (env.NODE_ENV !== "test") {
      console.info(
        `[Mailer dev fallback] To: ${input.to} | Subject: ${input.subject}\n${input.html}`,
      );
    }
    return { sent: false };
  }

  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${env.RESEND_API_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from: resolveFromAddress(input.fromName),
      to: [input.to],
      subject: input.subject,
      html: input.html,
    }),
  });

  if (!res.ok) {
    const body = await res.text();
    throw new Error(`Resend API error (${res.status}): ${body}`);
  }

  const data = (await res.json()) as { id?: string };
  return { sent: true, id: data.id };
}
