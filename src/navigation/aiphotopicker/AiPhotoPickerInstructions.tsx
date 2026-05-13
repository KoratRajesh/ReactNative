import * as Haptics from 'expo-haptics';
import * as MediaLibrary from 'expo-media-library';

import {
  Alert,
  Image,
  Linking,
  Modal,
  Pressable,
  StyleSheet,
  TouchableOpacity,
  View,
} from 'react-native';
import { AnalyticsManager, EventEnum } from '@managers';
import {
  BackWithShaftIcon,
  BotIcon,
  BottomModal,
  BottomModalRef,
  CameraIcon,
  CrossIcon,
  DeleteIcon,
  DisableIcon,
  Divider,
  GalleryIcon,
  OutlinedText,
  PrimaryButton,
  ReloadIcon,
  StyledText,
  SunIcon,
  TopNavIconButton,
} from '@components';
import {
  Camera,
  useCameraDevice,
  useCameraPermission,
} from 'react-native-vision-camera';
import {
  MetaInfoStorageKeys,
  StorageKeys,
  asyncStorage,
  primitiveStorage,
} from '@storage';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import Svg, { Circle, Path } from 'react-native-svg';
import { borderRadii, borderWidths, colors, dimensions } from '@foundation';
import { useNavigation, useRoute } from '@react-navigation/native';

import AiPhotoPickerModule from '../../../modules/ai-photo-picker/src/AiPhotoPickerModule';
import AnimatedLottieView from 'lottie-react-native';
import BackToPreviousModal from './BackToPreviousModal';
import FastImage from '@d11/react-native-fast-image';
import { LinearGradient } from 'expo-linear-gradient';
import { LoaderModal } from '@navigation/flows/PostOnboarding/screens/Monetization/screens/Pricing/components';
import { copyFileToDocuments } from '@utils/media/copyFileToDocuments';
import { navigate } from '@navigation/NavigationService';
import styles from '../flows/PostOnboarding/screens/ProfileVerification/screens/RekogVerification/styles';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useUserDetailsQuery } from '@hooks';

