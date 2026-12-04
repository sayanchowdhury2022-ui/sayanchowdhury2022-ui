# Benford Lab

**An interactive first-digit field guide · Made by PRIMEX Studio**

Why does 1 lead about 30% of the time in some datasets, while 9 leads less than 5%? More importantly, when should that pattern break? Benford Lab turns a National Statistics Day 2026 team presentation into a browser-based workbench for testing the answer.

![Benford Lab desktop preview: an illustrated first-digit distribution and an interactive chart](benford-lab.webp)

[Download source and tests (.zip)](benford-lab-source.zip) · [Read the analysis code](model.mjs) · [Original team presentation (.pptx, 19 MB)](../Benford%27s%20Law%20PPT%20NSD2026.pptx)

## Three experiments to reproduce

| Experiment | Observation | Interpretation |
| --- | --- | --- |
| Powers of two | 301 of the 1,000 powers from 2⁰ through 2⁹⁹⁹ start with 1, close to the predicted 30.10%. | A deterministic sequence can approximate the reference distribution. |
| Jupiter’s moons | The same 115 semi-major axes give 92 leading 2s in kilometers and 98 leading 1s in miles. | A unit change can move a finite, clustered sample across digit boundaries. That does not contradict scale invariance of the ideal Benford distribution. |
| Perfect squares | Extending 1²–100² to 1²–141² moves leading 1 from 21/100 to 62/141. | All 41 additions are between 10,201 and 19,881. Changing the sampling window is enough to change the result. |

The other presets cover log-spaced values, calendar values, two-dice sums, a bounded range, and assigned IDs. You can paste your own numbers and export the digit distribution as CSV. Custom input is processed locally in the browser.

## The model and its limits

For a nonzero magnitude, let *u* be the fractional part of its base-10 logarithm. The number starts with digit *d* exactly when log₁₀(*d*) ≤ *u* < log₁₀(*d* + 1). If *u* is uniform on [0, 1), the interval’s length gives **P(D = d) = log₁₀(1 + 1/d)**. Uniformity is the condition, not a property of every dataset.

The lab reports mean absolute deviation between observed and expected shares across digits 1–9, in percentage points. This is descriptive, not a p-value or a fraud verdict. Zeros and malformed inputs are reported separately.

Sources: [Benford’s 1938 paper](https://pdodds.w3.uvm.edu/research/papers/others/1938/benford1938a.pdf), [NASA JPL satellite mean elements](https://ssd.jpl.nasa.gov/sats/elem/), [NIST unit conversions](https://www.nist.gov/pml/us-surveyfoot/revised-unit-conversion-factors).

## Run and verify

Unzip the source. From the extracted directory, run `python3 -m http.server 8000 --bind 127.0.0.1 --directory dist`, then open `http://127.0.0.1:8000`. No build step or backend is required. The ZIP contains the test commands and complete source from the GPT‑6.2 Astra implementation.

**Verification:** 13 numerical and DOM tests passed. [Chromium results](browser-qa.txt) cover all presets and variants, exact counts, keyboard interactions, CSV output, and no requests during custom analysis across six widths (320–1440 px). The [axe report](axe-report.json) found no automated violations in six states. Physical devices, Firefox, Safari, and screen readers were not tested.
