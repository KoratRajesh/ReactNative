import * as Application from 'expo-application';

import { AnalyticsManager, EventEnum, LocationManager } from '@managers';
import {
  BaseButton,
  BottomSheetProvider,
  BottomSheetRef,
  OutlinedText,
  ScreenFrame,
  StyledText,
} from '@components';
import { Logger, truncateDecimal } from '@utils';
import { Platform, Pressable, View } from 'react-native';
import { UserInfoStorageKeys, primitiveStorage } from '@storage';
/* eslint-disable react/jsx-no-leaked-render */
import { useEffect, useRef, useState } from 'react';
import { useFetchInitData, useLocationDataMutation } from '@hooks';

import { AdjustEventTokenEnum } from '@managers/AnalyticsManager';
import AnimatedLottieView from 'lottie-react-native';
import FastImage from '@d11/react-native-fast-image';
import type { Props } from './types';
import { SafetyBottomSheet } from '@navigation/flows/Common';
import { ScrollView } from 'react-native-gesture-handler';
import Toast from 'react-native-toast-message';
import { colors } from '@foundation';
import styles from './styles';

const OnboardingLocationScreen = ({ navigation }: Props) => {
  const { mutateAsync, isPaused } = useLocationDataMutation({
    onSuccess: (data) => {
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
          eventType: EventEnum.PreLoginLocationScreen,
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
        eventType: EventEnum.PreLoginLocationScreen,
        properties: {
          city: data.userMovesRegion.currentCity,
          case: data.userMovesRegion.case,
          subCase: data.userMovesRegion.subCase,
        },
      });
      if (
        data.userMovesRegion.case === 'IN_TG' &&
        data.userMovesRegion.subCase === 'HV_TG'
      ) {
        navigation.navigate('OnboardingInit');
        Toast.show({
          type: 'successToast',
          text1: `We're live in your city!`,
        });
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
          body: data.locationPromptMeta.body,
          header: data.locationPromptMeta.header,
          showModal: data.userMovesRegion.subCase === 'NA',
          city: data.userMovesRegion.currentCity,
          highlightWordsHeader: highlightWords,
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

  const { data } = useFetchInitData();

  const [loading, setLoading] = useState(false);

  const bottomSheetRef = useRef<BottomSheetRef>(null);

  const onPressAllow = async () => {
    if (
      Platform.OS === 'ios' &&
      data?.bypassLocationVersion === Application.nativeApplicationVersion
    ) {
      AnalyticsManager.logEvent({
        eventType: EventEnum.Login,
        eventName: 'New user created',
      });
      navigation.navigate('OnboardingInit');
      return;
    }
    AnalyticsManager.logEvent({
      eventType: EventEnum.OnboardingLocation,
      eventName: 'Continue button',
    });
    setLoading(true);

    try {
      await LocationManager.requestPermission();
      const { latitude, longitude } = await LocationManager.getCoordinates();
      // TODO: This is taking a lot of time. Please check before pushing to release
      const locationDataPayload = {
        location_lat: truncateDecimal(latitude, 6),
        location_lon: truncateDecimal(longitude, 6),
        is_onboarding: true,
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
  };

  return (
    <BottomSheetProvider>
      <ScreenFrame screenName="Onboarding">
        <ScrollView>
          <View style={styles.wrapper}>
            <View style={{ gap: 12 }}>
              <OutlinedText shadowVariant="lg" variant="h1">
                Hi you,
              </OutlinedText>
              <StyledText variant="h2">{`Let's check if we're available in your city`}</StyledText>
            </View>
            <View style={styles.innerWrapper}>
              <AnimatedLottieView
                autoPlay
                loop
                cacheComposition={false}
                source={require('@lottie/Onboarding/locaiton-india.json')}
                style={{ flex: 1, borderRadius: 20 }}
              />
              <View style={styles.locationInfoWrapper}>
                <FastImage
                  source={require('@images/location-permission-screen/location.webp')}
                  style={styles.locationIcon}
                />
                <StyledText style={{ flex: 1 }}>
                  {`We’re live in ${data?.liveInCitiesCount}+ locations in India`}
                </StyledText>
              </View>
            </View>
          </View>
        </ScrollView>
        <SafetyBottomSheet
          ref={bottomSheetRef}
          body="We use your location to check if we are available in your city. After you sign up, we use it to show you potential matches in your area."
          title="How do we use location information?"
          onClose={() => {
            bottomSheetRef.current?.dismiss();
          }}
        />
        <View style={styles.buttonWrapper}>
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
              style={{
                color: colors.primary.yaleBlue,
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
