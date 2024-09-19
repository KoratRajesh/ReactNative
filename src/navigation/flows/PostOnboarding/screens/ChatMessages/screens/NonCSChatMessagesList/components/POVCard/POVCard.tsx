import Carousel, { ICarouselInstance } from 'react-native-reanimated-carousel';
import { Dimensions, Pressable, View } from 'react-native';
import { OutlinedText, StyledText } from '@components';
import { useEffect, useRef, useState } from 'react';

import CompatibleCategories from './CompatibleCategories';
import FastImage from 'react-native-fast-image';
import LottieView from 'lottie-react-native';
import MemeCarousel from './MemeCarousel';
import Pagination from '@navigation/flows/PostOnboarding/screens/Monetization/screens/Pricing/components/Pagination';
import { Props } from './types';
import { colors } from '@foundation';
import styles from './styles';
import { useUserDetailsQuery } from '@hooks';

const POVCard = ({
  humorScore,
  matchProfilePhoto,
  povDetails,
  version,
  onOpenFullScreen,
}: Props) => {
  const { data: userMedia } = useUserDetailsQuery({
    select: (data) => data.userMedia,
    notifyOnChangeProps: ['data'],
  });

  const carouselRef = useRef<ICarouselInstance>(null);

  const [currentIndex, setCurrentIndex] = useState(0);

  const compatibleTagsCard = povDetails.filter(
    (a) => a.cardType === 'compatible_tags'
  )[0];

  const scrolledOneTime = useRef(false);

  const memes = povDetails.filter((a) => a.cardType !== 'compatible_tags');

  useEffect(() => {
    if (scrolledOneTime.current) return;

    setTimeout(() => {
      if (currentIndex === 0) {
        carouselRef.current?.scrollTo({
          index: 1,
          animated: true,
        });
      }
      setTimeout(() => {
        scrolledOneTime.current = true;
        if (currentIndex === 1) {
          carouselRef.current?.scrollTo({
            index: 0,
            animated: true,
          });
        }
      }, 4000);
    }, 4000);
  }, [currentIndex]);

  const renderItem = ({ index }) => {
    if (index === 0 && version == 2) {
      return <CompatibleCategories card={compatibleTagsCard} />;
    }

    return (
      <MemeCarousel
        memes={memes}
        onPressMeme={(index) => {
          onOpenFullScreen(index);
        }}
      />
    );
  };

  return (
    <View style={styles.card}>
      <View style={styles.header}>
        <FastImage
          source={{ uri: !userMedia ? '' : userMedia[0].photoUrl }}
          style={styles.photoAvatar}
        />
        <FastImage
          style={[styles.photoAvatar, { right: 12 }]}
          source={{
            uri: matchProfilePhoto,
          }}
        />
        <OutlinedText>{humorScore} %</OutlinedText>
      </View>
      <StyledText
        variant="b2"
        style={{
          marginVertical: 12,
          color: colors.typography.onyx,
        }}
      >
        {currentIndex === 0 && version === 2
          ? 'Top compatible categories are'
          : 'Top compatible memes are'}
      </StyledText>
      <Carousel
        ref={carouselRef}
        data={version === 0 ? ['1'] : ['1', '2']}
        enabled={version !== 0}
        height={52}
        renderItem={renderItem}
        vertical={false}
        width={Dimensions.get('screen').width - 40}
        onSnapToItem={(index) => setCurrentIndex(index)}
      />
      <View
        style={{
          flexDirection: 'row',
          gap: 4,
          alignContent: 'center',
          justifyContent: 'center',
          alignItems: 'center',
          marginTop: 8,
        }}
      >
        {Array.from({ length: version === 0 ? 1 : 2 }, (_, k) => k).map(
          (num, i) => (
            <Pagination
              key={num}
              backgroundColor={colors.primary.yaleBlue}
              currentIndex={currentIndex}
              index={i}
            />
          )
        )}
      </View>
      <View style={styles.divider} />
      <Pressable
        onPress={() => {
          onOpenFullScreen();
        }}
      >
        <LottieView
          autoPlay
          resizeMode="cover"
          source={require('@lottie/match-recommendation/schmooze-predicts.json')}
          style={styles.lottie}
        />
      </Pressable>
    </View>
  );
};

export default POVCard;
