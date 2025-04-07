import AnimatedLottieView from 'lottie-react-native';
import { StyledText } from '@components';
import { View } from 'react-native';
import styles from './styles';

const WhatIsItBottomSheet = () => {
  const onAnimationFinish = () => {};
  return (
    <View style={styles.bottomSheet}>
      <View style={styles.bottomSheetContent}>
        <View style={styles.headerWrap}>
          <StyledText variant="h4">What is schmooze insights?</StyledText>
          <StyledText style={styles.infoText} variant="b2-m">
            Schmooze uses AI to analyse your meme swipe patterns and derive
            insights from it
          </StyledText>
        </View>
        <View style={styles.headerWrap}>
          <StyledText variant="h4">Where can I find this?</StyledText>
          <StyledText style={styles.infoText} variant="b2-m">
            You can find your schmooze insights on the profile page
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
