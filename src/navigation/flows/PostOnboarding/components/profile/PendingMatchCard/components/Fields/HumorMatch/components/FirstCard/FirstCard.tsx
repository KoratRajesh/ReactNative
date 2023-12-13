import { Animated, Pressable, View, ViewStyle } from 'react-native';
import styles from './styles';
import FastImage from 'react-native-fast-image';
import CompatibleCategories from '../CompatibleCategories';
import { Show } from '@components';
import AnimatedLottieView from 'lottie-react-native';
import { Props } from './types';

const topBorderStyles = (value = 12) => {
  return { borderTopLeftRadius: value, borderTopRightRadius: value };
};
const extraBorderStyles: ViewStyle = {
  borderBottomLeftRadius: 12,
  borderBottomRightRadius: 12,
};
const AnimatedView = Animated.createAnimatedComponent(View);

const FirstCard = ({
  variant,
  showContent,
  opacityValue,
  showVideo,
  showRive,
  onPressNext,
  onPressPrev,
  cardDetails,
  newFlow,
}: Props) => {
  return (
    <View
      style={[
        { flex: 1 },
        topBorderStyles(12),
        variant == 'blue' ? extraBorderStyles : null,
      ]}
    >
      <Pressable
        style={[styles.actionButtons, styles.previousButton]}
        onPress={onPressPrev}
      />
      <Pressable
        style={[styles.actionButtons, styles.nextButton]}
        onPress={onPressNext}
      />
      {!showContent ? (
        <AnimatedView
          style={[
            styles.backgroundView,
            {
              opacity: opacityValue,
            },
          ]}
        />
      ) : null}
      <FastImage
        source={require('@images/match-recommendation-screen/pov-animation-bg.webp')}
        style={[styles.background, topBorderStyles(12)]}
      />
      <CompatibleCategories cardDetails={cardDetails} />
      <Show when={newFlow}>
        <AnimatedLottieView
          autoPlay
          source={require('@assets/lottie/match-recommendation/pov-tap.json')}
          style={styles.tapLottie}
        />
      </Show>

      <Show fallback={<View />} when={showVideo}>
        <View
          style={[
            styles.background,
            {
              borderRadius: 12,
              overflow: 'hidden',
            },
          ]}
        >
          <AnimatedLottieView
            autoPlay={showRive}
            loop={false}
            style={[styles.background, { borderRadius: 12 }]}
            source={
              variant === 'blue'
                ? require('@lottie/match-recommendation/pov-intro-blue.json')
                : require('@lottie/match-recommendation/pov-intro.json')
            }
          />
        </View>
      </Show>
    </View>
  );
};

export default FirstCard;
