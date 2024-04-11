import { View } from 'react-native';
import AnimatedLottieView from 'lottie-react-native';

import { StyledText } from '@components';

import styles from './styles';
const PremiumNudge = () => {
  return (
    <View style={{ gap: 12, paddingHorizontal: 4 }}>
      <AnimatedLottieView
        autoPlay
        loop
        style={styles.memesImage}
        source={{
          uri: 'https://vormir.schmooze.tech/app-assets/lotties/premium.json',
        }}
      />
      <StyledText style={styles.cardDescription} variant="b2-m">
        Get Premium and increase your chances of getting a match by up to 10x!
      </StyledText>
    </View>
  );
};

export default PremiumNudge;
