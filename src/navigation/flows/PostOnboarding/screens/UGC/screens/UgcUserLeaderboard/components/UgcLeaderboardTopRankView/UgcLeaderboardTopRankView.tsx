import { Modal, Pressable, View } from 'react-native';
import styles from './styles';
import AnimatedLottieView from 'lottie-react-native';
import { useEffect, useRef, useState } from 'react';
import YoureAtTopView from '../YoureAtTopView';
import { BottomSheetRef, Show } from '@components';
import { Props } from './types';
import ViewShot, { captureRef } from 'react-native-view-shot';
import LeaderboardVictoryShareCard from '../LeaderboardVictoryShareCard';
import { LoaderModal } from '@navigation/flows/PostOnboarding/screens/Home/components';
import LottieView from 'lottie-react-native';
import { AnalyticsManager, EventEnum } from '@managers';
import FcVictoryShareSheet from '../../../../components/FcVictoryShareSheet';
import {} from '@utils';
import { useFetchFcLeaderboardData, useFetchUgcProfile } from '@hooks';
import {
  hasSeenModalToday,
  markModalAsShownToday,
  shouldShowCelebrationModal,
} from '@utils/ugc/helper';

const isFirstDayOfMonth = new Date().getDate() === 1;

const UgcLeaderboardTopRankView = ({ openLeaderboard }: Props) => {
  const { data: ugcProfile } = useFetchUgcProfile({
    select: (data) => data.ugcUser,
  });
  const isFeaturedCreator = ugcProfile?.type === 'UGC_FEATURED_CREATOR';

  const lottieRef = useRef<AnimatedLottieView>(null);
  const [showConfetti, setShowConfetti] = useState(true);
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
  const loaderRef = useRef<LottieView>(null);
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
  const onAnimationFinish = () => {
    setShowConfetti(false);
  };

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
        type: isUserInLastMonthTop3 ? 'monthly' : 'daily',
      },
    });
    setTopRankUgcLeaderboardModal(false);
    if (openLeaderboard) openLeaderboard();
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
        console.log('Image saved to:', uri);
        const formattedUri = `file://${uri}`;
        setShareImageUrl(formattedUri);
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
        setTopRankUgcLeaderboardModal(false);
        shareBottomSheetRef.current?.present();
      },
      (error) => {
        console.error('Snapshot failed:', error);
      }
    );
  };

  if (!isFeaturedCreator) return null;
  return (
    <>
      <Modal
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
            <LeaderboardVictoryShareCard />
          </ViewShot>
          <Pressable style={styles.backgroundWrapper} onPress={onClose} />
          <YoureAtTopView
            forModal
            openLeaderboard={onPressOpenLeaderboard}
            openShareRankCard={openShareRankCard}
          />
          <Show when={showConfetti}>
            <AnimatedLottieView
              ref={lottieRef}
              autoPlay
              cacheComposition={false}
              loop={false}
              source={require('@lottie/common/confetti-sw.json')}
              style={styles.confetti}
              onAnimationFinish={onAnimationFinish}
            />
          </Show>
        </View>
      </Modal>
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
    </>
  );
};

export default UgcLeaderboardTopRankView;
