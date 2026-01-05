import { ProductDetails, HeaderListRaw } from '@api/v1/products/types';
import { SelectedPlan } from '../screens/Pricing/types';
import generatePlanLabelInfoForFlow from './generatePlanLabelInfoForFlow';
import { CamelCasedPropertiesDeep } from 'type-fest';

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

const getSelectedPlanIdsForPremiumTiers = (
  productGroups: ProductDetails[][],
  headerList: CamelCasedPropertiesDeep<HeaderListRaw>[]
) => {
  const allProducts = productGroups.flat();
  //each header item (is page/tier) => find default product
  const selectedPlans = headerList.map((headerItem) => {
    const groupProducts = allProducts.filter(
      (product) => product.groupType === headerItem.groupType
    );

    if (groupProducts.length === 0) return undefined;

    const selected =
      groupProducts.find((i) => i.isDefaultSelected) ?? groupProducts[0];

    return toSelectedPlan(selected);
  });
  return {
    selectedPlanIds: selectedPlans.filter((p): p is SelectedPlan => !!p),
  };
};

export default getSelectedPlanIdsForPremiumTiers;
