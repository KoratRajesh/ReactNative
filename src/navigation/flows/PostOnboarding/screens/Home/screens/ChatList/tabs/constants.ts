export const getChatTabs = (
  showCommunityTab: boolean
): ('Matches' | 'AI companion' | 'Friends' | 'Community')[] => {
  return showCommunityTab
    ? ['Matches', /*'AI companion',*/ 'Friends', 'Community']
    : ['Matches', /*'AI companion',*/ 'Friends'];
};
