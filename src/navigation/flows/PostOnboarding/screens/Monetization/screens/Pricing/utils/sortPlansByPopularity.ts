import { Baseplan } from '@types';

/**
 * Sorts plans by popularity
 * @param {SKU[]} items - list of plans to sort
 * @returns {SKU[]} - sorted list of plans
 */
const sortPlansByPopularity = (baseplans: Baseplan[]): Baseplan[] => {
  // Find the popular plan
  const index = baseplans.findIndex((plan) => plan.isPopular);
  // If the item is not found or it's already the second item, return the array as is
  if (index === -1 || index === 1) {
    return baseplans;
  }

  // Find the index of the popular plan
  // Remove the item from the array
  const [item] = baseplans.splice(index, 1);
  baseplans.splice(1, 0, item);

  return baseplans;
};

export default sortPlansByPopularity;
