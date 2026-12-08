---
# ─────────────────────────────────────────────────────────────
# PERSON RECORD — save as firstname-lastname.md
# The file name becomes the profile URL: /people/firstname-lastname/
# Lines starting with # are notes; delete any field you don't need.
# ─────────────────────────────────────────────────────────────

# --- Identity (required: name, role, position, description, image.alt) ---
name: "Test Name"                 # Exactly as it appears in author lists, so
                                  # "Selected publications" finds your papers.
honorificSuffix: "PhD"            # Shown as "Test Name, PhD". Omit if none.
pronouns: "they/them"             # Optional; shown on the profile page.

role: staff                       # Which group on the People page:
                                  # pi | postdoc | graduate | staff | undergraduate | alumni
position: "Research Associate"    # Job title, shown under the name on the card.
order: 10                         # Sort order within the group (lower = first). Default 100.

affiliation: "Department of Pharmacology and Toxicology, Michigan State University; Institute for Integrative Toxicology, Michigan State University"
                                  # One line. Separate multiple affiliations with "; ".

description: "Test Name is a research associate in the Nault Lab who studies liver histology and spatial patterns of steatosis."
                                  # One or two sentences, max 170 characters.
                                  # Used for search results and link previews.

# --- Photo ---
image:
  src: /images/people/test-name.jpg   # File in public/images/people/. Remove this line
                                      # to show a labelled placeholder instead.
  alt: "Portrait of Test Name"        # Required. Describes the photo for screen readers.
  ratio: "4/5"                        # Keep 4/5; crop your photo to portrait.
  # credit: "Photo: MSU Communications"   # Optional; shown under the photo.
  # label: "Portrait — portrait"          # Placeholder text, used only when there's no src.
  # modality: portrait                    # Placeholder colour, used only when there's no src.

# --- Expertise (first 6 terms appear on the back of the flip card) ---
expertise: ["Histology", "Immunofluorescence", "Image analysis", "Mouse models of liver disease"]
interests: ["Hepatic zonation", "MASLD", "PFAS toxicology"]
themes: []                        # Research-theme IDs, e.g. [spatial-liver-biology].
                                  # Only IDs of files that exist in src/content/research/,
                                  # otherwise the check fails.

# --- Identifiers & contact ---
orcid: https://orcid.org/0000-0002-6822-4962   # Full URL. Adds an ORCID link and metadata.
email: testname@msu.edu           # Only if the person agrees to it being public.

# --- Profile links (shown on the card back and the profile page) ---
links:
  - { label: "Google Scholar", url: "https://scholar.google.com/citations?user=WofVh40AAAAJ&hl=en&oi=ao" }
  - { label: "PubMed bibliography", url: "https://www.google.com" }   # placeholder: replace with the real link
  - { label: "LinkedIn", url: "https://www.linkedin.com/in/rance-nault/" }
  # - { label: "GitHub", url: "https://github.com/username" }
  # - { label: "Personal website", url: "https://example.com" }
  # - { label: "Bluesky", url: "https://bsky.app/profile/username.bsky.social" }
  # - { label: "ResearchGate", url: "https://www.researchgate.net/profile/Name" }
  # - { label: "MSU directory", url: "https://…" }

# --- Training (shown on the profile page) ---
education:
  - "PhD, Pharmacology and Toxicology, Michigan State University (2024)"
  - "BS, Biochemistry, Example University (2018)"
alumniOf: ["Example University"]  # Stored, but not displayed anywhere yet.

# --- Status ---
current: true                     # false = listed under Alumni, whatever the role.
review: draft                     # Change to approved when the person has checked it.
---

Test Name joined the Nault Lab in 2025 and studies how environmental chemicals
reshape the spatial organisation of the liver. Their work combines histology,
multiplex immunofluorescence and image analysis to map where fat accumulates
across the liver lobule after exposure.

Before joining the lab, Test Name earned a PhD at Michigan State University,
studying xenobiotic metabolism in mouse models.

**Outside the lab**, Test Name enjoys trail running and film photography.