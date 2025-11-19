/**
 * Tests for correct-translation-content module
 */

import { describe, it, expect } from 'vitest';
import {
  correctTranslatedContentStrings,
  hasLiquidCorruptions,
  countLiquidCorruptions,
} from '../lib/correct-translation-content.js';

describe('correctTranslatedContentStrings', () => {
  it('should fix {{% data variables. to {% data variables.', () => {
    const input = 'Some text {{% data variables.product.prodname_dotcom %} more text';
    const expected = 'Some text {% data variables.product.prodname_dotcom %} more text';
    const result = correctTranslatedContentStrings(input, '', {});
    expect(result).toBe(expected);
  });

  it('should fix {%%data variables. to {% data variables.', () => {
    const input = 'Some text {%%data variables.product.prodname_dotcom %} more text';
    const expected = 'Some text {% data variables.product.prodname_dotcom %} more text';
    const result = correctTranslatedContentStrings(input, '', {});
    expect(result).toBe(expected);
  });

  it('should fix {{% data reusables. to {% data reusables.', () => {
    const input = 'Some text {{% data reusables.enterprise.example %} more text';
    const expected = 'Some text {% data reusables.enterprise.example %} more text';
    const result = correctTranslatedContentStrings(input, '', {});
    expect(result).toBe(expected);
  });

  it('should fix {%%data reusables. to {% data reusables.', () => {
    const input = 'Some text {%%data reusables.enterprise.example %} more text';
    const expected = 'Some text {% data reusables.enterprise.example %} more text';
    const result = correctTranslatedContentStrings(input, '', {});
    expect(result).toBe(expected);
  });

  it('should fix {{% ifversion to {% ifversion', () => {
    const input = '{{% ifversion fpt %}Some conditional text{% endif %}';
    const expected = '{% ifversion fpt %}Some conditional text{% endif %}';
    const result = correctTranslatedContentStrings(input, '', {});
    expect(result).toBe(expected);
  });

  it('should fix multiple corruptions in one content', () => {
    const input =
      '{{% data variables.product.prodname_dotcom %} and {%%data reusables.example %} with {{% ifversion fpt %}';
    const expected =
      '{% data variables.product.prodname_dotcom %} and {% data reusables.example %} with {% ifversion fpt %}';
    const result = correctTranslatedContentStrings(input, '', {});
    expect(result).toBe(expected);
  });

  it('should return unchanged content when no corruptions exist', () => {
    const input = 'Some text {% data variables.product.prodname_dotcom %} more text';
    const result = correctTranslatedContentStrings(input, '', {});
    expect(result).toBe(input);
  });

  it('should handle empty string', () => {
    const result = correctTranslatedContentStrings('', '', {});
    expect(result).toBe('');
  });

  it('should handle null or undefined input', () => {
    expect(correctTranslatedContentStrings(null, '', {})).toBeNull();
    expect(correctTranslatedContentStrings(undefined, '', {})).toBeUndefined();
  });

  it('should handle non-string input', () => {
    expect(correctTranslatedContentStrings(123, '', {})).toBe(123);
    expect(correctTranslatedContentStrings({}, '', {})).toEqual({});
  });
});

describe('hasLiquidCorruptions', () => {
  it('should return true when corruptions exist', () => {
    expect(hasLiquidCorruptions('{{% data variables.product %}}')).toBe(true);
    expect(hasLiquidCorruptions('{%%data variables.product %}}')).toBe(true);
    expect(hasLiquidCorruptions('{{% data reusables.example %}}')).toBe(true);
    expect(hasLiquidCorruptions('{%%data reusables.example %}}')).toBe(true);
    expect(hasLiquidCorruptions('{{% ifversion fpt %}text{% endif %}')).toBe(true);
  });

  it('should return false when no corruptions exist', () => {
    expect(hasLiquidCorruptions('{% data variables.product %}')).toBe(false);
    expect(hasLiquidCorruptions('{% data reusables.example %}')).toBe(false);
    expect(hasLiquidCorruptions('{% ifversion fpt %}text{% endif %}')).toBe(false);
    expect(hasLiquidCorruptions('Regular text without Liquid')).toBe(false);
  });

  it('should handle edge cases', () => {
    expect(hasLiquidCorruptions('')).toBe(false);
    expect(hasLiquidCorruptions(null)).toBe(false);
    expect(hasLiquidCorruptions(undefined)).toBe(false);
  });
});

describe('countLiquidCorruptions', () => {
  it('should count corruptions correctly', () => {
    expect(countLiquidCorruptions('{{% data variables.product %}}')).toBe(1);
    expect(
      countLiquidCorruptions('{{% data variables.product %}} and {%%data variables.test %}')
    ).toBe(2);
    expect(
      countLiquidCorruptions(
        '{{% data variables.a %}} {{% data reusables.b %}} {{% ifversion fpt %}'
      )
    ).toBe(3);
  });

  it('should return 0 when no corruptions exist', () => {
    expect(countLiquidCorruptions('{% data variables.product %}')).toBe(0);
    expect(countLiquidCorruptions('Regular text')).toBe(0);
    expect(countLiquidCorruptions('')).toBe(0);
  });

  it('should handle edge cases', () => {
    expect(countLiquidCorruptions(null)).toBe(0);
    expect(countLiquidCorruptions(undefined)).toBe(0);
  });

  it('should count multiple occurrences of the same pattern', () => {
    expect(
      countLiquidCorruptions(
        '{{% data variables.a %}} text {{% data variables.b %}} more {{% data variables.c %}'
      )
    ).toBe(3);
  });
});
