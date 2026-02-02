import * as Haptics from 'expo-haptics';
import {
  BackIcon,
  BackWithShaftIcon,
  DeleteIcon,
  ForwardIcon,
  PlusIcon,
  ReloadIcon,
  Show,
  SortableList,
  StyledText,
  TickIcon,
  TopNavIconButton,
} from '@components';
import { colors, dimensions } from '@foundation';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { FlatList, Keyboard, Pressable, TextInput, View } from 'react-native';
import FastImage from '@d11/react-native-fast-image';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import styles from './styles';
import { Props } from './types';
import { KeyboardAdjustableFrame } from '../ChatMessages/components';
import { useGetAIComplimentQuery } from '@hooks';
import { useSharedValue } from 'react-native-reanimated';
import AnimatedLottieView from 'lottie-react-native';
import { areObjectsEqual, debounce } from '@utils';
import { Positions } from '@components/shared/SortableList/config';

const CAPTION_MAX_LENGTH = 120;

const PhotoCaptionScreen = ({ navigation, route }: Props) => {
  const { photos: initialPhotos, onSave } = route.params;

  const { top } = useSafeAreaInsets();
  const wrapperStyle = {
    paddingTop: Math.max(top, dimensions[12]),
  };

  const [selectedPhotos, setSelectedPhotos] = useState<
    { uuid: string; uri: string; caption: string }[]
  >(
    initialPhotos.map(
      (item: { uri: string; caption: string }, index: number) => ({
        uuid: `photo-${index}`,
        uri: item.uri,
        caption: item.caption,
      })
    )
  );

  const [selectedIndex, setSelectedIndex] = useState(0);
  const [aiEnabled, setAiEnabled] = useState(true);
  const currentPhoto = selectedPhotos[selectedIndex];

  useEffect(() => {
    setAiEnabled(true);
  }, []);

  const [photoCaptions, setPhotoCaptions] = useState<
    Map<string, { suggestion_id: string; text: string }[]>
  >(new Map());

  const [photoRetryCount, setPhotoRetryCount] = useState<Map<string, number>>(
    new Map()
  );
  const [currentCaptionIndex, setCurrentCaptionIndex] = useState<
    Map<string, number>
  >(new Map());

  const sharedActiveIndex = useSharedValue(0);

  useEffect(() => {
    const initialCaptions = new Map<
      string,
      { suggestion_id: string; text: string }[]
    >();
    const initialIndices = new Map<string, number>();
    selectedPhotos.forEach((photo) => {
      initialCaptions.set(photo.uuid, [
        { suggestion_id: '', text: photo.caption || '' },
      ]);
      initialIndices.set(photo.uuid, 0);
    });
    setPhotoCaptions(initialCaptions);
    setCurrentCaptionIndex(initialIndices);
  }, [selectedPhotos]);

  // Update caption list when photo changes or when new captions are added
  useEffect(() => {
    const currentPhoto = selectedPhotos[selectedIndex];
    if (!currentPhoto) return;

    const captions = photoCaptions.get(currentPhoto.uuid) || [
      { suggestion_id: '', text: '' },
    ];

    setCaptionList(captions);
  }, [photoCaptions, selectedIndex, selectedPhotos]);

  // Scroll to correct caption index when photo changes
  useEffect(() => {
    const currentPhoto = selectedPhotos[selectedIndex];
    if (!currentPhoto) return;

    const captionIdx = currentCaptionIndex.get(currentPhoto.uuid) || 0;
    sharedActiveIndex.value = captionIdx;

    // Scroll to the correct caption index for this photo
    setTimeout(() => {
      flatListRef.current?.scrollToIndex({
        index: captionIdx,
        animated: false,
      });
    }, 100);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedIndex, selectedPhotos]);

  const handleSave = useCallback(() => {
    onSave(selectedPhotos.map(({ uri, caption }) => ({ uri, caption })));
    navigation.goBack();
  }, [navigation, onSave, selectedPhotos]);

  const handleUpdateCaption = useCallback(
    (text: string) => {
      const newPhotos = [...selectedPhotos];
      newPhotos[selectedIndex].caption = text;
      setSelectedPhotos(newPhotos);
    },
    [selectedPhotos, selectedIndex]
  );

  const handleDeletePhoto = useCallback(
    (index: number) => {
      // Cannot delete the first photo (index 0)
      if (index === 0 || selectedPhotos.length === 1) {
        return;
      }
      const newPhotos = selectedPhotos.filter((_, i) => i !== index);
      setSelectedPhotos(newPhotos);
      if (selectedIndex >= newPhotos.length) {
        setSelectedIndex(Math.max(0, newPhotos.length - 1));
      }
    },
    [selectedPhotos, selectedIndex]
  );

  const onBackPress = useCallback(() => {
    navigation.goBack();
  }, [navigation]);

  const handleSavePress = useCallback(() => {
    handleSave();
  }, [handleSave]);

  const [keyboardHeight, setKeyboardHeight] = useState(0);
  useEffect(() => {
    const listenerShow = Keyboard.addListener('keyboardDidShow', (event) =>
      setKeyboardHeight(event.endCoordinates.height)
    );
    const listenerHide = Keyboard.addListener('keyboardDidHide', () =>
      setKeyboardHeight(0)
    );
    return () => {
      listenerShow.remove();
      listenerHide.remove();
    };
  }, []);

  const handleRetryPress = useCallback(() => {
    const currentPhoto = selectedPhotos[selectedIndex];
    if (!currentPhoto) return;

    const retryCount = photoRetryCount.get(currentPhoto.uuid) || 0;
    const captions = photoCaptions.get(currentPhoto.uuid) || [];

    // Max 3 retries (0, 1, 2)
    if (retryCount >= 2 || captions.length >= 3) return;

    const newRetryCount = retryCount + 1;
    setPhotoRetryCount((prev) => {
      const newMap = new Map(prev);
      newMap.set(currentPhoto.uuid, newRetryCount);
      return newMap;
    });

    // Add a new AI-generated caption (for now, placeholder)
    const newCaption = {
      suggestion_id: `ai-${currentPhoto.uuid}-${newRetryCount}`,
      text: `AI generated caption ${newRetryCount + 1} for this photo`, // TODO: Replace with actual AI API call
    };

    setPhotoCaptions((prev) => {
      const newMap = new Map(prev);
      const existingCaptions = newMap.get(currentPhoto.uuid) || [];
      newMap.set(currentPhoto.uuid, [...existingCaptions, newCaption]);
      return newMap;
    });

    // Update current caption index to show the new caption
    setCurrentCaptionIndex((prev) => {
      const newMap = new Map(prev);
      newMap.set(currentPhoto.uuid, newRetryCount);
      return newMap;
    });

    // Scroll to the new caption
    setTimeout(() => {
      flatListRef.current?.scrollToIndex({
        index: newRetryCount,
        animated: true,
      });
    }, 100);
  }, [selectedPhotos, selectedIndex, photoRetryCount, photoCaptions]);

  const handleTickPress = useCallback(() => {}, []);

  const {
    // data: aiGeneratedData,
    isFetching,
    // refetchWithParams,
  } = useGetAIComplimentQuery({
    otherUserId: -1,
    enabled: true,
    // enabled: showAICompliment && fromAICompliment,
  });
  const flatListRef = useRef<FlatList>(null);
  const [captionList, setCaptionList] = useState<
    { suggestion_id: string; text: string }[]
  >([{ suggestion_id: '', text: initialPhotos[0]?.caption ?? '' }]);

  const changeIndex = useCallback(
    (index: number) => {
      const currentPhoto = selectedPhotos[selectedIndex];
      if (!currentPhoto) return;

      setCurrentCaptionIndex((prev) => {
        const newMap = new Map(prev);
        newMap.set(currentPhoto.uuid, index);
        return newMap;
      });

      // Update shared value for UI
      sharedActiveIndex.value = index;

      setTimeout(() => {
        flatListRef.current?.scrollToIndex({
          index,
          animated: true,
        });
      }, 100);
    },
    [selectedPhotos, selectedIndex, sharedActiveIndex]
  );

  const onPressLeftArrow = () => {
    const index = sharedActiveIndex.value - 1;
    if (index >= 0) changeIndex(index);
  };

  const onPressRightArrow = () => {
    const index = sharedActiveIndex.value + 1;
    if (captionList.length > index) changeIndex(index);
  };

  const handleNext = useCallback(() => {
    const index = sharedActiveIndex.value + 1;
    if (captionList.length > index) {
      changeIndex(index);
    }
  }, [captionList.length, changeIndex, sharedActiveIndex]);

  const handlePrev = useCallback(() => {
    const index = sharedActiveIndex.value - 1;
    if (index >= 0) {
      changeIndex(index);
    }
  }, [changeIndex, sharedActiveIndex]);

  const viewabilityConfig = { viewAreaCoveragePercentThreshold: 88 };
  const onViewableItemsChanged = useRef(({ viewableItems }) => {
    if (viewableItems.length > 0) {
      const index = viewableItems[0].index ?? 0;
      sharedActiveIndex.value = index;
      const currentPhoto = selectedPhotos[selectedIndex];
      if (!currentPhoto) return;

      const currentIdx = currentCaptionIndex.get(currentPhoto.uuid) || 0;
      if (index !== currentIdx) {
        setCurrentCaptionIndex((prev) => {
          const newMap = new Map(prev);
          newMap.set(currentPhoto.uuid, index);
          return newMap;
        });
      }
    }
  }).current;

  const { messageLength, showLimitText } = useMemo(() => {
    const currentPhoto = selectedPhotos[selectedIndex];
    if (!currentPhoto) return { messageLength: 0, showLimitText: false };

    const currentIdx = currentCaptionIndex.get(currentPhoto.uuid) || 0;
    const length = captionList[currentIdx]?.text?.length ?? 0;
    return {
      messageLength: length,
      showLimitText: length >= CAPTION_MAX_LENGTH - 50,
    };
  }, [captionList, currentCaptionIndex, selectedIndex, selectedPhotos]);

  const shouldShowRetry = useMemo(() => {
    if (!aiEnabled) return false;
    const currentPhoto = selectedPhotos[selectedIndex];
    if (!currentPhoto) return false;
    const retryCount = photoRetryCount.get(currentPhoto.uuid) || 0;
    return retryCount < 2 && !isFetching;
  }, [aiEnabled, selectedPhotos, selectedIndex, photoRetryCount, isFetching]);

  const inputRefs = useRef<Array<TextInput | null>>([]);
  const [inputHeights, setInputHeights] = useState<Record<number, number>>({});

  const debouncedSetCompliment = debounce(
    'photo-caption-setter',
    handleUpdateCaption,
    500
  );

  const handleContentSizeChange = (index: number, height: number) => {
    setInputHeights((prev) => {
      if (prev[index] === height) return prev;
      return { ...prev, [index]: height };
    });
  };

  const handleEditMessage = (index: number, newMessage: string) => {
    const currentPhoto = selectedPhotos[selectedIndex];
    if (!currentPhoto) return;

    // Update the caption in the photoCaptions map
    setPhotoCaptions((prev) => {
      const newMap = new Map(prev);
      const captions = newMap.get(currentPhoto.uuid) || [];
      const updatedCaptions = captions.map((item, i) =>
        i === index ? { ...item, text: newMessage } : item
      );
      newMap.set(currentPhoto.uuid, updatedCaptions);
      return newMap;
    });

    // Update complimentList for UI
    setCaptionList((prev) =>
      prev.map((item, i) =>
        i === index ? { ...item, text: newMessage } : item
      )
    );

    // Update the selected photo's caption
    const updatedPhotos = [...selectedPhotos];
    updatedPhotos[selectedIndex].caption = newMessage;
    setSelectedPhotos(updatedPhotos);

    debouncedSetCompliment(newMessage);
  };

  const renderItem = ({ item, index }: { item: string; index: number }) => {
    const dynamicHeight = inputHeights[index] ?? 44;
    return (
      <View style={styles.textInputWrapper}>
        <TextInput
          ref={(ref) => {
            inputRefs.current[index] = ref;
          }}
          multiline
          maxLength={isFetching ? 0 : CAPTION_MAX_LENGTH}
          numberOfLines={8}
          placeholder={`Caption this photo`}
          placeholderTextColor={colors.typography.onyx}
          textAlignVertical="top"
          value={item}
          style={[
            styles.input,
            {
              paddingRight: showLimitText ? 34 : 0,
              minHeight: isFetching ? 46 : dynamicHeight,
              opacity: isFetching ? 0 : 1,
            },
          ]}
          onChangeText={(text) => handleEditMessage(index, text)}
          onContentSizeChange={(e) =>
            handleContentSizeChange(index, e.nativeEvent.contentSize.height)
          }
        />
        <Show when={isFetching}>
          <AnimatedLottieView
            autoPlay
            cacheComposition
            loop
            source={require('@lottie/match-recommendation/ai-text-shimmer.json')}
            style={styles.shimmerLottie}
          />
        </Show>
      </View>
    );
  };

  const shuffleImages = useCallback(
    (newPositions: Positions) => {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);

      const positionsRemainedSame = areObjectsEqual(
        newPositions,
        initialPositionRef.current
      );

      if (!positionsRemainedSame) {
        const currentPhotoUuid = selectedPhotos[selectedIndex]?.uuid;

        const updatedPhotos = Object.keys(newPositions)
          .filter((key) => !key.includes('placeholder-'))
          .sort((a, b) => newPositions[a] - newPositions[b])
          .map((key) => selectedPhotos.find((p) => p.uuid === key))
          .filter(
            (p): p is { uuid: string; uri: string; caption: string } => !!p
          );

        const newSelectedIndex = updatedPhotos.findIndex(
          (p) => p.uuid === currentPhotoUuid
        );

        setSelectedPhotos(updatedPhotos);
        if (newSelectedIndex !== -1) {
          setSelectedIndex(newSelectedIndex);
        }
        initialPositionRef.current = newPositions;
      }
    },
    [selectedPhotos, selectedIndex]
  );

  const finalSetOfImages = useMemo(() => {
    const selectedPhotosArray = Array.from(selectedPhotos);
    //Ensure 6 cards
    while (selectedPhotosArray.length < 6) {
      selectedPhotosArray.push({
        uuid: `placeholder-${selectedPhotosArray.length}`,
        uri: '',
        caption: '',
      });
    }
    return selectedPhotosArray;
  }, [selectedPhotos]);

  const positions = useSharedValue<Positions>(
    Object.assign(
      {},
      ...finalSetOfImages.map((child, index) => ({ [child.uuid]: index }))
    )
  );

  const initialPositionRef = useRef<Positions>(positions.value);

  const isLoading = false;

  // Synchronous sync to avoid layout jumps during render
  const currentKeys = finalSetOfImages.map((img) => img.uuid).join(',');
  const lastKeysRef = useRef(currentKeys);

  if (lastKeysRef.current !== currentKeys && !isLoading) {
    const newPositions = Object.assign(
      {},
      ...finalSetOfImages.map((child, index) => ({ [child.uuid]: index }))
    );
    positions.value = newPositions;
    initialPositionRef.current = newPositions;
    lastKeysRef.current = currentKeys;
  }

  const renderCards = finalSetOfImages.map((photo, index) => {
    const isPlaceholder = photo.uri === '';
    const thumbnailWrapperStyle = [
      styles.thumbnailWrapper,
      isPlaceholder && {
        borderWidth: 1,
        borderColor: colors.primary.blueShadesBlue_1,
        borderStyle: 'dashed' as const,
        backgroundColor: colors.common.white_17,
        justifyContent: 'center' as const,
        alignItems: 'center' as const,
      },
    ];

    return (
      <Pressable
        key={photo.uuid}
        id={photo.uuid}
        style={thumbnailWrapperStyle}
        onPress={() => !isPlaceholder && setSelectedIndex(index)}
      >
        <Show
          fallback={<PlusIcon color={colors.common.white} size={20} />}
          when={!isPlaceholder}
        >
          <FastImage
            source={{ uri: photo.uri }}
            style={[
              styles.thumbnail,
              selectedIndex === index && styles.selectedThumbnail,
            ]}
          />
          {index !== 0 && (
            <View style={styles.deleteBadge}>
              <Pressable onPress={() => handleDeletePhoto(index)}>
                <DeleteIcon color={colors.common.white} size={20} />
              </Pressable>
            </View>
          )}
        </Show>
      </Pressable>
    );
  });

  return (
    <View style={[styles.container, wrapperStyle]}>
      <KeyboardAdjustableFrame
        style={{
          marginBottom: keyboardHeight > 0 ? 8 : 36,
        }}
      >
        <HeaderView
          title={`Photos ${selectedIndex + 1}/${selectedPhotos.length}`}
          onBackPress={onBackPress}
          onSavePress={handleSavePress}
        />
        <View style={styles.miniView}>
          <SortableList
            cardAspectRatio={1}
            cardInRow={6}
            gap={8}
            horizontalPadding={20}
            isEditingEnabled={!isLoading}
            positions={positions}
            onDragEnd={shuffleImages}
            onActivated={() =>
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium)
            }
          >
            {renderCards}
          </SortableList>
        </View>
        <View style={styles.previewContainer}>
          <FastImage
            resizeMode="contain"
            source={{ uri: currentPhoto?.uri }}
            style={styles.previewImage}
          />
        </View>
        <View style={styles.captionContainer}>
          <FlatList
            ref={flatListRef}
            horizontal
            pagingEnabled
            data={captionList}
            extraData={currentCaptionIndex}
            keyExtractor={(_, index) => index.toString()}
            renderItem={renderItem}
            showsHorizontalScrollIndicator={false}
            viewabilityConfig={viewabilityConfig}
            onViewableItemsChanged={onViewableItemsChanged}
          />
          {showLimitText ? (
            <StyledText style={styles.remainingCount} variant="b2-m">
              {CAPTION_MAX_LENGTH - messageLength}
            </StyledText>
          ) : null}
          <View style={styles.pageInfoWrap}>
            <Show fallback={<View />} when={captionList.length > 1}>
              <View style={styles.pageInfoInside}>
                <Pressable style={styles.leftArrow} onPress={onPressLeftArrow}>
                  <ForwardIcon
                    size={14}
                    color={
                      (currentCaptionIndex.get(currentPhoto?.uuid || '') || 0) >
                      0
                        ? colors.primary.yaleBlue
                        : colors.divider.dividerBlueDiv
                    }
                  />
                </Pressable>
                <StyledText variant="b2-m">{`${
                  (currentCaptionIndex.get(currentPhoto?.uuid || '') || 0) + 1
                }/${captionList.length}`}</StyledText>
                <Pressable
                  style={styles.rightArrow}
                  onPress={onPressRightArrow}
                >
                  <ForwardIcon
                    size={14}
                    color={
                      (currentCaptionIndex.get(currentPhoto?.uuid || '') || 0) <
                      captionList.length - 1
                        ? colors.primary.yaleBlue
                        : colors.divider.dividerBlueDiv
                    }
                  />
                </Pressable>
              </View>
            </Show>
          </View>
          <View style={styles.controlsRow}>
            <View style={styles.pageIndicator}>
              <Pressable
                disabled={selectedIndex === 0 || selectedPhotos.length === 0}
                style={styles.chevron}
                onPress={handlePrev}
              >
                <BackIcon
                  size={12}
                  color={
                    selectedIndex === 0
                      ? colors.typography.onyx
                      : colors.common.white
                  }
                />
              </Pressable>
              <StyledText style={styles.pageIndicatorText} variant="b2-m">
                {selectedIndex + 1}/{selectedPhotos.length}
              </StyledText>
              <Pressable
                disabled={selectedIndex === selectedPhotos.length - 1}
                style={styles.chevron}
                onPress={handleNext}
              >
                <ForwardIcon
                  size={12}
                  color={
                    selectedIndex === selectedPhotos.length - 1
                      ? colors.typography.onyx
                      : colors.common.white
                  }
                />
              </Pressable>
            </View>
            <Show when={shouldShowRetry}>
              <View style={styles.actionButtons}>
                <Pressable
                  style={styles.retryButton}
                  onPress={handleRetryPress}
                >
                  <View
                    style={{
                      alignItems: 'center',
                      flexDirection: 'row',
                      gap: 4,
                    }}
                  >
                    <ReloadIcon color={colors.common.white} size={12} />
                    <StyledText
                      style={{ color: colors.common.white }}
                      variant="b2-m"
                    >
                      Retry
                    </StyledText>
                  </View>
                </Pressable>
                <TopNavIconButton
                  withBackground
                  size="sm"
                  icon={
                    <TickIcon
                      size={12}
                      color={
                        currentPhoto.caption.length > 3
                          ? colors.primary.blueShadesBlue_3
                          : colors.typography.blueDisabled
                      }
                    />
                  }
                  onPress={handleTickPress}
                />
              </View>
            </Show>
          </View>
        </View>
      </KeyboardAdjustableFrame>
    </View>
  );
};

const HeaderView = ({
  title,
  onBackPress,
  onSavePress,
}: {
  title: string;
  onBackPress: () => void;
  onSavePress: () => void;
}) => {
  return (
    <View style={styles.header}>
      <Pressable style={styles.closeButton} onPress={onBackPress}>
        <BackWithShaftIcon color={colors.common.white} size={16} />
      </Pressable>
      <StyledText style={styles.headerText}>{title}</StyledText>
      <Pressable style={styles.saveButton} onPress={onSavePress}>
        <StyledText style={styles.saveText}>Save</StyledText>
        <ForwardIcon color={colors.background.tidalGreen} size={12} />
      </Pressable>
    </View>
  );
};

export default PhotoCaptionScreen;
