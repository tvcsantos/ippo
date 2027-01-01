# Introduction video

These files make [`ippo-intro.mp4`](../ippo-intro.mp4), a 50-second introduction to Ippo. The pictures are drawn in a browser page, one frame at a time, and the sound is generated in code.

| File          | What it does                                            |
| ------------- | ------------------------------------------------------- |
| `cues.js`     | The times that the pictures and the sound share         |
| `scene.js`    | Every scene, including all the text                     |
| `audio.mjs`   | The music and the sounds                                |
| `images/`     | Screenshots of the app that appear in the video         |
| `capture.mjs` | Takes those screenshots again                           |
| `render.mjs`  | Makes the video, plays a preview or saves single stills |

## Make the video

You need the [project set up](../../README.md#set-up-the-project), Playwright's Chromium (`npx playwright install chromium`) and [FFmpeg](https://ffmpeg.org). Run this from the project's main folder:

```bash
node promo/source/render.mjs
```

It replaces `promo/ippo-intro.mp4`. To watch your changes before that, without sound, use `node promo/source/render.mjs preview`.

## Update the screenshots

When the app looks different, build and serve it:

```bash
npm run build
npm run preview
```

Then, in another terminal, take the screenshots from the address it prints:

```bash
node promo/source/capture.mjs http://localhost:4173/
```

The script follows the first Rust lesson. If that lesson changes, update the answers in `capture.mjs` and the places where a finger taps in `scene.js`.
