import { AnalyticsManager, EventEnum } from '@managers';
import { BaseButton, InfoIcon, ScreenFrame, StyledText } from '@components';

import FastImage from '@d11/react-native-fast-image';
import { FlowName } from '@api/v1/auth/types';
// import { FlowName } from '@api/v1/auth/types';
import { Props } from './types';
import { View } from 'react-native';
import { colors } from '@foundation';
import styles from './styles';
import { useEffect } from 'react';
import { useUserDetailsQuery } from '@hooks';

const NewCityLocationScreen = ({ navigation, route }: Props) => {
  const { data: userDetails } = useUserDetailsQuery();

  const isAdUser =
    userDetails?.flowName === FlowName.EXPLORE_MODE ||
    userDetails?.flowName === FlowName.LOW_EFFORT;

  const navigateToOnboarding = () => {
    if (isAdUser) {
      navigation.navigate('AppIntroVideo');
    } else {
      navigation.navigate('NotificationPermission', { showProgress: true });
      // navigation.navigate('VoiceInput', {
      //   type: 'about_me',
      // });
    }
  };

  const onPressButton = async () => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.OnboardingLocation,
      eventName: 'Other locations Continue button',
    });
    navigateToOnboarding();
  };

  useEffect(() => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.OnboardingLocation,
      eventName: 'Other locations Screen Appeared',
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
            {` ${route.params.header}!`}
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
