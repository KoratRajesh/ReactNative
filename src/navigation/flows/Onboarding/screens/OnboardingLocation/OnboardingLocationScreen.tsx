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
import { useFetchInitData, useLocationDataMutation } from '@hooks';
import { AnalyticsManager, EventEnum, LocationManager } from '@managers';
import { SafetyBottomSheet } from '@navigation/flows/Common';
import { colors } from '@foundation';
import { Logger, truncateDecimal } from '@utils';

import type { Props } from './types';
import Toast from 'react-native-toast-message';
import { primitiveStorage, UserInfoStorageKeys } from '@storage';
import AnimatedLottieView from 'lottie-react-native';
import styles from './styles';
import { ScrollView } from 'react-native-gesture-handler';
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
        return;
      }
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
          highlightWordsHeader: data.locationPromptMeta.highlightWordsHeader,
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
        payload: {
          location_lat: truncateDecimal(latitude, 6),
          location_lon: truncateDecimal(longitude, 6),
          is_onboarding: true,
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
              <OutlinedText shadowVariant="lg" variant="a1-black">
                Hi you,
              </OutlinedText>
              <StyledText variant="h2">{`Let's check if we're available in your city`}</StyledText>
            </View>
            <View style={styles.innerWrapper}>
              <AnimatedLottieView
                autoPlay
                loop
                source={require('@lottie/Onboarding/locaiton-india.json')}
                style={{ flex: 1, borderRadius: 20 }}
              />
              <View style={styles.locationInfoWrapper}>
                <FastImage
                  source={require('@images/location-permission-screen/location.webp')}
                  style={styles.locationIcon}
                />
                <StyledText>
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
                color: colors.blueTypo,
              }}
            >
              How do we use location information?
            </StyledText>
          </Pressable>
        </View>
        {/* <View style={{ paddingBottom: 32, paddingHorizontal: 20, gap: 16 }}>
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
        </View> */}
      </ScreenFrame>
    </BottomSheetProvider>
  );
};

export default OnboardingLocationScreen;
