/* eslint-disable react/jsx-no-leaked-render */
import { useEffect, useRef, useState } from 'react';
import { Pressable, View } from 'react-native';
import FastImage from 'react-native-fast-image';

import {
  BaseButton,
  BottomSheetProvider,
  BottomSheetRef,
  OutlinedText,
  ScreenFrame,
  StyledText,
} from '@components';
import { useFetchInitData, useUserDetailsMutation } from '@hooks';
import { AnalyticsManager, EventEnum, LocationManager } from '@managers';
import { SafetyBottomSheet } from '@navigation/flows/Common';
import { colors } from '@foundation';
import { Logger, truncateDecimal } from '@utils';

import type { Props } from './types';
import Toast from 'react-native-toast-message';
import { primitiveStorage, UserInfoStorageKeys } from '@storage';
const OnboardingLocationScreen = ({ navigation }: Props) => {
  const { mutateAsync, isPaused } = useUserDetailsMutation({
    onSuccess: (data) => {
      const userMoveRegion = data.userMoveRegion;
      console.log('userMoveRegion', userMoveRegion);

      if (userMoveRegion.case === 'IN_TG') {
        if (userMoveRegion.isInNewCity ?? false) {
          navigation.navigate('NewCityLocation', {
            city: userMoveRegion.currentCity,
          });
        } else {
          navigation.navigate('OnboardingInit');
        }
      } else {
        navigation.navigate('LocationBlocker');
      }
    },
  });

  useEffect(() => {
    if (isPaused) {
      Toast.show({
        type: 'customToast',
        autoHide: false,
        props: {
          imageSource: require('@images/common/no-internet.webp'),
        },
        text1: 'Please check your internet connection!',
      });
    } else {
      Toast.hide();
    }
  }, [isPaused]);

  const { data } = useFetchInitData();

  const [loading, setLoading] = useState(false);

  const bottomSheetRef = useRef<BottomSheetRef>(null);

  const onPressAllow = async () => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.PreLoginLocationScreen,
      eventName: 'Allow Location Button',
    });
    setLoading(true);
    try {
      await LocationManager.requestPermission();
      const { latitude, longitude } = await LocationManager.getCoordinates();
      // TODO: This is taking a lot of time. Please check before pushing to release
      await mutateAsync({
        locationLat: truncateDecimal(latitude, 6),
        locationLon: truncateDecimal(longitude, 6),
      });
      primitiveStorage.set(UserInfoStorageKeys.LocationLat, latitude);
      primitiveStorage.set(UserInfoStorageKeys.LocationLon, longitude);
    } catch (error) {
      Logger.error({ error });
    } finally {
      setLoading(false);
    }
  };

  return (
    <BottomSheetProvider>
      <ScreenFrame screenName="Onboarding">
        <View
          style={{ paddingTop: 100, paddingHorizontal: 20, gap: 24, flex: 1 }}
        >
          <View style={{ gap: 12 }}>
            <OutlinedText shadowVariant="lg" variant="a1-black">
              Hi you,
            </OutlinedText>
            <StyledText variant="h2">{`Let's check if we're available in your city`}</StyledText>
          </View>
          <View
            style={{
              overflow: 'hidden',
              borderRadius: 20,
            }}
          >
            <FastImage
              resizeMode="contain"
              source={{ uri: data?.liveInCitiesMapUrl }}
              style={{
                width: '100%',
                aspectRatio: 1,
                backgroundColor: colors.white,
              }}
            />
            <View
              style={{
                backgroundColor: colors.blueL5,
                padding: 16,
                flexDirection: 'row',
                gap: 8,
                alignItems: 'center',
              }}
            >
              <FastImage
                source={require('@images/location-permission-screen/location.webp')}
                style={{ aspectRatio: 1, height: 40 }}
              />
              {/* TODO: the count should come from config api, for now it is hard coded. Check before pushing to release */}
              <StyledText>
                We’re live in {data?.liveInCitiesCount} locations in India
              </StyledText>
            </View>
          </View>
        </View>
        <SafetyBottomSheet
          ref={bottomSheetRef}
          body="We use your location to check if we are available in your city. After you sign up, we use it to show you potential matches in your area."
          title="How do we use location information?"
          onClose={() => {
            bottomSheetRef.current?.dismiss();
          }}
        />
        <View style={{ paddingBottom: 32, paddingHorizontal: 20, gap: 16 }}>
          <BaseButton
            isDisabled={loading && !isPaused}
            isLoading={loading && !isPaused}
            label="Continue"
            onPress={onPressAllow}
          />
          <Pressable
            style={{
              alignSelf: 'center',
            }}
            onPress={() => {
              bottomSheetRef.current?.present();
              AnalyticsManager.logEvent({
                eventType: EventEnum.PreLoginLocationScreen,
                eventName: 'Location Info Safety',
              });
            }}
          >
            <StyledText
              variant="b2-m"
              style={{
                color: colors.blueTypo,
              }}
            >
              How do we use location information?
            </StyledText>
          </Pressable>
        </View>
      </ScreenFrame>
    </BottomSheetProvider>
  );
};

export default OnboardingLocationScreen;
