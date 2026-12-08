/**
 * Pure lint aggregation (no vscode). Used by diagnostics.js.
 */

const { analyzeDocument } = require("./blocks");
const { analyzeBrackets } = require("./brackets");
const { analyzeContinuation } = require("./continuation");
const { analyzeDalUiOverlap } = require("./dal-ui-overlap");
const { tryParseEdDiff } = require("./revisions/parse-ed-diff");

/**
 * Collect lint issues for a document body. Infor Differences ed-reports are
 * not 4GL sources — skip block/bracket/continuation noise on them.
 *
 * @param {string} text
 * @param {{
 *   strictComments?: boolean,
 *   duplicateCase?: boolean,
 *   deprecatedLongIf?: boolean,
 *   brackets?: boolean,
 *   continuation?: boolean,
 *   dalUiOverlap?: boolean,
 * }} [opts]
 * @returns {object[]}
 */
function collectIssues(text, opts = {}) {
  if (tryParseEdDiff(text)) {
    return [];
  }

  const strictComments = opts.strictComments !== false;
  const duplicateCase = opts.duplicateCase !== false;
  const deprecatedLongIf = opts.deprecatedLongIf !== false;
  const brackets = opts.brackets !== false;
  const continuation = opts.continuation !== false;
  const dalUiOverlap = opts.dalUiOverlap !== false;

  /** @type {object[]} */
  const issues = analyzeDocument(text, {
    strictComments,
    duplicateCase,
    deprecatedLongIf,
  });
  if (brackets) {
    issues.push(...analyzeBrackets(text));
  }
  if (continuation) {
    issues.push(...analyzeContinuation(text));
  }
  if (dalUiOverlap) {
    issues.push(...analyzeDalUiOverlap(text));
  }
  return issues;
}

module.exports = { collectIssues };
