import { Dimensions, View } from 'react-native';
import { useCallback, useEffect, useRef, useState } from 'react';

import Compliment from '../Compliment';
import FastImage from 'react-native-fast-image';
import { FlatList } from 'react-native-gesture-handler';
import { Props } from './types';
import { RegisteredArtist } from '@types';
import { StyledText } from '@components';
import { colors } from '@foundation';
import styles from './styles';

const CARD_WIDTH = Dimensions.get('window').width * 0.7;
const SPACING_FOR_CARD_INSET = Dimensions.get('window').width * 0.1 - 10;

const Playlist = ({
  index,
  name,
  playlist,
  onFocused,
  reactToMatch,
}: Props) => {
  const flatListRef = useRef<FlatList>(null);
  const [visibleItems, setVisibleItems] = useState<RegisteredArtist[]>([]);

  const viewabilityConfig = useRef({
    minimumViewTime: 100,
    itemVisiblePercentThreshold: '90%',
  }).current;
  // wrapped in useCallback so that re-renders doesnt recreate it
  const onViewableItemsChanged = useCallback(({ viewableItems }) => {
    setVisibleItems(viewableItems.map(({ item }) => item));
  }, []);

  const onPressSend = (message: string) => {
    const { id, thumbnailUrl } = visibleItems[0];
    reactToMatch({
      complimentedOnAsset: {
        id: id,
        url: thumbnailUrl,
      },
      message,
      section: 'ARTISTS',
    });
  };

  useEffect(() => {
    setVisibleItems(playlist.map((artist) => artist));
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
      >{`${name}'s playlist`}</StyledText>
      <FlatList
        ref={flatListRef}
        horizontal
        data={playlist}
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
            <View style={styles.bingeListItem}>
              <FastImage
                key={item.id}
                source={{ uri: item.thumbnailUrl }}
                style={[
                  styles.image,
                  { width: CARD_WIDTH, margin: 5, backgroundColor: colors.red },
                ]}
              />
              <StyledText
                style={{ color: colors.onyxBlue, marginLeft: 5 }}
                variant="b2-m"
              >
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
          section="artists"
          onFocused={(name) => onFocused(name, 'ARTISTS')}
          onPressSend={onPressSend}
        />
      </View>
    </View>
  );
};

export default Playlist;
