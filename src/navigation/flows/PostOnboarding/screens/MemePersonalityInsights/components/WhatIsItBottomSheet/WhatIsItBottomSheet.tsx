import { View } from 'react-native';
import { StyledText } from '@components';
import styles from './styles';
import AnimatedLottieView from 'lottie-react-native';

const WhatIsItBottomSheet = () => {
  const onAnimationFinish = () => {};

  return (
    <View style={styles.bottomSheet}>
      <View style={styles.bottomSheetContent}>
        <View style={styles.headerWrap}>
          <StyledText variant="h4">What is personality insights?</StyledText>
          <StyledText style={styles.infoText} variant="b2-m">
            Schmooze uses AI to analyse your meme swipe patterns and derive
            insights from it
          </StyledText>
        </View>
        <View style={styles.headerWrap}>
          <StyledText variant="h4">What is personality insights?</StyledText>
          <StyledText style={styles.infoText} variant="b2-m">
            Schmooze uses AI to analyse your meme swipe patterns and derive
            insights from it
          </StyledText>
        </View>
      </View>
      <AnimatedLottieView
        autoPlay
        cacheComposition={false}
        // loop={false}
        source={require('@lottie/personality-insights/where_to_find_pi.json')}
        style={styles.lottie}
        onAnimationFinish={onAnimationFinish}
      />
    </View>
  );
};

export default WhatIsItBottomSheet;
