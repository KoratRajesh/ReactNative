import { View } from 'react-native';
import { OutlinedText, Show, StyledText } from '@components';
import styles from './styles';
import { LinearGradient } from 'expo-linear-gradient';
import FastImage from 'react-native-fast-image';
import { useFetchFcLeaderboardData } from '@hooks';
import { formatDateVariants } from '@utils';

const COLORS = ['#FFFFFF', '#FFFAD6'];
const isFirstDayOfMonth = new Date().getDate() === 1;

const LeaderboardVictoryShareCard = () => {
  const { data: leaderboardData } = useFetchFcLeaderboardData({
    select: (data) => ({
      ugcStats: data.data.ugcStats,
      top3Cards: data.data.top3Cards,
      leaderboardLastMonthTop3Fc: data.data.leaderboardLastMonthTop3Fc,
    }),
  });

  const now = new Date();
  const lastMonthDate = new Date(now.getFullYear(), now.getMonth(), 0);
  const { fullDate } = formatDateVariants();
  const { monthYear } = formatDateVariants(lastMonthDate);
  const userId = leaderboardData?.ugcStats?.userId;
  const laughs = leaderboardData?.ugcStats.usersReached ?? '';

  const isUserInLastMonthTop3 =
    leaderboardData?.leaderboardLastMonthTop3Fc?.some(
      (entry) => entry.userId === userId
    ) ?? false;
  // const userTop3Index =
  //   leaderboardData?.leaderboardLastMonthTop3Fc?.findIndex(
  //     (entry) => entry.userId === userId
  //   ) ?? -1;
  // const myRankIndex = isUserInLastMonthTop3
  //   ? userTop3Index
  //   : (leaderboardData?.ugcStats.rank ?? 0) - 1;
  const myRankIndex = 0; //TODO:

  const heading = `#${myRankIndex + 1} Top Creator on Schmooze! 🔥`;
  const profileImage = leaderboardData?.ugcStats.profileImage ?? '';
  const badgeBgUrl = leaderboardData?.top3Cards[myRankIndex].badgeBgUrl;

  const showMonthBadge = isUserInLastMonthTop3 && isFirstDayOfMonth;
  const monthBadgeColor =
    leaderboardData?.top3Cards[myRankIndex].highlightColor;

  const infoText = showMonthBadge
    ? `My memes earned ${laughs}+ laughs on Schmooze in ${monthYear}.`
    : `My memes earned ${laughs}+ laughs on Schmooze on ${fullDate}`;

  return (
    <View style={styles.modalWrapper}>
      <View style={styles.mainInfoWrapper}>
        <LinearGradient colors={COLORS} style={styles.bgGradient} />
        <OutlinedText style={styles.titleText} variant="h2-pro">
          {heading}
        </OutlinedText>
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
                  April’25
                </StyledText>
              </View>
            </Show>
          </View>
          <View
            style={[
              styles.userHandleWrap,
              showMonthBadge && { paddingTop: 10 },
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
      <View style={styles.schmoozeBadge}>
        <FastImage
          resizeMode="contain"
          source={require('@images/meme-personality-insights/flying_doge.webp')}
          style={styles.flyingDog}
        />
        <OutlinedText variant="b2-m">SCHMOOZE </OutlinedText>
      </View>
    </View>
  );
};

export default LeaderboardVictoryShareCard;
