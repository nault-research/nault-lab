---
# Save as src/content/publications/<id>.md  (id = lowercase-hyphenated, e.g. author-year-journal-keyword)
# Required fields
title: "TITLE"
authors: ["First Author", "Second Author"]
year: 2025
journal: "JOURNAL"
type: article          # article | review | preprint | book-chapter | data-paper | software-paper | other
status: published      # published | in-press | preprint
# Optional bibliographic fields
date: 2025-01-01
volume: ""
issue: ""
pages: ""
doi: "10.xxxx/xxxxx"   # no https://doi.org/ prefix
pmid: ""
pmcid: ""
themes: []             # research theme ids
keywords: []           # e.g. [PFOS, hepatic zonation] — or use src/data/publication-keywords.tsv
featured: false
# Optional annotation — written/approved by the investigator
summary: ""
questions: []
findings: []
limitations: []
summaryReview: draft   # placeholder | draft | approved
chemicals: []         # one item per chemical, e.g. ["PFOS (perfluorooctane sulfonate)"] — quote items that contain commas
diets: []             # e.g. ["High-fat diet (HFD)"]
genes: []
models: []
methods: []
# Data & code deposited for this paper — one line per item, or leave [] if none.
# type: dataset | code | software | protocol | other   (repository and url required)
data: []
#   - { type: dataset, repository: "GEO", accession: "GSE000000", url: "https://www.ncbi.nlm.nih.gov/geo/query/acc.cgi?acc=GSE000000", label: "snRNA-seq of mouse liver" }
#   - { type: code, repository: "GitHub", url: "https://github.com/user/repo", label: "Analysis code" }
datasets: []           # optional: ids of standalone records in src/content/resources/
software: []           # optional: ids of standalone records in src/content/resources/
funding: []           # funding ids or award numbers, e.g. ["NIEHS P42 ES004911"] — links to /funding/ when a record has that award
links: []              # - { label: "Code", url: "https://..." }
---
