import { View } from 'react-native';
import AnimatedLottieView from 'lottie-react-native';
import { StyledText } from '@components';
import { ReactNode, forwardRef } from 'react';
import styles from './styles';
import { Props } from './types';
import { colors } from '@foundation';

const FueItem = forwardRef<AnimatedLottieView, Props>(
  ({ lottie, metaText, step }, lottieRef) => {
    let title: ReactNode = null;
    switch (step) {
      case 1:
        title = (
          <StyledText style={styles.text} variant="h3">
            Swipe memes to see profiles
          </StyledText>
        );
        break;
      case 2:
        title = (
          <StyledText style={styles.text} variant="h3">
            Swipe
            <StyledText style={{ color: colors.emeraldGreen }} variant="h3">
              {` right `}
            </StyledText>
            on the meme if you like it, and
            <StyledText style={{ color: colors.cinnabarRed }} variant="h3">
              {` left `}
            </StyledText>
            if you don’t
          </StyledText>
        );
        break;
      case 3:
        title = (
          <StyledText style={styles.text} variant="h3">
            Swipe up on the meme if you
            <StyledText style={{ color: colors.trexPurple }} variant="h3">
              {` left `}
            </StyledText>
            to it
          </StyledText>
        );
        break;
      default:
        break;
    }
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
