import { Dimensions, Image, View } from 'react-native';
import { useCallback, useEffect, useRef, useState } from 'react';

import Compliment from '../Compliment';
import FastImage from 'react-native-fast-image';
import { FlatList } from 'react-native-gesture-handler';
import { Props } from './types';
import { StyledText } from '@components';
import { UserMedia } from '@types';
import styles from './styles';

const CARD_WIDTH = Dimensions.get('window').width * 0.7;
const SPACING_FOR_CARD_INSET = Dimensions.get('window').width * 0.1 - 10;

const PhotoDump = ({ photos, name, index, onFocused, reactToMatch }: Props) => {
  const flatListRef = useRef<FlatList>(null);
  const [visibleItems, setVisibleItems] = useState<UserMedia[]>([]);
  const viewabilityConfig = useRef({
    minimumViewTime: 100,
    itemVisiblePercentThreshold: '90%',
  }).current;

  // wrapped in useCallback so that re-renders doesnt recreate it
  const onViewableItemsChanged = useCallback(({ viewableItems }) => {
    setVisibleItems(viewableItems.map(({ item }) => item));
  }, []);

  const onPressSend = (message: string) => {
    if (visibleItems[0]) {
      const { photoUrl, userMediaId } = visibleItems[0];
      reactToMatch({
        complimentedOnAsset: {
          id: userMediaId ?? 0,
          url: photoUrl ?? '',
        },
        message,
        section: 'PHOTO_DUMP',
      });
    }
  };

  useEffect(() => {
    setVisibleItems(photos.map((photo) => photo));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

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
      <StyledText
        style={{ paddingLeft: 20 }}
        variant="h4"
      >{`${name}'s photo dump`}</StyledText>
      <FlatList
        ref={flatListRef}
        horizontal
        data={photos}
        decelerationRate={0}
        keyExtractor={(item, index) => index.toString()}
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
            <>
              <Image
                blurRadius={75}
                resizeMode="cover"
                source={{ uri: item.photoUrl }}
                style={[
                  styles.image,
                  { position: 'absolute' },
                  { width: CARD_WIDTH, margin: 5 },
                ]}
              />
              <FastImage
                key={item.photoUrl}
                resizeMode="contain"
                source={{ uri: item.photoUrl }}
                style={[styles.image, { width: CARD_WIDTH, margin: 5 }]}
              />
            </>
          );
        }}
        onViewableItemsChanged={onViewableItemsChanged}
      />

      <View style={styles.compliment}>
        <Compliment
          photo={visibleItems.length > 0 ? visibleItems[0].photoUrl : ''}
          section="photoDump"
          onFocused={(name) => onFocused(name, 'PHOTO_DUMP')}
          onPressSend={onPressSend}
        />
      </View>
    </View>
  );
};

export default PhotoDump;
