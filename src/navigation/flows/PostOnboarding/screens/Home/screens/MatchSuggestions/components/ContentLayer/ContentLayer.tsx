import { ExhaustedMatchCard, LockedMatchCard, NoSuggestionCard } from '../Card';
import CardStack from '../CardStack';
import { Show } from '@components';

import { useMatchSuggestionListQuery } from '@hooks';

const ContentLayer = () => {
  const { data, isLoading } = useMatchSuggestionListQuery();

  // TODO: Add loading indicator.
  if (isLoading) {
    return null;
  }

  if (data) {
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
