import { ProductDetails, HeaderListRaw } from '@api/v1/products/types';
import { CamelCasedPropertiesDeep } from 'type-fest';

const getSelectedPlanIdsForPremiumTiers = (
  productGroups: ProductDetails[][],
  headerList: CamelCasedPropertiesDeep<HeaderListRaw>[]
) => {
  const allProducts = productGroups.flat();
  // == each header item (is page/tier) => find default product == //
  const selectedPlans = headerList.map((headerItem) => {
    const groupProducts = allProducts.filter(
      (product) => product.groupType === headerItem.groupType
    );

    if (groupProducts.length === 0) return undefined;
    const selected =
      groupProducts.find((i) => i.isDefaultSelected) ?? groupProducts[0];
    return selected;
  });
  return {
    selectedPlanIds: selectedPlans.filter((p): p is ProductDetails => !!p),
  };
};

export default getSelectedPlanIdsForPremiumTiers;
