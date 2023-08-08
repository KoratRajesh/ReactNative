import { Baseplan } from '@types';
import { capitalizeFirstLetter } from '@utils';

const generatePlanLabelInfo = (plan: Baseplan, isConsumable: boolean) => {
  console.log(isConsumable);

  const validityCount = isConsumable
    ? plan.items[0].itemLimit
    : plan.validityType === 'LIFETIME'
    ? `♾️`
    : plan.validityCount;
  const validityType = isConsumable
    ? capitalizeFirstLetter(
        plan.items[0].itemLimitType === 'NA'
          ? plan.items[0].name
          : plan.items[0].itemLimitType
      )
    : capitalizeFirstLetter(plan.validityType.replace(/LY$/, ''));

  const label = `Get ${
    plan.validityType !== 'LIFETIME' ? `${validityCount} ` : ''
  }${validityType} ${!isConsumable ? 'plan ' : ''}for ₹${plan.price}`;
  console.log(validityCount, validityType, label);
  return { label, validityCount, validityType };
};

export default generatePlanLabelInfo;
