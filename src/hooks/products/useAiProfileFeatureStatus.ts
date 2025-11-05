import { ProductFlow } from './useFetchAllFlowsProducts';
import useFetchSingleFlowProducts from './useFetchSingleFlowProducts';

const useAiProfileFeatureStatus = () => {
  const { data: aiFlow } = useFetchSingleFlowProducts({
    flowName: ProductFlow.PurchaseFlow,
  });
  return {
    aiProfileAssistantAvailable:
      aiFlow?.data.aiProfileAssistantAvailable ?? false,
  };
};

export default useAiProfileFeatureStatus;
