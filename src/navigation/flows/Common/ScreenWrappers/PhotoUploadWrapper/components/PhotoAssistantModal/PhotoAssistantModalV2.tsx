import FastImage from '@d11/react-native-fast-image';
import { useCallback, useRef, useState } from 'react';
import { Image, View } from 'react-native';

import { StyledText } from '@components';
import { borderRadii, colors, dimensions } from '@foundation';
import { useUserDetailsQuery } from '@hooks';
import styles from './styles';

import Pagination from '@navigation/flows/PostOnboarding/screens/Home/screens/SchmoozedYouMatches/components/TipsCard/components/TipsCarousel/Pagination';
import { FlatList } from 'react-native-gesture-handler';
const _photoAssistantData = {
  women: [
    {
      title: '😄 Show your smile',
      image:
        'https://drogon.schmooze.tech/v1/third-party/s3/assets/schmooze-media/static-assets/app-assets/other/onboarding_women_nb_1.webp',
    },
    {
      title: '🏔️ Your travel moments',
      image:
        'https://drogon.schmooze.tech/v1/third-party/s3/assets/schmooze-media/static-assets/app-assets/other/onboarding_women_nb_4.webp',
    },
    {
      title: '💃🏻 You in ethnic wear ',
      image:
        'https://drogon.schmooze.tech/v1/third-party/s3/assets/schmooze-media/static-assets/app-assets/other/onboarding_women_nb_3.webp',
    },
    {
      title: '🤷🏻‍♀️ Your candid shot',
      image:
        'https://drogon.schmooze.tech/v1/third-party/s3/assets/schmooze-media/static-assets/app-assets/other/onboarding_women_nb_2.webp',
    },
  ],
  men: [
    {
      title: '😄 Show your smile',
      image:
        'https://drogon.schmooze.tech/v1/third-party/s3/assets/schmooze-media/static-assets/app-assets/other/onboarding_image_men_2.webp',
    },
    {
      title: '🏔️ Your travel moments',
      image:
        'https://drogon.schmooze.tech/v1/third-party/s3/assets/schmooze-media/static-assets/app-assets/other/onboarding_image_men_3.webp',
    },
    {
      title: '⚽️ Your fav hobbies',
      image:
        'https://drogon.schmooze.tech/v1/third-party/s3/assets/schmooze-media/static-assets/app-assets/other/onboarding_image_men_4.webp',
    },
    {
      title: '👔 Your best outfit',
      image:
        'https://drogon.schmooze.tech/v1/third-party/s3/assets/schmooze-media/static-assets/app-assets/other/onboarding_image_men_1.webp',
    },
  ],
};
const PhotoAssistantModalV2 = () => {
  const [activeIndex, setActiveIndex] = useState(0);
  const { data: userData } = useUserDetailsQuery();
  const gender = userData?.gender;
  const photoAssistantData =
    gender == 'Male' ? _photoAssistantData.men : _photoAssistantData.women;

  const viewabilityConfig = useRef({
    minimumViewTime: 100,
    itemVisiblePercentThreshold: 50,
  }).current;

  const onViewableItemsChanged = useCallback(({ viewableItems }) => {
    if (viewableItems.length > 0) {
      setActiveIndex(viewableItems[0].index);
    }
  }, []);

  const renderItem = ({ item = { title: '', image: '' } }) => {
    return <SingleCard key={item.title} {...item} />;
  };

  return (
    <View style={styles.wrapper}>
      <View
        style={{
          alignItems: 'center',
          flexDirection: 'row',
          paddingTop: dimensions[4],
          paddingHorizontal: dimensions[4],
          gap: dimensions[1],
        }}
      >
        <Image
          resizeMode="contain"
          source={require('@assets/images/Onboarding/bulb-icon.webp')}
          style={{
            width: dimensions[3.5],
            aspectRatio: 1,
          }}
        />
        <StyledText variant="h4">Tips for picking better photos</StyledText>
      </View>

      <FlatList
        horizontal
        contentContainerStyle={styles.scrollView}
        data={photoAssistantData}
        renderItem={renderItem}
        showsHorizontalScrollIndicator={false}
        viewabilityConfig={viewabilityConfig}
        onViewableItemsChanged={onViewableItemsChanged}
      />

      <View style={styles.bulletWrapper}>
        {Array.from({ length: photoAssistantData.length }, (_, k) => k).map(
          (num, i) => (
            <Pagination
              key={num}
              backgroundColor={colors.primary.blueShadesBlue_4}
              currentIndex={activeIndex}
              index={i}
            />
          )
        )}
      </View>
    </View>
  );
};

export default PhotoAssistantModalV2;

type SingleCardProps = {
  title: string;
  image: string;
};

const SingleCard = ({ image, title }: SingleCardProps) => {
  return (
    <View
      key={title}
      style={{
        aspectRatio: 1,
        backgroundColor: colors.divider.dividerWhiteDiv,
        borderRadius: borderRadii.md,
        width: 220,
      }}
    >
      <View style={styles.itemDataWrapper}>
        <FastImage
          resizeMode="cover"
          source={{ uri: image }}
          style={styles.image}
        />
        <StyledText numberOfLines={1} style={styles.titleText}>
          {title}
        </StyledText>
      </View>
    </View>
  );
};
