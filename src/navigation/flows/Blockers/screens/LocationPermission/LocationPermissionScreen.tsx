import { useState } from 'react';
import { View } from 'react-native';
import FastImage from 'react-native-fast-image';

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
          <FastImage
            source={require('@images/location-permission-screen/location.webp')}
            style={styles.locationDisk}
          />
          <View style={styles.contentText}>
            <StyledText
              variant="h2"
              style={{
                textAlign: 'center',
              }}
            >
              You won’t get matches without sharing your location
            </StyledText>

            <StyledText style={styles.description} variant="b1-m">
              Allow Schmooze to use your location “while using app” to keep
              getting matches
            </StyledText>
          </View>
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
