import { Pressable, View } from 'react-native';
import styles from './styles';
import { Props } from './types';
import { GradientBorderView, StyledText } from '@components';
import FastImage from 'react-native-fast-image';
import AnimatedLottieView from 'lottie-react-native';
import { useRef } from 'react';

const YourThoughtsMatterView = ({ onTapShareFeedback }: Props) => {
  const lottieRef = useRef<AnimatedLottieView>(null);

  return (
    <Pressable style={styles.wrapper} onPress={onTapShareFeedback}>
      <GradientBorderView>
        <StyledText>Auto-sized Box</StyledText>
      </GradientBorderView>

      <View style={styles.emptyDataWrapper}>
        <FastImage
          resizeMode="contain"
          source={require('@images/meme-personality-insights/pi_title.webp')}
          style={styles.titleImage}
        />
        <View style={styles.piLottieWrap}>
          <AnimatedLottieView
            ref={lottieRef}
            autoPlay
            loop
            cacheComposition={false}
            source={require('@assets/lottie/personality-insights/pi_with_bg.json')}
            speed={1.5}
            style={styles.piLottie}
          />
        </View>
        <StyledText style={styles.title} variant="b1">
          To get better personality insights, swipe memes consciously
        </StyledText>
      </View>

      {/* <View style={styles.insideWrap}>
        <StyledText style={styles.suggestionTextWrap}>
          <StyledText style={styles.bullet} variant="c1">
            ✦
          </StyledText>{' '}
          <StyledText style={styles.suggestionText} variant="b2-i">
            Created by Schmooze, designed for you!
          </StyledText>
        </StyledText>
      </View> */}
    </Pressable>
  );
};

export default YourThoughtsMatterView;
