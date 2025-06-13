import { BaseButton, ScreenFrame, StyledText } from '@components';
import { AnalyticsManager, EventEnum } from '@managers';
import { View } from 'react-native';
import styles from './styles';
import FastImage from '@d11/react-native-fast-image';
import { useEffect } from 'react';
import { Props } from './types';

const DeviceLocationOffInfoView = ({ onGPSEnable }: Props) => {
  useEffect(() => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.OnboardingLocation,
      eventName: 'Turn ON Global GPS Screen Appeared',
    });
  }, []);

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
          <BaseButton label="Turn on location" onPress={onGPSEnable} />
        </View>
      </View>
    </ScreenFrame>
  );
};

export default DeviceLocationOffInfoView;
