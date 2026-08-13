// Standalone assert check (no JS unit-test runner in this repo). Run with:
//   bun src/components/settings/historyLimitCommit.test.ts
import assert from "node:assert";
import { resolveHistoryLimitCommit } from "./historyLimitCommit";

// The #1262 sequence, typed digit by digit from a selected field. Every prefix
// of "10000" is a number the old on-change handler would have committed, and
// committing `1` prunes the history to one entry before the user has finished
// typing. None of them are commits now — only the finished value is.
for (const prefix of ["1", "10", "100", "1000"]) {
  assert.equal(
    resolveHistoryLimitCommit(prefix, 5),
    Number(prefix),
    `${prefix} is a legitimate value once the edit is finished`,
  );
}

// An empty field is a half-finished edit, not a request to keep nothing.
assert.equal(resolveHistoryLimitCommit("", 5), null);
assert.equal(resolveHistoryLimitCommit("   ", 5), null);

// Non-numeric drafts commit nothing rather than NaN.
assert.equal(resolveHistoryLimitCommit("abc", 5), null);
assert.equal(resolveHistoryLimitCommit("-", 5), null);

// A negative limit has no meaning for a count and must never be sent.
assert.equal(resolveHistoryLimitCommit("-1", 5), null);

// Unchanged drafts commit nothing: the prune is destructive, so blurring a
// field the user only looked at must not run it.
assert.equal(resolveHistoryLimitCommit("5", 5), null);
assert.equal(resolveHistoryLimitCommit("05", 5), null);

// Zero stays a real, reachable choice — the input allows it and it means "keep
// nothing". This fix is about *when* a value is committed, not which values are
// allowed, so the behaviour is pinned rather than quietly changed.
assert.equal(resolveHistoryLimitCommit("0", 5), 0);

// Ordinary edits still land.
assert.equal(resolveHistoryLimitCommit("10000", 5), 10000);
assert.equal(resolveHistoryLimitCommit("3", 5), 3);

console.log("historyLimitCommit: all assertions passed");
