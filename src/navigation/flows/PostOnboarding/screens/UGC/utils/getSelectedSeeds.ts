import { CategorySeed } from '@api/v3/ugc/types';

export const countSelectedGroups = (categories: Map<number, CategorySeed>) => {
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
