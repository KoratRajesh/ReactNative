import { ProductDetails } from '@api/v1/products/types';
import { SelectedPlan } from '../screens/Pricing/types';
import generatePlanLabelInfoForFlow from './generatePlanLabelInfoForFlow';

const toSelectedPlan = (item: ProductDetails): SelectedPlan => ({
  id: item.basePlanIdentifier,
  label: generatePlanLabelInfoForFlow(
    item,
    item.type === 'CONSUMABLE',
    item.groupType
  ).label,
  productDetails: item,
  isDisabled: item.isDisabled,
  price: item.price,
  selectedOfferId: item.offerIdentifier,
  validityType: item.validityType,
});

const getSelectedPlanIdsForFlow = (list: ProductDetails[][]) => {
  const basePlansMap = new Map<string, SelectedPlan>();
  list.forEach((itemGroup) => {
    if (itemGroup.length === 0) return;
    const selected = itemGroup.find((i) => i.isDefaultSelected) ?? itemGroup[0];
    basePlansMap.set(selected.basePlanIdentifier, toSelectedPlan(selected));
  });
  return { selectedPlanIds: Array.from(basePlansMap.values()) };
};

export default getSelectedPlanIdsForFlow;
