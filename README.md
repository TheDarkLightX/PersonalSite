# Dana Edwards Personal Site

My personal site, hosted with GitHub Pages at:

```text
https://www.danaedwards.info/
```

I am an engineer, philosopher, and futurist. This site brings together my projects, writing, research methods, and capabilities with AI and other tools.

## Files

```text
index.html                          Main homepage
404.html                            GitHub Pages fallback page
robots.txt                          Search crawler policy
sitemap.xml                         Canonical public URLs
CNAME                               GitHub Pages custom domain
.nojekyll                           Disable Jekyll processing
style.css                           Design system and responsive styling
script.js                           Theme, mobile nav, scroll-spy, reveal, media autoplay, year
assets/mark.svg                     Site mark
assets/dana-github-avatar.png       Local GitHub avatar asset
case-studies/mprd.html              MPRD case study page
case-studies/zenodex.html           ZenoDEX case study page
case-studies/research-kernel.html   Research Kernel MCP case study page
value.html                          Current value, capabilities, outcomes, and expandable evaluation guidance
evidence-strategy.html              Redirect to value.html#evaluation (legacy)
data/cost-model-inputs.json          Dated public commits, wages, and cost-scenario assumptions
data/cost-estimates.json             Current three-repository cost sensitivity and comparison
tools/collect_cost_estimates.py      Replays the cost snapshot from pinned Git objects
tools/render_cost_estimates.py       Renders the Value cost section from the computed snapshot
docs/cost-estimates.md               Cost methodology, limitations, and replay instructions
assets/blender/                     Original maze-checker and workflow-scaling illustrations
writing.html                        Tutorial and interactive lab index
essays/neural-networks-as-fuzzy-lookup-tables.html  Programmable weights, finite tables, and Tau execution checks
essays/the-maze-that-remembers.html  Finite search, scientific memory, and AI scaling essay
essays/research-taste-and-scientific-memory.html  TasteVal and the conditional value of research memory
essays/abstraction-is-compression.html  Human-readable abstractions, containment synthesis, and linked evidence
essays/what-one-operation-can-build.html  One-button calculator essay with interactive figures (progressive enhancement)
assets/js/calculator-visuals.mjs     Zoom, recipe-size, crossing and AND-puzzle figures; calculator-visuals-core.mjs holds the pure helpers
tools/build_calculator_figures.py    Static charts and 100-digit data for the calculator essay
tools/build_reachable_figure.py      Reachable-numbers strips (every notebook up to eight presses from 2)
tools/check_calculator.mjs           Calculator and figure-helper checks (node tools/check_calculator.mjs)
data/essay-abstractions.json          Standard mental toolkits for the three research essays
data/abstraction-reading-map.json     Claims, assumptions, source pins, and open proof obligations
proofs/finite-search/                Scoped Lean proofs, replay instructions, and receipt
proofs/abstraction/                  Seven logical proofs and the separate covert-channel model replay
tools/render_mental_toolkits.py       Generates the standard essay footers; --check detects drift
tools/render_abstraction.py          Reproduces and checks the exact abstraction and search diagrams
tools/check-abstraction.py           Replays all seven proofs and enforces the axiom-free receipt
tools/check-search-memory.cjs        Finite-search demo invariants and countercontrols
network.html                        Professional network: people I work with, communities I contribute to
ideas.html                          Somewhat original ideas I helped popularize, with lineages
metrics.html                        Redirect stub to value.html (legacy)
data/portfolio-metrics.json         Historical footprint and effort-model data (dated snapshot)
tools/collect_portfolio_metrics.py  Historical collector and shared footprint exclusions
assets/projects/<slug>/             Project screenshots (app.webp; see EDIT_ME_FIRST.md)
EDIT_ME_FIRST.md                    Content maintenance checklist
```

## Run Locally

Open `index.html` directly in a browser, or run a local static server:

```bash
python3 -m http.server 8000
```

Then open:

```text
http://localhost:8000
```

## Publish

GitHub Pages should use:

```text
Source: Deploy from a branch
Branch: main
Folder: / (root)
Custom domain: www.danaedwards.info
```

The root `CNAME` file must contain:

```text
www.danaedwards.info
```

## Content Rules

- Keep the homepage organized around reviewer evidence.
- Every selected project should have a reviewer path.
- Every ambitious claim should have scope, evidence, assumptions, and limitations.
- Keep unpublished tools out of the public portfolio unless a reviewer-safe public extract exists.
- AI usage should be framed as untrusted proposer, verified outputs only.

## Research archive

`research.html` lists public research records; each `research/*.html` page has the corresponding DOI, version, direct Zenodo PDF, available supplements, and citation metadata. `data/publications.json` is the public bibliography used to inventory the pages.

When adding a paper, confirm the version-specific DOI and open files against Zenodo's public record and DataCite metadata. Link the exact PDF and supplements; avoid putting private drafts, search logs, or internal research machinery here. Add a static HTML entry to the index and canonical URL to `sitemap.xml`. Keep article status accurate: a Zenodo preprint is not a peer-reviewed publication.
