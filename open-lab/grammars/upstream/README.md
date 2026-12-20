# Crossing grammar, version 0.3.0 (proposed)

The vocabulary and rules risk.neverthought.org already uses, gathered in one file
([`grammar.v0.json`](grammar.v0.json)) so a person or an agent can read them in one place and later reuse them.

**What it is.** A description, not a new claim. Every verdict set, noun, production and rule points to the code,
register entry or test it comes from, and `tests/grammar.test.ts` fails if the grammar and its sources drift apart:
a verdict set that no longer matches the code, a reference to a claim or non-claim that does not exist, or an entry
marked *tested* that cites a claim that is only *proposed*.

**What it is not.** A finished grammar for creative actuarial research. It is a grammar of *admission*: how a crossing
is declared, checked, labelled and refused. Its generative half, where new consequence structure is proposed, is
listed under `open` with what would earn each entry, and drafted under `generative` (version 0.3.0). None is earned
yet.

**Proposed additions (XS-1).** The verdict set `route_status` and the production `P-ROUTE` record what happened to
work after a HOLD, defaulting to UNOBSERVED, and join crossings at different providers only by a declared
`workload_ref`. Both are a proposed representation, not a built capability: only a runtime event record would
establish a route, and no runtime here emits one. They were added because the synthetic cross-provider displacement case (`src/lib/displacement.ts`,
`tests/displacement-path.test.ts`) needs a relation the grammar could not express. Version stays 0.3.0: the sentence
form is unchanged.

**What it contains.**

- *Verdict sets*: the closed sets of outcomes the site uses, the same in every substrate (gate, reconstruction,
  perception). The repository's most transferable part.
- *Nouns* and *productions*: crossing, class, evidence, determination, oracle, chain; declare, decide, mutate,
  compose, reconstruct, preregister, label, accumulate, walk. The crossing is the unit of warrant; the chain (a walk,
  a delegation chain, a feedback cycle) is the unit of consequence. Version 0.2.0 adds the chain without changing
  what a crossing means.
- *Rules*: the well-formedness constraints, each sourced to a non-claim, a test or the code that enforces it. R-COMMON-MODE
  (steps are not independent until their warrant sources are checked) and R-ATTRIBUTION (consequence is attributed to a
  step or a chain only on a test that can tell them apart) were added in 0.2.0.
- *Laws*: tested properties of the productions. The first, L-UNION, says two mutations hold for the union of their
  reasons. A census of the battery found it false (12 of 243 pairs), the defect was fixed as ADV-F6, and the law is
  now a test (`tests/composition.test.ts`, C-121). Its consequence: composing mutations on the gate generates no new
  structure, so that is not where a generative grammar will come from.
- *Borrowed terms*: the twelve actuarial terms the method page maps, each with what it is, what it is not, and where
  the resemblance stops.
- *Registers* (added in 0.3.0): five roles a sentence about a crossing plays. **Deictic** anchors it (who, when,
  where, which statement, which class version); **ludic** earns it (play under rules fixed before play: batteries,
  sealed directions, the desk); **fugal** carries it across substrates (what is kept, where the resemblance stops);
  **actuarial** weighs it (paths, clocks, reversibility, bearer, an unpriced reserve); **aporetic** bounds it (HOLD
  with reasons, structure untested, ceiling, non-claims). Ludic and fugal were present in the repository but unnamed.
- *Sentence form*: a template for a sentence about a crossing that keeps its anchors, ceiling and stops attached.
  Version 0.3.0 rewrites it in the five registers (anchored first, weighed next, bounded last), lists every slot with
  its source or, where nothing fills it yet (substrates, invariants, resemblance stops, bearer, reserve), why not, and
  keeps the 0.2.0 form under `previous`. A slot that cannot be filled is written UNAVAILABLE, never left out.
- *Generative* (draft, added in 0.3.0): the counterpart for creative actuarial research, a *conjecture* sentence
  that proposes consequence structure no class has. It starts from an aporetic seed (a HOLD, challenged structure, a
  resemblance stop), carries structure across substrates, sets an unpriced reserve, and is sealed before a reveal and
  graded against a stratum-blind baseline. Proposed paths enter a class only as a new class version that passes
  admission. It fills O-GENERATE, O-RESERVE, O-COMMON-MODE, O-TRANSFER and O-COHERENCE (local consistency does not imply
  global coherence: every step admitted, the chain impossible), and has no instances: on the record so
  far (D7, D9) the fixed formula ranks better than an agent.

**Executable.** `src/lib/grammar/` parses, renders and validates sentences of both forms, reading every slot,
register, verdict set and rule id from this file. It rejects omitted, unknown or empty slots (a slot that cannot be
filled is written UNAVAILABLE), registers out of order, missing anchors (deictic collapse), values outside the verdict
sets, a HOLD without reasons or resolutions, structure marked supported with no passed structural test, prices,
scores and sums, quotes above their ceiling or citing claims that do not exist, rules fixed after play, conjectures
sealed at or after the reveal or graded before it, conjectures without a seed, tested conjectures without a baseline
or with a lower bound at or below 0, and independence claimed under shared warrant sources. It checks what a
sentence says, not whether it is true; the price, sum and independence checks are lexical. `tests/grammar-core.test.ts`
builds one sentence to break each rule.

**Why it lives here.** Its rules point back to this repository's registers, and the tests that would earn its open
entries belong in this repository's preregistration sequence. It is kept self-contained (no code, no imports from the
site) so it can be split out with its history once both conditions under `extraction` hold.

**Licence.** Content of this folder is licensed under CC BY 4.0, as set out in `LICENSE-CONTENT.md` at the repository
root. Copyright Mebs Loghdey.
