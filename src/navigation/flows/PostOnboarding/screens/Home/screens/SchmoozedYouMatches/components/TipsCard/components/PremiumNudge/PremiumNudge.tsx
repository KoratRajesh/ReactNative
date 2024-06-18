import { View } from 'react-native';
import AnimatedLottieView from 'lottie-react-native';

import { StyledText } from '@components';

import styles from './styles';
import { useAppAssets } from '@hooks';
const PremiumNudge = () => {
  const { data: lottie } = useAppAssets({
    select: (data) => data.lotties['premium'],
  });
  return (
    <View style={styles.wrapper}>
      <AnimatedLottieView
        autoPlay
        loop
        cacheComposition={false}
        source={{ uri: lottie ?? '' }}
        style={styles.memesImage}
      />
      <StyledText style={styles.cardDescription} variant="b2-m">
        Get Premium and increase your chances of getting a match by up to 10x!
      </StyledText>
    </View>
  );
};

export default PremiumNudge;
