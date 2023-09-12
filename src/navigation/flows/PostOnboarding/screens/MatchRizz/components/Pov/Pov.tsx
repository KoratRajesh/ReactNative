import { Dimensions, Platform, View } from 'react-native';
import { PovMemes, Props } from './types';
import { useCallback, useEffect, useRef, useState } from 'react';

import Compliment from '../Compliment';
import FastImage from 'react-native-fast-image';
import { FlatList } from 'react-native-gesture-handler';
import { StyledText } from '@components';
import styles from './styles';

const CARD_WIDTH = Dimensions.get('window').width * 0.7;
const SPACING_FOR_CARD_INSET = Dimensions.get('window').width * 0.1 - 10;

const Pov = ({ index, name, povMemes, onFocused, reactToMatch }: Props) => {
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

  const onPressSend = (message: string) => {
    const { contentUrl, postId } = visibleItems[0];
    reactToMatch({
      complimentedOnAsset: {
        id: postId ?? 0,
        url: contentUrl,
      },
      message,
      section: 'POV_MEMES',
    });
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

  useEffect(() => {
    setVisibleItems(povMemes.map((povMeme) => povMeme));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <View style={styles.wrapper}>
      <StyledText style={{ paddingLeft: 20 }} variant="h4">
        {`${name}`} & your compatibility
      </StyledText>
      <FlatList
        ref={flatListRef}
        horizontal
        contentContainerStyle={extraStyles}
        data={povMemes}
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
            <View>
              <FastImage
                key={item.contentUrl}
                source={{ uri: item.contentUrl }}
                style={[styles.image, { width: CARD_WIDTH, margin: 5 }]}
              />
              {/* <StyledText> asasasa </StyledText> */}
            </View>
          );
        }}
        onViewableItemsChanged={onViewableItemsChanged}
      />

      <View style={styles.compliment}>
        <Compliment
          photo={visibleItems.length > 0 ? visibleItems[0].contentUrl : ''}
          section="povMemes"
          onFocused={(name) => onFocused(name, 'POV_MEMES')}
          onPressSend={onPressSend}
        />
      </View>
    </View>
  );
};

export default Pov;
