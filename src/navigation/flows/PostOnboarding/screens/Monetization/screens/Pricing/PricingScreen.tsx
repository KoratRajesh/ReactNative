import { useRef, useState } from 'react';
import { Dimensions, View } from 'react-native';
import Carousel, { ICarouselInstance } from 'react-native-reanimated-carousel';
import { useSharedValue } from 'react-native-reanimated';

import { BaseButton, ScreenFrame } from '@components';

import { colors, dimensions } from '@foundation';
import styles from './styles';
import PricingItem from './components/PricingItem';
import type { Props } from './types';
import { Header } from './components';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useFetchProducts } from '@hooks';
import Bullets from '@components/oasis/Carousel/Bullets';

const titleMap = ['Schmooze Premium', 'Superlikes', 'Compliments', '2x memes'];

const PricingScreen = ({ navigation }: Props) => {
  const { data } = useFetchProducts();
  const { top } = useSafeAreaInsets();
  const index = useSharedValue(0);
  const [bulletYOffset, setBulletYOffset] = useState(0);
  const setHeight = (height: number) => {
    console.log('height', height);
    setBulletYOffset(height);
  };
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

  const orderedList = [
    data['SUBSCRIPTION'],
    data['SUPERLIKE'],
    data['COMPLIMENT'],
    data['2X_MEMES'],
  ];

  return (
    <ScreenFrame colors={[colors.white, colors.white]}>
      <View style={styles.wrapper}>
        <Carousel
          ref={carouselRef}
          pagingEnabled
          data={orderedList}
          loop={false}
          vertical={false}
          width={Dimensions.get('screen').width}
          renderItem={({ item }) => (
            <PricingItem setHeight={setHeight} sku={item} />
          )}
          onSnapToItem={(i) => {
            index.value = i;
          }}
        />
      </View>
      <View style={[styles.header, wrapperStyles]}>
        <Header
          navigateToPrevScreen={navigateToPrevScreen}
          title={titleMap[index.value]}
        />
      </View>

      <View
        style={{
          position: 'absolute',
          left:
            Dimensions.get('window').width / 2 -
            orderedList.length * ((orderedList.length - 1) * 2.5),
          top: bulletYOffset - 25,
        }}
      >
        <Bullets activeIndex={index} count={orderedList.length} size="sm" />
      </View>
      <View style={styles.buttonWrapper}>
        <BaseButton label="Get 1 Month Subscription for ₹299" />
      </View>
    </ScreenFrame>
  );
};

export default PricingScreen;
