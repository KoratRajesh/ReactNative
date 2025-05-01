import { Modal, Pressable, View } from 'react-native';
import styles from './styles';
import AnimatedLottieView from 'lottie-react-native';
import { useRef, useState } from 'react';
import YoureAtTopView from '../YoureAtTopView';
import { Show } from '@components';
import { Props } from './types';

const UgcLeaderboardTopRankView = ({
  openLeaderboard,
  openShareRankCard,
}: Props) => {
  const lottieRef = useRef<AnimatedLottieView>(null);
  const [showConfetti, setShowConfetti] = useState(true);
  const [topRankUgcLeaderboardModal, setTopRankUgcLeaderboardModal] =
    useState(true);

  // const queryClient = useQueryClient();
  // const routeAndHideModal = () => {
  //   queryClient.setQueryData(QueryKeyGenerator.UgcLeaderboardTopRank(), () => {
  //     return {
  //       showModal: false,
  //     };
  //   });
  //   if (openLeaderboard) openLeaderboard();
  // };

  // Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
  // navigation.navigate('MemePersonalityInsights', {
  //   screen: 'PersonalityInsightsHome',
  //   params: {},
  // });

  const onAnimationFinish = () => {
    setShowConfetti(false);
  };

  const onClose = () => {
    console.log('====>');
    setTopRankUgcLeaderboardModal(false);
  };

  return (
    <Modal transparent visible={topRankUgcLeaderboardModal}>
      <View style={styles.wrapper}>
        <Pressable style={styles.backgroundWrapper} onPress={onClose} />
        <YoureAtTopView
          forModal
          openLeaderboard={openLeaderboard}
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
  );
};

export default UgcLeaderboardTopRankView;
