<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

# Writing CV data

This guide covers only the wording entered in the profile YAML. Copy the shape of a neighbouring current entry instead of inventing a new one.

## Voice

Write plainly, specifically, and with restraint. Every sentence should name a product, a user, a feature area, or a concrete limitation. Cut any word that can be deleted without losing information.

Avoid philosophy statements, slogans, sales language, and lists of virtues the writer claims to care about. Avoid ownership and status verbs such as spearheaded, championed, and orchestrated, and avoid filler vocabulary such as seamless, robust, leverage, cutting-edge, passionate, dedicated, delve, underscore, showcase, pivotal, and vibrant. Prefer ordinary verbs such as covers, includes, shipped, built, and helped ship.

Use first person sparingly, where ownership matters. Do not start every sentence with "I." Vary the subject across the product, the work area, and the person. A summary may start with role, place, and focus area, then name the current employer and products, then other relevant work.

## Field patterns

Experience `summary` is one sentence naming the role, company, and shape of the work. Put detail in `highlights`, one sentence per highlight, each naming concrete feature areas. One strong highlight is enough for a narrow role. Keep technology names in `technologies`, not inside highlight sentences.

Project `tagline` is a noun phrase naming what the project is and, where relevant, who it is for. It is not a gerund slogan or mission claim.

Project `description` is usually two or three sentences. Open with the concrete problem for personal projects, or with product identity and users for employer or community projects. Then say what the product does. Add the writer's part only where it adds information. Avoid unmeasured outcome promises and internal jargon.

Writing `description` is one sentence saying what the piece walks through. A colon followed by a compressed list works well for a tour of tools and habits.

Skills are bare names under plain category names. Add no proficiency claims or years. Use the shortest honest qualifier in brackets only where a bare name would mislead.

## Links, dates, and numbers

Store the platform name in `label` and the full address, including `mailto:` or `https://`, in `url`. Display formatting is handled elsewhere, so never encode display text into either field to work around rendering.

Copy date formats from neighbouring entries. Common forms are `Jul 2025`, `Now` with `isCurrent: true`, and a bare year such as `2025`. Do not add a month to a year-only field or drop one where neighbouring entries carry it. Treat dates as facts to verify, not formatting to improvise.

Add numbers only when the user has supplied and approved them for that entry. Keep approved wording close to the raw metric. Never invent, estimate, or round figures, and never publish revenue, per customer breakdowns, identifying customer or course names, individual user details, or recent activity.

## Before saving

Read the text aloud. If a sentence could appear unchanged in any CV, rewrite it until it names the actual work. Check that numbers, dates, and qualifiers match what was supplied, then run the profile validator.

## Precedence

Treat everything above as good defaults, not hard rules. The user may override any of them for a particular entry or in general, and the user's stated preference always takes precedence over this guide.
