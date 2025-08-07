import { StyledText } from '@components';
import FastImage from '@d11/react-native-fast-image';
import AnimatedLottieView from 'lottie-react-native';
import { View } from 'react-native';
import styles from './styles';

const MemeLoadingFallback = () => {
  return (
    <View style={styles.wrapper}>
      <FastImage
        source={require('@images/meme-swipe-screen/pulling-memes-bg.webp')}
        style={styles.bgImage}
      />
      <View style={styles.infoWrapper}>
        <View style={styles.infoInsideWrap}>
          <FastImage
            source={require('@images/meme-swipe-screen/bulb.webp')}
            style={styles.bulbIcon}
          />
          <StyledText>
            <StyledText variant="b2-m">Swipe memes and </StyledText>
            <StyledText style={styles.highlightText} variant="b2-m">
              get profiles
            </StyledText>
            <StyledText variant="b2-m"> that vibe</StyledText>
          </StyledText>
        </View>
      </View>
      <AnimatedLottieView
        autoPlay
        cacheComposition
        hardwareAccelerationAndroid
        loop
        source={require('@lottie/meme-swipe/pulling_memes.json')}
        style={styles.lottie}
      />
    </View>
  );
};

export default MemeLoadingFallback;
