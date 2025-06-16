import * as Haptics from 'expo-haptics';
import { Pressable, View } from 'react-native';
import {
  ForwardIcon,
  OutlinedText,
  PrimaryButton,
  ShareIcon,
  Show,
  StyledText,
} from '@components';
import { Props } from './types';
import styles from './styles';
import { colors } from '@foundation';
import { LinearGradient } from 'expo-linear-gradient';
import FastImage from '@d11/react-native-fast-image';
import { useFetchFcLeaderboardData } from '@hooks';
import { AnalyticsManager, EventEnum } from '@managers';
import { formatDateVariants } from '@utils';
import AnimatedLottieView from 'lottie-react-native';
import { useEffect, useRef, useState } from 'react';

const COLORS = ['#FFFFFF', '#FFFAD6'];
const isFirstDayOfMonth = new Date().getDate() === 1;
const MIN_DAY = 7;
const isBelowSeven = new Date().getDate() <= MIN_DAY;

const YoureAtTopView = ({
  forModal,
  openLeaderboard,
  openShareRankCard,
}: Props) => {
  const { data: leaderboardData } = useFetchFcLeaderboardData({
    select: (data) => ({
      ugcStats: data.data.ugcStats,
      top3Cards: data.data.top3Cards,
      leaderboardLastMonthTop3Fc: data.data.leaderboardLastMonthTop3Fc,
    }),
  });

  const lottieRef = useRef<AnimatedLottieView>(null);
  const [showConfetti, setShowConfetti] = useState(forModal);
  const now = new Date();
  const lastMonthDate = new Date(now.getFullYear(), now.getMonth(), 0);
  const { monthYear } = formatDateVariants(lastMonthDate);
  const lastMonth = leaderboardData?.ugcStats.lastMonthTitle;
  const userId = leaderboardData?.ugcStats?.userId;
  const profileImage = leaderboardData?.ugcStats.profileImage;

  const isUserInLastMonthTop3 =
    leaderboardData?.leaderboardLastMonthTop3Fc?.some(
      (entry) => entry.userId === userId
    ) ?? false;
  const showMonthBadge =
    isUserInLastMonthTop3 && (forModal ? isFirstDayOfMonth : isBelowSeven);
  const userTop3Index =
    leaderboardData?.leaderboardLastMonthTop3Fc?.findIndex(
      (entry) => entry.userId === userId
    ) ?? -1;

  const rank = (leaderboardData?.ugcStats.rank ?? -1) - 1;
  const isValidRank = rank >= 0 && leaderboardData?.top3Cards?.[rank];
  const isValidUserTop3Index =
    userTop3Index >= 0 && leaderboardData?.top3Cards?.[userTop3Index];
  const myRankIndex =
    isUserInLastMonthTop3 && isValidUserTop3Index
      ? userTop3Index
      : isValidRank
      ? rank
      : 0;
  const badgeBgUrl = leaderboardData?.top3Cards[myRankIndex].badgeBgUrl;
  const heading = leaderboardData?.top3Cards[myRankIndex].heading;
  const infoText = showMonthBadge
    ? `You’re the #${myRankIndex + 1} Top creator on Schmooze in ${lastMonth}!`
    : leaderboardData?.top3Cards[myRankIndex].para1;
  const monthBadgeColor =
    leaderboardData?.top3Cards[myRankIndex].highlightColor;
  const rankPosition =
    myRankIndex === 0 ? 'First' : myRankIndex === 1 ? 'Second' : 'Third';

  const onTapShareRankCard = () => {
    AnalyticsManager.logEvent({
      eventType: forModal ? EventEnum.FCPopUp : EventEnum.FCHomeScreen,
      eventName: forModal ? 'Share button' : 'Share card',
      properties: {
        level: rankPosition,
        type: showMonthBadge ? 'monthly' : 'daily',
      },
    });
    if (openShareRankCard) openShareRankCard();
  };

  useEffect(() => {
    if (forModal) Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
  }, [forModal]);

  const onAnimationFinish = () => {
    setShowConfetti(false);
  };

  return (
    <View style={{ flex: 1, justifyContent: 'center' }}>
      <View style={styles.modalWrapper}>
        <LinearGradient colors={COLORS} style={styles.bgGradient} />
        <OutlinedText style={styles.titleText} variant="h2-pro">
          {heading}
        </OutlinedText>
        <Show when={showConfetti}>
          <AnimatedLottieView
            ref={lottieRef}
            autoPlay
            cacheComposition={false}
            loop={false}
            source={require('@lottie/common/confetti-fc.json')}
            style={styles.confetti}
            onAnimationFinish={onAnimationFinish}
          />
        </Show>
        <View style={styles.userInfoWrap}>
          <View style={styles.creatorAvtar}>
            <FastImage
              resizeMode="contain"
              source={{ uri: badgeBgUrl ?? '' }}
              style={styles.creatorImageFrame}
            />
            <FastImage
              resizeMode="cover"
              style={styles.creatorPhoto}
              source={
                profileImage
                  ? {
                      uri: profileImage,
                    }
                  : require('@images/UGCFlow/turtle.webp')
              }
            />
            <Show when={showMonthBadge}>
              <View style={styles.monthBadge}>
                <StyledText style={{ color: monthBadgeColor }}>
                  {monthYear}
                </StyledText>
              </View>
            </Show>
          </View>
          <View
            style={[
              styles.userHandleWrap,
              showMonthBadge && { paddingTop: 20 },
            ]}
          >
            <StyledText style={styles.userHandle} variant="h4">
              {leaderboardData?.ugcStats.name ?? ''}
            </StyledText>
            <FastImage
              source={require('@images/profile-verification-screen/blue-tick.webp')}
              style={styles.handleVerifiedIcon}
            />
          </View>
          <StyledText style={styles.rankInfoText}>{infoText}</StyledText>
        </View>
        <View
          style={{
            gap: 16,
            alignItems: 'center',
            flexDirection: forModal ? 'column' : 'row',
          }}
        >
          <View style={forModal ? styles.shareBtnModal : styles.shareBtnNoraml}>
            <PrimaryButton
              size={forModal ? 'lg' : 'xl'}
              icon={
                <ShareIcon
                  color={colors.common.white}
                  size={16}
                  strokeWidth={2.4}
                />
              }
              label={
                showMonthBadge ? 'Flaunt your victory' : 'Share with friends'
              }
              onPress={onTapShareRankCard}
            />
          </View>
          <Show when={forModal}>
            <Pressable
              style={styles.checkLeaderboard}
              onPress={openLeaderboard}
            >
              <StyledText style={styles.checkLeaderboardText}>
                Check leaderboard
              </StyledText>
              <ForwardIcon color={colors.primary.yaleBlue} size={12} />
            </Pressable>
          </Show>
        </View>
      </View>
    </View>
  );
};

export default YoureAtTopView;
