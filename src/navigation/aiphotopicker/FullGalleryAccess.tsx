import * as MediaLibrary from 'expo-media-library';

import {
  AppState,
  Dimensions,
  Image,
  Linking,
  Modal,
  Pressable,
  StyleSheet,
  TouchableOpacity,
  View,
} from 'react-native';
import {
  BackWithShaftIcon,
  BaseButton,
  BottomModal,
  BottomModalRef,
  DeleteIcon,
  OutlinedText,
  RefreshIcon,
  StyledText,
  TopNavIconButton,
  Triangle,
} from '@components';
import {
  StackActions,
  useNavigation,
  useRoute,
} from '@react-navigation/native';
import { borderRadii, colors, dimensions } from '@foundation';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

import AiPhotoPickerModule from '../../../modules/ai-photo-picker/src/AiPhotoPickerModule';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { BackToPreviousModal2 } from '.';
import FastImage from '@d11/react-native-fast-image';
import { ProgressRing } from '@navigation/flows/PostOnboarding/screens/UserProfile/screens/UserProfileOverview/components';
import { StorageKeys } from '@storage';
import { navigate } from '@navigation/NavigationService';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

type RouteParams = {
  referenceImage: string;
  openMediaPicker: ({ isUpdate }: { isUpdate: boolean }) => void;
  isOnboarding?: boolean;
};

