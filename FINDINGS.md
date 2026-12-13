# Cycle Receipt: proper-support boundary accounting

Study: Salil Vadhan and Jiyu Zhang, *Finding Nearly-Periodic Components in Digraphs and Markov Chains from the Spectrum of Rotated Laplacian Matrices*, arXiv2607.11333v1, https://arxiv.org/abs/2607.11333v1 . All43pages read, selected formulas independently inspected in rendered pages8,9,24. No author implementation was acquired; this is an independently implemented finite diagnostic.

## Result

Protocol/input/collector/checker were frozen at private execution commit55c6970 before scoring. The30 authored fixed-support examples cover periods2–6, each boundary edge weight0/1/3, shortcut weight0/2. All cycle edges weigh4. The printed upper bound in Proposition3.2 fails on16/30; the elementary boundary-aware upper bound holds on30/30. Failures are the positive-boundary cases at periods2–5; all period6 and zero-boundary controls pass. These are exact finite comparisons, not an estimated failure rate for natural graphs.

ExampleC03: directed four-cycle, edgeweights4, period2, one outside vertex joined both ways to vertex0 with weight1 each. Volume34. Minimum periodicity ratio2/34=0.0588235294; minimum deletion weight2 gives deletionratio2/34. Printed upper bound P/(2sin(pi/2))=1/34=0.0294117647. Removing both boundary edges leaves the strongly connected periodic four-cycle. The support contains both phase classes. The entire original graph is strongly connected when boundary weight is positive, so this example does not rely on disconnected input.

## Edgewise extension

For any fixed phase labels with proper supportS, let C be boundary edge weight, J the weighted internal root-chord discrepancy, W internal bad-edge weight, and V=Vol(S). P=(C+J)/V, while deleting C+W isolates a p-periodic subgraph. With s=2sin(pi/p), J≥sW. Therefore this receipt costs at most C+J/s; uniformly its normalized cost is at most P/min(1,s). Minimizing P gives the corresponding existence upper bound under the paper's phase-partition interpretation. No claim is made that the minimizer of P minimizes deletion cost for arbitrary graphs. In this suite both minima have a common natural-cycle witness, independently checked.

The paper's proof onp9 recognizes boundary discrepancy1 in the lower-bound argument but then uses ≥2sin(pi/p) for every error edge in the upper-bound argument. This source-version diagnostic identifies the resulting proper-support mismatch. It is not an author-confirmed erratum and says nothing about validity of the main higher-order spectral theorem. The paper already develops spectral algorithms and higher-order Cheeger guarantees; this project does not claim those as its contribution. The potential full-support/global-support/rounding/projection questions are outside the scored study.

## Verification

Collector:50,892 assignments after pinning global phase. Independent checker:300,480 unrestricted phase assignments,3,672 deletion subsets, modular propagation without collector imports. The checker reconstructs minima and both bounds and checks the natural strongly connected cycle witness. Both first and fresh executions pass. Two JSON output files are byte-identical across runs. All frozen files retain their SHA256 values. Floating-point root calculations use1e-10 tolerance; C03 also has the exact rational witness above. Stdlib only, no model/API calls.

## Application and limits

The website presents a cyclic-workflow edge-removal receipt, interactive graph, opt-in finite lap,30 selectors, exact saved costs, source-linked export and local review notes. It is an authored process illustration, not a real workflow dataset or a sampled Markov-chain run. No scalability, real-world latency, learned detector improvement, global-support optimum or population inference is claimed. The useful next step is a separate scalable phase search with boundary costs retained, evaluated on an independently selected dataset.

Native checks cover all30 selector IDs, representative numerical receipts, allfive disclosures, trace start/static step/natural stop, local note save/cancel/reload, actual exportedC30 source+note equality,320px phone repair, desktop/dark/larger type and404/retry. Manual spoken-reader, OS reduced-motion emulation,200%zoom, full contrast/axe and print testing remain unperformed. Performance is reported only if an external measurement is available. No outreach sent; the author's qualified contact route remains in the private identity record.
