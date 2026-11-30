# Analysis artifacts for the Evo2Serve paper

Every number in `paper-ieee.tex` is produced by one of the scripts in this
directory. The scripts read only files that are already in the repository,
except where noted, so the results are reproducible without a graphics
processor.

## Requirements

```
evo2-backend/venv/Scripts/python.exe -m pip install pandas numpy scikit-learn \
    biopython openpyxl matplotlib seaborn
```

Node.js 22 or later is needed for the browser-side script. The scripts use
`node --experimental-strip-types` and import the real TypeScript sources, so
no transpilation step is required.

## Scripts

| Script | Produces | Network |
|---|---|---|
| `a_dataset_characterization.py` | Composition of the BRCA1 assay and of the 500-row calibration slice; reference-window construction; the 8193 versus 8192 window difference; de-duplication counts | no |
| `b_baseline_predictors.py` | AUROC, bootstrap intervals and Youden operating points for CADD, PolyPhen-2, SIFT, aGVD, phyloP, gnomAD allele frequency and a recoded ClinVar call | no |
| `c_assembly_provenance.py` | The GRCh37 to GRCh38 offset at BRCA1, the reference-base and window-identity consequences, and the shipped example payload | yes (UCSC, NCBI) |
| `d_validation_conformance.py` | The verdict of the Pydantic model in `evo2-backend/main.py` over the canonical case list | no |
| `e_clinvar_conformance.mjs` | The verdict of the Zod schema in `evo2-frontend/src/app/api/analyze/route.ts` over the same case list, plus the live ClinVar conformance measurements | yes (NCBI) |
| `e2_zod_validation.mjs` | Only the Zod part of script `e`: the 55-case matrix against the schema in `route.ts`, without the live ClinVar queries. Rewrites `e_zod_cases.json` | no |
| `f_cross_layer.py` | The agreement between the two validators, joined on the canonical case list | no |
| `g_scoring_contract.py` | The behaviour of the deployed scoring contract, exercised with a stand-in scorer | no |
| `h_figure_data.py` | `figure_data.tex`, the coordinate series consumed by the figures | no |

## Running everything

```powershell
$py = "evo2-backend\venv\Scripts\python.exe"
& $py docs/analysis/a_dataset_characterization.py
& $py docs/analysis/b_baseline_predictors.py
& $py docs/analysis/c_assembly_provenance.py
& $py docs/analysis/d_validation_conformance.py
node --experimental-strip-types docs/analysis/e_clinvar_conformance.mjs
& $py docs/analysis/f_cross_layer.py
& $py docs/analysis/g_scoring_contract.py
& $py docs/analysis/h_figure_data.py
```

Each script also writes a JSON file next to itself, so the numbers in the
paper can be checked against the machine-readable output.

## The canonical request matrix

`validation_cases.json` holds the 55 request cases used by scripts `d`, `e`
and `f`. Each case carries an expected verdict derived from the request
schema and the documented limits, not from either implementation, so a
disagreement between the two layers is a defect.

## Before and after the validation repair

The first audit of the 55-case matrix found 13 cases on which a validator did
not give the expected verdict (Pydantic 43 of 55, Zod 47 of 55, both correct
on 42). Those audited results are kept unchanged in
`docs/analysis/before_fix/` (`d_pydantic_cases.json`, `e_zod_cases.json`,
`f_cross_layer.json`) and are the numbers reported in the Zenodo preprint,
which describes the code as it was before the repair.

The validators were then repaired:

| Case group | Repair |
|---|---|
| Position zero or negative | `variant_position` must be at least 1 (`Field(gt=0)` in `evo2-backend/main.py`) |
| Empty, separator, newline, slash or space in `genome` or `chromosome` | both fields must match `[A-Za-z0-9._-]{1,64}` in both layers |
| Lowercase or space-padded alternate base | the alternate base is trimmed and upper-cased before it is checked, in both layers |
| 495 bases plus 6 spaces in an insertion | the 500-character limit is applied to the text as typed, before spaces are removed |

After the repair, `d_pydantic_cases.json`, `e_zod_cases.json` and
`f_cross_layer.json` in this directory show 55 of 55 for both layers and no
disagreement. All 1,334 chromosome names of the UCSC assemblies hg38, hg19,
mm39, mm10 and hs1 and all 239 UCSC genome identifiers match the new pattern.
Re-run `d_validation_conformance.py`, `e2_zod_validation.mjs` and
`f_cross_layer.py` after any change to either schema.

## Building the paper

The paper reads `figure_data.tex` from this directory, so compile it from
the repository root:

```powershell
pdflatex -interaction=nonstopmode paper-ieee.tex
pdflatex -interaction=nonstopmode paper-ieee.tex
```

## What is not reproduced here

No Evo 2 score is generated, because the evaluation environment has no
graphics processor. The paper therefore reports no AUROC for the deployed
service, and states which claims follow from the contract alone and which
would require a run on a graphics processor.

## Known limitation of `c_assembly_provenance.py`

The "same numeric coordinate" quantities in `c_assembly_provenance.json`
(`same_coord_ref_match` = 0, `same_coord_ref_mismatch` = 500 and
`window_identity_same_coord_*`) are **artefacts of the script, not
measurements**. The script reads the hg38 block only for positions inside it
(about 43.03-43.19 Mb); the hg19 calibration positions (about 41.2 Mb) lie
outside that block, so every one of them is recorded as a mismatch by
construction. The lifted-coordinate results (500 of 500 reference bases match),
the constant offset of 1,847,983 bases and the shipped-example comparison
(hg38 43,119,628 = T, same number in hg19 = C, window identity 25.2%) are
valid. To measure the same-coordinate case properly, fetch an hg38 block that
covers the hg19 positions before comparing.
