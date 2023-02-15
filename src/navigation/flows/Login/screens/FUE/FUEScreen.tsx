import { useEffect } from 'react';
import { Image, View } from 'react-native';
import { useSharedValue } from 'react-native-reanimated';
import { useSafeAreaFrame } from 'react-native-safe-area-context';
import { PageCarousel, ScreenFrame } from '@schmoozedating/oasis';

import { CarouselPage, Footer } from './components';

import styles from './styles';

import { CarouselPageData, Props } from './types';

const FUEScreen = ({ navigation }: Props) => {
  const navigateToLoginScreen = () => {
    navigation?.navigate('Login');
  };

  const { width } = useSafeAreaFrame();
  const scrollOffset = useSharedValue(-width);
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
      width={width}
    />
  ));

  return (
    <ScreenFrame>
      <View style={styles.wrapper}>
        {/* Logo and Tagline */}
        <View style={styles.logoWrapper}>
          <Image
            resizeMethod="resize"
            resizeMode="contain"
            source={require('@images/fue-screen/logo-full.webp')}
            style={styles.logoImage}
          />
        </View>

        {/* Carousel */}
        <View style={styles.carouselWrapper}>
          <PageCarousel scrollOffset={scrollOffset} width={width}>
            {renderedCarouselItems}
          </PageCarousel>
        </View>

        {/* Wavy Bottom */}
        <Footer onButtonPress={navigateToLoginScreen} />
      </View>
    </ScreenFrame>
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

export default FUEScreen;
