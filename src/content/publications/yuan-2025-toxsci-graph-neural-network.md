---
title: "Application of a metabolic network-based graph neural network for the identification of toxicant-induced perturbations"
authors: ["Keji Yuan", "Rance Nault"]
year: 2025
date: 2025-07-01
journal: "Toxicological Sciences"
type: article
status: published
volume: "206"
issue: "1"
pages: "19-29"
doi: "10.1093/toxsci/kfaf065"
pmid: "40445920"
pmcid: "PMC12198668"
themes: [computational-toxicology, fair-data]
keywords: [graph neural network, artificial intelligence, metabolic networks, Reactome, toxicogenomics, mechanistic toxicology, transcriptomics]
chemicals: ["TCDD (2,3,7,8-tetrachlorodibenzo-p-dioxin)"]
models: [mouse, public transcriptomic datasets]
methods: [graph neural network, integrated gradients, network centrality analysis, model training and validation]
summary: "Metabolism is a network, but most gene expression analysis treats pathways as separate lists. This study represents metabolism as a graph and trains a neural network on it, then asks what that model sees in the liver of toxicant-exposed mice that pathway analysis misses."
findings:
  - "The model was trained and validated on 7,689 transcriptomic samples spanning 26 mouse tissues."
  - "It separated TCDD-treated from control livers with full accuracy at a single dose."
  - "Interpreting the model implicated SUMOylation, cell cycle, p53 signaling and collagen biosynthesis, none of which standard pathway analysis flagged."
  - "The work shows both the promise and the practical difficulties of applying such methods in environmental health."
summaryReview: draft
featured: true
# --- Data & code availability: one line per item, or leave [] if none ---
data:
  - { type: code, repository: "GitHub", url: "https://github.com/jyb4444/Reticula_GNN", label: "Reticula GNN analysis code" }
funding: ["NIEHS P42 ES004911"]
---
