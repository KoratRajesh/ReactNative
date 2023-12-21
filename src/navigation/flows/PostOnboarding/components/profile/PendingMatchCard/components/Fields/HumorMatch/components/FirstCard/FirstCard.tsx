import { Animated, Pressable, View } from 'react-native';
import styles from './styles';
import FastImage from 'react-native-fast-image';
import CompatibleCategories from '../CompatibleCategories';
import { Show } from '@components';
import AnimatedLottieView from 'lottie-react-native';
import { Props } from './types';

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
  version,
}: Props) => {
  return (
    <View style={{ flex: 1 }}>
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
        style={styles.background}
      />
      <CompatibleCategories cardDetails={cardDetails} />
      <Show when={version == 2}>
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
