import { View } from 'react-native';
import AnimatedLottieView from 'lottie-react-native';
import { StyledText } from '@components';
import { forwardRef } from 'react';
import styles from './styles';
import { Props } from './types';
const assetMapping = {
  1: {
    metaText:
      'After every few swipes, you’ll see a profile compatible with your humor',
    lottie: require('@lottie/match-fue/match-fue-one.json'),
    title: 'Swipe memes to see profile',
  },
  2: {
    metaText: '',
    lottie: require('@lottie/match-fue/match-fue-two.json'),
    title: 'Swipe right on the meme if you like it, and left if you don’t',
  },
  3: {
    metaText: '',
    lottie: require('@lottie/match-fue/match-fue-three.json'),
    title: 'Swipe up on the meme if you relate to it',
  },
};
const FueItem = forwardRef<AnimatedLottieView, Props>(({ step }, lottieRef) => {
  return (
    <>
      <View style={styles.lottieWrapper}>
        <AnimatedLottieView
          ref={lottieRef}
          autoPlay
          loop
          source={assetMapping[step].lottie}
          style={{ flex: 1 }}
        />
      </View>
      <View style={styles.metaTextWrapper}>
        <StyledText style={styles.text} variant="h3">
          {assetMapping[step].title}
        </StyledText>
        <StyledText style={styles.text}>
          {assetMapping[step].metaText}
        </StyledText>
      </View>
    </>
  );
});

export default FueItem;