export let POP_PAGES = 1;
const AiPhotoPickerInstructions: React.FC = () => {
  const faceNotFoundModalRef = useRef<BottomModalRef>(null);
  const isComponentMounted = useRef<boolean>(false);
  const navigation = useNavigation();
  const route = useRoute();
  const [previouslyOpened, setPreviouslyOpened] = useState<
    'camera' | 'gallery'
  >('gallery');
  const photoAssistantModalRef = useRef<BottomModalRef>(null);
  const [isTakeSelfiModalVisible, setIsTakeSelfiModalVisible] = useState(false);
  const [showCamera, setShowCamera] = useState(false);

  useEffect(() => {
    let timeout: ReturnType<typeof setTimeout>;
    if (isTakeSelfiModalVisible) {
      timeout = setTimeout(() => setShowCamera(true), 50);
    } else {
      setShowCamera(false);
    }
    return () => clearTimeout(timeout);
  }, [isTakeSelfiModalVisible]);

  const { top } = useSafeAreaInsets();
  const wrapperStyles = { paddingTop: Math.max(top, dimensions[12]) };
  const { hasPermission, requestPermission } = useCameraPermission();
  const [checkFaceAvailablity, setCheckFaceAvailablity] = useState(false);
  const [askConfirmation, setAskConfirmation] = useState<boolean>(false);
  const [showConfirmation, setShowConfirmation] = useState(true);
  const { maxLimit, openMediaPicker, isOnboarding, onSave } = route.params as {
    maxLimit: number;
    openMediaPicker: () => void;
    isOnboarding?: boolean;
    onSave?: (photos: string[]) => void;
  };

  const cachedReferencePhotoSource = useRef<string>('');
  useEffect(() => {
    if (isComponentMounted.current) {
      return;
    }
    const checkCachedPhoto = async () => {
      const cachedReferencePhoto =
        (await asyncStorage.getItem(StorageKeys.CachedReferenceImagePath)) ||
        '';
      cachedReferencePhotoSource.current = cachedReferencePhoto;
      if (cachedReferencePhoto) {
        setAskConfirmation(true);
      }
      // TODO confirm amir we may need to remove this
      if (isOnboarding && cachedReferencePhoto) {
        navigateToNextScreen(cachedReferencePhoto, 'gallery');
      }
    };
    checkCachedPhoto();
    isComponentMounted.current = true;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleBackPress = useCallback(() => {
    navigation.goBack();
  }, [navigation]);

  const onNoPhotoFound = useCallback(() => {
    faceNotFoundModalRef.current?.present();
  }, []);

  const navigateToNextScreen = useCallback(
    async (photoPath: string, from: 'selfie' | 'gallery') => {
      if (!photoPath) return;
      await asyncStorage.setItem(
        StorageKeys.CachedReferenceImagePath,
        photoPath
      );
      try {
        const { status, accessPrivileges } =
          await MediaLibrary.getPermissionsAsync(false, ['photo']);
        const permissionGranted =
          status === 'granted' && accessPrivileges === 'all';
        if (permissionGranted) {
          POP_PAGES = 3;
          faceNotFoundModalRef.current?.dismiss();
          photoAssistantModalRef.current?.dismiss();
          navigate('ScanPhotos', {
            referenceImage: photoPath,
            maxLimit: maxLimit,
            openMediaPicker,
            isOnboarding,
            onNoPhotoFound,
            userPhotoType: from,
            onSave,
          });
          // AiPhotoPickerModule.clearObjectBoxDatabase();
        } else {
          POP_PAGES = 4;
          navigate('FullGalleryAccess', {
            referenceImage: photoPath,
            openMediaPicker,
            isOnboarding,
            maxLimit: maxLimit,
            onSave,
          });
        }
      } catch (error) {
        console.log('>>navigateToNextScreen', error);
      }
    },
    [maxLimit, openMediaPicker, isOnboarding, onNoPhotoFound, onSave]
  );

  const { data: userInfo } = useUserDetailsQuery({
    select: (data) => ({
      poseChallengeLog: data.poseChallengeLog,
      verificationState: data.verificationState,
    }),
  });

  const logEvent = useCallback(
    (
      eventType: EventEnum,
      eventName: string,
      properties?: Record<string, unknown>
    ) => {
      AnalyticsManager.logEvent({
        eventType: eventType,
        eventName: eventName,
        properties: {
          is_profile_verified: userInfo?.verificationState === 'VERIFIED',
          ...(properties ?? {}),
        },
      });
    },
    [userInfo?.verificationState]
  );

  useEffect(() => {
    logEvent(EventEnum.UploadSamplePhoto, 'Appeared');
  }, [logEvent]);

  const openImagePicker = useCallback(async () => {
    try {
      photoAssistantModalRef.current?.dismiss();
      setIsTakeSelfiModalVisible(false);
      navigation.navigate('MediaPicker', {
        isOnboarding: false,
        maxLimit: 1,
        flow: 'ai_photo_picker',
        onSelectPhotos: async (photos: string[]) => {
          if (!photos?.length) {
            return;
          }
          const image = { path: photos[0] };
          setImagePath(image.path);
          setPreviouslyOpened('gallery');

          setCheckFaceAvailablity(true);
          const isFaceAvailable = await AiPhotoPickerModule.isFaceAvailable(
            image.path
          );
          setCheckFaceAvailablity(false);
          if (!isFaceAvailable) {
            photoAssistantModalRef.current?.present();
            logEvent(EventEnum.SamplePhotoError, 'Appeared');
            return;
          }
          navigateToNextScreen(image.path, 'gallery');
        },
      });
    } catch (error) {
      console.log(error);
    }
  }, [logEvent, navigateToNextScreen, navigation]);

  const openCamera = useCallback(async () => {
    photoAssistantModalRef.current?.dismiss();
    setPreviouslyOpened('camera');

    if (hasPermission) {
      setIsTakeSelfiModalVisible(true);
    } else {
      const status = await requestPermission();
      if (!status) {
        Alert.alert(
          'This feature requires camera access',
          'In phone settings, tap Schmooze and turn on camera',
          [
            {
              text: 'Not now',
            },
            {
              text: 'Open Settings',
              onPress: () => {
                Linking.openSettings();
              },
            },
          ]
        );
      } else {
        setIsTakeSelfiModalVisible(true);
      }
    }
  }, [hasPermission, requestPermission]);

  const loaderLottieRef = useRef<AnimatedLottieView>(null);

  const capturePhoto = useCallback(
    async (photoPath: string) => {
      try {
        if (!photoPath) {
          return;
        }
        photoPath = await copyFileToDocuments(photoPath);
        setImagePath(photoPath);
        setIsTakeSelfiModalVisible(false);
        // Wait for the selfie modal slide-out animation (~300ms) to fully
        // complete on iOS before showing the loader and navigating.
        // Without this, the screen push fires while the modal is still
        // animating, pinning the iOS render thread and causing a freeze.
        await new Promise<void>((resolve) => setTimeout(resolve, 400));
        setCheckFaceAvailablity(true);
        const isFaceAvailable = await AiPhotoPickerModule.isFaceAvailable(
          photoPath
        );
        setCheckFaceAvailablity(false);
        if (!isFaceAvailable) {
          photoAssistantModalRef.current?.present();
          logEvent(EventEnum.SamplePhotoError, 'Appeared');
          return;
        }
        navigateToNextScreen(photoPath, 'selfie');
      } catch (error) {
        console.log('>>capturePhoto', error);
        logEvent(EventEnum.SamplePhotoError, 'Appeared');
        photoAssistantModalRef.current?.present();
      }
    },
    [logEvent, navigateToNextScreen]
  );

  const [imagePath, setImagePath] = useState('');
  const useAiPhotoPicker =
    primitiveStorage.getBoolean(MetaInfoStorageKeys.UsedAiPhotoPicker) ?? false;
  const showConfirmationModal =
    showConfirmation && askConfirmation && !useAiPhotoPicker;
  return (
    <View
      style={[
        {
          flex: 1,
          backgroundColor: colors.background.arcticBlue,
        },
        wrapperStyles,
      ]}
    >
      <View
        style={{
          paddingHorizontal: dimensions[5],
          flexDirection: 'row',
          alignItems: 'center',
          gap: dimensions[3],
        }}
      >
        <TopNavIconButton
          icon={<BackWithShaftIcon size={dimensions[4]} />}
          onPress={() => navigation.canGoBack() && navigation.goBack()}
        />
        <View
          style={{
            flex: 1,
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <View style={{ flex: 1 }}>
            <OutlinedText variant="h2">{'Pick one photo'}</OutlinedText>
          </View>
          <AiStepProgressInfo completePercent={33} title="1/3" />
        </View>
      </View>
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
        <View
          style={{
            paddingTop: dimensions[20],
            paddingBottom: dimensions[5],
            paddingHorizontal: dimensions[4],
            margin: dimensions[5],
            backgroundColor: colors.background.white,
            borderRadius: borderRadii.md,
            justifyContent: 'center',
            gap: dimensions[7],
            overflow: 'hidden',
          }}
        >
          <View
            style={{
              position: 'absolute',
              top: 0,
              left: 0,
              right: 0,
              height: dimensions[15],
            }}
          >
            <LinearGradient
              colors={['#FAFFEB', '#F1F6DF']}
              style={[StyleSheet.absoluteFillObject, { height: 44 }]}
            />
            <View
              style={{
                position: 'absolute',
                width: '100%',
                top: 44,
              }}
            >
              <Svg
                height={dimensions[7]}
                preserveAspectRatio="none"
                viewBox="0 0 1 1"
                width="100%"
              >
                <Path
                  d="M 0,0 Q 0.5,1 1,0"
                  fill={'#F1F6DF'}
                  strokeWidth={0.01}
                />
              </Svg>
            </View>
            <View
              style={{
                marginTop: dimensions[4],
                backgroundColor: colors.common.white,
                gap: dimensions[2],
                flexDirection: 'row',
                alignItems: 'center',
                alignSelf: 'center',
                borderWidth: 1.2,
                borderRadius: borderRadii.full,
                borderColor: colors.divider.dividerGreenDiv,
                height: dimensions[6],
                paddingHorizontal: dimensions[1.5],
              }}
            >
              <BotIcon color={colors.greenShades.gShadesGreen_3} size={12} />
              <StyledText
                style={{
                  letterSpacing: 1.5,
                  fontSize: 10,
                  lineHeight: 14,
                  color: colors.greenShades.gShadesGreen_3,
                }}
              >
                AI PHOTO SELECTOR
              </StyledText>
            </View>
          </View>
          <FastImage
            source={require('@assets/images/aiphotopicker/ai-face.webp')}
            style={{
              alignSelf: 'center',
              width: 100,
              height: 100,
              borderRadius: 50,
            }}
          />
          <View style={{ gap: dimensions[3] }}>
            <StyledText style={{ textAlign: 'center' }} variant="h2">
              Upload your sample photo
            </StyledText>
            <StyledText
              style={{
                textAlign: 'center',
                color: colors.typography.onyx,
              }}
            >
              Our AI will match your face and pick your photos quickly
            </StyledText>
          </View>
          <View style={{ gap: dimensions[5] }}>
            <PrimaryButton
              icon={<CameraIcon />}
              isDisabled={checkFaceAvailablity}
              label="Take a selfie"
              size="lg"
              onPress={() => {
                logEvent(EventEnum.UploadSamplePhoto, 'Option Selected', {
                  option: 'selfie',
                });
                openCamera();
              }}
            />
            <Pressable
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                justifyContent: 'center',
                gap: dimensions[2],
              }}
              onPress={() => {
                logEvent(EventEnum.UploadSamplePhoto, 'Option Selected', {
                  option: 'gallery',
                });
                openImagePicker();
              }}
            >
              <GalleryIcon />
              <StyledText style={{ color: colors.primary.yaleBlue }}>
                Pick one from gallery
              </StyledText>
            </Pressable>
          </View>
        </View>
      </View>
      <View
        style={{
          paddingHorizontal: dimensions[5],
          paddingBottom: dimensions[6],
          gap: dimensions[4],
        }}
      >
        <View
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            gap: dimensions[2],
          }}
        >
          <DisableIcon color={colors.typography.blueDisabled_2} size={16} />
          <StyledText
            variant="b2-m"
            style={{
              color: colors.typography.onyx,
              flex: 1,
            }}
          >
            Your photos are not stored on schmooze
          </StyledText>
        </View>
        <Divider color={colors.divider.dividerBlueDiv} />
        <View
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            gap: dimensions[2],
          }}
        >
          <DeleteIcon
            color={colors.typography.blueDisabled_2}
            fillColor={colors.common.transparent}
            size={18}
            strokeWidth={2}
          />
          <StyledText
            variant="b2-m"
            style={{
              color: colors.typography.onyx,
              flex: 1,
            }}
          >
            Your sample photo will not be used on your profile.
          </StyledText>
        </View>
        {/* <View
          style={{
            paddingTop: 4,
            justifyContent: 'center',
            flexDirection: 'row',
            alignItems: 'center',
          }}
        >
          <StyledText style={{ color: colors.primary.yaleBlue }} variant="b2-m">
            Learn more
          </StyledText>
          <FastImage
            source={require('@assets/images/chat-screen/linkIcon.webp')}
            style={{
              width: dimensions[4],
              height: dimensions[4],
              marginLeft: dimensions[2],
            }}
          />
        </View> */}
      </View>
      <BottomModal ref={photoAssistantModalRef}>
        <InappropriatePhotoModal
          openCamera={openCamera}
          openImagePicker={openImagePicker}
          previouslyOpened={previouslyOpened}
          uri={imagePath}
        />
      </BottomModal>
      <Modal
        statusBarTranslucent
        // animationType="slide"
        visible={isTakeSelfiModalVisible}
        onRequestClose={() => setIsTakeSelfiModalVisible(false)}
      >
        {showCamera ? (
          <TakeSelfiModal
            onCapture={capturePhoto}
            onClose={() => setIsTakeSelfiModalVisible(false)}
          />
        ) : null}
      </Modal>
      <Modal
        statusBarTranslucent
        transparent
        animationType="fade"
        visible={showConfirmationModal}
      >
        <View
          style={{
            flex: 1,
            justifyContent: 'center',
            paddingHorizontal: dimensions[10],
          }}
        >
          <View
            style={{
              ...StyleSheet.absoluteFillObject,
              backgroundColor: colors.common.black,
              opacity: 0.8,
              position: 'absolute',
            }}
          />
          <View
            style={{
              backgroundColor: colors.background.white,
              borderRadius: borderRadii.lg,
            }}
          >
            <View
              style={{
                padding: dimensions[4],
                alignItems: 'center',
              }}
            >
              <FastImage
                source={{
                  uri: cachedReferencePhotoSource.current?.startsWith('file://')
                    ? cachedReferencePhotoSource.current
                    : 'file://' + cachedReferencePhotoSource.current,
                }}
                style={{
                  width: 113,
                  height: 164,
                  borderRadius: 16,
                  marginBottom: dimensions[6],
                }}
              />
              <StyledText style={{ textAlign: 'center' }} variant="h2">
                Is this you?
              </StyledText>
              <StyledText
                variant="b1-m"
                style={{
                  color: colors.typography.onyx,
                  marginTop: dimensions[2],
                  textAlign: 'center',
                }}
              >
                Ensure you pick your photo, face clearly visible with good
                lighting, no blurring
              </StyledText>
              <View
                style={{
                  marginTop: dimensions[6],
                  flexDirection: 'row',
                  gap: 12,
                }}
              >
                <Pressable
                  style={{
                    alignItems: 'center',
                    backgroundColor: colors.primary.blueShadesBlue_10,
                    borderColor: colors.primary.yaleBlue,
                    borderRadius: borderRadii['full'],
                    borderWidth: borderWidths.medium,
                    flex: 1,
                    height: 36,
                    justifyContent: 'center',
                  }}
                  onPress={() => {
                    setShowConfirmation(false);
                    navigateToNextScreen(
                      cachedReferencePhotoSource.current,
                      'gallery'
                    );
                  }}
                >
                  <StyledText
                    style={{ color: colors.primary.yaleBlue }}
                    variant="b1-m"
                  >
                    Yes
                  </StyledText>
                </Pressable>
                <Pressable
                  style={{
                    alignItems: 'center',
                    backgroundColor: colors.primary.blueShadesBlue_10,
                    borderColor: colors.primary.yaleBlue,
                    borderRadius: borderRadii['full'],
                    borderWidth: borderWidths.medium,
                    flex: 1,
                    height: 36,
                    justifyContent: 'center',
                  }}
                  onPress={() => {
                    AiPhotoPickerModule.expirePhotoPickerCache();
                    asyncStorage.removeItem(
                      StorageKeys.CachedReferenceImagePath
                    );
                    setAskConfirmation(false);
                  }}
                >
                  <StyledText
                    style={{ color: colors.primary.yaleBlue }}
                    variant="b1-m"
                  >
                    No
                  </StyledText>
                </Pressable>
              </View>
            </View>
          </View>
        </View>
      </Modal>
      <Modal
        statusBarTranslucent
        transparent
        animationType="fade"
        visible={checkFaceAvailablity}
        onDismiss={() => loaderLottieRef.current?.reset()}
        onShow={() => loaderLottieRef.current?.play()}
      >
        <LoaderModal ref={loaderLottieRef} />
      </Modal>

      <BottomModal ref={faceNotFoundModalRef}>
        <BackToPreviousModal
          imageUri={imagePath}
          primaryCtaLabel="Pick photo from gallery"
          secondaryCtaLabel="Take a selfie"
          subTitle="Make sure you select your own photo and have more photos of yours in your gallery"
          tertiaryCtaLabel="Exit ADD QUICKLY"
          title="Face not found in gallery, reselect your sample photo"
          onPrimaryCtaPress={() => {
            logEvent(EventEnum.PickingYourPhotos, 'Error - Option Selected', {
              option: 'pick_photo_from_gallery',
            });
            faceNotFoundModalRef.current?.dismiss();
            openImagePicker();
          }}
          onSecondaryCtaPress={() => {
            logEvent(EventEnum.PickingYourPhotos, 'Error - Option Selected', {
              option: 'take_selfie',
            });
            faceNotFoundModalRef.current?.dismiss();
            openCamera();
          }}
          onTertiaryCtaPress={() => {
            logEvent(EventEnum.PickingYourPhotos, 'Error - Option Selected', {
              option: 'exit_ai_picker',
            });
            handleBackPress();
          }}
        />
      </BottomModal>
    </View>
  );
};

