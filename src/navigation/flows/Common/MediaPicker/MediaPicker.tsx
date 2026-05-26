import * as Haptics from 'expo-haptics';
import * as MediaLibrary from 'expo-media-library';

import {
  BaseButton,
  BottomSheetProvider,
  CaptionFooterView,
  CrossIcon,
  ForwardIcon,
  LoadingModal,
  Show,
  StyledText,
  ViewOnceNudge,
} from '@components';
import { colors, dimensions, gridSystem } from '@foundation';
import {
  GalleryMediaItem,
  useAiProfileFeatureStatus,
  useAiProfileVisibilityBits,
  useAlbumMediaQuery,
  useFetchInitData,
  useInitDataMutation,
  useUserDetailsQuery,
  useWelcomeApiQuery,
} from '@hooks';
import { AnalyticsManager, EventEnum } from '@managers';
import {
  StackActions,
  useNavigation,
  useRoute,
} from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { ChatMessagesScreenStackParamList } from '../../PostOnboarding/screens/ChatMessages/types';
import { PostOnboardingFlowStackParamList } from '@navigation/flows/PostOnboarding/types';
import { SaveFormat, manipulateAsync } from 'expo-image-manipulator';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AppState,
  AppStateStatus,
  Linking,
  Modal,
  Pressable,
  View,
} from 'react-native';

import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { MediaBottomSheet } from './Components';
import { CropperComponent } from './Components/CropperComponent';
import { CroppedData } from './Components/CropperComponent/types';
// import { getMediaPermissionStatus } from '@utils';
import { POP_PAGES } from '@navigation/aiphotopicker/AiPhotoPickerInstructions';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Toast from 'react-native-toast-message';
import ViewShot from 'react-native-view-shot';
import styles from './styles';

export type Props = {
  maxLimit: number;
};

type SelectedGalleryMediaItem = GalleryMediaItem & {
  croppedURI?: string;
  translateX?: number;
  translateY?: number;
  scale?: number;
};
// const WIDTH = gridSystem.nestedGrid.getWidthByColumns(6) - 20;
// const HEIGHT = ((gridSystem.nestedGrid.getWidthByColumns(6) - 20) * 4) / 3;
const ORIGINAL_WIDTH = gridSystem.nestedGrid.getWidthByColumns(6) - 20;
const ORIGINAL_HEIGHT = (ORIGINAL_WIDTH * 4) / 3;
const SCALE = (ORIGINAL_HEIGHT - 42) / ORIGINAL_HEIGHT;
const WIDTH = ORIGINAL_WIDTH * SCALE;
const HEIGHT = ORIGINAL_HEIGHT * SCALE;

