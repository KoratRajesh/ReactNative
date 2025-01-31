import { useMemo } from 'react';
import { Pressable, View } from 'react-native';

import { ArrowIcon, Show, StyledText } from '@components';
import { colors } from '@foundation';
import { useSchmoozedYouMatchesV2, useUserDetailsQuery } from '@hooks';

import styles from './styles';
import { Props } from './types';
import AnimatedLottieView from 'lottie-react-native';
import { getAge } from '@utils';

const MatchGuideTip = ({
  navigateToMatchGuide,
  navigateToSchmoozedYou,
}: Props) => {
  const { data: schmoozedYouMatches } = useSchmoozedYouMatchesV2();

  const matchesNotReacted = useMemo(() => {
    if (!schmoozedYouMatches) {
      return false;
    }
    return schmoozedYouMatches.bucketedSyMatches.some(
      (bucket) => bucket.matches.length > 0
    );
  }, [schmoozedYouMatches]);

  return (
    <View style={styles.wrapper}>
      <Show
        fallback={<MatchGuide navigateToMatchGuide={navigateToMatchGuide} />}
        when={matchesNotReacted}
      >
        <SchmoozedYouNudge navigateToSchmoozedYou={navigateToSchmoozedYou} />
      </Show>
    </View>
  );
};

export default MatchGuideTip;

const MatchGuide = ({
  navigateToMatchGuide,
}: {
  navigateToMatchGuide: () => void;
}) => {
  const { data: dob = '' } = useUserDetailsQuery({
    select: (data) => data.dob,
  });
  const age = getAge(new Date(dob));
  const isUnderage = age ? age < 18 : false;
  return (
    <Pressable style={styles.guideWrapper} onPress={navigateToMatchGuide}>
      <View style={{ flexDirection: 'row', gap: 8, alignItems: 'center' }}>
        <StyledText>❤️</StyledText>
        <StyledText variant="b2-m">
          How do you {isUnderage ? 'find BFFs' : 'match'} on Schmooze?
        </StyledText>
      </View>
      <ArrowIcon color={colors.primary.yaleBlue} />
    </Pressable>
  );
};

const SchmoozedYouNudge = ({
  navigateToSchmoozedYou,
}: {
  navigateToSchmoozedYou: () => void;
}) => {
  return (
    <Pressable
      style={styles.profileTipWrapper}
      onPress={navigateToSchmoozedYou}
    >
      <View style={{ aspectRatio: 1, height: 40 }}>
        <AnimatedLottieView
          autoPlay
          loop
          cacheComposition={false}
          resizeMode="cover"
          source={require('@lottie/common/like-tab-highlight.json')}
          style={{ flex: 1 }}
        />
      </View>
      <StyledText style={{ flex: 1 }} variant="b2-m">
        {`Check your likes tab. Schmooze ‘em back and DM them here ;)`}
      </StyledText>
    </Pressable>
  );
};
