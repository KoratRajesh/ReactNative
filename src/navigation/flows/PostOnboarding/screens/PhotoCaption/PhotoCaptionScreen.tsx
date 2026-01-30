import {
  BackIcon,
  BackWithShaftIcon,
  DeleteIcon,
  ForwardIcon,
  ReloadIcon,
  Show,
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
import { debounce } from '@utils';

const COMPLIMENT_MAX_LENGTH = 120;
const PhotoCaptionScreen = ({ navigation, route }: Props) => {
  const { photos: initialPhotos, onSave } = route.params;

  const { top } = useSafeAreaInsets();
  const wrapperStyle = {
    paddingTop: Math.max(top, dimensions[12]),
  };

  const [photos, setPhotos] = useState<{ uri: string; caption: string }[]>(
    initialPhotos.map((uri: string) => ({ uri, caption: '' }))
  );

  const [selectedIndex, setSelectedIndex] = useState(0);
  const [currentCaptionIndex, setCurrentCaptionIndex] = useState(0);
  const currentPhoto = photos[selectedIndex];

  const handleSave = useCallback(() => {
    onSave(photos);
    navigation.goBack();
  }, [navigation, onSave, photos]);

  const handleUpdateCaption = useCallback(
    (text: string) => {
      const newPhotos = [...photos];
      newPhotos[selectedIndex].caption = text;
      setPhotos(newPhotos);
    },
    [photos, selectedIndex]
  );
  const [retryCount, setRetryCount] = useState(0);

  const handleDeletePhoto = useCallback(
    (index: number) => {
      if (photos.length === 1) {
        return;
      }
      const newPhotos = photos.filter((_, i) => i !== index);
      setPhotos(newPhotos);
      if (selectedIndex >= newPhotos.length) {
        setSelectedIndex(Math.max(0, newPhotos.length - 1));
      }
    },
    [photos, selectedIndex]
  );

  const handleNext = useCallback(() => {
    if (selectedIndex < photos.length - 1) {
      setSelectedIndex(selectedIndex + 1);
    }
  }, [photos.length, selectedIndex]);

  const handlePrev = useCallback(() => {
    if (selectedIndex > 0) {
      setSelectedIndex(selectedIndex - 1);
    }
  }, [selectedIndex]);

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
    setRetryCount((prev) => prev + 1);
    // handleRetry();
  }, []);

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
  const [complimentList, setComplimentList] = useState<string[]>(['']);
  const sharedActiveIndex = useSharedValue(0);

  const changeIndex = (index: number) => {
    setCurrentCaptionIndex(index);
    setTimeout(() => {
      flatListRef.current?.scrollToIndex({
        index,
        animated: true,
      });
    }, 100);
  };

  const onPressLeftArrow = () => {
    const index = sharedActiveIndex.value - 1;
    if (index >= 0) changeIndex(index);
  };

  const onPressRightArrow = () => {
    const index = sharedActiveIndex.value + 1;
    if (complimentList.length > index) changeIndex(index);
  };
  const viewabilityConfig = { viewAreaCoveragePercentThreshold: 88 };
  const onViewableItemsChanged = useRef(({ viewableItems }) => {
    if (viewableItems.length > 0) {
      const index = viewableItems[0].index ?? 0;
      sharedActiveIndex.value = index;
      if (index !== currentCaptionIndex) {
        setCurrentCaptionIndex(index);
      }
    }
  }).current;

  const { messageLength, showLimitText } = useMemo(() => {
    const length = complimentList[currentCaptionIndex]?.length ?? 0;
    return {
      messageLength: length,
      showLimitText: length >= COMPLIMENT_MAX_LENGTH - 50,
    };
  }, [complimentList, currentCaptionIndex]);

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
    setComplimentList((prev) =>
      prev.map((item, i) => (i === index ? newMessage : item))
    );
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
          maxLength={isFetching ? 0 : COMPLIMENT_MAX_LENGTH}
          numberOfLines={8}
          placeholder={`Say something nice :)`}
          placeholderTextColor={colors.typography.tDisabled}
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

  return (
    <View style={[styles.container, wrapperStyle]}>
      <KeyboardAdjustableFrame
        style={{
          marginBottom: keyboardHeight > 0 ? 8 : 36,
        }}
      >
        <HeaderView
          title={`Photos ${selectedIndex + 1}/${photos.length}`}
          onBackPress={onBackPress}
          onSavePress={handleSavePress}
        />
        <FlatList
          horizontal
          contentContainerStyle={styles.thumbnailList}
          data={photos}
          keyExtractor={(item, index) => `${item.uri}-${index}`}
          showsHorizontalScrollIndicator={false}
          renderItem={({ item, index }) => (
            <Pressable
              style={styles.thumbnailWrapper}
              onPress={() => setSelectedIndex(index)}
            >
              <FastImage
                source={{ uri: item.uri }}
                style={[
                  styles.thumbnail,
                  selectedIndex === index && styles.selectedThumbnail,
                ]}
              />
              {selectedIndex === index && (
                <View style={styles.deleteBadge}>
                  <Pressable onPress={() => handleDeletePhoto(index)}>
                    <DeleteIcon color={colors.common.white} size={20} />
                  </Pressable>
                </View>
              )}
            </Pressable>
          )}
        />
        <View style={styles.previewContainer}>
          <FastImage
            resizeMode="contain"
            source={{ uri: currentPhoto?.uri }}
            style={styles.previewImage}
          />
        </View>
        <FlatList
          ref={flatListRef}
          horizontal
          pagingEnabled
          data={complimentList}
          extraData={currentCaptionIndex}
          keyExtractor={(_, index) => index.toString()}
          renderItem={renderItem}
          showsHorizontalScrollIndicator={false}
          viewabilityConfig={viewabilityConfig}
          onViewableItemsChanged={onViewableItemsChanged}
        />
        {showLimitText ? (
          <StyledText style={styles.remainingCount} variant="b2-m">
            {COMPLIMENT_MAX_LENGTH - messageLength}
          </StyledText>
        ) : null}
        <View style={styles.captionContainer}>
          <TextInput
            multiline
            maxLength={200}
            placeholder="Write a caption..."
            placeholderTextColor={colors.typography.tDisabled}
            style={styles.input}
            value={currentPhoto?.caption}
            onChangeText={handleUpdateCaption}
          />
          <View style={styles.pageInfoWrap}>
            <Show fallback={<View />} when={complimentList.length > 1}>
              <View style={styles.pageInfoInside}>
                <Pressable style={styles.leftArrow} onPress={onPressLeftArrow}>
                  <ForwardIcon
                    size={14}
                    color={
                      currentCaptionIndex > 0
                        ? colors.primary.yaleBlue
                        : colors.divider.dividerBlueDiv
                    }
                  />
                </Pressable>
                <StyledText variant="b2-m">{`${currentCaptionIndex + 1}/${
                  complimentList.length
                }`}</StyledText>
                <Pressable
                  style={styles.rightArrow}
                  onPress={onPressRightArrow}
                >
                  <ForwardIcon
                    size={14}
                    color={
                      currentCaptionIndex < complimentList.length - 1
                        ? colors.primary.yaleBlue
                        : colors.divider.dividerBlueDiv
                    }
                  />
                </Pressable>
              </View>
            </Show>
            <Show when={retryCount < 2 && !isFetching}>
              <Pressable style={styles.retryButton} onPress={handleRetryPress}>
                <ReloadIcon color={colors.primary.yaleBlue} size={12} />
                <StyledText
                  style={{ color: colors.primary.yaleBlue }}
                  variant="b2-m"
                >
                  Retry
                </StyledText>
              </Pressable>
            </Show>
          </View>
          <View style={styles.controlsRow}>
            <View style={styles.pageIndicator}>
              <Pressable
                disabled={selectedIndex === 0 || photos.length === 0}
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
              <StyledText style={{ color: colors.common.white }} variant="b2-m">
                {selectedIndex + 1}/{photos.length}
              </StyledText>
              <Pressable
                disabled={selectedIndex === photos.length - 1}
                style={styles.chevron}
                onPress={handleNext}
              >
                <ForwardIcon
                  size={12}
                  color={
                    selectedIndex === photos.length - 1
                      ? colors.typography.onyx
                      : colors.common.white
                  }
                />
              </Pressable>
            </View>
            <View style={styles.actionButtons}>
              <Pressable style={styles.retryButton} onPress={handleRetryPress}>
                <View
                  style={{ alignItems: 'center', flexDirection: 'row', gap: 4 }}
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
