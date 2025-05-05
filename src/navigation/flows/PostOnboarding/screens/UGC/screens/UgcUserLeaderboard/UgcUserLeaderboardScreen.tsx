import {
  BackWithShaftIcon,
  BottomSheet,
  BottomSheetRef,
  ForwardIcon,
  LeafIcon,
  LockIcon,
  MenuHorizontalIcon,
  OutlinedText,
  ScreenFrame,
  Show,
  StyledText,
} from '@components';
import { Modal, Platform, Pressable, ScrollView, View } from 'react-native';
import styles from './styles';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors, dimensions, gradients } from '@foundation';
import { useRef, useState } from 'react';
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
import ViewShot, { captureRef } from 'react-native-view-shot';
import LottieView from 'lottie-react-native';
import { LoaderModal } from '../../../Home/components';
import FcVictoryShareSheet from '../../components/FcVictoryShareSheet';
import FastImage from 'react-native-fast-image';

const delay = Platform.OS === 'ios' ? 700 : 500;
const MIN_DAY = 7;
const today = new Date();

const UgcUserLeaderboardScreen = ({ navigation }: Props) => {
  const { top } = useSafeAreaInsets();
  const wrapperStyles = { paddingTop: Math.max(top, dimensions[12]) };
  const menuSheetRef = useRef<BottomSheetRef>(null);
  const topCreatorsSheetRef = useRef<BottomSheetRef>(null);
  const calculatingScoreSheetRef = useRef<BottomSheetRef>(null);

  const loaderRef = useRef<LottieView>(null);
  const shareVictoryRef = useRef<ViewShot>(null);
  const timestamp = new Date().toISOString().replace(/[:.-]/g, '');
  const newFileName = `Schmooze_${timestamp}.png`;
  const [loading, setLoading] = useState(false);
  const [shareImageUrl, setShareImageUrl] = useState('');
  const shareBottomSheetRef = useRef<BottomSheetRef>(null);

  const { data: leaderboardData } = useFetchFcLeaderboardData({
    select: (data) => ({
      ugcStats: data.data.ugcStats,
      leaderboardLastMonthTop3Fc: data.data.leaderboardLastMonthTop3Fc,
      leaderboardTop10Fc: data.data.leaderboardTop10Fc,
      top3Cards: data.data.top3Cards,
    }),
  });
  const myUserId = leaderboardData?.ugcStats.userId;
  const isUserInLastMonthTop3 =
    leaderboardData?.leaderboardLastMonthTop3Fc?.some(
      (entry) => entry.userId === myUserId
    ) ?? false;
  const isUserTodayInTop3 =
    leaderboardData?.leaderboardTop10Fc
      .slice(0, 3)
      .some((entry) => entry.userId === myUserId) ?? false;
  const imTopInLastMonth = today.getDate() <= MIN_DAY && isUserInLastMonthTop3;

  const userTop3Index =
    leaderboardData?.leaderboardLastMonthTop3Fc?.findIndex(
      (entry) => entry.userId === myUserId
    ) ?? -1;
  const rank = leaderboardData?.ugcStats.rank ?? -1;

  const validTop3 =
    userTop3Index >= 0 &&
    userTop3Index < (leaderboardData?.leaderboardLastMonthTop3Fc?.length ?? 0);
  const validTop10 =
    rank - 1 >= 0 &&
    rank - 1 < (leaderboardData?.leaderboardTop10Fc?.length ?? 0);
  const leaderboardId = validTop3
    ? leaderboardData?.leaderboardLastMonthTop3Fc?.[userTop3Index]
        ?.leaderboardId ?? 0
    : validTop10
    ? leaderboardData?.leaderboardTop10Fc?.[rank - 1]?.leaderboardId ?? 0
    : 0;
  const totalMyMemes = leaderboardData?.ugcStats.totalUploads ?? 0;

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

  const openShareRankCard = async () => {
    // if (selectedInsight?.shareUrl) {
    //   setShareImageUrl(selectedInsight.shareUrl);
    //   shareBottomSheetRef.current?.present();
    //   return;
    // }
    setLoading(true);
    loaderRef.current?.play();
    await new Promise((resolve) => setTimeout(resolve, 2000));
    captureRef(shareVictoryRef, {
      format: 'png',
      quality: 1,
      result: 'base64',
    }).then(
      async (uri) => {
        // console.log('Image saved to:', uri);
        // const formattedUri = `file://${uri}`;
        setShareImageUrl(uri);
        // const response = await uploadImageToS3({
        //   filePath: uri,
        //   type: 'SCHMOOZE_INSIGHTS',
        //   // mime: 'png',
        // });
        // shareUrlMutate({
        //   insightId: insightDataRef.current?.id,
        //   shareUrl: response?.url ?? '',
        // });
        // console.log(response);
        // setShareImageUrl(response?.url ?? '');
        // if (insightDataRef.current)
        //   insightDataRef.current = {
        //     ...insightDataRef.current,
        //     shareUrl: response?.url ?? '',
        //   };
        // setSelectedInsight((prev) => {
        //   if (!prev) return prev;
        //   return {
        //     ...prev,
        //     shareUrl: response?.url ?? '',
        //   };
        // });
        setLoading(false);
        shareBottomSheetRef.current?.present();
      },
      (error) => {
        console.error('Snapshot failed:', error);
      }
    );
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
            <Show
              when={totalMyMemes > 0}
              fallback={
                <View style={styles.blurListWrap}>
                  <FastImage
                    resizeMode="contain"
                    source={require('@images/UGCFlow/blur-leaderboard.webp')}
                    style={styles.blurList}
                  />
                  <View style={styles.lockInfo}>
                    <View style={styles.lockIcon}>
                      <LockIcon
                        color={colors.primary.blueShadesBlue_1}
                        size={16}
                      />
                    </View>
                    <StyledText style={styles.uploadAMemeText}>
                      Upload a meme to unlock the leaderboard.
                    </StyledText>
                  </View>
                </View>
              }
            >
              <View style={styles.usersListInsideWrap}>
                <View style={styles.titleView}>
                  <LeafIcon
                    color={colors.typography.blueDisabled_2}
                    size={14}
                  />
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
            </Show>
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
            <>
              <ViewShot
                ref={shareVictoryRef}
                options={{ format: 'png', quality: 1, fileName: newFileName }}
                style={styles.shareCardWrapper}
              >
                <LeaderboardVictoryShareCard />
              </ViewShot>
              <View style={styles.topRankInfoWrap}>
                <YoureAtTopView
                  forModal={false}
                  openShareRankCard={openShareRankCard}
                />
              </View>
            </>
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
      <FcVictoryShareSheet
        ref={shareBottomSheetRef}
        data={{
          leaderboardId: leaderboardId,
          shareImageBase64: shareImageUrl,
        }}
        onSubmit={() => {}}
        onDismiss={() => {
          shareBottomSheetRef.current?.dismiss();
        }}
      />
      <Modal transparent visible={loading}>
        <LoaderModal ref={loaderRef} />
      </Modal>
    </ScreenFrame>
  );
};

export default UgcUserLeaderboardScreen;
