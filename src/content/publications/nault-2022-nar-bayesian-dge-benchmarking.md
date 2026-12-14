---
title: "Benchmarking of a Bayesian single cell RNAseq differential gene expression test for dose-response study designs"
authors: ["Rance Nault", "Satabdi Saha", "Sudin Bhattacharya", "Jack Dodson", "Samiran Sinha", "Tapabrata Maiti", "Tim Zacharewski"]
year: 2022
date: 2022-05-06
journal: "Nucleic Acids Research"
type: article
status: published
volume: "50"
issue: "8"
pages: "e48"
doi: "10.1093/nar/gkac019"
pmid: "35061903"
pmcid: "PMC9071439"
themes: [computational-toxicology, toxicogenomics-single-cell]
keywords: [single-cell RNA-seq, differential gene expression, benchmarking, dose-response, statistical methods, study design, computational toxicology]
models: [simulated data, mouse liver single-cell data]
methods: [single-cell RNA sequencing, Bayesian differential expression testing, method benchmarking]
summary: "Most tools for finding changed genes in single-cell data were built to compare two groups, but toxicology works in dose-response. This study proposes a Bayesian test for that design and benchmarks it against eight other methods on simulated and real data."
findings:
  - "The Bayesian test performed best across a broad range of accuracy measures, including control of false positives."
  - "Methods designed for multiple groups outperformed standard two-group single-cell methods on dose-response data."
  - "The choice of test should follow the study design, not simply the data type."
summaryReview: draft
featured: true
# --- Data & code availability: one line per item, or leave [] if none ---
# type: dataset | code | software | protocol | other   (repository, url required)
# Examples:
#   - { type: dataset, repository: "GEO", accession: "GSE000000", url: "https://www.ncbi.nlm.nih.gov/geo/query/acc.cgi?acc=GSE000000", label: "snRNA-seq of mouse liver" }
#   - { type: dataset, repository: "figshare", doi: "10.6084/m9.figshare.0000000", url: "https://doi.org/10.6084/m9.figshare.0000000" }
#   - { type: code, repository: "GitHub", url: "https://github.com/user/repo", label: "Analysis code" }
data: []
---
