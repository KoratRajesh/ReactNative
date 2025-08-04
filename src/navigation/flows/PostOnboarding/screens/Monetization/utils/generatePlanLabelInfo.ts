import { Baseplan, PurchasableGroupTypes } from '@types';

const generatePlanLabelInfo = (
  plan: Baseplan,
  isConsumable: boolean,
  groupType: PurchasableGroupTypes,
  price?: number
) => {
  const validityCount = getValidityCount(plan, isConsumable);
  const subLabel = groupType === 'READ_RECEIPT' ? 'read receipts' : plan.label;
  const label =
    plan.price === 0
      ? `Invite friends`
      : `Get ${
          plan.validityType !== 'LIFETIME' ? `${validityCount} ` : ''
        }${subLabel} ${!isConsumable ? 'plan ' : ''}for ₹${
          price || plan.price
        }`;

  return { label, validityCount };
};

const getValidityCount = (plan: Baseplan, isConsumable: boolean) => {
  if (plan.validityType === 'LIFETIME') {
    return 'inf';
  }
  if (isConsumable) {
    return plan.items[0].itemLimit;
  }
  return plan.validityCount;
};

export default generatePlanLabelInfo;
