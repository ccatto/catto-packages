// Lightweight, dependency-free spam heuristics for contact-form submissions.
// Deliberately conservative: real names and real sentences must NOT be flagged.
// These catch low-effort bot submissions (random gibberish names/messages) that
// slip past reCAPTCHA when a bot POSTs the mutation directly without a token.

export interface SpamCheckInput {
  name?: string | null;
  email?: string | null;
  message?: string | null;
}

export interface SpamCheckResult {
  isSpam: boolean;
  reasons: string[];
}

/**
 * Normalize an email to its canonical form so dot-trick / plus-tag variations of
 * the same inbox collapse together (useful for dedupe + per-address rate limiting).
 * Gmail (and googlemail) ignore dots in the local part and everything after a "+".
 * For other providers only the "+tag" is stripped (dots are significant there).
 */
export function normalizeEmail(email: string): string {
  const trimmed = (email || '').trim().toLowerCase();
  const at = trimmed.lastIndexOf('@');
  if (at <= 0) return trimmed;

  let local = trimmed.slice(0, at);
  const domain = trimmed.slice(at + 1);

  const plus = local.indexOf('+');
  if (plus !== -1) local = local.slice(0, plus);

  if (domain === 'gmail.com' || domain === 'googlemail.com') {
    local = local.replace(/\./g, '');
    return `${local}@gmail.com`;
  }
  return `${local}@${domain}`;
}

const VOWELS = new Set(['a', 'e', 'i', 'o', 'u', 'y']);

/**
 * Heuristic: does a single token look like a random string rather than a word or
 * name? Flags things like "nJeanGOUsnxLMENM" or "GDLoFevnjfmOccJxtPOU".
 * Signals: many mid-word case switches, a very low vowel ratio, or a long run of
 * consonants. Conservative thresholds so ordinary names/words pass.
 */
export function isGibberishToken(raw: string): boolean {
  const token = (raw || '').replace(/[^A-Za-z]/g, '');
  if (token.length < 10) return false; // too short to judge confidently

  let caseSwitches = 0;
  let vowels = 0;
  let longestConsonantRun = 0;
  let consonantRun = 0;

  for (let i = 0; i < token.length; i++) {
    const ch = token[i];
    const lower = ch.toLowerCase();
    if (VOWELS.has(lower)) {
      vowels++;
      consonantRun = 0;
    } else {
      consonantRun++;
      if (consonantRun > longestConsonantRun) longestConsonantRun = consonantRun;
    }
    if (i > 0) {
      const prev = token[i - 1];
      const prevUpper = prev === prev.toUpperCase() && prev !== prev.toLowerCase();
      const curUpper = ch === ch.toUpperCase() && ch !== ch.toLowerCase();
      if (prevUpper !== curUpper) caseSwitches++;
    }
  }

  const vowelRatio = vowels / token.length;
  // Any one strong signal marks it as random-looking.
  return (
    caseSwitches >= 4 || vowelRatio < 0.2 || longestConsonantRun >= 6
  );
}

/**
 * Is a free-text field (name or message) gibberish? Checks the whole string when
 * it has no spaces (classic bot token), otherwise checks each word and flags when
 * most words look random.
 */
function isGibberishText(raw: string): boolean {
  const text = (raw || '').trim();
  if (!text) return false;

  const words = text.split(/\s+/).filter(Boolean);
  if (words.length === 1) {
    return isGibberishToken(words[0]);
  }
  const gibberish = words.filter((w) => isGibberishToken(w)).length;
  // Majority of (judge-able) words look random.
  return gibberish >= Math.ceil(words.length / 2) && gibberish >= 2;
}

/**
 * Conservative spam classifier for contact submissions. Returns the decision plus
 * the reasons that fired (useful for logging / a moderation dashboard).
 */
export function looksLikeSpam(input: SpamCheckInput): SpamCheckResult {
  const reasons: string[] = [];

  if (input.name && isGibberishText(input.name)) reasons.push('gibberish-name');
  if (input.message && isGibberishText(input.message)) {
    reasons.push('gibberish-message');
  }

  // A link-only / mostly-links message is a common spam shape.
  const message = (input.message || '').trim();
  if (message) {
    const links = (message.match(/https?:\/\//gi) || []).length;
    const words = message.split(/\s+/).filter(Boolean).length;
    if (links >= 1 && words <= 4) reasons.push('link-spam');
  }

  return { isSpam: reasons.length > 0, reasons };
}
