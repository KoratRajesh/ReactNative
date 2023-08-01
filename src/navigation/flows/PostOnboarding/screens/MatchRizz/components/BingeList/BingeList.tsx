import { View } from 'react-native';
import { FlatList } from 'react-native-gesture-handler';
import { Image } from 'expo-image';

import { StyledText } from '@components';
import { Props } from './types';
import styles from './styles';
import Compliment from '../Compliment';
import { colors, dimensions } from '@foundation';
import { useCallback, useRef, useState } from 'react';
import { RegisteredWatchlistItem } from '@types';

const BingeList = ({ bingeList, name }: Props) => {
  const [visibleItems, setVisibleItems] = useState<RegisteredWatchlistItem[]>(
    []
  );
  const viewabilityConfig = useRef({
    minimumViewTime: 100,
    itemVisiblePercentThreshold: '90%',
  }).current;
  // wrapped in useCallback so that re-renders doesnt recreate it
  const onViewableItemsChanged = useCallback(({ viewableItems }) => {
    console.log('viewableItems', viewableItems);
    setVisibleItems(viewableItems.map(({ item }) => item));
  }, []);

  return (
    <View style={styles.wrapper}>
      <StyledText variant="h4">{`${name}'s binge list`}</StyledText>
      <FlatList
        horizontal
        contentContainerStyle={styles.scrollWrapper}
        data={bingeList}
        showsHorizontalScrollIndicator={false}
        style={{ paddingLeft: dimensions[22] }}
        viewabilityConfig={viewabilityConfig}
        renderItem={({ item }) => {
          return (
            <View style={styles.bingeListItem}>
              <Image
                key={item.id}
                source={item.thumbnailUrl}
                style={styles.image}
              />
              <StyledText style={{ color: colors.onyxBlue }} variant="b2-m">
                {item.name}
              </StyledText>
            </View>
          );
        }}
        onViewableItemsChanged={onViewableItemsChanged}
      />

      <View style={styles.compliment}>
        <Compliment
          photo={visibleItems.length > 0 ? visibleItems[0].thumbnailUrl : ''}
        />
      </View>
    </View>
  );
};

export default BingeList;
