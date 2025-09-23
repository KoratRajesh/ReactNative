import { useQuery, UseQueryOptions } from '@tanstack/react-query';
import Constants from 'expo-constants';

import { useQueryClient } from '@providers';

import { Logger, QueryKeyGenerator } from '@utils';
import { useSignInStatus } from '../auth';
import { SectionType } from '@api/v1';
import { Compliment } from '@types';

const REQUEST_RETRY_COUNT: number =
  Constants.expoConfig?.extra?.requestRetryCount;

type ComplimentData = {
  id: SectionType;
  isSelected: boolean;
  title: string;
  complimentDraft: string;
  aiCompliment?: string;
  option_index?: number;
  item_index?: number;
  complimentData?: Compliment;
};

type ComplimentMetaData = {
  showComplimentNudge: boolean;
  nudgeMatchIds: Set<number>;
  complimentSection: SectionType;
  nudgeShown: boolean;
  firstName: string;
};

type QueryData = {
  complimentableSections: Map<SectionType, ComplimentData>;
  currentCompliment: ComplimentData;
  meta: ComplimentMetaData;
};
const initialData: QueryData = {
  complimentableSections: new Map(),
  currentCompliment: {
    complimentDraft: '',
    id: 'PHOTO_DUMP',
    isSelected: false,
    title: 'Photo Dump',
    complimentData: {
      complimentedOnAsset: {
        id: 0,
      },
      message: '',
      section: 'PHOTO_DUMP',
    },
  },
  meta: {
    showComplimentNudge: false,
    nudgeMatchIds: new Set(),
    complimentSection: 'PHOTO_DUMP',
    nudgeShown: false,
    firstName: '',
  },
};
interface Options<TData>
  extends Omit<
    UseQueryOptions<QueryData, unknown, TData, string[]>,
    'queryKey' | 'queryFn' | 'cacheTime' | 'select'
  > {
  select?: (data: QueryData) => TData;
}

const useLocalComplimentData = <T = QueryData>(options?: Options<T>) => {
  const { isSignedIn } = useSignInStatus();
  const queryClient = useQueryClient();

  const query = useQuery({
    queryKey: QueryKeyGenerator.LocalComplimentData(),
    queryFn: async ({ queryKey }) => {
      const previousData = queryClient.getQueryData<QueryData>(queryKey);
      return previousData ?? initialData;
    },
    enabled: isSignedIn,
    staleTime: Infinity,
    cacheTime: Infinity,
    refetchOnReconnect: true,
    refetchOnWindowFocus: true,
    retry: REQUEST_RETRY_COUNT,
    onError: () => {
      Logger.error({
        error: new Error('Failed to fetch swipeable memes'),
      });
    },
    ...options,
  });
  return query;
};

export default useLocalComplimentData;
export {
  QueryData as LocalComplimentData,
  ComplimentData as ComplimentItemData,
};
