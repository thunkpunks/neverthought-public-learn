# Grammars and records

This release contains two different things: selected **upstream grammar snapshots** and the **bounded motif export profile** implemented by the browser adapter. Their names and version numbers are intentionally separate. No automatic interoperability between them is claimed.

## Start with the motif record

The executable browser exports `neverthought.motif.run.v0.1`. Its schema is [motif-run.schema.json](../grammars/motif-run.schema.json), and [motif-run.example.json](../grammars/motif-run.example.json) is generated from the adapter's A fixture with fixed example identifiers and time.

| Field | Purpose |
| --- | --- |
| `schema`, `adapter_version`, `experiment` | Identify this bounded format and implementation. |
| `run_id`, `recorded_at` | Identify the exported run and when it was recorded. The time is not an independently attested timestamp. |
| `fixture` | Retain original source commit and artifact identities, including the declared source operation. |
| `observation_rule` | Declare the first-hit predicate, thresholds, clock, origin and available window. |
| `intervention` | Record the one adapter operation and its sample shifts. |
| `programmed` | Record intended event/cue coordinates after that operation. |
| `measured` | Record the positions actually detected from the PCM. A missing hit remains `null`. |
| `derived_wav` | Identify the exported PCM when its digest is available; preserve `UNAVAILABLE` otherwise. |
| `footing` | Identify synthetic acquisition, observer and unestablished independence. |
| `standing` | Retain the local scope and unresolved external authority; physical and perceptual effects remain untested. |
| `limits` | Carry the interpretive limits with the exported values. |

The profile separates observations, source evidence and standing. It does not manufacture an authorization record: `external_authority` remains `NOT_ASSESSED`. Its recording timestamp is separate from assigned sample coordinates. No real-world validity interval is invented for the synthetic observation.

The Python audit exports a separate `neverthought.motif.audit.v0.1` conformance record. Do not feed it into the browser schema without an explicit adapter. Neither format is a native WTR admission request.

## The retained crossing grammar

`grammars/upstream/grammar.v0.json` declares **nt-crossing-grammar, version 0.3.0, proposed**. The filename is historical. It describes verdict sets, nouns, productions, rules, sentence forms, borrowed terms and open generative proposals. It is a grammar of admission with a proposed generative extension.

The original README is retained alongside it. It describes an upstream parser, validator and tests. Those descriptions are historical source context. This kit does not include that complete runtime or claim to have rerun the referenced suite. References inside the snapshot keep their original repository-relative meaning and are not all included dependencies.

### Registers in that snapshot

| Register | Role in a sentence about a crossing |
| --- | --- |
| **Deictic** | Anchor who, when, where, which statement and which class version. |
| **Ludic** | State the rules under which the test or play earns its result. |
| **Fugal** | Describe what is carried across representations and where the resemblance stops. |
| **Actuarial** | Attend to paths, clocks, reversibility and the bearer of consequences. |
| **Aporetic** | Retain unresolved conditions, claim limits and reasons to withhold promotion. |

The verified v0.3.0 snapshot has **five registers**. Programme discussions also use a commissive register for undertaking commitments; it is not a sixth implemented register in this snapshot. The Five-F vocabulary—Facts, Frames, Flows, Folds and Field—is an orientation for asking questions, not an executable part of this packaged grammar. Contributors must identify a proposed extension as such rather than silently adding it to the source format.

## Field Syntax Unit

The retained `field-syntax-unit.schema.json` is a **candidate schema**. It names stimulus, frame, warrant, transformation, delta, residue, valid time, record time and a claim ceiling. The accompanying registry marks FSU-001 `BUILDABLE_CANDIDATE` and `SCHEMA_ONLY`.

Schema validity establishes conformance to those structural requirements. It does not establish that the observations are adequate, the authority is legitimate or the claimed transformation preserves meaning.

## About {<[con]>}_CERN

The sigil is an orientation for the wider programme's concern with consequential inquiry. This release does not parse the sigil as a universal programming language or establish that each character is a necessary primitive. The executable entry point is the motif, with explicit fields and scope.

## Extend a format deliberately

Keep source identities, scope and missing values explicit. Version a changed profile, provide an example and state which consumer actually reads it. When adding a field, include a pair of cases whose relevant answers differ and show why the existing record cannot express that difference. A shared label does not establish compatibility between runtimes.
