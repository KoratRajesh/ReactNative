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
  SubscriptionTiersFlow = 'subscription_tiers_flow',
  PurchaseFlow = 'purchase_flow',
  RoastAiGift = 'roast_ai_gift',
  RantAiGift = 'rant_ai_gift',
  SexualWellnessAiGift = 'sexual_wellness_ai_gift',
  ExhaustionFlowSupervibe = 'exhaustion_supervibe',
  ExhaustionFlowCompliment = 'exhaustion_compliment',
  PurchaseDropOffFlow = 'purchase_drop_off_flow', //TODO:==> update this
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
  SuperlikePurchaseDropOffOffer = 'superlike_purchase_drop_off_offer',
  ComplimentPurchaseDropOffOffer = 'compliment_purchase_drop_off_offer',
  TwoXMemesPurchaseDropOffOffer = 'two_x_memes_purchase_drop_off_offer',
  PokePurchaseDropOffOffer = 'poke_purchase_drop_off_offer',
  D10DropOffFlowCompliment = 'd10_drop_off_flow_compliment',
  D10DropOffFlowSuperlike = 'd10_drop_off_flow_supervibe',
  D10DropOffFlowTwoXMemes = 'd10_drop_off_flow_two_x_memes',
  D10DropOffFlowPoke = 'd10_drop_off_flow_poke',
  D10DropOffFlowShortcut = 'd10_drop_off_flow_shortcut',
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
  TWO_X_MEMES_PURCHASE_DROP_OFF_TEMPLATE = 'TWO_X_MEMES_PURCHASE_DROP_OFF_TEMPLATE',
  POKE_PURCHASE_DROP_OFF_TEMPLATE = 'POKE_PURCHASE_DROP_OFF_TEMPLATE',
  SUPERLIKE_PURCHASE_DROP_OFF_TEMPLATE = 'SUPERLIKE_PURCHASE_DROP_OFF_TEMPLATE',
  COMPLIMENT_PURCHASE_DROP_OFF_TEMPLATE = 'COMPLIMENT_PURCHASE_DROP_OFF_TEMPLATE',
  PURCHASE_FLOW__TRAVEL_PASS = 'PURCHASE_FLOW__TRAVEL_PASS',
  SUBSCRIPTION_TIERS_TEMPLATE = 'SUBSCRIPTION_TIERS_TEMPLATE',
}

export enum ProductTemplateId {
  SUBSCRIPTION_TIERS_CONCISE_TEMPLATE = 'SUBSCRIPTION_TIERS_CONCISE_TEMPLATE',
  SUBSCRIPTION_TIERS_GRID_TEMPLATE = 'SUBSCRIPTION_TIERS_GRID_TEMPLATE',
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
