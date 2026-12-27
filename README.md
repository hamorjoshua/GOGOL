# GOGOL

*Dead Souls* is a single-player card game inspired by Nikolai Gogol’s novel. Chichikov has bought the names of four dead craftsmen still on the census. The bank will lend against a thriving village. He has ten days to persuade the town that these workshops exist.

## The first two days

Tap or drag the Postmaster onto Mikheyev. The Postmaster signs, Korobochka follows him at dinner, and Milushkin benefits from having another open workshop. The bank’s valuation rises from 400 ₽ to 1,000 ₽. Select **End day** to commit.

On day two the Postmaster wants a carriage. Send Fedya to Mikheyev. He earns 100 ₽ for the delivery and costs 100 ₽ in wages. The total stays put. Try passing instead and see what happens to the Postmaster’s seal. The preview includes tonight’s event. Only the valuation **after the tenth evening** decides the mortgage.

## Read the table

Each morning offers two witnesses, one apprentice and one visitor who can change the paperwork. Play one card on a deed or pass. Unplayed cards leave when the day ends. The ledger shows the entire calendar and the history of changes. Undo works after the verdict. Hold a card or press I while it has focus to inspect it. Tap a deed with no visitor selected to see its valuation.

Each deed tracks the Postmaster (P), Alexei (A), Korobochka (K) and Sobakevich (S). A filled green seal is a signature. A slash means the guest remembers the funeral. An outline means the guest is undecided. The witness powers on cards apply only when played from the hand.

- At dinner an undecided guest adopts the other’s view. If a signer meets a doubter, both sign where an apprentice works and both doubt where no one works. Agreement stands.
- An apprentice delivers a real order, earns a permanent 100 ₽ and secures the customer’s seal. At an open shop without an apprentice the customer becomes a doubter. At an empty, closed shop the order lapses.
- Each apprentice can work in two trades, one at a time. If their card returns they can move to another empty shop.
- One seal opens a workshop. An open shop contributes 300 ₽ plus 100 ₽ per signature plus its trade bonus, less 100 ₽ for a resident worker. Receipts survive a closure. Each master’s bonus changes with the other deeds and opinions.

The four intrigue cards change the same opinions. Nozdryov hosts an immediate dinner. Ivan copies a seal. Plyushkin exchanges one signature for two. Chichikov swaps two sets of opinions while the apprentices and receipts stay in place.

## Deals and verification

| Terms | Target | Deals with a replayed win |
| --- | ---: | ---: |
| Gentle | 2,800 ₽ | 112 |
| Standard | 3,400 ₽ | 112 |
| Expert | 3,700 ₽ | 84 |

The opening deal is fixed. New deals shuffle visitors, opinions and visits. A new draw favors deals you have yet to win. The game saves completed turns and the best final value for each deal and difficulty in local storage under `dead-souls:v1`. Undo and replay preserve records.

The test suite generates legal ten-day routes with a beam search of width 96, then submits the chosen moves through the game’s validation and replay functions. Every listed target has a witness. Search can miss stronger routes. It does not establish a maximum score or prove excluded deals impossible.

Run `node scripts/routes.ts 96 112` to compare full play with a width-one strategy that takes the largest end-of-day valuation, a search that skips apprentices, and one that skips intrigues. In the first 112 calendars, immediate value won 23 Standard games. The search without apprentices found 80 Standard wins. The results describe these strategies, not human difficulty.

## Development

Use Node.js 22.18 or newer.

```sh
npm ci
npm run dev
```

For a production check, stop the dev server and run the following.

```sh
npm test
npm run build
npm run preview
```

The game uses the Vite and TypeScript PWA frame shared with QUORUM. The service worker runs only in production. Paths are relative for deployment under a repository subdirectory. The build generates and verifies app icons, 28 iPhone launch images and the precache list. The two local fonts ship with their licenses.

Use GitHub Actions as the Pages source. The deployment workflow tests and builds on pushes to main or a manual run. On iPhone, open the HTTPS game in Safari and choose Share, then Add to Home Screen. Open it online once to populate its offline cache. A waiting update can be applied with **Load update**.

## Project layout

- `src/engine/game.ts` contains the calendar generator, legal actions, evening rules, valuation and replay.
- `src/engine/catalog.ts` lists the three targets and eligible deals.
- `src/ui/` contains portraits, input handling, accessible card details, turn previews, the ledger and local saves.
- `scripts/routes.ts` and `test/` contain the search and regression checks.

The characters and premise draw on *Dead Souls*. The bank rules, village economy and dialogue are inventions for this game.

