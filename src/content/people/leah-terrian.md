---
# ─────────────────────────────────────────────────────────────
# PERSON RECORD — save as firstname-lastname.md
# The file name becomes the profile URL: /people/firstname-lastname/
# Lines starting with # are notes; delete any field you don't need.
# ─────────────────────────────────────────────────────────────

# --- Identity (required: name, role, position, description, image.alt) ---
name: "Leah Terrian"                 # Exactly as it appears in author lists, so
                                  # "Selected publications" finds your papers.
honorificSuffix: "PhD"            # Shown as "Test Name, PhD". Omit if none.
# pronouns: "she/her"             # Optional; shown on the profile page.

role: postdoc                       # Which group on the People page:
                                  # pi | postdoc | graduate | staff | undergraduate | alumni
position: "Postdoctoral Scholar"    # Job title, shown under the name on the card.
order: 10                         # Sort order within the group (lower = first). Default 100.

affiliation: "Department of Pharmacology and Toxicology, Michigan State University"
                                  # One line. Separate multiple affiliations with "; ".

description: "Leah Terrian is a postdoctoral scholar in the Nault Lab who works on bioinformatics and data commons."
                                  # One or two sentences, max 170 characters.
                                  # Used for search results and link previews.

# --- Photo ---
image:
  src: /images/people/leah-terrian.jpg   # File in public/images/people/. Remove this line
                                      # to show a labelled placeholder instead.
  alt: "Leah Terrian's profile picture"        # Required. Describes the photo for screen readers.
  ratio: "4/5"                        # Keep 4/5; crop your photo to portrait.
  # credit: "Photo: MSU Communications"   # Optional; shown under the photo.
  # label: "Portrait — portrait"          # Placeholder text, used only when there's no src.
  # modality: portrait                    # Placeholder colour, used only when there's no src.

# --- Expertise (first 6 terms appear on the back of the flip card) ---
expertise: ["Bioinformatics", "Transcriptomics", "Adipose Tissue", "Data Management", "Data Commons"]
interests: ["Math/Biology", "PK/PD Modeling", "Bioelectricity"]
themes: []                        # Research-theme IDs, e.g. [spatial-liver-biology].
                                  # Only IDs of files that exist in src/content/research/,
                                  # otherwise the check fails.

# --- Identifiers & contact ---
orcid: https://orcid.org/0009-0008-5125-1770   # Full URL. Adds an ORCID link and metadata.
# email: terrianl@msu.edu           # Only if the person agrees to it being public.

# --- Profile links (shown on the card back and the profile page) ---
links:
  - { label: "Google Scholar", url: "https://scholar.google.com/citations?user=tiipWMwAAAAJ&hl=en&oi=ao" }
  # - { label: "PubMed bibliography", url: "https://www.google.com" }   # placeholder: replace with the real link
  - { label: "LinkedIn", url: "https://www.linkedin.com/in/leah-007-t/" }
  - { label: "GitHub", url: "https://github.com/skatermath" }
  # - { label: "Personal website", url: "https://example.com" }
  # - { label: "Bluesky", url: "https://bsky.app/profile/username.bsky.social" }
  # - { label: "ResearchGate", url: "https://www.researchgate.net/profile/Name" }
  # - { label: "MSU directory", url: "https://…" }

# --- Training (shown on the profile page) ---
education:
  - "PhD, Biomedical Engineering, Michigan State University (2026)"
  - "BS, Applied Mathematics, Lee University (2019)"
  - "AS, General Science, Delta College (2017)"
# alumniOf: ["Example University"]  # Stored, but not displayed anywhere yet.

# --- Status ---
current: true                     # false = listed under Alumni, whatever the role.
review: draft                     # Change to approved when the person has checked it.
---

Leah joined the Nault Lab in 2026 and provides bioinformatics support for several labs and projects. She also manages Gen3 Data Commons for three multi-lab grants. The Data Commons provides a centralized platform for integrating and accessing a wide variety of biological datasets while aligning with FAIR principles.

Before joining the lab, Leah earned a PhD in Biomedical Engineering at Michigan State University, studying single-nuclei RNA-sequencing of perivascular adipose tissue.

**Outside the lab**, Leah enjoys rollerblading, bonfires, and baking.