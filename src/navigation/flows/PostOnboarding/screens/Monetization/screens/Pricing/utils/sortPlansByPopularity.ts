import { SKU } from '@types';

/**
 * Sorts plans by popularity
 * @param {SKU[]} items - list of plans to sort
 * @returns {SKU[]} - sorted list of plans
 */
const sortPlansByPopularity = (items: SKU[]): SKU[] => {
  if (!items || items.length === 0) return [];
  // Find the popular plan
  const popularPlan = items.find((plan) => plan.baseplans[0].isPopular);
  // If there is no popular plan then no need to sort
  if (!popularPlan) {
    return items;
  }
  // Find the index of the popular plan
  const popularPlanIndex = items.indexOf(popularPlan);
  // Remove the popular plan from the list
  const removedPlan = items.splice(popularPlanIndex, 1)[0];
  // Insert the popular plan at the second position
  items.splice(1, 0, removedPlan);
  // Return the sorted list of plans
  return items;
};

export default sortPlansByPopularity;
