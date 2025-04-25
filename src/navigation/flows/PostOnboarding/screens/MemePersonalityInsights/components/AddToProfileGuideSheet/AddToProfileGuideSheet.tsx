import { Pressable, View } from 'react-native';
import { CrossIcon, HighlightedText } from '@components';
import styles from './styles';
import AnimatedLottieView from 'lottie-react-native';
import { colors, dimensions } from '@foundation';
import { Props } from './types';

const AddToProfileGuideSheet = ({ onTapClose }: Props) => {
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
              source={require('@lottie/personality-insights/pi_in_profile_rec.json')}
              style={styles.lottie}
              onAnimationFinish={onAnimationFinish}
            />
          </View>
          <HighlightedText
            color={colors.primary.blueShadesBlue_4}
            colorVariant="b1-m"
            coloredWords={['‘my profile’']}
            normalColor={colors.typography.onyx}
            style={styles.infoWrap}
            text="These personality cards uploaded in ‘my profile’ are visible to your matches"
            variant="b1-m"
          />
        </View>
      </View>
    </View>
  );
};

export default AddToProfileGuideSheet;
