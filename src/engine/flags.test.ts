import { describe, expect, it } from 'vitest';
import { applyFlagSets, areConditionsMet, matchesCondition } from './flags';

describe('applyFlagSets', () => {
  it('merges sets over existing flags without mutating the input', () => {
    const flags = { trust_level: 0, identity_honest: false };
    const next = applyFlagSets(flags, { trust_level: 1, risk_taken: true });

    expect(next).toEqual({ trust_level: 1, identity_honest: false, risk_taken: true });
    expect(flags).toEqual({ trust_level: 0, identity_honest: false });
  });

  it('returns the same reference when there is nothing to apply', () => {
    const flags = { a: true };
    expect(applyFlagSets(flags)).toBe(flags);
    expect(applyFlagSets(flags, {})).toBe(flags);
  });
});

describe('matchesCondition', () => {
  it('checks equality for boolean, number and string values', () => {
    expect(matchesCondition({ honest: true }, { flag: 'honest', equals: true })).toBe(true);
    expect(matchesCondition({ honest: false }, { flag: 'honest', equals: true })).toBe(false);
    expect(matchesCondition({ trust: 2 }, { flag: 'trust', equals: 2 })).toBe(true);
    expect(matchesCondition({ route: 'a' }, { flag: 'route', equals: 'b' })).toBe(false);
  });

  it('treats equals: 0 as an equality check, not as missing', () => {
    expect(matchesCondition({ mistakes: 0 }, { flag: 'mistakes', equals: 0 })).toBe(true);
    expect(matchesCondition({ mistakes: 1 }, { flag: 'mistakes', equals: 0 })).toBe(false);
    expect(matchesCondition({}, { flag: 'mistakes', equals: 0 })).toBe(false);
  });

  it('checks flag existence when equals is omitted', () => {
    expect(matchesCondition({ met: false }, { flag: 'met' })).toBe(true);
    expect(matchesCondition({ met: 0 }, { flag: 'met' })).toBe(true);
    expect(matchesCondition({}, { flag: 'met' })).toBe(false);
  });
});

describe('areConditionsMet', () => {
  it('is true when there are no conditions', () => {
    expect(areConditionsMet({})).toBe(true);
    expect(areConditionsMet({ a: 1 }, [])).toBe(true);
  });

  it('requires every condition to match', () => {
    const flags = { trust_level: 2, identity_honest: true };
    expect(
      areConditionsMet(flags, [
        { flag: 'trust_level', equals: 2 },
        { flag: 'identity_honest', equals: true },
      ]),
    ).toBe(true);
    expect(
      areConditionsMet(flags, [
        { flag: 'trust_level', equals: 2 },
        { flag: 'risk_taken', equals: true },
      ]),
    ).toBe(false);
  });
});
