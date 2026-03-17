import * as React from 'react';

import { AnalyticsManager, EventEnum } from '@managers';
import {
  BotIcon,
  FullScreenIcon,
  IconButton,
  PrimaryButton,
  QuestionmarkIcon,
  Show,
  StyledText,
} from '@components';
import { Image, Pressable, StyleSheet, View } from 'react-native';
import {
  ImageListModal,
  ImageWithSkeleton,
} from '@navigation/flows/PostOnboarding/components';
import { colors, dimensions } from '@foundation';
import {
  useAiProfileFeatureStatus,
  useModalDisclosure,
  useUserDetailsQuery,
} from '@hooks';

import { Blurhash } from 'react-native-blurhash';
import Carousel from 'react-native-reanimated-carousel';
import FastImage from '@d11/react-native-fast-image';
import type { ICarouselInstance } from 'react-native-reanimated-carousel';
import { LinearGradient } from 'expo-linear-gradient';
import type { Props } from './types';
import { styles } from './styles';
import { useSharedValue } from 'react-native-reanimated';

const totalSlots = 6;
const InteractiveCarousel = ({
  analyticsFn,
  data,
  imageHeight,
  imageWidth,
  loop = false,
  modalTitle,
  variant = 'normal',
  onSnapToIndex,
  showComplimentSection = false,
  likeSectionButton,
  onPressPhoto,
  otherUserName = '',
  onAddPhotosQuickly,
  flowVariant,
}: Props) => {
  const { aiProfileAssistantAvailable, isAiProfileLifetime } =
    useAiProfileFeatureStatus();
  const { data: userData } = useUserDetailsQuery();
  const hasPhotos = React.useMemo(() => {
    return (
      (userData?.userMedia ?? []).filter(
        (media) => media.humanFaceReviewState !== 'PLACEHOLDER'
      ).length > 0
    );
  }, [userData?.userMedia]);
  const showAiPhotoNudge =
    (aiProfileAssistantAvailable &&
      !isAiProfileLifetime &&
      data.length > 2 &&
      (userData?.userMedia ?? []).length < 4) ||
    !hasPhotos;

  const allPhotos = showAiPhotoNudge
    ? [...data, { photoId: -1, uri: '', contentBlurhash: '', caption: '' }]
    : data;

  const hasAnyCaption = allPhotos.some(
    (p) => !!p.caption && p.caption?.length > 0
  );
  const carouselHeight = hasAnyCaption ? imageHeight + 71 : imageHeight;

  const roundedWidth = Math.round(imageWidth);
  const roundedHeight = Math.round(carouselHeight);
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
  const { isModalOpen, initialVisibleIndex, closeModal, openModal } =
    useModalDisclosure();

  const onSnapToItem = (index: number) => {
    if (onSnapToIndex) {
      onSnapToIndex(index);
    }
  };
  return (
    <View style={styles.container}>
      <View
        style={[
          styles.bgWrap,
          {
            borderBottomLeftRadius: !showComplimentSection ? 16 : 0,
            borderBottomRightRadius: !showComplimentSection ? 16 : 0,
            backgroundColor:
              flowVariant === 'blue'
                ? colors.primary.blueShadesBlue_11
                : colors.greenShades.matchRecCard,
          },
        ]}
      />
      <Carousel
        ref={ref}
        pagingEnabled
        data={allPhotos}
        height={roundedHeight}
        loop={allPhotos.length > 1 && loop}
        testID={'xxx'}
        width={roundedWidth}
        renderItem={({ item, index }) => {
          const hasCaption = !!item.caption && item.caption.length > 0;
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

          return item.uri === '' ? (
            <AddPhotosNudge
              hasPhotos={hasPhotos}
              name={otherUserName}
              showComplimentSection={showComplimentSection}
              onPress={onAddPhotosQuickly}
            />
          ) : (
            <View
              key={item.uri}
              style={[
                styles.renderItemContainer,
                { width: roundedWidth, overflow: 'hidden' },
              ]}
            >
              <Show when={hasCaption}>
                <View
                  style={[
                    styles.captionView,
                    {
                      borderWidth: flowVariant === 'green' ? 1.2 : 0,
                    },
                  ]}
                >
                  <StyledText style={styles.captionText}>
                    {item.caption}
                  </StyledText>
                </View>
              </Show>
              <View
                style={{
                  flex: 1,
                  marginTop: hasCaption ? -28 : 0,
                  width: roundedWidth,
                  overflow: 'hidden',
                  borderBottomLeftRadius: !showComplimentSection ? 16 : 0,
                  borderBottomRightRadius: !showComplimentSection ? 16 : 0,
                }}
              >
                <Show
                  when={variant === 'normal'}
                  fallback={
                    <>
                      <Image
                        blurRadius={50}
                        resizeMode="cover"
                        source={{ uri: item.uri }}
                        style={styles.coverImage}
                      />
                      <ImageWithSkeleton
                        resizeMode="contain"
                        source={{ uri: item.uri }}
                        style={{ flex: 1, width: roundedWidth }}
                      />
                    </>
                  }
                >
                  <View
                    style={{
                      flex: 1,
                      overflow: 'hidden',
                      borderTopLeftRadius: 16,
                      borderTopRightRadius: 16,
                      width: roundedWidth,
                      backgroundColor:
                        flowVariant === 'blue'
                          ? colors.primary.blueShadesBlue_11
                          : colors.greenShades.matchRecCard,
                    }}
                  >
                    <Blurhash
                      blurhash={item.contentBlurhash}
                      style={StyleSheet.absoluteFillObject}
                    />
                    <FastImage
                      resizeMode="cover"
                      source={{ uri: item.uri ?? '' }}
                      style={{ flex: 1, width: roundedWidth }}
                    />
                  </View>
                </Show>
                <Pressable
                  style={styles.previousButton}
                  onPress={onPressPrev}
                />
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
              </View>
            </View>
          );
        }}
        style={{
          width: roundedWidth,
          height: roundedHeight,
          borderTopLeftRadius: 16,
          borderTopRightRadius: 16,
          overflow: 'hidden',
        }}
        onSnapToItem={onSnapToItem}
        onConfigurePanGesture={(gesture) =>
          gesture.activeOffsetX([-10, 10]).failOffsetY([-5, 5])
        }
        onProgressChange={(_, absoluteProgress) =>
          (progressValue.value = absoluteProgress)
        }
      />
      <ImageListModal
        isVisible={isModalOpen}
        title={modalTitle ?? ''}
        visibleTileIndex={initialVisibleIndex}
        imageList={data.map((img) => ({
          uri: img.uri,
          contentBlurhash: img.contentBlurhash,
          caption: img.caption,
        }))}
        onClose={closeModal}
        onIndexChange={() => {}}
      />
    </View>
  );
};

