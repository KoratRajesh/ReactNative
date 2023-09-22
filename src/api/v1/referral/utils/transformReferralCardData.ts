import { Referral, ReferralRaw } from '../types';

/**
 * Transforms raw referral card data into a structured referral object.
 * @param rawData - The raw referral card data.
 * @returns The transformed referral object.
 */
const transformReferralCardData = (rawData: ReferralRaw): Referral => {
  return {
    title: rawData.title,
    body: rawData.body,
    progressBarDetails: {
      invitedCount: rawData.progress_bar_details.invited_count,
      totalCount: rawData.progress_bar_details.total_count,
    },
    premiumBoughtUserCount: rawData.premium_bought_user_count,
  };
};

export default transformReferralCardData;
