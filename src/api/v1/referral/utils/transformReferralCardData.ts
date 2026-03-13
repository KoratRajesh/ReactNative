import { convertKeysToCamel } from '@utils';
import { Referral, ReferralRaw } from '../types';

/**
 * Transforms raw referral card data into a structured referral object.
 * @param rawData - The raw referral card data.
 * @returns The transformed referral object.
 */
const transformReferralCardData = (rawData: ReferralRaw): Referral => {
  return {
    title: rawData.title,
    progressBarDetails: rawData.progress_bar_details
      ? {
          invitedCount: rawData.progress_bar_details.invited_count,
          maxCount: rawData.progress_bar_details.max_count,
        }
      : undefined,
    premiumBoughtUserCount: rawData.premium_bought_user_count,
    cta: rawData.cta,
    shareMessage: rawData.share_message,
    isEligible: rawData.is_eligible,
    bottomSheetGift: rawData.bottom_sheet_gift,
    bottomSheetSubtitle: rawData.bottom_sheet_subtitle,
    bottomSheetTitle: rawData.bottom_sheet_title,
    giftImageUrl: rawData.gift_image_url,
    header: rawData.header,
    icon: rawData.icon,
    subtitle: rawData.subtitle,
    userVariant: rawData.user_variant,
    miscInfo: rawData.misc_info,
    bottomSheetHeader: rawData.bottom_sheet_header,
    sharedProfiles: convertKeysToCamel(rawData.shared_profiles) as {
      name: string;
      profilePic: string;
    }[],
  };
};

export default transformReferralCardData;
