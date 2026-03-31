/**
 * DRAFT-001 Pipeline Validation Script
 *
 * Purpose:
 *   Validates the automated ticket creation pipeline by verifying that
 *   metadata, formatting, and template structures are correctly parsed
 *   and rendered within the project management system.
 *
 * This file is strictly for system integration verification and does
 *   NOT affect any production code.
 *
 * Draft Key: DRAFT-001
 */

(function () {
  'use strict';

  /**
   * Registry of draft keys to their expected output descriptors.
   * Used to verify that a draft key correctly maps to the generated output.
   */
  var DRAFT_KEY_MAP = {
    'DRAFT-001': {
      title: 'Implement test task example',
      status: 'To Do',
      allowedStatuses: ['To Do', 'In Progress', 'In Review', 'Done'],
      markdownElements: ['headers', 'lists', 'checkboxes'],
      createdAt: null // populated at runtime
    }
  };

  /**
   * Workflow status definitions and valid transitions.
   */
  var WORKFLOW_TRANSITIONS = {
    'To Do': ['In Progress'],
    'In Progress': ['In Review', 'To Do'],
    'In Review': ['Done', 'In Progress'],
    'Done': []
  };

  // ---------------------------------------------------------------------------
  // Markdown element validation helpers
  // ---------------------------------------------------------------------------

  /**
   * Checks whether the given text contains markdown headers (e.g. ## Header).
   * @param {string} text - The markdown text to inspect.
   * @returns {boolean}
   */
  function containsHeaders(text) {
    return /^#{1,6}\s+.+/m.test(text);
  }

  /**
   * Checks whether the given text contains markdown list items.
   * @param {string} text - The markdown text to inspect.
   * @returns {boolean}
   */
  function containsLists(text) {
    return /^[\s]*[-*+]\s+.+/m.test(text);
  }

  /**
   * Checks whether the given text contains markdown checkboxes.
   * @param {string} text - The markdown text to inspect.
   * @returns {boolean}
   */
  function containsCheckboxes(text) {
    return /^[\s]*[-*+]\s+\[[ xX]\]\s+.+/m.test(text);
  }

  /**
   * Validates that all required markdown elements are present in the text.
   * @param {string} text - The markdown text to validate.
   * @param {string[]} requiredElements - List of element names to check.
   * @returns {{ valid: boolean, results: Object.<string, boolean> }}
   */
  function validateMarkdownElements(text, requiredElements) {
    var validators = {
      headers: containsHeaders,
      lists: containsLists,
      checkboxes: containsCheckboxes
    };

    var results = {};
    var allValid = true;

    requiredElements.forEach(function (element) {
      var fn = validators[element];
      if (typeof fn === 'function') {
        results[element] = fn(text);
      } else {
        results[element] = false;
      }
      if (!results[element]) {
        allValid = false;
      }
    });

    return { valid: allValid, results: results };
  }

  // ---------------------------------------------------------------------------
  // Draft key mapping verification
  // ---------------------------------------------------------------------------

  /**
   * Verifies that the given draft key exists in the registry and returns
   * the associated descriptor.
   * @param {string} draftKey - e.g. 'DRAFT-001'.
   * @returns {{ found: boolean, descriptor: Object|null }}
   */
  function verifyDraftKeyMapping(draftKey) {
    var descriptor = DRAFT_KEY_MAP[draftKey] || null;
    return {
      found: descriptor !== null,
      descriptor: descriptor
    };
  }

  // ---------------------------------------------------------------------------
  // Workflow transition verification
  // ---------------------------------------------------------------------------

  /**
   * Attempts to transition a task through the full standard workflow:
   *   To Do -> In Progress -> In Review -> Done
   *
   * @param {string} startStatus - The initial status of the task.
   * @returns {{ success: boolean, path: string[], error: string|null }}
   */
  function transitionThroughWorkflow(startStatus) {
    var path = [startStatus];
    var current = startStatus;
    var targetPath = ['To Do', 'In Progress', 'In Review', 'Done'];

    // Find starting index
    var startIdx = targetPath.indexOf(current);
    if (startIdx === -1) {
      return {
        success: false,
        path: path,
        error: 'Unknown start status: ' + current
      };
    }

    for (var i = startIdx; i < targetPath.length - 1; i++) {
      var next = targetPath[i + 1];
      var allowed = WORKFLOW_TRANSITIONS[current];
      if (!allowed || allowed.indexOf(next) === -1) {
        return {
          success: false,
          path: path,
          error: 'Cannot transition from "' + current + '" to "' + next + '"'
        };
      }
      current = next;
      path.push(current);
    }

    return { success: true, path: path, error: null };
  }

  // ---------------------------------------------------------------------------
  // Sample markdown content (mirrors the ticket description)
  // ---------------------------------------------------------------------------

  var SAMPLE_MARKDOWN = [
    '## Summary',
    '',
    'This task involves implementing a dummy component designed to validate',
    'the automated ticket creation pipeline.',
    '',
    '## Acceptance Criteria',
    '',
    '- [ ] A sample file or function is created.',
    '- [ ] The task description correctly renders all markdown elements.',
    '- [ ] Successful verification that DRAFT-001 maps correctly.',
    '- [ ] The task can be transitioned through standard workflow statuses.',
    '',
    '## Implementation Notes',
    '',
    '- No production code should be affected.',
    '- Check the logs of the ticket creation agent.',
    '- This serves as a baseline for future task generation.'
  ].join('\n');

  // ---------------------------------------------------------------------------
  // Main validation runner
  // ---------------------------------------------------------------------------

  /**
   * Runs all validation checks and returns a consolidated report.
   * @returns {{ draftKey: Object, markdown: Object, workflow: Object, overall: boolean }}
   */
  function runValidation() {
    // 1. Draft key mapping
    var draftResult = verifyDraftKeyMapping('DRAFT-001');

    // 2. Markdown element validation
    var requiredElements = draftResult.descriptor
      ? draftResult.descriptor.markdownElements
      : ['headers', 'lists', 'checkboxes'];
    var markdownResult = validateMarkdownElements(
      SAMPLE_MARKDOWN,
      requiredElements
    );

    // 3. Workflow transition
    var workflowResult = transitionThroughWorkflow('To Do');

    var overall =
      draftResult.found && markdownResult.valid && workflowResult.success;

    return {
      draftKey: draftResult,
      markdown: markdownResult,
      workflow: workflowResult,
      overall: overall
    };
  }

  // ---------------------------------------------------------------------------
  // Public API
  // ---------------------------------------------------------------------------

  var PipelineValidation = {
    DRAFT_KEY_MAP: DRAFT_KEY_MAP,
    WORKFLOW_TRANSITIONS: WORKFLOW_TRANSITIONS,
    containsHeaders: containsHeaders,
    containsLists: containsLists,
    containsCheckboxes: containsCheckboxes,
    validateMarkdownElements: validateMarkdownElements,
    verifyDraftKeyMapping: verifyDraftKeyMapping,
    transitionThroughWorkflow: transitionThroughWorkflow,
    runValidation: runValidation,
    SAMPLE_MARKDOWN: SAMPLE_MARKDOWN
  };

  // Export for Node.js / CommonJS environments (test runners)
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = PipelineValidation;
  }

  // Export for browser environments
  if (typeof window !== 'undefined') {
    window.PipelineValidation = PipelineValidation;
  }
})();
