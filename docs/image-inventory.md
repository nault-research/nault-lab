# Image placeholder inventory

Each placeholder shows its intended image. Replace one by adding a `src` (see docs/content-guide.md).

| Where | Intended image | Ratio | Set in |
| --- | --- | --- | --- |
| Homepage hero | Multiplex liver immunofluorescence — panoramic | 21:9 | `src/pages/index.astro` |
| Homepage, Data & Tools section | Single-cell transcriptomic UMAP — landscape | 16:10 | `src/pages/index.astro` |
| Homepage, People section (fallback) | Laboratory group photograph — landscape | 16:10 | `src/pages/index.astro` |
| PI profile and homepage card | Principal investigator portrait — portrait | 4:5 | `src/content/people/rance-nault.md` |
| Each research theme (card and page hero) | Set per theme in `hero:` | 4:3 card / theme's own ratio | `src/content/research/*.md` |
| Featured publication cards | Graphical abstract — landscape | 16:10 | `graphicalAbstract:` in the publication record |
| Each person | Portrait | 4:5 | `image:` in the person record |

Placeholder colours mark the imaging modality: immunofluorescence (indigo), histology (plum), zonation (ochre), UMAP (violet), spatial (green-teal), network (blue), portrait/group (neutral), graphical abstract (slate).
