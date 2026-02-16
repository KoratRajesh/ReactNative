import * as Haptics from 'expo-haptics';
import * as FileSystem from 'expo-file-system';
import {
  BackIcon,
  BackWithShaftIcon,
  BotIcon,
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
  Modal,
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
import {
  QueryKeyGenerator,
  areObjectsEqual,
  convertBase100ToHex,
  debounce,
} from '@utils';
import { Positions } from '@components/shared/SortableList/config';
import { AnalyticsManager, EventEnum } from '@managers';
import {
  useAiProfileFeatureStatus,
  useGeneratePhotoCaptionsMutation,
  useUserDetailsQuery,
} from '@hooks';
import { SaveYourChangesModal } from './components';
import AnimatedLottieView from 'lottie-react-native';
import { useQueryClient } from '@tanstack/react-query';

const CAPTION_MAX_LENGTH = 120;
const disableTick = '#34373A';
const MAX_PHOTOS = 6;

const PhotoCaptionScreen = ({ navigation, route }: Props) => {
  const {
    flow,
    photos: initialPhotos,
    onSave,
    selectedIndex: initialSelectedIndex,
    isUpdate,
  } = route.params;
  const allowBackActionRef = useRef<boolean>(false);

  const { top } = useSafeAreaInsets();
  const wrapperStyle = {
    paddingTop: Math.max(top, dimensions[12]),
  };
  const { isAiProfileLifetime } = useAiProfileFeatureStatus();
  const { data: userDetails } = useUserDetailsQuery({});
  const queryClient = useQueryClient();

  const flatListRef = useRef<FlatList>(null);
  const [captionList, setCaptionList] = useState<string[]>([
    initialPhotos[0]?.caption ?? '',
  ]);
  const inputRefs = useRef<Array<TextInput | null>>([]);
  const currentTextValues = useRef<Map<string, string>>(new Map());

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

  useEffect(() => {
    setAiEnabled(isAiProfileLifetime);
  }, [isAiProfileLifetime]);

  const [photoCaptions, setPhotoCaptions] = useState<Map<string, string[]>>(
    new Map()
  );

  const [captionRetryCount, setCaptionRetryCount] = useState<
    Map<string, number>
  >(new Map());

  const [currentPhotoCaptionIndex, setCurrentPhotoCaptionIndex] = useState<
    Map<string, number>
  >(new Map());

  const { mutate: generateCaptionsMutation, isPending } =
    useGeneratePhotoCaptionsMutation({
      onSuccess: (captions) => {
        const photo = selectedPhotos[selectedIndex];
        if (!photo) return;

        const photoKey =
          photo.uri || photo.userMediaId?.toString() || photo.uuid;
        queryClient.setQueryData(
          QueryKeyGenerator.PhotoCaptions(photoKey),
          captions
        );

        // Populate the 3 AI captions for this photo
        setPhotoCaptions((prev) => {
          const newMap = new Map(prev);
          newMap.set(photo.uuid, captions);
          return newMap;
        });

        // Clear local edits and reset retry count for a fresh start
        captions.forEach((_, index) => {
          currentTextValues.current.delete(`${photo.uuid}-${index}`);
        });
        setCaptionRetryCount((prev) => {
          const newMap = new Map(prev);
          newMap.set(photo.uuid, 0);
          return newMap;
        });

        setCurrentPhotoCaptionIndex((prev) => {
          const newMap = new Map(prev);
          newMap.set(photo.uuid, 0);
          return newMap;
        });

        setTimeout(() => {
          flatListRef.current?.scrollToIndex({ index: 0, animated: true });
        }, 100);
      },
      onError: async (error, variables) => {
        let imageSize: number | undefined = undefined;
        const photoUri = variables.localPhoto;
        if (photoUri) {
          const info = await FileSystem.getInfoAsync(photoUri);
          if (info.exists) {
            imageSize = info.size;
          }
        }
        trackEvent('Generate Caption Failed', {
          error: JSON.stringify(error),
          imageSize: imageSize
            ? `${(imageSize / (1024 * 1024)).toFixed(2)} MB`
            : undefined,
          image_path: variables.photoUrl ?? variables.localPhoto ?? '',
        });
      },
    });

  const sharedActiveIndex = useSharedValue(0);
  useEffect(() => {
    const initialCaptions = new Map<string, string[]>();
    const initialIndices = new Map<string, number>();
    selectedPhotos.forEach((photo) => {
      const hasSavedCaption = photo.caption && photo.caption.trim().length > 0;
      const photoKey = photo.uri || photo.userMediaId?.toString() || photo.uuid;
      const cachedCaptions = queryClient.getQueryData<string[]>(
        QueryKeyGenerator.PhotoCaptions(photoKey)
      );
      if (hasSavedCaption) {
        initialCaptions.set(photo.uuid, [photo.caption]);
      } else if (cachedCaptions && cachedCaptions.length > 0) {
        initialCaptions.set(photo.uuid, cachedCaptions);
      } else {
        initialCaptions.set(photo.uuid, [photo.caption || '']);
      }
      initialIndices.set(photo.uuid, 0);
    });
    setPhotoCaptions(initialCaptions);
    setCurrentPhotoCaptionIndex(initialIndices);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedPhotos.length]);

  // update caption list when photo changes or when new captions are added
  useEffect(() => {
    const currentPhoto = selectedPhotos[selectedIndex];
    if (!currentPhoto) return;

    const allCaptions = photoCaptions.get(currentPhoto.uuid) || [''];
    const retryCount = captionRetryCount.get(currentPhoto.uuid) || 0;

    // Slice the list to only show up to current retry count
    const slicedCaptions =
      allCaptions.length > 1
        ? allCaptions.slice(0, retryCount + 1)
        : allCaptions;

    setCaptionList(slicedCaptions);
  }, [
    photoCaptions,
    selectedIndex,
    selectedPhotos,
    captionRetryCount,
    setCaptionList,
  ]);

  //scroll to correct caption index when photo changes
  useEffect(() => {
    const currentPhoto = selectedPhotos[selectedIndex];
    if (!currentPhoto) return;

    const captionIdx = currentPhotoCaptionIndex.get(currentPhoto.uuid) || 0;
    sharedActiveIndex.value = captionIdx;

    if (captionIdx < captionList.length) {
      setTimeout(() => {
        try {
          if (captionIdx < captionList.length) {
            flatListRef.current?.scrollToIndex({
              index: captionIdx,
              animated: false,
            });
          }
        } catch (error) {
          console.warn('Scroll to index failed:', error);
        }
      }, 100);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedIndex, captionList, currentPhotoCaptionIndex, sharedActiveIndex]);

  //sync caption from selected caption index back to selectedPhotos
  useEffect(() => {
    const currentPhoto = selectedPhotos[selectedIndex];
    if (!currentPhoto) return;
    const currentIdx = currentPhotoCaptionIndex.get(currentPhoto.uuid) || 0;
    const captions = photoCaptions.get(currentPhoto.uuid) || [];
    const selectedCaption = captions[currentIdx];

    if (
      selectedCaption !== undefined &&
      selectedCaption.trim() !== currentPhoto.caption.trim()
    ) {
      setSelectedPhotos((prev) => {
        const newPhotos = [...prev];
        const photoIndex = newPhotos.findIndex(
          (p) => p.uuid === currentPhoto.uuid
        );
        if (photoIndex !== -1) {
          newPhotos[photoIndex] = {
            ...newPhotos[photoIndex],
            caption: selectedCaption,
          };
        }
        return newPhotos;
      });
    }
  }, [currentPhotoCaptionIndex, selectedIndex, photoCaptions, selectedPhotos]);

  const trackEvent = useCallback(
    (eventName: string, properties?: Record<string, unknown>) => {
      const isAiUsed = Array.from(photoCaptions.values()).some(
        (captions) => captions.length > 1
      );
      const defaultProperties = {
        flow,
        is_ai_for_profile_purchased: isAiProfileLifetime ? 'yes' : 'no',
        is_profile_verified:
          userDetails?.verificationState === 'VERIFIED' ? 'yes' : 'no',
        is_ai_for_profile_used: isAiUsed ? 'yes' : 'no',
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
    [isAiProfileLifetime, userDetails?.verificationState, flow, photoCaptions]
  );

  const handleSave = useCallback(
    (options?: { openAddImage?: boolean }) => {
      trackEvent('Save Caption');
      allowBackActionRef.current = true;
      onSave(
        selectedPhotos.map(({ uri, caption, userMediaId, uuid }) => ({
          uri,
          caption: caption.trim(),
          userMediaId,
          uuid,
        })),
        options
      );
      navigation.goBack();
    },
    [navigation, onSave, selectedPhotos, trackEvent]
  );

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
      // cannot delete the first photo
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

  const [showSaveYourChangesModal, setShowSaveYourChangesModal] =
    useState(false);

  const hasChange = useMemo(() => {
    //1. has new photos (unsaved to BE)
    const hasNewPhotos = selectedPhotos.some((p) => p.userMediaId == null);

    // 2. changed anything after open screen
    const isDifferentFromInitial =
      selectedPhotos.length !== initialPhotos.length ||
      selectedPhotos.some((photo, index) => {
        const initial = initialPhotos[index];
        return (
          photo.userMediaId !== initial.userMediaId ||
          photo.uuid !== initial.uuid ||
          photo.caption.trim() !== (initial.caption || '').trim() ||
          photo.uri !== initial.uri
        );
      });

    // 3.added then removed new photos, returning to exactly the original uploaded set
    const uploadedInitial = initialPhotos.filter((p) => p.userMediaId != null);
    const isSameAsServerState =
      selectedPhotos.length === uploadedInitial.length &&
      selectedPhotos.every((photo, index) => {
        const initial = uploadedInitial[index];
        return (
          photo.userMediaId === initial.userMediaId &&
          photo.uuid === initial.uuid &&
          photo.caption.trim() === (initial.caption || '').trim() &&
          photo.uri === initial.uri
        );
      });

    if (isSameAsServerState) return false;

    return hasNewPhotos || isDifferentFromInitial;
  }, [selectedPhotos, initialPhotos]);

  useEffect(() => {
    const listener = navigation.addListener('beforeRemove', (e) => {
      if (!allowBackActionRef.current && hasChange) {
        e.preventDefault();
        setIsForAddImage(false);
        setShowSaveYourChangesModal(true);
      }
    });
    return listener;
  }, [hasChange, navigation, setShowSaveYourChangesModal]);

  const onPressNo = () => {
    setShowSaveYourChangesModal(false);
    allowBackActionRef.current = true;
    if (isForAddImage) {
      // open add image sheet without saving current changes
      onSave(initialPhotos, { openAddImage: true });
    }
    navigation.goBack();
  };
  const onPressYes = () => {
    setShowSaveYourChangesModal(false);
    allowBackActionRef.current = true;
    if (isForAddImage) {
      handleSave({ openAddImage: true });
    } else {
      handleSave();
    }
  };

  const onBackPress = useCallback(() => {
    //check any changes not yet in selectedPhotos
    const currentPhoto = selectedPhotos[selectedIndex];
    const currentCaptionIdx =
      currentPhotoCaptionIndex.get(currentPhoto?.uuid || '') || 0;
    const pendingText = currentTextValues.current.get(
      `${currentPhoto?.uuid}-${currentCaptionIdx}`
    );

    const hasPendingChange =
      pendingText !== undefined && pendingText.trim() !== currentPhoto?.caption;

    if ((hasChange || hasPendingChange) && !allowBackActionRef.current) {
      setIsForAddImage(false);
      setShowSaveYourChangesModal(true);
    } else {
      navigation.goBack();
    }
  }, [
    hasChange,
    navigation,
    setShowSaveYourChangesModal,
    selectedPhotos,
    selectedIndex,
    currentPhotoCaptionIndex,
  ]);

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
    (index: number, delay = 100) => {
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
        try {
          if (flatListRef.current && index >= 0 && index < captionList.length) {
            flatListRef.current?.scrollToIndex({
              index,
              animated: true,
            });
          }
        } catch (error) {
          console.warn('changeIndex scroll failed:', error);
        }
      }, delay);
    },
    [selectedIndex, selectedPhotos, sharedActiveIndex, captionList]
  );

  const handleNext = useCallback(() => {
    const index = sharedActiveIndex.value + 1;
    if (captionList.length > index) changeIndex(index);
  }, [captionList.length, changeIndex, sharedActiveIndex]);

  const handlePrev = useCallback(() => {
    const index = sharedActiveIndex.value - 1;
    if (index >= 0) changeIndex(index);
  }, [changeIndex, sharedActiveIndex]);

  const onSuccessAIPlans = (
    type: string,
    label: string,
    didBuyAnything?: boolean
  ) => {
    if (didBuyAnything && type === 'AI_PROFILE_ASSISTANT') {
      setAiEnabled(true);
    }
  };

  const { shouldShowRetry, showAiButton } = useMemo(() => {
    if (!aiEnabled) return { shouldShowRetry: false, showAiButton: true };
    const currentPhoto = selectedPhotos[selectedIndex];
    if (!currentPhoto) return { shouldShowRetry: false, showAiButton: false };

    const currentCaptions = photoCaptions.get(currentPhoto.uuid) || [];
    const retryCount = captionRetryCount.get(currentPhoto.uuid) || 0;
    // Don't use cachedCaptions here to decide 'Retry' state - treat session as fresh
    const isAiUsed = currentCaptions.length > 1;

    const hasMoreInState = currentCaptions.length > retryCount + 1;
    const isLimitReached = captionList.length >= 3;

    const canDoMore = hasMoreInState || retryCount < 2;

    const showAiButton =
      aiEnabled && !isPending && !isLimitReached && canDoMore;

    const shouldShowRetry = isAiUsed && showAiButton;

    return {
      shouldShowRetry,
      showAiButton,
    };
  }, [
    aiEnabled,
    captionRetryCount,
    selectedIndex,
    selectedPhotos,
    captionList,
    isPending,
    photoCaptions,
  ]);

  const handleRetryPress = useCallback(() => {
    trackEvent(shouldShowRetry ? 'Retry' : 'Use AI');
    if (!isAiProfileLifetime) {
      navigation.navigate('Monetization', {
        screen: 'AIPlansScreen',
        params: {
          groupType: 'AI_PROFILE_ASSISTANT',
          isSwipeable: false,
          source: 'Matchrec Success Nudge',
          onSuccess: onSuccessAIPlans,
        },
      });
      return;
    }
    const currentPhoto = selectedPhotos[selectedIndex];
    if (!currentPhoto) return;
    if (isPending) return;

    const currentRetryCount = captionRetryCount.get(currentPhoto.uuid) || 0;
    const currentCaptions = photoCaptions.get(currentPhoto.uuid) || [];
    const isAiUsedAlready = currentCaptions.length > 1;

    if (currentCaptions.length > currentRetryCount + 1) {
      const nextRetryCount = currentRetryCount + 1;
      setCaptionRetryCount((prev) => {
        const newMap = new Map(prev);
        newMap.set(currentPhoto.uuid, nextRetryCount);
        return newMap;
      });
      changeIndex(nextRetryCount, 500);
      return;
    }

    if (currentRetryCount >= 2) return;
    if (isAiUsedAlready) {
      setCaptionRetryCount((prev) => {
        const newMap = new Map(prev);
        newMap.set(currentPhoto.uuid, currentRetryCount + 1);
        return newMap;
      });
    }

    // Check if URI is actually a server URL (http/https) or a local file path
    const isServerUrl = currentPhoto.uri.startsWith('http');
    generateCaptionsMutation({
      localPhoto: isServerUrl ? undefined : currentPhoto.uri,
      photoUrl: isServerUrl ? currentPhoto.uri : undefined,
    });
  }, [
    captionRetryCount,
    generateCaptionsMutation,
    isPending,
    selectedIndex,
    selectedPhotos,
    trackEvent,
    photoCaptions,
    changeIndex,
    isAiProfileLifetime,
    navigation,
    shouldShowRetry,
  ]);

  const handleTickPress = useCallback(() => {
    // move to next photo if available
    if (selectedIndex < selectedPhotos.length - 1) {
      setSelectedIndex(selectedIndex + 1);
    } else {
      //if last photo, save changes
      handleSave();
    }
  }, [handleSave, selectedIndex, selectedPhotos.length]);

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
    if (newMessage.length >= CAPTION_MAX_LENGTH) {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    }
    const currentPhoto = selectedPhotos[selectedIndex];
    if (!currentPhoto) return;

    // store in ref for immediate access without re-render
    const key = `${currentPhoto.uuid}-${index}`;
    currentTextValues.current.set(key, newMessage);

    // instant sync to local state
    setCaptionList((prev) => {
      const newList = [...prev];
      newList[index] = newMessage;
      return newList;
    });

    // update captions for keep it in sync
    setPhotoCaptions((prev) => {
      const newMap = new Map(prev);
      const uuid = currentPhoto.uuid;
      const currentCaptions = newMap.get(uuid) || [];
      const newCaptions = [...currentCaptions];
      newCaptions[index] = newMessage;
      newMap.set(uuid, newCaptions);
      return newMap;
    });

    // debounce for prevent flickering
    debouncedSetCompliment(newMessage);
  };

  const setInputRef = (index: number) => (ref: TextInput | null) => {
    inputRefs.current[index] = ref;
  };

  const [isForAddImage, setIsForAddImage] = useState(false);
  useEffect(() => {
    const timer = setTimeout(() => {
      const currentCaptionIdx =
        currentPhotoCaptionIndex.get(currentPhoto?.uuid || '') || 0;
      inputRefs.current[currentCaptionIdx]?.focus();
    }, 500);
    return () => clearTimeout(timer);
  }, [selectedIndex, currentPhoto?.uuid, currentPhotoCaptionIndex]);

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
          multiline
          defaultValue={currentValue}
          maxLength={isPending ? 0 : CAPTION_MAX_LENGTH}
          numberOfLines={8}
          placeholder={`Caption this photo`}
          placeholderTextColor={colors.typography.onyx}
          submitBehavior="blurAndSubmit"
          textAlignVertical="top"
          style={[
            styles.input,
            {
              opacity: isPending ? 0 : 1,
              minHeight: isPending ? 46 : dynamicHeight,
              paddingRight: showLimitText ? 34 : 0,
            },
          ]}
          onChangeText={(text) => handleEditMessage(index, text)}
          onContentSizeChange={(e) =>
            handleContentSizeChange(index, e.nativeEvent.contentSize.height)
          }
        />
        <Show when={isPending}>
          <AnimatedLottieView
            autoPlay
            cacheComposition
            loop
            resizeMode="contain"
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
    while (selectedPhotosArray.length < MAX_PHOTOS) {
      selectedPhotosArray.push({
        uuid: `placeholder-${selectedPhotosArray.length}`,
        uri: '',
        caption: '',
      });
    }
    return selectedPhotosArray;
  }, [selectedPhotos]);

  const initialPositionsValue = useMemo(
    () =>
      Object.assign(
        {},
        ...finalSetOfImages.map((child, index) => ({ [child.uuid]: index }))
      ),
    [finalSetOfImages]
  );

  const positions = useSharedValue<Positions>(initialPositionsValue);
  const initialPositionRef = useRef<Positions>(initialPositionsValue);
  const isLoading = false;

  useEffect(() => {
    if (isLoading) return;
    const newPositions = Object.assign(
      {},
      ...finalSetOfImages.map((child, index) => ({ [child.uuid]: index }))
    );
    positions.value = newPositions;
    initialPositionRef.current = newPositions;
  }, [finalSetOfImages, isLoading, positions]);

  const onPressAddImage = () => {
    setIsForAddImage(true);
    if (hasChange) {
      setShowSaveYourChangesModal(true);
    } else {
      onSave(selectedPhotos, { openAddImage: true });
      navigation.goBack();
    }
  };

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
        onPress={() =>
          isPending
            ? undefined
            : isPlaceholder
            ? onPressAddImage()
            : setSelectedIndex(index)
        }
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
          {!isPlaceholder && index !== 0 && selectedIndex === index && (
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
    <>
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
          <Show when={!isUpdate}>
            <View style={styles.miniView}>
              <SortableList
                cardAspectRatio={1}
                cardInRow={MAX_PHOTOS}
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
          </Show>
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
              onScrollToIndexFailed={(info) => {
                setTimeout(() => {
                  try {
                    if (info.index < captionList.length) {
                      flatListRef.current?.scrollToIndex({
                        index: info.index,
                        animated: false,
                      });
                    }
                  } catch (e) {
                    console.warn('onScrollToIndexFailed fallback failed', e);
                  }
                }, 100);
              }}
            />
            {!isPending && showLimitText ? (
              <StyledText style={styles.remainingCount} variant="b2-m">
                {CAPTION_MAX_LENGTH - messageLength}
              </StyledText>
            ) : null}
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
                        currentPhotoCaptionIndex.get(
                          currentPhoto?.uuid || ''
                        ) === 0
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
                        currentPhotoCaptionIndex.get(
                          currentPhoto?.uuid || ''
                        ) ===
                        captionList.length - 1
                          ? colors.typography.onyx
                          : colors.common.white
                      }
                    />
                  </Pressable>
                </View>
              </Show>
              <View style={styles.actionButtons}>
                <Show when={showAiButton}>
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
                      {shouldShowRetry ? (
                        <ReloadIcon color={colors.common.white} size={12} />
                      ) : (
                        <BotIcon
                          color={colors.typography.blueDisabled}
                          size={16}
                        />
                      )}
                      <StyledText
                        style={{ color: colors.typography.blueDisabled }}
                        variant="b2-m"
                      >
                        {shouldShowRetry ? 'Retry' : 'Use AI'}
                      </StyledText>
                    </View>
                  </Pressable>
                  <View style={styles.divider} />
                </Show>
                <TopNavIconButton
                  hideBorder
                  withBackground
                  size="sm"
                  bgColor={
                    messageLength > 0
                      ? colors.common.white
                      : colors.typography.onyx
                  }
                  icon={
                    <TickIcon
                      size={12}
                      color={
                        messageLength > 0
                          ? colors.primary.blueShadesBlue_3
                          : disableTick
                      }
                    />
                  }
                  pressedBg={
                    messageLength > 0 ? undefined : colors.typography.onyx
                  }
                  onPress={messageLength > 0 ? handleTickPress : undefined}
                />
              </View>
            </View>
          </View>
        </KeyboardAdjustableFrame>
      </View>
      <Modal
        statusBarTranslucent
        transparent
        animationType="fade"
        visible={showSaveYourChangesModal}
      >
        <SaveYourChangesModal
          isForAddImage={isForAddImage}
          onPressNo={onPressNo}
          onPressYes={onPressYes}
          onTapClose={() => setShowSaveYourChangesModal(false)}
        />
      </Modal>
    </>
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
