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
import FastImage from 'react-native-fast-image';
import { useFetchFcLeaderboardData } from '@hooks';

const COLORS = ['#FFFFFF', '#FFFAD6'];
const isFirstDayOfMonth = new Date().getDate() === 1;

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
  const userId = leaderboardData?.ugcStats?.userId;
  const profileImage = leaderboardData?.ugcStats.profileImage;
  const lastMonth = leaderboardData?.ugcStats.lastMonthTitle;

  const isUserInLastMonthTop3 =
    leaderboardData?.leaderboardLastMonthTop3Fc?.some(
      (entry) => entry.userId === userId
    ) ?? false;
  const showMonthBadge = isUserInLastMonthTop3 && isFirstDayOfMonth;
  // const userTop3Index =
  //   leaderboardData?.leaderboardLastMonthTop3Fc?.findIndex(
  //     (entry) => entry.userId === userId
  //   ) ?? -1;
  // const myRankIndex = showMonthBadge
  //   ? userTop3Index
  //   : (leaderboardData?.ugcStats.rank ?? 0) - 1;
  const myRankIndex = 0; //TODO:
  const badgeBgUrl = leaderboardData?.top3Cards[myRankIndex].badgeBgUrl;
  const heading = leaderboardData?.top3Cards[myRankIndex].heading;
  const buttonTitle = leaderboardData?.top3Cards[myRankIndex].banner;
  const infoText = showMonthBadge
    ? `You’re the #${myRankIndex + 1} Top creator on Schmooze in ${lastMonth}!`
    : leaderboardData?.top3Cards[myRankIndex].para1;
  const monthBadgeColor =
    leaderboardData?.top3Cards[myRankIndex].highlightColor;

  return (
    <View style={styles.modalWrapper}>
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
          style={[styles.userHandleWrap, showMonthBadge && { paddingTop: 10 }]}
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
      <View style={forModal ? styles.shareBtnModal : styles.shareBtnNoraml}>
        <PrimaryButton
          label={buttonTitle ?? 'Share with friends'}
          size={forModal ? 'lg' : 'xl'}
          icon={
            <ShareIcon
              color={colors.common.white}
              size={16}
              strokeWidth={2.4}
            />
          }
          onPress={openShareRankCard}
        />
      </View>
      <Show when={forModal}>
        <Pressable style={styles.checkLeaderboard} onPress={openLeaderboard}>
          <StyledText style={styles.checkLeaderboardText} variant="b2-m">
            Check leaderboard
          </StyledText>
          <ForwardIcon color={colors.primary.yaleBlue} size={12} />
        </Pressable>
      </Show>
    </View>
  );
};

export default YoureAtTopView;
