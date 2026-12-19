# Domain Docs

How the engineering skills consume this repo's domain documentation. Single-context: one glossary
and one decision log, both in `.brain/`. Each file states its format at the top:
read it before writing there.

## Before exploring, read these

- **`.brain/glossary.md`**: the glossary (this repo's `GLOSSARY.md`). One `## Term` per entry,
  alphabetical.
- **`.brain/decisions.md`**: the decision log (this repo's ADRs). One `## YYYY-MM-DD: choice` per
  decision. Read those that touch the area you are about to work in.

Never create `GLOSSARY.md`, `GLOSSARY-MAP.md` or `docs/adr/`: `/domain-modeling` adds terms to
`.brain/glossary.md` and decisions to `.brain/decisions.md` in their existing formats.

## Use the glossary's vocabulary

When your output names a domain concept (in an issue title, a refactor proposal, a hypothesis, a
test name), use the term as defined in `.brain/glossary.md`. Don't drift to synonyms the glossary
explicitly avoids.

If the concept you need isn't in the glossary yet, that's a signal: either you're inventing language
the project doesn't use (reconsider) or there's a real gap (note it for `/domain-modeling`).

## Flag decision conflicts

If your output contradicts an entry in `.brain/decisions.md`, surface it explicitly rather than
silently overriding:

> _Contradicts 2026-11-29: Work stays in the fork, but worth reopening because…_
