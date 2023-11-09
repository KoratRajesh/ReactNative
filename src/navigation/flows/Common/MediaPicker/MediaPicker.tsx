import {
  BaseButton,
  BottomSheetProvider,
  CrossIcon,
  ForwardIcon,
  Show,
  StyledText,
  TopNavIconButton,
} from '@components';
import { colors, dimensions, gridSystem } from '@foundation';
import {
  GalleryMediaItem,
  useAlbumMediaQuery,
  useRefreshOnScreenFocus,
} from '@hooks';

import ViewShot from 'react-native-view-shot';

import { convertBase100ToHex, getMediaPermissionStatus } from '@utils';
import { useEffect, useMemo, useRef, useState } from 'react';
import {
  View,
  Image,
  Modal,
  Pressable,
  Animated as RNAnimated,
} from 'react-native';
import * as MediaLibrary from 'expo-media-library';
import styles from './styles';
import { MediaBottomSheet } from './Components';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useNavigation, useRoute } from '@react-navigation/native';
import {
  PanGestureHandler,
  PinchGestureHandler,
  PinchGestureHandlerGestureEvent,
} from 'react-native-gesture-handler';

import Animated, {
  useAnimatedGestureHandler,
  useAnimatedStyle,
  useSharedValue,
} from 'react-native-reanimated';

export type Props = {
  maxLimit: number;
};

type SelectedGalleryMediaItem = GalleryMediaItem & {
  croppedURI?: string;
  translateX?: number;
  translateY?: number;
  scale?: number;
  prevTranslateX?: number;
  prevTranslateY?: number;
  prevScale?: number;
};
const WIDTH = gridSystem.nestedGrid.getWidthByColumns(6);
const HEIGHT = (gridSystem.nestedGrid.getWidthByColumns(6) * 4) / 3;

