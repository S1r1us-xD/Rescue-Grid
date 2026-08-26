import sanitizeHtml from "sanitize-html";

/**
 * XSS Requirement #2 (server-side, defense-in-depth):
 * Every piece of free text that a user submits (report descriptions,
 * location notes, comments, display names, broadcast messages) is run
 * through this function BEFORE it is written to the database.
 *
 * Strategy: strip ALL HTML tags and attributes. RescueGrid never needs
 * to store or render user HTML -- every field is plain text -- so an
 * empty allow-list is both the simplest and the safest choice. This
 * also neutralizes <script>, on* handlers, javascript: URIs, <svg onload>,
 * <iframe>, etc. because none of them survive an empty allow-list.
 *
 * On the read side, React escapes all text by default (we never use
 * dangerouslySetInnerHTML for user content), which is the second,
 * independent layer of defense -- so even if a payload were somehow
 * missed here, it still could not execute in the browser.
 */
export function sanitizePlainText(input: string): string {
  const stripped = sanitizeHtml(input, {
    allowedTags: [],
    allowedAttributes: {},
    disallowedTagsMode: "discard",
  });
  return stripped.trim();
}

/**
 * Neutralizes CSV injection (formula injection). If an exported cell
 * value begins with =, +, -, @, TAB, or CR, spreadsheet software may
 * interpret it as a formula. Prefixing with a single quote forces it
 * to be treated as literal text while remaining human-readable.
 */
export function csvSafeCell(value: string | number | null | undefined): string {
  if (value === null || value === undefined) return "";
  const str = String(value);
  const dangerous = /^[=+\-@\t\r]/.test(str);
  const escaped = str.replace(/"/g, '""');
  const safe = dangerous ? `'${escaped}` : escaped;
  return `"${safe}"`;
}
