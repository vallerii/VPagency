// Request form endpoint (runs as a Vercel function).
//
// 1. Checks the form (required fields, consent, spam traps, file size).
// 2. Sends the request to the team by e-mail (SMTP of our own mailbox),
//    with the attached files.
// 3. Adds a row to the Google Sheet of requests (Apps Script web hook,
//    see scripts/anfrage-sheet.gs) with source and "door" for the metrics.
//
// Settings come from environment variables (see .env.example). Without the
// SMTP settings the endpoint answers 503 and the form shows the phone number.
import nodemailer from "nodemailer";

export const runtime = "nodejs";

// Vercel functions accept at most 4.5 MB per request; keep a margin.
const MAX_FILES_BYTES = 4 * 1024 * 1024;
const MIN_FILL_MS = 3000;

// Page the form was sent from → "door" (situation on the home page).
const DOORS: Record<string, string> = {
  "/leistungen/websites": "anfragen",
  "/leistungen/automatisierung": "excel",
  "/leistungen/neue-produkte": "idee",
  "/leistungen/online-shops": "shop",
  "/leistungen/betreuung": "dienstleister",
  "/leistungen/systeme-und-portale": "systeme",
  "/leistungen/ki": "ki",
  "/leistungen/analyse-und-beratung": "analyse",
};

const str = (f: FormData, k: string, max = 500) => String(f.get(k) ?? "").trim().slice(0, max);
const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]!);

function doorOf(page: string) {
  if (DOORS[page]) return DOORS[page];
  if (page === "/" || page === "") return "startseite";
  if (page.startsWith("/technologien/")) return `technik:${page.split("/")[2]}`;
  if (page.startsWith("/projekte")) return "projekte";
  return page;
}

function sourceOf(utm: string, referrer: string) {
  if (utm) return utm;
  if (!referrer) return "direkt";
  try {
    const host = new URL(referrer).hostname.replace(/^www\./, "");
    if (host.endsWith("vpagency.de")) return "intern";
    if (host.includes("google.")) return "google";
    if (host.includes("linkedin.")) return "linkedin";
    if (host.includes("bing.")) return "bing";
    return host;
  } catch {
    return "unbekannt";
  }
}

export async function POST(request: Request) {
  let f: FormData;
  try {
    f = await request.formData();
  } catch {
    return Response.json({ ok: false, error: "invalid" }, { status: 400 });
  }

  // Spam traps: a hidden field people never fill, and a minimum time on the form.
  const started = Number(f.get("t") || 0);
  if (str(f, "website") || (started && Date.now() - started < MIN_FILL_MS)) {
    return Response.json({ ok: true });
  }

  const entry = str(f, "entry", 20);
  const email = str(f, "email", 200);
  const what = str(f, "what", 5000);
  const name = str(f, "name", 200);
  const phone = str(f, "phone", 60);
  const entryOk = entry === "problem" || entry === "aufgabe";
  const emailOk = !email || /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email);
  if (!entryOk || !emailOk || !what || !name || phone.replace(/\D/g, "").length < 6 || !f.get("consent")) {
    return Response.json({ ok: false, error: "fields" }, { status: 400 });
  }

  const files = f.getAll("files").filter((x): x is File => x instanceof File && x.size > 0);
  const total = files.reduce((n, x) => n + x.size, 0);
  if (total > MAX_FILES_BYTES) {
    return Response.json({ ok: false, error: "files" }, { status: 413 });
  }

  const page = str(f, "page", 200);
  const referrer = str(f, "referrer", 500);
  const utm = [str(f, "utm_source", 100), str(f, "utm_medium", 100), str(f, "utm_campaign", 100)].filter(Boolean).join(" / ");
  const door = doorOf(page);
  const source = sourceOf(utm, referrer);
  // "problem": free consultation; "aufgabe": short task check and estimate.
  const entryLabel = entry === "aufgabe" ? "Aufgabe (Projekt-Check)" : "Problem (Beratung)";
  const at = new Date().toLocaleString("de-DE", { timeZone: "Europe/Berlin" });

  const { SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS, MAIL_FROM, MAIL_TO, SHEET_WEBHOOK_URL, SHEET_WEBHOOK_SECRET } = process.env;
  if (!SMTP_HOST || !SMTP_USER || !SMTP_PASS || !MAIL_TO) {
    console.error("anfrage: SMTP settings are missing");
    return Response.json({ ok: false, error: "config" }, { status: 503 });
  }

  const port = Number(SMTP_PORT || 465);
  const transport = nodemailer.createTransport({
    host: SMTP_HOST,
    port,
    secure: port === 465,
    auth: { user: SMTP_USER, pass: SMTP_PASS },
  });

  const rows: [string, string][] = [
    ["Name", name],
    ["Telefon", phone],
    ["E-Mail", email || "–"],
    ["Typ", entryLabel],
    ["Anliegen", what],
    ["Seite", page || "/"],
    ["Tür", door],
    ["Quelle", source],
    ["Referrer", referrer || "–"],
    ["Eingang", at],
  ];

  try {
    await transport.sendMail({
      from: MAIL_FROM || SMTP_USER,
      to: MAIL_TO,
      replyTo: email || undefined,
      subject: `Neue Anfrage: ${name} (${entry}, ${door})`,
      text: rows.map(([k, v]) => `${k}: ${v}`).join("\n"),
      html: `<table cellpadding="6" style="font-family:sans-serif;font-size:14px">${rows
        .map(([k, v]) => `<tr><td style="color:#666;vertical-align:top">${k}</td><td>${esc(v).replace(/\n/g, "<br>")}</td></tr>`)
        .join("")}</table>`,
      attachments: await Promise.all(
        files.map(async (x) => ({ filename: x.name, content: Buffer.from(await x.arrayBuffer()) })),
      ),
    });
  } catch (e) {
    console.error("anfrage: mail failed", e);
    return Response.json({ ok: false, error: "mail" }, { status: 502 });
  }

  // The sheet is a convenience for the metrics: a failure here must not
  // lose the request, which is already in the mailbox.
  if (SHEET_WEBHOOK_URL) {
    try {
      await fetch(SHEET_WEBHOOK_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          secret: SHEET_WEBHOOK_SECRET || "",
          at,
          name,
          phone,
          email,
          entry,
          what,
          page: page || "/",
          door,
          source,
          referrer,
          files: files.map((x) => x.name).join(", "),
        }),
      });
    } catch (e) {
      console.error("anfrage: sheet failed", e);
    }
  }

  return Response.json({ ok: true });
}
