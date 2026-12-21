// Single source of truth for every legal page (/impressum, /datenschutz,
// /agb). All three render from these constants, so the company data only
// ever has to be corrected in one place.
//
// ⚠️ BEFORE LAUNCH — please have these verified:
//   • `name` / `register` / `vatId` / `managingDirector` must match the
//     legal entity that actually operates vpagency.de. They are the
//     entity behind the Sandstraße 31 address; if the site is operated by
//     a different company, every one of these fields has to change, not
//     just the brand name (§ 5 DDG / § 18 MStV).
//   • `hosting` must name the provider this site is really hosted with.
//   • The legal texts themselves are drafted from the standard German
//     boilerplate and adapted to what this site does — they are not a
//     substitute for a lawyer's review.

export const COMPANY = {
  /** The brand the website is published under. */
  brand: "VP agency",
  /** The domain the legal texts refer to. */
  domain: "vpagency.de",
  /** The legal entity operating the website (§ 5 DDG). */
  name: "Poosch Consulting GmbH",
  street: "Sandstraße 31",
  zip: "57072",
  city: "Siegen",
  country: "Deutschland",
  phone: "+49 (0) 271 313 93 517",
  phoneHref: "+4927131393517",
  email: "vpagency.de@gmail.com",
  register: {
    court: "Amtsgericht Siegen",
    number: "HRB 12741",
  },
  vatId: "DE344826498",
  managingDirector: "Phil Poosch",
  /** Responsible for editorial content under § 18 Abs. 2 MStV. */
  contentResponsible: "Phil Poosch",
} as const;

// The site runs on Vercel (decision 03.12.2026). Check the address against
// the current Vercel privacy notice and sign Vercel's DPA before launch.
export const HOSTING = {
  name: "Vercel Inc.",
  address: "440 N Barranca Ave #4133, Covina, CA 91723, USA",
  privacyUrl: "https://vercel.com/legal/privacy-policy",
} as const;

/** Last editorial revision of the AGB / Datenschutzerklärung. */
export const LEGAL_VERSION = "Dezember 2026";

export const LEGAL_LINKS = [
  { href: "/impressum", label: "Impressum" },
  { href: "/datenschutz", label: "Datenschutz" },
  { href: "/agb", label: "AGB" },
] as const;

export const ADDRESS_LINES = [
  COMPANY.name,
  COMPANY.street,
  `${COMPANY.zip} ${COMPANY.city}`,
] as const;
