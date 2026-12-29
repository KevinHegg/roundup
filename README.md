# Roundup v3

[Play Roundup](https://kevinhegg.github.io/roundup/) · [Browser tests](https://kevinhegg.github.io/roundup/v3/playtest.html) · [Phone layouts](https://kevinhegg.github.io/roundup/v3/phones.html) · [v2](https://kevinhegg.github.io/roundup/v2/) · [v1](https://kevinhegg.github.io/roundup/v1/)

Lead the sheep home through a 9 × 12 Western town. Every delivery stays in the corral. Enter from any side, and double back through your flock whenever you like.

## Controls

- Tap a clear destination in the dog's row or column. Tap again to stop. The first sheep directly above the dog is eight steps away.
- Hold open ground in a lane to keep walking until release or a blockage. Swipe for one step. Hold the swipe for continuous movement in any direction, including toward an object.
- Hold an object or a marked cell for an explanation. Hold again to cycle through overlapping objects. Tap the lesson banner to advance or walk to dismiss it.
- Use the arrows or WASD to move. Z undoes a turn and R restarts. Faint paw prints show pending movement. Only the Aim button enters shooting mode. Tap a marked lane to shoot, or tap the dog to cancel.
- A shot costs one turn. Switches, bells and valves are walkable. A barrel moves one square when pushed or darted. Both previous inn signs had bypasses and have been removed.
- The town selector includes a **Daily trail** picked from the eleven boards by local calendar date. The finish card traces the route and shows steps, trips, par and muddy crossings. A crossing counts a step onto covered or temporarily dried mud. Share opens the native share sheet where file sharing is supported. Other browsers save a PNG.

## Stars and solver results

One star for finishing, two for meeting step par, three for beating step par within trip par. The solver found a one-trip minimum on every board. Step par allows four extra turns in 1–4, three in 5–7 and two from High Noon onward.

| Town | Minimum | Step par | Trip par | Minimum without darts | One safe split route¹ | Recoveries tested |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| 1 · First roundup | 26 | 30 | 1 | 26 | 36 | 0 |
| 2 · Mud Street | 27 | 31 | 1 | 27 | 73 | 0 |
| 3 · Two ways in | 28 | 32 | 1 | 31 | 103 | 0 |
| 4 · Barrel Junction | 32 | 36 | 1 | 32 | 66 | 14 |
| 5 · Coyote Bend | 29 | 32 | 1 | 32 | 50 | 20 |
| 6 · Timber Hollow | 37 | 40 | 1 | 38 | 64 | 17 |
| 7 · Tumbleweed Row | 32 | 35 | 1 | 33 | 49 | 13 |
| 8 · High Noon | 38 | 40 | 1 | 39 | 65 | 23 |
| 9 · Cloudburst | 27 | 29 | 1 | 28 | 72 | 14 |
| 9½ · Brass Canyon | 32 | 34 | 1 | 32 | 66 | 5 |
| 10 · Rattlesnake Pass | 33 | 35 | 1 | 34 | 82 | 15 |

¹ The shortest example found among the tested routes delivering one sheep per trip without firing, a startle, a tangle or a sheep sent back. These lengths are feasibility examples. Other safe paths may be shorter.

**Route decisions.** High Noon offers a hat shot followed by crossing the post in 38 steps, a switch shot followed by taking the gate in 40, or a barrel shot followed by crossing the covered mud in 40. The search explicitly requires using the opened route. Walking around takes 39 without a shot. In Two ways in the last sheep can hold the brass plate, saving the dart. In Brass Canyon the player sees the falling rock operate the plate before encountering the same mechanism with a coyote in the final town.

**Tail check.** Ignoring follower hits saves one step each on 5, 7, 8 and 10. The sample routes with protected followers also fail when played normally on 4 and 9, even though different routes tie those minimums. The strongest risk is committing a long line to a crossing. The wolf and the timing of the storm still require attention. Brass Canyon is deliberately a practice level. The difficulty curve has a breather there.

**Order and recovery.** All 228 pickup orders passed twice without a dart, once with unrestricted deliveries and once with individual deliveries. A third test planned routes while ignoring follower hits and played them under normal rules. In 121 cases a sheep tangled or scattered. All 121 states had a completion without firing, undo or restart. This establishes a way through every pickup order and the tested mistakes. It does not exhaust all possible intermediate states.

**First encounter review.** The test covers banners and inspection for 31 element types and states, including overlapping and temporary objects. A highlighted cell identifies the subject. The hardest cues to read together are the bounce numbers, tangle counter and paw prints in Tumbleweed Row. These are interface checks and a design review. No independent first-time player study has been run.

## Reproduce

From `v3/` with Node and Python 3, run the following commands.

```sh
node verify.js
node behavior.js
python3 build.py --live
node render-test.js
```

The game is standalone. Building without `--live` only changes the v3 copy. The two builds share the engine, rules and generated par data. Scores, preferences and dismissed lessons are stored on this device.

A* finds minimum routes using relaxed grid distances through the remaining pickups and corral. Its lower bound allows for falling-rock displacement. Order tests use weighted search and replay the results through the same game engine. The terrain check covers permanent changes and possible barrel positions. In [results.json](v3/results.json), uppercase URDL are steps and lowercase urdl are shots. Sheep IDs start at zero in reading order.

Run every town on the browser test page with the tab in front. It uses a 390 × 844 game frame, pointer and keyboard events, the rendered Aim lanes, normal animation delays and the game’s committed turn log. It also checks the daily challenge and finish image without sending anything.
