"use client";

// Umami Cloud (no cookies, EU data region): page views plus one event per
// click on a link or button, so we can see where visitors click.
// Loaded only when NEXT_PUBLIC_UMAMI_WEBSITE_ID is set.
import Script from "next/script";
import { useEffect } from "react";
import { track } from "@/lib/track";

const ID = process.env.NEXT_PUBLIC_UMAMI_WEBSITE_ID;
const SRC = process.env.NEXT_PUBLIC_UMAMI_SRC || "https://cloud.umami.is/script.js";

// Click → event name. Requests and contact clicks get their own names, so
// they are easy to find in the report; everything else is "klick".
function eventName(href: string) {
  if (href.startsWith("tel:")) return "telefon";
  if (href.startsWith("mailto:")) return "email";
  if (href.endsWith("#anfrage")) return "anfrage-oeffnen";
  if (/^\/leistungen\/[^/]+$/.test(href)) return "leistung";
  if (/^\/technologien\/[^/]+$/.test(href)) return "technik";
  if (/^\/projekte\/[^/]+$/.test(href)) return "projekt";
  return "klick";
}

export function Analytics() {
  useEffect(() => {
    if (!ID) return;
    function onClick(e: MouseEvent) {
      const el = (e.target as HTMLElement | null)?.closest<HTMLElement>("a, button");
      if (!el || el.closest("form")) return; // form events are sent by the form itself
      const href = el instanceof HTMLAnchorElement ? el.getAttribute("href") || "" : "";
      const label = (el.getAttribute("aria-label") || el.textContent || "").replace(/\s+/g, " ").trim().slice(0, 60);
      track(eventName(href), {
        ziel: href || "button",
        text: label || "–",
        seite: window.location.pathname,
        bereich: el.closest("header") ? "kopf" : el.closest("footer") ? "fuss" : "inhalt",
      });
    }
    document.addEventListener("click", onClick, { capture: true });
    return () => document.removeEventListener("click", onClick, { capture: true });
  }, []);

  if (!ID) return null;
  return <Script src={SRC} data-website-id={ID} data-do-not-track="true" strategy="afterInteractive" />;
}
