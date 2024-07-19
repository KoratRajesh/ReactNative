import { AIConsumptionData, AIConsumptionDataRaw } from '../types';

const transformConsumedAIProducts = (
  data: AIConsumptionDataRaw[]
): AIConsumptionData[] => {
  return data.map((item) => {
    return {
      itemId: item.item_id,
      count: item.count,
      itemName: item.item_name,
      itemUrl: item.item_url,
    };
  });
};

export default transformConsumedAIProducts;
