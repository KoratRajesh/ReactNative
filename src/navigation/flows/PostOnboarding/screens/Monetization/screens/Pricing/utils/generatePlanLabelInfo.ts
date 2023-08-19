import { Baseplan } from '@types';
import { capitalizeFirstLetter } from '@utils';

const generatePlanLabelInfo = (plan: Baseplan, isConsumable: boolean) => {
  const validityCount = isConsumable
    ? plan.items[0].itemLimit
    : plan.validityType === 'LIFETIME'
    ? 'inf'
    : plan.validityCount;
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

export default generatePlanLabelInfo;
