"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import s from "./home.module.css";
import { track } from "@/lib/track";

type T = {
  what: string; whatHint: string; name: string; phone: string; consent: string; submit: string;
  entry: string; entryProblem: string; entryTask: string; entryError: string; email: string; invalidEmail: string;
  required: string; invalidPhone: string; consentError: string; sending: string; success: string; error: string;
  files: string; filesHint: string; filesRemove: string; filesTooBig: string;
};

// Vercel functions accept 4.5 MB per request, so files stay under 4 MB.
const MAX_BYTES = 4 * 1024 * 1024;
const ACCEPT = ".pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.txt,.png,.jpg,.jpeg,.webp,.zip";
const size = (b: number) => (b < 1024 * 1024 ? `${Math.max(1, Math.round(b / 1024))} KB` : `${(b / 1024 / 1024).toFixed(1)} MB`);

type Errors = Partial<Record<"entry" | "what" | "name" | "phone" | "email" | "consent" | "files", string>>;

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

// Request form: description, name, phone and files. Sent to /api/anfrage,
// which mails the team and adds a row to the requests sheet. The page, the
// referrer and UTM tags go along, so every request has its source and "door".
export function AnfrageForm({ t, id = "anf" }: { t: T; id?: string }) {
  const [errors, setErrors] = useState<Errors>({});
  const [status, setStatus] = useState<"idle" | "sending" | "success" | "error">("idle");
  // Time the form was shown: requests sent within 3 s are treated as bots.
  const shown = useRef(0);
  useEffect(() => { shown.current = Date.now(); }, []);
  const [files, setFiles] = useState<File[]>([]);

  // Files are kept in state (not only in the input) so one can be removed
  // and more can be added in a second pick.
  function addFiles(list: FileList | null) {
    if (!list?.length) return;
    setFiles((prev) => {
      const seen = new Set(prev.map((f) => f.name + f.size));
      return [...prev, ...Array.from(list).filter((f) => !seen.has(f.name + f.size))];
    });
    setErrors((e) => ({ ...e, files: undefined }));
  }
  const total = files.reduce((n, f) => n + f.size, 0);

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (status === "sending") return;
    const form = e.currentTarget;
    const f = new FormData(form);
    const next: Errors = {};
    if (!f.get("entry")) next.entry = t.entryError;
    if (!String(f.get("what") || "").trim()) next.what = t.required;
    if (!String(f.get("name") || "").trim()) next.name = t.required;
    const phone = String(f.get("phone") || "").replace(/[^\d+]/g, "");
    if (!phone) next.phone = t.required;
    else if (phone.replace(/\D/g, "").length < 6) next.phone = t.invalidPhone;
    const email = String(f.get("email") || "").trim();
    if (email && !EMAIL_RE.test(email)) next.email = t.invalidEmail;
    if (!f.get("consent")) next.consent = t.consentError;
    if (total > MAX_BYTES) next.files = t.filesTooBig;
    setErrors(next);
    if (Object.keys(next).length) return;

    f.delete("files");
    files.forEach((file) => f.append("files", file));
    const url = new URL(window.location.href);
    f.set("page", url.pathname);
    f.set("referrer", document.referrer);
    ["utm_source", "utm_medium", "utm_campaign"].forEach((k) => f.set(k, url.searchParams.get(k) || ""));
    f.set("t", String(shown.current));

    setStatus("sending");
    try {
      const res = await fetch("/api/anfrage", { method: "POST", body: f });
      if (!res.ok) throw new Error(String(res.status));
      setStatus("success");
      setFiles([]);
      form.reset();
      track("anfrage-gesendet", { seite: url.pathname, typ: String(f.get("entry")), dateien: files.length });
    } catch (err) {
      setStatus("error");
      track("anfrage-fehler", { seite: url.pathname, grund: String(err).slice(0, 40) });
    }
  }

  const err = (k: keyof Errors) => errors[k] ? <span className={s.fieldError} id={`${id}-${k}-err`}>{errors[k]}</span> : null;
  const aria = (k: keyof Errors) => errors[k] ? { "aria-invalid": true, "aria-describedby": `${id}-${k}-err` } : {};

  return (
    <form className={s.form} onSubmit={onSubmit} noValidate>
      {/* Spam trap: hidden from people, filled in by bots */}
      <input type="text" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" style={{ position: "absolute", left: "-10000px", width: 1, height: 1, opacity: 0 }} />
      <fieldset className={s.entry} {...aria("entry")}>
        <legend>{t.entry}</legend>
        <div className={s.entryOptions}>
          <label className={s.entryOption}>
            <input type="radio" name="entry" value="problem" />
            <span>{t.entryProblem}</span>
          </label>
          <label className={s.entryOption}>
            <input type="radio" name="entry" value="aufgabe" />
            <span>{t.entryTask}</span>
          </label>
        </div>
        {err("entry")}
      </fieldset>
      <label className={s.fieldWrap} htmlFor={`${id}-what`}>
        <span>{t.what}</span>
        <textarea id={`${id}-what`} name="what" rows={5} placeholder={t.whatHint} {...aria("what")} />
        {err("what")}
      </label>
      <div className={s.formRow}>
        <label className={s.fieldWrap} htmlFor={`${id}-name`}>
          <span>{t.name}</span>
          <input id={`${id}-name`} name="name" autoComplete="name" {...aria("name")} />
          {err("name")}
        </label>
        <label className={s.fieldWrap} htmlFor={`${id}-phone`}>
          <span>{t.phone}</span>
          <input id={`${id}-phone`} name="phone" type="tel" autoComplete="tel" inputMode="tel" {...aria("phone")} />
          {err("phone")}
        </label>
      </div>
      <label className={s.fieldWrap} htmlFor={`${id}-email`}>
        <span>{t.email}</span>
        <input id={`${id}-email`} name="email" type="email" autoComplete="email" inputMode="email" {...aria("email")} />
        {err("email")}
      </label>
      <div className={s.fileWrap}>
        <label className={s.fileDrop} htmlFor={`${id}-files`}>
          <span className={s.fileIcon} aria-hidden>
            <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="m21 11.5-8.6 8.6a5.5 5.5 0 0 1-7.8-7.8l8.6-8.6a3.7 3.7 0 0 1 5.2 5.2l-8.6 8.6a1.8 1.8 0 0 1-2.6-2.6l7.9-7.9" /></svg>
          </span>
          <span className={s.fileText}><b>{t.files}</b><small id={`${id}-files-hint`}>{t.filesHint}</small></span>
          <input
            id={`${id}-files`} name="files" type="file" multiple accept={ACCEPT} className={s.fileInput}
            aria-describedby={errors.files ? `${id}-files-hint ${id}-files-err` : `${id}-files-hint`}
            onChange={(e) => { addFiles(e.currentTarget.files); e.currentTarget.value = ""; }}
          />
        </label>
        {files.length > 0 && (
          <ul className={s.fileList}>
            {files.map((f) => (
              <li key={f.name + f.size}>
                <span className={s.fileName}>{f.name}</span>
                <small>{size(f.size)}</small>
                <button type="button" onClick={() => setFiles((prev) => prev.filter((x) => x !== f))} aria-label={`${t.filesRemove}: ${f.name}`}>×</button>
              </li>
            ))}
          </ul>
        )}
        {err("files")}
      </div>
      <label className={s.consent} htmlFor={`${id}-consent`}>
        <input id={`${id}-consent`} name="consent" type="checkbox" {...aria("consent")} />
        <span>{t.consent}</span>
      </label>
      {err("consent")}
      <button type="submit" className={`${s.pill} ${s.pillDark} ${s.submit}`} disabled={status === "sending"} aria-busy={status === "sending"}>
        {status === "sending" ? t.sending : t.submit}
      </button>
      {(status === "success" || status === "error") && (
        <p className={s.formNote} role="status" aria-live="polite">{status === "success" ? t.success : t.error}</p>
      )}
    </form>
  );
}
