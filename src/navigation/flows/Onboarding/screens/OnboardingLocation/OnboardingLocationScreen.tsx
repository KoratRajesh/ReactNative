import * as Application from 'expo-application';

import { AnalyticsManager, EventEnum, LocationManager } from '@managers';
import { Linking, Platform, View } from 'react-native';
import { Logger, truncateDecimal } from '@utils';
import { PrimaryButton, ScreenFrame, StyledText } from '@components';
import { UserInfoStorageKeys, primitiveStorage } from '@storage';
import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  useFetchInitData,
  useLocationDataMutation,
  useUserDetailsQuery,
  useWelcomeApiQuery,
} from '@hooks';

import { AdjustEventTokenEnum } from '@managers/AnalyticsManager';
import { DeviceLocationOffInfoView } from './components';
import FastImage from '@d11/react-native-fast-image';
/* eslint-disable react/jsx-no-leaked-render */
import { FlowName } from '@api/v1/auth/types';
import { LocationData } from '@api/v3/users/types';
import type { Props } from './types';
import Toast from 'react-native-toast-message';
import { dimensions } from '@foundation';
import styles from './styles';
import { useLocation } from '@navigation/flows/Blockers/hooks';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const OnboardingLocationScreen = ({ navigation }: Props) => {
  const { isDeviceGpsOn } = useLocation();
  const { data: userDetails } = useUserDetailsQuery();
  const { data: welcomeData } = useWelcomeApiQuery();
  const flowName = userDetails?.flowName;
  const isAdUser =
    userDetails?.flowName === FlowName.EXPLORE_MODE ||
    userDetails?.flowName === FlowName.LOW_EFFORT;
  const { data } = useFetchInitData();
  const { mutateAsync, isPaused } = useLocationDataMutation({
    onSuccess: (data: LocationData) => {
      /**
       TG -> sub_case == NA => Continue onboarding
       LG_TV -> sub_case == LG_TV => Take the user to location screen and do now show the NON_TG modal
       NON_TG -> sub_case == NA => Take the user to location screen and show the NON_TG modal
       */
      if (!data.isSchmoozeAvailable) {
        navigation.navigate('LocationBlocker', {
          currentCity: data.userMovesRegion.currentCity,
          header: data.locationPromptMeta.header,
        });
        AnalyticsManager.logEvent({
          eventName: 'Other country login',
          eventType: EventEnum.OnboardingLocation,
          properties: {
            city: data.userMovesRegion.currentCity,
          },
        });
        return;
      }
      AnalyticsManager.sendAppEventToAdjust(
        AdjustEventTokenEnum.LocationGranted,
        { city: data.userMovesRegion.currentCity }
      );
      AnalyticsManager.logEvent({
        eventName: 'Location Granted',
        eventType: EventEnum.OnboardingLocation,
        properties: {
          city: data.userMovesRegion.currentCity,
          case: data.userMovesRegion.case,
          subCase: data.userMovesRegion.subCase,
          source: welcomeData?.onboardingFlowInit === 'NEW' ? 'ad' : 'organic',
          onboarding_mode: userDetails?.flowName,
        },
      });
      if (
        data.userMovesRegion.case === 'IN_TG' &&
        data.userMovesRegion.subCase === 'HV_TG'
      ) {
        if (isAdUser) {
          navigation.navigate('AppIntroVideo');
        } else {
          // navigation.navigate('VoiceInput', {
          //   type: 'about_me',
          // });
          navigation.navigate('NotificationPermission', { showProgress: true });
        }
        // if (isAdUser) {
        //   navigation.navigate('AppIntroVideo');
        // } else {
        //   navigation.navigate('MemeVibeInit');
        // }
        // Toast.show({
        //   type: 'successToast',
        //   text1: `We're live in your city!`,
        // });
        return;
      } else {
        const highlightWords: string[] = [];
        for (
          let i = 0;
          i < data.locationPromptMeta.highlightWordsHeader.length;
          i++
        ) {
          const word = data.locationPromptMeta.highlightWordsHeader[i];
          highlightWords.push(word);
          highlightWords.push(`${word},`);
        }
        navigation.navigate('NewCityLocation', {
          header: data.locationPromptMeta.header,
          city: data.userMovesRegion.currentCity,
        });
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

  const [loading, setLoading] = useState(false);

  const onPressAllow = useCallback(async () => {
    if (
      Platform.OS === 'ios' &&
      data?.bypassLocationVersion === Application.nativeApplicationVersion &&
      !isAdUser
    ) {
      // navigation.navigate('MemeVibeInit');
      // navigation.navigate('VoiceInput', {
      //   type: 'about_me',
      // });
      navigation.navigate('NotificationPermission', { showProgress: true });
      return;
    }
    AnalyticsManager.logEvent({
      eventType: EventEnum.OnboardingLocation,
      eventName: 'Continue button',
      properties: {
        source: welcomeData?.onboardingFlowInit === 'NEW' ? 'ad' : 'organic',
        onboarding_mode: userDetails?.flowName,
      },
    });
    setLoading(true);

    try {
      await LocationManager.requestPermission();
      const { latitude, longitude, mocked } =
        await LocationManager.getCoordinates();
      if (latitude == 0) {
        return;
      }
      // TODO: This is taking a lot of time. Please check before pushing to release
      const locationDataPayload = {
        location_lat: truncateDecimal(latitude, 6),
        location_lon: truncateDecimal(longitude, 6),
        is_onboarding: true,
        onboarding_status: 'LOCATION',
        is_location_mocked: mocked ?? false,
      };
      await mutateAsync({
        payload: locationDataPayload,
      });

      AnalyticsManager.logEvent({
        eventType: EventEnum.PostLocationDataRequest,
        eventName: 'location data requset',
        properties: {
          file: 'OnboardingLocationScreen.tsx:152',
          payload: locationDataPayload,
        },
      });
      primitiveStorage.set(UserInfoStorageKeys.LocationLat, latitude);
      primitiveStorage.set(UserInfoStorageKeys.LocationLon, longitude);
    } catch (error) {
      Logger.error({ error });
    } finally {
      setLoading(false);
    }
  }, [
    data?.bypassLocationVersion,
    isAdUser,
    mutateAsync,
    navigation,
    userDetails?.flowName,
    welcomeData?.onboardingFlowInit,
  ]);

  const openLocationSettings = async () => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.OnboardingLocation,
      eventName: 'Turn ON Global GPS Settings button',
    });
    await Linking.openURL('App-Prefs:Privacy&path=LOCATION'); // ⚠️ Might work in private API or older iOS versions, but WILL be rejected by App Store
  };
  const { bottom } = useSafeAreaInsets();
  const defaultButtonView = useMemo(() => {
    return (
      <View
        style={[
          styles.buttonWrapper,
          { paddingBottom: bottom + dimensions[4] },
        ]}
      >
        <PrimaryButton
          isDisabled={loading && !isPaused}
          isLoading={loading && !isPaused}
          label="Allow Location"
          onPress={onPressAllow}
        />
      </View>
    );
  }, [bottom, isPaused, loading, onPressAllow]);
  const newButtonView = useMemo(() => {
    return (
      <View style={{ marginTop: dimensions[13] }}>
        <PrimaryButton
          isDisabled={loading && !isPaused}
          isLoading={loading && !isPaused}
          label="Allow Location"
          onPress={onPressAllow}
        />
      </View>
    );
  }, [isPaused, loading, onPressAllow]);
  const buttonMap = {
    [FlowName.DEFAULT]: defaultButtonView,
    [FlowName.EXPLORE_MODE]: newButtonView,
    [FlowName.LOW_EFFORT]: newButtonView,
  };
  if (Platform.OS === 'ios' && !isDeviceGpsOn) {
    return <DeviceLocationOffInfoView onGPSEnable={openLocationSettings} />;
  }

  return (
    <ScreenFrame screenName="Onboarding">
      <View style={styles.wrapper}>
        <View style={styles.locationInfoWrapper}>
          <FastImage
            resizeMode="contain"
            source={require('@images/location-permission-screen/user-on-map.webp')}
            style={styles.locationIcon}
          />
          <View style={styles.infoWrap}>
            <StyledText style={styles.title} variant="h2">
              Allow Schmooze to use your location to find you matches
            </StyledText>
            <StyledText style={styles.subTitle}>
              You won’t be able to match with people otherwise
            </StyledText>
          </View>
        </View>
        {buttonMap[flowName as string] || defaultButtonView}
      </View>
    </ScreenFrame>
  );
};

export default OnboardingLocationScreen;
