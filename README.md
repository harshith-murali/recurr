# Recurr

**See every auto-debit, why it was flagged, and how to stop it.**

Recurring payments are easy to start and hard to keep track of. The bank line says `POS 4512 SPOTIFY STOCKHOLM`, the price notice is somewhere in your messages, and the mandate lives in a different app. Recurr joins those records, so each finding comes with the evidence behind it and the steps to act on it.

Built by team **TAPORIS** for OpenVerse '26 (CampusCode).

![Issues screen: a silent Spotify price rise from ₹119 to ₹139](docs/screenshots/issues.png)

## What it does

- **Finds recurring payments** in statement lines, including uneven dates, variable bills and annual renewals. One-off spends are left out.
- **Flags three things worth a look:** a price that rose with no matching notice, a service still charging after 90 days unopened, and a trial that became a paid plan.
- **Shows the evidence** for each finding: the dated debits, messages and mandate, drawn as a graph.
- **Tests its own findings.** "Try a what-if" adds a hypothetical notice or app visit and reruns detection. A matching notice clears the Spotify warning; an old one does not.
- **Gives a safe way out.** Subscriptions get step-by-step guidance. Bills carry a warning that the amount is still due. The home loan has no cancel button at all.

In the bundled demo year, Recurr finds 14 recurring payments worth ₹1,99,138, of which ₹27,936 goes to services that are no longer opened.

## Run it

Needs Node.js 22 or newer. No accounts, keys or database.

```sh
npm ci
npm run dev
```

Open http://localhost:3000. For a production build, use `npm run build` and `npm start`.

### Two-minute tour

1. **All payments:** 14 payments, each with its raw bank text and a plain name.
2. **Issues:** open **Try a what-if** on Spotify and pick **What if I received a price notice?**
3. **Cancel paths:** compare the home loan (no cancel control) with FitLine Gym (full steps).
4. **Annual:** where the year goes, and which months are heaviest.
5. **Evidence graph:** pick Spotify to see its debits, messages and mandate.
6. **Simulate a new Autopay** (top bar): adds raw records for a new mandate and reruns detection.

| Evidence graph | Cancel path |
| --- | --- |
| ![Evidence graph for Spotify](docs/screenshots/evidence-graph.png) | ![Cancellation steps for a gym membership](docs/screenshots/cancel-path.png) |

## How it works

```mermaid
flowchart LR
  CSV[CSV records] --> TS[TypeScript engine]
  DB[(Neo4j graph)] --> CY[Cypher query]
  R[Shared thresholds: rules.ts] --> TS
  R --> CY
  TS --> C[Commitments]
  CY --> C
  C --> UI[Five Next.js screens]
```

| Question | Where to look |
| --- | --- |
| Which data does the app load? | `app/page.tsx` picks live Neo4j data or the CSV files in `data/raw/`. |
| What counts as recurring, and what gets flagged? | `lib/payments/rules.ts` holds the thresholds; `lib/payments/engine.ts` applies them. |
| How does the graph version decide? | `db/neo4j/queries/commitments.ts` has the Cypher and receives the same thresholds as parameters. |
| How do what-ifs stay harmless? | `lib/scenarios/` works on a copy. With Neo4j, `app/api/` runs them in a transaction that is rolled back. |
| Where are the screens? | `components/screens/`, connected in `components/dashboard.tsx`. |

**Stack:** Next.js 16, React 19, TypeScript, Neo4j 5 (optional), Node's built-in test runner.

### Optional: run on Neo4j

Use a dedicated demo database, because the seed replaces Recurr-labelled records.

```sh
cp .env.example .env.local   # set a private NEO4J_PASSWORD first
docker compose --env-file .env.local up -d --wait
npm run seed
npm run dev
```

The badge in the header shows which source is active. For Aura, put your instance's connection values in `.env.local` before seeding.

## Checks

```sh
npm run typecheck
npm test
npm run build
```

The tests cover the offline engine, the what-if scenarios and API input handling. The same three commands run in CI. The Neo4j path is not covered by automated tests.

## Current limits

- All records are synthetic and belong to a fictional person, Priya, as of 22 October 2026.
- There is no import for real bank accounts, email or SMS yet.
- Recurr guides cancellation. It does not cancel or revoke anything itself.
- Merchant names come from a small hand-written dictionary.
- Missing usage is a reason to review a payment, not proof that it is unwanted.

## Team TAPORIS

Harshith M, Adithya Patil, Hanish Adhi and Harshith Divakar, with code contributions from Adhyay Ravishankar.
