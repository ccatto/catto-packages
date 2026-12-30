# Changelog

All notable changes to @ccatto/profanity will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [1.1.0] - 2026-12-30

### Added

- **`SAFE_WORDS` whitelist + pre-check scrub** so product-safe terms are never flagged as
  profanity. Previously only the Scunthorpe/surname list was whitelisted, so the multilingual
  dictionaries flagged valid pickleball content (the "dink" false positive, an App Store UGC
  problem) and number-heavy league text (bare digits like `5` broke skill levels such as 2.5
  / 4.5 / 5.0). `SAFE_WORDS` now also covers `türkiye`/`turkiye`, single a-z letters,
  `no`/`bo`/`ya`, the pickleball `dink*` family, `ball`/`balls`, and digits 0-9. The words are
  registered via `profanity.whitelist.addWords(SAFE_WORDS)` **and** scrubbed from the text with
  a `\b`-anchored regex (ASCII-safe tokens) before `profanity.exists()` inside `isProfane()`
  (belt-and-suspenders across library versions; non-ASCII like `türkiye` relies on the
  whitelist). `censorText` is unchanged. Because `./zod` (`noProfanityCheck`) and `./nest`
  (`NoProfanity`) delegate to `isProfane`, the scrub applies there too. Ports the behavior the
  rleaguez `@catto/profanity` fork carried so the fork can be dropped.
