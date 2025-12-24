import { Logger, QueryKeyGenerator } from '@utils';
import { UseQueryOptions, useQuery } from '@tanstack/react-query';

import Constants from 'expo-constants';
import { useQueryClient } from '@providers';
import { useSignInStatus } from './auth';

const REQUEST_RETRY_COUNT: number =
  Constants.expoConfig?.extra?.requestRetryCount;

export const DeeplinkScreenNames = {
  SY: 'sy',
  MEME: 'meme',
  CHAT: 'chat',
  SHORTCUT: 'shortcut',
  AI: 'ai',
  INSIGHTS: 'insights',
  PROFILE_EDIT: 'profileEdit',
  MATCH_PREF: 'matchPref',
  MEME_PREF: 'memePref',
  PREMIUM: 'premium',
  AI_FOR_PROFILE: 'aiforprofile',
  BOOST: 'boost',
} as const;

export type DeeplinkScreenNames =
  typeof DeeplinkScreenNames[keyof typeof DeeplinkScreenNames];

const validScreens = Object.values(DeeplinkScreenNames);
export const isValidDeeplinkScreen = (
  value: string
): value is DeeplinkScreenNames => {
  return validScreens.includes(value as DeeplinkScreenNames);
};

export type QueryData = {
  screen?: DeeplinkScreenNames;
  url: string;
  personaId?: number;
  navigated: boolean;
  otherData?: {
    postId?: number;
  };
  readData?: boolean;
};
interface Options<TData>
  extends Omit<
    UseQueryOptions<QueryData, unknown, TData, string[]>,
    'queryKey' | 'queryFn' | 'cacheTime' | 'select'
  > {
  select?: (data: QueryData) => TData;
}

const useDeeplinkDataQuery = <T = QueryData>(options?: Options<T>) => {
  const { isSignedIn } = useSignInStatus();
  const queryClient = useQueryClient();

  const interventionQuery = useQuery({
    queryKey: QueryKeyGenerator.DeeplinkInfo(),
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

export default useDeeplinkDataQuery;
export type { QueryData as DeeplinkQueryData };