export default AiPhotoPickerInstructions;

type InappropriatePhotoModalProp = {
  openCamera: () => void;
  openImagePicker: () => void;
  previouslyOpened: 'camera' | 'gallery';
  uri: string;
};

const InappropriatePhotoModal = ({
  openCamera,
  openImagePicker,
  previouslyOpened,
  uri,
}: InappropriatePhotoModalProp) => {
  const { data: userInfo } = useUserDetailsQuery({
    select: (data) => ({
      poseChallengeLog: data.poseChallengeLog,
      verificationState: data.verificationState,
    }),
  });
  const logEvent = useCallback(
    (
      eventType: EventEnum,
      eventName: string,
      properties?: Record<string, unknown>
    ) => {
      AnalyticsManager.logEvent({
        eventType: eventType,
        eventName: eventName,
        properties: {
          is_profile_verified: userInfo?.verificationState === 'VERIFIED',
          ...(properties ?? {}),
        },
      });
    },
    [userInfo?.verificationState]
  );

  const tryAgain = useCallback(() => {
    logEvent(EventEnum.SamplePhotoError, 'Option Selected', {
      option: 'try_again',
    });
    if (previouslyOpened === 'camera') {
      openCamera();
    } else {
      openImagePicker();
    }
  }, [logEvent, previouslyOpened, openCamera, openImagePicker]);

  return (
    <View
      style={{
        backgroundColor: colors.background.white,
        borderRadius: borderRadii.md,
        alignItems: 'center',
        justifyContent: 'center',
        padding: dimensions[4],
        paddingBottom: dimensions[6],
      }}
    >
      <View>
        <FastImage
          source={{ uri }}
          style={{
            width: 80,
            aspectRatio: 1,
            borderRadius: 40,
          }}
        />
        <FastImage
          source={require('@images/profile-verification-screen/warning-border.webp')}
          style={{
            position: 'absolute',
            bottom: 4,
            right: -2,
            height: 20,
            aspectRatio: 1,
          }}
        />
      </View>

      <View style={{ height: dimensions[6] }} />
      <StyledText style={{ textAlign: 'center' }} variant="h3">
        {`We couldn't use this photo`}
      </StyledText>
      <View style={{ height: dimensions[3] }} />
      <StyledText
        style={{ color: colors.typography.onyx, textAlign: 'center' }}
        variant="b1-m"
      >
        {previouslyOpened === 'camera'
          ? 'Ensure you take selfie in good lighting and keep the camera still'
          : 'Ensure you pick your photo, face clearly visible with good lighting, no blurring'}
      </StyledText>
      <View style={{ height: dimensions[6] }} />
      <View style={{ width: '100%' }}>
        <PrimaryButton
          icon={<ReloadIcon />}
          label="Try again"
          onPress={tryAgain}
        />
      </View>
      <View style={{ height: dimensions[5] }} />
      <TouchableOpacity
        style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}
        onPress={() => {
          logEvent(EventEnum.SamplePhotoError, 'Option Selected', {
            option: previouslyOpened !== 'camera' ? 'selfie' : 'gallery',
          });
          if (previouslyOpened !== 'camera') {
            openCamera();
          } else {
            openImagePicker();
          }
        }}
      >
        {previouslyOpened !== 'camera' ? (
          <CameraIcon color={colors.primary.yaleBlue} />
        ) : (
          <GalleryIcon color={colors.primary.yaleBlue} />
        )}
        <StyledText style={{ color: colors.primary.yaleBlue }} variant="b1-m">
          {previouslyOpened !== 'camera'
            ? 'Take a selfie'
            : 'Pick one from gallery'}
        </StyledText>
      </TouchableOpacity>
    </View>
  );
};

