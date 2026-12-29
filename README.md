# Roundup

[Play the ten towns](https://kevinhegg.github.io/roundup/) · [Original six levels](https://kevinhegg.github.io/roundup/v1/)

Guide a sheepdog through a Western town. Pick up strays by walking onto them. Enter the striped corral to deliver every free follower. They stay there while you go back for the rest. Walking through your own flock is legal. A tangled sheep stays outside until it can rejoin you.

Tap in a straight lane to walk. Tap again to stop. Swipe for one step or hold the swipe to keep moving. On a keyboard use arrows or WASD. Press Space or tap Aim, then choose one of the three marked lanes. The dog faces the way it last moved. Shots and steps each advance the world one beat. Undo with Z and restart with R.

A barrel rolls one square when pushed or hit with a suction dart. Once it fills mud it stays put. A brass plate holds a gate open while occupied. A dart flips the latch. Rubber darts can also reverse a patrol, ring a bell, knock down a sign, open a valve, pause a tumbleweed, chase off a wolf or knock a hat off. Previews show movement and timing. The display below the board reports what happened.

Each step costs one point from 1,000. Each extra trip costs five. The level menu records the highest scoring run for each town on this device.

## Search results

Each row gives minimum steps. The last column lists the shot used in one fastest run. Other fastest routes may exist.

| Town | Best | One trip | No shots | No shots, one trip | Protected followers | Shot in sample run |
| --- | ---: | ---: | ---: | ---: | ---: | --- |
| 1 · First roundup | 26 | 26 | 26 | 26 | 26 | — |
| 2 · Mud Street | 27 | 27 | 27 | 27 | 27 | — |
| 3 · Two ways in | 28 | 28 | 31 | 31 | 28 | Plate |
| 4 · Barrel Junction | 33 | 33 | 34 | 34 | 32 | Rail bell |
| 5 · Coyote Bend | 29 | 29 | 34 | 34 | 29 | Coyote |
| 6 · Timber Hollow | 33 | 33 | 38 | 42 | 33 | Sign |
| 7 · Tumbleweed Row | 32 | 32 | 33 | 33 | 31 | Tumbleweed |
| 8 · High Noon | 36 | 36 | 39 | 39 | 35 | Hat |
| 9 · Cloudburst | 27 | 27 | 32 | 32 | 27 | Valve |
| 10 · Rattlesnake Pass | 32 | 32 | 32 | 32 | 32 | — |

**Batch delivery.** All ten fastest routes take one trip. Delivering separately can save steps after a missed shot on Level 6. Every level has a no-shot solution. V2 trades V1's mandatory dart spends for recoverable detours. No single target is always best. Level 3 still rewards sending the last sheep onto the plate if you save your dart.

**How much does the tail matter?** The protected run ignores hazards hitting followers while keeping dog encounters, plate weight and clocks. This saves one step each in 4, 7 and 8. Replaying those sample routes under normal rules also fails in 9 and 10, where a different route ties the optimum. The shortest route in 3 can bypass the tail puzzle by shooting brass. Towns 1, 2, 5 and 6 lean heavily on route choice. You can double back freely. The strongest remaining Snake-like decisions are about clearing a hazard with the last sheep.

## Reproduce the checks

From v2/ with Node and Python 3 installed, run the following commands.

```sh
node verify.js
node behavior.js
python3 build.py --live
node render-test.js
```

Both index.html files are standalone copies of the same game. Build without --live to update only v2/index.html. The original project is preserved under v1/.

The solver uses A* with a lower bound from relaxed distances through the remaining pickup locations and the corral. It allows for displacement by falling rocks. Time, facing, darts, gates, terrain, hazard state and the ordered trail are part of the search. The game and solver share the turn function.

[Recorded routes](v2/results.json) use uppercase URDL for steps and lowercase urdl for shots. Sheep IDs start at zero in reading order. Weighted search also tests each of 204 pickup orders twice without shots or lost sheep. One pass allows any batch size. The other delivers one sheep per trip. These 408 routes demonstrate feasibility for every order. Their lengths need not be optimal. The terrain check also tests floor connectivity after permanent changes across barrel positions. This does not prove recovery from every possible intermediate state.

[Browser replay](https://kevinhegg.github.io/roundup/v2/playtest.html) sends rapid keyboard events through the game at a 390 × 844 viewport, checks the exact sequence of committed turns and plays the ten minimum routes. Keep that tab in front while it runs. [Layout checks](https://kevinhegg.github.io/roundup/v2/phones.html) show nine viewport sizes.
