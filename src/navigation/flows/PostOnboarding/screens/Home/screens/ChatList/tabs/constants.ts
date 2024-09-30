export const getChatTabs = (
  isFemale: boolean
): ('Matches' | 'Friends' | 'Community')[] => {
  return !isFemale
    ? ['Matches', 'Friends', 'Community']
    : ['Matches', 'Friends'];
};
