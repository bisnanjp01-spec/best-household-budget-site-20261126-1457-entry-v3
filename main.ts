// Copper Kettle Budget — program entrypoint (Node 22, standard library only).
//
// Copies app/ and screenshots/ from this repository into the output
// directory and writes dossier.json there with buildDossier from the kit's
// vendored library.
//
// Two rules this program never breaks, learned from a rejected entry:
//  1. It never deletes the output directory itself. In the grader the
//     output directory is a mounted volume, and removing the mount point
//     throws and kills the run. It only creates the directory (mkdirSync
//     with recursive) and overwrites the files inside it.
//  2. It never uses process.cwd() for paths. Every path is resolved from
//     this file's own location via import.meta.url, so the program exits 0
//     no matter which directory it is started from.
import { cpSync, existsSync, mkdirSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { join } from "node:path";
import { buildDossier } from "./vendor/makefun-frontend.ts";

// The directory holding this file — new URL(".", ...) already resolves to
// the directory, so no dirname() call (which would climb one level too far).
const REPO_ROOT = fileURLToPath(new URL(".", import.meta.url));
const OUT_DIR = process.env.MAKEFUN_OUTPUT_DIR || "/output";

function copyDir(name: string): void {
  const src = join(REPO_ROOT, name);
  const dst = join(OUT_DIR, name);
  if (!existsSync(src)) throw new Error("missing directory in repository: " + name);
  // Merge into the destination: files are overwritten, nothing is deleted.
  cpSync(src, dst, { recursive: true, force: true });
}

mkdirSync(OUT_DIR, { recursive: true });
copyDir("app");
copyDir("screenshots");

const dossier = buildDossier(OUT_DIR, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  app_max_files: 993,
  app_max_bytes: 16777216,
  app_path_max_bytes: 1000,
});
writeFileSync(join(OUT_DIR, "dossier.json"), dossier);
console.log("wrote " + join(OUT_DIR, "dossier.json") + " (" + dossier.length + " bytes)");
