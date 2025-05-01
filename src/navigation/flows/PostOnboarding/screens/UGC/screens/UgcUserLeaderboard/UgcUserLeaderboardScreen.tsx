import {
  BackWithShaftIcon,
  BottomSheet,
  BottomSheetRef,
  ForwardIcon,
  LeafIcon,
  MenuHorizontalIcon,
  OutlinedText,
  ScreenFrame,
  Show,
  StyledText,
  TopNavIconButton,
} from '@components';
import { FlatList, Pressable, ScrollView, View } from 'react-native';
import styles from './styles';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors, dimensions, gradients } from '@foundation';
import { useCallback, useMemo, useRef } from 'react';
import { LinearGradient } from 'expo-linear-gradient';
import FastImage from 'react-native-fast-image';
import { Props } from './types';
import {
  CalculatingScoreBottomSheet,
  LeaderboardVictoryShareCard,
  MoreOptionBottomSheet,
  TopCreatorsBottomSheet,
  YoureAtTopView,
  YourEngagementThisMonthView,
} from './components';
import { useFetchFcLeaderboardData } from '@hooks';
import { AnalyticsManager, EventEnum } from '@managers';

const UgcUserLeaderboardScreen = ({ navigation }: Props) => {
  const { top } = useSafeAreaInsets();
  const wrapperStyles = { paddingTop: Math.max(top, dimensions[12]) };
  const menuSheetRef = useRef<BottomSheetRef>(null);
  const topCreatorsSheetRef = useRef<BottomSheetRef>(null);
  const calculatingScoreSheetRef = useRef<BottomSheetRef>(null);
  const { data: leaderboardData } = useFetchFcLeaderboardData({
    select: (data) => ({
      ugcStats: data.data.ugcStats,
      leaderboardLastMonthTop3Fc: data.data.leaderboardLastMonthTop3Fc,
      leaderboardTop10Fc: data.data.leaderboardTop10Fc,
      top3Cards: data.data.top3Cards,
    }),
  });

  const { title, top3Cards, myUserId, finalList } = useMemo(() => {
    const title = leaderboardData?.ugcStats?.currentMonthTitle ?? '';
    const top3Cards = leaderboardData?.top3Cards ?? [];
    const top10Users = leaderboardData?.leaderboardTop10Fc ?? [];
    const myUserId = leaderboardData?.ugcStats?.userId;
    const isUserInTop10 = top10Users.some((user) => user.userId === myUserId);
    const myUserInfo = leaderboardData?.ugcStats;
    const fallbackUserItem = {
      userId: myUserInfo?.userId,
      name: myUserInfo?.name,
      profilePhoto: myUserInfo?.profileImage,
      score: myUserInfo?.score,
      rank: myUserInfo?.rank,
    };
    const finalList = isUserInTop10
      ? top10Users
      : [...top10Users, fallbackUserItem];

    return { title, top3Cards, myUserId, finalList };
  }, [leaderboardData]);

  const navigateToPrevScreen = () => {
    if (navigation.canGoBack()) {
      navigation.goBack();
    }
  };
  const onPressMoreOptions = () => {
    menuSheetRef.current?.present();
  };

  const closeMenuAndShowTopCreators = () => {
    menuSheetRef.current?.dismiss();
    topCreatorsSheetRef.current?.present();
  };

  const openShareRankCard = () => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.FCHomeScreen,
      eventName: 'Share card',
      properties: {
        level: '“First”', //“Second”, “Third”
        type: 'daily', //monthly,
      },
    });
  };

  const onPressOpenTopCreators = () => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.FCHomeScreen,
      eventName: 'Last month button',
    });
    topCreatorsSheetRef.current?.present();
  };

  const closeMenuAndShowCalculatingScore = () => {
    menuSheetRef.current?.dismiss();
    calculatingScoreSheetRef.current?.present();
  };

  const renderItem = useCallback(
    ({ index }) => {
      const userData = finalList[index];
      const topCardData = top3Cards[index];
      const isSelected = userData?.userId === myUserId;
      const isTop3 = index < 3;

      return (
        <View style={[styles.usersInfoWrap, isSelected && styles.myRankTile]}>
          <View style={styles.rankInfoView}>
            <Show
              when={isTop3}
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
            source={{ uri: userData?.profilePhoto ?? '' }}
            style={styles.profilePic}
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
    [finalList, top3Cards, myUserId]
  );

  return (
    <ScreenFrame colors={gradients.arcticBlue}>
      <View style={styles.wrapper}>
        <LinearGradient colors={gradients.extraDarkBlue} style={styles.topBG} />
        <View style={[styles.headerWrapper, wrapperStyles]}>
          <TopNavIconButton
            icon={<BackWithShaftIcon color={colors.common.white} />}
            onPress={navigateToPrevScreen}
          />
          <OutlinedText>Top creators</OutlinedText>
          <Pressable style={styles.menuIcon} onPress={onPressMoreOptions}>
            <MenuHorizontalIcon
              color={colors.common.white}
              size={dimensions[5]}
            />
          </Pressable>
        </View>
        <ScrollView
          bounces={false}
          bouncesZoom={false}
          showsVerticalScrollIndicator={false}
        >
          <View>
            <LinearGradient
              colors={gradients.extraDarkBlue}
              style={styles.leaderboardBgGradient}
            />
            <View style={styles.usersListInsideWrap}>
              <View style={styles.titleView}>
                <LeafIcon color={colors.typography.blueDisabled_2} size={14} />
                <StyledText style={styles.monthTitle} variant="h3">
                  {title}
                </StyledText>
                <View style={{ transform: [{ scaleX: -1 }] }}>
                  <LeafIcon
                    color={colors.typography.blueDisabled_2}
                    size={14}
                  />
                </View>
              </View>
              <FlatList
                contentContainerStyle={styles.listWrapper}
                data={finalList}
                renderItem={renderItem}
                scrollEnabled={false}
                keyExtractor={(item, index) =>
                  item?.userId?.toString() ?? `user-${index}`
                }
              />
            </View>
            <Pressable
              style={styles.lastMonthInfoWrap}
              onPress={onPressOpenTopCreators}
            >
              <StyledText style={styles.lastMonthInfoText}>
                Last month’s top creators
              </StyledText>
              <ForwardIcon color={colors.background.tidalGreen} size={16} />
            </Pressable>
          </View>
          <YourEngagementThisMonthView />
          <View style={styles.topRankInfoWrap}>
            <YoureAtTopView
              forModal={false}
              openShareRankCard={openShareRankCard}
            />
          </View>
          <View style={styles.topRankInfoWrap}>
            <LeaderboardVictoryShareCard />
          </View>
        </ScrollView>
      </View>
      <BottomSheet ref={menuSheetRef}>
        <MoreOptionBottomSheet
          showCalculatingScore={closeMenuAndShowCalculatingScore}
          showTopCreators={closeMenuAndShowTopCreators}
        />
      </BottomSheet>
      <BottomSheet ref={calculatingScoreSheetRef}>
        <CalculatingScoreBottomSheet />
      </BottomSheet>
      <BottomSheet ref={topCreatorsSheetRef}>
        <TopCreatorsBottomSheet />
      </BottomSheet>
    </ScreenFrame>
  );
};

export default UgcUserLeaderboardScreen;
