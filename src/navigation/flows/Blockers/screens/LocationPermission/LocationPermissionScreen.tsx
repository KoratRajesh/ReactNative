import { useState } from 'react';
import { Image, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import {
  Button,
  OutlinedText,
  ScreenFrame,
  Stack,
  StyledText,
} from '@components';

import { Logger } from '@utils';

import styles from './styles';
import { dimensions } from '@foundation';

import { LocationPermissionButtonProps, Props } from './types';

const LocationPermissionScreen = ({ onLocationEnable }: Props) => {
  const { bottom, top } = useSafeAreaInsets();
  const wrapperStyle = {
    paddingBottom: Math.max(bottom, dimensions[6]),
    paddingTop: Math.max(top, dimensions[12]),
  };

  return (
    <ScreenFrame>
      <Stack
        gap={dimensions[13]}
        style={{ ...styles.wrapper, ...wrapperStyle }}
      >
        <Image
          source={require('@images/common/logo.webp')}
          style={styles.logo}
        />

        <View style={styles.innerWrapper}>
          <Stack gap={dimensions[7]} style={styles.contentWrapper}>
            <View style={styles.locationDiskWrapper}>
              <View style={[styles.locationRing, styles.locationRingOuter]}>
                <View style={[styles.locationRing, styles.locationRingInner]}>
                  <Image
                    resizeMethod="resize"
                    resizeMode="contain"
                    source={require('@images/location-permission-screen/location.webp')}
                    style={styles.locationDisk}
                  />
                </View>
              </View>
            </View>

            <OutlinedText shadowVariant="lg" variant="h2-pro">
              LOCATION
            </OutlinedText>

            <StyledText style={styles.description} variant="h4">
              You’ll need to enable location services to use Schmooze. Your
              location will be used to find potential matches near you.
            </StyledText>
          </Stack>

          <LocationPermissionButton onEnable={onLocationEnable} />
        </View>
      </Stack>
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
    <Button
      colorScheme="white"
      isLoading={isLoading}
      label="Allow Location"
      variant="secondary"
      onPress={enableLocation}
    />
  );
};

export default LocationPermissionScreen;
