# WORD IMPOSTOR — The Lying Letter

[![make.fun](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![Leaderboard](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/annkochan/word-impostor/rank.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/leaderboard)
[![Bounties](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/annkochan/word-impostor/reward.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)

A tiny detective word game. Every case shows a one-line clue and a row of letter tiles — and **exactly one letter is lying**. It does not belong to the word the clue describes.

> Clue: *“You spread butter on a slice of it.”* — Tiles: **B R E A D X**
> The **X** is the impostor. Remove it, and the honest letters spell **BREAD**.

## How to play

1. **Interrogate** — read the witness statement (the clue) and look at the tiles.
2. **Expose the liar** — tap the one letter that does not belong. A wrong accusation costs a strike; three strikes and the case goes cold.
3. **Spell the word** — tap the remaining tiles in order (or type on a keyboard) and submit your verdict.

Ten cases per run, drawn from 60 hand-written case files that grow from 4-letter to 6-letter words. Streaks earn bonus points, a hint (the first and last letters, from the case notes) costs 30, and the final report stamps your rank — from *Rookie on Day One* to *Chief Inspector* — with a full review of every case.

## Why this twist

Most word games ask you to guess a word or unscramble one. WORD IMPOSTOR adds a suspect: before you can solve the anagram, you have to decide which letter is *pretending* to belong. That single judgement call — quick to learn, satisfying to get right, funny to get wrong — is the whole game, wrapped in a case-file look with evidence-tag tiles and a red LIAR stamp.

## Run it

The game is plain static files under `app/` — no build step, no network requests, it works fully offline.

```sh
node serve.ts          # then open http://localhost:8080
```

To produce the hand-in output (the app, the screenshots and `dossier.json`) the way the grader does:

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## Files

- `app/index.html`, `app/style.css` — the case-file design (paper sheet, evidence tiles, rubber stamps)
- `app/main.js` — game logic (two phases, strikes, streaks, scoring, final report)
- `app/data.js` — the 60 case files (word, clue, lying letter)
- `screenshots/` — captures of the start screen, a case in play, the liar caught, and a phone view

## License

MIT — see [LICENSE](LICENSE).

---

Entered on [make.fun](https://make.fun/) · Bounty: [Build a Word Game People Want to Play](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
