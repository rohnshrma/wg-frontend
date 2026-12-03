import { describe, expect, it } from "vitest";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

// "100% job assistance" is the owner's approved wording; placement or job guarantees are not.
// Owner's rule (2026-12-03): the public site never shows a fee, a salary, a
// placement percentage or false urgency. The counsellor confirms fees.
const ROOTS = ["src/app/(public)", "src/app/(ads)", "src/components/home", "src/components/layout", "src/components/popups", "src/components/location-pages", "src/data", "src/config"];
const BANNED = /₹\s?\d|\bLPA\b|\bEMI\b|100% (placement|practical)|placement (assistance|support)|guaranteed placement|limited (seats|time)|seats (remaining|available)|internship/i;

const walk = (dir: string): string[] =>
  readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
    e.isDirectory() ? walk(join(dir, e.name)) : /\.tsx?$/.test(e.name) ? [join(dir, e.name)] : []
  );

describe("public pages", () => {
  it("show no fees, salaries, placement promises or false urgency", () => {
    const hits = ROOTS.flatMap(walk).flatMap((file) =>
      readFileSync(file, "utf8")
        .split("\n")
        .flatMap((line, i) => (BANNED.test(line) && !/^\s*(\/\/|\*|\/\*)/.test(line) ? [`${file}:${i + 1} ${line.trim().slice(0, 120)}`] : []))
    );
    expect(hits).toEqual([]);
  });
});
