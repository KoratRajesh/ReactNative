import { ReviewState } from '@types';

const mapValueToReviewState = (value: string) => {
  let reviewState = ReviewState.NA;

  switch (value) {
    case 'APPROVED':
      reviewState = ReviewState.Approved;
      break;
    case 'REJECTED':
      reviewState = ReviewState.Rejected;
      break;
    case 'UNDER_REVIEW':
      reviewState = ReviewState.UnderReview;
      break;
    case 'CHALLENGED':
      reviewState = ReviewState.Challenged;
      break;
  }

  return reviewState;
};

export { mapValueToReviewState };
