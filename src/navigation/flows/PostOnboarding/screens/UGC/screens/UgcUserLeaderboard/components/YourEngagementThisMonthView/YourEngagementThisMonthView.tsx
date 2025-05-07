import { View } from 'react-native';
import {
  BookmarkIcon,
  InstaShareIcon,
  ShareUpside,
  StyledText,
  UptrendIcon,
} from '@components';
import styles from './styles';
import { colors } from '@foundation';
import { useFetchFcLeaderboardData } from '@hooks';

const YourEngagementThisMonthView = () => {
  const { data: leaderboardData } = useFetchFcLeaderboardData({
    select: (data) => data.data.ugcStats,
  });

  return (
    <View style={styles.statsWrap}>
      <StyledText style={styles.engagementTitle} variant="h3">
        Your engagement this month
      </StyledText>
      <View style={styles.statsInsideWrap}>
        <View style={styles.statsValuesView}>
          <View style={styles.statsDetailsWrap}>
            <View style={styles.iconStateWrap}>
              <View style={styles.shareIcon}>
                <ShareUpside
                  color={colors.typography.blueDisabled_2}
                  size={16}
                  strokeWidth={1.8}
                />
              </View>
              <StyledText style={styles.statsValueText} variant="b-ultra">
                {leaderboardData?.totalUploadsDisplay}
              </StyledText>
            </View>
            <StyledText style={styles.lableText} variant="b2-m">
              Memes
            </StyledText>
          </View>
          <View style={styles.sepratorView} />
          <View style={styles.statsDetailsWrap}>
            <View style={styles.iconStateWrap}>
              <InstaShareIcon
                color={colors.typography.blueDisabled_2}
                size={16}
              />
              <StyledText style={styles.statsValueText} variant="b-ultra">
                {leaderboardData?.sharesDisplay}
              </StyledText>
            </View>
            <StyledText style={styles.lableText} variant="b2-m">
              Shares
            </StyledText>
          </View>
          <View style={styles.sepratorView} />
          <View style={styles.statsDetailsWrap}>
            <View style={styles.iconStateWrap}>
              <BookmarkIcon
                color={colors.typography.blueDisabled_2}
                size={16}
                strokeWidth={2.6}
              />
              <StyledText style={styles.statsValueText} variant="b-ultra">
                {leaderboardData?.bookmarksDisplay}
              </StyledText>
            </View>
            <StyledText style={styles.lableText} variant="b2-m">
              Bookmarks
            </StyledText>
          </View>
        </View>
        <View style={styles.divider} />
        <View style={styles.usersReached}>
          <UptrendIcon
            color={colors.typography.blueDisabled_2}
            size={16}
            strokeWidth={2.6}
          />
          <StyledText style={styles.statsValueText} variant="b-ultra">
            {leaderboardData?.usersReachedDisplay}
          </StyledText>
          <StyledText style={styles.lableText} variant="b2-m">
            Users reached
          </StyledText>
        </View>
      </View>
    </View>
  );
};

export default YourEngagementThisMonthView;
