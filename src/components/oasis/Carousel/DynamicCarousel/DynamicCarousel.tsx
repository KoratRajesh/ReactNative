import { Show } from '@components';
import * as React from 'react';
import { View } from 'react-native';
import { useSharedValue } from 'react-native-reanimated';
import type { ICarouselInstance } from 'react-native-reanimated-carousel';
import Carousel from 'react-native-reanimated-carousel';

import Pagination from '../Pagination';
import type { Props } from './types';
import { styles } from './styles';

const DynamicCarousel = React.forwardRef<ICarouselInstance, Props>(
  (
    {
      data,
      imageHeight,
      imageWidth,
      loop = false,
      paginationEnabled = true,
      renderItem,
      onScrollStart,
      onSnapToItem,
      styles: wrapperStyles,
    },
    ref
  ) => {
    const totalItems = data.length;
    const condition = paginationEnabled && totalItems > 1;
    const [borderRadius, setBorderRadius] = React.useState(12);

    const progressValue = useSharedValue<number>(0);

    const containerStyles = {
      width: imageWidth,
      height: imageHeight,
      borderRadius,
    };
    return (
      <View style={[styles.container, containerStyles]}>
        <Carousel
          ref={ref}
          pagingEnabled
          data={data}
          loop={totalItems > 1 && loop}
          renderItem={renderItem}
          style={wrapperStyles}
          testID={'xxx'}
          width={imageWidth}
          panGestureHandlerProps={{
            activeOffsetX: [-10, 10],
          }}
          onScrollEnd={() => setBorderRadius(12)}
          onSnapToItem={onSnapToItem}
          onProgressChange={(_, absoluteProgress) =>
            (progressValue.value = absoluteProgress)
          }
          onScrollBegin={() => {
            setBorderRadius((prev) => prev - 12);
            if (onScrollStart) onScrollStart();
          }}
        />
        <Show when={condition}>
          <View style={styles.paginationContainer}>
            {data.map((_, index) => {
              return (
                <Pagination
                  key={index}
                  animValue={progressValue}
                  index={index}
                  length={totalItems}
                />
              );
            })}
          </View>
        </Show>
      </View>
    );
  }
);

export default DynamicCarousel;
