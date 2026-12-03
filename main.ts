// The One Percent Excuse — a dying laptop's last word.
//
// The joke is told by the machine itself, in its own voice, as its battery
// hits one percent: instead of begging for a charger or nagging about unsaved
// work, it confesses that it burned its final scrap of power keeping dozens
// of browser tabs alive — and the one tab its owner actually wanted was not
// among them. The humour lands in that last clause, a small betrayal by a
// loyal device that tried its best and still missed the point.
//
// This script does one quiet job: it writes that single line to entry.txt,
// exactly as written, with no trailing newline, wherever the runner asks
// for it. It never looks at the clock, never rolls dice, never touches the
// network, so every run produces the identical file.

import { existsSync, mkdirSync, statSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

// Everything the run needs to know, in one place.
const RUN = {
  // The entry line itself — keep byte-identical, no trailing newline.
  line: "One percent left and I spent it holding your 47 tabs open — not one of them was the one you needed.",
  fileName: "entry.txt",
  fallbackPath: "/output/entry.txt",
  encoding: "utf8" as const,
};

// Anchor for where this script lives. The output never goes here — the
// repo is read-only under the grader — but resolving it up front keeps the
// script honest about never leaning on process.cwd().
const scriptDir = dirname(fileURLToPath(import.meta.url));
void scriptDir;

// Work out where entry.txt should land, honouring the caller's wishes in
// a fixed order of preference. Returns a full file path, never a bare dir.
function pickDestination(): string {
  const fromMakefun = process.env.MAKEFUN_OUTPUT_DIR;
  if (fromMakefun) {
    return join(fromMakefun, RUN.fileName);
  }

  const fromOutputPath = process.env.OUTPUT_PATH;
  if (fromOutputPath) {
    return fromOutputPath;
  }

  const cliArg = process.argv[2];
  if (cliArg) {
    if (existsSync(cliArg) && statSync(cliArg).isDirectory()) {
      return join(cliArg, RUN.fileName);
    }
    return cliArg;
  }

  return RUN.fallbackPath;
}

const destination = pickDestination();
mkdirSync(dirname(destination), { recursive: true });
writeFileSync(destination, RUN.line, RUN.encoding);
process.exit(0);
