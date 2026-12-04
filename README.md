# ARCUS アーカス

ARCUS is a retro starfighter cockpit built with React and animated Canvas 2D instruments. A wireframe globe turns under the navigation scope, an oscilloscope sweeps across the top of the deck, and a CRT overlay adds scanlines and phosphor glow. The flight plan, avionics and survey fleet use fictional data.

**[Open the live cockpit](https://jmann1111.github.io/arcus-cockpit/)** · **[Download the offline cockpit](https://github.com/jmann1111/arcus-cockpit/releases/latest/download/ARCUS.html)**

![ARCUS instrument deck with a central wireframe globe, navigation scope and spectrum display](docs/flight-deck.png)

## Fly the deck

Drag any unlocked instrument to move it. The four-dot control shows its handles for scale, spin and tilt. Right-click an instrument to enter exact values, or double-click to minimize it. Press **⌘Z** or **Ctrl+Z** to undo a change.

The padlock holds the instruments in place. The browser remembers your arrangement. **Save** downloads the layout as JSON and **Load** restores it. The deck scales as a whole with the window, preserving each instrument’s position and perspective. Right-click a panel and choose **Reset All** to return it to its original position, scale, and tilt.

The spectrum and waveform animate without input. Click **♪ OFF** to drive them with audio. Your browser will ask you to select a source. Audio analysis runs locally. Click the music control again to stop capture.

## Run from source

Install Node.js 22.12 or later, then run these commands in the project directory.

```sh
npm ci
npm run dev
```

Open the URL Vite prints. Use `npm run lint` to check the source. Use `npm run build` to generate the website in `dist/` and the single-file cockpit in `dist/ARCUS.html`. You can double-click that HTML file to run it offline. The instruments, fonts and effects are bundled inside.

## Find the effect you want to change

| What you see | Where to look |
| --- | --- |
| Startup sequence, starfield and shooting stars | [Boot.jsx](src/components/Boot.jsx) and [App.jsx](src/App.jsx) |
| Phosphor wash, glass reflections and CRT scanlines | [CRTOverlay.jsx](src/components/CRTOverlay.jsx) |
| Rotating globe, navigation scope, waveform and level meters | [Instrument renderers](src/displays/) |
| Fictional telemetry and reference layout | [MainLayout.jsx](src/components/MainLayout.jsx) and [cockpit-defaults.js](src/state/cockpit-defaults.js) |
| Drag, tilt, resize, undo and JSON layouts | [Widget.jsx](src/components/Widget.jsx) and [layout.js](src/state/layout.js) |
| Frequency analysis, waveform samples and beat detection | [AudioEngine.js](src/audio/AudioEngine.js) |

The [Pages workflow](.github/workflows/pages.yml) builds and publishes the cockpit when changes reach `main`. Vite collects dependency notices in `dist/third-party-notices.md`, and the portable page embeds those notices. The Space Mono and Noto Sans JP font licenses are in [fonts/](fonts/).
