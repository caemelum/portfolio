# Sumward

Guide Wicklet, a small lantern keeper, through eight pixel-art worlds. Collect coins, jump across gaps, and solve the lantern gates to reach the flags at the end of each trail.

## Run

Open **index.html** in a modern desktop browser, then press **Enter**. Keep the HTML file, stylesheet, and `src` folder together. The game works offline, directly from your filesystem.

## Keyboard controls

| Key | Action |
| --- | --- |
| Left / Right or A / D | Run, choose an answer, or select an unlocked world on the title screen |
| Space | Jump |
| Enter | Start, confirm an answer, continue, or retry |
| Esc | Pause and resume, including during a question |
| H | Open or close the field guide |
| M | Toggle sound |
| F | Toggle fullscreen |
| Tab, then Enter | Focus and activate a menu button |

The game pauses when its window loses focus. Choose **Return to world map** in the pause menu to leave the current run.

## Play

| World | Math topic |
| --- | --- |
| Lantern Vale | Addition with sums up to 20 |
| Gloamwood | Subtraction within 20, with nonnegative answers |
| Starfall Keep | Addition, subtraction, and introductory multiplication |
| Bellflower Mill | Whole-number division |
| Copper Switchback | Multiplication and division |
| Lastlight Spire | All four operations |
| Frostglass Viaduct | Multiply, divide, then multiply at three viaduct gates |
| Clockwork Zenith | Add, subtract, multiply and divide at four clocktower gates |


- **Golden rune blocks** reveal a problem when you jump into their underside. Choose one of three answers and confirm with Enter. A correct answer earns one coin and 50 points. A missed answer gives a counting hint and another try.
- **Lantern gates** present a question as you approach. A correct answer removes the barrier. Open every gate before reaching the finish flags.
- **Numbered glowbugs** offer an optional challenge. Read the target equation and land on the bug carrying its answer. A matching stomp awards one coin and 50 points. You can walk past the whole group.
- **Bramble critters** patrol short stretches of the trail. Jump over them or land on one for 20 points. Touching one from the side or falling into a gap costs one life.
- **Trail coins** are worth 10 points each. The teal checkpoint flags mark safe respawn positions. After a fall or collision, the keeper briefly blinks with protection.
- **Finish flags** lead to the level summary. Accuracy is the percentage of submitted answers that were correct, including glowbug answers and retries. Lives reset to the selected mode's allowance at the start of each level. Retrying after game over restores the score and coin totals you had on entering that world.

Choose a difficulty on the world map before starting. Explorer gives five lives, smaller numbers and slower patrols. Classic gives three lives and the original patrol speed. Expert gives two lives, larger numbers and faster patrols. Unlocks carry over between modes, including progress from the original three worlds.

Three correct answers in a row increase the difficulty by one tier. Two consecutive misses lower it by one. The new tier applies to the next question. World unlocks and your sound preference are saved when the browser allows local storage. Reloading starts at the title screen.

## Project files

| File | Purpose |
| --- | --- |
| `index.html`, `style.css` | Game canvas, page layout, keyboard hints, and menus |
| `src/config.js` | Gravity, jump height, movement speed, starting lives, and math difficulty ranges |
| `src/game.js` | Fixed 60 Hz simulation, scoring, level transitions, checkpoints, and menu states |
| `src/input.js` | Held keys and single-press actions |
| `src/player.js` | Horizontal and vertical movement, jump buffering, and AABB collision |
| `src/levels.js` | World definitions and solid platforms |
| `src/math.js` | Random problems, distinct answer choices, streaks, and accuracy counters |
| `src/objects.js` | Gates, patrols, and numbered glowbug encounters |
| `src/sprites.js`, `src/lettering.js` | Original pixel sprites, icons, and lettering |
| `src/landscape.js`, `src/renderer.js` | Procedural scenery, world previews, camera rendering, and collectible effects |
| `src/ui.js` | HUD, title screen, world cards, answer choices, and summaries |
| `src/sound.js` | Synthesized Web Audio effects |

Each script attaches its public functions to `window.Sumward`. The script tags in `index.html` load them in dependency order. World coordinates are measured in canvas pixels. The normal camera view is 640 × 228 and narrows on small screens.

## Add a level

1. Duplicate a level object in the `Sumward.levels` array in `src/levels.js` and append it after the existing levels.
2. Set its `name`, HUD `topic`, world-card `description`, and arithmetic `symbol`. Choose an existing palette with `theme` set to an index from 0 through 4.
3. Set `operations` to an array such as `["+", "−"]`. Use `difficulty` to select the starting index in the config ranges. An optional `gateOperation` fixes the operation used by that world's gates.
4. Set `width`, `spawn`, and `floorY`. List each gap as `[left, right]`, in increasing horizontal order. Ledges use `[x, y, width]` and coins use `[x, y]`.
5. Place rune blocks and gates with arrays of x coordinates. Keep at least one gate on the route. Place ordinary patrols using `[x, patrolRadius]`, and set `nest` to a clear stretch of ground for three glowbugs.
6. Add checkpoint x coordinates on safe ground, in trail order. The exit is generated near the right edge. The world card, unlock, gate questions, and summary are created automatically.

Leave several steps of clear ground before a hazard so the player can take off. The shipped gaps are 32–48 pixels wide. Adjust `jumpHeight`, `gravity`, and `runSpeed` together in `src/config.js` when testing larger gaps. The HUD and title read the world count from the level list.

## Add a question type

The generator in `src/math.js` enumerates valid operand pairs and randomly picks one, excluding the previous equation. Each `ruleBook` entry receives the two operands and the current difficulty limit. Return the answer for an allowed pair or `null` to skip it.

For example, this entry introduces whole-number division.

```js
"÷": (a, b) => a % b === 0 ? a / b : null
```

Add that property to `ruleBook` and include `"÷"` in a level's `operations`. The operands start at 1, so the divisor is always positive. Division can reuse the existing operand limits and nearby numeric choices. Add a division hint to `hints` in `src/game.js` if desired.

For question types with a different result range, update the answer-choice bounds in `problem()` as well. Each difficulty tier needs at least two valid equations and at least two distinct distractors per answer.

## Change the art

In `src/sprites.js`, each string represents a row. A letter selects a palette color, and a dot leaves the pixel transparent. Edit the keeper, creatures, and pickups in these arrays. Landscape functions use seeded randomness so each world's scenery is consistent between visits. Backgrounds and terrain are painted once and reused during play.

After changing game scripts or CSS, run `node tools/sumward-assets.cjs` from the repository root. It updates the asset URLs in the game HTML so a returning player gets compatible files. GitHub Pages runs the same step before uploading.
