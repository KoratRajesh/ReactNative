import { Dimensions, View } from 'react-native';
import { Props } from './types';
import { useRef } from 'react';
import {
  gutter,
  calculateItemWitdh,
} from '../../screens/UgcMemePreview/gridCalculator';
import { NewUgcMeme } from '@types';
import SingleMeme from '../SingleMeme';
import Carousel, { ICarouselInstance } from 'react-native-reanimated-carousel';
import { MatchUgcMemes } from '@api/v3/matches/types';
import { Show } from '@components';
const itemWidth = calculateItemWitdh(20, 8);
const screenWidth = Dimensions.get('screen').width;

const UgcMemePreviewList = ({
  ugcMemes,
  currentIndex,
  handleLoadMore,
  setCurrentIndex,
  initialIndex,
}: Props) => {
  const ref = useRef<ICarouselInstance>(null);

  const renderTile = ({
    item,
    index,
  }: {
    item: NewUgcMeme | MatchUgcMemes;
    index: number;
  }) => {
    return (
      <View style={{ alignSelf: 'center' }}>
        <SingleMeme
          contentBlurhash={item.contentBlurhash}
          hasAudio={item.hasAudio}
          itemGap={gutter}
          itemWidth={itemWidth}
          mediaType={item.mediaType}
          shouldPlayVideo={currentIndex === index}
          url={item.url}
        />
      </View>
    );
  };
  const onSnapToItem = (index: number) => {
    if (ugcMemes.length - index === 3) {
      if (handleLoadMore) {
        handleLoadMore();
      }
    }
    setCurrentIndex(index);
  };
  return (
    <Show when={ugcMemes.length > 0}>
      <View style={{ alignItems: 'center', flex: 1 }}>
        <Carousel
          ref={ref}
          pagingEnabled
          data={ugcMemes}
          defaultIndex={initialIndex}
          loop={false}
          renderItem={renderTile}
          style={{ width: itemWidth + gutter }}
          vertical={false}
          width={screenWidth}
          onSnapToItem={onSnapToItem}
          onProgressChange={(_, absoluteProgress) => {
            if (
              ref.current &&
              (absoluteProgress > 0.5 || ref.current?.getCurrentIndex() === 0)
            ) {
              setCurrentIndex(ref.current.getCurrentIndex());
            }
          }}
        />
      </View>
    </Show>
  );
};

export default UgcMemePreviewList;
