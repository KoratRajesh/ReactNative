import { Alert, Linking, Platform } from 'react-native';
import { AnalyticsManager, EventEnum } from '@managers';
import { Logger, QueryKeyGenerator } from '@utils';

import { InitData } from '@types';
import { LocationPermissionScreen } from './screens';
import type { Props } from './types';
import { Show } from '@components';
import { useLocation } from './hooks';
import { useQueryClient } from '@providers';

const BlockersFlow = ({ children }: Props) => {
  const {
    isEnabled: isLocationEnabled,
    enableLocation,
    isDeviceGpsOn,
  } = useLocation();
  const client = useQueryClient();
  const data = client.getQueryData<InitData>(QueryKeyGenerator.InitData());
  const locationEnableHandler = async () => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.LocationBlocker,
      eventName: 'Turn ON Global GPS Settings button',
    });
    if (Platform.OS === 'ios' && !isDeviceGpsOn) {
      Alert.alert(
        'Turn on location services for your iphone',
        'This is to ensure that you get matches nearby and have a good experience',
        [
          {
            onPress: () => {
              Linking.openURL('App-Prefs:Privacy&path=LOCATION'); // ⚠️ Might work in private API or older iOS versions, but WILL be rejected by App Store
            },
            style: 'default',
            text: 'Open settings',
          },
          {
            text: 'Cancel',
            style: 'destructive',
          },
        ]
      );
      return;
    }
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

  const locationEnabled = isLocationEnabled && isDeviceGpsOn;
  return (
    <Show
      when={locationEnabled}
      fallback={
        data?.restrictLocation ?? true ? (
          <LocationPermissionScreen onLocationEnable={locationEnableHandler} />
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
