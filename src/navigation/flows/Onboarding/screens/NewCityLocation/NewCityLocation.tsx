import { BaseButton, InfoIcon, ScreenFrame, StyledText } from '@components';
import { colors } from '@foundation';
import FastImage from '@d11/react-native-fast-image';
import { View } from 'react-native';
import { Props } from './types';
import { AnalyticsManager, EventEnum } from '@managers';
import styles from './styles';
import { useEffect } from 'react';

const NewCityLocationScreen = ({ navigation, route }: Props) => {
  const navigateToOnboarding = () => {
    navigation.navigate('MemeVibeInit');
  };
  const onPressButton = async () => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.OnboardingLocation,
      eventName: 'Other City Screen Yes Button',
      properties: {
        region: route.params.showModal ? 'LV_TG' : 'NON_TG',
      },
    });
    navigateToOnboarding();
  };

  useEffect(() => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.OnboardingLocation,
      eventName: 'Permission Screen Appeared',
    });
  }, []);

  return (
    <ScreenFrame screenName="Onboarding">
      <View style={styles.wrapper}>
        <FastImage
          resizeMode="contain"
          source={require('@images/location-permission-screen/location-gps.webp')}
          style={styles.locationIcon}
        />
        <StyledText style={styles.infoText} variant="h2">
          You will see people from{'\n'}
          <StyledText style={styles.highlightInfoText} variant="h2">
            {` ${route.params.city}!`}
          </StyledText>
        </StyledText>
      </View>
      <View style={styles.bottomWrapper}>
        <View style={styles.bottomInfo}>
          <StyledText style={styles.bottomInfoText} variant="b2-m">
            You may match with users in Mumbai, Pune, and across India!
          </StyledText>
          <View style={styles.infoIcon}>
            <InfoIcon color={colors.typography.onyx} size={16} />
          </View>
        </View>
        <View style={styles.buttonWrapper}>
          <BaseButton label="Continue" onPress={onPressButton} />
        </View>
      </View>
    </ScreenFrame>
  );
};

export default NewCityLocationScreen;
