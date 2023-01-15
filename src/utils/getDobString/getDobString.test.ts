import { describe, expect, it } from '@jest/globals';

import { getDobString } from './getDobString';

describe('UTILS: getDobString()', () => {
  it('returns 1998-10-29 for DOB of 29 October, 1998', () => {
    const dob = new Date();
    dob.setUTCDate(29);
    dob.setUTCMonth(9);
    dob.setUTCFullYear(1998);

    expect(getDobString(dob)).toBe('1998-10-29');
  });
});
