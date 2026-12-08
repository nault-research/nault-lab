# Image placeholder inventory

Each placeholder shows its intended image. Replace one by adding a `src` (see docs/content-guide.md).

| Where | Intended image | Ratio | Set in |
| --- | --- | --- | --- |
| Homepage background (full screen) | Multiplex liver immunofluorescence — panoramic | fills screen (supply ≥ 2400 px wide) | `hero.image` in `src/data/home.yaml` |
| PI profile and people card | Principal investigator portrait — portrait | 4:5 | `src/content/people/rance-nault.md` |
| News cards (optional) | Set per post in `image:` | 16:9 | `src/content/news/*.md` |
| Each research theme (card and page hero) | Set per theme in `hero:` | 4:3 card / theme's own ratio | `src/content/research/*.md` |
| Featured publication cards | Graphical abstract — landscape | 16:10 | `graphicalAbstract:` in the publication record |
| Each person | Portrait | 4:5 | `image:` in the person record |

Placeholder colours mark the imaging modality: immunofluorescence (indigo), histology (plum), zonation (ochre), UMAP (violet), spatial (green-teal), network (blue), portrait/group (neutral), graphical abstract (slate).
