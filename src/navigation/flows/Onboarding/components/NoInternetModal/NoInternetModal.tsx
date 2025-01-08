import { View } from 'react-native';
import styles from './styles';
import { BaseButton, RefreshIcon, StyledText } from '@components';
import { Props } from './types';
import AnimatedLottieView from 'lottie-react-native';
import { useRef } from 'react';

const NoInternetModal = ({ onRetry }: Props) => {
  const lottieRef = useRef<AnimatedLottieView>(null);

  return (
    <View style={styles.wrapper}>
      <AnimatedLottieView
        ref={lottieRef}
        autoPlay
        loop
        cacheComposition={false}
        source={require('@lottie/common/no-internet.json')}
        style={styles.lottie}
      />
      <View style={styles.bottomWrapper}>
        <StyledText style={styles.title} variant="b1-m">
          Please check your internet connection and try again
        </StyledText>
        <BaseButton
          icon={<RefreshIcon />}
          label={'Retry'}
          size="sm"
          onPress={onRetry}
        />
      </View>
    </View>
  );
};

export default NoInternetModal;
