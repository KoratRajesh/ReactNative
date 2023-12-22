import { useEffect, useRef, useState } from 'react';
import FastImage from 'react-native-fast-image';
import { Linking, Pressable, View } from 'react-native';
import { CommonActions } from '@react-navigation/native';

import {
  BaseButton,
  BottomSheetProvider,
  BottomSheetRef,
  OutlinedText,
  ScreenFrame,
  StyledText,
} from '@components';
import { useUserDetailsMutation, useUserDetailsQuery } from '@hooks';
import { AnalyticsManager, EventEnum, LocationManager } from '@managers';
import { SafetyBottomSheet } from '@navigation/flows/Common';
import { UserInfoStorageKeys, primitiveStorage } from '@storage';
import { colors } from '@foundation';
import { Logger, truncateDecimal } from '@utils';

import type { Props, ResetState } from './types';
import { useProfileProgress } from '../../hooks';
import { progressMap } from '../../hooks/progressMap';

const OnboardingLocationScreen = ({ navigation }: Props) => {
  const [initialState, setInitialState] = useState<{ state: ResetState }>();
  const [isReady, setIsReady] = useState(false);
  const { data: incognitoStatus } = useUserDetailsQuery({
    select: (data) => data.incognitoStatus,
  });

  const increaseProgress = useProfileProgress(
    (progress) => progress.increaseProgress
  );
  const { mutateAsync } = useUserDetailsMutation({
    onSuccess: (data) => {
      const userMoveRegion = data.userMoveRegion;

      if (userMoveRegion.case === 'IN_TG') {
        if (userMoveRegion.isInNewCity ?? false) {
          navigation.navigate('NewCityLocation', {
            city: userMoveRegion.currentCity,
          });
        } else {
          if (!initialState) {
            navigation.navigate('OnboardingInit');
          } else {
            const lastRouteName =
              initialState.state.routes[initialState.state.routes.length - 1]
                .name;
            increaseProgress(progressMap[lastRouteName] ?? 0);

            if (
              lastRouteName === 'AlbumPicker' ||
              lastRouteName === 'MediaPicker'
            ) {
              navigation.navigate('PhotoUpload', {
                incognitoStatus: incognitoStatus ?? false,
              });
            } else {
              navigation.dispatch(CommonActions.reset(initialState.state));
            }
          }
        }
      } else {
        navigation.navigate('LocationBlocker');
      }
    },
  });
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
    } catch (error) {
      Logger.error({ error });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const restoreState = async () => {
      try {
        const initialUrl = await Linking.getInitialURL();

        if (initialUrl == null) {
          // Only restore state if there's no deep link
          const savedStateString = primitiveStorage.getString(
            UserInfoStorageKeys.OnboardingNavState
          );
          const state = savedStateString
            ? JSON.parse(savedStateString)
            : undefined;

          if (state !== undefined) {
            setInitialState(state);
          }
        }
      } finally {
        setIsReady(true);
      }
    };

    if (!isReady) {
      restoreState();
    }
  }, [isReady]);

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
              source={require('@images/Onboarding/Map.webp')}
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
              <StyledText>We’re live in 9 locations in India</StyledText>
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
            isDisabled={loading}
            isLoading={loading}
            label="Allow Location"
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
