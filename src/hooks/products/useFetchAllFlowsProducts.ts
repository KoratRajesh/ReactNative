import { UseQueryOptions, useQuery } from '@tanstack/react-query';
import {
  Logger,
  QueryKeyGenerator,
  retryCondition,
  retryDelayCondition,
} from '@utils';
import { useAuth, useSignInStatus } from '../auth';

import { fetchFlowProducts } from '@api';
import { useQueryClient } from '@providers';

type APIResponse = Awaited<ReturnType<typeof fetchFlowProducts>>;
type QueryData = {
  data: APIResponse['data'];
};

export type FlowProducts = Awaited<
  ReturnType<typeof fetchFlowProducts>
>['data'];

interface Options<TData>
  extends Omit<
    UseQueryOptions<QueryData, unknown, TData, string[]>,
    'queryKey' | 'queryFn' | 'cacheTime' | 'select'
  > {
  select?: (data: QueryData) => TData;
  flowNames: ProductFlow[];
}

//FLOW TYPE
export enum ProductFlow {
  PurchaseFlow = 'purchase_flow',
  RoastAiGift = 'roast_ai_gift',
  RantAiGift = 'rant_ai_gift',
  SexualWellnessAiGift = 'sexual_wellness_ai_gift',
  ExhaustionFlowSupervibe = 'exhaustion_supervibe',
  ExhaustionFlowCompliment = 'exhaustion_compliment',
  PurchaseDropOffFlow = 'purchase_drop_off_flow',
  WelcomeOffer = 'welcome_offer',
  WeekendOffer = 'weekend_offer',
  SinglesDayOffer = 'singles_day_offer',
  RenewalOffer = 'renewal_offer',
  ShortcutDropOffFlow = 'shortcut_purchase_drop_off_offer',
  ComboOffer = 'combo_offer',
  AiForProfile = 'ai_for_profile',
  JustForYouOffer = 'just_for_you_offer',
  AICallSecond = 'ai_companion',
  TravelPass = 'travel_pass',
}
export enum ProductScreenName {
  PURCHASE_FLOW__SUBSCRIPTION = 'PURCHASE_FLOW__SUBSCRIPTION',
  PURCHASE_FLOW__SUPERLIKE = 'PURCHASE_FLOW__SUPERLIKE',
  PURCHASE_FLOW__COMPLIMENT = 'PURCHASE_FLOW__COMPLIMENT',
  PURCHASE_FLOW__TWO_X_MEMES = 'PURCHASE_FLOW__TWO_X_MEMES',
  PURCHASE_FLOW__READ_RECEIPT = 'PURCHASE_FLOW__READ_RECEIPT',
  PURCHASE_FLOW__SHORTCUT = 'PURCHASE_FLOW__SHORTCUT',
  ROAST_AI_GIFT = 'ROAST_AI_GIFT',
  RANT_AI_GIFT = 'RANT_AI_GIFT',
  SEXUAL_WELLNESS_AI_GIFT = 'SEXUAL_WELLNESS_AI_GIFT',
  EXHAUSTION_FLOW__SUPERLIKE = 'EXHAUSTION_FLOW__SUPERLIKE',
  EXHAUSTION_FLOW__COMPLIMENT = 'EXHAUSTION_FLOW__COMPLIMENT',
  PURCHASE_DROP_OFF_FLOW = 'PURCHASE_DROP_OFF_FLOW',
  WELCOME_OFFER = 'WELCOME_OFFER',
  WEEKEND_OFFER = 'WEEKEND_OFFER',
  RENEWAL_OFFER = 'RENEWAL_OFFER',
  SINGLES_DAY_OFFER = 'SINGLES_DAY_OFFER',
  COMBO_OFFER__ROCKET = 'COMBO_OFFER__ROCKET',
  PURCHASE_FLOW__AI_FOR_PROFILE = 'PURCHASE_FLOW__AI_FOR_PROFILE',
  JUST_FOR_YOU_OFFER__BOOST_ONE_DAY = 'JUST_FOR_YOU_OFFER__BOOST_ONE_DAY',
  PURCHASE_FLOW__TRAVEL_PASS = 'PURCHASE_FLOW__TRAVEL_PASS',
}

const useFetchAllFlowsProducts = <T = QueryData>(
  { flowNames, onError, ...options }: Options<T> = {
    flowNames: [ProductFlow.PurchaseFlow],
  }
) => {
  const { isSignedIn } = useSignInStatus();
  const authToken = useAuth((auth) => auth.token);
  const queryClient = useQueryClient();

  const fetchProductQuery = useQuery({
    queryKey: QueryKeyGenerator.AllFlowProducts(),
    queryFn: async () => {
      if (!authToken) {
        throw new Error('User not authenticated!');
      }
      console.log('useFetchAllFlowsProducts');
      const data = await fetchFlowProducts({ flowNames });
      Object.entries(data.data.flowDetails).forEach(([flowName, details]) => {
        queryClient.setQueryData<QueryData>(
          QueryKeyGenerator.FlowProducts(flowName as ProductFlow),
          {
            data: {
              ...data.data,
              flowDetails: { [flowName]: details },
            },
          }
        );
      });
      return data;
    },
    enabled: isSignedIn,
    refetchOnReconnect: false,
    refetchOnWindowFocus: false,
    retry: (count: number, error: Error) => {
      return retryCondition(count, error);
    },
    retryDelay: (failureCount: number, error: Error) => {
      return retryDelayCondition(failureCount, error);
    },
    staleTime: Infinity,
    cacheTime: Infinity,
    onError: (error) => {
      if (onError) {
        onError(error);
      }

      Logger.error({ error: error as Error });
    },
    ...options,
  });

  return fetchProductQuery;
};

export default useFetchAllFlowsProducts;
