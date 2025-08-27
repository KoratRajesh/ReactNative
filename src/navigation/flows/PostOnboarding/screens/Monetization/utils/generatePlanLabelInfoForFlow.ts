import { ProductDetails } from '@api/v1/products/types';
import { PurchasableGroupTypes } from '@types';

const generatePlanLabelInfoForFlow = (
  productDetails: ProductDetails,
  isConsumable: boolean,
  groupType: PurchasableGroupTypes
) => {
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
