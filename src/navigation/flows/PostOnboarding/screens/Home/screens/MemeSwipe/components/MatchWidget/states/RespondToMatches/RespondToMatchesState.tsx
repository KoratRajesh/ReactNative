import { useReducer } from 'react';
import { View } from 'react-native';
import { Image } from 'expo-image';
import LottieView from 'lottie-react-native';

import AvatarRow from '../../AvatarRow';
import LockedAvatar from '../../LockedAvatar';
import { Show, StyledText } from '@components';

import styles from './styles';

import type { Props, RespondToFewMatchesStateProps } from './types';

// Based on the information provided by the back-end team.
const MAX_MATCH_SUGGESTIONS_COUNT = 36;

const RespondToMatchesState = ({ matchMap }: Props) => {
  const hasLessThanHalfSuggestions =
    matchMap.size < MAX_MATCH_SUGGESTIONS_COUNT / 2;

  return (
    <Show
      fallback={<RespondToMoreThanHalfMatchesState />}
      when={hasLessThanHalfSuggestions}
    >
      <RespondToFewMatchesState matchMap={matchMap} />
    </Show>
  );
};

const RespondToFewMatchesState = ({
  matchMap,
}: RespondToFewMatchesStateProps) => {
  const [hasLottieEnded, endLottie] = useReducer(() => true, false);
  const hideLottie = () => {
    setTimeout(endLottie, 500);
  };

  const matchIds = matchMap.keys();
  const firstMatchId = matchIds.next().value;
  const firstAvatarUrl = matchMap.get(firstMatchId)?.profilePhotoUrl;
  const secondMatchId = matchIds.next().value;
  const secondAvatarUrl = matchMap.get(secondMatchId)?.profilePhotoUrl;

  return (
    <>
      <StyledText style={styles.label} variant="b2-m">
        Respond to your matchrecs
      </StyledText>
      <Show
        when={hasLottieEnded}
        fallback={
          <View style={styles.lottieWrapper}>
            <LottieView
              autoPlay
              loop={false}
              source={require('@assets/lottie/match-reveal.json')}
              style={styles.lottie}
              onAnimationFinish={hideLottie}
            />
          </View>
        }
      >
        <AvatarRow
          firstAvatar={
            <Show fallback={<LockedAvatar />} when={!!firstAvatarUrl}>
              <Image source={firstAvatarUrl} style={styles.avatar} />
            </Show>
          }
          secondAvatar={
            <Show fallback={<LockedAvatar />} when={!!secondAvatarUrl}>
              <Image source={secondAvatarUrl} style={styles.avatar} />
            </Show>
          }
        />
      </Show>
    </>
  );
};

const RespondToMoreThanHalfMatchesState = () => {
  return (
    <>
      <StyledText style={styles.label} variant="b2-m">
        Respond to your matchrecs
      </StyledText>
      <View style={styles.lottieWrapper}>
        <LottieView
          autoPlay
          source={require('@assets/lottie/fifty-percent-matches.json')}
          style={styles.lottie}
        />
      </View>
    </>
  );
};

export default RespondToMatchesState;
