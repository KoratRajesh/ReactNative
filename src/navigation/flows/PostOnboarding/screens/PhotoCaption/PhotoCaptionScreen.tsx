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
import {
  FlatList,
  Keyboard,
  Pressable,
  StyleSheet,
  TextInput,
  View,
} from 'react-native';
import FastImage from '@d11/react-native-fast-image';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import styles from './styles';
import { Props } from './types';
import { KeyboardAdjustableFrame } from '../ChatMessages/components';
import { useSharedValue } from 'react-native-reanimated';
// import AnimatedLottieView from 'lottie-react-native';
import { areObjectsEqual, convertBase100ToHex, debounce } from '@utils';
import { Positions } from '@components/shared/SortableList/config';
import { AnalyticsManager, EventEnum } from '@managers';
import { useAiProfileFeatureStatus, useUserDetailsQuery } from '@hooks';

const CAPTION_MAX_LENGTH = 120;

const PhotoCaptionScreen = ({ navigation, route }: Props) => {
  const {
    flow,
    photos: initialPhotos,
    onSave,
    selectedIndex: initialSelectedIndex,
  } = route.params;

  const { top } = useSafeAreaInsets();
  const wrapperStyle = {
    paddingTop: Math.max(top, dimensions[12]),
  };

  const [selectedPhotos, setSelectedPhotos] = useState<
    { uuid: string; uri: string; caption: string; userMediaId?: number }[]
  >(
    initialPhotos.map(
      (item: {
        uri: string;
        caption: string;
        userMediaId?: number;
        uuid: string;
      }) => ({
        uuid: item.uuid,
        uri: item.uri,
        caption: item.caption,
        userMediaId: item.userMediaId,
      })
    )
  );

  const [selectedIndex, setSelectedIndex] = useState(initialSelectedIndex ?? 0);
  const [aiEnabled, setAiEnabled] = useState(false);
  const currentPhoto = selectedPhotos[selectedIndex];

  //TODO: remove this
  useEffect(() => {
    setAiEnabled(false);
  }, []);

  const [photoCaptions, setPhotoCaptions] = useState<Map<string, string[]>>(
    new Map()
  );

  const [captionRetryCount, setCaptionRetryCount] = useState<
    Map<string, number>
  >(new Map());

  const [currentPhotoCaptionIndex, setCurrentPhotoCaptionIndex] = useState<
    Map<string, number>
  >(new Map());

  const sharedActiveIndex = useSharedValue(0);

  useEffect(() => {
    const initialCaptions = new Map<string, string[]>();
    const initialIndices = new Map<string, number>();
    selectedPhotos.forEach((photo) => {
      initialCaptions.set(photo.uuid, [photo.caption || '']);
      initialIndices.set(photo.uuid, 0);
    });
    setPhotoCaptions(initialCaptions);
    setCurrentPhotoCaptionIndex(initialIndices);
  }, [selectedPhotos]);

  // update caption list when photo changes or when new captions are added
  useEffect(() => {
    const currentPhoto = selectedPhotos[selectedIndex];
    if (!currentPhoto) return;

    const captions = photoCaptions.get(currentPhoto.uuid) || [''];

    setCaptionList(captions);
  }, [photoCaptions, selectedIndex, selectedPhotos]);

  // Scroll to correct caption index when photo changes
  useEffect(() => {
    const currentPhoto = selectedPhotos[selectedIndex];
    if (!currentPhoto) return;

    const captionIdx = currentPhotoCaptionIndex.get(currentPhoto.uuid) || 0;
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

  const { isAiProfileLifetime } = useAiProfileFeatureStatus();
  const { data: userDetails } = useUserDetailsQuery({});
  const trackEvent = useCallback(
    (eventName: string, properties?: Record<string, unknown>) => {
      const defaultProperties = {
        flow,
        is_ai_for_profile_purchased: isAiProfileLifetime ? 'yes' : 'no',
        is_profile_verified:
          userDetails?.verificationState === 'VERIFIED' ? 'yes' : 'no',
        // is_ai_for_profile_used (yes / no)
      };
      AnalyticsManager.logEvent({
        eventType: EventEnum.PickingYourPhotos,
        eventName: eventName,
        properties: {
          ...defaultProperties,
          ...(properties || {}),
        },
      });
    },
    [isAiProfileLifetime, userDetails?.verificationState, flow]
  );

  const handleSave = useCallback(() => {
    trackEvent('Save Caption');
    onSave(
      selectedPhotos.map(({ uri, caption, userMediaId, uuid }) => ({
        uri,
        caption: caption.trim(),
        userMediaId,
        uuid,
      }))
    );
    navigation.goBack();
  }, [navigation, onSave, selectedPhotos, trackEvent]);

  const handleUpdateCaption = useCallback(
    (text: string) => {
      setSelectedPhotos((prev) => {
        const newPhotos = [...prev];
        if (newPhotos[selectedIndex]) {
          newPhotos[selectedIndex] = {
            ...newPhotos[selectedIndex],
            caption: text,
          };
        }
        return newPhotos;
      });
    },
    [selectedIndex]
  );

  const handleDeletePhoto = useCallback(
    (index: number) => {
      Keyboard.dismiss();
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
    trackEvent('Use AI', {
      // is_ai_for_profile_used (yes / no)
      // flow: gallery / camera / ai_photo_picker
    });
    const currentPhoto = selectedPhotos[selectedIndex];
    if (!currentPhoto) return;

    const retryCount = captionRetryCount.get(currentPhoto.uuid) || 0;
    const captions = photoCaptions.get(currentPhoto.uuid) || [];

    // Max 3 retries (0, 1, 2)
    if (retryCount >= 2 || captions.length >= 3) return;

    const newRetryCount = retryCount + 1;
    setCaptionRetryCount((prev) => {
      const newMap = new Map(prev);
      newMap.set(currentPhoto.uuid, newRetryCount);
      return newMap;
    });

    // Add a new AI-generated caption (for now, placeholder)
    // const newCaption =   `AI generated caption ${newRetryCount + 1} for this photo`, // TODO: Replace with actual AI API cal;

    // setPhotoCaptions((prev) => {
    //   newMap.set(currentPhoto.uuid, [...prev, newCaption]);
    //   return newMap;
    // });

    // Update current caption index to show the new caption
    // setCurrentPhotoCaptionIndex((prev) => {
    //   const newMap = new Map(prev);
    //   newMap.set(currentPhoto.uuid, newRetryCount);
    //   return newMap;
    // });

    // Scroll to the new caption
    // setTimeout(() => {
    //   flatListRef.current?.scrollToIndex({
    //     index: newRetryCount,
    //     animated: true,
    //   });
    // }, 100);
  }, [
    captionRetryCount,
    photoCaptions,
    selectedIndex,
    selectedPhotos,
    trackEvent,
  ]);

  const handleTickPress = useCallback(() => {
    // Move to next photo if available
    if (selectedIndex < selectedPhotos.length - 1) {
      setSelectedIndex(selectedIndex + 1);
    } else {
      // If it's the last photo, save changes
      handleSave();
    }
  }, [handleSave, selectedIndex, selectedPhotos.length]);

  // const {
  //   // data: aiGeneratedData,
  //   isFetching,
  //   // refetchWithParams,
  // } = useGetAIComplimentQuery({
  //   otherUserId: -1,
  //   enabled: true,
  //   // enabled: showAICompliment && fromAICompliment,
  // });
  const flatListRef = useRef<FlatList>(null);
  const [captionList, setCaptionList] = useState<string[]>([
    initialPhotos[0]?.caption ?? '',
  ]);

  const inputRefs = useRef<Array<TextInput | null>>([]);
  // Store current text values in ref to avoid re-renders
  const currentTextValues = useRef<Map<string, string>>(new Map());

  // Sync TextInput values via ref to avoid remounting on photo change
  useEffect(() => {
    inputRefs.current.forEach((ref, index) => {
      if (ref && selectedPhotos[selectedIndex]) {
        const photo = selectedPhotos[selectedIndex];
        const photoKey = `${photo.uuid}-${index}`;
        const text =
          currentTextValues.current.get(photoKey) ?? captionList[index] ?? '';
        ref.setNativeProps({ text });
      }
    });
  }, [selectedIndex, captionList, selectedPhotos]);

  const changeIndex = useCallback(
    (index: number) => {
      const currentPhoto = selectedPhotos[selectedIndex];
      if (!currentPhoto) return;

      setCurrentPhotoCaptionIndex((prev) => {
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

      const currentIdx = currentPhotoCaptionIndex.get(currentPhoto.uuid) || 0;
      if (index !== currentIdx) {
        setCurrentPhotoCaptionIndex((prev) => {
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

    const currentIdx = currentPhotoCaptionIndex.get(currentPhoto.uuid) || 0;
    const length = captionList[currentIdx]?.length ?? 0;
    return {
      messageLength: length,
      showLimitText: length >= CAPTION_MAX_LENGTH - 50,
    };
  }, [captionList, currentPhotoCaptionIndex, selectedIndex, selectedPhotos]);

  const shouldShowRetry = useMemo(() => {
    if (!aiEnabled) return false;
    const currentPhoto = selectedPhotos[selectedIndex];
    if (!currentPhoto) return false;
    const retryCount = captionRetryCount.get(currentPhoto.uuid) || 0;
    // return retryCount < 2 && !isFetching;
    return retryCount < 2;
  }, [aiEnabled, captionRetryCount, selectedIndex, selectedPhotos]);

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

    // Store in ref for immediate access without re-render
    const key = `${currentPhoto.uuid}-${index}`;
    currentTextValues.current.set(key, newMessage);

    // Debounce the actual state update to prevent flickering
    debouncedSetCompliment(newMessage);
  };

  const setInputRef = (index: number) => (ref: TextInput | null) => {
    inputRefs.current[index] = ref;
  };

  const renderItem = ({ item, index }: { item: string; index: number }) => {
    const dynamicHeight = inputHeights[index] ?? 44;
    const stableKey = `caption-input-${index}`;
    const currentValue =
      currentTextValues.current.get(`${currentPhoto?.uuid}-${index}`) ?? item;

    return (
      <View style={styles.textInputWrapper}>
        <TextInput
          key={stableKey}
          ref={setInputRef(index)}
          autoFocus
          multiline
          defaultValue={currentValue}
          maxLength={CAPTION_MAX_LENGTH}
          numberOfLines={8}
          placeholder={`Caption this photo`}
          placeholderTextColor={colors.typography.onyx}
          style={[
            styles.input,
            {
              paddingRight: showLimitText ? 34 : 0,
              minHeight: dynamicHeight,
              opacity: 1,
            },
          ]}
          onChangeText={(text) => handleEditMessage(index, text)}
          onContentSizeChange={(e) =>
            handleContentSizeChange(index, e.nativeEvent.contentSize.height)
          }
        />
        {/* <Show when={isFetching}>
          <AnimatedLottieView
            autoPlay
            cacheComposition
            loop
            source={require('@lottie/match-recommendation/ai-text-shimmer.json')}
            style={styles.shimmerLottie}
          />
        </Show> */}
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

  // Use useEffect instead of synchronous sync to avoid race conditions
  useEffect(() => {
    if (isLoading) return;
    const newPositions = Object.assign(
      {},
      ...finalSetOfImages.map((child, index) => ({ [child.uuid]: index }))
    );
    // Use Object.assign to update the existing shared value object to avoid losing references
    positions.value = newPositions;
    initialPositionRef.current = newPositions;
  }, [finalSetOfImages, isLoading, positions]);

  const renderCards = finalSetOfImages.map((photo, index) => {
    const isPlaceholder = photo.uri === '';
    const thumbnailWrapperStyle = [
      styles.thumbnailWrapper,
      isPlaceholder && {
        borderWidth: 1.2,
        borderColor: colors.typography.onyx,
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
          when={!isPlaceholder}
          fallback={
            <PlusIcon color={colors.common.white} size={20} strokeWidth={1.2} />
          }
        >
          <FastImage
            source={{ uri: photo.uri }}
            style={[
              styles.thumbnail,
              selectedIndex === index && styles.selectedThumbnail,
            ]}
          />
          {selectedIndex === index ? (
            <View
              style={{
                ...StyleSheet.absoluteFillObject,
                backgroundColor: colors.common.black + convertBase100ToHex(40),
              }}
            />
          ) : null}
          {index !== 0 && (
            <Pressable
              style={styles.deleteBadge}
              onPress={() => !isPlaceholder && setSelectedIndex(index)}
            >
              <Pressable onPress={() => handleDeletePhoto(index)}>
                <DeleteIcon
                  color={colors.common.white}
                  fillColor={colors.common.transparent}
                  size={20}
                />
              </Pressable>
            </Pressable>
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
            keyboardShouldPersistTaps="handled"
            positions={positions}
            onDragEnd={shuffleImages}
            onActivated={() =>
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium)
            }
          >
            {renderCards}
          </SortableList>
        </View>
        <Pressable style={styles.previewContainer} onPress={Keyboard.dismiss}>
          <FastImage
            resizeMode="contain"
            source={{ uri: currentPhoto?.uri }}
            style={styles.previewImage}
          />
        </Pressable>
        <View style={styles.captionContainer}>
          <FlatList
            ref={flatListRef}
            horizontal
            pagingEnabled
            data={captionList}
            extraData={currentPhotoCaptionIndex}
            keyExtractor={(_, index) => index.toString()}
            keyboardShouldPersistTaps="handled"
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
                      (currentPhotoCaptionIndex.get(currentPhoto?.uuid || '') ||
                        0) > 0
                        ? colors.primary.yaleBlue
                        : colors.divider.dividerBlueDiv
                    }
                  />
                </Pressable>
                <StyledText variant="b2-m">{`${
                  (currentPhotoCaptionIndex.get(currentPhoto?.uuid || '') ||
                    0) + 1
                }/${captionList.length}`}</StyledText>
                <Pressable
                  style={styles.rightArrow}
                  onPress={onPressRightArrow}
                >
                  <ForwardIcon
                    size={14}
                    color={
                      (currentPhotoCaptionIndex.get(currentPhoto?.uuid || '') ||
                        0) <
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
            <Show when={aiEnabled}>
              <View style={styles.pageIndicator}>
                <Pressable
                  style={styles.prevNextWrap}
                  disabled={
                    currentPhotoCaptionIndex.get(currentPhoto?.uuid || '') ===
                      0 || selectedPhotos.length === 0
                  }
                  onPress={handlePrev}
                >
                  <BackIcon
                    size={12}
                    color={
                      currentPhotoCaptionIndex.get(currentPhoto?.uuid || '') ===
                      0
                        ? colors.typography.onyx
                        : colors.common.white
                    }
                  />
                </Pressable>
                <StyledText style={styles.pageIndicatorText} variant="b2-m">
                  {(currentPhotoCaptionIndex.get(currentPhoto?.uuid || '') ??
                    0) + 1}
                  /{captionList.length}
                </StyledText>
                <Pressable
                  style={styles.prevNextWrap}
                  disabled={
                    currentPhotoCaptionIndex.get(currentPhoto?.uuid || '') ===
                      captionList.length - 1 || selectedPhotos.length === 0
                  }
                  onPress={handleNext}
                >
                  <ForwardIcon
                    size={12}
                    color={
                      currentPhotoCaptionIndex.get(currentPhoto?.uuid || '') ===
                      captionList.length - 1
                        ? colors.typography.onyx
                        : colors.common.white
                    }
                  />
                </Pressable>
              </View>
            </Show>
            <View style={styles.actionButtons}>
              <Show when={shouldShowRetry}>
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
                {/* <Show when={!isFetching}>
                  <View style={styles.divider} />
                </Show> */}
              </Show>
              <TopNavIconButton
                withBackground
                size="sm"
                icon={
                  <TickIcon
                    size={12}
                    color={
                      currentPhoto.caption.trim().length > 3
                        ? colors.primary.blueShadesBlue_3
                        : colors.typography.blueDisabled
                    }
                  />
                }
                onPress={handleTickPress}
              />
            </View>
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
