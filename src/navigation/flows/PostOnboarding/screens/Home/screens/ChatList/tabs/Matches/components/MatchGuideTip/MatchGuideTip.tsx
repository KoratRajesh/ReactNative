import { useCallback, useEffect, useMemo, useState } from 'react';
import { Pressable, View } from 'react-native';
import FastImage from 'react-native-fast-image';
import Animated, {
  interpolate,
  useAnimatedStyle,
  useSharedValue,
} from 'react-native-reanimated';

import { ArrowIcon, Show, StyledText } from '@components';
import { colors, dimensions } from '@foundation';
import {
  useReactedMatchesCache,
  useSchmoozedYouMatches,
  useFetchInitData,
  useFetchAvailableItems,
  useUserDetailsQuery,
} from '@hooks';

import { ProfileProgressRing } from '@navigation/flows/PostOnboarding/screens/UserProfile/screens/UserProfileOverview/components/Avatar';

import styles from './styles';
import { Props, RandomMatchTip } from './types';
import AnimatedLottieView from 'lottie-react-native';
import { useNavigation } from '@react-navigation/native';
import { ChatListScreenNavigationProp } from '../../../../types';

const MatchGuideTip = ({
  navigateToMatchGuide,
  navigateToProfileEdit,
  navigateToSchmoozedYou,
  navigateToCompliments,
}: Props) => {
  const { data: schmoozedYouMatches } = useSchmoozedYouMatches();
  const [randomKeyToRender, setRandomKeyToRender] = useState('matchGuide');
  const navigation = useNavigation<ChatListScreenNavigationProp>();
  const { data: itemsAvailable } = useFetchAvailableItems({
    select: (data) => data.itemsAvailable,
  });
  const { data: userAppConfig } = useFetchInitData({
    select: (data) => data.userAppConfig,
  });
  const { data: pendingMatches } = useReactedMatchesCache({
    select: (data) => data.pendingMatches,
  });
  const { data: profileCompletionPercentage } = useUserDetailsQuery({
    select: (data) => data.profileCompletionPercentage,
  });

  const schmoozeReactsCount = useMemo(() => {
    if (!pendingMatches) return 0;
    return [...pendingMatches].filter((item) => item.reaction === 'schmooze')
      .length;
  }, [pendingMatches]);

  const randomViewsToRender: RandomMatchTip = useMemo(() => {
    const views = {
      matchGuide: <MatchGuide navigateToMatchGuide={navigateToMatchGuide} />,
      profileEditTip: (
        <ProfileEditTip navigateToProfileEdit={navigateToProfileEdit} />
      ),
      schmoozedPeopleAlready: (
        <SchmoozedPeopleAlready
          count={schmoozeReactsCount}
          navigateToMatchGuide={navigateToMatchGuide}
        />
      ),
      complimentPrompt: (
        <ComplimentPrompt navigateToCompliments={navigateToCompliments} />
      ),
    };

    return views;
  }, [
    navigateToCompliments,
    navigateToMatchGuide,
    navigateToProfileEdit,
    schmoozeReactsCount,
  ]);

  const getRandomKeyToRender = useCallback(() => {
    const keys = Object.keys(randomViewsToRender);
    let keysToInclude = keys;
    if (profileCompletionPercentage && profileCompletionPercentage === 100) {
      keysToInclude = keysToInclude.filter((key) => key !== 'profileEditTip');
    }
    if (itemsAvailable && itemsAvailable?.compliment > 0) {
      keysToInclude = keysToInclude.filter((key) => key !== 'complimentPrompt');
    }

    const randomKey =
      keysToInclude[Math.floor(Math.random() * keysToInclude.length)];
    return randomKey;
  }, [itemsAvailable, profileCompletionPercentage, randomViewsToRender]);

  const matchesNotReacted = useMemo(() => {
    if (!schmoozedYouMatches) return 0;
    return schmoozedYouMatches.pages.flatMap((page) => page.schmoozedYouMatches)
      .length;
  }, [schmoozedYouMatches]);

  const elementToRender = useMemo(() => {
    switch (schmoozeReactsCount) {
      case 0:
        return <MatchGuide navigateToMatchGuide={navigateToMatchGuide} />;
      case 1:
        return (
          <SchmoozedPeopleAlready
            count={1}
            navigateToMatchGuide={navigateToMatchGuide}
          />
        );
      default: {
        const randomElement: JSX.Element =
          randomViewsToRender[randomKeyToRender];
        return randomElement;
      }
    }
  }, [
    navigateToMatchGuide,
    randomKeyToRender,
    randomViewsToRender,
    schmoozeReactsCount,
  ]);

  const showTip = useMemo(() => {
    return matchesNotReacted > 0 || userAppConfig?.firstChatroomId === 'NA';
  }, [matchesNotReacted, userAppConfig?.firstChatroomId]);

  useEffect(() => {
    const unsubscribe = navigation.addListener('focus', () => {
      setRandomKeyToRender(getRandomKeyToRender());
    });

    return unsubscribe;
  }, [getRandomKeyToRender, navigation]);

  return (
    <Show when={showTip}>
      <View style={styles.wrapper}>
        {matchesNotReacted > 0 ? (
          <SchmoozedYouNudge navigateToSchmoozedYou={navigateToSchmoozedYou} />
        ) : (
          elementToRender
        )}
      </View>
    </Show>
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
      <View style={{ flexDirection: 'row', gap: 8, alignItems: 'center' }}>
        <StyledText>❤️</StyledText>
        <StyledText variant="b2-m">How do you match on Schmooze?</StyledText>
      </View>
      <ArrowIcon color={colors.blueTypo} />
    </Pressable>
  );
};

const ComplimentPrompt = ({
  navigateToCompliments,
}: {
  navigateToCompliments: () => void;
}) => {
  return (
    <Pressable style={styles.guideWrapper} onPress={navigateToCompliments}>
      <FastImage
        source={require('@images/user-profile/ThunderCircle.webp')}
        style={{ aspectRatio: 1, height: 40 }}
      />
      <StyledText style={{ flex: 1 }} variant="b2-m">
        Send a compliment and get a match upto 3x times faster
      </StyledText>
    </Pressable>
  );
};

const ProfileEditTip = ({
  navigateToProfileEdit,
}: {
  navigateToProfileEdit: () => void;
}) => {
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
        [dimensions[10], dimensions[10]]
      ),
    };
  });

  return (
    <Pressable style={styles.profileTipWrapper} onPress={navigateToProfileEdit}>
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

const SchmoozedPeopleAlready = ({
  count,
  navigateToMatchGuide,
}: {
  count: number;
  navigateToMatchGuide: () => void;
}) => {
  const randomText: string = useMemo(() => {
    const swipeMemes =
      'Swipe memes regularly & schmooze more people to get a match faster!';
    const schmoozedPeople =
      "You've schmoozed some people. It's a match if they schmooze you back!";
    return Math.random() > 0.5 ? swipeMemes : schmoozedPeople;
  }, []);
  return (
    <Pressable
      style={{ padding: 12, overflow: 'hidden' }}
      onPress={navigateToMatchGuide}
    >
      <StyledText style={{ color: colors.onyxBlue }} variant="b2-m">
        {count > 1
          ? randomText
          : `You’ve Schmoozed someone. It’s a match if they Schmooze you back!`}
      </StyledText>
      <FastImage
        resizeMode="contain"
        source={require('@images/schmoozed-you-matches-screen/bulb-with-sparkles.webp')}
        style={styles.bulb}
      />
    </Pressable>
  );
};
