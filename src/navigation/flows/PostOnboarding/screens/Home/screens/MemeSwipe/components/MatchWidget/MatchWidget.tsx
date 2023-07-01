import { useCallback, useState } from 'react';
import { View } from 'react-native';
import { MetaInfoStorageKeys, primitiveStorage } from '@storage';
import { useFocusEffect } from '@react-navigation/native';

import { Show } from '@components';
import {
  ChangeProfilePicState,
  FirstLockedMatchesState,
  LoadingState,
  PostMatchReactionState,
} from './states';

import {
  useMatchEquationQuery,
  useMatchSuggestionsQuery,
  useUserDetailsQuery,
} from '@hooks';

import { MemeSwipeCountManager } from '@managers';
import { getFetchMatchPercent } from '@utils';

import styles from './styles';

import type { Props } from './types';
import { MatchReaction, ReviewState } from '@types';

const MatchWidget = ({ memeSwipeCount }: Props) => {
  const { data: profileReviewState } = useUserDetailsQuery({
    select: (data) => data.reviewState,
    notifyOnChangeProps: ['data'],
  });

  const hasBlockedMatchSuggestions =
    profileReviewState === ReviewState.Challenged ||
    profileReviewState === ReviewState.Rejected ||
    profileReviewState === ReviewState.UnderReview;

  const { data: matchEquationData } = useMatchEquationQuery();
  const { data: widgetDetails, isFetching } = useMatchSuggestionsQuery({
    select: (data) => data.widgetDetails,
    onSuccess: ({ isProgressBarVisible, progressBarDetails }) => {
      if (
        isProgressBarVisible &&
        progressBarDetails.memeSwipeCount > MemeSwipeCountManager.swipeCount
      ) {
        MemeSwipeCountManager.initialize(progressBarDetails.memeSwipeCount);
      }
    },
  });

  const [latestReactionOnMatchRec, setLatestReactionOnMatchRec] = useState(
    () => {
      return primitiveStorage.getString(
        MetaInfoStorageKeys.LatestReactionOnMatchRec
      ) as MatchReaction;
    }
  );
  useFocusEffect(
    useCallback(() => {
      setLatestReactionOnMatchRec(
        primitiveStorage.getString(
          MetaInfoStorageKeys.LatestReactionOnMatchRec
        ) as MatchReaction
      );
    }, [])
  );

  const matchData =
    latestReactionOnMatchRec === 'schmooze'
      ? widgetDetails?.schmoozeDetails
      : widgetDetails?.snoozeDetails;

  return (
    <View style={styles.wrapper}>
      <Show
        fallback={<ChangeProfilePicState />}
        when={!hasBlockedMatchSuggestions}
      >
        <Show fallback={<LoadingState />} when={!isFetching}>
          <Show
            when={widgetDetails?.isProgressBarVisible ?? true}
            fallback={
              <PostMatchReactionState
                profilePicList={matchData?.picUrlList ?? []}
                title={matchData?.label ?? ''}
              />
            }
          >
            <FirstLockedMatchesState
              percentComplete={getFetchMatchPercent(
                memeSwipeCount,
                matchEquationData?.equation ?? [15, 10]
              )}
              profilePicList={
                widgetDetails?.progressBarDetails.picUrlList ?? []
              }
            />
          </Show>
        </Show>
      </Show>
    </View>
  );
};

export default MatchWidget;
