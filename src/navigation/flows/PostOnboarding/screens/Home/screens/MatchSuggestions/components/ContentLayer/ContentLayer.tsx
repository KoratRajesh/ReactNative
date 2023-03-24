import { useEffect } from 'react';

import { ExhaustedMatchCard, LockedMatchCard, NoSuggestionCard } from '../Card';
import CardStack from '../CardStack';
import { Show } from '@components';

import { useMatchSuggestionListQuery } from '@hooks';
import { useQueryClient } from '@providers';

import { QueryKeyGenerator } from '@utils';

const MATCH_REFETCH_COUNT = 3;

const ContentLayer = () => {
  const { data, isLoading } = useMatchSuggestionListQuery();
  const queryClient = useQueryClient();
  useEffect(() => {
    if (data?.matchMap.size === MATCH_REFETCH_COUNT) {
      queryClient.invalidateQueries({
        exact: true,
        queryKey: QueryKeyGenerator.MatchUsers(),
      });
    }
  }, [data?.matchMap.size, queryClient]);

  // TODO: Add loading indicator.
  if (isLoading) {
    return null;
  }

  if (data) {
    if (data.matchMap.size > 0) {
      return <CardStack map={data.matchMap} />;
    }

    switch (data?.recoStatus) {
      case 'HAS_MORE_MATCH_SUGGESTIONS':
        return <CardStack map={data.matchMap} />;
      case 'HAS_EXHAUSTED_DAILY_MATCH_LIMIT':
        return <ExhaustedMatchCard />;
      case 'HAS_NO_MATCH_SUGGESTIONS':
        return <NoSuggestionCard />;
      case 'HAS_LOCKED_MATCH_SUGGESTIONS': {
        const profileUrl = data.dummyProfileList[0].profilePicUrl;

        return (
          <Show when={!!profileUrl}>
            <LockedMatchCard backgroundImageUrl={profileUrl ?? ''} />
          </Show>
        );
      }
    }
  }

  return null;
};

export default ContentLayer;
