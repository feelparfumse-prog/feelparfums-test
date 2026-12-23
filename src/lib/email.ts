import "server-only";
/** Transactional email through Resend. Without RESEND_API_KEY nothing is sent and callers are told so. */
export const emailConfigured = () => !!process.env.RESEND_API_KEY && !!process.env.EMAIL_FROM;
export async function sendEmail(to: string, subject: string, text: string): Promise<boolean> {
  if (!emailConfigured()) return false;
  try {
    const r = await fetch("https://api.resend.com/emails", {
      method: "POST", headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}`, "Content-Type": "application/json" },
      body: JSON.stringify({ from: process.env.EMAIL_FROM, to, subject, text }), signal: AbortSignal.timeout(8000),
    });
    if (!r.ok) console.error("Email rejected", r.status);
    return r.ok;
  } catch (e) { console.error("Email failed", e instanceof Error ? e.message : e); return false; }
}
