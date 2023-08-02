import { Dimensions, Platform, View } from 'react-native';
import { FlatList } from 'react-native-gesture-handler';
import { Image } from 'expo-image';

import { StyledText } from '@components';
import { PovMemes, Props } from './types';
import styles from './styles';
import Compliment from '../Compliment';
import { useCallback, useEffect, useRef, useState } from 'react';

const CARD_WIDTH = Dimensions.get('window').width * 0.7;
const SPACING_FOR_CARD_INSET = Dimensions.get('window').width * 0.1 - 10;

const Pov = ({ index, name, povMemes }: Props) => {
  const flatListRef = useRef<FlatList>(null);
  const [visibleItems, setVisibleItems] = useState<PovMemes[]>([]);
  const viewabilityConfig = useRef({
    minimumViewTime: 100,
    itemVisiblePercentThreshold: '90%',
  }).current;
  // wrapped in useCallback so that re-renders doesnt recreate it
  const onViewableItemsChanged = useCallback(({ viewableItems }) => {
    setVisibleItems(viewableItems.map(({ item }) => item));
  }, []);
  const extraStyles = {
    // contentInset alternative for Android
    paddingHorizontal: Platform.OS === 'android' ? SPACING_FOR_CARD_INSET : 0, // Horizontal spacing before and after the ScrollView
  };
  useEffect(() => {
    if (index >= 0) {
      setTimeout(() => {
        flatListRef.current?.scrollToIndex({
          animated: true,
          index,
        });
      }, 1000);
    }
  }, [index]);

  return (
    <View style={styles.wrapper}>
      <StyledText variant="h4">{`${name}`} & your compatibility</StyledText>
      <FlatList
        ref={flatListRef}
        horizontal
        contentContainerStyle={extraStyles}
        data={povMemes}
        decelerationRate={0}
        showsHorizontalScrollIndicator={false}
        snapToAlignment="center"
        snapToInterval={CARD_WIDTH + 10} // Calculate the size for a card including marginLeft and marginRight
        viewabilityConfig={viewabilityConfig}
        contentInset={{
          // iOS ONLY
          top: 0,
          left: SPACING_FOR_CARD_INSET, // Left spacing for the very first card
          bottom: 0,
          right: SPACING_FOR_CARD_INSET, // Right spacing for the very last card
        }}
        renderItem={({ item }) => {
          return (
            <Image
              key={item.contentUrl}
              source={item.contentUrl}
              style={[styles.image, { width: CARD_WIDTH, margin: 5 }]}
            />
          );
        }}
        onViewableItemsChanged={onViewableItemsChanged}
      />

      <View style={styles.compliment}>
        <Compliment
          photo={visibleItems.length > 0 ? visibleItems[0].contentUrl : ''}
        />
      </View>
    </View>
  );
};

export default Pov;
