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

/**
 * 
 * ({ item, index }) => {
          const showModal = () => openModal(index);

          return (
            <View key={item} style={styles.renderItemContainer}>
              <Show
                when={variant === 'normal'}
                fallback={
                  <>
                    <Image
                      blurRadius={50}
                      contentFit="cover"
                      source={item}
                      style={[containerStyles, styles.coverImage]}
                    />
                    <ImageWithSkeleton
                      contentFit="contain"
                      source={item}
                      style={containerStyles}
                    />
                  </>
                }
              >
                <Image
                  contentFit="fill"
                  source={item ?? ''}
                  style={containerStyles}
                />
              </Show>
              <Pressable style={styles.previousButton} onPress={onPressPrev} />
              <Pressable style={styles.nextButton} onPress={onPressNext} />
              <View style={styles.fullScreenIcon}>
                <IconButton
                  colorScheme="white"
                  size="sm"
                  icon={
                    <FullScreenIcon color={colors.black} size={dimensions[4]} />
                  }
                  onPress={showModal}
                />
              </View>
                end={[0, 1]}
                locations={[0, 0.0727, 0.1197, 0.1627]}
                start={[0, 0]}
                style={{ ...StyleSheet.absoluteFillObject, borderRadius }}
                colors={[
                  'rgba(0, 0, 0, 0.40)',
                  'rgba(0, 0, 0, 0.08)',
                  'rgba(0, 0, 0, 0.02)',
                  'rgba(0, 0, 0, 0.00)',
                ]}
              />
            </View>
          );
        }
 */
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
