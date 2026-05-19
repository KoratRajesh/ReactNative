import { useQuery, UseQueryOptions } from '@tanstack/react-query';
import Constants from 'expo-constants';

import { useQueryClient } from '@providers';

import { Logger, QueryKeyGenerator } from '@utils';
import { useSignInStatus } from './auth';
import { FetchFlowProductsResponse } from '@api/v1/products/types';

const REQUEST_RETRY_COUNT: number =
  Constants.expoConfig?.extra?.requestRetryCount;

export type QueryData = {
  showNotificationIntervention: boolean;
  showChatIntervention: boolean;
  showEditProfileIntervention: boolean;
  showMemeSwipesEditProfileIntervention: boolean;
  showRatingReviewIntervention: boolean;
  showRatingReferralPrompt: boolean;
  showPauseModeIntervention: boolean;
  showEmailSecurityIntervention: boolean;
  showEmailNotificationPrompt: boolean;
  verificationNudgePostMatchRec: {
    showIntervention: boolean;
    name: string;
    photoUrl: string;
  };
  // showFreeComplimentCard: boolean;
  showRushedSwipesDetected: {
    showIntervention: boolean;
    oldScore: number;
    showShortcutNudge: boolean;
  };
  showUnidirectionalSwipeDetected: {
    showIntervention: boolean;
    title: string;
    info: string;
    highlightedWords: string[];
    oldScore: number;
  };
  showRenewalOffer: boolean;
  showSinglesDayOffer: boolean;
  showWeekendOffer: boolean;
  showWelcomeOffer: {
    showIntervention: boolean;
    isForReminder: boolean;
  };
  showTwoXMemeModalActive: boolean;
  showNudgeShortcutIntervention: boolean;
  showShortcutPurchaseDropOff: {
    showIntervention: boolean;
    screenDetails: FetchFlowProductsResponse;
    highlightedWords: string[];
  };
  showOracleIntro: {
    showIntervention: boolean;
    interviewType: 'about_me' | 'ideal_match';
  };
  showMatchMakerD2Intro: boolean;
  showPeopleFinderD2Intro: boolean;
};
interface Options<TData>
  extends Omit<
    UseQueryOptions<QueryData, unknown, TData, string[]>,
    'queryKey' | 'queryFn' | 'cacheTime' | 'select'
  > {
  select?: (data: QueryData) => TData;
}

const useInterventionDataQuery = <T = QueryData>(options?: Options<T>) => {
  const { isSignedIn } = useSignInStatus();
  const queryClient = useQueryClient();

  const interventionQuery = useQuery({
    queryKey: QueryKeyGenerator.Intervention(),
    queryFn: async ({ queryKey }) => {
      const previousData = queryClient.getQueryData<QueryData>(queryKey);

      // TODO: Handle de-duplication.
      if (previousData) {
        return previousData;
      } else {
        return null;
      }
    },
    enabled: isSignedIn,
    refetchOnReconnect: false,
    refetchOnWindowFocus: false,
    retry: REQUEST_RETRY_COUNT,
    onError: () => {
      Logger.error({
        error: new Error('Failed to fetch swipeable memes'),
      });
    },
    ...options,
  });

  return interventionQuery;
};

export default useInterventionDataQuery;
export type { QueryData as InterventionQueryData };
