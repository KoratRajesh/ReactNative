import {
  BackWithShaftIcon,
  BaseButton,
  OutlinedText,
  StyledText,
  TopNavIconButton,
} from '@components';
import { borderRadii, colors, dimensions } from '@foundation';
import { ProgressRing } from '@navigation/flows/PostOnboarding/screens/UserProfile/screens/UserProfileOverview/components';
import { navigate } from '@navigation/NavigationService';
import { useNavigation, useRoute } from '@react-navigation/native';
import * as MediaLibrary from 'expo-media-library';
import { useCallback, useEffect } from 'react';
import { Image, Linking, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

type RouteParams = {
  referenceImage: string;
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
  const navigation = useNavigation();
  const route = useRoute();
  const { top } = useSafeAreaInsets();

  const { referenceImage = '' } = route.params as RouteParams;
  const handleBackPress = useCallback(() => {
    navigation.goBack();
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
        });
      }
    } catch (error) {
      Linking.openSettings();
    }
  }, [referenceImage]);
  useEffect(() => {
    const requestGalleryPermission = async () => {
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
      if (permissionGranted) {
        navigate('ScanPhotos', {
          referenceImage: referenceImage,
        });
      }
    };
    requestGalleryPermission();
  }, [referenceImage]);
  return (
    <View
      style={{
        flex: 1,
        backgroundColor: colors.background.arcticBlue,
        paddingTop: top,
        borderWidth: 1,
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
            onPress={handleBackPress}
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
    </View>
  );
};

export default FullGalleryAccess;
