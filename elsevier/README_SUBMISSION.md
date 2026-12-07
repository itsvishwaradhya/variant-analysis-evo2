# Elsevier submission package (separate from the Zenodo preprint)

Files
- `paper-elsevier.tex` / `.pdf`: manuscript in the Elsevier `elsarticle` class (review layout), with highlights,
  CRediT statement, data availability and the AI-use declaration placed as Elsevier asks.
- `cover_letter.tex` / `.pdf`: cover letter that discloses the Zenodo preprint.
- The preprint in `../preprint` is unchanged and describes the code **before** the validator repair.

What changed compared with the preprint
- Abstract, results, discussion, limitations and conclusion report the validator repair and the re-run of the same
  55 cases (43/47 of 55 before; 55/55 after). Table 6 (validation, before and after) and Table 7 (defects, with a Status column) are new/extended.
- Declarations are rewritten in Elsevier's format; references are in Elsevier numeric style with all DOIs.
- Figure 1 was re-laid out for one column; all figures are drawn by code from the data (no generative AI images).

Authors must complete before submitting (placeholders are in square brackets)
1. Choose the journal and set its name in the cover letter. Read that journal's Guide for Authors (length, preprint policy, template).
2. Corresponding author's e-mail address (frontmatter) and, if wanted, ORCID iDs for every author.
3. Confirm the CRediT roles in the "CRediT authorship contribution statement".
4. Confirm the AI declaration is true as written, and that all authors agree to the submission and the author order.
5. The GitHub repository must be public with its licence, as the Data availability section states.
6. Optional: upload a new version of the Zenodo preprint so that it matches this manuscript.
7. Run the institute's similarity check; disclose the preprint as the cover letter does.
