import { CommonSeed } from '@api/v3/ugc/types';
import { TagMemeItemData } from '@hooks';

export const getSelectedSeedsV2 = (currentMeme: TagMemeItemData) => {
  const groups: CommonSeed[] = [];
  currentMeme.categories.forEach((category) => {
    groups.push(category);
    category.groups.forEach((group) => {
      groups.push(group);
    });
  });
  return groups;
};
