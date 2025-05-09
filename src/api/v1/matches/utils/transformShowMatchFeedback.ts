import {
  GetShowFeedbackAPIResponseRaw,
  GetShowFeedbackAPIResponse,
} from '../types';

const transformShowMatchFeedback = (
  data: GetShowFeedbackAPIResponseRaw
): GetShowFeedbackAPIResponse => {
  return {
    data: {
      isFeedbackThresholdReached: data.data.is_feedback_threshold_reached,
    },
    success: true,
  };
};

export default transformShowMatchFeedback;
