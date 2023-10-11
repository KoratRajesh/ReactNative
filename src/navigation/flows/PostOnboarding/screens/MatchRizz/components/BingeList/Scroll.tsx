import { colors, dimensions } from '@foundation';
import { Dimensions, StyleSheet, View } from 'react-native';
import FastImage from 'react-native-fast-image';
import Compliment from '../Compliment';
import { Props } from './types';
import { useEffect, useRef } from 'react';
import * as Haptics from 'expo-haptics';
import Carousel, { ICarouselInstance } from 'react-native-reanimated-carousel';

const { width } = Dimensions.get('window');

const smallW = (width - 159) / 8;
const gutter = 17;
const itemWidth = 4 * smallW + 3 * gutter;
const gap = gutter;

const TileScrolling = ({ bingeList, reactToMatch }: Props) => {
  bingeList.map((i) => console.log(i.thumbnailUrl));
  const index = 1;
  const flatlistRef = useRef<ICarouselInstance>(null);

  const onPressSend = (message: string) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    const { id, thumbnailUrl } = bingeList[0];
    console.log({ id, thumbnailUrl });
    reactToMatch({
      complimentedOnAsset: {
        id,
        url: thumbnailUrl,
      },
      message,
      section: 'WATCHLIST',
    });
  };

  useEffect(() => {
    if (index >= 0) {
      setTimeout(() => {
        flatlistRef.current?.scrollTo({
          animated: true,
          index,
        });
      }, 1000);
    }
  }, [index]);

  const renderTile = ({ item }) => (
    <View style={styles.item}>
      <FastImage
        source={{ uri: item.thumbnailUrl }}
        style={{
          width: itemWidth,
          aspectRatio: 1 / 1.5,
          borderRadius: 20,
        }}
      />
    </View>
  );

  return (
    <View style={{ gap: 12 }}>
      <Carousel
        ref={flatlistRef}
        data={bingeList}
        loop={false}
        renderItem={renderTile}
        vertical={false}
        width={(itemWidth + gap) * 2}
      />
      <View style={styles.compliment}>
        <Compliment
          photo={''}
          section="watchList"
          onFocused={() => console.log('name')}
          onPressSend={onPressSend}
        />
      </View>
    </View>
  );
};
const styles = StyleSheet.create({
  compliment: { marginTop: 8, paddingHorizontal: dimensions[5] },
  item: {
    aspectRatio: 1 / 1.5,
    backgroundColor: colors.blueB1,
    borderRadius: 20,
    marginRight: gap,
    width: itemWidth,
  },
  // scrollView: {
  //   alignItems: 'center',
  //   paddingLeft: gutter * 2 + 2 * smallW + 20,
  //   paddingRight: gap,
  // },
});

export default TileScrolling;
