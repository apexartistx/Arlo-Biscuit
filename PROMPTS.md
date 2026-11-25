# How the film was prompted

The whole film was made in one Claude Code chat (Claude Opus 5.5) with the `animation-studio` skill. No subagents and no AI image, video or music generators were used.

## The prompt

> so try 4 minute claude animation of a cozy calm village boy going out for fruit hunt with his dog adventure

Running it again gives a different film: the story, art and music code were written during the chat. To get this film, use [REBUILD.md](REBUILD.md). The agent's own instructions come from the skill's `SKILL.md` in the [engine project](https://github.com/i-afaqrashid/claude-animation-studio).

## Standing rules it worked under

- Offline and code only: no cloud AI video, image or voice services.
- Every frame is a pure function of time, and one timeline (`score.js`) drives both picture and sound.
- All-new cast and sets.

## The brief written from the prompt

- **Format:** 4:00, 16:9, 1920×1080, 24 fps. 80 BPM, 80 bars of 3 s, every shot on the bar grid.
- **Shape:** tender memory. Gentle humour, no villain, no big drop, warm ending.
- **Story:** Nana needs four fruits for her autumn pie. Arlo and Biscuit find apples, blackberries and plums. On Windy Hill, Arlo leaves the last golden pear for a mother bird and her chicks. That night three taps at the window bring one pear back.
- **Look:** painterly storybook. Scenery is painted once into cached layers with a parallax camera; characters are drawn live and lit per scene (dawn, day, gold, rain, dusk, fire).
- **Sound:** fingerpicked guitar, wooden flute, music box, pizzicato, soft pads, foley and ambience, all synthesized. Narrator: Kokoro `af_heart`, rate 150, about 30 short lines.
- **Picture makes music:** apples land on melody notes, stepping-stone hops are plucked notes, raindrops are music-box notes, the window taps are in the score.

## Shot list (bars)

| Bars | Scene |
|---|---|
| 0-7 | Dawn over the village, title |
| 7-11 | Bedroom: Biscuit wakes Arlo |
| 11-18 | Nana's yard and the list of four fruits |
| 18-26 | Village lane: baker, ducks |
| 26-35 | Orchard: the tree bump, apples |
| 35-43 | Blackberry hedge and the hedgehog |
| 43-52 | Stream: stepping stones, plums, the splash |
| 52-58 | Rain under the oak, rainbow |
| 58-67 | Windy Hill: the pear and the nest |
| 67-72 | Sunset walk home |
| 72-80 | Kitchen, the taps, asleep by the fire, the cottage at night |

## Build order

1. Lock the narration (`lines.js`), then the timeline (`score.js`).
2. Build the painting kit (`paint.js`) and the rigs (`cast.js`), checked on still frames.
3. Build the scenes in three files, checking stills of each.
4. Synthesize the soundtrack, measure each stem, balance, master to about -15 LUFS.
5. Render, mux, then verify sync at the marked sounds.

## Main fixes made while reviewing

- Grass showing as rectangles in the lane; a stream that looked like a lake; floating berries.
- The baker hidden behind the awning; arms crossing faces; the dog covering Arlo's face in bed.
- A worried brow that read as angry; a clipped oak crown; "The End" overlapping the cottage.
- Music too quiet under the voice (rebalanced by stem levels, since the model cannot hear).
