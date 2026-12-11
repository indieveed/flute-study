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

## Tuner mode

### Practice goal

A flute player can play a note, see its fingering, and tell at a glance whether it is flat, sharp, or in tune. The same view supports playing a sequence of notes and holding a single practice target. The player chooses the A4 reference to match their ensemble.

### Follow and Stay

Entering Tuner requests microphone access and starts in **Follow** once access is granted. Identify the nearest note using the selected reference pitch. Once a new note is steady, update the selected piano key, 3D flute, thumb view, and fingering chart together. Keep the existing fingering choices available.

One click on **Stay** holds the note currently displayed as the practice target. For example, a player who sees G4 can click Stay and adjust their pitch against G4. Selecting another piano key changes the target. One click on Follow resumes automatic selection. Both modes use the same meter in the same position.

### Meter and calibration

Place a shallow arc inside the existing flute viewport, above the keywork. Label the left end **Flat** and the right end **Sharp**. A triangular pointer moves against a fixed diamond at zero. Center the reading beneath the arc’s zero mark, for example “12 cents flat.” Show “Listening…” in the same spot between notes. Keep the existing hand colors for fingering. Enabling the tuner should preserve the positions of the flute, fingering dock, and keyboard. Anchor the arc to the viewport during rotation and zoom. Keep the Tuner button anchored in the upper-right corner in both states. Place Follow / Stay and the reference control beside it on wider screens and directly below it on phones. Fit the arc between the note and the controls, with ♭ and ♯ as compact endpoint labels on narrow screens.

Span −50 to +50 cents. Show **In tune** from −5 through +5 cents, with the pointer continuing to track small changes. In Stay, measure the full deviation from the target. If the deviation exceeds the scale, pin the pointer to the appropriate end, show an outward arrow, and report the full difference in text.

Place the A4 reference control beside Follow / Stay. Default to 440 Hz, accept 415–466 Hz in whole-hertz steps, and allow direct number entry. Recalculate the reading immediately after a valid change. Remember the reference on this device for the next session.

### Listening and recovery

- Aim for a reading within about 200 ms of a steady note. Avoid switching fingerings on breathy attacks and brief fluctuations at a note boundary.
- During a breath or silence, clear the pointer and tuning reading. Keep the arc and last fingering visible.
- In Follow, a detected pitch outside C4–C7 gets its own pitch readout and an “Outside fingering range” message. Keep the last available fingering visible with its own note label.
- If microphone access is denied or interrupted, explain the issue and offer a retry. The keyboard and fingerings remain available. Release the microphone when the player leaves Tuner.

### Operating assumptions

The tuner serves one player on their own device. Process microphone audio locally and discard it after analysis. Recording and playback of microphone input are outside the feature scope. The existing project maintainer can distribute the tuner with the static page and its offline assets. Provide the controls, tuning feedback, and recovery messages in English, German, and Italian.

### Tuner decision log

| Decision | Alternative considered | Reason |
| --- | --- | --- |
| Default to Follow and offer Stay in one click | Always follow the detected pitch or always tune to a keyboard selection | A player can move through a phrase and then hold a note for focused practice. |
| Place the meter inside the flute viewport | Place a dedicated tuner panel above the flute | The model and pitch feedback fit in the same field of view, including on a phone. |
| Use a shallow arc above the keywork | Place two converging markers below the flute | The longer scale makes small pitch changes visible from a music stand. |

### Verification

Use known tones at A4 references of 440 and 442 Hz. Check the center, both edges of the in-tune band, and flat and sharp readings. In Stay, sound B♭4 against an A4 target and verify an outward arrow and a reading of about 100 cents sharp. Change the reference while a tone is sounding and reopen the page to check persistence.

Use flute recordings to check breathy attacks, gaps, octave changes, and steady pitches near a note boundary. Verify prompt feedback without fingering flicker. Exercise the C4 and C7 endpoints and out-of-range labeling. Switch from Follow to Stay during a sustained note, select a new target on the keyboard, and return to Follow.

Check microphone denial, interruption, retry, and release on exit. Reopen offline after a complete load. Check the readout in all three languages and inspect the arc on a phone while rotating and zooming the flute.
