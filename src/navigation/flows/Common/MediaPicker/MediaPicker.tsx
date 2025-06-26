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
  TopNavIconButton,
} from '@components';
import { GalleryMediaItem, useAlbumMediaQuery } from '@hooks';
import { colors, dimensions, gridSystem } from '@foundation';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useNavigation, useRoute } from '@react-navigation/native';

import { CropperComponent } from './Components/CropperComponent';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { MediaBottomSheet } from './Components';
import Toast from 'react-native-toast-message';
import ViewShot from 'react-native-view-shot';
// import { getMediaPermissionStatus } from '@utils';
import styles from './styles';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

export type Props = {
  maxLimit: number;
};

type SelectedGalleryMediaItem = GalleryMediaItem & {
  croppedURI?: string;
  translateX?: number;
  translateY?: number;
  scale?: number;
};
const WIDTH = gridSystem.nestedGrid.getWidthByColumns(6) - 20;
const HEIGHT = ((gridSystem.nestedGrid.getWidthByColumns(6) - 20) * 4) / 3;

const MediaPicker = () => {
  const [isPermissionAllowed, setIsPermissionAllowed] = useState(false);
  const [selectedAlbum, setSelectedAlbum] = useState<string>('Recents');
  const { data, fetchNextPage, isFetchingNextPage, refetch } =
    useAlbumMediaQuery({
      album: selectedAlbum,
    });

  const getAlbumCountRef = useRef(0);
  const [selectedItems, setSelectedItems] = useState(
    [] as SelectedGalleryMediaItem[]
  );
  // const navigation = useNavigation();
  const viewShotRef = useRef<ViewShot>(null);
  const route = useRoute();
  const navigation = useNavigation();
  const maxLimit = route.params!['maxLimit'];
  const onSelectImages = route.params!['onSelectPhotos'];

  const isOnboarding = route.params!['isOnboarding'];

  const translationXRef = useRef<number>(0);
  const translationYRef = useRef<number>(0);

  const scaleRef = useRef(1);
  const assetsPages = data?.pages.map((page) => page.assets);
  const assets = assetsPages?.flat(1);

  const [selectedItem, setSelectedItem] = useState<
    SelectedGalleryMediaItem | undefined
  >();

  useEffect(() => {
    if (selectedAlbum === 'Recents') {
      refetch();
    }
  }, [refetch, selectedAlbum]);

  // const onPinchEvent = Animated.event(
  //   [
  //     {
  //       nativeEvent: { scale },
  //     },
  //   ],
  //   { useNativeDriver: true }
  // );

  // const handlePinchStateChange = ({ nativeEvent }) => {
  //   const nScale = nativeEvent.scale;

  //   if (nativeEvent.oldState === State.ACTIVE) {
  //     baseScale.setValue(scaleRef.current * baseScaleRef.current);
  //     scale.setValue(1);
  //   }

  //   if (nativeEvent.state === State.END) {
  //     if (nScale * baseScaleRef.current < 1) {
  //       baseScale.setValue(1);
  //       Animated.spring(scale, {
  //         toValue: 1,
  //         useNativeDriver: true,
  //       }).start();
  //     }
  //   }
  // };

  // useEffect(() => {
  //   scale.addListener((value) => {
  //     scaleRef.current = value.value;
  //   });
  //   baseScale.addListener((baseValue) => {
  //     baseScaleRef.current = baseValue.value;
  //   });
  // }, [scale, baseScale]);

  // const getPermissionStatus = async () => {
  //   const status = await getMediaPermissionStatus();
  //   setIsPermissionAllowed(status);
  // };

  const oldAppState = useRef(AppState.currentState);

  const isFetched =
    (data?.pages.flatMap((page) => page.assets).length ?? 0) > 0;

  const checkAppState = useCallback(
    async (appStatus: AppStateStatus) => {
      console.log('>>checkAppState', appStatus);
      if (appStatus === 'active' && oldAppState.current !== 'active') {
        try {
          const res = await MediaLibrary.getPermissionsAsync(false, ['photo']);
          let status = res.granted || res.accessPrivileges === 'limited';

          if (!status && res.canAskAgain) {
            const response = await MediaLibrary.requestPermissionsAsync(false, [
              'photo',
            ]);
            status = response.granted;

            setIsPermissionAllowed(
              status || response.accessPrivileges === 'limited'
            );
            if (status || response.accessPrivileges === 'limited') {
              if (!isFetched) {
                refetch();
              }
            }
          } else {
            setIsPermissionAllowed(
              status || res.accessPrivileges === 'limited'
            );
            if (status || res.accessPrivileges === 'limited') {
              if (!isFetched) {
                refetch();
              }
            }
          }
        } catch (e) {
          console.log(e);
        }
      }
      oldAppState.current = appStatus;
    },
    [isFetched, refetch]
  );

  useEffect(() => {
    const unsubscribe = AppState.addEventListener('change', checkAppState);
    return () => {
      unsubscribe.remove();
    };
  }, [checkAppState]);

  const getAlbum = async () => {
    getAlbumCountRef.current++;
    if (getAlbumCountRef.current > 1) {
      return;
    }
    try {
      const res = await MediaLibrary.getPermissionsAsync(false, ['photo']);
      let status = res.granted;

      if (res.canAskAgain) {
        const response = await MediaLibrary.requestPermissionsAsync(false, [
          'photo',
        ]);
        status = response.granted;
        setIsPermissionAllowed(
          status || response.accessPrivileges === 'limited'
        );
      } else {
        setIsPermissionAllowed(status || res.accessPrivileges === 'limited');
      }
    } catch (e) {
      console.log(e);
    }
  };

  const { bottom, top } = useSafeAreaInsets();
  const wrapperStyle = {
    paddingBottom: Math.max(dimensions[10], bottom),
    paddingTop: Math.max(top, dimensions[14]),
  };
  // useRefreshOnScreenFocus(getAlbum);

  useEffect(() => {
    // getPermissionStatus();
    getAlbum();
  }, []);

  const memoChild = useMemo(
    () => (
      <CropperComponent
        gridColor={colors.common.white}
        height={HEIGHT}
        initialScale={!selectedItem ? 1 : selectedItem.scale ?? 1}
        initialX={selectedItem ? selectedItem.translateX : 0}
        initialY={selectedItem ? selectedItem.translateY : 0}
        maxScale={10000}
        scaleRef={scaleRef}
        translationXRef={translationXRef}
        translationYRef={translationYRef}
        viewShotRef={viewShotRef}
        width={WIDTH}
        image={{
          height: selectedItem ? selectedItem.height : 1,
          width: selectedItem ? selectedItem.width : 1,

          uri: selectedItem ? selectedItem.uri : '',
        }}
        onCropped={(data) => {
          onCropped(data.croppedUri);
        }}
      />
    ),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [selectedItem]
  );

  const onCropped = (uri) => {
    if (selectedItem) {
      const selectedItemsURI = selectedItems.map((a) => {
        if (a.id === selectedItem.id) {
          return {
            ...a,
            croppedURI: uri,
          };
        }
        return {
          ...a,
        };
      });
      setSelectedItems(selectedItemsURI);
    }
  };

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
                  onPress={async () => {
                    AnalyticsManager.logEvent({
                      eventType: isOnboarding
                        ? EventEnum.OnboardingPictures
                        : EventEnum.EditProfilePictures,
                      eventName: 'Media Picker - Allow Access',
                    });
                    const response = await MediaLibrary.getPermissionsAsync(
                      false,
                      ['photo']
                    );
                    if (!response.granted) {
                      await Linking.openSettings();
                    }
                  }}
                />
              </View>
            }
          >
            <>
              <View style={styles.header}>
                <TopNavIconButton
                  colorScheme="white"
                  size="md"
                  icon={
                    <CrossIcon
                      color={colors.common.white}
                      size={dimensions[6]}
                    />
                  }
                  onPress={() => {
                    navigation.goBack();
                  }}
                />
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
                  onPress={async () => {
                    if (selectedItems.length === 0) return;
                    const urls = selectedItems.map((item) => item.croppedURI);

                    const filter = urls.filter((s) => !!s);

                    AnalyticsManager.logEvent({
                      eventType: isOnboarding
                        ? EventEnum.OnboardingPictures
                        : EventEnum.EditProfilePictures,
                      eventName: 'Save Button',
                      properties: {
                        pics_selected: filter.length,
                      },
                    });

                    onSelectImages([...filter]);
                    navigation.goBack();
                  }}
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
                data={assets ?? []}
                maxLimit={maxLimit}
                selectedItems={selectedItems}
                setAlbum={setSelectedAlbum}
                fetchMoreItems={() => {
                  if (!isFetchingNextPage) {
                    fetchNextPage();
                  }
                }}
                onSelectItem={async (item) => {
                  if (
                    !!selectedItem &&
                    selectedItem?.id !== item.id &&
                    selectedItems.map((item) => item.id).includes(item.id)
                  ) {
                    // Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
                    const items = selectedItems.map((i) => {
                      if (i.id === selectedItem?.id) {
                        return {
                          ...i,
                          scale: scaleRef.current,

                          translateX: translationXRef.current,
                          translateY: translationYRef.current,
                        };
                      } else {
                        return {
                          ...i,
                        };
                      }
                    });
                    setSelectedItems(items);

                    const isNewItem =
                      selectedItems.filter((i) => i.id === item.id).length ===
                      0;
                    if (!isNewItem) {
                      const seta = selectedItems.filter(
                        (i) => i.id === item.id
                      )[0];

                      setSelectedItem(seta);
                    } else {
                      if (selectedItems.length === maxLimit) {
                        return;
                      }
                      setSelectedItems((prev) => {
                        return [...prev, item as SelectedGalleryMediaItem];
                      });

                      setSelectedItem(item);
                    }
                  } else {
                    // setSelectedItem(item);

                    if (selectedItems.map((i) => i.id).includes(item.id)) {
                      const filteredList = selectedItems.filter(
                        (a) => a.id !== item.id
                      );
                      if (filteredList.length === 0) {
                        setSelectedItem(undefined);
                      } else {
                        const newItem = {
                          ...filteredList[filteredList.length - 1],
                        };
                        setSelectedItem(newItem);
                      }
                      setSelectedItems(filteredList);
                    } else {
                      if (selectedItems.length === maxLimit) {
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
                        return;
                      }

                      setSelectedItems((prev) => {
                        return [...prev, item as SelectedGalleryMediaItem];
                      });
                      setSelectedItem(item);
                    }
                  }
                }}
              />
            </>
          </Show>
        </View>
      </GestureHandlerRootView>
    </BottomSheetProvider>
  );
};

export default MediaPicker;
