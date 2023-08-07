import { Dimensions, Platform, View } from 'react-native';

import { BaseButton, ScreenFrame } from '@components';

import { colors, dimensions } from '@foundation';
import styles from './styles';
import Carousel, { ICarouselInstance } from 'react-native-reanimated-carousel';
import PricingItem from './components/PricingItem';
import type { Props } from './types';
import { Header } from './components';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useFetchProducts } from '@hooks';
import { useRef, useState } from 'react';
const titleMap = ['Schmooze Premium', 'Superlikes', 'Compliments', '2x memes'];
// const order = ['subscriptions', 'superlikes', 'compliments', '2xMemes'];

const PricingScreen = ({ navigation }: Props) => {
  const { data } = useFetchProducts();
  const { top } = useSafeAreaInsets();
  const [currentIndex, setCurrentIndex] = useState(0);
  const carouselRef = useRef<ICarouselInstance>(null);
  const navigateToPrevScreen = () => {
    if (navigation.canGoBack()) {
      navigation.goBack();
    }
  };
  const wrapperStyles = {
    paddingTop: Math.max(top, dimensions[12]),
  };

  if (!data) {
    return null;
  }

  const productsData =
    Platform.OS === 'ios' ? data.appleAppstore : data.googlePlaystore;
  console.log(productsData);

  return (
    <ScreenFrame colors={[colors.white, colors.white]}>
      <View style={styles.wrapper}>
        <Carousel
          ref={carouselRef}
          pagingEnabled
          data={[1, 2]}
          loop={false}
          renderItem={({ item }) => <PricingItem sku={item} />}
          vertical={false}
          width={Dimensions.get('screen').width}
          onSnapToItem={(index) => setCurrentIndex(index)}
        />
      </View>
      <View style={[styles.header, wrapperStyles]}>
        <Header
          navigateToPrevScreen={navigateToPrevScreen}
          title={titleMap[currentIndex]}
        />
      </View>
      <View style={styles.buttonWrapper}>
        <BaseButton label="Get 1 Month Subscription for ₹299" />
      </View>
    </ScreenFrame>
  );
};

export default PricingScreen;
