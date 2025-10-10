import * as Haptics from 'expo-haptics';
import * as MediaLibrary from 'expo-media-library';

import { AnalyticsManager, EventEnum } from '@managers';
import {
  AppState,
  AppStateStatus,
  Linking,
  Pressable,
  View,
} from 'react-native';
import {
  BaseButton,
  BottomSheetProvider,
  CrossIcon,
  ForwardIcon,
  Show,
  StyledText,
} from '@components';
import { GalleryMediaItem, useAlbumMediaQuery } from '@hooks';
import { SaveFormat, manipulateAsync } from 'expo-image-manipulator';
import { colors, dimensions, gridSystem } from '@foundation';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useNavigation, useRoute } from '@react-navigation/native';

import { CroppedData } from './Components/CropperComponent/types';
import { CropperComponent } from './Components/CropperComponent';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { MediaBottomSheet } from './Components';
import Toast from 'react-native-toast-message';
import ViewShot from 'react-native-view-shot';
// import { getMediaPermissionStatus } from '@utils';
import styles from './styles';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Dimensions } from 'react-native';

export type Props = {
  maxLimit: number;
};

type SelectedGalleryMediaItem = GalleryMediaItem & {
  croppedURI?: string;
  translateX?: number;
  translateY?: number;
  scale?: number;
  cropArea?: {
    x: number;
    y: number;
    width: number;
    height: number;
  };
};
const WIDTH = gridSystem.nestedGrid.getWidthByColumns(6) - 20;
const HEIGHT = ((gridSystem.nestedGrid.getWidthByColumns(6) - 20) * 4) / 3;
const BOTTOM_SHEET_HEADER_HEIGHT = 116;

