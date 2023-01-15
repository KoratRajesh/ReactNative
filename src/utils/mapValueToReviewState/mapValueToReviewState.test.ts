import { describe, expect, it } from '@jest/globals';

import { mapValueToReviewState } from './mapValueToReviewState';
import { ReviewState } from '@types';

describe('UTILS: mapValueToReviewState()', () => {
  it('returns correct review state for specific inputs', () => {
    expect(mapValueToReviewState('APPROVED')).toBe(ReviewState.Approved);
    expect(mapValueToReviewState('REJECTED')).toBe(ReviewState.Rejected);
    expect(mapValueToReviewState('CHALLENGED')).toBe(ReviewState.Challenged);
    expect(mapValueToReviewState('UNDER_REVIEW')).toBe(ReviewState.UnderReview);
    expect(mapValueToReviewState('NA')).toBe(ReviewState.NA);
  });

  it('returns NA state for any other input', () => {
    expect(mapValueToReviewState('RANDOM_STATE')).toBe(ReviewState.NA);
    expect(mapValueToReviewState('UNKNOWN_STATE')).toBe(ReviewState.NA);
  });
});
