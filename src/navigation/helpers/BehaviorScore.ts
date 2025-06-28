import { RecentImpacts, SectionWiseScores } from '@api/v2/users/behaviourScore/types';
import { colors } from '@foundation';
export const getInfotext = (
  type: RecentImpacts,
  checklistState: string,
  age: number,
  matchWithMinAge: number,
  matchWithMaxAge: number,
  sectionWiseScores: SectionWiseScores | undefined
) => {
  switch (type) {
    case RecentImpacts.PROFILE_COMPLETION_PERCENTAGE:
    case RecentImpacts.PROFILE_COMPLETION:
      const profileCompletionImprovable = sectionWiseScores?.profileQuality?.profileCompletion?.improvable || 0;
      if(profileCompletionImprovable === 0){
        return 'Woohoo! Your completed profile is in the top 5%  🎉';
      }else{
        return 'Complete your profile to get more likes than usual';
      }
    case RecentImpacts.FACE_PHOTO_MATCHES:
      const facePhotoUploadImprovable =sectionWiseScores?.profileQuality?.facePhotoUpload?.improvable || 0;
      return  facePhotoUploadImprovable == 0? 'Yayy! Well done adding photos, your profile is now 10x better.': 'Clear face photos = 10x higher matches. Upload now!';
    case RecentImpacts.PROFILE_VERIFICATION:
      if (checklistState === 'GOOD') {
        return 'Verification completed ✅ Your profile now builds more trust.';
      }
      return 'Verify your profile now. Build trust & stand out from the rest ';
    case RecentImpacts.FAILED_VERIFICATION_ATTEMPTS:
      return 'Too many failed attempts. Try verifying with a clearer photo.';
    case RecentImpacts.PROFILE_REPORTS:
      return 'Multiple people reported you. Improve your behavior or you will get banned';
    case RecentImpacts.NSFW_MESSAGE:
      return '⚠️ Warning: Inappropriate message detected. Improve your behavior or you will get banned';
    case RecentImpacts.RAGE_MEME_SWIPE:
      if (checklistState === 'GOOD') {
        return 'Don’t swipe memes in a rush. React  honestly!';
      }
      return 'Rushed swipes detected. swiping too quickly will affect your match quality';
    case RecentImpacts.ABNORMAL_AGE_RANGE: {
      const gapFromUserMin = Math.abs(age - matchWithMinAge);
      const gapFromUserMax = Math.abs(matchWithMaxAge - age);
      const ageRange = matchWithMaxAge - matchWithMinAge;
      if (gapFromUserMin > 7 || gapFromUserMax > 7) {
        return `You're ${age} but you’re looking for ${matchWithMinAge}-${matchWithMaxAge}? Set age near ${age} for safer matches.`;
      }
      if (ageRange > 7) {
        return `You’re looking for ${matchWithMinAge}-${matchWithMaxAge}? Age range is too wide for quality matching.`;
      }
      return `Perfect! You’ve picked a great match range 👍`;
    }
    case RecentImpacts.UNIDIRECTIONAL_MEME_SWIPE:
      if (checklistState === 'GOOD') {
        return [
          {
            text: 'We have 3 meme swipes ',
          },
          {
            text: 'Lol ',
            style: { color: colors.semantics.aquaGreen },
          },
          {
            text: '➡️ ',
          },
          {
            text: 'Meh ',
            style: { color: colors.semantics.cinnamonRed },
          },
          {
            text: '⬅️ ',
          },
          {
            text: 'Relate ',
            style: { color: colors.primary.blueShadesBlue_4 },
          },
          {
            text: 'try all! Show us your taste',
          },
        ];
      }
      return [
        {
          text: 'Only one direction swipe detected. Did you know there are 3 swipe gestures ',
        },
        {
          text: 'Lol ',
          style: { color: colors.semantics.aquaGreen },
        },
        {
          text: '➡️ ',
        },
        {
          text: 'Meh ',
          style: { color: colors.semantics.cinnamonRed },
        },
        {
          text: '⬅️ ',
        },
        {
          text: 'Relate',
          style: { color: colors.primary.blueShadesBlue_4 },
        },
        {
          text: '⬆️',
        },
      ];
    case RecentImpacts.NORMAL_MEME_SWIPE:
      if (checklistState === 'GOOD') {
        return 'Great job swiping memes today. We are learning your humor & trends.';
      }
      return 'Swipe 10+ memes daily to help us learn your vibe for better matches';
    default:
      return '';
  }
};
