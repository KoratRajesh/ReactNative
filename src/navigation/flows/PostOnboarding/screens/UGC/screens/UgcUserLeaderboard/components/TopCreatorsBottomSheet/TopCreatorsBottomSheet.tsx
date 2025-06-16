import { LeafIcon, StyledText } from '@components';
import { View } from 'react-native';
import styles from './styles';
import { LinearGradient } from 'expo-linear-gradient';
import { colors } from '@foundation';
import FastImage from '@d11/react-native-fast-image';
import { useMemo } from 'react';
import { useFetchFcLeaderboardData } from '@hooks';
import { formatDateVariants } from '@utils';

const COLORS = ['#FFFFFF', '#F4FFE6'];
const now = new Date();
const lastMonthDate = new Date(now.getFullYear(), now.getMonth(), 0);

const TopCreatorsBottomSheet = () => {
  const { data: leaderboardData } = useFetchFcLeaderboardData({
    select: (data) => {
      const { ugcStats, leaderboardLastMonthTop3Fc, top3Cards } = data.data;
      return { ugcStats, leaderboardLastMonthTop3Fc, top3Cards };
    },
  });

  const { sortMonthYear } = formatDateVariants(lastMonthDate);
  const {
    firstUser,
    secondUser,
    thirdUser,
    firstBadge,
    secondBadge,
    thirdBadge,
  } = useMemo(() => {
    const [firstUser, secondUser, thirdUser] =
      leaderboardData?.leaderboardLastMonthTop3Fc ?? [];
    const [firstCard, secondCard, thirdCard] = leaderboardData?.top3Cards ?? [];
    return {
      firstUser,
      secondUser,
      thirdUser,
      firstBadge: firstCard?.bsUrl,
      secondBadge: secondCard?.bsUrl,
      thirdBadge: thirdCard?.bsUrl,
    };
  }, [leaderboardData]);

  return (
    <View style={styles.wrapper}>
      <LinearGradient colors={COLORS} style={styles.bgGradient} />
      <FastImage
        source={require('@images/interventions/rays.webp')}
        style={styles.raysImage}
      />
      <View style={styles.titleView}>
        <LeafIcon color={colors.typography.blueDisabled} size={14} />
        <StyledText style={styles.monthTitle} variant="h3">
          {`Top creators of ${sortMonthYear}`}
        </StyledText>
        <View style={{ transform: [{ scaleX: -1 }] }}>
          <LeafIcon color={colors.typography.blueDisabled} size={14} />
        </View>
      </View>
      <View style={styles.creatorsWrap}>
        <View style={[styles.creatorInfoWrapper, { paddingTop: 110 }]}>
          <View style={{ width: 62 }}>
            <FastImage
              style={styles.creatorImage}
              source={
                secondUser?.profilePhoto
                  ? {
                      uri: secondUser?.profilePhoto,
                    }
                  : require('@images/UGCFlow/turtle.webp')
              }
            />
            <FastImage
              source={{ uri: secondBadge ?? '' }}
              style={styles.badgeIcon}
            />
          </View>
          <StyledText
            numberOfLines={1}
            style={styles.optionText}
            variant="b2-m"
          >
            {secondUser?.name}
          </StyledText>
        </View>
        <View style={[styles.creatorInfoWrapper, { paddingTop: -8 }]}>
          <View>
            <FastImage
              style={styles.creatorImage}
              source={
                firstUser?.profilePhoto
                  ? {
                      uri: firstUser?.profilePhoto,
                    }
                  : require('@images/UGCFlow/turtle.webp')
              }
            />
            <FastImage
              source={{ uri: firstBadge ?? '' }}
              style={styles.badgeIcon}
            />
          </View>
          <StyledText
            numberOfLines={1}
            style={[styles.optionText, { bottom: 110 }]}
            variant="b2-m"
          >
            {firstUser?.name}
          </StyledText>
        </View>
        <View style={[styles.creatorInfoWrapper, { paddingTop: 110 }]}>
          <View>
            <FastImage
              style={styles.creatorImage}
              source={
                thirdUser?.profilePhoto
                  ? {
                      uri: thirdUser?.profilePhoto,
                    }
                  : require('@images/UGCFlow/turtle.webp')
              }
            />
            <FastImage
              source={{ uri: thirdBadge ?? '' }}
              style={styles.badgeIcon}
            />
          </View>
          <StyledText
            numberOfLines={1}
            style={styles.optionText}
            variant="b2-m"
          >
            {thirdUser?.name}
          </StyledText>
        </View>
      </View>
    </View>
  );
};

export default TopCreatorsBottomSheet;