const MediaPicker = () => {
  const route = useRoute();
  const navigation = useNavigation();
  const { bottom, top } = useSafeAreaInsets();

  // Route params
  const maxLimit = route.params!['maxLimit'];
  const onSelectImages = route.params!['onSelectPhotos'];
  const isOnboarding = route.params!['isOnboarding'];
  const freestyleCrop = route.params?.['freestyleCrop'] ?? false;

  // State
  const [isPermissionAllowed, setIsPermissionAllowed] = useState(false);
  const [selectedAlbum, setSelectedAlbum] = useState<string>('Recents');
  const [selectedItems, setSelectedItems] = useState<
    SelectedGalleryMediaItem[]
  >([]);
  const [selectedItem, setSelectedItem] = useState<
    SelectedGalleryMediaItem | undefined
  >();

  // Refs
  const getAlbumCountRef = useRef(0);
  const viewShotRef = useRef<ViewShot>(null!);
  const translationXRef = useRef<number>(0);
  const translationYRef = useRef<number>(0);
  const scaleRef = useRef(1);
  const oldAppState = useRef(AppState.currentState);

  const { data, fetchNextPage, isFetchingNextPage, refetch } =
    useAlbumMediaQuery({
      album: selectedAlbum,
    });

  const assets = useMemo(() => {
    if (!data?.pages) return [];

    const recentPages = data.pages;
    const allAssets = recentPages.flatMap((page) => page.assets);

    return allAssets;
  }, [data?.pages]);

  useEffect(() => {
    if (selectedAlbum === 'Recents') {
      refetch();
    }
  }, [refetch, selectedAlbum]);

  const isFetched = useMemo(() => assets.length > 0, [assets.length]);

  const requestPermission = useCallback(async (): Promise<boolean> => {
    try {
      const res = await MediaLibrary.getPermissionsAsync(false, ['photo']);
      let status = res.granted || res.accessPrivileges === 'limited';

      if (!status && res.canAskAgain) {
        const response = await MediaLibrary.requestPermissionsAsync(false, [
          'photo',
        ]);
        status = response.granted || response.accessPrivileges === 'limited';
      }

      return status;
    } catch (e) {
      console.log('Permission error:', e);
      return false;
    }
  }, []);

  const checkAppState = useCallback(
    async (appStatus: AppStateStatus) => {
      if (appStatus === 'active' && oldAppState.current !== 'active') {
        const hasPermission = await requestPermission();
        setIsPermissionAllowed(hasPermission);

        if (hasPermission && !isFetched) {
          refetch();
        }
      }
      oldAppState.current = appStatus;
    },
    [requestPermission, isFetched, refetch]
  );

  const getAlbum = useCallback(async () => {
    if (getAlbumCountRef.current > 0) return;

    getAlbumCountRef.current++;
    const hasPermission = await requestPermission();
    setIsPermissionAllowed(hasPermission);
  }, [requestPermission]);

  const handleAllowAccess = useCallback(async () => {
    AnalyticsManager.logEvent({
      eventType: isOnboarding
        ? EventEnum.OnboardingPictures
        : EventEnum.EditProfilePictures,
      eventName: 'Media Picker - Allow Access',
    });

    const response = await MediaLibrary.getPermissionsAsync(false, ['photo']);
    if (!response.granted) {
      await Linking.openSettings();
    }
  }, [isOnboarding]);

  useEffect(() => {
    const unsubscribe = AppState.addEventListener('change', checkAppState);
    return () => unsubscribe.remove();
  }, [checkAppState]);

  const wrapperStyle = useMemo(
    () => ({
      paddingBottom: Math.max(dimensions[10], bottom),
      paddingTop: Math.max(top, dimensions[14]),
    }),
    [bottom, top]
  );
  // useRefreshOnScreenFocus(getAlbum);

  useEffect(() => {
    getAlbum();
  }, [getAlbum]);

  const isAutoSelectFirstPhoto = useRef(false);
  const [placeholderItem, setPlaceholderItem] = useState<
    | {
        uri?: string;
        height?: number;
        width?: number;
      }
    | undefined
  >();
  useEffect(() => {
    if (!isAutoSelectFirstPhoto.current && assets.length) {
      const [firstImage] = assets;
      setPlaceholderItem({
        uri: firstImage.uri,
        height: firstImage.height,
        width: firstImage.width,
      });
      isAutoSelectFirstPhoto.current = true;
    }
  }, [assets]);

  // Calculate dynamic dimensions for freestyle crop
  const cropperDimensions = useMemo(() => {
    if (!freestyleCrop) {
      return { width: WIDTH, height: HEIGHT };
    }

    const screenHeight = Dimensions.get('screen').height;
    const topPadding = Math.max(top, dimensions[14]);
    const bottomPadding = Math.max(dimensions[10], bottom);
    const availableHeight =
      screenHeight -
      topPadding -
      BOTTOM_SHEET_HEADER_HEIGHT -
      bottomPadding -
      dimensions[3]; // Extra margin for safety
    const availableWidth = WIDTH;

    const currentImage = selectedItem || placeholderItem;
    if (!currentImage?.width || !currentImage?.height) {
      return { width: availableWidth, height: availableHeight };
    }

    const imageAspectRatio = currentImage.width / currentImage.height;
    const availableAspectRatio = availableWidth / availableHeight;

    let cropperWidth: number;
    let cropperHeight: number;

    if (imageAspectRatio > availableAspectRatio) {
      // Image is wider - constrain by width
      cropperWidth = availableWidth;
      cropperHeight = availableWidth / imageAspectRatio;
    } else {
      // Image is taller - constrain by height
      cropperHeight = availableHeight;
      cropperWidth = availableHeight * imageAspectRatio;
    }

    return {
      width: Math.min(cropperWidth, availableWidth),
      height: Math.min(cropperHeight, availableHeight),
    };
  }, [freestyleCrop, selectedItem, placeholderItem, top, bottom]);

  const memoChild = useMemo(
    () => (
      <CropperComponent
        key={selectedItem?.id || 'no-item'} // Force re-render when switching images
        freestyleCrop={freestyleCrop}
        gridColor={colors.common.white}
        height={cropperDimensions.height}
        initialCropArea={selectedItem?.cropArea}
        initialScale={!selectedItem ? 1 : selectedItem.scale ?? 1}
        initialX={selectedItem ? selectedItem.translateX ?? 0 : 0}
        initialY={selectedItem ? selectedItem.translateY ?? 0 : 0}
        maxScale={10000}
        scaleRef={scaleRef}
        translationXRef={translationXRef}
        translationYRef={translationYRef}
        viewShotRef={viewShotRef}
        width={cropperDimensions.width}
        image={{
          height: selectedItem
            ? selectedItem.height
            : placeholderItem?.height ?? 1,
          width: selectedItem
            ? selectedItem.width
            : placeholderItem?.width ?? 1,
          uri: selectedItem ? selectedItem.uri : placeholderItem?.uri ?? '',
        }}
        onCropped={(data) => {
          onCropped(data);
        }}
      />
    ),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [
      placeholderItem?.height,
      placeholderItem?.width,
      placeholderItem?.uri,
      selectedItem?.id,
      selectedItem?.uri,
      selectedItem?.scale,
      selectedItem?.translateX,
      selectedItem?.translateY,
      freestyleCrop,
      cropperDimensions.width,
      cropperDimensions.height,
    ]
  );
  const onCropped = useCallback(
    (cropped: CroppedData) => {
      if (selectedItem) {
        setSelectedItems((prev) => {
          return prev.map((item) =>
            item.id === selectedItem.id
              ? {
                  ...item,
                  croppedURI: cropped.croppedUri || '',
                  scale: cropped.scale,
                  translateX: cropped.translateX,
                  translateY: cropped.translateY,
                  ...(cropped.cropArea && { cropArea: cropped.cropArea }),
                }
              : item
          );
        });
        console.log('>>cropped image for item:', selectedItem.id, cropped);
      }
    },
    [selectedItem]
  );

  const fetchMoreItems = useCallback(async () => {
    const hasNextPage = data?.pages[data?.pages.length - 1]?.hasNextPage;
    if (isFetchingNextPage || hasNextPage === false) return;
    fetchNextPage();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isFetchingNextPage, fetchNextPage]);

  const updateSelectedItemPosition = useCallback(() => {
    if (selectedItem) {
      setSelectedItems((prev) =>
        prev.map((item) =>
          item.id === selectedItem.id
            ? {
                ...item,
                scale: scaleRef.current,
                translateX: translationXRef.current,
                translateY: translationYRef.current,
              }
            : item
        )
      );
    }
  }, [selectedItem]);

  const showLimitToast = useCallback(() => {
    Toast.show({
      type: 'limitToast',
      position: 'bottom',
      autoHide: true,
      visibilityTime: 2000,
      props: {
        text: `You can select maximum ${maxLimit} photos`,
      },
    });
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
  }, [maxLimit]);

  const handleItemSelection = useCallback(
    (item: GalleryMediaItem) => {
      const isItemSelected = selectedItems.some((i) => i.id === item.id);
      const isNewItemWhenHavingSelection =
        selectedItem && selectedItem.id !== item.id && isItemSelected;

      if (isNewItemWhenHavingSelection) {
        updateSelectedItemPosition();
        const existingItem = selectedItems.find((i) => i.id === item.id);
        if (existingItem) {
          setSelectedItem(existingItem);
        }
      } else if (isItemSelected) {
        const filteredList = selectedItems.filter((a) => a.id !== item.id);
        setSelectedItems(filteredList);
        setSelectedItem(
          filteredList.length > 0
            ? filteredList[filteredList.length - 1]
            : undefined
        );
      } else {
        if (selectedItems.length >= maxLimit) {
          showLimitToast();
          return;
        }
        const newItem = item as SelectedGalleryMediaItem;
        setSelectedItems((prev) => [...prev, newItem]);
        setSelectedItem(newItem);
      }
    },
    [
      selectedItems,
      selectedItem,
      maxLimit,
      updateSelectedItemPosition,
      showLimitToast,
    ]
  );

  const handleSavePress = useCallback(async () => {
    if (selectedItems.length === 0) return;

    const urls = selectedItems
      .map((item) => item.croppedURI || item.uri)
      .filter(Boolean);

    const convertedUrls = await Promise.all(
      urls.map(async (url) => {
        if (url.toLowerCase().endsWith('.heic')) {
          const res = await manipulateAsync(url, [], {
            format: SaveFormat.JPEG,
          });
          return res.uri;
        }
        return url;
      })
    );

    AnalyticsManager.logEvent({
      eventType: isOnboarding
        ? EventEnum.OnboardingPictures
        : EventEnum.EditProfilePictures,
      eventName: 'Save Button',
      properties: {
        pics_selected: urls.length,
      },
    });

    onSelectImages([...convertedUrls]);
    navigation.goBack();
  }, [selectedItems, isOnboarding, onSelectImages, navigation]);

  const handleGoBack = useCallback(() => {
    navigation.goBack();
  }, [navigation]);
  return (
    <BottomSheetProvider>
      <GestureHandlerRootView
        style={{
          flex: 1,
        }}
      >
        <View style={[styles.wrapper, wrapperStyle]}>
          <Show
            when={isPermissionAllowed}
            fallback={
              <View
                style={{
                  alignItems: 'center',
                  justifyContent: 'center',
                  flex: 1,
                  padding: 20,
                  gap: dimensions[3],
                  height: '100%',
                }}
              >
                <StyledText
                  style={{
                    textAlign: 'center',
                    color: colors.common.white,
                  }}
                >
                  Allow schmooze to access your photos so you can choose which
                  to put on your profile
                </StyledText>
                <BaseButton
                  label="Allow access to photos"
                  size="md"
                  onPress={handleAllowAccess}
                />
              </View>
            }
          >
            <>
              <View style={styles.header}>
                <Pressable style={styles.closeButton} onPress={handleGoBack}>
                  <CrossIcon color={colors.common.white} size={dimensions[5]} />
                </Pressable>
                <StyledText
                  variant="h3"
                  style={{
                    color: colors.monoVariants.chillGrey_3,
                  }}
                >
                  Select Photos
                </StyledText>

                <Pressable
                  style={{
                    right: 20,
                    position: 'absolute',
                    flexDirection: 'row',
                    gap: dimensions[1],
                    alignItems: 'center',
                  }}
                  onPress={handleSavePress}
                >
                  <StyledText
                    style={{
                      color:
                        selectedItems.length > 0
                          ? colors.background.tidalGreen
                          : colors.typography.onyx,
                    }}
                  >
                    Save
                  </StyledText>
                  <ForwardIcon
                    size={12}
                    color={
                      selectedItems.length > 0
                        ? colors.background.tidalGreen
                        : colors.typography.onyx
                    }
                  />
                </Pressable>
              </View>
              <View
                style={{
                  flex: 1,
                  // justifyContent: 'center',
                  alignItems: 'center',
                }}
              >
                {/* <View
                ref={parentRef}
                style={{
                  width: gridSystem.nestedGrid.getWidthByColumns(6),
                  height: (gridSystem.nestedGrid.getWidthByColumns(6) * 4) / 3,
                  backgroundColor: GRID_COLOR,
                  borderRadius: 16,
                  marginTop: 16,
                  overflow: 'scroll',
                }}
              > */}
                {memoChild}
                {/* <ViewShot ref={imageRef} style={{ flex: 1 }}>
                  <PanGestureHandler onGestureEvent={onPanGestureEvent}>
                    <RNAnimated.View
                      style={{
                        flex: 1,
                        transform: [{ translateX }, { translateY }],
                      }}
                    >
                      <PinchGestureHandler onGestureEvent={pinchHandler}>
                        <Animated.View
                          style={{
                            width: gridSystem.nestedGrid.getWidthByColumns(6),
                            height:
                              (gridSystem.nestedGrid.getWidthByColumns(6) * 4) /
                              3,
                            overflow: 'visible',
                          }}
                        >
                          <Animated.Image
                            ref={childRef}
                            resizeMode={'contain'}
                            source={{
                              uri: selectedItem ? selectedItem.uri : '',
                            }}
                            style={[
                              {
                                width:
                                  gridSystem.nestedGrid.getWidthByColumns(6),
                                height:
                                  (gridSystem.nestedGrid.getWidthByColumns(6) *
                                    4) /
                                  3,
                              },
                              animatedStyle as any,
                            ]}
                            onLayout={(event) => {
                              const { width, height } =
                                event.nativeEvent.layout;
                            }}
                          />
                        </Animated.View>
                      </PinchGestureHandler>
                    </RNAnimated.View>
                  </PanGestureHandler> */}
                {/* <PinchGestureHandler
                    onGestureEvent={onPinchEvent}
                    onHandlerStateChange={handlePinchStateChange}
                  >
                    <Animated.View style={{ flex: 1 }}>
                      <Animated.Image
                        source={{
                          uri: selectedItem ? selectedItem.uri : '',
                        }}
                        style={{
                          transform: [
                            { scale: Animated.multiply(scale, baseScale) },
                          ],
                          flex: 1,
                        }}
                      />
                    </Animated.View>
                  </PinchGestureHandler> */}
                {/* <Canvas uri={selectedItem ? selectedItem.uri : ''} /> */}
                {/* </ViewShot> */}
                {/* <View
                  style={{
                    height: '100%',
                    width: 1,
                    backgroundColor: colors.common.white + convertBase100ToHex(40),
                    position: 'absolute',
                    left: gridSystem.nestedGrid.getWidthByColumns(6) / 3,
                  }}
                />
                <View
                  style={{
                    height: '100%',
                    width: 1,
                    backgroundColor: colors.common.white + convertBase100ToHex(40),
                    position: 'absolute',
                    left: (2 * gridSystem.nestedGrid.getWidthByColumns(6)) / 3,
                  }}
                />
                <View
                  style={{
                    height: 1,
                    width: '100%',
                    backgroundColor: colors.common.white + convertBase100ToHex(40),
                    position: 'absolute',
                    top:
                      ((8 / 3) * gridSystem.nestedGrid.getWidthByColumns(6)) /
                      3,
                  }}
                />
                <View
                  style={{
                    height: 1,
                    width: '100%',
                    backgroundColor: colors.common.white + convertBase100ToHex(20),
                    position: 'absolute',
                    top:
                      ((4 / 3) * gridSystem.nestedGrid.getWidthByColumns(6)) /
                      3,
                  }}
                /> */}
                {/* </View> */}
              </View>
              <MediaBottomSheet
                currentSelectedItem={selectedItem}
                data={assets}
                fetchMoreItems={fetchMoreItems}
                isFetchingNextPage={isFetchingNextPage}
                maxLimit={maxLimit}
                selectedItems={selectedItems}
                setAlbum={setSelectedAlbum}
                onSelectItem={handleItemSelection}
              />
            </>
          </Show>
        </View>
      </GestureHandlerRootView>
    </BottomSheetProvider>
  );
};

export default MediaPicker;
