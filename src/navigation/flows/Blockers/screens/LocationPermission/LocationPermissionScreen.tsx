import { useEffect, useRef, useState } from 'react';
import { Pressable, View } from 'react-native';
import FastImage from 'react-native-fast-image';

import { useSafeAreaInsets } from 'react-native-safe-area-context';

import {
  BaseButton,
  BottomSheetProvider,
  BottomSheetRef,
  ScreenFrame,
  StyledText,
} from '@components';

import { Logger } from '@utils';

import styles from './styles';
import { colors, dimensions } from '@foundation';

import type { LocationPermissionButtonProps, Props } from './types';
import { SafetyBottomSheet } from '@navigation/flows/Common';
import { AnalyticsManager, EventEnum } from '@managers';

const LocationPermissionScreen = ({ onLocationEnable }: Props) => {
  const { top } = useSafeAreaInsets();
  const wrapperStyle = {
    paddingTop: Math.max(top, dimensions[12]),
  };

  const bottomSheetRef = useRef<BottomSheetRef>(null);

  useEffect(() => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.LocationBlocker,
      eventName: 'Appeared',
    });
  }, []);

  return (
    <BottomSheetProvider>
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
          <Pressable
            style={{
              paddingVertical: 20,

              position: 'absolute',
              bottom: 16,
              alignSelf: 'center',
            }}
            onPress={() => {
              bottomSheetRef.current?.present();
              AnalyticsManager.logEvent({
                eventType: EventEnum.LocationBlocker,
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
        <SafetyBottomSheet
          ref={bottomSheetRef}
          body="We use your location to show you potential matches in your area. Users who match with you can only see the city you live in."
          title="How do we use location information?"
          onClose={() => {
            bottomSheetRef.current?.dismiss();
          }}
        />
      </ScreenFrame>
    </BottomSheetProvider>
  );
};

const LocationPermissionButton = ({
  onEnable,
}: LocationPermissionButtonProps) => {
  const [isLoading, setIsLoading] = useState(false);

  const enableLocation = async () => {
    setIsLoading(true);
    AnalyticsManager.logEvent({
      eventType: EventEnum.LocationBlocker,
      eventName: 'Allow Location Button',
    });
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
