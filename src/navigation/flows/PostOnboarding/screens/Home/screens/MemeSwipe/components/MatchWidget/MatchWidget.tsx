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

import { useMemo } from 'react';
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
import { Widget } from '@api/v3/matches/types';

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

  /*
   * This useMemo hook is used to compute the final widget data. It retrieves the
   * widget data from local storage and parses it if available.
   * The final widget will only contain the necessary properties such as photos,
   * text, and plusSign. Any additional computations required to return these
   * specific pieces of data will be performed within this hook.
   */
  const widgetToRender = useMemo(() => {
    // The widget data is stored in local storage, so we need to parse it
    const localWidget = primitiveStorage.getString(
      MetaInfoStorageKeys.WidgetData
    );
    if (localWidget) {
      const parsedWidget = JSON.parse(localWidget) as Widget;
      const differenceInSwipes =
        memeSwipeCount -
        (primitiveStorage.getNumber(
          MetaInfoStorageKeys.TempMatchCountSnapshot
        ) as number);
      const switchToCustomState =
        parsedWidget.switchToCustomState &&
        differenceInSwipes >=
          (parsedWidget.customStateDetails?.minPostInteractions ?? 2);
      return {
        widgetText: switchToCustomState
          ? parsedWidget.customStateDetails?.widgetText
          : parsedWidget.widgetText,
        widgetUserPhotos: switchToCustomState
          ? parsedWidget.customStateDetails?.widgetUserPhotos
          : parsedWidget.widgetUserPhotos,
        showPlusSignAfterPhotos: parsedWidget?.showPlusSignAfterPhotos,
      };
    }
    return {
      widgetText: widgetState?.widgetDetails.reactedSnooze?.widgetText,
      widgetUserPhotos:
        widgetState?.widgetDetails.reactedSnooze?.widgetUserPhotos,
      showPlusSignAfterPhotos:
        widgetState?.widgetDetails.reactedSnooze?.showPlusSignAfterPhotos,
    };
  }, [memeSwipeCount, widgetState?.widgetDetails.reactedSnooze]);

  return (
    <Pressable
      style={styles.wrapper}
      onPress={() => {
        AnalyticsManager.logEvent({
          eventType: EventEnum.MatchWidget,
          eventName: 'Match widget click',
          properties: { widgetToRender },
        });
      }}
    >
      <Show
        fallback={<ChangeProfilePicState />}
        when={!hasBlockedMatchSuggestions}
      >
        <Show fallback={<LoadingState />} when={!isFetching}>
          <Show
            when={!!widgetState?.widgetDetails.showProgressBar ?? false}
            fallback={
              <PostMatchReactionState
                profilePicList={widgetToRender.widgetUserPhotos ?? []}
                title={widgetToRender.widgetText ?? ''}
                showPlusSignAfterPhotos={
                  widgetToRender.showPlusSignAfterPhotos ?? false
                }
              />
            }
          >
            <FirstLockedMatchesState
              percentComplete={getFetchMatchPercent(
                memeSwipeCount,
                matchEquationData?.equation ?? [10, 10]
              )}
              profilePicList={
                widgetState?.widgetDetails.progressBarState?.widgetUserPhotos ??
                []
              }
              showPlusSignAfterPhotos={
                widgetState?.widgetDetails.progressBarState
                  ?.showPlusSignAfterPhotos ?? false
              }
              widgetText={
                widgetState?.widgetDetails.progressBarState?.widgetText ?? ''
              }
            />
          </Show>
        </Show>
      </Show>
    </Pressable>
  );
};

export default MatchWidget;
