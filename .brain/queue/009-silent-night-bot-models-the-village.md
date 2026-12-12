# Silent Night: the balance bot models the village

kind: defect
done when: `bun run test` passes, including two new Vitest tests in `examples/silent-night/night/bot.test.ts` seen failing on today's bot: given two equally good paths, the skilled bot takes the one outside a song ring; a caroler standing at its stop distance keeps a constant gap in `gapTo` over time; and `balance.test.ts` passes for night 2 against the fixed bot
spec: none

Night 2's tuning (`CHOIR_GRUMP` 140, `CHOIRS` 2, the bells' tiers) rests on a bot that ignores the village. Trigger: in `night/bot.ts`, `danger()` charges nothing for walking inside a caroler's song ring, where the Wichtel walks at 60 % speed, and `gapTo()` treats a caroler standing at its stop distance as approaching. Fix `danger()` to charge a step inside a song ring by the time the 60 % slow costs, and `gapTo()` to treat a standing caroler as not approaching. Then rerun night 2's balance; if a bar fails, retune only the numbers below.
Tests: `examples/silent-night/night/bot.test.ts` (new) for the two bot rules; `examples/silent-night/night/balance.test.ts` for night 2's bars, unchanged.
Tunable: `CHOIR_GRUMP` 100 to 180, `CHOIRS` 1 to 3, each bells tier within ±30 % of today's value; bar: night 2's existing bars in `balance.test.ts` (skilled bot asleep on 20 % to 50 %, the Choirmaster calmed in a median 20 to 40 s, the gifts-first and bells bots asleep on at most one night in three).
