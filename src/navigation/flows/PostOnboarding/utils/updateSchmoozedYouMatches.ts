import { SchmoozedYouQueryData, useAuth } from '@hooks';

import { QueryKeyGenerator } from '@utils';
import { getSchmoozedYouMatches } from '@api';
import { useQueryClient } from '@providers';

type InfiniteQueryData = {
  pages: SchmoozedYouQueryData[];
  pageParams: unknown[];
};

const fetchNewMatches = async (authToken: string | null) => {
  if (!authToken) {
    throw new Error('User not authenticated!');
  }
  const data = await getSchmoozedYouMatches({
    authToken,
    limit: 20,
    offset: 0,
  });
  return data.schmoozedYouMatches;
};

const useUpdateSchmoozedYouMatches = () => {
  const queryClient = useQueryClient();
  const queryKey = QueryKeyGenerator.SchmoozedYouMatches();
  const authToken = useAuth((auth) => auth.token);
  const updateMatchesData = async () => {
    const existingData = queryClient.getQueryData<InfiniteQueryData>(queryKey);
    if (existingData) {
      const newMatches = await fetchNewMatches(authToken);
      const insertIndex = Math.min(
        12,
        existingData.pages[0].schmoozedYouMatches.length
      );

      const existingMatches = existingData.pages[0].schmoozedYouMatches.slice(
        0,
        insertIndex
      );
      // Create a Set of existing user IDs
      const existingUserIds = new Set(
        existingMatches.map(
          (match) => match.matchSuggestion.otherUserProfile.userId
        )
      );

      // Filter out duplicates from newMatches based on user IDs
      const uniqueNewMatches = newMatches.filter((newMatch) => {
        return !existingUserIds.has(
          newMatch.matchSuggestion.otherUserProfile.userId
        );
      });

      const updatedData: InfiniteQueryData = {
        ...existingData,
        pages: existingData.pages.map((page, i) => {
          if (i !== 0) return page;
          return {
            ...page,
            totalCount:
              page.schmoozedYouMatches.length < 12
                ? [...uniqueNewMatches, ...existingMatches].length
                : [...existingMatches, ...uniqueNewMatches].length,
            schmoozedYouMatches:
              page.schmoozedYouMatches.length < 12
                ? [...uniqueNewMatches, ...existingMatches]
                : [...existingMatches, ...uniqueNewMatches],
          };
        }),
      };

      // Update the cache with the new data.
      queryClient.setQueryData<InfiniteQueryData>(queryKey, updatedData);
    }
  };
  return { updateMatchesData };
};

export default useUpdateSchmoozedYouMatches;
