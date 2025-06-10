import * as IntentLauncher from 'expo-intent-launcher';
import { LocationPermissionScreen } from './screens';

import { BaseButton, ScreenFrame, Show, StyledText } from '@components';

import { useLocation } from './hooks';

import { Logger, QueryKeyGenerator } from '@utils';

import type { Props } from './types';
import { useQueryClient } from '@providers';
import { InitData } from '@types';
import { AnalyticsManager, EventEnum } from '@managers';
import { Alert, AppState, Linking, Platform, View } from 'react-native';
import styles from './styles';
import { useEffect, useState } from 'react';
import FastImage from '@d11/react-native-fast-image';
import * as Location from 'expo-location';

const BlockersFlow = ({ children }: Props) => {
  const { isEnabled: isLocationEnabled, enableLocation } = useLocation();
  const client = useQueryClient();
  const data = client.getQueryData<InitData>(QueryKeyGenerator.InitData());
  const locationEnableHandler = async () => {
    await enableLocation({
      onError: (error) => Logger.error({ error }),
    });
    AnalyticsManager.logEvent({
      eventType: EventEnum.PostLocationDataRequest,
      eventName: 'location data requset',
      properties: {
        file: 'BlockersFlow.tsx:26',
      },
    });
  };

  const [isDeviceGpsOn, setIsDeviceGpsOn] = useState(true);
  // const isGpsOn = useGpsStatus(2000);

  const checkDeviceLocationEnabled = async () => {
    const isDeviceGpsOn = await Location.hasServicesEnabledAsync(); //await DeviceInfo.isLocationEnabled();
    setIsDeviceGpsOn(isDeviceGpsOn);
    console.log('====> ' + isDeviceGpsOn);
  };

  useEffect(() => {
    checkDeviceLocationEnabled();
  }, []);

  useEffect(() => {
    const appListener = AppState.addEventListener('change', (nextAppState) => {
      console.log(nextAppState);
      if (nextAppState === 'active') {
        console.log('====> active');
        checkDeviceLocationEnabled();
      }
    });
    return () => {
      appListener.remove();
    };
  }, []);

  return (
    <Show
      when={isLocationEnabled}
      fallback={
        data?.restrictLocation ?? true ? (
          isDeviceGpsOn ? (
            <LocationPermissionScreen
              onLocationEnable={locationEnableHandler}
            />
          ) : (
            <DeviceLocationOffInfoView />
          )
        ) : (
          children
        )
      }
    >
      {children}
    </Show>
  );
};

export default BlockersFlow;

const DeviceLocationOffInfoView = () => {
  const openLocationSettings = async () => {
    if (Platform.OS === 'ios') {
      await Linking.openURL('App-Prefs:Privacy&path=LOCATION'); // ⚠️ Might work in private API or older iOS versions, but WILL be rejected by App Store
    } else if (Platform.OS === 'android') {
      IntentLauncher.startActivityAsync(
        IntentLauncher.ActivityAction.LOCATION_SOURCE_SETTINGS
      );
    }
  };

  const onPressTurnOnLocation = () => {
    Alert.alert(
      'Turn on location',
      'This is to ensure that you get matches nearby and have a good experience',
      [
        {
          onPress: openLocationSettings,
          style: 'default',
          text: 'Open settings',
        },
        {
          onPress: () => {
            // Linking.openURL('app-settings:');
          },
          // style: 'default',
          text: 'Cancel',
          isPreferred: true,
        },
      ]
    );
  };
  return (
    <ScreenFrame>
      <View style={styles.wrapper}>
        <FastImage
          resizeMode="contain"
          source={require('@images/location-permission-screen/gps-off.webp')}
          style={styles.locationIcon}
        />
        <View style={styles.infoWrap}>
          <StyledText style={styles.infoText} variant="h2">
            Turn ON your device location services to continue
          </StyledText>
          <StyledText style={styles.subInfoText}>
            Since your device GPS is OFF, we are not able to access your
            location
          </StyledText>
        </View>
      </View>
      <View style={styles.bottomWrapper}>
        <View style={styles.buttonWrapper}>
          <BaseButton
            label="Turn on location"
            onPress={onPressTurnOnLocation}
          />
        </View>
      </View>
    </ScreenFrame>
  );
};
