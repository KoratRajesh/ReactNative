import { useMemo } from 'react';
import { ProductFlow } from './useFetchAllFlowsProducts';
import useFetchAvailableItems from './useFetchAvailableItems';
import useFetchSingleFlowProducts from './useFetchSingleFlowProducts';

const useAiProfileFeatureStatus = () => {
  const { data: aiFlow } = useFetchSingleFlowProducts({
    flowName: ProductFlow.PurchaseFlow,
  });
  const { data: availableItems } = useFetchAvailableItems();
  const aiProfileAssistantAvailable =
    aiFlow?.data?.aiProfileAssistantAvailable ?? false;

  const isAiProfileLifetime = useMemo(() => {
    const combos = availableItems?.combos;
    if (!combos?.length) return false;
    const combo = combos.find(
      ({ groupType }) => groupType === 'AI_PROFILE_ASSISTANT'
    );
    return combo?.validityType === 'LIFETIME';
  }, [availableItems?.combos]);

  return { aiProfileAssistantAvailable, isAiProfileLifetime };
};

export default useAiProfileFeatureStatus;
