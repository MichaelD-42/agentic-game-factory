# Issue tracker: .brain

Issues, specs and plans for this repo live in `.brain/`, the repo's project knowledge. Each file
states its format at the top: read it before writing there.

## Conventions

- An issue is one line in `.brain/backlog.md`: `- [ ] <title and body in one or two sentences>`,
  newest at the top. Its triage state is a `[label]` at the end of the line (see
  `triage-labels.md`).
- An issue is referenced by its line text, since lines carry no numbers.
- Done or dropped: delete the line. Shipped work goes to `.brain/capabilities.md`; git history keeps
  the rest.
- A spec is `.brain/specs/YYYY-MM-DD-<slug>-design.md`.
- An implementation plan with several tickets is `.brain/plans/YYYY-MM-DD-<slug>.md`, its tickets a
  numbered checklist inside it; the backlog line points to the plan.

## When a skill says "publish to the issue tracker"

Add a line to the top of `.brain/backlog.md`. For a spec or multi-ticket breakdown, write the file
under `.brain/specs/` or `.brain/plans/` and add one backlog line pointing to it.

## When a skill says "fetch the relevant ticket"

Read the backlog line the person names, and any spec or plan it points to.

## Wayfinding operations

Used by `/wayfinder`.

- **Map**: `.brain/plans/YYYY-MM-DD-<effort>.md`, holding the Notes / Decisions-so-far / Fog body
  and a `## Tickets` section.
- **Child ticket**: a `### NN <slug>` heading under `## Tickets`, numbered from `01`, with
  `Type:` (`research`/`prototype`/`grilling`/`task`), `Status:` (`open`/`claimed`/`resolved`) and
  optional `Blocked by: NN, NN` lines, then the question.
- **Frontier**: the first ticket by number that is `open` and whose blockers are all `resolved`.
- **Claim**: set `Status: claimed` and save before any work.
- **Resolve**: append the answer under the ticket as `Answer:`, set `Status: resolved`, then add a
  one-line pointer to Decisions-so-far.
