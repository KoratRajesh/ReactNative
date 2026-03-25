import { AnalyticsManager, EventEnum } from '@managers';
import { useUserDetailsQuery, useWelcomeApiQuery } from '@hooks';

/** All screens the guard may redirect to when a required field is missing. */
export type OnboardingRedirectScreen =
  | 'NameGenderForm'
  | 'NameGenderFormNonAd'
  | 'AgeForm'
  | 'AgeFormNonAd'
  | 'GenderForm'
  | 'MatchPreferences'
  | 'MatchPreferencesInit'
  | 'DatingIntention';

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
  const { data: userDetails, refetch } = useUserDetailsQuery({
    select: (data) => ({
      firstName: data.firstName,
      gender: data.gender,
      dobTs: data.dobTs,
      matchWithGenders: data.matchWithGenders,
      datingIntentions: data.datingIntentions,
    }),
  });

  const isNewFlow = welcomeData?.onboardingFlowInit === 'NEW';

  const checkAndRedirect = async (): Promise<boolean> => {
    await refetch();

    const hasName = !!userDetails?.firstName?.trim();
    const hasGender = !!userDetails?.gender;
    const hasDob = !!userDetails?.dobTs;
    const hasMatchPreferences =
      (userDetails?.matchWithGenders?.length ?? 0) > 0;
    const hasDatingIntentions = !!userDetails?.datingIntentions;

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

    return false;
  };

  return { checkAndRedirect };
};
