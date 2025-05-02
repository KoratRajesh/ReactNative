import { View } from 'react-native';
import { OutlinedText, Show, StyledText } from '@components';
import styles from './styles';
import { LinearGradient } from 'expo-linear-gradient';
import FastImage from 'react-native-fast-image';
import { useFetchFcLeaderboardData } from '@hooks';

const COLORS = ['#FFFFFF', '#FFFAD6'];

const LeaderboardVictoryShareCard = () => {
  const { data: leaderboardData } = useFetchFcLeaderboardData({
    select: (data) => ({
      ugcStats: data.data.ugcStats,
      top3Cards: data.data.top3Cards,
    }),
  });
  const heading = '#1 Top Creator on Schmooze! 🔥';
  const myRank = leaderboardData?.ugcStats.rank ?? 0;
  const profileImage = leaderboardData?.ugcStats.profileImage ?? '';
  const handleName = leaderboardData?.ugcStats.name ?? '';
  const para1 = 'My memes earned 500K+ laughs on Schmooze in April’25.';
  const badgeBgUrl = leaderboardData?.top3Cards[myRank].badgeBgUrl;
  const showMonthBadge = true;
  const monthBadgeColor = '#FFC892';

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
              {handleName}
            </StyledText>
            <FastImage
              source={require('@images/profile-verification-screen/blue-tick.webp')}
              style={styles.handleVerifiedIcon}
            />
          </View>
          <StyledText style={styles.rankInfoText}>{para1}</StyledText>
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
