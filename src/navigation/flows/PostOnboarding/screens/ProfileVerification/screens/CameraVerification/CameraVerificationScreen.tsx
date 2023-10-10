import { Dimensions, Modal, Platform, View } from 'react-native';

import FastImage from 'react-native-fast-image';

import AnimatedLottieView from 'lottie-react-native';

import { Camera, CameraType, FaceDetectionResult } from 'expo-camera';
import { BackIcon, IconButton, ScreenFrame, StyledText } from '@components';
import { borderRadii, colors, dimensions } from '@foundation';

import styles from './styles';
import { FaceDetection, Props, Rect } from './types';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useEffect, useRef, useReducer, useState } from 'react';
import {
  FaceDetectorClassifications,
  FaceDetectorLandmarks,
  FaceDetectorMode,
} from 'expo-face-detector';
import { uploadImageToCloudinary } from '@api';
import { useUserDetailsMutation } from '@hooks';

import { convertBase100ToHex } from '@utils';
import { AnalyticsManager, EventEnum } from '@managers';

const CameraVerificationScreen = ({ navigation }: Props) => {
  const navigateToPreviousScreen = () => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.VerificationScreen,
      eventName: 'Back Button',
    });
    if (navigation.canGoBack()) {
      navigation.goBack();
    }
  };

  const { mutateAsync } = useUserDetailsMutation();

  const cameraRef = useRef<Camera>(null);

  const [uploaded, setUploaded] = useState(false);

  const { bottom, top } = useSafeAreaInsets();
  const wrapperStyle = {
    paddingBottom: Math.max(dimensions[10], bottom),
    paddingTop: Math.max(top, dimensions[14]),
  };

  const { width: windowWidth } = Dimensions.get('window');

  const PREVIEW_SIZE = windowWidth;
  const PREVIEW_RECT = {
    minX: (windowWidth - PREVIEW_SIZE) / 2,
    minY: 180,
    width: PREVIEW_SIZE,
    height: PREVIEW_SIZE,
  };

  // const contains = ({ outside, inside }: Contains) => {
  //   const outsideMaxX = outside.minX + outside.width;
  //   const insideMaxX = inside.minX + inside.width;

  //   const outsideMaxY = outside.minY + outside.height;
  //   const insideMaxY = inside.minY + inside.height;

  //   if (inside.minX < outside.minX) {
  //     return false;
  //   }
  //   if (insideMaxX > outsideMaxX) {
  //     return false;
  //   }
  //   if (inside.minY < outside.minY) {
  //     return false;
  //   }
  //   if (insideMaxY > outsideMaxY) {
  //     return false;
  //   }

  //   return true;
  // };

  //   const instructionsText = {
  //     initialPrompt: 'Position your face in the circle',
  //     performActions: 'Keep the device still and perform the following actions:',
  //     tooClose: "You're too close. Hold the device further.",
  //   };

  const detections = {
    BLINK: { instruction: 'Blink both eyes', minProbability: 0.3 },
    TURN_HEAD_LEFT: { instruction: 'Turn head left', maxAngle: -30 },
    TURN_HEAD_RIGHT: { instruction: 'Turn head right', minAngle: 30 },
    NOD: { instruction: 'Nod', minDiff: 1.5 },
    SMILE: { instruction: 'Smile', minProbability: 0.7 },
    LOOK_STRAIGHT: { instruction: 'Look Straight', angle: 5 },
  };

  type DetectionActions = keyof typeof detections;
  const detectionsList: DetectionActions[] = [
    // 'BLINK',
    'TURN_HEAD_LEFT',
    'TURN_HEAD_RIGHT',

    'LOOK_STRAIGHT',
  ];

  const initialState = {
    faceDetected: 'no' as 'yes' | 'no',
    faceTooBig: 'no' as 'yes' | 'no',
    detectionsList,
    currentDetectionIndex: 0,
    progressFill: 0,
    processComplete: false,
  };

  interface Actions {
    FACE_DETECTED: 'yes' | 'no';
    FACE_TOO_BIG: 'yes' | 'no';
    NEXT_DETECTION: null;
  }

  interface Action<T extends keyof Actions> {
    type: T;
    payload: Actions[T];
  }

  type PossibleActions = {
    [K in keyof Actions]: Action<K>;
  }[keyof Actions];

  const handleNextDetection = (reducerState): typeof initialState => {
    const nextDetectionIndex = reducerState.currentDetectionIndex + 1;

    // skip 0 index
    const progressMultiplier = nextDetectionIndex + 1;

    const newProgressFill =
      (100 / (reducerState.detectionsList.length + 1)) * progressMultiplier;

    if (nextDetectionIndex === reducerState.detectionsList.length) {
      // success

      return {
        ...reducerState,
        processComplete: true,
        progressFill: newProgressFill,
      };
    }
    // next
    return {
      ...reducerState,
      currentDetectionIndex: nextDetectionIndex,
      progressFill: newProgressFill,
    };
  };

  const detectionReducer = (
    state: typeof initialState,
    action: PossibleActions
  ): typeof initialState => {
    switch (action.type) {
      case 'FACE_DETECTED':
        if (action.payload === 'yes') {
          return {
            ...state,
            faceDetected: action.payload,
            progressFill: 100 / (state.detectionsList.length + 1),
          };
        } else {
          // Reset
          return initialState;
        }
      case 'FACE_TOO_BIG':
        return {
          ...state,
          faceTooBig: action.payload,
        };
      case 'NEXT_DETECTION':
        return handleNextDetection(state);
        break;
      // next detection index

      default:
        throw new Error('Unexpected action type.');
    }
  };

  type VerificationPhoto = { side: string; imgData?: string };

  const [media, setMedia] = useState<VerificationPhoto[]>(
    [] as VerificationPhoto[]
  );
  const [state, dispatch] = useReducer(detectionReducer, initialState);
  //   const rollAngles = useRef<number[]>([]);

  const [isCameraVisible, setIsCameraVisible] = useState(false);

  const isLoaded = useRef(false);

  const detectFace = useRef(false);

  // navigation.addListener('focus', () => {
  //   setIsCameraVisible(true);
  // });

  useEffect(() => {
    setTimeout(() => {
      setIsCameraVisible(true);
    }, 1000);
  }, []);

  navigation.addListener('blur', () => {
    setIsCameraVisible(false);
  });

  useEffect(() => {
    setTimeout(() => {
      detectFace.current = true;
    }, 2000);
  }, []);

  const onFacesDetected = async (result: FaceDetectionResult) => {
    // 1. There is only a single face in the detection results.
    if (isModalVisible || !isLoaded.current || !detectFace.current) return;

    if (state.processComplete || isModalVisible) {
      return;
    }
    if (result.faces.length !== 1) {
      setMedia([]);
      dispatch({ type: 'FACE_DETECTED', payload: 'no' });
      return;
    }

    const face: FaceDetection = result.faces[0] as FaceDetection;
    const faceRect: Rect = {
      minX: face.bounds.origin.x,
      minY: face.bounds.origin.y,
      width: face.bounds.size.width,
      height: face.bounds.size.height,
    };

    // 2. The face is almost fully contained within the camera preview.
    // const edgeOffset = 50;
    // const faceRectSmaller: Rect = {
    //   width: faceRect.width - edgeOffset,
    //   height: faceRect.height - edgeOffset,
    //   minY: faceRect.minY + edgeOffset / 2,
    //   minX: faceRect.minX + edgeOffset / 2,
    // };
    // const previewContainsFace = contains({
    //   outside: PREVIEW_RECT,
    //   inside: faceRectSmaller,
    // });
    // if (!previewContainsFace) {
    //   dispatch({ type: 'FACE_DETECTED', payload: 'no' });
    //   return;
    // }

    if (state.faceDetected === 'no') {
      // 3. The face is not as big as the camera preview.
      const faceMaxSize = PREVIEW_SIZE;
      if (faceRect.width >= faceMaxSize && faceRect.height >= faceMaxSize) {
        dispatch({ type: 'FACE_TOO_BIG', payload: 'yes' });
        return;
      }

      if (state.faceTooBig === 'yes') {
        dispatch({ type: 'FACE_TOO_BIG', payload: 'no' });
      }
    }

    if (state.faceDetected === 'no') {
      dispatch({ type: 'FACE_DETECTED', payload: 'yes' });
    }

    // const handleBlink = () => {
    //   const leftEyeClosed =
    //     face.leftEyeOpenProbability <= detections.BLINK.minProbability;
    //   const rightEyeClosed =
    //     face.rightEyeOpenProbability <= detections.BLINK.minProbability;
    //   if (leftEyeClosed && rightEyeClosed) {
    //     dispatch({ type: 'NEXT_DETECTION', payload: null });
    //   }
    // };

    const addVerificationPhoto = async (side: string) => {
      const photo = media.filter((item) => item.side === side);
      if (photo.length > 0) return;
      if (cameraRef.current) {
        const picture = await cameraRef.current.takePictureAsync({
          base64: true,
          quality: 0.1,
        });

        try {
          // const url = await uploadImageToCloudinary({
          //   base64: `data:image/png;base64,${picture.base64 ?? ''}`,
          //   type: 'USER_PIC',
          // });
          setMedia((prev) => {
            if (!prev) {
              return [
                {
                  imgData: picture.uri,
                  side,
                },
              ];
            } else {
              return [
                ...prev,
                {
                  imgData: picture.uri,
                  side,
                },
              ];
            }
          });
        } catch (e) {
          console.log(e);
        }
      }
    };

    const handleStraightDetection = () => {
      const yawAngle = detections.LOOK_STRAIGHT.angle;
      if (Platform.OS === 'android') {
        if (face.yawAngle >= 350 || face.yawAngle <= 10) {
          setTimeout(() => {
            dispatch({ type: 'NEXT_DETECTION', payload: null });
          }, 2000);
        }
      } else if (-yawAngle <= face.yawAngle && face.yawAngle <= yawAngle) {
        setTimeout(() => {
          dispatch({ type: 'NEXT_DETECTION', payload: null });
        }, 2000);
      }
    };

    const detectionAction = state.detectionsList[state.currentDetectionIndex];

    switch (detectionAction) {
      //   case 'BLINK':
      //     handleBlink();
      //     return;

      case 'LOOK_STRAIGHT':
        handleStraightDetection();
        return;
      case 'TURN_HEAD_LEFT':
        // Negative angle is the when the face turns left
        if (Platform.OS === 'android') {
          if (face.yawAngle <= 330 && face.yawAngle >= 300) {
            addVerificationPhoto('left');
            dispatch({ type: 'NEXT_DETECTION', payload: null });
          }
          return;
        } else if (face.yawAngle <= detections.TURN_HEAD_LEFT.maxAngle) {
          addVerificationPhoto('left');
          dispatch({ type: 'NEXT_DETECTION', payload: null });
        }
        return;
      case 'TURN_HEAD_RIGHT':
        if (Platform.OS === 'android') {
          if (face.yawAngle >= 30 && face.yawAngle <= 60) {
            addVerificationPhoto('right');
            dispatch({ type: 'NEXT_DETECTION', payload: null });
          }
          return;
        }
        // Positive angle is the when the face turns right
        else if (face.yawAngle >= detections.TURN_HEAD_RIGHT.minAngle) {
          addVerificationPhoto('right');
          dispatch({ type: 'NEXT_DETECTION', payload: null });
        }
        return;
      case 'SMILE':
        // Higher probabiltiy is when smiling
        if (face.smilingProbability >= detections.SMILE.minProbability) {
          dispatch({ type: 'NEXT_DETECTION', payload: null });
        }
        return;
    }
  };

  //   const onSnap = async () => {
  //     let once = false;
  //     if (cameraRef.current && !once) {
  //       const options = { quality: 0.7, base64: true };
  //       const data = await cameraRef.current.takePictureAsync(options);
  //       const source = data.base64;
  //       once = true;
  //       console.log(source);
  //       // Do something with the captured image (source)
  //     }
  //   };

  const [isModalVisible, setIsModalVisible] = useState(false);

  useEffect(() => {
    if (state.processComplete) {
      const takePhoto = async () => {
        const photo = media.filter((item) => item.side === 'front');
        if (photo.length > 0 || isModalVisible) return;
        if (media.length < 2) return;
        setIsModalVisible(true);
        if (cameraRef.current) {
          const picture = await cameraRef.current.takePictureAsync({
            base64: true,
            quality: 0.1,
          });
          try {
            // const url = await uploadImageToCloudinary({
            //   base64: `data:image/png;base64,${picture.base64 ?? ''}`,
            //   type: 'USER_PIC',
            // });
            setMedia((prev) => {
              return [
                ...prev,
                {
                  imgData: picture.base64,
                  side: 'front',
                },
              ];
            });
            let requests = [] as Promise<string>[];
            if (media.length === 2) {
              requests = media.map((mediaData) => {
                return uploadImageToCloudinary({
                  base64: `data:image/png;base64,${mediaData.imgData ?? ''}`,
                  type: 'USER_PIC',
                  filePath: mediaData.imgData ?? '',
                });
              });
              requests.push(
                uploadImageToCloudinary({
                  base64: `data:image/png;base64,${picture.base64 ?? ''}`,
                  type: 'USER_PIC',
                  filePath: picture.uri,
                })
              );
            } else {
              requests = media.map((mediaData) => {
                return uploadImageToCloudinary({
                  base64: `data:image/png;base64,${mediaData.imgData ?? ''}`,
                  type: 'USER_PIC',
                  filePath: mediaData.imgData ?? '',
                });
              });
            }
            try {
              const urls = await Promise.all(requests);
              const payload = urls.map((url) => {
                return {
                  mediaType: 'verification',
                  photoUrl: url,
                  userMediaId: 0,
                };
              });
              await mutateAsync({
                userMediaVerification: payload,
              });
            } catch (e) {
              console.log(e);
            }
            // const payload = media.map((item) => {
            //   return {
            //     mediaType: item.mediaType,
            //     photoUrl: item.photoUrl,
            //     userMediaId: item.userMediaId,
            //   };
            // });
            // if (payload.length === 3) {
            //   await mutateAsync({
            //     userMediaVerification: payload,
            //   });
            // } else {
            //   await mutateAsync({
            //     userMediaVerification: [
            //       ...payload,
            //       {
            //         mediaType: 'verification',
            //         photoUrl: url,
            //         userMediaId: 0,
            //       },
            //     ],
            //   });
            // }

            setUploaded(true);
          } catch (e) {
            console.log(e);
            setUploaded(true);
          }
        } else {
          setTimeout(() => {
            navigation.goBack();
          }, 3000);
        }
      };
      takePhoto();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [navigation, state.processComplete, mutateAsync, media]);

  // const style = {
  //   borderColor: '#E1F5A2',
  //   borderWidth: borderRadii['xs'],
  //   borderRadius: PREVIEW_SIZE / 2,
  //   width: PREVIEW_SIZE,
  //   height: PREVIEW_SIZE,
  //   marginTop: PREVIEW_RECT.minY,
  //   marginLeft: PREVIEW_RECT.minX,
  // };

  const instructionStyle = (index) => {
    const HIGHLIGHT_COLOR = '#87C0E6';
    if (state.currentDetectionIndex == index) {
      return {
        color: colors.vampireBlack,
      };
    } else
      return {
        color: HIGHLIGHT_COLOR,
      };
  };

  const instructionsText = {
    initialPrompt: 'Position your face in the camera',
    performActions: 'Keep the device still and perform the following actions:',
    tooClose: `Face is too close, position your face\ninside the camera`,
    faceNotDetected: `Cannot detect your face`,
  };

  return (
    <ScreenFrame>
      <View style={[wrapperStyle, styles.wrapper]}>
        <View style={styles.header}>
          <IconButton
            colorScheme="white"
            icon={<BackIcon color={colors.blueTypo} size={dimensions[4]} />}
            size="md"
            onPress={navigateToPreviousScreen}
          />
          <StyledText variant="h2">Verify</StyledText>
        </View>

        {/* <MaskedView
          maskElement={
            <View
              style={{
                borderRadius: PREVIEW_SIZE / 2,
                height: PREVIEW_SIZE,
                width: PREVIEW_SIZE,
                marginTop: PREVIEW_RECT.minY,
                alignSelf: 'center',
                backgroundColor: colors.red,
                borderColor: colors.aquamarineGreen,
                borderWidth: 4,
              }}
            />
          }
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            bottom: 0,
            right: 0,
            borderColor: colors.aquamarineGreen,
          }}
        > */}
        {isCameraVisible ? (
          <Camera
            ref={cameraRef}
            ratio={'1:1'}
            type={CameraType.front}
            faceDetectorSettings={
              !isLoaded
                ? undefined
                : {
                    mode: FaceDetectorMode.fast,
                    detectLandmarks: FaceDetectorLandmarks.none,
                    runClassifications: FaceDetectorClassifications.none,
                    minDetectionInterval: 200,
                    tracking: false,
                  }
            }
            style={{
              // flex: 1,
              height: windowWidth,
              width: windowWidth,
            }}
            onFacesDetected={onFacesDetected}
            onCameraReady={() => {
              isLoaded.current = true;
            }}
          />
        ) : (
          <AnimatedLottieView
            autoPlay
            source={require('@lottie/profile-verification/loader.json')}
            style={{
              height: 300,
              width: 300,
            }}
          />
        )}
        {state.currentDetectionIndex === 0 && (
          <View
            style={{
              position: 'absolute',
              marginTop: PREVIEW_SIZE / 2 + wrapperStyle.paddingTop,
              left: 20,
              height: 70,

              width: 70,
            }}
          >
            <AnimatedLottieView
              autoPlay
              loop
              source={require('@assets/lottie/profile-verification/arrow.json')}
              style={{
                height: 70,
                width: 70,
                transform: [{ rotate: '90deg' }],
              }}
            />
          </View>
        )}
        {state.currentDetectionIndex === 1 && (
          <View
            style={{
              position: 'absolute',
              marginTop: PREVIEW_SIZE / 2 + wrapperStyle.paddingTop,

              height: 70,
              width: 70,
              right: 20,
            }}
          >
            <AnimatedLottieView
              autoPlay
              loop
              source={require('@assets/lottie/profile-verification/arrow.json')}
              style={{
                height: 70,
                width: 70,
                transform: [{ rotate: '270deg' }],
              }}
            />
          </View>
        )}
        {/* </MaskedView> */}
        {
          <View
            style={{
              justifyContent: 'center',
              flexDirection: 'column',
              alignItems: 'center',
              alignContent: 'center',
              gap: dimensions[1],
              marginTop: dimensions[2],
            }}
          >
            {state.faceDetected === 'yes' && state.faceTooBig === 'no' ? (
              <FastImage
                source={require('@assets/images/meme-swipe-screen/profile-pic-icon.webp')}
                style={styles.faceImage}
              />
            ) : (
              <FastImage
                source={require('@assets/images/profile-verification-screen/warning.webp')}
                style={{
                  height: 28,
                  width: 28,
                }}
              />
            )}
            <StyledText
              variant="b1-m"
              style={{
                alignSelf: 'center',
                flexWrap: 'wrap',
                textAlign: 'center',
              }}
            >
              {state.faceDetected === 'yes' &&
                state.faceTooBig === 'no' &&
                instructionsText.initialPrompt}
              {state.faceDetected === 'no' &&
                state.faceTooBig === 'no' &&
                instructionsText.faceNotDetected}

              {state.faceTooBig === 'yes' && instructionsText.tooClose}
            </StyledText>
          </View>
        }
        <View
          style={{
            alignItems: 'flex-start',
            position: 'absolute',
            //flex: 1,
            paddingHorizontal: dimensions[4],
            width: windowWidth - dimensions[5],
            gap: dimensions[4],
            height: 136,
            borderRadius: borderRadii['sm'],
            backgroundColor: colors.cardBG,
            justifyContent: 'center',
            marginTop: PREVIEW_RECT.minY + PREVIEW_SIZE + 80,
          }}
        >
          <View style={styles.instructionWrapper}>
            <StyledText style={instructionStyle(0)} variant="b-ultra">
              1. Turn your face left
            </StyledText>
            {state.currentDetectionIndex === 0 && (
              <AnimatedLottieView
                autoPlay
                loop
                source={require('@assets/lottie/profile-verification/processing.json')}
                style={{
                  height: 50,
                  width: 50,
                  position: 'absolute',
                  right: 0,
                  //  transform: [{ rotate: '270deg' }],
                }}
              />
            )}
            {state.currentDetectionIndex > 0 && (
              <FastImage
                source={require('@assets/images/common/circular-checkbox.webp')}
                style={{
                  height: 24,
                  width: 24,
                  position: 'absolute',
                  right: 0,
                }}
              />
            )}
          </View>
          <View style={styles.instructionWrapper}>
            <StyledText style={instructionStyle(1)} variant="b-ultra">
              2. Turn your face right
            </StyledText>
            {state.currentDetectionIndex === 1 && (
              <AnimatedLottieView
                autoPlay
                loop
                source={require('@assets/lottie/profile-verification/processing.json')}
                style={{
                  height: 50,
                  width: 50,
                  position: 'absolute',
                  right: 0,
                }}
              />
            )}
            {state.currentDetectionIndex > 1 && (
              <FastImage
                source={require('@assets/images/common/circular-checkbox.webp')}
                style={{
                  height: 24,
                  width: 24,
                  position: 'absolute',
                  right: 0,
                }}
              />
            )}
          </View>

          <View style={styles.instructionWrapper}>
            <StyledText style={instructionStyle(2)} variant="b-ultra">
              3. Look Straight
            </StyledText>
            {state.currentDetectionIndex === 2 &&
              state.processComplete == false && (
                <AnimatedLottieView
                  autoPlay
                  loop
                  source={require('@assets/lottie/profile-verification/processing.json')}
                  style={{
                    height: 50,
                    width: 50,
                    position: 'absolute',
                    right: 0,
                  }}
                />
              )}
            {state.processComplete === true && (
              <FastImage
                source={require('@assets/images/common/circular-checkbox.webp')}
                style={{
                  height: 24,
                  width: 24,
                  position: 'absolute',
                  right: 0,
                }}
              />
            )}
          </View>
          {/* <Text style={styles.instructions}>
            {state.faceDetected === 'no' &&
              state.faceTooBig === 'no' &&
              instructionsText.initialPrompt}

            {state.faceTooBig === 'yes' && instructionsText.tooClose}

            {state.faceDetected === 'yes' &&
              state.faceTooBig === 'no' &&
              instructionsText.performActions}
          </Text>
          <Text style={styles.action}>
            {state.faceDetected === 'yes' &&
              state.faceTooBig === 'no' &&
              detections[state.detectionsList[state.currentDetectionIndex]]
                .instruction}
          </Text> */}
        </View>
      </View>
      <Modal transparent animationType="fade" visible={isModalVisible}>
        <View
          style={{
            flex: 1,
            justifyContent: 'center',
            alignItems: 'center',
            backgroundColor: colors.black + convertBase100ToHex(40),
          }}
        >
          {!uploaded ? (
            <AnimatedLottieView
              autoPlay
              source={require('@lottie/profile-verification/loader.json')}
              style={{
                height: 80,
                width: 80,
              }}
            />
          ) : null}
          {uploaded ? (
            <AnimatedLottieView
              autoPlay
              loop={false}
              source={require('@lottie/profile-verification/success.json')}
              style={{
                height: 160,
                width: 160,
              }}
              onAnimationFinish={() => {
                AnalyticsManager.logEvent({
                  eventType: EventEnum.VerificationScreen,
                  eventName: 'Verification Process Completed',
                });
                setTimeout(() => {
                  // client.setQueryData(
                  //   QueryKeyGenerator.SelfUser(),
                  //   (prev: UserProfile) => {
                  //     return {
                  //       ...prev,
                  //       verificationState: 'UNDER_REVIEW',
                  //       showVerificationModal: true,
                  //     };
                  //   }
                  // );
                  navigation.goBack();
                  if (navigation.canGoBack()) navigation.goBack();
                  setIsModalVisible(false);
                }, 2000);
              }}
            />
          ) : null}
        </View>
      </Modal>
    </ScreenFrame>
  );
};

export default CameraVerificationScreen;
