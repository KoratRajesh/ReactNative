import { ProductDetails } from '@api/v1/products/types';
import { PurchasableGroupTypes } from '@types';

/*
const getValidityCountForFlow = (
  productDetails: ProductDetails,
  isConsumable: boolean
) => {
  if (productDetails.validityType === 'LIFETIME') {
    return 'inf';
  }
  // if (isConsumable) {
  //   return productDetails.items[0].itemLimit;
  // }
  return productDetails.validityCount;
};*/

const generatePlanLabelInfoForFlow = (
  productDetails: ProductDetails,
  isConsumable: boolean,
  groupType: PurchasableGroupTypes
) => {
  // const validityCount = getValidityCountForFlow(productDetails, isConsumable);
  const validityCount = productDetails.labelCount;
  const subLabel =
    groupType === 'READ_RECEIPT' ? 'read receipts' : productDetails.label;
  const label =
    productDetails.price === 0
      ? `Invite friends`
      : `Get ${
          productDetails.validityType !== 'LIFETIME' ? `${validityCount} ` : ''
        }${subLabel} ${!isConsumable ? 'plan ' : ''}for ₹${
          productDetails.price
        }`;
  return { label, validityCount };
};

export default generatePlanLabelInfoForFlow;
