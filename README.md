# Cycle Receipt

A finite graph-editing diagnostic and interactive receipt desk related to Vadhan and Zhang's rotated-Laplacian work.

[Application](https://harsh23kashyap.github.io/cycle-receipt/) · [Paper](https://arxiv.org/abs/2607.11333v1) · [Findings](FINDINGS.md) · [Prospective protocol](PROTOCOL.md)

Thirty authored examples, exhaustive collector plus independent edge-subset oracle. The printed proper-support deletion bound fails in 16 examples. Boundary-aware accounting holds in all 30. This tests Proposition 3.2's interpretation, not the paper's main spectral theorem. See FINDINGS for scope and a rational witness.

Python 3.12 or newer and Node 24. No dependencies or model downloads.

```sh
python verify_release.py
python study.py results/recheck
python check.py results/recheck
python -m http.server 4617 --directory website
```

`results/first` and `results/fresh` are retained scientific collections. `FREEZE.json` seals the protocol/input/programs before outcomes. `publication-manifest.json` seals the four runtime files. `WEBSITE_RELEASE.json` binds the Pages artifact to committed served bodies. GitHub Actions verifies evidence before publication. Browser interaction and manual coverage gaps are documented in FINDINGS; verification does not imply a complete accessibility audit.

Original program and authored data: MIT. Paper remains attributed and is linked rather than redistributed. No external assets or fonts are bundled.
