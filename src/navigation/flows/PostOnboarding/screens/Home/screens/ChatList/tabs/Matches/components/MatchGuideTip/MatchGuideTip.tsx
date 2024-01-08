import { useMemo } from 'react';
import { Pressable, View } from 'react-native';
import FastImage from 'react-native-fast-image';
import Animated, {
  interpolate,
  useAnimatedStyle,
  useSharedValue,
} from 'react-native-reanimated';

import { ArrowIcon, StyledText } from '@components';
import { colors, dimensions } from '@foundation';
import {
  useReactedMatchesCache,
  useSchmoozedYouMatches,
  useUserDetailsQuery,
} from '@hooks';

import { ProfileProgressRing } from '@navigation/flows/PostOnboarding/screens/UserProfile/screens/UserProfileOverview/components/Avatar';

import styles from './styles';
import { Props, RandomMatchTip } from './types';
import AnimatedLottieView from 'lottie-react-native';

const MatchGuideTip = ({ navigateToMatchGuide }: Props) => {
  const { data: schmoozedYouMatches } = useSchmoozedYouMatches();
  const { data: pendingMatches } = useReactedMatchesCache({
    select: (data) => data.pendingMatches,
  });

  const schmoozeReactsCount = useMemo(() => {
    if (!pendingMatches) return 0;
    return [...pendingMatches].filter((item) => item.reaction === 'schmooze')
      .length;
  }, [pendingMatches]);

  const matchesNotReacted = useMemo(() => {
    if (!schmoozedYouMatches) return 0;
    return schmoozedYouMatches.pages.flatMap((page) => page.schmoozedYouMatches)
      .length;
  }, [schmoozedYouMatches]);
  const randomViewsToRender: RandomMatchTip = useMemo(() => {
    const views = {
      matchGuide: <MatchGuide navigateToMatchGuide={navigateToMatchGuide} />,
      profileEditTip: <ProfileEditTip />,
      schmoozedPeopleAlready: (
        <SchmoozedPeopleAlready count={schmoozeReactsCount} />
      ),
    };
    return views;
  }, [navigateToMatchGuide, schmoozeReactsCount]);

  const elementToRender = useMemo(() => {
    switch (schmoozeReactsCount) {
      case 0:
        return <MatchGuide navigateToMatchGuide={navigateToMatchGuide} />;
      case 1:
        return <SchmoozedPeopleAlready count={1} />;
      default: {
        const keys = Object.keys(randomViewsToRender);
        const randomKey = keys[Math.floor(Math.random() * keys.length)];
        const randomElement: JSX.Element = randomViewsToRender[randomKey];
        return randomElement;
      }
    }
  }, [navigateToMatchGuide, randomViewsToRender, schmoozeReactsCount]);

  return (
    <View style={styles.wrapper}>
      {matchesNotReacted > 0 ? <SchmoozedYouNudge /> : elementToRender}
    </View>
  );
};

export default MatchGuideTip;

const MatchGuide = ({
  navigateToMatchGuide,
}: {
  navigateToMatchGuide: () => void;
}) => {
  return (
    <Pressable style={styles.guideWrapper} onPress={navigateToMatchGuide}>
      <StyledText>❤️</StyledText>
      <StyledText variant="b2-m">How do you match on Schmooze?</StyledText>
      <ArrowIcon color={colors.blueTypo} />
    </Pressable>
  );
};

const ProfileEditTip = () => {
  const { data: userData } = useUserDetailsQuery();

  const collapseProgress = useSharedValue(0);

  const imageWrapperStyle = useAnimatedStyle(() => {
    return {
      padding: interpolate(
        collapseProgress.value,
        [0, 1],
        [dimensions[1.5], dimensions[0.5]]
      ),
      width: interpolate(
        collapseProgress.value,
        [0, 1],
        [dimensions[10], dimensions[8]]
      ),
    };
  });

  return (
    <View style={styles.profileTipWrapper}>
      <Animated.View style={[styles.imageWrapper, imageWrapperStyle]}>
        <ProfileProgressRing />
        <FastImage
          style={styles.image}
          source={{
            uri:
              (userData && userData.userMedia.length > 0
                ? userData.userMedia[0].photoUrl
                : '') ?? '',
          }}
        />
      </Animated.View>
      <StyledText style={{ flex: 1 }} variant="b2-m">
        Completed & verified profiles get up to 2x more likes
      </StyledText>
    </View>
  );
};

const SchmoozedYouNudge = () => {
  return (
    <View style={styles.profileTipWrapper}>
      <AnimatedLottieView
        autoPlay
        loop
        source={require('@lottie/common/like-tab-highlight.json')}
        style={{ aspectRatio: 1, height: 40 }}
      />
      <StyledText style={{ flex: 1 }} variant="b2-m">
        {`Check your likes tab. Schmooze ‘em back and DM them here ;)`}
      </StyledText>
    </View>
  );
};

const SchmoozedPeopleAlready = ({ count }: { count: number }) => {
  return (
    <View style={{ padding: 12, overflow: 'hidden' }}>
      <StyledText variant="b2-m">
        {count > 1
          ? `You’ve Schmoozed some profiles. It’s a match if they Schmooze you back!`
          : `You’ve Schmoozed someone. It’s a match if they Schmooze you back!`}
      </StyledText>
      <FastImage
        resizeMode="contain"
        source={require('@images/schmoozed-you-matches-screen/bulb-with-sparkles.webp')}
        style={styles.bulb}
      />
    </View>
  );
};
