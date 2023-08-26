import { useState } from 'react';
import { View } from 'react-native';
import { Image } from 'expo-image';

import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { BaseButton, ScreenFrame, StyledText } from '@components';

import { Logger } from '@utils';

import styles from './styles';
import { dimensions } from '@foundation';

import type { LocationPermissionButtonProps, Props } from './types';

const LocationPermissionScreen = ({ onLocationEnable }: Props) => {
  const { top } = useSafeAreaInsets();
  const wrapperStyle = {
    paddingTop: Math.max(top, dimensions[12]),
  };

  return (
    <ScreenFrame>
      <View style={[styles.innerWrapper, wrapperStyle]}>
        <View style={styles.contentWrapper}>
          <View style={styles.locationDiskWrapper}>
            <View style={[styles.locationRing, styles.locationRingOuter]}>
              <View style={[styles.locationRing, styles.locationRingInner]}>
                <Image
                  contentFit="contain"
                  source={require('@images/location-permission-screen/location.webp')}
                  style={styles.locationDisk}
                />
              </View>
            </View>
          </View>

          <StyledText variant="h2">Location</StyledText>

          <StyledText style={styles.description} variant="h4">
            You’ll need to enable location services to use Schmooze. Your
            location will be used to find potential matches near you.
          </StyledText>
        </View>
      </View>
      <View style={styles.buttonWrapper}>
        <LocationPermissionButton onEnable={onLocationEnable} />
      </View>
    </ScreenFrame>
  );
};

const LocationPermissionButton = ({
  onEnable,
}: LocationPermissionButtonProps) => {
  const [isLoading, setIsLoading] = useState(false);

  const enableLocation = async () => {
    setIsLoading(true);

    try {
      if (onEnable) {
        await onEnable();
      }
    } catch (error) {
      Logger.error({ error });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <BaseButton
      isLoading={isLoading}
      label="Allow Location"
      onPress={enableLocation}
    />
  );
};

export default LocationPermissionScreen;
