import { CategorySeed } from '@api/v3/ugc/types';

/**
 * Counts the number of selected groups in the given categories.
 *
 * @param {Map<number, CategorySeed>} categories - The categories to count the selected groups from.
 * @return {number} The count of selected groups.
 */
export const countSelectedGroups = (categories?: Map<number, CategorySeed>) => {
  let selectedCount = 0;
  if (!categories) {
    return selectedCount;
  }

  categories.forEach((category) => {
    category.groups.forEach((group) => {
      if (group.isSelected) {
        selectedCount++;
      }
    });
  });

  return selectedCount;
};
