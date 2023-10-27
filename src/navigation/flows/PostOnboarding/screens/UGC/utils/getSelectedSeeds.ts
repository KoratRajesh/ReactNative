import { CategorySeed, Group } from '@api/v3/ugc/types';
import { TagMemeItemData } from '@hooks';

/**
 * Returns an array of selected groups from the given category seeds.
 * @param {CategorySeed[]} categories - The array of category seeds.
 * @returns {Group[]} - The array of selected groups.
 */
export const getSelectedSeeds = (categories: CategorySeed[]) => {
  const selectedGroups: Group[] = [];
  if (!categories) {
    return selectedGroups;
  }

  categories.forEach((category) => {
    category.groups.forEach((group) => {
      if (group.isSelected) {
        selectedGroups.push(group);
      }
    });
  });

  return selectedGroups;
};

export const getSelectedSeedsV2 = (currentMeme: TagMemeItemData) => {
  const groups: Group[] = [];
  currentMeme.categories.forEach((category) => {
    category.groups.forEach((group) => {
      groups.push(group);
    });
  });
  return groups;
};
