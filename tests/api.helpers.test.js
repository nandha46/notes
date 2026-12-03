import test from "node:test";
import assert from "node:assert/strict";

process.env.notes_jwt_private_key = process.env.notes_jwt_private_key || "test-jwt-secret";

const { escapeRegex, parseDataTableParams } = await import("../routes/api.js");

test("escapeRegex escapes special regex characters", () => {
  assert.equal(escapeRegex("a.*+?^${}()|[]\\b"), "a\\.\\*\\+\\?\\^\\$\\{\\}\\(\\)\\|\\[\\]\\\\b");
});

test("parseDataTableParams clamps pagination bounds and defaults missing fields", () => {
  const empty = parseDataTableParams({ body: {} });
  assert.deepEqual(empty, {
    searchValue: "",
    start: 0,
    length: 10,
    draw: 0,
    sortQuery: [],
  });

  const clamped = parseDataTableParams({
    body: { start: "-5", length: "999", draw: "3", search: { value: "  dune  " } },
  });
  assert.equal(clamped.start, 0);
  assert.equal(clamped.length, 100);
  assert.equal(clamped.draw, 3);
  assert.equal(clamped.searchValue, "dune");
});

test("parseDataTableParams only allows allowlisted sort columns", () => {
  const allowed = parseDataTableParams(
    {
      body: {
        columns: [{ data: "title" }, { data: "$where" }],
        order: [{ column: 0, dir: "desc" }],
      },
    },
    ["title", "popularity"]
  );
  assert.deepEqual(allowed.sortQuery, [["title", "desc"]]);

  const disallowed = parseDataTableParams(
    {
      body: {
        columns: [{ data: "title" }, { data: "$where" }],
        order: [{ column: 1, dir: "asc" }],
      },
    },
    ["title", "popularity"]
  );
  assert.deepEqual(disallowed.sortQuery, []);
});
