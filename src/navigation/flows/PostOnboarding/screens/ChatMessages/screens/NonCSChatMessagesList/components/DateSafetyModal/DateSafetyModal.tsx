import { View, Pressable } from 'react-native';

import styles from './styles';
import { StyledText } from '@components';
import { Props } from './types';
import FastImage from 'react-native-fast-image';
import { FlatList } from 'react-native-gesture-handler';
import { useFetchInitData } from '@hooks';
import Bullets from '@components/oasis/Carousel/Bullets';
import Animated, { useSharedValue } from 'react-native-reanimated';
import { colors } from '@foundation';
import { useCallback, useRef } from 'react';
const AnimatedFlatlist = Animated.createAnimatedComponent(FlatList);

const DateSafetyModal = ({ onClose }: Props) => {
  const activeIndex = useSharedValue(0);

  const viewabilityConfig = useRef({
    minimumViewTime: 100,
    itemVisiblePercentThreshold: '70%',
  }).current;

  const onViewableItemsChanged = useCallback(
    ({ viewableItems }) => {
      if (viewableItems.length > 0) {
        activeIndex.value = viewableItems[0].index;
      }
    },
    [activeIndex]
  );
  const { data: dateSafelyData = [] } = useFetchInitData({
    select: (data) => data.dateSafelyData,
  });

  const renderItem = ({ item }) => {
    return <SingleCard key={item.title} data={item} />;
  };

  return (
    <View style={styles.wrapper}>
      <Pressable style={styles.backgroundWrapper} onPress={onClose} />
      <View style={styles.innerWrapper}>
        <View style={styles.topWrapper}>
          <View>
            <StyledText style={styles.safelyTitle} variant="h3">
              Date Safely
            </StyledText>
            <StyledText style={styles.grayText} variant="b2-m">
              by Schmooze Security
            </StyledText>
          </View>
          <FastImage
            source={require('@images/common/safety-badge.webp')}
            style={styles.badge}
          />
        </View>
        <View style={styles.flatlistContainer}>
          <AnimatedFlatlist
            horizontal
            contentContainerStyle={styles.scrollView}
            data={dateSafelyData}
            renderItem={renderItem}
            showsHorizontalScrollIndicator={false}
            viewabilityConfig={viewabilityConfig}
            onViewableItemsChanged={onViewableItemsChanged}
          />
          <View style={styles.bulletWrapper}>
            <Bullets
              activeIndex={activeIndex}
              color={colors.black}
              count={dateSafelyData.length}
            />
          </View>
        </View>
      </View>
    </View>
  );
};

export default DateSafetyModal;

const SingleCard = ({
  data,
}: {
  data: {
    title: string;
    description: string;
    url: string;
    blurredUrl: string;
  };
}) => {
  return (
    <View key={data.title} style={styles.itemWrapper}>
      <FastImage source={{ uri: data.blurredUrl }} style={styles.blurImage} />
      <View style={styles.itemDataWrapper}>
        <FastImage source={{ uri: data.url }} style={styles.image} />
        <View style={styles.textWrapper}>
          <StyledText style={styles.whiteText} variant="h4">
            {data.title}
          </StyledText>
          <StyledText style={styles.whiteText} variant="b2-m">
            {data.description}
          </StyledText>
        </View>
      </View>
    </View>
  );
};
