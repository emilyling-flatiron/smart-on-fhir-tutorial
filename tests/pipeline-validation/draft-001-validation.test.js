/**
 * Tests for DRAFT-001 Pipeline Validation
 *
 * Verifies the automated ticket creation pipeline by exercising:
 *   - Draft key mapping (DRAFT-001 -> expected descriptor)
 *   - Markdown element detection (headers, lists, checkboxes)
 *   - Workflow status transitions (To Do -> Done)
 *
 * Run with: node tests/pipeline-validation/draft-001-validation.test.js
 */

(function () {
  'use strict';

  var pv = require('./draft-001-validation');

  var passed = 0;
  var failed = 0;

  // -------------------------------------------------------------------------
  // Minimal assertion helpers
  // -------------------------------------------------------------------------

  function assert(condition, message) {
    if (condition) {
      passed++;
      console.log('  PASS: ' + message);
    } else {
      failed++;
      console.error('  FAIL: ' + message);
    }
  }

  function assertEqual(actual, expected, message) {
    assert(
      actual === expected,
      message + ' (expected ' + JSON.stringify(expected) + ', got ' + JSON.stringify(actual) + ')'
    );
  }

  function assertDeepEqual(actual, expected, message) {
    var match = JSON.stringify(actual) === JSON.stringify(expected);
    assert(
      match,
      message +
        ' (expected ' +
        JSON.stringify(expected) +
        ', got ' +
        JSON.stringify(actual) +
        ')'
    );
  }

  // -------------------------------------------------------------------------
  // Test suites
  // -------------------------------------------------------------------------

  console.log('\n=== DRAFT-001 Pipeline Validation Tests ===\n');

  // -- Draft key mapping ----------------------------------------------------
  console.log('Draft Key Mapping:');

  (function testDraftKeyFound() {
    var result = pv.verifyDraftKeyMapping('DRAFT-001');
    assert(result.found === true, 'DRAFT-001 key is found in the registry');
  })();

  (function testDraftKeyDescriptor() {
    var result = pv.verifyDraftKeyMapping('DRAFT-001');
    assertEqual(
      result.descriptor.title,
      'Implement test task example',
      'DRAFT-001 descriptor has correct title'
    );
  })();

  (function testDraftKeyStatus() {
    var result = pv.verifyDraftKeyMapping('DRAFT-001');
    assertEqual(
      result.descriptor.status,
      'To Do',
      'DRAFT-001 initial status is "To Do"'
    );
  })();

  (function testDraftKeyAllowedStatuses() {
    var result = pv.verifyDraftKeyMapping('DRAFT-001');
    assertDeepEqual(
      result.descriptor.allowedStatuses,
      ['To Do', 'In Progress', 'In Review', 'Done'],
      'DRAFT-001 has correct allowed statuses'
    );
  })();

  (function testUnknownDraftKey() {
    var result = pv.verifyDraftKeyMapping('DRAFT-999');
    assert(result.found === false, 'Unknown draft key returns found=false');
    assert(result.descriptor === null, 'Unknown draft key returns null descriptor');
  })();

  // -- Markdown element validation ------------------------------------------
  console.log('\nMarkdown Element Validation:');

  (function testContainsHeaders() {
    assert(pv.containsHeaders('## Hello'), 'Detects h2 header');
    assert(pv.containsHeaders('# Top'), 'Detects h1 header');
    assert(!pv.containsHeaders('No headers here'), 'Returns false when no headers');
  })();

  (function testContainsLists() {
    assert(pv.containsLists('- item one'), 'Detects dash list item');
    assert(pv.containsLists('* item two'), 'Detects asterisk list item');
    assert(!pv.containsLists('No list here'), 'Returns false when no lists');
  })();

  (function testContainsCheckboxes() {
    assert(pv.containsCheckboxes('- [ ] unchecked'), 'Detects unchecked checkbox');
    assert(pv.containsCheckboxes('- [x] checked'), 'Detects checked checkbox');
    assert(!pv.containsCheckboxes('- plain item'), 'Returns false for plain list');
  })();

  (function testValidateMarkdownElements() {
    var result = pv.validateMarkdownElements(pv.SAMPLE_MARKDOWN, [
      'headers',
      'lists',
      'checkboxes'
    ]);
    assert(result.valid === true, 'SAMPLE_MARKDOWN contains all required elements');
    assert(result.results.headers === true, 'Headers detected in sample');
    assert(result.results.lists === true, 'Lists detected in sample');
    assert(result.results.checkboxes === true, 'Checkboxes detected in sample');
  })();

  (function testValidateMarkdownMissingElements() {
    var result = pv.validateMarkdownElements('plain text', [
      'headers',
      'lists',
      'checkboxes'
    ]);
    assert(result.valid === false, 'Plain text fails markdown validation');
  })();

  // -- Workflow transitions -------------------------------------------------
  console.log('\nWorkflow Transitions:');

  (function testFullWorkflowTransition() {
    var result = pv.transitionThroughWorkflow('To Do');
    assert(result.success === true, 'Full workflow transition succeeds');
    assertDeepEqual(
      result.path,
      ['To Do', 'In Progress', 'In Review', 'Done'],
      'Transition path is correct'
    );
    assert(result.error === null, 'No errors during transition');
  })();

  (function testPartialWorkflowTransition() {
    var result = pv.transitionThroughWorkflow('In Progress');
    assert(result.success === true, 'Partial workflow transition succeeds');
    assertDeepEqual(
      result.path,
      ['In Progress', 'In Review', 'Done'],
      'Partial path is correct'
    );
  })();

  (function testInvalidStartStatus() {
    var result = pv.transitionThroughWorkflow('Unknown');
    assert(result.success === false, 'Invalid start status fails');
    assertEqual(result.error, 'Unknown start status: Unknown', 'Error message is correct');
  })();

  // -- Full validation run --------------------------------------------------
  console.log('\nFull Validation Run:');

  (function testRunValidation() {
    var report = pv.runValidation();
    assert(report.overall === true, 'Overall validation passes');
    assert(report.draftKey.found === true, 'Draft key found in full run');
    assert(report.markdown.valid === true, 'Markdown valid in full run');
    assert(report.workflow.success === true, 'Workflow succeeds in full run');
  })();

  // -------------------------------------------------------------------------
  // Summary
  // -------------------------------------------------------------------------

  console.log('\n--- Results ---');
  console.log('Passed: ' + passed);
  console.log('Failed: ' + failed);
  console.log('Total:  ' + (passed + failed));
  console.log('');

  if (failed > 0) {
    console.error('DRAFT-001 validation FAILED');
    process.exit(1);
  } else {
    console.log('DRAFT-001 validation PASSED');
    process.exit(0);
  }
})();
