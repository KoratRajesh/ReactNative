import {
  BackWithShaftIcon,
  BaseButton,
  BottomModal,
  BottomModalRef,
  OutlinedText,
  RefreshIcon,
  StyledText,
  TopNavIconButton,
} from '@components';
import { borderRadii, colors, dimensions } from '@foundation';
import { navigate } from '@navigation/NavigationService';
import { ProgressRing } from '@navigation/flows/PostOnboarding/screens/UserProfile/screens/UserProfileOverview/components';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { StackActions, useNavigation, useRoute } from '@react-navigation/native';
import { StorageKeys } from '@storage';
import * as MediaLibrary from 'expo-media-library';
import { useCallback, useEffect, useRef } from 'react';
import { AppState, Image, Linking, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { BackToPreviousModal2 } from '.';
import AiPhotoPickerModule from '../../../modules/ai-photo-picker/src/AiPhotoPickerModule';

type RouteParams = {
  referenceImage: string;
  openMediaPicker: ({ isUpdate }: { isUpdate: boolean }) => void;
  isOnboarding?: boolean;
};
const promises = [
  {
    title: 'Everything happens on your device',
    image: require('@assets/images/aiphotopicker/Device.png'),
  },
  {
    title: 'Schmooze never sees or stores your photos anywhere',
    image: require('@assets/images/aiphotopicker/disable.png'),
  },
  {
    title: 'Other users already trust us with this',
    image: require('@assets/images/aiphotopicker/verification.png'),
  },
];
const FullGalleryAccess = () => {
  const backToPreviousModalRef = useRef<BottomModalRef>(null);
  const navigation = useNavigation();
  const route = useRoute();
  const { top } = useSafeAreaInsets();

  const { referenceImage = '', openMediaPicker, isOnboarding } = route.params as RouteParams;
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
        permissionGranted = response.granted;
      }

      if (!permissionGranted) {
        Linking.openSettings();
      } else {
        navigate('ScanPhotos', {
          referenceImage: referenceImage,
          isOnboarding: isOnboarding
        });
      }
    } catch (error) {
      Linking.openSettings();
    }
  }, [referenceImage, isOnboarding]);
  const expireCacheAndGoToRoot = useCallback(async () => {
    await AsyncStorage.removeItem(StorageKeys.CachedReferenceImagePath);
    navigation.canGoBack() && navigation.goBack()
    AiPhotoPickerModule.expirePhotoPickerCache()
  }, [navigation])
  const requestGalleryPermission = useCallback(async () => {
    const { status } = await MediaLibrary.getPermissionsAsync(
      false,
      ['photo']
    );

    const permissionGranted = status === 'granted';
    if (permissionGranted) {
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

    const subscription = AppState.addEventListener('change', handleAppStateChange);

    return () => {
      subscription?.remove();
    };
  }, [requestGalleryPermission]);
  return (
    <View
      style={{
        flex: 1,
        backgroundColor: colors.background.arcticBlue,
        paddingTop: top,
      }}
    >
      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'space-between',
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
              backToPreviousModalRef.current?.present()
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
      <View
        style={{
          alignItems: 'center',
          justifyContent: 'center',
          marginTop: dimensions[4],
          paddingHorizontal: dimensions[4],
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
        <StyledText style={{ textAlign: 'center' }} variant="h2">
          We need your photo library access to pick the best, it stay private
        </StyledText>
        <View style={{ height: dimensions[4] }} />
        <StyledText
          style={{ textAlign: 'center', color: colors.typography.onyx }}
          variant="b1-m"
        >
          We’ll find the photos that show you at your best.
        </StyledText>
      </View>
      <View
        style={{
          margin: dimensions[4],
          marginTop: dimensions[10],
          backgroundColor: colors.background.white,
          borderRadius: borderRadii.md,
          padding: dimensions[2],
        }}
      >
        <View
          style={{
            width: '100%',
            alignItems: 'center',
            justifyContent: 'center',
            position: 'absolute',
            left: 0,
            right: 0,
            top: -dimensions[3.5],
          }}
        >
          <View
            style={{
              backgroundColor: colors.background.tidalGreen,
              paddingHorizontal: dimensions[4],
              paddingVertical: dimensions[1],
              borderRadius: borderRadii.md,
              borderWidth: 1,
              borderColor: colors.background.arcticBlue,
            }}
          >
            <StyledText variant="b2-m">WE PROMISE:</StyledText>
          </View>
        </View>
        <View style={{ height: dimensions[4] }} />
        {promises.map((promise, index) => {
          return (
            <View
              key={index + promise.title}
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                padding: dimensions[4],
                borderBottomWidth: index === promises.length - 1 ? 0 : 1,
                borderBottomColor: colors.divider.dividerWhiteDiv,
              }}
            >
              <Image
                source={promise.image}
                style={{
                  width: dimensions[4],
                  height: dimensions[4],
                  marginRight: dimensions[4],
                }}
              />
              <StyledText
                style={{ color: colors.typography.onyx }}
                variant="b1-m"
              >
                {promise.title}
              </StyledText>
            </View>
          );
        })}
      </View>

      <View
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          bottom: 0,
          padding: dimensions[5],
          paddingTop: dimensions[4],
          backgroundColor: colors.background.white,
        }}
      >
        <StyledText
          style={{ textAlign: 'center', color: colors.typography.onyx }}
          variant="b1-m"
        >
          You can turn it off anytime!
        </StyledText>
        <View style={{ height: dimensions[4] }} />

        <BaseButton
          label="Allow full access"
          size="lg"
          icon={
            <Image
              source={require('@images/aiphotopicker/gallery-blank.png')}
              style={{ width: dimensions[4], height: dimensions[4] }}
            />
          }
          onPress={requestFullGalleryAccess}
        />
      </View>
      <BottomModal ref={backToPreviousModalRef}>
        <BackToPreviousModal2
          primaryCtaLabel='Reselect sample photo'
          secondaryCtaLabel='Pick photos manually'
          tertiaryCtaLabel='Exit AI picker'
          title='Are you sure you want to leave this page?'
          primaryCtaIcon={
            <View style={{ width: 36, height: 36, borderRadius: borderRadii.sm, backgroundColor: colors.monoVariants.chillGrey_1, marginRight: dimensions[2], alignItems: "center", justifyContent: "center" }}>
              <Image source={{ uri: referenceImage }} style={{ width: dimensions[5], height: dimensions[5], borderRadius: borderRadii.md }} />
              <View style={{ position: "absolute", bottom: -1 * dimensions[0.5], zIndex: 1, backgroundColor: colors.background.white, borderRadius: borderRadii.md, padding: dimensions[0.5] }}>
                <RefreshIcon color={colors.primary.yaleBlue} size={dimensions[3]} />
              </View>
            </View>
          }
          secondaryCtaIcon={
            <View style={{ width: 36, height: 36, borderRadius: borderRadii.sm, backgroundColor: colors.monoVariants.chillGrey_1, marginRight: dimensions[2], alignItems: "center", justifyContent: "center" }}>
              <Image source={require("@images/common/gallery.webp")} style={{ width: dimensions[5], height: dimensions[5] }} />
            </View>
          }
          onClose={() => { backToPreviousModalRef.current?.dismiss() }}
          onPrimaryCtaPress={expireCacheAndGoToRoot}
          onSecondaryCtaPress={() => { handleBackPress(); setTimeout(() => { openMediaPicker({ isUpdate: false }) }, 500) }}
          onTertiaryCtaPress={handleBackPress}
        />
      </BottomModal>
    </View>
  );
};

export default FullGalleryAccess;
