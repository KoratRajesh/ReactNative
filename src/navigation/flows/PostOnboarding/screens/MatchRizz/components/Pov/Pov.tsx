import { View } from 'react-native';
import { FlatList } from 'react-native-gesture-handler';
import { Image } from 'expo-image';

import { StyledText } from '@components';
import { PovMemes, Props } from './types';
import styles from './styles';
import Compliment from '../Compliment';
import { dimensions } from '@foundation';
import { useCallback, useRef, useState } from 'react';

const PhotoDump = ({ povMemes }: Props) => {
  const [visibleItems, setVisibleItems] = useState<PovMemes[]>([]);
  const viewabilityConfig = useRef({
    minimumViewTime: 100,
    itemVisiblePercentThreshold: '90%',
  }).current;
  console.log(visibleItems);
  // wrapped in useCallback so that re-renders doesnt recreate it
  const onViewableItemsChanged = useCallback(({ viewableItems }) => {
    setVisibleItems(viewableItems.map(({ item }) => item));
  }, []);

  return (
    <View style={styles.wrapper}>
      <StyledText variant="h4">Zeal & your compatibility</StyledText>
      <FlatList
        horizontal
        contentContainerStyle={styles.scrollWrapper}
        data={povMemes}
        showsHorizontalScrollIndicator={false}
        style={{ paddingLeft: dimensions[11] }}
        viewabilityConfig={viewabilityConfig}
        renderItem={({ item }) => {
          return (
            <Image
              key={item.contentUrl}
              source={item.contentUrl}
              style={styles.image}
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

export default PhotoDump;
