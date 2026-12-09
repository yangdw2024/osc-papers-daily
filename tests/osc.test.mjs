import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";

test("CITATION.cff, .gitignore and cron auth security contract", () => {
  const cff = fs.readFileSync("CITATION.cff", "utf-8");
  assert.ok(cff.includes("version: \x221.0.0\x22"));
  assert.ok(cff.includes("0009-0006-6247-4924"));
  const gi = fs.readFileSync(".gitignore", "utf-8");
  assert.ok(gi.includes("node_modules/") && gi.includes(".env"));
  const route = fs.readFileSync("app/api/fetch-papers/route.ts", "utf-8");
  assert.ok(route.includes("timingSafeEqual") && route.includes("status: 401"));
  const utils = fs.readFileSync("lib/utils.ts", "utf-8");
  assert.ok(utils.includes("safeExternalUrl") && utils.includes("sanitizeSearchTerm"));
});
