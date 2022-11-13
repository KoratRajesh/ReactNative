import { useEffect } from 'react';
import { Dimensions, Image, View } from 'react-native';
import { useSharedValue } from 'react-native-reanimated';

import { PageCarousel } from '@components';
import { CarouselPage, Footer } from './components';

import { ScreenRoutes } from '@navigation';

import styles from './styles';

import { CarouselPageData, Props } from './types';

const TILE_WIDTH = Dimensions.get('screen').width;

const FUEScreen = ({ navigation }: Props) => {
  const navigateToLoginScreen = () => {
    navigation?.navigate(ScreenRoutes.Login);
  };

  const scrollOffset = useSharedValue(-TILE_WIDTH);
  useEffect(() => {
    scrollOffset.value = 0;
  }, [scrollOffset]);

  const renderedCarouselItems = carouselData.map(({ image, title }, index) => (
    <CarouselPage
      key={title}
      imageSource={image}
      positionIndex={index}
      scrollOffset={scrollOffset}
      title={title}
      width={TILE_WIDTH}
    />
  ));

  return (
    <View style={styles.wrapper}>
      {/* Logo and Tagline */}
      <View style={styles.logoWrapper}>
        <Image
          resizeMode="contain"
          source={require('@images/fue-screen/logo-full.webp')}
          style={styles.logoImage}
        />
      </View>

      {/* Carousel */}
      <View style={styles.carouselWrapper}>
        <PageCarousel scrollOffset={scrollOffset} width={TILE_WIDTH}>
          {renderedCarouselItems}
        </PageCarousel>
      </View>

      {/* Wavy Bottom */}
      <Footer onButtonPress={navigateToLoginScreen} />
    </View>
  );
};

const carouselData: CarouselPageData[] = [
  {
    image: require('@images/fue-screen/kermit.webp'),
    title: 'Memes are uploaded by\nSchmooze',
  },
  {
    image: require('@images/fue-screen/emojis.webp'),
    title: 'Swipe left/right/up to\nreact',
  },
  {
    image: require('@images/fue-screen/computer.webp'),
    title: 'Algorithms will give\nmatch suggestions',
  },
  {
    image: require('@images/fue-screen/message.webp'),
    title: "When both Schmooze\nyou'll match",
  },
];

export { FUEScreen };
