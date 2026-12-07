# Site audio

Every sound the site can play. Names match `lib/audio/sounds.ts`; paths are set in
`assets.ts` under `audio`. Use MP3, trimmed tight, normalised so nothing is jarringly loud
(per-sound mix levels live in `volumes` in `lib/audio/sounds.ts`).

A missing file is fine: the server only sends paths that exist to the browser, so that
sound is simply silent. Nothing is requested, nothing is logged.

| Name          | File               | Status  | What it is for                                                           |
| ------------- | ------------------ | ------- | ------------------------------------------------------------------------ |
| `game`        | `game-bg.mp3`      | present | Timeline game music. Loops; crossfades in while game mode is on.         |
| `gameOver`    | `game-over.mp3`    | present | Stinger as the bear is carried off. Plays once over the ducked music.    |
| `hover`       | `tile-hover.mp3`   | present | Pointer enters a button or link (not timeline tiles or the game switch). |
| `click`       | `tile-click.mp3`   | present | A timeline tile's "More" opens or closes.                                |
| `planetClick` | `planet-click.mp3` | present | Earth or a moon is clicked.                                              |
| `gameJump`    | `game-jump.mp3`    | present | The bear jumps.                                                          |
| `woosh`       | `woosh.mp3`        | present | Camera zooms in to, or back out from, Earth or a moon.                   |
| `grass`       | `grass.mp3`        | present | The timeline opens and the branch starts to grow.                        |