const FullGalleryAccess = () => {
  const backToPreviousModalRef = useRef<BottomModalRef>(null);
  const navigation = useNavigation();
  const route = useRoute();
  const { top } = useSafeAreaInsets();
  const [nudgeForFullScreen, setNudgeForFullScreen] = useState(false);
  const firstInstanceRef = useRef<View>(null);
  const [buttonPosition, setButtonPosition] = useState({
    x: 0,
    y: 0,
    width: 0,
    height: 0,
    pageX: 0,
    pageY: 0,
  });

  const {
    referenceImage = '',
    openMediaPicker,
    isOnboarding,
  } = route.params as RouteParams;
  const handleBackPress = useCallback(() => {
    navigation.dispatch(StackActions.pop(2));
  }, [navigation]);
  const requestFullGalleryAccess = useCallback(async () => {
    try {
      const { status, canAskAgain } = await MediaLibrary.getPermissionsAsync(
        false,
        ['photo']
      );
      let permissionGranted = status === 'granted';

      if (!permissionGranted && canAskAgain) {
        const response = await MediaLibrary.requestPermissionsAsync(false, [
          'photo',
        ]);
        permissionGranted =
          response.granted && response.accessPrivileges === 'all';
      }
      if (!permissionGranted) {
        const { canAskAgain } = await MediaLibrary.getPermissionsAsync(false, [
          'photo',
        ]);
        if (canAskAgain && nudgeForFullScreen == false) {
          setNudgeForFullScreen(true);
        } else {
          Linking.openSettings();
        }
      } else {
        // AiPhotoPickerModule.clearObjectBoxDatabase();
        navigate('ScanPhotos', {
          referenceImage: referenceImage,
          isOnboarding: isOnboarding,
        });
      }
    } catch (error) {
      Linking.openSettings();
    }
  }, [referenceImage, isOnboarding, nudgeForFullScreen]);
  const expireCacheAndGoToRoot = useCallback(async () => {
    await AsyncStorage.removeItem(StorageKeys.CachedReferenceImagePath);
    navigation.canGoBack() && navigation.goBack();
    AiPhotoPickerModule.expirePhotoPickerCache();
  }, [navigation]);
  const requestGalleryPermission = useCallback(async () => {
    const { status } = await MediaLibrary.getPermissionsAsync(false, ['photo']);

    const permissionGranted = status === 'granted';
    if (permissionGranted) {
      // AiPhotoPickerModule.clearObjectBoxDatabase();
      navigate('ScanPhotos', {
        referenceImage: referenceImage,
      });
    }
  }, [referenceImage]);

  useEffect(() => {
    requestGalleryPermission();
  }, [requestGalleryPermission]);

  useEffect(() => {
    const handleAppStateChange = (nextAppState: string) => {
      if (nextAppState === 'active') {
        requestGalleryPermission();
      }
    };

    const subscription = AppState.addEventListener(
      'change',
      handleAppStateChange
    );

    return () => {
      subscription?.remove();
    };
  }, [requestGalleryPermission]);
  const fullGalleryAccessButton = useMemo(() => {
    return (
      <BaseButton
        label="Allow full access"
        size="lg"
        style={{ width: Dimensions.get('window').width * 0.7 }}
        icon={
          <Image
            source={require('@images/aiphotopicker/gallery-blank.png')}
            style={{ width: dimensions[4], height: dimensions[4] }}
          />
        }
        onPress={requestFullGalleryAccess}
      />
    );
  }, [requestFullGalleryAccess]);
  const measureButton = useCallback(() => {
    if (firstInstanceRef.current) {
      firstInstanceRef.current.measure((x, y, width, height, pageX, pageY) => {
        setButtonPosition({ x, y, width, height, pageX, pageY });
      });
    }
  }, []);
  useEffect(() => {
    measureButton();
  }, [measureButton]);
  return (
    <View
      style={{
        flex: 1,
        backgroundColor: colors.background.arcticBlue,
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'space-between',
          position: 'absolute',
          top: top,
          left: 0,
          right: 0,
        }}
      >
        <View
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'space-between',
            marginLeft: dimensions[2],
          }}
        >
          <TopNavIconButton
            icon={<BackWithShaftIcon size={dimensions[4]} />}
            onPress={() => {
              backToPreviousModalRef.current?.present();
            }}
          />
          <OutlinedText variant="h1">Gallery access</OutlinedText>
        </View>
        <View
          style={{
            width: dimensions[17],
            height: dimensions[17],
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <ProgressRing
            completePercent={66}
            style={{
              width: dimensions[8],
              height: dimensions[8],
              position: 'absolute',
              transform: [{ rotate: '260deg' }],
            }}
          />
          <StyledText
            variant="b2-m"
            style={{
              textAlign: 'center',
              color: colors.primary.yaleBlue,
            }}
          >
            2/3
          </StyledText>
        </View>
      </View>
      <View style={{ alignItems: 'center', justifyContent: 'center' }}>
        <View
          style={{
            alignItems: 'center',
            justifyContent: 'center',
            paddingHorizontal: dimensions[4],
            backgroundColor: colors.background.white,
            marginHorizontal: dimensions[4],
            padding: dimensions[4],
            borderRadius: borderRadii.md,
          }}
        >
          <Image
            defaultSource={require('@assets/images/user-profile-edit-screen/empty-music.webp')}
            style={{ width: 80, height: 80, borderRadius: 40 }}
            source={{
              uri: referenceImage.startsWith('file://')
                ? referenceImage
                : 'file://' + referenceImage,
            }}
          />
          <View style={{ height: dimensions[6] }} />
          <StyledText style={{ textAlign: 'center' }} variant="h3">
            Turn on full gallery access to use AI picker
          </StyledText>
          <View style={{ height: dimensions[4] }} />
          <StyledText
            style={{ textAlign: 'center', color: colors.typography.onyx }}
            variant="b1-m"
          >
            Access to gallery helps our AI to recommend photos for you
          </StyledText>

          <View style={{ height: dimensions[8] }} />
          <View ref={firstInstanceRef}>{fullGalleryAccessButton}</View>
          <StyledText
            variant="c1-m"
            style={{
              textAlign: 'center',
              color: colors.typography.onyx,
              marginTop: dimensions[4],
            }}
          >
            You can turn it off anytime!
          </StyledText>
        </View>
      </View>

      <View
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          bottom: 0,
          padding: dimensions[5],
          paddingTop: dimensions[4],
          alignItems: 'flex-start',
        }}
      >
        <View
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <Image
            source={require('@assets/images/aiphotopicker/Lock.png')}
            style={{ width: dimensions[4], height: dimensions[4] }}
          />
          <StyledText
            variant="b1-m"
            style={{
              color: colors.typography.onyx,
              marginLeft: dimensions[2],
              flexShrink: 1,
            }}
          >
            Your photos stay secure on your device
          </StyledText>
        </View>
        <View
          style={{
            height: 1,
            backgroundColor: colors.divider.dividerBlueDiv,
            width: '100%',
            marginVertical: dimensions[3],
          }}
        />
        <View
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <DeleteIcon
            color={colors.primary.yaleBlue}
            size={dimensions[5]}
            strokeWidth={2}
          />
          <StyledText
            variant="b1-m"
            style={{
              color: colors.typography.onyx,
              marginLeft: dimensions[2],
              flexShrink: 1,
            }}
          >
            Your sample photo will not be used on your profile.
          </StyledText>
        </View>

        <TouchableOpacity
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            marginTop: dimensions[4],
            justifyContent: 'center',
            width: '100%',
          }}
        >
          <StyledText style={{ color: colors.primary.yaleBlue }}>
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
        </TouchableOpacity>
      </View>
      <BottomModal ref={backToPreviousModalRef}>
        <BackToPreviousModal2
          primaryCtaLabel="Reselect sample photo"
          secondaryCtaLabel="Pick photos manually"
          tertiaryCtaLabel="Exit AI picker"
          title="Are you sure you want to leave this page?"
          primaryCtaIcon={
            <View
              style={{
                width: 36,
                height: 36,
                borderRadius: borderRadii.sm,
                backgroundColor: colors.monoVariants.chillGrey_1,
                marginRight: dimensions[2],
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Image
                source={{ uri: referenceImage }}
                style={{
                  width: dimensions[5],
                  height: dimensions[5],
                  borderRadius: borderRadii.md,
                }}
              />
              <View
                style={{
                  position: 'absolute',
                  bottom: -1 * dimensions[0.5],
                  zIndex: 1,
                  backgroundColor: colors.background.white,
                  borderRadius: borderRadii.md,
                  padding: dimensions[0.5],
                }}
              >
                <RefreshIcon
                  color={colors.primary.yaleBlue}
                  size={dimensions[3]}
                />
              </View>
            </View>
          }
          secondaryCtaIcon={
            <View
              style={{
                width: 36,
                height: 36,
                borderRadius: borderRadii.sm,
                backgroundColor: colors.monoVariants.chillGrey_1,
                marginRight: dimensions[2],
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Image
                source={require('@images/common/gallery.webp')}
                style={{ width: dimensions[5], height: dimensions[5] }}
              />
            </View>
          }
          onPrimaryCtaPress={expireCacheAndGoToRoot}
          onTertiaryCtaPress={handleBackPress}
          onClose={() => {
            backToPreviousModalRef.current?.dismiss();
          }}
          onSecondaryCtaPress={() => {
            handleBackPress();
            setTimeout(() => {
              openMediaPicker({ isUpdate: false });
            }, 500);
          }}
        />
      </BottomModal>
      <Modal
        statusBarTranslucent
        transparent
        visible={nudgeForFullScreen}
        onRequestClose={() => setNudgeForFullScreen(false)}
      >
        <Pressable
          style={{
            ...StyleSheet.absoluteFillObject,
            backgroundColor: colors.common.black,
            opacity: 0.7,
          }}
          onPress={() => {
            setNudgeForFullScreen(false);
          }}
        />
        <View
          style={{
            alignSelf: 'center',
            justifyContent: 'center',
            position: 'absolute',
            left: dimensions[5],
            right: dimensions[5],
            top: buttonPosition.pageY,
          }}
        >
          <View
            style={{
              borderRadius: borderRadii.xl,
              alignItems: 'center',
              borderWidth: dimensions[2],
              borderColor: colors.background.white,
              width: Dimensions.get('window').width * 0.7 + dimensions[4],
              alignSelf: 'center',
            }}
          >
            {fullGalleryAccessButton}
          </View>
          <View style={{ alignSelf: 'center', marginTop: dimensions[2.5] }}>
            <Triangle
              color={colors.greenShades.gShadesGreen_10}
              position="up"
              size={dimensions[2]}
            />
          </View>
          <View
            style={{
              padding: dimensions[4],
              backgroundColor: colors.greenShades.gShadesGreen_10,
              margin: dimensions[4],
              marginTop: 0,
              borderRadius: borderRadii.md,
            }}
          >
            <StyledText variant="b1-m">
              Schmooze need full gallery access to get the best out of this
              feature
            </StyledText>
          </View>
        </View>
      </Modal>
    </View>
  );
};

export default FullGalleryAccess;
