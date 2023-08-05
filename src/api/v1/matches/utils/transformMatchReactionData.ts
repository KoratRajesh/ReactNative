import { ReactToMatchAPIRawPayload, ReactToMatchData } from '../types';

const transformData = (data: ReactToMatchData) => {
  const transformedData: ReactToMatchAPIRawPayload = {
    status: data.status === 'snooze' ? false : true,
    user_actions: {
      compliments: data.userActions?.compliments?.map((compliment) => ({
        complimented_on_asset: compliment.complimentedOnAsset,
        message: compliment.message,
        section: compliment.section,
      })),
      is_superliked: data.userActions?.isSuperliked,
    },
  };

  return transformedData;
};

export default transformData;
