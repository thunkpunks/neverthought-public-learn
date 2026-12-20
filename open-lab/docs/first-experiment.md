# Your first Onset/Offset experiment

**Question:** Does the same offset imply the same onset, or the same response to a transformation?

Open [the motif instrument](../web/motif.html). It runs in your browser using retained synthetic recordings. Audio begins when you use the player's play control. You can perform the experiment without listening; the measured values come from PCM samples, not from your auditory judgment.

## 1. Compare A and C

Select **A**, set both detectors to **2.5%**, and choose **Original excerpt**. The measured event is at 630 ms and the cue at 600 ms: a 30 ms gap.

Select **C** with the same settings. The event is at 600 ms and the cue at 570 ms: again a 30 ms gap.

Record what changed and what did not. The gap does not uniquely determine the event's absolute position without the cue coordinate.

## 2. Apply one intervention

Choose **Snap event to a 120-tick grid**. Compare A and C again. A's gap becomes zero; C's remains 30 ms. The original gaps alone do not predict the response to this event-only intervention.

Every selection applies one operation to the original excerpt. Operations do not accumulate across selections. The browser shifts PCM samples; it does not reencode MIDI. The original MIDI readback stays separately identified.

## 3. Change the observer

Restore **Original excerpt** and select **F**. Keep the cue detector at **2.5%**. Change only the event detector from **2.5%** to **50%**.

The PCM source stays fixed while the measured event onset changes. This isolates a change in the event observer. It establishes a detector effect under these conditions, not a change in the beginning of a physical process or in human perception.

The threshold uses the entire available excerpt's channel peak. It is a retrospective detector. An assigned timestamp does not establish that an online observer could have known that answer at the assigned time.

## 4. Keep a record

Export the run JSON. Change one setting and export again. Retain both records. Each export identifies its source, observation window, detector, intervention, programmed values, measured values and limits. If a digest cannot be computed in the browser, the export marks it unavailable.

Before sharing, explain:

- The question you tried to answer.
- The single changed setting and retained controls.
- Your expected result and the observed result.
- The exact source/adapter version and exported records.
- What your result supports and what remains unresolved.

This is an open-book exercise: the expected outcomes are visible. A blind participant study needs a separately designed protocol and materials that do not expose its answer.

## Reproduce the original audit

From the downloaded source package, with Python 3.10 or later:

```bash
python3 experiments/run.py
```

This checks the selected archived source and fixture identities, runs the retained audit and writes a new run directory. `LOCAL_CONFORMANCE_PASS` means agreement with the frozen synthetic fixture under its declared rules. It does not establish independent acquisition, external authority or a perceptual effect.

For the adapter checks, with Node.js 18 or later:

```bash
node experiments/check-motif.cjs
```

See [the experiment documentation](../experiments/README.md) for the full case table, source relationships and reproduction commands. See [the grammar guide](grammars.md) for the export profile.
