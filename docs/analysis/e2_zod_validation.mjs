/**
 * Analysis E2: the Zod request-validation matrix only.
 *
 * This is the part of e_clinvar_conformance.mjs that executes the canonical
 * 55-case matrix (docs/analysis/validation_cases.json) against the real Zod
 * schema in evo2-frontend/src/app/api/analyze/route.ts, without the live
 * ClinVar and UCSC queries.  It rewrites docs/analysis/e_zod_cases.json only.
 * Use it to re-check the validators after a change to the schema.
 *
 * Run (from the repository root, Node 22):
 *     node docs/analysis/e2_zod_validation.mjs
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO = path.resolve(__dirname, "..", "..");
const FRONTEND = path.join(REPO, "evo2-frontend");
const line = (s = "") => console.log(s);

/* ------------------------------------------------------------------ *
 * 2. Extract the real Zod schema from the Next.js route handler        *
 * ------------------------------------------------------------------ */
const routeSrc = fs.readFileSync(
  path.join(FRONTEND, "src/app/api/analyze/route.ts"),
  "utf8",
);
const start = routeSrc.indexOf("const schema = z");
const end = routeSrc.indexOf("\n\nexport async function POST");
if (start < 0 || end < 0) throw new Error("could not locate the Zod schema");
const schemaSrc = routeSrc.slice(start, end);
const tmpSchemaTs = path.join(FRONTEND, ".analysis-analyze-schema.ts");
fs.writeFileSync(
  tmpSchemaTs,
  `import { z } from "zod";\n${schemaSrc}\nexport default schema;\n`,
  "utf8",
);
const { default: schema } = await import(pathToFileURL(tmpSchemaTs).href);
fs.unlinkSync(tmpSchemaTs);

/* ------------------------------------------------------------------ *
 * 3. Canonical validation matrix against the Zod schema                *
 * ------------------------------------------------------------------ */
const spec = JSON.parse(
  fs.readFileSync(path.join(REPO, "docs/analysis/validation_cases.json"), "utf8"),
);
function expand(value) {
  if (value && typeof value === "object" && "$repeat" in value) {
    const r = value["$repeat"];
    return (r.char ?? "A").repeat(r.count ?? 0) + (r.suffix ?? "");
  }
  return value;
}
const zodResults = spec.cases.map((c) => {
  const payload = {
    ...spec.base,
    ...Object.fromEntries(
      Object.entries(c.payload).map(([k, v]) => [k, expand(v)]),
    ),
  };
  const r = schema.safeParse(payload);
  const got = r.success ? "accept" : "reject";
  return {
    name: c.name,
    expect: c.expect,
    got,
    ok: got === c.expect,
    detail: r.success
      ? ""
      : r.error.issues.map((i) => i.message).join("; ").slice(0, 200),
    payload,
  };
});

line("=".repeat(78));
line("E.1  Zod validation matrix (Next.js route handler)");
line("=".repeat(78));
let zpass = 0;
for (const r of zodResults) {
  if (r.ok) zpass++;
  else line(`  NON-CONFORMING ${r.name}: expected ${r.expect}, got ${r.got}`);
}
line(`cases executed : ${zodResults.length}`);
line(`conforming    : ${zpass}/${zodResults.length}`);

fs.writeFileSync(
  path.join(REPO, "docs/analysis/e_zod_cases.json"),
  JSON.stringify({ layer: "zod", cases: zodResults.length, conforming: zpass, verdicts: zodResults }, null, 2),
);

