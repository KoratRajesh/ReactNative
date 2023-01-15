import { describe, expect, it } from '@jest/globals';

import { getAge } from './getAge';

describe('UTILS: getAge()', () => {
  it('returns age 0 for today as birth date', () => {
    expect(getAge(new Date())).toBe(0);
  });

  it('returns age 18 for exactly 18 years before today as birth date', () => {
    const birthDate = new Date();
    const currentYear = birthDate.getUTCFullYear();
    birthDate.setUTCFullYear(currentYear - 18);

    expect(getAge(birthDate)).toBe(18);
  });

  it('returns age more than 18 for birth year of 1998', () => {
    const birthDate = new Date();
    birthDate.setFullYear(1998);

    expect(getAge(birthDate)).toBeGreaterThan(18);
  });
});
