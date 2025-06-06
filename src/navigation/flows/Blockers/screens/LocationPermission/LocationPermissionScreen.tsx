import { useEffect, useState } from 'react';
import { View } from 'react-native';
import FastImage from '@d11/react-native-fast-image';

import { BaseButton, InfoIcon, ScreenFrame, StyledText } from '@components';

import { Logger } from '@utils';
import styles from './styles';
import type { Props } from './types';
import { AnalyticsManager, EventEnum } from '@managers';
import { colors } from '@foundation';

const LocationPermissionScreen = ({ onLocationEnable }: Props) => {
  // const { top } = useSafeAreaInsets();
  // const wrapperStyle = {
  //   paddingTop: Math.max(top, dimensions[12]),
  // };

  // const bottomSheetRef = useRef<BottomSheetRef>(null);

  const [isLoading, setIsLoading] = useState(false);
  useEffect(() => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.OnboardingLocationBlocker,
      eventName: 'Appeared',
    });
  }, []);

  const onPressContinue = async () => {
    setIsLoading(true);
    AnalyticsManager.logEvent({
      eventType: EventEnum.LocationBlocker,
      eventName: 'Allow Location Button',
    });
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
          source={require('@images/location-permission-screen/location-gps.webp')}
          style={styles.locationIcon}
        />
        <StyledText style={styles.infoText} variant="h2">
          You will see people from{'\n'}
          <StyledText style={styles.highlightInfoText} variant="h2">
            2nd line
          </StyledText>
        </StyledText>
      </View>
      <View style={styles.bottomWrapper}>
        <View style={styles.bottomInfo}>
          <View style={styles.infoIcon}>
            <InfoIcon color={colors.typography.onyx} size={16} />
          </View>
          <StyledText style={styles.bottomInfoText} variant="b2-m">
            You may match with users in Mumbai, Pune, and across India!
          </StyledText>
        </View>
        <View style={styles.buttonWrapper}>
          <BaseButton
            isLoading={isLoading}
            label="Continue"
            onPress={onPressContinue}
          />
        </View>
      </View>
    </ScreenFrame>
  );
};

export default LocationPermissionScreen;
