import { BottomSheetRef } from '@components';
import ModalWrapper from '@components/oasis/ModalWrapper';
import {
  useFetchFcLeaderboardData,
  useFetchUgcProfile,
  useShareVictoryMutation,
} from '@hooks';
import { AnalyticsManager, EventEnum } from '@managers';
import {} from '@utils';
import {
  hasSeenModalToday,
  markModalAsShownToday,
  shouldShowCelebrationModal,
} from '@utils/ugc/helper';
import AnimatedLottieView from 'lottie-react-native';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Pressable, View } from 'react-native';
import { addScreenshotListener } from 'react-native-detector';
import ViewShot, { captureRef } from 'react-native-view-shot';
import FcVictoryShareSheet from '../../../../components/FcVictoryShareSheet';
import LeaderboardVictoryShareCard from '../LeaderboardVictoryShareCard';
import YoureAtTopView from '../YoureAtTopView';
import styles from './styles';
import { Props } from './types';

const isFirstDayOfMonth = new Date().getDate() === 1;

const UgcLeaderboardTopRankView = ({ openLeaderboard }: Props) => {
  const { data: ugcProfile } = useFetchUgcProfile({
    select: (data) => data.ugcUser,
  });
  const { mutate } = useShareVictoryMutation();
  const isFeaturedCreator = ugcProfile?.type === 'UGC_FEATURED_CREATOR';

  const { data: leaderboardData } = useFetchFcLeaderboardData({
    select: (data) => ({
      ugcStats: data.data.ugcStats,
      leaderboardLastMonthTop3Fc: data.data.leaderboardLastMonthTop3Fc,
      leaderboardTop10Fc: data.data.leaderboardTop10Fc,
      top3Cards: data.data.top3Cards,
    }),
  });

  const [topRankUgcLeaderboardModal, setTopRankUgcLeaderboardModal] =
    useState(false);
  const shareVictoryRef = useRef<ViewShot>(null);
  const timestamp = new Date().toISOString().replace(/[:.-]/g, '');
  const newFileName = `Schmooze_${timestamp}.png`;
  const [loading, setLoading] = useState(false);
  const shareBottomSheetRef = useRef<BottomSheetRef>(null);
  const [shareImageUrl, setShareImageUrl] = useState('');

  const myUserId = leaderboardData?.ugcStats.userId;
  const isUserInLastMonthTop3 =
    leaderboardData?.leaderboardLastMonthTop3Fc?.some(
      (entry) => entry.userId === myUserId
    ) ?? false;
  const isUserTodayInTop3 =
    leaderboardData?.leaderboardTop10Fc
      .slice(0, 3)
      .some((entry) => entry.userId === myUserId) ?? false;

  const showMonthBadge = isUserInLastMonthTop3 && isFirstDayOfMonth;
  const userTop3Index =
    leaderboardData?.leaderboardLastMonthTop3Fc?.findIndex(
      (entry) => entry.userId === myUserId
    ) ?? -1;
  const rank = leaderboardData?.ugcStats.rank ?? -1;
  const myRank = showMonthBadge ? userTop3Index + 1 : rank;
  const rankPosition =
    myRank === 1
      ? 'First'
      : myRank === 2
      ? 'Second'
      : myRank === 3
      ? 'Third'
      : '';
  const validTop3 =
    userTop3Index >= 0 &&
    userTop3Index < (leaderboardData?.leaderboardLastMonthTop3Fc?.length ?? 0);
  const validTop10 =
    rank - 1 >= 0 &&
    rank - 1 < (leaderboardData?.leaderboardTop10Fc?.length ?? 0);
  const leaderboardId =
    showMonthBadge && validTop3
      ? leaderboardData?.leaderboardLastMonthTop3Fc?.[userTop3Index]
          ?.leaderboardId ?? 0
      : validTop10
      ? leaderboardData?.leaderboardTop10Fc?.[rank - 1]?.leaderboardId ?? 0
      : 0;

  useEffect(() => {
    if (!hasSeenModalToday()) {
      if (isUserInLastMonthTop3) {
        setTopRankUgcLeaderboardModal(true);
        markModalAsShownToday();
      } else if (isUserTodayInTop3) {
        const show = shouldShowCelebrationModal(leaderboardData?.ugcStats.rank);
        if (show) {
          setTopRankUgcLeaderboardModal(true);
          markModalAsShownToday();
        }
      }
    }
  }, [
    isUserInLastMonthTop3,
    isUserTodayInTop3,
    leaderboardData?.ugcStats.rank,
  ]);

  const onClose = () => {
    setTopRankUgcLeaderboardModal(false);
  };

  const onPressOpenLeaderboard = () => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.FCPopUp,
      eventName: 'Check leaderboard button',
      properties: {
        from: rankPosition,
        type: showMonthBadge ? 'monthly' : 'daily',
      },
    });
    setTopRankUgcLeaderboardModal(false);
    if (openLeaderboard) openLeaderboard();
  };

  const openShareRankCard = async () => {
    setLoading(true);
    await new Promise((resolve) => setTimeout(resolve, 2000));
    captureRef(shareVictoryRef, {
      format: 'png',
      quality: 1,
    }).then(
      async (uri) => {
        console.log('Image saved to:', uri);
        setShareImageUrl(uri);
        setLoading(false);
        setTopRankUgcLeaderboardModal(false);
        shareBottomSheetRef.current?.present();
      },
      (error) => {
        setLoading(false);
        console.error('Snapshot failed:', error);
      }
    );
  };
  const sendEvent = useCallback(() => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.FCPopUp,
      eventName: 'Screenshot',
      properties: {
        from: rankPosition,
        type: showMonthBadge ? 'monthly' : 'daily',
      },
    });
  }, [rankPosition, showMonthBadge]);

  useEffect(() => {
    if (topRankUgcLeaderboardModal) {
      const userDidScreenshot = () => {
        sendEvent();
        mutate({
          shareUrl: '',
          leaderboardId: leaderboardId,
          type: 'screenshot',
        });
      };
      const unsubscribe = addScreenshotListener(userDidScreenshot);
      return () => {
        unsubscribe();
      };
    }
  }, [leaderboardId, mutate, sendEvent, topRankUgcLeaderboardModal]);

  if (!isFeaturedCreator) return null;
  return (
    <>
      <ModalWrapper
        statusBarTranslucent
        transparent
        visible={topRankUgcLeaderboardModal}
      >
        <View style={styles.wrapper}>
          <ViewShot
            ref={shareVictoryRef}
            options={{ format: 'png', quality: 1, fileName: newFileName }}
            style={styles.shareCardWrapper}
          >
            <LeaderboardVictoryShareCard forOneDay />
          </ViewShot>
          <Pressable style={styles.backgroundWrapper} onPress={onClose} />
          <YoureAtTopView
            forModal
            openLeaderboard={onPressOpenLeaderboard}
            openShareRankCard={openShareRankCard}
          />
        </View>
      </ModalWrapper>
      <FcVictoryShareSheet
        ref={shareBottomSheetRef}
        data={{
          leaderboardId: leaderboardId,
          shareImage: shareImageUrl,
        }}
        onSubmit={() => {}}
        onDismiss={() => {
          shareBottomSheetRef.current?.dismiss();
        }}
      />
      <ModalWrapper transparent visible={loading}>
        <View style={styles.loderWrap}>
          <View style={styles.backgroundWrapper} />
          <AnimatedLottieView
            autoPlay
            cacheComposition
            loop
            source={require('@lottie/common/loader.json')}
            style={styles.lottie}
          />
        </View>
      </ModalWrapper>
    </>
  );
};

export default UgcLeaderboardTopRankView;
