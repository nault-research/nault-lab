---
title: "AI and computational methods in toxicology"
shortTitle: "AI & Computation"
order: 3
accent: teal
description: "Building, benchmarking and applying computational methods — from machine learning on biological networks to statistics fit for dose-response designs."
summary: "A single experiment can profile tens of thousands of cells across several doses. We develop and test the computational methods needed to turn that volume of data into mechanism, including machine learning on metabolic networks."
hero:
  src: /images/computational-toxicology.png
  alt: "Network representation used in a computational toxicology model"
  label: "Computational network visualization — panoramic"
  modality: network
  ratio: "2/1"
questions:
  - "Can machine learning on metabolic networks find the pathways a toxicant perturbs that conventional pathway analysis misses?"
  - "Which statistical methods are trustworthy for the dose-response designs that toxicology actually uses?"
  - "How do we keep these models interpretable, so that a prediction points to a testable mechanism?"
keywords: [graph neural networks, machine learning, artificial intelligence, benchmarking, dose-response, Bayesian statistics, metabolic networks, explainable AI]
people: [rance-nault, bibin-varghese, leah-terrian]
related: [toxicogenomics-single-cell, fair-data]
review: draft
---

Methods borrowed from other fields do not always suit toxicology. Most tools for finding changed genes in single-cell data were written to compare two groups, while safety assessment works in dose-response. Most pathway analyses treat pathways as separate lists, while metabolism is a connected network.

We work on both problems: benchmarking analysis methods against the designs toxicologists use, and building models that represent biology as a graph so that the structure of metabolism is part of the analysis rather than an afterthought. We care as much about whether a model can be interrogated as about how well it scores.
