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

  const aiProfileInPremiumDays = useMemo(() => {
    const expiresAt = availableItems?.itemsExpireAt?.aiPhotoPicker;
    const available = availableItems?.itemsAvailable.aiPhotoPicker ?? 0;
    if (expiresAt) {
      const diffInMs = expiresAt - Date.now();
      return Math.floor(diffInMs / (1000 * 60 * 60 * 24));
    }
    if (available > 0) return available;
    return null;
  }, [
    availableItems?.itemsAvailable.aiPhotoPicker,
    availableItems?.itemsExpireAt?.aiPhotoPicker,
  ]);

  const aiProfileLifetime = useMemo(() => {
    const combos = availableItems?.combos;
    if (!combos?.length) return false;
    const combo = combos.find(
      ({ groupType }) => groupType === 'AI_PROFILE_ASSISTANT'
    );
    return combo?.validityType === 'LIFETIME';
  }, [availableItems?.combos]);

  const isAiProfileLifetime = useMemo(() => {
    return aiProfileLifetime || aiProfileInPremiumDays !== null;
  }, [aiProfileInPremiumDays, aiProfileLifetime]);

  return {
    aiProfileAssistantAvailable,
    isAiProfileLifetime,
    aiProfileInPremiumDays,
    aiProfileLifetime,
  };
};

export default useAiProfileFeatureStatus;
