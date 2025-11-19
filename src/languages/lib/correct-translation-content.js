/**
 * Correct common translation content corruptions
 *
 * This module provides utilities to fix common mistakes in translated content,
 * particularly focusing on Liquid template syntax errors that occur during translation.
 *
 * @module correct-translation-content
 */

/**
 * Corrects translated content strings by fixing common Liquid template syntax errors
 *
 * These are common mistakes made by translations that are specific to Liquid syntax.
 * It's prevalent in all translations, which is why it's not per-language specific.
 *
 * Common patterns fixed:
 * - {{% data variables. → {% data variables.
 * - {%%data variables. → {% data variables.
 * - {{% data reusables. → {% data reusables.
 * - {%%data reusables. → {% data reusables.
 * - {{% ifversion  → {% ifversion
 *
 * @param {string} content - The content to correct
 * @param {string} englishContent - The original English content (for reference, not used in basic corrections)
 * @param {Object} context - Additional context (optional, for future extensions)
 * @returns {string} The corrected content
 */
export function correctTranslatedContentStrings(content, englishContent, context = {}) {
  if (!content || typeof content !== 'string') {
    return content;
  }

  // These are common mistakes made by translations that are specific.
  // It's prevalent in all translations so that's why it's not per-language.
  // It's important though that this happens after the other per-language
  // specific fixes above. For example `{{% данных variables...`
  content = content.replaceAll('{{% data variables.', '{% data variables.');
  content = content.replaceAll('{%%data variables.', '{% data variables.');
  content = content.replaceAll('{{% data reusables.', '{% data reusables.');
  content = content.replaceAll('{%%data reusables.', '{% data reusables.');
  content = content.replaceAll('{{% ifversion ', '{% ifversion ');

  return content;
}

/**
 * Validates if content contains common Liquid template corruptions
 *
 * @param {string} content - The content to validate
 * @returns {boolean} True if corruptions are found, false otherwise
 */
export function hasLiquidCorruptions(content) {
  if (!content || typeof content !== 'string') {
    return false;
  }

  const corruptionPatterns = [
    '{{% data variables.',
    '{%%data variables.',
    '{{% data reusables.',
    '{%%data reusables.',
    '{{% ifversion ',
  ];

  return corruptionPatterns.some(pattern => content.includes(pattern));
}

/**
 * Counts the number of Liquid template corruptions in content
 *
 * @param {string} content - The content to analyze
 * @returns {number} The count of corruptions found
 */
export function countLiquidCorruptions(content) {
  if (!content || typeof content !== 'string') {
    return 0;
  }

  const corruptionPatterns = [
    '{{% data variables.',
    '{%%data variables.',
    '{{% data reusables.',
    '{%%data reusables.',
    '{{% ifversion ',
  ];

  return corruptionPatterns.reduce((count, pattern) => {
    const matches = content.split(pattern).length - 1;
    return count + matches;
  }, 0);
}
