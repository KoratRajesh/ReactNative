import {
  BaseButton,
  BottomSheetProvider,
  CrossIcon,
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
import { useEffect, useRef, useState } from 'react';
import { View, Image, Animated, Modal, Pressable } from 'react-native';
import * as MediaLibrary from 'expo-media-library';
import styles from './styles';
import { MediaBottomSheet } from './Components';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRoute } from '@react-navigation/native';
import { PinchGestureHandler, State } from 'react-native-gesture-handler';

export type Props = {
  maxLimit: number;
};

const MediaPicker = () => {
  const [isPermissionAllowed, setIsPermissionAllowed] = useState(false);
  const [selectedAlbum, setSelectedAlbum] = useState<string>('Recents');
  const { data, fetchNextPage, isFetchingNextPage } = useAlbumMediaQuery({
    album: selectedAlbum,
  });
  const [selectedItems, setSelectedItems] = useState([] as GalleryMediaItem[]);
  // const navigation = useNavigation();
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [ssURI, setSSURI] = useState('');
  const route = useRoute();
  const maxLimit = route.params!['maxLimit'];
  const assetsPages = data?.pages.map((page) => page.assets);
  const assets = assetsPages?.flat(1);
  const scale = new Animated.Value(1);

  const onPinchEvent = Animated.event(
    [
      {
        nativeEvent: { scale },
      },
    ],
    { useNativeDriver: true }
  );

  const handlePinchStateChange = ({ nativeEvent }) => {
    const nScale = nativeEvent.scale;

    if (nativeEvent.state === State.END) {
      if (nScale < 1) {
        Animated.spring(scale, {
          toValue: 1,
          useNativeDriver: true,
        }).start();
      }
    }
  };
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
      if (imageRef.current?.capture)
        imageRef.current.capture()!.then((uri) => {
          console.log('do something with ', uri);
          setSSURI(uri);
          setIsModalVisible(true);
        });
    } catch (e) {
      //console.log(e);
    }
  };

  const AnimatedViewShot = Animated.createAnimatedComponent(ViewShot);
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
            </View>
            <View
              style={{
                flex: 1,
                // justifyContent: 'center',
                alignItems: 'center',
              }}
            >
              {/* <View style={{
      flexDirection: 'row',
      
      backgroundColor: "white"}}>
      <View>
        <View style={{width: DeviceWidth*0.2, height: DeviceWidth*0.2, marginBottom:1, backgroundColor: "#0F1111"}} />
        <View style={{width: DeviceWidth*0.2, height: DeviceWidth*0.2, marginBottom:1, backgroundColor: "#0F1111"}} />
        <View style={{width: DeviceWidth*0.2, height: DeviceWidth*0.2, backgroundColor: "#0F1111"}} />
      </View>
      <View>
        <View style={{width: DeviceWidth*0.2, height: DeviceWidth*0.2, marginBottom:1, marginLeft:1, backgroundColor: "#0F1111"}} />
        <View style={{width: DeviceWidth*0.2, height: DeviceWidth*0.2, marginBottom:1, marginLeft:1, backgroundColor: "#0F1111"}} />
        <View style={{width: DeviceWidth*0.2, height: DeviceWidth*0.2, marginLeft:1, backgroundColor: "#0F1111"}} />
      </View>
      <View>
        <View style={{width: DeviceWidth*0.2, height: DeviceWidth*0.2, marginBottom:1, marginLeft:1, backgroundColor: "#0F1111"}} />
        <View style={{width: DeviceWidth*0.2, height: DeviceWidth*0.2, marginBottom:1, marginLeft:1, backgroundColor: "#0F1111"}} />
        <View style={{width: DeviceWidth*0.2, height: DeviceWidth*0.2, marginLeft:1, backgroundColor: "#0F1111"}} />
      </View>    
    </View> */}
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
                <AnimatedViewShot ref={imageRef} style={{ flex: 1 }}>
                  <PinchGestureHandler
                    onGestureEvent={onPinchEvent}
                    onHandlerStateChange={handlePinchStateChange}
                  >
                    <Animated.Image
                      style={{ transform: [{ scale }], flex: 1 }}
                      source={{
                        uri:
                          ssURI !== ''
                            ? ssURI
                            : selectedItems.length > 0
                            ? selectedItems[selectedItems.length - 1].uri
                            : '',
                      }}
                    />
                  </PinchGestureHandler>
                </AnimatedViewShot>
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
              data={assets ?? []}
              maxLimit={maxLimit}
              selectedItems={selectedItems}
              setAlbum={setSelectedAlbum}
              fetchMoreItems={() => {
                if (!isFetchingNextPage) {
                  fetchNextPage();
                }
              }}
              onSelectItem={(item) => {
                if (selectedItems.includes(item)) {
                  const filteredList = selectedItems.filter(
                    (a) => a.id !== item.id
                  );
                  setSelectedItems(filteredList);
                } else {
                  setSelectedItems((prev) => {
                    return [...prev, item];
                  });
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
                    width: 200,
                    height: 200,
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

// const PinchableBox = forwardRef<View, { uri: string }>(({ uri }, ref) => {
//   const scale = new Animated.Value(1);

//   const onPinchEvent = Animated.event(
//     [
//       {
//         nativeEvent: { scale },
//       },
//     ],
//     { useNativeDriver: true }
//   );

//   const onPinchStateChange = (event) => {
//     const scale = event.scale;
//     if (event.nativeEvent.oldState === State.ACTIVE) {
//       Animated.timing(scale, {
//         toValue: 1,
//         duration: 200,
//         useNativeDriver: true,
//       }).start();
//     }
//     if (event.nativeEvent.state === State.END) {
//       Animated.spring(scale, {
//         toValue: 1,
//         useNativeDriver: true,
//       }).start();
//     }
//   };

//   const handlePinchStateChange = ({ nativeEvent }) => {
//     scale.extractOffset();
//     const nScale = nativeEvent.scale;
//     if (nativeEvent.state === State.END) {
//       if (nScale < 1) {
//         Animated.spring(scale, {
//           toValue: 1,
//           useNativeDriver: true,
//         }).start();
//       }
//     }
//   };

//   return (
//     <PinchGestureHandler
//       ref={ref}
//       onGestureEvent={onPinchEvent}
//       onHandlerStateChange={handlePinchStateChange}
//     >
//       <Animated.Image
//         source={{ uri: uri }}
//         style={{ transform: [{ scale }], flex: 1 }}
//       />
//     </PinchGestureHandler>
//   );
// });

export default MediaPicker;
