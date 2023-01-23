import { mapValueToReviewState } from '@utils';

import { ReviewState } from '@types';

const mapReviewStateToPicState = (reviewStateRaw?: string) => {
  if (!reviewStateRaw) {
    return 'noImage';
  }

  const reviewState = mapValueToReviewState(reviewStateRaw);
  switch (reviewState) {
    case ReviewState.Approved:
      return 'approved';
    case ReviewState.Rejected:
      return 'rejected';
  }
};

export default mapReviewStateToPicState;
