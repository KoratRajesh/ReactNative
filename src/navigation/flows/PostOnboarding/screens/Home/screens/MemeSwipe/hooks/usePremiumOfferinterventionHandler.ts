import { InterventionQueryData, useFetchFlowProducts } from '@hooks';
import { ProductFlow } from '@hooks/products/useFetchAllFlowsProducts';
import { useQueryClient } from '@providers';
import { useNavigation } from '@react-navigation/native';
import { NavigationProp } from '../types';
import { AnalyticsManager, EventEnum } from '@managers';
import { QueryKeyGenerator } from '@utils';
import { OffersFlowType } from '@hooks/products/useFetchFlowProducts';
import { useCallback, useRef } from 'react';

type OfferConfig = {
  flow: OffersFlowType;
  flowName: ProductFlow;
  interventionKey: keyof InterventionQueryData;
};

const usePremiumOfferinterventionHandler = ({
  flow,
  flowName,
  interventionKey,
}: OfferConfig) => {
  const { refetch } = useFetchFlowProducts({
    flow,
    flowNames: [ProductFlow.SubscriptionTiersFlow, flowName],
  });

  const queryClient = useQueryClient();
  const navigation = useNavigation<NavigationProp>();
  const isOpeningRef = useRef(false);

  const openOfferScreen = useCallback(
    async ({ isTimerOnTop }: { isTimerOnTop: boolean }) => {
      if (isOpeningRef.current) return;
      isOpeningRef.current = true;
      const { data } = await refetch();
      const flowDetails = data?.data?.flowDetails?.[flowName] ?? [];
      if (flowDetails.length > 0) {
        const abExperiment = flowDetails[0]?.abExperiment;
        AnalyticsManager.registerAdsEvent(`trigger_${flowName}`);
        AnalyticsManager.logEvent({
          eventType: EventEnum.PremiumOfferScreen,
          eventName: 'Offer triggered',
          properties: {
            source: flowName,
            screen_ab_exp_variant: abExperiment?.abExpVariant ?? '',
            screen_ab_exp_name: abExperiment?.abExpName ?? '',
            screen_ab_platform: abExperiment?.abPlatform ?? '',
          },
        });

        navigation.navigate('Monetization', {
          screen: 'PremiumOffers',
          params: {
            flowName,
            isTimerOnTop,
            source: `${flow} offers screen`,
          },
        });

        queryClient.setQueryData(
          QueryKeyGenerator.Intervention(),
          (old: InterventionQueryData) => ({
            ...old,
            [interventionKey]:
              flow === 'welcome' ? { showIntervention: false } : false,
          })
        );
      } else {
        AnalyticsManager.logEvent({
          eventType: EventEnum.PremiumOfferScreen,
          eventName: 'Called and Products not found',
          properties: {
            source: flowName,
          },
        });
        console.log('flowDetails not available');
      }
      isOpeningRef.current = false;
    },
    [refetch, flowName, navigation, queryClient, interventionKey, flow]
  );

  return { openOfferScreen };
};

export default usePremiumOfferinterventionHandler;
