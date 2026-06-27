// ─────────────────────────────────────────────────────────────────────────────
// htmlSafety.ts — XSS protection for dangerouslySetInnerHTML use cases.
//
// Security audit 2026-05-16: AI responses + user messages were being rendered
// via dangerouslySetInnerHTML without escaping. A prompt-injected AI response
// containing `<img src=x onerror="...">` could execute JS in patient browser.
//
// This utility:
//   1. Escapes ALL HTML special chars in raw text (XSS-safe by default)
//   2. Then applies ONLY a whitelist of safe transformations
//      (e.g., newlines → <br />, **bold** → <strong>)
//   3. Output is safe to pass to dangerouslySetInnerHTML
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Escape HTML special characters to prevent XSS injection.
 * Use this on ANY content that originates from AI responses, user input,
 * or external APIs before rendering as HTML.
 */
export function escapeHTML(raw: string | undefined | null): string {
  if (!raw) return '';
  return String(raw)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

/**
 * Render multi-line text safely as HTML with line breaks.
 * Escapes all HTML first, then converts \n → <br />.
 */
export function escapedHTMLWithLineBreaks(raw: string | undefined | null): { __html: string } {
  const escaped = escapeHTML(raw);
  return { __html: escaped.replace(/\n/g, '<br />') };
}

/**
 * Patch R49 (2026-05-26) — Round 27 S2-C1/S2-C2 defense-in-depth.
 *
 * Sanitize a user-input string BEFORE storing in localStorage/userData.
 * Strips HTML tags entirely (not just escapes them), trims whitespace,
 * and enforces a max length to prevent DoS via giant strings.
 *
 * Use on every patient text input that's stored:
 *   - userData.name, allergies, preferences, otherConditions, medications
 *   - savedPlan name, custom recipe name, journal entries
 *   - reminder text
 *
 * This is DEFENSE IN DEPTH — React JSX already escapes on render, but if
 * any future code uses dangerouslySetInnerHTML on these fields, sanitized
 * storage prevents the injected script from ever being parsed.
 */
export function sanitizeUserInput(raw: string | undefined | null, maxLen: number = 200): string {
  if (!raw) return '';
  return String(raw)
    .trim()
    // Patch R56 (2026-05-27) — Round 32 BP3-Gap3A fix:
    // Strip control chars (\x00-\x1F except \t\n\r) — null bytes truncate C strings
    // and control chars cause rendering artifacts.
    .replace(/[\x00-\x08\x0B\x0C\x0E-\x1F]/g, '')
    // Strip zero-width Unicode chars (U+200B–U+200D, U+FEFF) — can conceal text.
    .replace(/[​-‍﻿]/g, '')
    // Strip bidi override / isolate chars (U+202A–U+202E, U+2066–U+2069)
    // RTL override can reorder rendered text to disguise malicious fragments.
    .replace(/[‪-‮⁦-⁩]/g, '')
    // Strip HTML tags entirely (not just escape) — defense in depth
    .replace(/<[^>]*>/g, '')
    // Strip any remaining angle brackets (in case malformed tags)
    .replace(/[<>]/g, '')
    // Strip javascript: protocol attempts
    .replace(/javascript:/gi, '')
    // Strip on* event handler attribute attempts
    .replace(/\s+on\w+\s*=/gi, ' ')
    // Cap length
    .slice(0, maxLen);
}

/**
 * Render a markdown-light subset SAFELY.
 * Supports:
 *   - ### Heading      → <h4>Heading</h4>
 *   - **bold**         → <strong>bold</strong>
 *   - *italic*         → <em>italic</em>
 *   - * bullet         → <li>bullet</li>
 *   - line breaks      → <br />
 *
 * All HTML in source content is escaped BEFORE markdown transformations
 * are applied — XSS-safe by construction.
 */
export function safeMarkdownToHTML(raw: string | undefined | null): { __html: string } {
  let html = escapeHTML(raw);

  // Headings (must come before bold/italic which use *)
  html = html.replace(/^### (.+)$/gm, '<h4>$1</h4>');
  html = html.replace(/^## (.+)$/gm, '<h3>$1</h3>');
  html = html.replace(/^# (.+)$/gm, '<h2>$1</h2>');

  // Bullets
  html = html.replace(/^\* (.+)$/gm, '<li>$1</li>');

  // Bold (escaped ** is now &amp;amp;, so we work with the still-readable escape)
  // After escapeHTML, ** is still **. Safe to transform.
  html = html.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');

  // Italic
  html = html.replace(/\*([^*]+)\*/g, '<em>$1</em>');

  // Line breaks
  html = html.replace(/\n/g, '<br />');

  return { __html: html };
}
