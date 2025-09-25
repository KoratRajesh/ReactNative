import { InterventionQueryData, useFetchFlowProducts } from '@hooks';
import { ProductFlow } from '@hooks/products/useFetchAllFlowsProducts';
import { useQueryClient } from '@providers';
import { useNavigation } from '@react-navigation/native';
import { NavigationProp } from '../types';
import { AnalyticsManager, EventEnum } from '@managers';
import { QueryKeyGenerator } from '@utils';
import { OffersFlowType } from '@hooks/products/useFetchFlowProducts';
import { useCallback } from 'react';

type OfferConfig = {
  flow: OffersFlowType;
  flowName: ProductFlow;
  interventionKey: keyof InterventionQueryData;
};

const useOfferinterventionHandler = ({
  flow,
  flowName,
  interventionKey,
}: OfferConfig) => {
  const { refetch } = useFetchFlowProducts({
    flow,
    flowNames: [
      ProductFlow.ExhaustionFlowCompliment,
      ProductFlow.ExhaustionFlowSupervibe,
      ProductFlow.PurchaseDropOffFlow,
      ProductFlow.PurchaseFlow,
      flowName,
    ],
  });

  const queryClient = useQueryClient();
  const navigation = useNavigation<NavigationProp>();

  const openOfferScreen = useCallback(
    async ({ isTimerOnTop }: { isTimerOnTop: boolean }) => {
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
          screen: 'OffersScreen',
          params: {
            flowName,
            isTimerOnTop,
            source: `${flowName} offers screen`,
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
    },
    [refetch, flowName, navigation, queryClient, interventionKey, flow]
  );

  return { openOfferScreen };
};

export default useOfferinterventionHandler;
