import { useCallback, useRef, useState } from 'react';
import { View } from 'react-native';
import FastImage from 'react-native-fast-image';

import styles from './styles';
import { BaseButton, StyledText } from '@components';
import { Props, SingleCardProps } from './types';
import { useFetchInitData } from '@hooks';
import { colors } from '@foundation';

import { FlatList } from 'react-native-gesture-handler';
import Pagination from '@navigation/flows/PostOnboarding/screens/Home/screens/SchmoozedYouFlow/screens/SchmoozedYouMatches/components/TipsCard/components/TipsCarousel/Pagination';

const PhotoAssistantModal = ({ onPress }: Props) => {
  const [activeIndex, setActiveIndex] = useState(0);

  const viewabilityConfig = useRef({
    minimumViewTime: 100,
    itemVisiblePercentThreshold: 50,
  }).current;

  const onViewableItemsChanged = useCallback(({ viewableItems }) => {
    if (viewableItems.length > 0) {
      setActiveIndex(viewableItems[0].index);
    }
  }, []);
  const { data: photoAssistantData = [] } = useFetchInitData({
    select: (data) => data.photoAssistantData,
  });

  const renderItem = ({ item }) => {
    return <SingleCard key={item.title} data={item} />;
  };

  return (
    <View style={styles.wrapper}>
      <View style={styles.topWrapper}>
        <StyledText style={styles.safelyTitle} variant="h3">
          Choose the right photos, get better matches
        </StyledText>
        <StyledText style={styles.grayText} variant="c1-m">
          by Schmooze Security
        </StyledText>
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
      <View style={{ marginHorizontal: 20, marginTop: 4 }}>
        <BaseButton label="Continue" onPress={onPress} />
      </View>
    </View>
  );
};

export default PhotoAssistantModal;

const SingleCard = ({ data }: SingleCardProps) => {
  return (
    <View key={data.title} style={styles.itemWrapper}>
      <FastImage
        resizeMode="cover"
        source={{ uri: data.blurredUrl }}
        style={styles.blurImage}
      />
      <View style={styles.itemDataWrapper}>
        <FastImage source={{ uri: data.url }} style={styles.image} />
        <View style={styles.textWrapper}>
          <StyledText style={styles.whiteText} variant="h4">
            {data.title}
          </StyledText>
          <StyledText
            style={{ color: colors.typography.grayDisabled }}
            variant="b2-m"
          >
            {data.description}
          </StyledText>
        </View>
      </View>
    </View>
  );
};
