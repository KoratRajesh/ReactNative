import { Baseplan } from '@types';
import { capitalizeFirstLetter } from '@utils';

const generatePlanLabelInfo = (plan: Baseplan, isConsumable: boolean) => {
  const validityCount = getValidityCount(plan, isConsumable);
  const validityType = isConsumable
    ? capitalizeFirstLetter(
        plan.items[0].itemLimitType === 'NA'
          ? plan.items[0].name
          : plan.items[0].itemLimitType
      ) + 's'
    : capitalizeFirstLetter(plan.validityType.replace(/LY$/, ''));

  const label = `Get ${
    plan.validityType !== 'LIFETIME' ? `${validityCount} ` : ''
  }${validityType} ${!isConsumable ? 'plan ' : ''}for ₹${plan.price}`;

  return { label, validityCount, validityType };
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
