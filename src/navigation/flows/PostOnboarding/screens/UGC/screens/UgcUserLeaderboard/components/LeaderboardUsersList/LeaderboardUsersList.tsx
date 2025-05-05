import { Show, StyledText } from '@components';
import { FlatList, View } from 'react-native';
import styles from './styles';
import { colors } from '@foundation';
import { useCallback, useMemo } from 'react';
import FastImage from 'react-native-fast-image';
import { useFetchFcLeaderboardData } from '@hooks';
import AnimatedLottieView from 'lottie-react-native';
import { getFormattedDate } from '@utils';
import { LeaderboardUser } from '@api/v1/ugc/types';

const MIN_DAY = 3;
const today = new Date();
const isNotInWaiting = today.getDate() > MIN_DAY;
const fourthDayOfMonth = new Date(
  today.getFullYear(),
  today.getMonth(),
  MIN_DAY + 1
);

const LeaderboardUsersList = () => {
  const visibleOn = getFormattedDate(fourthDayOfMonth);
  const { data: leaderboardData } = useFetchFcLeaderboardData({
    select: (data) => ({
      ugcStats: data.data.ugcStats,
      leaderboardLastMonthTop3Fc: data.data.leaderboardLastMonthTop3Fc,
      leaderboardTop10Fc: data.data.leaderboardTop10Fc,
      top3Cards: data.data.top3Cards,
    }),
  });

  const createDummyUser = (rank: number): LeaderboardUser => ({
    userId: -rank,
    scoreDisplay: '0',
    totalUploadsDisplay: '0',
    sharesDisplay: '0',
    bookmarksDisplay: '0',
    usersReachedDisplay: '0',
    bookmarks: 0,
    score: 0,
    shares: 0,
    totalUploads: 0,
    usersReached: 0,
    rank,
    profilePhoto: 'https://placekitten.com/100/100',
    name: `User ${rank}`,
  });

  const { top3Cards, myUserId, finalList, dataWithDummy } = useMemo(() => {
    const top3Cards = leaderboardData?.top3Cards ?? [];
    const top10Users = leaderboardData?.leaderboardTop10Fc ?? [];
    const myUserId = leaderboardData?.ugcStats?.userId;
    const isUserInTop10 = top10Users.some((user) => user.userId === myUserId);
    const myUserInfo = leaderboardData?.ugcStats;
    const myRank = myUserInfo?.rank;
    const myRankDatails = {
      userId: myUserInfo?.userId,
      name: myUserInfo?.name,
      profilePhoto: myUserInfo?.profileImage,
      score: myUserInfo?.score,
      rank: myUserInfo?.rank,
    };
    const shouldAddFallback = !isUserInTop10 && typeof myRank === 'number';
    const finalList = shouldAddFallback
      ? [...top10Users, myRankDatails]
      : top10Users;

    const dataWithDummy = [...top10Users];
    const paddingNeeded = 10 - dataWithDummy.length;
    for (let i = 0; i < paddingNeeded; i++) {
      dataWithDummy.push(createDummyUser(dataWithDummy.length + 1));
    }

    return { top3Cards, myUserId, finalList, dataWithDummy };
  }, [leaderboardData]);

  const renderItem = useCallback(
    ({ index }) => {
      const userData =
        finalList.length > 9 ? finalList[index] : dataWithDummy[index];
      const topCardData = top3Cards[index];
      const isSelected = userData?.userId === myUserId;
      const isInTop3 = index < 3;

      return (
        <View style={[styles.usersInfoWrap, isSelected && styles.myRankTile]}>
          <View style={styles.rankInfoView}>
            <Show
              when={isInTop3}
              fallback={
                <StyledText
                  variant="b2-m"
                  style={[
                    styles.rankNumberText,
                    isSelected && { color: colors.primary.yaleBlue },
                  ]}
                >
                  {index + 1}
                </StyledText>
              }
            >
              <FastImage
                source={{ uri: topCardData?.numberUrl ?? '' }}
                style={styles.rankBadge}
              />
            </Show>
          </View>
          <FastImage
            style={styles.profilePic}
            source={
              userData?.profilePhoto
                ? {
                    uri: userData.profilePhoto,
                  }
                : require('@images/UGCFlow/turtle.webp')
            }
          />
          <StyledText
            variant="b2-m"
            style={[
              styles.usersNameText,
              isSelected && { color: colors.primary.yaleBlue },
            ]}
          >
            {`${userData?.name ?? ''}${isSelected ? ' (You)' : ''}`}
          </StyledText>
          <StyledText
            variant="b2-m"
            style={[
              styles.viewCountText,
              isSelected && { color: colors.primary.yaleBlue },
            ]}
          >
            {userData?.score ?? ''}
          </StyledText>
        </View>
      );
    },
    [finalList, dataWithDummy, top3Cards, myUserId]
  );

  return (
    <Show
      when={isNotInWaiting}
      fallback={
        <View style={styles.emptyListWrapper}>
          <View style={styles.waitingLottieWrap}>
            <AnimatedLottieView
              autoPlay
              loop
              cacheComposition={false}
              source={require('@lottie/ugc/waiting.json')}
              style={styles.waitingLottie}
            />
          </View>
          <StyledText style={styles.waitingInfoText} variant="b2-m">
            {`Users are engaging with creator content. Leaderboard will be available from ${visibleOn}.`}
          </StyledText>
        </View>
      }
    >
      <FlatList
        contentContainerStyle={styles.listWrapper}
        data={finalList.length > 9 ? finalList : dataWithDummy}
        renderItem={renderItem}
        scrollEnabled={false}
        keyExtractor={(item, index) =>
          item?.userId?.toString() ?? `user-${index}`
        }
      />
    </Show>
  );
};

export default LeaderboardUsersList;
