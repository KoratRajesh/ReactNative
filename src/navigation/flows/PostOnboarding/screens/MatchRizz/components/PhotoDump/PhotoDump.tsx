import { View } from 'react-native';
import { FlatList } from 'react-native-gesture-handler';
import { Image } from 'expo-image';

import { Divider, StyledText } from '@components';
import { Props } from './types';
import styles from './styles';
import Compliment from '../Compliment';
import { colors, dimensions } from '@foundation';
import { useCallback, useRef, useState } from 'react';
import { UserMedia } from '@types';

const PhotoDump = ({ photos, name }: Props) => {
  const [visibleItems, setVisibleItems] = useState<UserMedia[]>([]);
  const viewabilityConfig = useRef({
    minimumViewTime: 100,
    itemVisiblePercentThreshold: '90%',
  }).current;
  console.log(visibleItems);
  // wrapped in useCallback so that re-renders doesnt recreate it
  const onViewableItemsChanged = useCallback(({ viewableItems }) => {
    console.log('viewableItems', viewableItems);
    setVisibleItems(viewableItems.map(({ item }) => item));
  }, []);

  return (
    <View style={styles.wrapper}>
      <StyledText variant="h4">{`${name}'s photo dump`}</StyledText>
      <FlatList
        horizontal
        contentContainerStyle={styles.scrollWrapper}
        data={photos}
        showsHorizontalScrollIndicator={false}
        style={{ paddingLeft: dimensions[11] }}
        viewabilityConfig={viewabilityConfig}
        renderItem={({ item }) => {
          return (
            <Image
              key={item.userMediaId}
              source={item.photoUrl}
              style={styles.image}
            />
          );
        }}
        onViewableItemsChanged={onViewableItemsChanged}
      />

      <View style={styles.compliment}>
        <Compliment
          photo={visibleItems.length > 0 ? visibleItems[0].photoUrl : ''}
        />
      </View>
      <View style={{ marginTop: 8, paddingRight: 20 }}>
        <Divider color={colors.dividerBlue} />
      </View>
    </View>
  );
};

export default PhotoDump;
