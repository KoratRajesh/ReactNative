import { ExhaustedMatchCard, LockedMatchCard, NoSuggestionCard } from '../Card';
import CardStack from '../CardStack';
import LoadingCardStack from '../LoadingCardStack';
import { Show } from '@components';

import { useMatchSuggestionListQuery } from '@hooks';
import { useQueryClient } from '@providers';

import { QueryKeyGenerator } from '@utils';

const MATCH_REFETCH_COUNT = 3;

const ContentLayer = () => {
  const { data, isFetching } = useMatchSuggestionListQuery();
  const queryClient = useQueryClient();

  if (isFetching && data?.matchMap.size === 0) {
    return <LoadingCardStack />;
  }

  const invalidateMatchQuery = () => {
    if ((data?.matchMap.size ?? 0) <= MATCH_REFETCH_COUNT && !isFetching) {
      queryClient.invalidateQueries({
        exact: true,
        queryKey: QueryKeyGenerator.MatchUsers(),
      });
    }
  };

  if (data) {
    if (data.matchMap.size > 0) {
      return <CardStack map={data.matchMap} onSwipe={invalidateMatchQuery} />;
    }

    switch (data?.recoStatus) {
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
