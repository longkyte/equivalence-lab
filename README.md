# Equivalence Lab

**Design the agreement rule before you deploy the Intelligent Contract.**

Live demo: https://longkyte.github.io/equivalence-lab/

Most subjective contracts fail before deployment: the question is vague, the evidence is not fetchable, or the equivalence rule lets materially different verdicts settle. Equivalence Lab turns those hidden choices into a visible design surface for GenLayer builders.

## What it does

- Four starter templates: grant milestones, prediction resolution, content moderation, and web fact checks.
- A consensus-readiness score that flags missing evidence, vague criteria, unsafe score tolerance, extreme thresholds, and tied validator counts.
- Live equivalence test vectors showing exactly when a leader and validator agree under GenLayer's Equivalence Principle.
- One-click generation of a deployable Python Intelligent Contract using `gl.nondet.web.render`, `gl.nondet.exec_prompt`, and `gl.vm.run_nondet`, with copy and `.py` download.

## Why GenLayer

Deterministic contracts cannot judge whether a milestone shipped or a claim is supported by a web page. GenLayer validators independently fetch evidence and run an LLM; the leader proposes a verdict and the round settles only when validators reach an equivalent decision. Equivalence Lab helps builders specify that equivalence — same decision, bounded score distance, hard observable criteria — before spending a deployment round discovering ambiguity.

## Quick start

No build step:

```bash
python3 -m http.server 8000
# open http://localhost:8000
node check.js
```

Paste the generated contract into GenLayer Studio, deploy it, then call `judge(case_id, evidence_url)` and read the stored verdict with `get_verdict(case_id)`.

## License

MIT — see [LICENSE](LICENSE).
