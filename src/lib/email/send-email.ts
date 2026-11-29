import "server-only";
import { env } from "@/env";

// Envoi d'e-mails transactionnels via l'API HTTP de Resend (pas de dépendance npm).
// Sans RESEND_API_KEY : rien n'est envoyé ; en développement le contenu est affiché
// dans la console du serveur pour pouvoir tester le parcours.

export type Email = { to: string; subject: string; text: string; html: string };

export async function sendEmail(email: Email): Promise<{ sent: boolean }> {
  const apiKey = env.resendApiKey;
  if (!apiKey) {
    if (process.env.NODE_ENV !== "production") {
      console.info(`[e-mail non envoyé : RESEND_API_KEY absente]\nÀ : ${email.to}\nObjet : ${email.subject}\n\n${email.text}`);
    } else {
      console.error("[e-mail] RESEND_API_KEY absente : e-mail non envoyé", { subject: email.subject });
    }
    return { sent: false };
  }

  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
    body: JSON.stringify({ from: env.mailFrom, to: [email.to], subject: email.subject, text: email.text, html: email.html }),
    signal: AbortSignal.timeout(10_000),
  });
  if (!res.ok) {
    console.error("[e-mail] échec de l'envoi", res.status, (await res.text()).slice(0, 300));
    return { sent: false };
  }
  return { sent: true };
}

const escapeHtml = (s: string) =>
  s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

/** E-mail « mot de passe oublié ». */
export function passwordResetEmail(input: { name: string; link: string }): Omit<Email, "to"> {
  const name = escapeHtml(input.name);
  const link = escapeHtml(input.link);
  return {
    subject: "Réinitialiser votre mot de passe Ofika Delivery",
    text: [
      `Bonjour ${input.name},`,
      "",
      "Vous avez demandé à changer le mot de passe de votre compte Ofika Delivery.",
      "Ouvrez ce lien pour en choisir un nouveau (valable 1 heure, utilisable une seule fois) :",
      input.link,
      "",
      "Si vous n'êtes pas à l'origine de cette demande, ignorez cet e-mail : votre mot de passe actuel reste valable.",
    ].join("\n"),
    html: `<!doctype html><html lang="fr"><body style="margin:0;background:#f7f6f3;font-family:Helvetica,Arial,sans-serif;color:#2f3437">
<div style="max-width:520px;margin:0 auto;padding:40px 24px">
  <p style="font-family:Georgia,serif;font-size:26px;color:#111111;margin:0 0 32px">Ofika<span style="color:#c2410c">.</span></p>
  <div style="background:#ffffff;border:1px solid #eaeaea;border-radius:12px;padding:32px">
    <p style="margin:0 0 16px;font-size:16px;line-height:1.6">Bonjour ${name},</p>
    <p style="margin:0 0 24px;font-size:16px;line-height:1.6">Vous avez demandé à changer le mot de passe de votre compte Ofika Delivery.</p>
    <a href="${link}" style="display:inline-block;background:#c2410c;color:#ffffff;text-decoration:none;font-weight:600;padding:14px 22px;border-radius:6px">Choisir un nouveau mot de passe</a>
    <p style="margin:24px 0 0;font-size:14px;line-height:1.6;color:#787774">Ce lien est valable 1 heure et ne fonctionne qu'une fois. Si vous n'êtes pas à l'origine de cette demande, ignorez cet e-mail : votre mot de passe actuel reste valable.</p>
  </div>
</div></body></html>`,
  };
}