const AddPhotosNudge = React.memo(
  ({
    onPress,
    name,
    hasPhotos,
    showComplimentSection,
  }: {
    onPress?: () => void;
    name: string;
    hasPhotos: boolean;
    showComplimentSection: boolean;
  }) => {
    const { data } = useUserDetailsQuery();
    const allPhotos = React.useMemo(() => {
      return data?.userMedia ?? [];
    }, [data?.userMedia]);

    const allPrompts = data?.bioPromptResponses?.length ?? 0;
    React.useEffect(() => {
      AnalyticsManager.logEvent({
        eventType: EventEnum.MatchRecCard,
        eventName: 'AI for Profile Nudge Appeared',
        properties: {
          photos: allPhotos.length,
          prompts: allPrompts,
        },
      });
    }, [allPhotos.length, allPrompts]);

    const onPressAddPhotosQuickly = React.useCallback(() => {
      AnalyticsManager.logEvent({
        eventType: EventEnum.MatchRecCard,
        eventName: 'AI for Profile Nudge Clicked',
        properties: {
          photos: allPhotos.length,
          prompts: allPrompts,
        },
      });
      onPress?.();
    }, [allPhotos.length, allPrompts, onPress]);

    const userPhotos = React.useMemo(() => {
      const placeholders = Array(
        Math.max(0, totalSlots - allPhotos.length)
      ).fill(null);
      const photosWithPlaceholders = [...allPhotos, ...placeholders];
      const rotationAngles = [-8, 8];

      return photosWithPlaceholders.map((photo, index) => {
        const rotation = `${rotationAngles[index % 2]}deg`;
        const translateX = -index * dimensions[9];
        const commonStyle = [
          styles.avatar,
          {
            transform: [{ translateX }, { rotate: rotation }],
          },
        ];
        if (photo?.photoUrl) {
          return (
            <FastImage
              key={photo.photoUrl}
              source={{ uri: photo.photoUrl }}
              style={commonStyle}
            />
          );
        }
        return (
          <View
            key={`placeholder-${index}`}
            style={[
              ...commonStyle,
              {
                backgroundColor: colors.divider.dividerWhiteDiv,
                justifyContent: 'center',
                alignItems: 'center',
              },
            ]}
          >
            <QuestionmarkIcon size={34} />
          </View>
        );
      });
    }, [allPhotos]);

    return (
      <View
        style={{
          flex: 1,
          alignItems: 'center',
          justifyContent: 'center',
          padding: dimensions[5],
          gap: dimensions[5],
        }}
      >
        <LinearGradient
          colors={['#071C2C', '#050505']}
          style={{
            ...StyleSheet.absoluteFillObject,
            borderBottomLeftRadius: !showComplimentSection ? 16 : 0,
            borderBottomRightRadius: !showComplimentSection ? 16 : 0,
          }}
        />
        <Pressable style={styles.avatarRow} onPress={onPressAddPhotosQuickly}>
          {userPhotos}
        </Pressable>
        <StyledText
          style={{ color: colors.common.white, textAlign: 'center' }}
          variant={hasPhotos ? 'b1-m' : 'b-ultra'}
        >
          {hasPhotos
            ? `${name} likes profiles with more photos`
            : `Add your photo so ${name} can see you`}
        </StyledText>
        <PrimaryButton
          label={hasPhotos ? 'Add photos quickly' : 'Add photos'}
          size="lg"
          icon={
            hasPhotos ? <BotIcon color={colors.common.white} size={16} /> : null
          }
          onPress={onPressAddPhotosQuickly}
        />
      </View>
    );
  }
);

export default InteractiveCarousel;
