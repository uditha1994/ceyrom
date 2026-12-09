# Changelog

All notable changes to Ceyrom are listed here. The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and the project uses [Semantic Versioning](https://semver.org/).

## [Unreleased]

### Added

- **Trick-shot puzzles:** twelve layouts with goals, shot limits and twists (no blacks, cushion first), up to three stars each, and *Show me* to watch a solution. Every puzzle's stored solution is replayed by the tests, so each one is provably solvable.
- **Party carrom:** a surprise board each turn, from eight cards (Butter board, Beach sand, Rubber cushions, Dead cushions, Heavy striker, Feather striker, Turbo flick, Monsoon). The computer plans on the same board.
- **Highlights:** two or more coins at once, a queen cover or a cushion pot earns a slow-motion replay with every path traced, and a shot card image to save or share. The results screen can turn the shot of the match into a card too.
- **Coach's notes** after games against the computer and online: shots that pocketed, average power, striker fouls, and up to three tips, each linking to the right practice drill.
- Achievements for solving every trick shot and for winning a party game.

- **Live table on the main menu:** two computer players play a real match in front of you, shown in perspective. Click the board to start a quick game.
- **Board-shaped mode menu:** the four modes sit in the four quarters of a carrom board, and the queen in the centre starts a quick game.
- **Coin tray:** each player card shows nine slots that fill as coins are pocketed, plus a queen slot.
- **Table talk:** shot notes use "Aiyo!", "Shaa!" and "Niyamai!" (with Sinhala and Tamil equivalents), and computer players sometimes react with an emoji.
- `CEYROM_GRACE_MS` server setting for the reconnect grace period.

### Changed

- **Smoother striker:** the striker, aim and power ease toward your input instead of jumping, including the opponent's aim when you play online. Dragging keeps your grab point, and the striker slides around coins on the baseline.
- **Better power control:** a cancel zone around the striker, pull distance that scales with the screen, steadier aiming near the striker, and a click and light buzz at every 10%. The power ring is clearer, with quarter ticks, colour zones and a percentage label.
- **Keyboard:** held keys glide with a speed ramp, and a tap still nudges by a fine step.
- **Computer opponents:** real Sinhala, Tamil, Muslim and Western names in place of family nicknames such as "Seeya" and "Nangi". Each game draws a random name and avatar, never your own name or one of the last dozen opponents.

### Fixed

- **Opening rack:** it now follows ICF Rule 41. The second row used to go in pairs (two whites, two blacks); it now alternates all the way round, and the white Y's stem points at whoever breaks. The rack turns to face the breaker each board.
- **Break:** it must touch the pack, with three chances before the break passes on (ICF).
- **Menu:** on phones with longer labels, the tilted live table on the main menu blocked taps on Quick game.
- **Results screen:** the stats table no longer stretches, and the shot of the match no longer says "1 coins".

- Switching to another tab and back left the game frozen with no pause menu.
- Opening the "Leave game?" dialog silently un-paused the game.
- Enter or Space on a focused button also fired a shot, and arrow keys on a slider also moved the striker.
- An interrupted touch fired the shot. A second finger could take over a drag.
- Leaving right after a match ended still jumped to the results screen.
- Spectators were given a win or loss, XP and achievements.
- The lobby could open blank after asking for a rematch, and leaving it while searching left you in the matchmaking queue.
- The server never closed a finished room if the other player had disconnected.
- The board banner and queen status said "team 2" in one-on-one games. They now show player names.

### Performance

- The board is drawn once on its own layer and rotated by the browser's compositor, instead of being redrawn every frame. HUD updates happen at most once per frame, and the canvas density is capped at 2×. In a throttled mid-range phone profile, median frame time dropped from about 50 ms to about 17 ms while dragging, and from about 33 ms to about 17 ms during a shot.

## [0.1.0] - 2026-11-04

First public release.

### Added

- **Physics:** a deterministic carrom engine on a 74 cm ICF board, with fixed 240 Hz steps, sub-stepped collision detection, friction, spin, cushions and pockets ([#1](https://github.com/uditha1994/ceyrom/pull/1)).
- **Rules:** queen and cover, striker fouls, dues, last-coin rules and board scoring, with Competitive, Casual, Gedara, Freestyle and custom presets ([#2](https://github.com/uditha1994/ceyrom/pull/2)).
- **AI:** an opponent with five levels, from Beginner to Expert ([#3](https://github.com/uditha1994/ceyrom/pull/3)).
- **Graphics and sound:** a wood-grain board drawn in code, four board themes and four striker skins, and sounds and music generated in the browser ([#4](https://github.com/uditha1994/ceyrom/pull/4)).
- **Languages:** English, Sinhala and Tamil throughout ([#5](https://github.com/uditha1994/ceyrom/pull/5)).
- **Online play:** the server decides every shot. Rooms, invite links, quick match (1v1 and 2v2), spectators, reconnection, Elo ratings and leaderboards ([#6](https://github.com/uditha1994/ceyrom/pull/6)).
- **Modes:** play the computer, pass-and-play for 2 or 4, practice drills with a coach, a tutorial and a daily challenge, plus XP, levels and achievements ([#7](https://github.com/uditha1994/ceyrom/pull/7), [#8](https://github.com/uditha1994/ceyrom/pull/8)).
- **Screens:** layouts for phone, tablet and desktop, light and dark themes, and keyboard, mouse and touch controls ([#8](https://github.com/uditha1994/ceyrom/pull/8)).
- **Project:** a CI workflow, PR and issue templates, the README and a contributing guide ([#9](https://github.com/uditha1994/ceyrom/pull/9), [#10](https://github.com/uditha1994/ceyrom/pull/10)).

### Known limitations

- The server stores data in a JSON file. Move to PostgreSQL before running more than one server instance.
- Players are guests with signed tokens. There is no OAuth login yet.
- The Sinhala and Tamil text needs a review by a native speaker.

[Unreleased]: https://github.com/uditha1994/ceyrom/compare/v0.1.0...develop
[0.1.0]: https://github.com/uditha1994/ceyrom/releases/tag/v0.1.0
