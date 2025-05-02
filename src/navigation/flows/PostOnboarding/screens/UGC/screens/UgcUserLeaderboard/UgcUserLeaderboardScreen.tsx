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
} from '@components';
import { Platform, Pressable, ScrollView, View } from 'react-native';
import styles from './styles';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors, dimensions, gradients } from '@foundation';
import { useRef } from 'react';
import { LinearGradient } from 'expo-linear-gradient';
import { Props } from './types';
import {
  CalculatingScoreBottomSheet,
  LeaderboardUsersList,
  LeaderboardVictoryShareCard,
  MoreOptionBottomSheet,
  TopCreatorsBottomSheet,
  YoureAtTopView,
  YourEngagementThisMonthView,
} from './components';
import { useFetchFcLeaderboardData } from '@hooks';
import { AnalyticsManager, EventEnum } from '@managers';

const delay = Platform.OS === 'ios' ? 700 : 500;
const MIN_DAY = 7;
const today = new Date();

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

  const isUserInLastMonthTop3 =
    leaderboardData?.leaderboardLastMonthTop3Fc?.some(
      (entry) => entry.userId === leaderboardData?.ugcStats.userId
    ) ?? false;
  const isUserTodayInTop3 =
    leaderboardData?.leaderboardTop10Fc
      .slice(0, 3)
      .some((entry) => entry.userId === leaderboardData?.ugcStats.userId) ??
    false;
  const imTopInLastMonth = today.getDate() <= MIN_DAY && isUserInLastMonthTop3;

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
    setTimeout(() => {
      topCreatorsSheetRef.current?.present();
    }, delay);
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
    setTimeout(() => {
      calculatingScoreSheetRef.current?.present();
    }, delay);
  };

  return (
    <ScreenFrame colors={gradients.arcticBlue}>
      <View style={styles.wrapper}>
        {/* <LinearGradient colors={gradients.extraDarkBlue} style={styles.topBG} /> */}
        <View style={[styles.headerWrapper, wrapperStyles]}>
          <Pressable style={styles.backButton} onPress={navigateToPrevScreen}>
            <BackWithShaftIcon
              color={colors.background.white}
              size={dimensions[4]}
            />
          </Pressable>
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
                  {leaderboardData?.ugcStats?.currentMonthTitle ?? ''}
                </StyledText>
                <View style={{ transform: [{ scaleX: -1 }] }}>
                  <LeafIcon
                    color={colors.typography.blueDisabled_2}
                    size={14}
                  />
                </View>
              </View>
              <LeaderboardUsersList />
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
          <Show when={imTopInLastMonth || isUserTodayInTop3}>
            <View style={styles.topRankInfoWrap}>
              <YoureAtTopView
                forModal={false}
                openShareRankCard={openShareRankCard}
              />
            </View>
          </Show>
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
      <BottomSheet ref={topCreatorsSheetRef} disableBottomPadding>
        <TopCreatorsBottomSheet />
      </BottomSheet>
    </ScreenFrame>
  );
};

export default UgcUserLeaderboardScreen;
