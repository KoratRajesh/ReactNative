import { Dimensions, View } from 'react-native';

import { BaseButton, ScreenFrame } from '@components';

import { colors, dimensions } from '@foundation';
import styles from './styles';
import Carousel from 'react-native-reanimated-carousel';
import PricingItem from './components/PricingItem';
import type { Props } from './types';
import { Header } from './components';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const PricingScreen = ({ navigation }: Props) => {
  const navigateToPrevScreen = () => {
    if (navigation.canGoBack()) {
      navigation.goBack();
    }
  };
  const { top } = useSafeAreaInsets();
  const wrapperStyles = {
    paddingTop: Math.max(top, dimensions[12]),
  };
  return (
    <ScreenFrame colors={[colors.white, colors.white]}>
      <View style={styles.wrapper}>
        <Carousel
          pagingEnabled
          data={[1, 2, 3, 4]}
          renderItem={() => <PricingItem />}
          vertical={false}
          width={Dimensions.get('screen').width}
        />
      </View>
      <View style={[styles.header, wrapperStyles]}>
        <Header navigateToPrevScreen={navigateToPrevScreen} />
      </View>
      <View style={styles.buttonWrapper}>
        <BaseButton label="Get 1 Month Subscription for ₹299" />
      </View>
    </ScreenFrame>
  );
};

export default PricingScreen;
