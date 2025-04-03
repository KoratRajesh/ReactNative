import { Pressable, View } from 'react-native';
import { CrossIcon, HighlightedText } from '@components';
import styles from './styles';
import AnimatedLottieView from 'lottie-react-native';
import { colors, dimensions } from '@foundation';
import { Props } from './types';

const ShowOffHumorSheet = ({ onTapClose }: Props) => {
  const onAnimationFinish = () => {};

  return (
    <View style={styles.bottomSheet}>
      <View style={styles.wrapper}>
        <View style={styles.headerWrapper}>
          <Pressable style={styles.closeButton} onPress={onTapClose}>
            <CrossIcon color={colors.primary.yaleBlue} size={dimensions[6]} />
          </Pressable>
        </View>
        <View style={styles.bottomSheetContent}>
          <View style={styles.lottieWrapper}>
            <AnimatedLottieView
              autoPlay
              cacheComposition={false}
              source={require('@lottie/meme-swipe/show_off_humor.json')}
              style={styles.lottie}
              onAnimationFinish={onAnimationFinish}
            />
          </View>
          <HighlightedText
            color={colors.primary.blueShadesBlue_4}
            colorVariant="b1-m"
            coloredWords={['your profile']}
            normalColor={colors.typography.onyx}
            style={styles.infoWrap}
            text="This meme will appear on your profile, so showcase the one that truly represents your vibe!"
            variant="b1-m"
          />
        </View>
      </View>
    </View>
  );
};

export default ShowOffHumorSheet;
