import { Dimensions, Image, View } from 'react-native';
import { useCallback, useEffect, useRef, useState } from 'react';

import Compliment from '../Compliment';
import FastImage from 'react-native-fast-image';
import { FlatList } from 'react-native-gesture-handler';
import { Props } from './types';
import { RegisteredWatchlistItem } from '@types';
import { StyledText } from '@components';
import { colors } from '@foundation';
import styles from './styles';

const CARD_WIDTH = Dimensions.get('window').width * 0.7;
const IMAGE_WIDTH = Dimensions.get('window').width * 0.5;
const SPACING_FOR_CARD_INSET = Dimensions.get('window').width * 0.1 - 10;

const BingeList = ({
  bingeList,
  index,
  name,
  onFocused,
  reactToMatch,
}: Props) => {
  //TODO handle blur radius
  const flatListRef = useRef<FlatList>(null);
  const [visibleItems, setVisibleItems] = useState<RegisteredWatchlistItem[]>(
    []
  );
  const viewabilityConfig = useRef({
    minimumViewTime: 100,
    itemVisiblePercentThreshold: '90%',
  }).current;

  // wrapped in useCallback so that re-renders doesnt recreate it
  const onViewableItemsChanged = useCallback(({ viewableItems }) => {
    setVisibleItems(viewableItems.map(({ item }) => item));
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

  useEffect(() => {
    setVisibleItems(bingeList.map((artist) => artist));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const onPressSend = (message: string) => {
    const { id, thumbnailUrl } = visibleItems[0];
    reactToMatch({
      complimentedOnAsset: {
        id,
        url: thumbnailUrl,
      },
      message,
      section: 'WATCHLIST',
    });
  };

  return (
    <View style={styles.wrapper}>
      <StyledText
        style={{ paddingLeft: 20 }}
        variant="h4"
      >{`${name}'s binge list`}</StyledText>
      <FlatList
        ref={flatListRef}
        horizontal
        data={bingeList}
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
              <>
                <Image
                  blurRadius={75}
                  resizeMode="cover"
                  source={{ uri: item.thumbnailUrl }}
                  style={[styles.image, { width: CARD_WIDTH, margin: 5 }]}
                />
                <FastImage
                  resizeMode="contain"
                  source={{ uri: item.thumbnailUrl }}
                  style={[
                    styles.image,
                    {
                      width: IMAGE_WIDTH,
                      margin: 5,
                      position: 'absolute',
                      left: CARD_WIDTH * 0.5 - IMAGE_WIDTH * 0.5,
                    },
                  ]}
                />
              </>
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
          section="watchList"
          onFocused={(name) => onFocused(name, 'WATCHLIST')}
          onPressSend={onPressSend}
        />
      </View>
    </View>
  );
};

export default BingeList;