type TakeSelfiModalProp = {
  onClose: () => void;
  onCapture: (photoPath: string) => void;
};
const TakeSelfiModal = ({ onClose, onCapture }: TakeSelfiModalProp) => {
  const { top } = useSafeAreaInsets();
  const device = useCameraDevice('front');
  const camera = useRef<Camera>(null);
  const [isCameraActive, setIsCameraActive] = useState(true);
  const wrapperStyle = {
    paddingTop: Math.max(top, dimensions[12]),
  };

  const handleCapture = useCallback(async () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
    if (!camera.current) {
      console.log('Camera ref not available');
      return;
    }

    try {
      const photo = await camera.current.takePhoto({
        flash: 'off',
      });
      // Deactivate the camera session before navigating so AVCaptureSession
      // fully releases on iOS before ScanPhotos mounts.
      setIsCameraActive(false);
      onCapture(photo.path);
    } catch (error) {
      console.error('Failed to take photo:', error);
    }
  }, [onCapture]);
  return (
    <View style={styles.fallbackView}>
      <View style={[styles.wrapper, wrapperStyle]}>
        <View style={styles.header}>
          <TopNavIconButton
            icon={<CrossIcon size={dimensions[5]} />}
            onPress={onClose}
          />
          <OutlinedText>Take a selfie</OutlinedText>
        </View>
        <View style={styles.innerWrapper}>
          <View style={styles.infoHeader}>
            <View style={styles.infoHeaderInside}>
              <StyledText style={styles.infoText} variant="h3">
                Fit your face & capture
              </StyledText>
            </View>
            <FastImage
              resizeMode="contain"
              source={require('@assets/images/common/tooltip-green.webp')}
              style={styles.tooltipIcon}
            />
          </View>
          <View style={styles.cameraView}>
            {device ? (
              <Camera
                ref={camera}
                photo
                device={device}
                isActive={isCameraActive}
                style={styles.camera}
              />
            ) : null}
          </View>
        </View>
      </View>
      <View
        style={{
          margin: dimensions[4],
          backgroundColor: colors.primary.blueShadesBlue_11,
          borderRadius: borderRadii.md,
          alignItems: 'flex-start',
          padding: dimensions[4],
        }}
      >
        <View style={{ flexDirection: 'row' }}>
          <Image
            source={require('@assets/images/aiphotopicker/incognito.webp')}
            style={{
              width: dimensions[4],
              height: dimensions[4],
              marginRight: dimensions[2],
              top: 2,
            }}
          />
          <StyledText
            style={{ color: colors.typography.onyx, flexShrink: 1 }}
            variant="b2-m"
          >
            Don’t cover your face with a sunglasses or mask
          </StyledText>
        </View>
        <View style={{ height: dimensions[4] }} />
        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
          <SunIcon
            color={colors.primary.blueShadesBlue_4}
            size={dimensions[4]}
          />
          <StyledText
            style={{ color: colors.typography.onyx, flexShrink: 1 }}
            variant="b2-m"
          >
            {'  '}Ensure you’re in good lighting
          </StyledText>
        </View>
      </View>
      <View style={styles.buttonWrapper}>
        <PrimaryButton
          icon={<CameraIcon />}
          label={`Capture`}
          onPress={handleCapture}
        />
      </View>
    </View>
  );
};

