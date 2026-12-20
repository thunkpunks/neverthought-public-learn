# Contribute an experiment

You can contribute without adopting Neverthought's wider vocabulary. Make a bounded claim and provide enough material for another person to inspect it.

## Useful contributions

- Reproduce a disclosed baseline on another platform.
- Change one condition and show a consequential difference.
- Find a case the current grammar cannot express adequately.
- Show that a simpler implementation produces the same justified result.
- Add a representation or observation procedure with explicit units, limits and readback.
- Correct a claim, a dependency or a reported result.

## A first contribution

1. Open the motif instrument and select A and C. Save the unmodified run.
2. Apply event-only quantisation and save the changed run.
3. State the question, the one intended intervention and any other changes you made.
4. Keep the exported files unchanged. Write your interpretation separately.
5. Include the source release, platform, observer settings, expected result, observed result and what would falsify your interpretation.

For onset, compare thresholds on the same disclosed fixture. Do not describe an automatic detector measurement as a listening study.

## Where to share

Use the [public issue tracker](https://github.com/thunkpunks/neverthought-public-learn/issues/new) for a reproducible finding, or fork [the source repository](https://github.com/thunkpunks/neverthought-public-learn) and submit a pull request containing the smallest relevant files under `open-lab/`. A contribution is a proposal for review, not an automatically accepted scientific result.

After cloning the repository, enter `open-lab/` before running the commands in this guide. The existing parent website and the toolkit are separate build targets.

Use this issue outline:

```text
Question:
Source release / commit:
Original case and run:
One declared change:
Observation procedure and units:
Expected result:
Observed result:
Files or reproduction command:
Shared dependencies / independence limits:
What this supports:
What remains unresolved:
```

The disclosed A–F fixtures are open-book. If you used the expected results, say so. Two processes or agents are not independent witnesses merely because there are two of them. Identify shared artifacts, code, calibration and evaluation assumptions that matter to your claim.

## Source contributions

Keep changes bounded. Preserve original source notices and file provenance. Explain how your change alters behavior and how you checked it. Add a meaningful regression case for a repaired failure. Avoid tests that merely repeat the implementation.

Do not silently rewrite historical run records. Add a correction that identifies its predecessor. Preserve an unsuccessful first run when it is relevant to the report.

By contributing, you agree that your contribution is provided under the applicable existing project licence: Apache-2.0 for code and CC BY 4.0 for documentation, schemas and experimental content. Include notices for any third-party material you are entitled to contribute. This project does not require assignment of copyright.

## Review

Review asks whether the claim is clear, the source is identifiable, the intervention and observation are distinguished, the result is reproducible at its declared scope, and the limitations are accurate. Maintainer acceptance does not establish independent validation or external authority.

We welcome disagreement supported by a concrete case. Keep discussion focused on the claim, evidence and method; do not include private participant information or credentials in public submissions.

