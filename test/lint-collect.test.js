const { describe, it } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { collectIssues } = require("../src/lint-collect");

describe("collectIssues", () => {
  it("still flags unclosed select in ordinary scripts", () => {
    const text = "select *\nfrom titem001\nselectdo\nendselect\n";
    // balanced — no unclosed
    assert.equal(
      collectIssues(text).filter((i) => i.code === "ln-4gl.unclosedOpen").length,
      0,
    );

    const broken = "select *\nfrom titem001\nselectdo\n";
    assert.ok(
      collectIssues(broken).some(
        (i) =>
          i.code === "ln-4gl.unclosedOpen" && /select/i.test(i.message),
      ),
    );
  });

  it("skips diagnostics on Infor Differences ed-reports", () => {
    const text = fs.readFileSync(
      path.join(__dirname, "../examples/differences.ed.bc"),
      "utf8",
    );
    assert.equal(collectIssues(text).length, 0);
  });

  it("skips diagnostics on the revisions fixture", () => {
    const text = fs.readFileSync(
      path.join(
        __dirname,
        "fixtures/revisions/sample-differences.ed.txt",
      ),
      "utf8",
    );
    assert.equal(collectIssues(text).length, 0);
  });
});
