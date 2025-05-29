import { Pressable, View } from 'react-native';

import AnimatedLottieView from 'lottie-react-native';
import CompatibleCategories from '../CompatibleCategories';
import FastImage from '@d11/react-native-fast-image';
import { Props } from './types';
import { Show } from '@components';
import styles from './styles';

const FirstCard = ({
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
      <FastImage
        source={require('@images/match-recommendation-screen/pov-animation-bg.webp')}
        style={styles.background}
      />
      <CompatibleCategories cardDetails={cardDetails || {}} />
      <Show when={version == 2}>
        <AnimatedLottieView
          autoPlay
          cacheComposition={false}
          source={require('@assets/lottie/match-recommendation/pov-tap.json')}
          style={styles.tapLottie}
        />
      </Show>
    </View>
  );
};

export default FirstCard;
