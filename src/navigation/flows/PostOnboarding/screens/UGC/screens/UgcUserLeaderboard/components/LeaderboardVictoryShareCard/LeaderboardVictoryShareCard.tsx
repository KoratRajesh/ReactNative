import { View } from 'react-native';
import { OutlinedText, Show, StyledText } from '@components';
import styles from './styles';
import { LinearGradient } from 'expo-linear-gradient';
import FastImage from '@d11/react-native-fast-image';
import { useFetchFcLeaderboardData } from '@hooks';
import { formatDateVariants } from '@utils';
import { Props } from './types';

const COLORS = ['#FFFFFF', '#FFFAD6'];
const isFirstDayOfMonth = new Date().getDate() === 1;
const MIN_DAY = 7;
const isBelowSeven = new Date().getDate() <= MIN_DAY;

const LeaderboardVictoryShareCard = ({ forOneDay }: Props) => {
  const { data: leaderboardData } = useFetchFcLeaderboardData({
    select: (data) => ({
      ugcStats: data.data.ugcStats,
      top3Cards: data.data.top3Cards,
      leaderboardLastMonthTop3Fc: data.data.leaderboardLastMonthTop3Fc,
      leaderboardTop10Fc: data.data.leaderboardTop10Fc,
    }),
  });

  const now = new Date();
  const lastMonthDate = new Date(now.getFullYear(), now.getMonth(), 0);
  const { fullDate } = formatDateVariants();
  const { monthYear } = formatDateVariants(lastMonthDate);
  const userId = leaderboardData?.ugcStats?.userId;
  const laughs = leaderboardData?.ugcStats.userRightSwipes ?? 0;

  const isUserInLastMonthTop3 =
    leaderboardData?.leaderboardLastMonthTop3Fc?.some(
      (entry) => entry.userId === userId
    ) ?? false;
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
  const profileImage = leaderboardData?.ugcStats?.profileImage;
  const badgeBgUrl =
    leaderboardData?.top3Cards?.[myRankIndex]?.badgeBgUrl ?? '';
  const showMonthBadge =
    isUserInLastMonthTop3 && (forOneDay ? isFirstDayOfMonth : isBelowSeven);
  const monthBadgeColor =
    leaderboardData?.top3Cards?.[myRankIndex]?.highlightColor ?? '';

  const formatLaughs = (count: number): string => {
    if (count >= 1000) {
      return `${(count / 1000).toFixed(count % 1000 === 0 ? 0 : 1)}K`;
    }
    return count.toString();
  };

  const heading = `#${myRankIndex + 1} Top Creator on Schmooze! 🔥`;
  const formattedLaughs = formatLaughs(laughs);
  const infoText = showMonthBadge
    ? `My memes earned ${formattedLaughs}+ laughs on Schmooze in ${monthYear}.`
    : `My memes earned ${formattedLaughs}+ laughs on Schmooze on ${fullDate}`;

  return (
    <View style={styles.wrapper}>
      <View style={styles.mainInfoWrapper}>
        <LinearGradient colors={COLORS} style={styles.bgGradient} />
        <View style={styles.infoWrap}>
          <OutlinedText style={styles.titleText} variant="h2-pro">
            {heading}
          </OutlinedText>
          <View style={styles.userInfoWrap}>
            <View style={styles.creatorAvtar}>
              <FastImage
                resizeMode="contain"
                source={{ uri: badgeBgUrl }}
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
        </View>
      </View>
      <View style={styles.schmoozeBadge}>
        <FastImage
          source={require('@images/UGCFlow/ribben-logo.webp')}
          style={styles.flyingDog}
        />
      </View>
    </View>
  );
};

export default LeaderboardVictoryShareCard;
