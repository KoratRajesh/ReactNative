export const getChatTabs = (
  showCommunityTab: boolean
): ('Matches' | 'Friends' | 'Community')[] => {
  return showCommunityTab
    ? ['Matches', 'Friends', 'Community']
    : ['Matches', 'Friends'];
};