const MediaPicker = () => {
  const [isPermissionAllowed, setIsPermissionAllowed] = useState(false);
  const [selectedAlbum, setSelectedAlbum] = useState<string>('Recents');
  const { data, fetchNextPage, isFetchingNextPage } = useAlbumMediaQuery({
    album: selectedAlbum,
  });
  const [selectedItems, setSelectedItems] = useState(
    [] as SelectedGalleryMediaItem[]
  );
  // const navigation = useNavigation();
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [ssURI, setSSURI] = useState('');
  const route = useRoute();
  const navigation = useNavigation();
  const maxLimit = route.params!['maxLimit'];
  const onSelectImages = route.params!['onSelectPhotos'];

  const assetsPages = data?.pages.map((page) => page.assets);
  const assets = assetsPages?.flat(1);
  const translateX = useMemo(() => new RNAnimated.Value(0), []);
  const translateY = useMemo(() => new RNAnimated.Value(0), []);

  const [selectedItem, setSelectedItem] = useState<
    SelectedGalleryMediaItem | undefined
  >();

  const focalX = useSharedValue(0);
  const focalY = useSharedValue(0);
  const xCurrent = useSharedValue(0);
  const yCurrent = useSharedValue(0);
  const xPrevious = useSharedValue(0);
  const yPrevious = useSharedValue(0);
  const scaleCurrent = useSharedValue(1);
  const scalePrevious = useSharedValue(1);
  const height = selectedItem?.height ?? 1;
  const width = selectedItem?.width ?? 1;
  const minScale =
    height / width > 1.3 && height / width < 1.35
      ? 1.05
      : height > width
      ? (height / width) * 1.35
      : (width / height) * 1.35;
  const pinchHandler =
    useAnimatedGestureHandler<PinchGestureHandlerGestureEvent>({
      onStart: (event: any) => {
        if (event.numberOfPointers == 2) {
          focalX.value = event.focalX;
          focalY.value = event.focalY;
        }
      },
      onActive: (event: any) => {
        if (event.numberOfPointers == 2) {
          // On Android, the onStart event gives 0,0 for the focal
          // values, so we set them here instead too.
          if (event.oldState === 2) {
            focalX.value = event.focalX;
            focalY.value = event.focalY;
          }
          scaleCurrent.value = event.scale;

          xCurrent.value =
            (1 - scaleCurrent.value) * (focalX.value - WIDTH / 2);
          yCurrent.value =
            (1 - scaleCurrent.value) * (focalY.value - HEIGHT / 2);
        }
      },
      onEnd: () => {
        scalePrevious.value = scalePrevious.value * scaleCurrent.value;

        xPrevious.value = scaleCurrent.value * xPrevious.value + xCurrent.value;
        yPrevious.value = scaleCurrent.value * yPrevious.value + yCurrent.value;

        xCurrent.value = 0;
        yCurrent.value = 0;

        console.log(xPrevious.value, yPrevious.value);

        scaleCurrent.value = 1;
        if (scalePrevious.value < minScale) {
          if (height / width > 1.3 && height / width < 1.35) {
            scalePrevious.value = 1.05;
          } else if (width > height) {
            scalePrevious.value = (width / height) * 1.35;
          } else {
            scalePrevious.value = (height / width) * 1.35;
          }
          // scalePrevious.value = 1;
          xPrevious.value = 0;
          yPrevious.value = 0;
        }
      },
    });

  const animatedStyle = useAnimatedStyle(() => {
    return {
      transform: [
        { translateX: xCurrent.value },
        { translateY: yCurrent.value },
        { scale: scaleCurrent.value },
        { translateX: xPrevious.value },
        { translateY: yPrevious.value },
        { scale: scalePrevious.value },
      ],
    } as any;
  });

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

  const GRID_COLOR = '#0F1111';
  const getPermissionStatus = async () => {
    const status = await getMediaPermissionStatus();
    setIsPermissionAllowed(status);
  };
  const imageRef = useRef<ViewShot>(null);
  const getAlbum = async () => {
    const res = await MediaLibrary.getPermissionsAsync();
    let status = res.granted;

    const response = await MediaLibrary.requestPermissionsAsync();
    status = response.granted;
    setIsPermissionAllowed(status);
  };

  const { bottom, top } = useSafeAreaInsets();
  const wrapperStyle = {
    paddingBottom: Math.max(dimensions[10], bottom),
    paddingTop: Math.max(top, dimensions[14]),
  };
  useRefreshOnScreenFocus(getPermissionStatus);

  useEffect(() => {
    // getPermissionStatus();
    getAlbum();
  }, []);
  const captureAndShareScreenshot = async () => {
    try {
      if (imageRef.current?.capture) {
        const uri = await imageRef.current.capture()!;
        return uri;
      }
    } catch (e) {
      //console.log(e);
    }
  };
  useEffect(() => {
    if (selectedItem?.scale) {
      xCurrent.value = selectedItem?.translateX ?? 0;
      yCurrent.value = selectedItem?.translateY ?? 0;
      scaleCurrent.value = selectedItem?.scale ?? 1;
      scalePrevious.value = selectedItem?.prevScale ?? 1;
      xPrevious.value = selectedItem?.prevTranslateX ?? 0;
      yPrevious.value = selectedItem?.prevTranslateY ?? 0;
    } else {
      let scale = 1;
      console.log(height / width);
      if (height / width > 1.3 && height / width < 1.35) {
        scale = 1.05;
      } else if (width > height) {
        scale = (width / height) * 1.1;
      } else if (height > width) {
        scale = (height / width) * 1.1;
      } else {
        scale = 1;
      }
      xCurrent.value = 0;
      yCurrent.value = 0;
      scaleCurrent.value = 1;
      scalePrevious.value = scale;
      xPrevious.value = 0;
      yPrevious.value = 0;
    }
  }, [
    height,
    scaleCurrent,
    scalePrevious,
    selectedItem,
    width,
    xCurrent,
    xPrevious,
    yCurrent,
    yPrevious,
  ]);

  const onPanGestureEvent = RNAnimated.event(
    [
      {
        nativeEvent: {
          translationX: translateX,
          translationY: translateY,
        },
      },
    ],
    { useNativeDriver: true }
  );

  translateX.addListener((val) => {
    xCurrent.value = val.value / scaleCurrent.value;
  });
  translateY.addListener((val) => {
    yCurrent.value = val.value / scaleCurrent.value;
  });

  return (
    <BottomSheetProvider>
      <View style={[styles.wrapper, wrapperStyle]}>
        <Show
          when={isPermissionAllowed}
          fallback={
            <View>
              <StyledText>
                Allow schmooze to access your photos so you can choose which to
                put on your profile
              </StyledText>
              <BaseButton label="Allow access to photos" size="md" />
            </View>
          }
        >
          <>
            <View style={styles.header}>
              <TopNavIconButton
                colorScheme="white"
                size="md"
                icon={
                  <CrossIcon color={colors.fernGreen} size={dimensions[4]} />
                }
                onPress={() => {
                  captureAndShareScreenshot();
                }}
              />
              <StyledText
                variant="h3"
                style={{
                  color: colors.flashWhiteExtraLight,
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
                  const uri = await captureAndShareScreenshot();
                  onSelectImages([uri]);
                  navigation.goBack();
                }}
              >
                <StyledText
                  style={{
                    color: colors.white,
                  }}
                >
                  Save
                </StyledText>
                <ForwardIcon color={colors.white} />
              </Pressable>
            </View>
            <View
              style={{
                flex: 1,
                // justifyContent: 'center',
                alignItems: 'center',
              }}
            >
              <View
                style={{
                  width: gridSystem.nestedGrid.getWidthByColumns(6),
                  height: (gridSystem.nestedGrid.getWidthByColumns(6) * 4) / 3,
                  backgroundColor: GRID_COLOR,
                  borderRadius: 16,
                  marginTop: 16,
                  overflow: 'scroll',
                }}
              >
                <ViewShot ref={imageRef} style={{ flex: 1 }}>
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
                            resizeMode={'contain'}
                            source={{
                              uri: selectedItem ? selectedItem.uri : '',
                            }}
                            style={[
                              {
                                backgroundColor: colors.red,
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
                              console.log('Width:', width, 'Height:', height);
                            }}
                          />
                        </Animated.View>
                      </PinchGestureHandler>
                    </RNAnimated.View>
                  </PanGestureHandler>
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
                </ViewShot>
                <View
                  style={{
                    height: '100%',
                    width: 1,
                    backgroundColor: colors.white + convertBase100ToHex(40),
                    position: 'absolute',
                    left: gridSystem.nestedGrid.getWidthByColumns(6) / 3,
                  }}
                />
                <View
                  style={{
                    height: '100%',
                    width: 1,
                    backgroundColor: colors.white + convertBase100ToHex(40),
                    position: 'absolute',
                    left: (2 * gridSystem.nestedGrid.getWidthByColumns(6)) / 3,
                  }}
                />
                <View
                  style={{
                    height: 1,
                    width: '100%',
                    backgroundColor: colors.white + convertBase100ToHex(40),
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
                    backgroundColor: colors.white + convertBase100ToHex(20),
                    position: 'absolute',
                    top:
                      ((4 / 3) * gridSystem.nestedGrid.getWidthByColumns(6)) /
                      3,
                  }}
                />
              </View>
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
                if (!!selectedItem && selectedItem?.id !== item.id) {
                  const uri = await captureAndShareScreenshot();

                  const items = selectedItems.map((i) => {
                    if (i.id === selectedItem?.id) {
                      return {
                        ...i,
                        croppedURI: uri,
                        scale: scaleCurrent.value,
                        prevScale: scalePrevious.value,
                        translateX: xCurrent.value,
                        translateY: yCurrent.value,
                        prevTranslateX: xPrevious.value,
                        prevTranslateY: yPrevious.value,
                      };
                    } else {
                      return {
                        ...i,
                      };
                    }
                  });
                  setSelectedItems(items);

                  const isNewItem =
                    selectedItems.filter((i) => i.id === item.id).length === 0;
                  if (!isNewItem) {
                    const seta = selectedItems.filter(
                      (i) => i.id === item.id
                    )[0];
                    setSelectedItem(seta);
                  } else {
                    setSelectedItems((prev) => {
                      return [...prev, item as SelectedGalleryMediaItem];
                    });
                    setSelectedItem(item);
                  }
                } else {
                  // setSelectedItem(item);

                  if (selectedItems.map((i) => i.id).includes(item.id)) {
                    console.log('remove item');
                    const filteredList = selectedItems.filter(
                      (a) => a.id !== item.id
                    );
                    if (filteredList.length === 0) {
                      setSelectedItem(undefined);
                    } else {
                      console.log('setting new item', filteredList);
                      const newItem = {
                        ...filteredList[filteredList.length - 1],
                      };
                      setSelectedItem(newItem);
                    }
                    setSelectedItems(filteredList);
                  } else {
                    console.log('addd');
                    setSelectedItems((prev) => {
                      return [...prev, item as SelectedGalleryMediaItem];
                    });
                    setSelectedItem(item);
                  }
                }
              }}
            />

            <Modal transparent visible={isModalVisible}>
              <Pressable
                onPress={() => {
                  setIsModalVisible(false);
                  setSSURI('');
                }}
              >
                <Image
                  resizeMode="contain"
                  source={{ uri: ssURI }}
                  style={{
                    width: 400,
                    height: 400,
                    alignSelf: 'center',
                    top: 200,
                  }}
                />
              </Pressable>
            </Modal>
            {/* <AlbumPickerScreen/>*/}
          </>
        </Show>
      </View>
    </BottomSheetProvider>
  );
};

export default MediaPicker;
