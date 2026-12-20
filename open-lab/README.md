# Neverthought Open Lab

**Run an experiment. Change one thing. Keep the evidence.**

Open grammars, a small experimental framework and reproducible Onset / Offset Rosetta motifs for investigating what survives a transformation and what a result can support.

**Release:** 0.1.0 · 20 December 2026 · Experimental reference toolkit.

- [Open the public lab](https://neverthought-open-lab.mebsloghdey.chatgpt.site)
- [Run the onset/offset instrument](https://neverthought-open-lab.mebsloghdey.chatgpt.site/web/motif.html)
- [Download the complete source](https://neverthought-open-lab.mebsloghdey.chatgpt.site/downloads/neverthought-open-lab-0.1.0.zip)

## Start with one question

**If two events have the same offset, do they respond in the same way when we quantise only the event?**

Case A has event tick 504 and reference tick 480. Case C has event tick 480 and reference tick 456. Both have a +24-tick offset. Snap the event to a 120-tick grid: A becomes zero-offset; C retains +24. The reference and the intervention matter.

Then switch to onset. Hold the audio fixture fixed and change its observation threshold. Ask which timestamp the detector assigns, what the signed gap is, and what information was available to make that assignment. The readings are properties of the declared detector and fixture; they are not human-perception results.

## Run locally

The browser instrument is self-contained. After downloading and extracting the source ZIP, open `web/motif.html` in a modern browser. Audio starts only when you choose playback. Use its export control to retain a local run record.

For full archived MIDI/WAV reproduction, use Python 3.10 or later:

```sh
python3 experiments/run.py
```

The runner checks the curated reference material and executes the preserved audit. Its output directory is documented in [the experiment guide](experiments/README.md). Run output is local to your copy.

Read [the first experiment](docs/first-experiment.md), [the framework](docs/framework.md), [the grammar guide](docs/grammars.md) and [the primitives](docs/primitives.md).

## What is in this release

| Part | Purpose |
| --- | --- |
| `web/motif.html` | Explore A–F, observation thresholds and a declared intervention; export a run |
| `experiments/` | Curated original Onset source, frozen MIDI/WAV fixtures, reproduction runner and provenance |
| `grammars/` | Existing source snapshots plus an explicitly versioned newcomer record profile |
| `docs/` | Framework, grammar, primitive definitions, scope and a first experiment |
| `CONTRIBUTING.md` | How to contribute a reproduction, counterexample, adapter or correction |
| `AGENTS.md` | Instructions for an AI agent joining a bounded experiment |
| `tools/build.py` | Build the static public lab and the source archive with Python's standard library |

## What the toolkit establishes

It supports bounded exploration and reproduction of declared experimental cases. Programmed coordinates, rendered signals, measured observations, assessments and permission are separate records. A locally supported claim does not confer external authority.

The eight experiment functions are **Distinction, Footing, Intervention, Crossing, Observation, Discrimination, Standing and Recovery**. They are a working framework, subject to removal tests and counterexamples. No universal minimal basis for meaning is asserted.

The six labels de facto, in silico, in vitro, in vivo, de novo and de jure concern different dimensions of inquiry. This release supplies computational and synthetic reference exercises. It does not claim to have run biological or physical deployment studies.

## Contribute a result

Reproduce a baseline, change one declared condition, retain the original and changed output, and state what the comparison does and does not establish. Failed predictions and simpler adequate implementations are useful contributions. See [CONTRIBUTING.md](CONTRIBUTING.md).

## Licence

Code: **Apache-2.0**. Documentation, schemas and experimental content: **CC BY 4.0**. See [LICENSE](LICENSE), [LICENSE-CONTENT.md](LICENSE-CONTENT.md) and [NOTICE.md](NOTICE.md). The split preserves the source project's licensing. You may inspect, modify, reuse and redistribute the applicable material under those licences.

