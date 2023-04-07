import { useReducer } from 'react';
import { View } from 'react-native';
import { MetaInfoStorageKeys, primitiveStorage } from '@storage';

import { Show } from '@components';
import {
  ChangeProfilePicState,
  ExhaustedMatchesState,
  FirstLockedMatchesState,
  LoadingState,
  LockedMatchesState,
  NoSuggestionsState,
  RespondToMatchesState,
} from './states';

import { useMatchSuggestionListQuery, useUserDetailsQuery } from '@hooks';

import { getFetchMatchPercent } from '@utils';

import styles from './styles';

import type { Props } from './types';
import { ReviewState } from '@types';

const MatchWidget = ({ memeSwipeCount }: Props) => {
  const { data: profileReviewState } = useUserDetailsQuery({
    select: (data) => data.reviewState,
    notifyOnChangeProps: ['data'],
  });

  const hasBlockedMatchSuggestions =
    profileReviewState === ReviewState.Challenged ||
    profileReviewState === ReviewState.Rejected ||
    profileReviewState === ReviewState.UnderReview;

  const { data, isFetching } = useMatchSuggestionListQuery({
    onSuccess: (data) => {
      if (data.recoStatus !== 'HAS_LOCKED_MATCH_SUGGESTIONS') {
        turnOnHasFirstSuggestionsFlag();
      }
    },
  });

  const [hasHadFirstMatchSuggestions, turnOnHasFirstSuggestionsFlag] =
    useReducer(
      () => true,
      data?.recoStatus,
      (status) => {
        if (status !== 'HAS_LOCKED_MATCH_SUGGESTIONS') {
          return true;
        }

        return (
          primitiveStorage.getBoolean(
            MetaInfoStorageKeys.HasSwipedForFirstMatches
          ) ?? false
        );
      }
    );

  const hasNoMatchSuggestions = data?.matchMap.size === 0;

  return (
    <View style={styles.wrapper}>
      <Show
        fallback={<ChangeProfilePicState />}
        when={!hasBlockedMatchSuggestions}
      >
        <Show fallback={<LoadingState />} when={!isFetching}>
          <Show
            when={hasHadFirstMatchSuggestions}
            fallback={
              <FirstLockedMatchesState
                percentComplete={getFetchMatchPercent(memeSwipeCount)}
                profileList={data?.dummyProfileList ?? []}
              />
            }
          >
            <Show
              when={hasNoMatchSuggestions}
              fallback={
                <RespondToMatchesState matchMap={data?.matchMap ?? new Map()} />
              }
            >
              <>
                <Show
                  when={data?.recoStatus === 'HAS_EXHAUSTED_DAILY_MATCH_LIMIT'}
                >
                  <ExhaustedMatchesState />
                </Show>
                <Show
                  when={data?.recoStatus === 'HAS_LOCKED_MATCH_SUGGESTIONS'}
                >
                  <LockedMatchesState
                    profileList={data?.dummyProfileList ?? []}
                  />
                </Show>
                <Show when={data?.recoStatus === 'HAS_NO_MATCH_SUGGESTIONS'}>
                  <NoSuggestionsState />
                </Show>
              </>
            </Show>
          </Show>
        </Show>
      </Show>
    </View>
  );
};

export default MatchWidget;
