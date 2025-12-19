import { useEffect, useState } from 'react';
import { View } from 'react-native';
import FastImage from '@d11/react-native-fast-image';
import { PrimaryButton, ScreenFrame, StyledText } from '@components';
import { Logger } from '@utils';
import styles from './styles';
import type { Props } from './types';
import { AnalyticsManager, EventEnum } from '@managers';

const LocationPermissionScreen = ({ onLocationEnable }: Props) => {
  const [isLoading, setIsLoading] = useState(false);
  useEffect(() => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.LocationBlocker,
      eventName: 'Turn ON Global GPS Screen Appeared',
    });
  }, []);

  const onPressTurnOnLocation = async () => {
    setIsLoading(true);
    try {
      await onLocationEnable();
    } catch (error) {
      Logger.error({ error });
    } finally {
      setIsLoading(false);
    }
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
            You won’t get matches without sharing your location
          </StyledText>
        </View>
      </View>
      <View style={styles.bottomWrapper}>
        <View style={styles.buttonWrapper}>
          <PrimaryButton
            isLoading={isLoading}
            label="Turn on location"
            onPress={onPressTurnOnLocation}
          />
        </View>
      </View>
    </ScreenFrame>
  );
};

export default LocationPermissionScreen;
