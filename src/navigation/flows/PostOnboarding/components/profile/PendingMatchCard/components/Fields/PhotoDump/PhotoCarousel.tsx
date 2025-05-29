import { View, Dimensions } from 'react-native';
import type { Props } from './types';
import Carousel, { ICarouselInstance } from 'react-native-reanimated-carousel';
import { dimensions } from '@foundation';
import { useRef } from 'react';
// import Pagination from './Pagination';
import styles from './styles';
import FastImage from '@d11/react-native-fast-image';

const PhotoCarousel = ({ data }: Props) => {
  const screenWidth = Dimensions.get('screen').width;

  const imageWidth = screenWidth - dimensions[10];
  const ref = useRef<ICarouselInstance>(null);
  const isVertical = false;

  return (
    <View style={styles.container}>
      <Carousel
        ref={ref}
        loop
        pagingEnabled
        data={data}
        testID={'xxx'}
        vertical={isVertical}
        width={imageWidth}
        renderItem={({ item, index }) => (
          <View
            key={index}
            style={{
              flex: 1,
            }}
          >
            <FastImage
              source={item}
              style={{
                width: imageWidth,
                height: 400,
              }}
            />
          </View>
        )}
      />
      {/* <Pagination data={data} paginationGap={paginationGap} /> */}
    </View>
  );
};

export default PhotoCarousel;
