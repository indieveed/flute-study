# 3D flute fingering guide

## Practice goal

A learner with a modern silver concert flute picks a note on a piano keyboard, sees where each finger goes, and copies the fingering on their own instrument. They can do this without already knowing the names of the flute keys.

## Practice view

Place a realistic 3D flute above the piano keyboard. Start from the player's viewpoint. Let the learner rotate the instrument and return to that viewpoint. Keep a small rear view of the thumb keys visible so the learner can check the left thumb while looking at the main fingering.

Clicking or tapping a piano key selects one pitch and octave. Mark each C with its octave number. Keep the selected key visibly marked and display the note name above the keyboard, including both spellings for a black key, such as **F♯4 / G♭4**.

Lower and highlight the flute keys the learner presses. Place finger labels beside the instrument and point them to the precise contact surfaces. Show linked pads moving where appropriate, reserving highlights for the places the learner touches. Both views show the same fingering.

Hold the selection until the learner picks another note. Keep the camera steady across changes so the learner can see which fingers move. When two successive pitches share a fingering, keep the keys in position, update the selected pitch, and show a short register cue appropriate to that transition.

## Working assumptions

- The first version covers one standard fingering per chromatic pitch from C4 through C7 on a C-foot concert flute.
- The guide runs in a browser for individual practice. Note changes should feel immediate once the model has loaded. The keyboard, fingering data, and model should work offline after the first complete load.
- Practice requires no account or personal data. Keep the fingering chart in one editable resource so a maintainer can correct a note independently of the model geometry.
- Alternate fingerings, playback, and quizzes are outside the first version.

## Decision log

| Decision | Alternative considered | Reason |
| --- | --- | --- |
| Adapt an existing realistic 3D flute | Model the instrument from scratch | Reuse saves modelling time while giving the learner a recognisable instrument. |
| Use finger labels and highlighted contact surfaces | Show 3D hands | Hands could obscure the keys the learner needs to find. |
| Select a pitch on a piano keyboard | Select notes on a sequencer grid | The learner wants to look up one note at a time. |
| Include a small rear thumb view | Rely on manual rotation for each thumb check | The learner can check the thumb and the other fingers together. |

## Asset selection and verification

The specific model and published fingering reference are still open. Check the asset licence for adaptation and distribution, confirm its footjoint and key layout match the chart, and inspect its moving parts before committing to it. Fused keywork could erase the expected time savings. Inspect the thumb and little-finger clusters in particular, since adjacent touch points must be distinguishable.

Verify every pitch against the selected reference, then inspect the rendered result for each note. Check that the labels point to the correct surfaces on both views, including after rotation. Exercise an adjacent-note transition and a shared-fingering octave change. Finally, reopen the guide offline after a complete load and select notes across the range.

## Implementation sources

The viewer uses [Grab3D's concert flute](https://grab3d.com/models/music/flute/), released under [CC0](https://creativecommons.org/publicdomain/zero/1.0/). The bundled GLB retains the source instrument and textures. Its keywork has been separated into movable pieces, with adapted touch positions for the G♯ lever, trill levers and low-foot keys. The mechanism is a visual approximation.

The note table uses the basic fingerings from Timothy Reichard's Woodwind Fingering Guide, using the B-natural thumb, the index-finger B♭, and the C-foot high C. [First octave](https://www.wfg.woodwind.org/flute/fl_bas_1.html) · [Second octave](https://www.wfg.woodwind.org/flute/fl_bas_2.html) · [Third octave](https://www.wfg.woodwind.org/flute/fl_bas_3.html)

Run `npm install` and `npm start` to build and serve the guide locally on port 4173. The static production files are written to `dist/`. Offline caching requires localhost or HTTPS.
