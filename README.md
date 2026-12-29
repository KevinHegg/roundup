# Roundup

[Play Roundup](https://kevinhegg.github.io/roundup/)

Open index.html in a browser. It includes all game code, art and audio effects and works offline. Choose a level with the numbered buttons. Tap directions, swipe on the board or use arrow keys. Aim with A, select a direction and press Space to fire. Z undoes a turn and R restarts. The question mark opens the rules.

Walk onto each stray to grow the line. The last sheep can vacate a cell as the dog enters it. Reach the corral with the flock intact. Firing records the dog's current square again in the trail, so the front sheep bunches up with the dog for one turn. Each following turn moves that overlap down the line. Only firing and legal moves advance time. Aiming, cancelling and blocked movement are free.

The dart resolves first. The followers then advance, the patrol moves in its current direction and the train ticks. Rail bells adjust its phase before the tick. A body on the brass plate holds the gate open independently of its latch. The gate checks the dog on entry. The flock follows it through. A covered gap or mud square becomes walkable.

## Solver findings

All costs below count steps. A dash in the no-shot column means the search exhausted the reachable states without a win.

| Level | Darts | Best | No shot | Relaxed tail | Fastest target choices |
| --- | ---: | ---: | ---: | ---: | --- |
| 1 · First roundup | 0 | 18 | 18 | 18 | None |
| 2 · Crooked Creek | 0 | 26 | 26 | 24 | None |
| 3 · Two ways in | 1 | 28 | 31 | 22 | Switch or plate |
| 4 · Barrel Junction | 2 | 21 | 25 | 20 | Barrel and rail bell in either order |
| 5 · Coyote Bend | 1 | 20 | — | 13 | Coyote |
| 6 · The last whistle | 1 | 36 | — | 24 | Barrel |

**Tail planning.** The relaxed search lets the dog pass through its line and ignores hazards for followers. It preserves collection, plate weight, the dog's hazards and the cost of firing. Every dart level gets shorter under this change. The smallest difference is one step on Level 4. Level 3's remote latch bypasses the need to hold the gate with a sheep, but the line still constrains the approach. Level 6 still requires a sheep holding the plate. This measures routing constraints, not how difficult a puzzle feels to a player.

**Dominance.** No single target works as an optimal choice across the dart levels. The barrel is the strongest repeat choice. It features in every fastest route on 4 and 6, while shooting it on 3 costs at least four more steps than the best route. On 5, an immediate shot at the coyote leaves no solution. Two later timings succeed. On 6, of the switch, rail bell and barrel, only the barrel can yield a win. Firing right from the start works. The rest of the solution still requires gathering four sheep, clearing the train and routing the tail onto the plate.

## Reproduce the checks

Use Node.js 20 or later. No packages are needed.

- Run `node verify.js` to extract the rules from the playable HTML, run impact tests, search each board, replay one shortest win for every winning shot sequence and regenerate results.json. Uppercase U, R, D and L are moves. Lowercase letters are shots in the same directions.
- Run `node run-controls.js` to exercise the game's button handlers using a small stand-in for the page. It replays six fastest routes and the two optional no-shot routes, checks undo, and exports six initial board SVGs. This test does not measure browser layout, sound or animation timing.
- Run `python3 bundle.py` after changing index.in, art.js, ui.js, levels.js, game.js or darts.js to refresh the single-file game.

The breadth-first search explores four moves plus four shots while ammunition remains. Its state includes dog position, ordered followers including duplicates, remaining strays, barrel, gate latch, patrol position and direction, train phase and ammunition. To compare target choices, the full search also separates ordered lists of impacts. It stops expanding wins and losses and uses no depth limit. The no-shot and relaxed searches run separately. The results list a representative shortest route per winning impact sequence, not every movement permutation.
