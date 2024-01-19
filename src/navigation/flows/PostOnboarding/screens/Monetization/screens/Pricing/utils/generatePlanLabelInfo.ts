import { Baseplan } from '@types';

const generatePlanLabelInfo = (plan: Baseplan, isConsumable: boolean) => {
  const validityCount = getValidityCount(plan, isConsumable);
  const label =
    plan.price === 0
      ? `Invite friends`
      : `Get ${plan.validityType !== 'LIFETIME' ? `${validityCount} ` : ''}${
          plan.label
        } ${!isConsumable ? 'plan ' : ''}for ₹${plan.price}`;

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
