// import { useCallback, useState } from 'react';
// import { View } from 'react-native';
// import { MetaInfoStorageKeys, primitiveStorage } from '@storage';
// import { useFocusEffect } from '@react-navigation/native';

// import { Show } from '@components';
// import {
//   ChangeProfilePicState,
//   FirstLockedMatchesState,
//   LoadingState,
//   PostMatchReactionState,
// } from './states';

// import {
//   useMatchEquationQuery,
//   usePendingMatches,
//   useUserDetailsQuery,
// } from '@hooks';

// import { MemeSwipeCountManager } from '@managers';
// import { getFetchMatchPercent } from '@utils';

// import styles from './styles';

// import type { Props } from './types';
// import { MatchReaction, ReviewState } from '@types';

// const MatchWidget = ({ memeSwipeCount }: Props) => {
//   const { data: profileReviewState } = useUserDetailsQuery({
//     select: (data) => data.reviewState,
//     notifyOnChangeProps: ['data'],
//   });

//   const hasBlockedMatchSuggestions =
//     profileReviewState === ReviewState.Challenged ||
//     profileReviewState === ReviewState.Rejected ||
//     profileReviewState === ReviewState.UnderReview;

//   const { data: matchEquationData } = useMatchEquationQuery();
//   const { data: widgetState, isFetching } = usePendingMatches({
//     select: (data) => data.matchWidget,
//     onSuccess: ({ widgetDetails }) => {
//       const { showProgressBar, progressBarState } = widgetDetails;
//       if (
//         showProgressBar &&
//         (progressBarState?.memeSwipes ?? 0) > MemeSwipeCountManager.swipeCount
//       ) {
//         MemeSwipeCountManager.initialize(progressBarState?.memeSwipes ?? 0);
//       }
//     },
//   });

//   const [latestReactionOnMatchRec, setLatestReactionOnMatchRec] = useState(
//     () => {
//       return primitiveStorage.getString(
//         MetaInfoStorageKeys.LatestReactionOnMatchRec
//       ) as MatchReaction;
//     }
//   );
//   useFocusEffect(
//     useCallback(() => {
//       setLatestReactionOnMatchRec(
//         primitiveStorage.getString(
//           MetaInfoStorageKeys.LatestReactionOnMatchRec
//         ) as MatchReaction
//       );
//     }, [])
//   );

//   const matchData =
//     latestReactionOnMatchRec === 'schmooze'
//       ? widgetState?.widgetDetails.reactedSchmooze
//       : widgetState?.widgetDetails.reactedSnooze;

//   return (
//     <View style={styles.wrapper}>
//       <Show
//         fallback={<ChangeProfilePicState />}
//         when={!hasBlockedMatchSuggestions}
//       >
//         <Show fallback={<LoadingState />} when={!isFetching}>
//           <Show
//             when={widgetState?.widgetDetails.showProgressBar ?? false}
//             fallback={
//               <PostMatchReactionState
//                 profilePicList={matchData?.widgetUserPhotos ?? []}
//                 title={matchData?.widgetText ?? ''}
//               />
//             }
//           >
//             <FirstLockedMatchesState
//               percentComplete={getFetchMatchPercent(
//                 memeSwipeCount,
//                 matchEquationData?.equation ?? [10, 10]
//               )}
//               profilePicList={
//                 widgetState?.widgetDetails.progressBarState?.widgetUserPhotos ??
//                 []
//               }
//             />
//           </Show>
//         </Show>
//       </Show>
//     </View>
//   );
// };

// export default MatchWidget;

import { Pressable } from 'react-native';
import { MetaInfoStorageKeys, primitiveStorage } from '@storage';

import { Show } from '@components';
import {
  ChangeProfilePicState,
  FirstLockedMatchesState,
  LoadingState,
  PostMatchReactionState,
} from './states';

import {
  useMatchEquationQuery,
  usePendingMatches,
  useUserDetailsQuery,
} from '@hooks';

import { AnalyticsManager, EventEnum, MemeSwipeCountManager } from '@managers';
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

  const { data: matchEquationData } = useMatchEquationQuery();
  const { data: widgetState, isFetching } = usePendingMatches({
    select: (data) => data.matchWidget,
    onSuccess: ({ widgetDetails }) => {
      const { showProgressBar, progressBarState } = widgetDetails;
      if (
        showProgressBar &&
        (progressBarState?.memeSwipes ?? 0) > MemeSwipeCountManager.swipeCount
      ) {
        MemeSwipeCountManager.initialize(progressBarState?.memeSwipes ?? 0);
      }
    },
  });

  const widget = primitiveStorage.getString(MetaInfoStorageKeys.WidgetData)
    ? JSON.parse(
        primitiveStorage.getString(MetaInfoStorageKeys.WidgetData) as string
      )
    : widgetState?.widgetDetails.reactedSnooze;

  return (
    <Pressable
      style={styles.wrapper}
      onPress={() => {
        AnalyticsManager.logEvent({
          eventType: EventEnum.MatchWidget,
          eventName: 'Match widget click',
          properties: { widget },
        });
      }}
    >
      <Show
        fallback={<ChangeProfilePicState />}
        when={!hasBlockedMatchSuggestions}
      >
        <Show fallback={<LoadingState />} when={!isFetching}>
          <Show
            when={widgetState?.widgetDetails.showProgressBar ?? false}
            fallback={
              <Show when={!!(widget && widget.widgetUserPhotos)}>
                <PostMatchReactionState
                  profilePicList={widget ? widget.widgetUserPhotos : []}
                  title={widget ? widget.widgetText : ''}
                />
              </Show>
            }
          >
            <FirstLockedMatchesState
              progressBarDetails={widgetState?.widgetDetails.progressBarState}
              percentComplete={getFetchMatchPercent(
                memeSwipeCount,
                matchEquationData?.equation ?? [10, 10]
              )}
              profilePicList={
                widgetState?.widgetDetails.progressBarState?.widgetUserPhotos ??
                []
              }
            />
          </Show>
        </Show>
      </Show>
    </Pressable>
  );
};

export default MatchWidget;
