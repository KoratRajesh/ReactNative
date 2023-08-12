import { Show } from '@components';
import * as React from 'react';
import { View } from 'react-native';
import { useSharedValue } from 'react-native-reanimated';
import type { ICarouselInstance } from 'react-native-reanimated-carousel';
import Carousel from 'react-native-reanimated-carousel';

import Pagination from '../Pagination';
import type { Props } from './types';
import { useModalDisclosure } from '@hooks';
import { ImageListModal } from '@navigation/flows/PostOnboarding/components';
import { styles } from './styles';

const DynamicCarousel = React.forwardRef<ICarouselInstance, Props>(
  (
    {
      data,
      imageHeight,
      imageWidth,
      loop = false,
      modalTitle,
      paginationEnabled = true,
      renderItem,
      onScrollStart,
      onSnapToItem,
    },
    ref
  ) => {
    const condition = paginationEnabled && data.length > 1;
    const [borderRadius, setBorderRadius] = React.useState(12);

    const progressValue = useSharedValue<number>(0);

    const containerStyles = {
      width: imageWidth,
      height: imageHeight,
      borderRadius,
    };

    const { isModalOpen, initialVisibleIndex, closeModal } =
      useModalDisclosure();

    return (
      <View style={[styles.container, containerStyles]}>
        <Carousel
          ref={ref}
          pagingEnabled
          data={data}
          loop={data.length > 1 && loop}
          renderItem={renderItem}
          style={{ width: '100%' }}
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
            {data.map((img, index) => {
              return (
                <Pagination
                  key={img}
                  animValue={progressValue}
                  index={index}
                  length={data.length}
                />
              );
            })}
          </View>
        </Show>
        <ImageListModal
          imageList={data}
          isVisible={isModalOpen}
          title={modalTitle ?? ''}
          visibleTileIndex={initialVisibleIndex}
          onClose={closeModal}
        />
      </View>
    );
  }
);

export default DynamicCarousel;
