import { Show, StyledText } from '@components';
import { FlatList, View } from 'react-native';
import styles from './styles';
import { colors } from '@foundation';
import { useCallback, useMemo } from 'react';
import FastImage from '@d11/react-native-fast-image';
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

  const { top3Cards, myUserId, finalList } = useMemo(() => {
    const top3Cards = leaderboardData?.top3Cards ?? [];
    const top10Users = leaderboardData?.leaderboardTop10Fc ?? [];
    const myUserId = leaderboardData?.ugcStats?.userId;
    const myUserInfo = leaderboardData?.ugcStats;
    const isUserInTop10 = top10Users.some((user) => user.userId === myUserId);
    const myRank = myUserInfo?.rank;
    const myRankData = myUserInfo
      ? {
          leaderboardId: 0,
          userId: myUserInfo.userId,
          score: myUserInfo.score,
          totalUploads: myUserInfo.totalUploads,
          shares: myUserInfo.shares,
          bookmarks: myUserInfo.bookmarks,
          usersReached: myUserInfo.usersReached,
          scoreDisplay: myUserInfo.scoreDisplay,
          totalUploadsDisplay: myUserInfo.totalUploadsDisplay,
          sharesDisplay: myUserInfo.sharesDisplay,
          bookmarksDisplay: myUserInfo.bookmarksDisplay,
          usersReachedDisplay: myUserInfo.usersReachedDisplay,
          rank: myUserInfo.rank,
          profilePhoto: myUserInfo.profileImage,
          name: myUserInfo.name,
        }
      : null;
    const shouldAddFallback = !isUserInTop10 && typeof myRank === 'number';
    const finalList: LeaderboardUser[] =
      shouldAddFallback && myRankData
        ? [...top10Users, myRankData]
        : top10Users;

    return { top3Cards, myUserId, finalList };
  }, [leaderboardData]);

  const renderItem = useCallback(
    ({ index }) => {
      const userData = finalList[index];
      const topCardData = top3Cards[index];
      const isSelected = userData?.userId === myUserId;
      const isInTop3 = index < 3;
      const textColorStyle = isSelected
        ? { color: colors.primary.yaleBlue }
        : null;

      return (
        <View style={[styles.usersInfoWrap, isSelected && styles.myRankTile]}>
          <View style={styles.rankInfoView}>
            <Show
              when={isInTop3}
              fallback={
                <StyledText
                  style={[styles.rankNumberText, textColorStyle]}
                  variant={isSelected ? 'b2-b' : 'b2-m'}
                >
                  {userData.rank}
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
            style={[styles.usersNameText, textColorStyle]}
            variant={isSelected ? 'b2-b' : 'b2-m'}
          >
            {`${userData?.name ?? ''}${isSelected ? ' (You)' : ''}`}
          </StyledText>
          <StyledText
            style={[styles.viewCountText, textColorStyle]}
            variant={isSelected ? 'b2-b' : 'b2-m'}
          >
            {userData?.scoreDisplay ?? ''}
          </StyledText>
        </View>
      );
    },
    [finalList, top3Cards, myUserId]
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
        data={finalList}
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
