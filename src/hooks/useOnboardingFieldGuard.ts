import { AnalyticsManager, EventEnum } from '@managers';
import { useUserDetailsQuery, useWelcomeApiQuery } from '@hooks';
import { FlowName } from '@api/v1/auth/types';

/** All screens the guard may redirect to when a required field is missing. */
export type OnboardingRedirectScreen =
  | 'NameGenderForm'
  | 'NameGenderFormNonAd'
  | 'AgeForm'
  | 'AgeFormNonAd'
  | 'GenderForm'
  | 'MatchPreferences'
  | 'MatchPreferencesInit'
  | 'DatingIntention'
  | 'PhotoUpload';

interface Options {
  /** Screen name reported in analytics events. */
  screen: string;
  /** Called with the target screen name when a required field is missing. */
  navigateTo: (screen: OnboardingRedirectScreen) => void;
  /**
   * Screen name to use for the match-preferences redirect.
   * Defaults to 'MatchPreferences'.
   */
  matchPreferencesScreen?: OnboardingRedirectScreen;
}

/**
 * Checks whether all required onboarding fields are present on the freshly-
 * fetched user profile. If a field is missing, logs the analytics event and
 * calls `navigateTo` with the correct target screen, then returns `true` so
 * the caller knows it should bail out. Returns `false` when all fields are
 * present.
 */
export const useOnboardingFieldGuard = ({
  screen,
  navigateTo,
  matchPreferencesScreen = 'MatchPreferences',
}: Options) => {
  const { data: welcomeData } = useWelcomeApiQuery();
  const { refetch } = useUserDetailsQuery({
    select: (data) => ({
      firstName: data.firstName,
      gender: data.gender,
      dobTs: data.dobTs,
      matchWithGenders: data.matchWithGenders,
      datingIntentions: data.datingIntentions,
      userMedia: data.userMedia,
      flowName: data.flowName,
    }),
  });

  const isNewFlow = welcomeData?.onboardingFlowInit === 'NEW';

  const checkAndRedirect = async (): Promise<boolean> => {
    const { data: freshData } = await refetch();
    const hasName = !!freshData?.firstName?.trim();
    const hasGender = !!freshData?.gender;
    const hasDob = !!freshData?.dobTs;
    const hasMatchPreferences = (freshData?.matchWithGenders?.length ?? 0) > 0;
    const hasDatingIntentions = !!freshData?.datingIntentions;
    const hasValidPhoto = (freshData?.userMedia?.length ?? 0) > 0;

    if (!hasName) {
      console.log('Redirecting to name form');
      AnalyticsManager.logEvent({
        eventType: EventEnum.Onboarding,
        eventName: 'Missing field redirect',
        properties: { missing_field: 'first_name', screen },
      });
      navigateTo(isNewFlow ? 'NameGenderForm' : 'NameGenderFormNonAd');
      return true;
    }
    if (!hasDob) {
      console.log('DOB is missing, redirecting to AgeForm');
      AnalyticsManager.logEvent({
        eventType: EventEnum.Onboarding,
        eventName: 'Missing field redirect',
        properties: { missing_field: 'dob', screen },
      });
      navigateTo(isNewFlow ? 'AgeForm' : 'AgeFormNonAd');
      return true;
    }
    if (!hasGender) {
      console.log('Redirecting to gender form');
      AnalyticsManager.logEvent({
        eventType: EventEnum.Onboarding,
        eventName: 'Missing field redirect',
        properties: { missing_field: 'gender', screen },
      });
      navigateTo(isNewFlow ? 'NameGenderForm' : 'GenderForm');
      return true;
    }
    if (!hasMatchPreferences) {
      console.log('Redirecting to match preferences form');
      AnalyticsManager.logEvent({
        eventType: EventEnum.Onboarding,
        eventName: 'Missing field redirect',
        properties: { missing_field: 'match_with_gender', screen },
      });
      navigateTo(matchPreferencesScreen);
      return true;
    }
    if (!hasDatingIntentions) {
      console.log('Redirecting to dating intentions form');
      AnalyticsManager.logEvent({
        eventType: EventEnum.Onboarding,
        eventName: 'Missing field redirect',
        properties: { missing_field: 'dating_intentions', screen },
      });
      navigateTo('DatingIntention');
      return true;
    }
    if (freshData?.flowName !== FlowName.EXPLORE_MODE && !hasValidPhoto) {
      console.log('Redirecting to photo upload');
      AnalyticsManager.logEvent({
        eventType: EventEnum.Onboarding,
        eventName: 'Missing field redirect',
        properties: { missing_field: 'photo', screen },
      });
      navigateTo('PhotoUpload');
      return true;
    }

    return false;
  };

  return { checkAndRedirect };
};
