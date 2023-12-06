import { View } from 'react-native';
import AnimatedLottieView from 'lottie-react-native';
import { StyledText } from '@components';
import { forwardRef } from 'react';
import styles from './styles';
import { Props } from './types';

const FueItem = forwardRef<AnimatedLottieView, Props>(
  ({ lottie, metaText, title }, lottieRef) => {
    return (
      <>
        <View style={styles.lottieWrapper}>
          <AnimatedLottieView
            ref={lottieRef}
            autoPlay
            loop
            source={lottie}
            style={{ flex: 1 }}
          />
        </View>
        <View style={styles.metaTextWrapper}>
          {title}
          <StyledText style={styles.text}>{metaText}</StyledText>
        </View>
      </>
    );
  }
);

export default FueItem;
