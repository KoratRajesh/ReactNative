import { FullScreenIcon, IconButton, Show } from '@components';
import FastImage from '@d11/react-native-fast-image';
import * as React from 'react';
import { Image, Pressable, StyleSheet, View } from 'react-native';
import { useSharedValue } from 'react-native-reanimated';
import type { ICarouselInstance } from 'react-native-reanimated-carousel';
import Carousel from 'react-native-reanimated-carousel';

import Pagination from '../Pagination';
import type { Props } from './types';
import { styles } from './styles';
import { colors, dimensions } from '@foundation';
import { useModalDisclosure } from '@hooks';
import {
  ImageListModal,
  ImageWithSkeleton,
} from '@navigation/flows/PostOnboarding/components';
import { LinearGradient } from 'expo-linear-gradient';
import { Blurhash } from 'react-native-blurhash';

const InteractiveCarousel = ({
  analyticsFn,
  data,
  imageHeight,
  imageWidth,
  loop = false,
  modalTitle,
  paginationEnabled = true,
  variant = 'normal',
  onSnapToIndex,
  showComplimentSection = false,
  likeSectionButton,
  onPressPhoto,
}: Props) => {
  const condition = paginationEnabled && data.length > 1;
  const ref = React.useRef<ICarouselInstance>(null);

  const onPressNext = (index: number) => {
    if (analyticsFn) {
      analyticsFn(index);
    }
    ref.current?.scrollTo({ count: 1, animated: true });
  };
  const onPressPrev = () => {
    ref.current?.scrollTo({ count: -1, animated: true });
  };
  const progressValue = useSharedValue<number>(0);

  const containerStyles = {
    width: imageWidth,
    height: imageHeight,
    borderBottomLeftRadius: !showComplimentSection ? 16 : 0,
    borderBottomRightRadius: !showComplimentSection ? 16 : 0,
  };

  const { isModalOpen, initialVisibleIndex, closeModal, openModal } =
    useModalDisclosure();

  const onSnapToItem = (index: number) => {
    if (onSnapToIndex) {
      onSnapToIndex(index);
    }
  };
  return (
    <View style={[styles.container, containerStyles]}>
      <Carousel
        ref={ref}
        pagingEnabled
        data={data}
        loop={data.length > 1 && loop}
        testID={'xxx'}
        width={imageWidth}
        renderItem={({ item, index }) => {
          const showModal = () => {
            if (analyticsFn) {
              analyticsFn(index, true);
            }
            if (onPressPhoto) {
              onPressPhoto(index);
            } else {
              openModal(index);
            }
          };

          return (
            <View key={item.uri} style={styles.renderItemContainer}>
              <Show
                when={variant === 'normal'}
                fallback={
                  <>
                    <Image
                      blurRadius={50}
                      resizeMode="cover"
                      style={[containerStyles, styles.coverImage]}
                      source={{
                        uri: item.uri,
                      }}
                    />
                    <ImageWithSkeleton
                      resizeMode="contain"
                      source={{ uri: item.uri }}
                      style={containerStyles}
                    />
                  </>
                }
              >
                <View style={[containerStyles, { overflow: 'hidden' }]}>
                  <Blurhash
                    blurhash={item.contentBlurhash}
                    style={StyleSheet.absoluteFillObject}
                  />
                  <FastImage
                    resizeMode="cover"
                    style={containerStyles}
                    source={{
                      uri: item.uri ?? '',
                    }}
                  />
                </View>
              </Show>
              <Pressable style={styles.previousButton} onPress={onPressPrev} />
              <Pressable
                style={styles.nextButton}
                onPress={() => onPressNext(index)}
              />
              <Show
                when={!!likeSectionButton}
                fallback={
                  <View style={styles.fullScreenIcon}>
                    <IconButton
                      colorScheme="white"
                      size="md"
                      icon={
                        <FullScreenIcon
                          color={colors.common.black}
                          size={dimensions[5]}
                        />
                      }
                      onPress={showModal}
                    />
                  </View>
                }
              >
                <View style={styles.likeThumbIconWrap}>
                  {likeSectionButton?.(item.photoId ?? 0)}
                </View>
              </Show>
              <LinearGradient
                end={[0, 1]}
                locations={[0, 0.0727, 0.1197, 0.1627]}
                start={[0, 0]}
                style={{ ...StyleSheet.absoluteFillObject, borderRadius: 16 }}
                colors={[
                  'rgba(0, 0, 0, 0.40)',
                  'rgba(0, 0, 0, 0.08)',
                  'rgba(0, 0, 0, 0.02)',
                  'rgba(0, 0, 0, 0.00)',
                ]}
              />
            </View>
          );
        }}
        style={{
          width: '100%',
          borderTopLeftRadius: 16,
          borderTopRightRadius: 16,
        }}
        onSnapToItem={onSnapToItem}
        onConfigurePanGesture={(gesture) =>
          gesture.activeOffsetX([-10, 10]).failOffsetY([-5, 5])
        }
        onProgressChange={(_, absoluteProgress) =>
          (progressValue.value = absoluteProgress)
        }
      />
      <Show when={condition}>
        <View style={styles.paginationContainer}>
          {data.map((img, index) => {
            return (
              <Pagination
                key={img.uri}
                animValue={progressValue}
                index={index}
                length={data.length}
              />
            );
          })}
        </View>
      </Show>
      <ImageListModal
        isVisible={isModalOpen}
        title={modalTitle ?? ''}
        visibleTileIndex={initialVisibleIndex}
        imageList={data.map((img) => ({
          uri: img.uri,
          contentBlurhash: img.contentBlurhash,
        }))}
        onClose={closeModal}
      />
    </View>
  );
};

export default InteractiveCarousel;