export const AiStepProgressInfo = ({
  completePercent,
  title,
}: {
  completePercent: number;
  title: string;
}) => {
  const size = 34;
  const strokeWidth = 3;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset =
    circumference - (circumference * Math.min(completePercent, 100)) / 100;

  return (
    <View
      style={{
        height: 40,
        width: 40,
        justifyContent: 'center',
        alignItems: 'center',
      }}
    >
      <Svg
        fill="none"
        height={size}
        viewBox={`0 0 ${size} ${size}`}
        width={size}
      >
        {/* Background ring */}
        <Circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke={colors.divider.dividerBlueDiv}
          strokeDasharray={circumference}
          strokeLinecap="round"
          strokeWidth={strokeWidth}
        />

        {/* Progress ring */}
        <Circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke={colors.primary.yaleBlue}
          strokeDasharray={circumference}
          strokeDashoffset={strokeDashoffset}
          strokeLinecap="round"
          strokeWidth={strokeWidth}
          transform={`rotate(-90 ${size / 2} ${size / 2})`} // start from top
        />
      </Svg>

      {/* Center title */}
      <StyledText
        variant="b2-m"
        style={{
          color: colors.primary.yaleBlue,
          position: 'absolute',
          textAlign: 'center',
        }}
      >
        {title}
      </StyledText>
    </View>
  );
};
