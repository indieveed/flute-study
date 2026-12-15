# Flute Study

[Open Flute Study](https://indieveed.github.io/flute-study/) to explore 81 fingerings for all 37 notes from **C4 through C7** on a C-foot concert flute. Pick a note on the piano keyboard to hear it, see it on the staff, and watch the keys move on a rotatable 3D flute.

![Flute Study showing the B♭4 lever fingering on the 3D flute, with three fingering diagrams, the piano keyboard, and staff notation.](docs/flute-study.png)

## Try it

Select **B♭4** on the keyboard. Compare the standard fingering with **Thumb B♭** and **B♭ lever**. Watch which fingers move and read the tips to see when each fingering helps.

- **Listen** to a recorded flute note or play along with a sustained cello drone.
- **Tune** with the microphone. **Follow** tracks the note you play and updates the fingering. **Stay** holds a target pitch so you can check how sharp or flat you are. Audio is analyzed in your browser.
- **Practice in time** with the built-in metronome.

The interface supports English, German, Italian, and Russian. After the first complete load, the app caches its files for offline practice.

## Run locally

Use Node.js 22 (the version used in CI), npm, and Python 3 for the local web server. From the repository root, run

```sh
npm ci
npm start
```

Open [http://127.0.0.1:4173](http://127.0.0.1:4173). The server builds the site once at startup. After editing files, run `npm run build` in another terminal and reload the page.

## Test and deploy

- `node --test` runs the fingering, pitch detection and metronome tests.
- `npm run build` bundles the static site into `dist/`. Serve it over HTTPS or on localhost to enable microphone access and offline caching.
- On pushes to `main`, the [GitHub Pages workflow](.github/workflows/pages.yml) runs the tests, builds the site, and deploys `dist/`.

## Fingerings and credits

The app bundles a [snapshot](src/data/fingerings.json) of [Flute Data](https://github.com/indieveed/flute-data) under its [MIT license](public/assets/flute-data-LICENSE.txt). Select **Source** to open the historical method at the page for the current fingering. The practice tips distinguish trills, harmonics and other special passages. The chart and translations work offline. The scanned methods require a connection.

### Update the snapshot

A regular build needs only this repository. For a data update, clone `indieveed/flute-data` alongside this checkout or fetch its latest tags. Choose a reviewed tag and run

```sh
npm run sync:fingerings -- v0.1.0
node --test
npm run build
```

Pass the path to another local clone after the tag if needed. The sync command copies the JSON and license from the tagged commit, ignoring uncommitted changes in the data checkout. Review and commit both files together. Make corrections upstream in Flute Data.

### Other credits

The 3D model adapts [Grab3D’s concert flute](https://grab3d.com/models/music/flute/) (CC0). See [DESIGN.md](DESIGN.md) for the design decisions and model adaptations.

The code is available under the [MIT License](LICENSE). The University of Iowa recordings have separate credits and usage terms for [Sonja Feig’s flute samples](public/assets/flute-recording.txt) and [Yoo-Jung Chang’s cello samples](public/assets/cello-recording.txt).
