// Shared profanity filter utility using @2toad/profanity
// Supports 12 languages: Arabic, Chinese, English, French, German, Hindi,
// Italian, Japanese, Korean, Portuguese, Russian, Spanish

import { Profanity, ProfanityOptions } from '@2toad/profanity';

const profanity = new Profanity({
  languages: [
    'en',
    'es',
    'fr',
    'de',
    'it',
    'pt',
    'ar',
    'zh',
    'hi',
    'ja',
    'ko',
    'ru',
  ],
  wholeWord: true,
} as ProfanityOptions);

// Safe words the multilingual dictionaries flag as whole words but which are never
// profanity in this product's context. Registered with the library whitelist AND
// scrubbed from text before the check (belt-and-suspenders across library versions).
const SAFE_WORDS: string[] = [
  // Common false positives (Scunthorpe problem)
  'arsenal', 'class', 'bass', 'assassin', 'cockatoo', 'scunthorpe', 'penistone',
  'cocktail', 'buttress', 'classic', 'passage', 'assume',
  // Common surnames that trigger false positives
  'wang', 'dong', 'ho', 'cox', 'dick', 'hancock', 'cummings',
  // Country / place names
  'türkiye', 'turkiye',
  // Short tokens the dictionaries flag but are never profanity
  ...'abcdefghijklmnopqrstuvwxyz'.split(''),
  'no', 'bo', 'ya',
  // Pickleball / sport terms ("a dink is a soft shot"; "Dink Masters" league)
  'dink', 'dinks', 'dinker', 'dinkers', 'dinking', 'dinked',
  // Sports equipment: the English list flags "balls".
  'ball', 'balls',
  // Bare digits are never profanity alone, but some dictionaries flag them
  // (e.g. Portuguese flags "5"), which broke league skill levels (2.5, 4.5, 5.0).
  ...'0123456789'.split(''),
];

profanity.whitelist.addWords(SAFE_WORDS);

// Whole-word regex over the ASCII-safe tokens so we can strip them before checking,
// independent of the library's own whitelist. \b doesn't play nicely with non-ASCII
// (türkiye), so those rely on the whitelist only - acceptable, not the common case.
const SAFE_WORDS_PATTERN = SAFE_WORDS.filter((w) => /^[a-z0-9]+$/i.test(w)).join('|');
const SAFE_WORDS_RE = new RegExp(`\\b(?:${SAFE_WORDS_PATTERN})\\b`, 'gi');

function scrubSafeWords(text: string): string {
  return text.replace(SAFE_WORDS_RE, ' ');
}

/**
 * Check if text contains profanity in any supported language.
 * Safe words are scrubbed BEFORE the check so product-safe terms (pickleball
 * "dink", surnames, bare digits in skill levels) are never flagged.
 */
export function isProfane(text: string): boolean {
  if (!text || text.trim().length === 0) return false;
  return profanity.exists(scrubSafeWords(text));
}

/**
 * Censor profane words in text, replacing them with asterisks.
 */
export function censorText(text: string): string {
  if (!text || text.trim().length === 0) return text;
  return profanity.censor(text);
}

export { profanity };