const MediaPicker = () => {
  const route = useRoute();
  const navigation =
    useNavigation<
      NativeStackNavigationProp<ChatMessagesScreenStackParamList>
    >();
  const navigation1 =
    useNavigation<
      NativeStackNavigationProp<PostOnboardingFlowStackParamList>
    >();
  const { bottom, top } = useSafeAreaInsets();
  const { data: userData } = useUserDetailsQuery();
  const { data: welcomeData } = useWelcomeApiQuery();
  // Route params
  const maxLimit = route.params!['maxLimit'];
  const onSelectImages = route.params!['onSelectPhotos'];
  const isOnboarding = route.params!['isOnboarding'];
  const selectedPhotos = route.params?.['selectedPhotos'] || null;
  const flow = route.params?.['flow'] || 'gallery';
  const freestyleCrop = route.params?.['freestyleCrop'] ?? false;
  const showMultipleSelection =
    route.params?.['showMultipleSelection'] ?? false;
  const viewOnceEnabled = route.params?.['viewOncePhotoEnabled'] ?? false;
  const withCaption = route.params?.['withCaption'] ?? false;

  // State
  const [isPermissionAllowed, setIsPermissionAllowed] = useState(
    selectedPhotos?.length ? true : false
  );
  const [selectedAlbum, setSelectedAlbum] = useState<string>('Recents');
  const [selectedItems, setSelectedItems] = useState<
    SelectedGalleryMediaItem[]
  >([]);
  const [selectedItem, setSelectedItem] = useState<
    SelectedGalleryMediaItem | undefined
  >();
  const [isViewOnce, setIsViewOnce] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const { data: initData } = useFetchInitData();
  const [showViewOnceModal, setShowViewOnceModal] = useState(false);
  const { mutate } = useInitDataMutation();
  const hasShownNudgeRef = useRef(false);

  useEffect(() => {
    const hasShownNudgeServer = initData?.userAppConfig?.viewOnceNudgeShown;
    if (
      viewOnceEnabled &&
      hasShownNudgeServer === false &&
      selectedItems.length > 0 &&
      showMultipleSelection &&
      !hasShownNudgeRef.current
    ) {
      hasShownNudgeRef.current = true;
      setShowViewOnceModal(true);
    }
  }, [
    viewOnceEnabled,
    showMultipleSelection,
    initData?.userAppConfig?.viewOnceNudgeShown,
    selectedItems.length,
  ]);

  const handleCloseViewOnceModal = useCallback(() => {
    setShowViewOnceModal(false);
    mutate({ viewOnceNudgeShown: true });
  }, [mutate]);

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
      selectedPhotos,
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
    if (hasPermission) {
      refetch();
    }
  }, [refetch, requestPermission]);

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
  const useEffectCalled = useRef<boolean>(false);
  useEffect(() => {
    if (selectedPhotos?.length && !useEffectCalled.current) {
      useEffectCalled.current = true;
      selectedPhotos.forEach((item) => {
        handleItemSelection(item);
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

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

  const memoChild = useMemo(
    () => (
      <View style={{ width: '100%', alignItems: 'center' }}>
        <CropperComponent
          key={selectedItem?.id || 'no-item'} // Force re-render when switching images
          gridColor={colors.common.white}
          height={HEIGHT}
          initialScale={!selectedItem ? 1 : selectedItem.scale ?? 1}
          initialX={selectedItem ? selectedItem.translateX ?? 0 : 0}
          initialY={selectedItem ? selectedItem.translateY ?? 0 : 0}
          maxScale={10000}
          scaleRef={scaleRef}
          translationXRef={translationXRef}
          translationYRef={translationYRef}
          viewShotRef={viewShotRef}
          width={WIDTH}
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
        <StyledText style={styles.zoomInstructionText} variant="b2-m">
          Zoom in or out to adjust photo
        </StyledText>
      </View>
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
      setSelectedItems((prev) => {
        const isItemSelected = prev.some(
          (i) => i.id === item.id || (i.uri && i.uri === item.uri)
        );
        const isCurrentFocused =
          selectedItem?.id === item.id ||
          (selectedItem?.uri && selectedItem?.uri === item.uri);
        if (isItemSelected) {
          if (isCurrentFocused || freestyleCrop) {
            // Deselecting the item
            const filteredList = prev.filter(
              (a) => a.id !== item.id && a.uri !== item.uri
            );
            if (filteredList.length === 0 && isViewOnce) {
              setIsViewOnce(false);
            }
            setSelectedItem(
              filteredList.length > 0
                ? filteredList[filteredList.length - 1]
                : undefined
            );
            return filteredList;
          } else {
            // Switching focus to another already selected item
            updateSelectedItemPosition();
            const existingItem = prev.find(
              (i) => i.id === item.id || i.uri === item.uri
            );
            if (existingItem) {
              setSelectedItem(existingItem);
            }
            return prev;
          }
        } else {
          // Selecting a new item
          if (isViewOnce && prev.length >= 1) {
            return prev;
          }
          if (prev.length >= maxLimit) {
            showLimitToast();
            return prev;
          }
          const newItem = item as SelectedGalleryMediaItem;
          setSelectedItem(newItem);
          return [...prev, newItem];
        }
      });
    },
    [
      freestyleCrop,
      isViewOnce,
      maxLimit,
      selectedItem?.id,
      selectedItem?.uri,
      showLimitToast,
      updateSelectedItemPosition,
    ]
  );

  const { isAiProfileLifetime } = useAiProfileFeatureStatus();
  // const useAiPhotoPicker =
  //   primitiveStorage.getBoolean(MetaInfoStorageKeys.UsedAiPhotoPicker) ?? false;
  const { data: userInfo } = useUserDetailsQuery({
    select: (data) => ({
      verificationState: data.verificationState,
    }),
  });
  const {
    isAiForProfileVisible,
    isAiTagOnPromptVisible,
    isAiTagOnPhotosVisible,
  } = useAiProfileVisibilityBits();
  const handleSavePress = useCallback(async () => {
    if (isSaving || selectedItems.length === 0) return;
    setIsSaving(true);
    try {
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
          is_profile_verified: userInfo?.verificationState === 'VERIFIED',
          is_ai_for_profile_used: false,
          is_ai_for_profile_purchased: isAiProfileLifetime,
          photos_fetched: 0,
          source: welcomeData?.onboardingFlowInit === 'NEW' ? 'ad' : 'organic',
          onboarding_mode: userData?.flowName,
          is_ai_for_profile_visible: isAiForProfileVisible,
          is_ai_tag_on_prompt_visible: isAiTagOnPromptVisible,
          is_ai_tag_on_photos_visible: isAiTagOnPhotosVisible,
          add_photo_method: flow || 'gallery',
        },
      });

      if (withCaption) {
        navigation1.navigate('ChatMessages', {
          screen: 'MediaCaption',
          params: {
            localImage: convertedUrls[0],
            localImages: convertedUrls,
            isViewOnce,
            viewOnceEnabled,
            onSubmitCaption: (imagePath, caption, viewOnce) => {
              onSelectImages(
                Array.isArray(imagePath) ? imagePath : [imagePath],
                caption,
                viewOnce
              );
              navigation.goBack();
            },
          },
        });
      } else {
        onSelectImages([...convertedUrls], undefined, isViewOnce);
        if (flow === 'ai_photo_picker') {
          navigation.dispatch(StackActions.pop(POP_PAGES));
        } else {
          navigation.goBack();
        }
      }
    } catch (e) {
      console.log('Error processing images in handleSavePress:', e);
    } finally {
      // Release isSaving after transition completes or fails
      setTimeout(() => {
        setIsSaving(false);
      }, 500);
    }
  }, [
    isSaving,
    selectedItems,
    isOnboarding,
    userInfo?.verificationState,
    isAiProfileLifetime,
    welcomeData?.onboardingFlowInit,
    userData?.flowName,
    isAiForProfileVisible,
    isAiTagOnPromptVisible,
    isAiTagOnPhotosVisible,
    onSelectImages,
    isViewOnce,
    flow,
    navigation,
    navigation1,
    withCaption,
    viewOnceEnabled,
  ]);

  const handleGoBack = useCallback(() => {
    navigation.goBack();
  }, [navigation]);
  return (
    <BottomSheetProvider>
      <GestureHandlerRootView style={{ flex: 1 }}>
        <View style={[styles.wrapper, wrapperStyle]}>
          <Show
            when={isPermissionAllowed}
            fallback={
              <View style={styles.permissionInfo}>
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
                <StyledText style={{ color: colors.common.white }} variant="h3">
                  {selectedItems.length > 0 && showMultipleSelection
                    ? `${selectedItems.length} selected`
                    : 'Select Photos'}
                </StyledText>

                {!freestyleCrop && (
                  <Pressable
                    style={styles.saveButton}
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
                )}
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
                {!freestyleCrop && memoChild}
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
                freestyleCrop={freestyleCrop}
                handleSavePress={handleSavePress}
                isFetchingNextPage={isFetchingNextPage}
                isShowRadioSelection={showMultipleSelection}
                isViewOnce={isViewOnce}
                maxLimit={maxLimit}
                preSelectedPhotos={!!selectedPhotos?.length}
                selectedItems={selectedItems}
                setAlbum={setSelectedAlbum}
                onSelectItem={handleItemSelection}
              >
                <Show when={selectedItems.length > 0 && showMultipleSelection}>
                  <CaptionFooterView
                    handleSavePress={handleSavePress}
                    isViewOnce={isViewOnce}
                    isViewOnceEnabled={viewOnceEnabled}
                    setIsViewOnce={setIsViewOnce}
                    totalItems={selectedItems.length}
                  />
                </Show>
              </MediaBottomSheet>
              <ViewOnceNudge
                isVisible={showViewOnceModal}
                footerComponent={
                  <CaptionFooterView
                    handleSavePress={handleCloseViewOnceModal}
                    setIsViewOnce={handleCloseViewOnceModal}
                  />
                }
                onClose={handleCloseViewOnceModal}
              />
              <Modal
                statusBarTranslucent
                transparent
                animationType="fade"
                visible={isSaving}
              >
                <LoadingModal />
              </Modal>
            </>
          </Show>
        </View>
      </GestureHandlerRootView>
    </BottomSheetProvider>
  );
};

export default MediaPicker;
