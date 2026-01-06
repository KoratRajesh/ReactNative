import {
  ArrowIcon,
  PrimaryButton,
  ScreenFrame,
  StyledText,
  TextButton,
} from '@components';
import colorSchemes from '@components/oasis/Button/TextButton/colorSchemes';
import FastImage from '@d11/react-native-fast-image';
import { borderRadii, dimensions } from '@foundation';
import { useAuth, useUserDetailsQuery } from '@hooks';
import { AnalyticsManager, EventEnum, NotificationManager } from '@managers';
import { getAge } from '@utils';
import { useEffect } from 'react';
import { View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ProfileProgressBar } from '../../components';
import styles from './styles';
import { Props, UserVariant } from './types';

const NotificationPermissionScreen = ({ navigation, route }: Props) => {
  const authToken = useAuth((auth) => auth.token);
  // Default to true when params are undefined (onboarding flow context)
  const { showProgress = true } = route.params || {};
  const { data: userDetailsData } = useUserDetailsQuery();
  const data = userDetailsData?.dob;
  const userVariant = UserVariant.A;
  const { bottom, top } = useSafeAreaInsets();
  const wrapperStyle = {
    paddingBottom: Math.max(dimensions[10], bottom),
    paddingTop: Math.max(top, dimensions[14]),
    flex: 1,
    paddingHorizontal: 20,
    gap: 12,
  };
  const onPressSkip = () => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.OnboardingNotification,
      eventName: 'Continued from Screen',
      properties: {
        whether_notifs_allowed: false,
      },
    });
    if (userVariant === UserVariant.A) {
      //skip photo upload
      navigation.navigate('MatchPreferences');
      return;
    } else if (data && (getAge(data) ?? 0) < 18) {
      navigation.navigate('PhotoUpload', {
        incognitoStatus: false,
        showPicker: false,
      });
    } else {
      navigation.navigate('Profession');
    }
  };

  const onPressAllow = async () => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.OnboardingNotification,
      eventName: 'Continued from Screen',
      properties: {
        whether_notifs_allowed: true,
      },
    });
    const status = await NotificationManager.requestPermission();

    NotificationManager.updatePreferencesOnServer({
      authToken: authToken ?? '',
      isNotificationEnabled: status === 'GRANTED',
    });
    if (userVariant === UserVariant.A) {
      //skip photo upload
      navigation.navigate('MatchPreferences');
      return;
    } else if (data && (getAge(data) ?? 0) < 18) {
      navigation.navigate('PhotoUpload', {
        incognitoStatus: false,
        showPicker: false,
      });
    } else {
      navigation.navigate('Profession');
    }
  };
  useEffect(() => {
    const navListener = navigation.addListener('beforeRemove', (e) => {
      if (e.data.action.type === 'POP' || e.data.action.type === 'GO_BACK') {
        e.preventDefault();
      }
    });

    return navListener;
  }, [navigation]);
  return (
    <ScreenFrame>
      <View style={wrapperStyle}>
        {!!showProgress && <ProfileProgressBar progress={4} />}
        <View style={{ flex: 1, justifyContent: 'center', gap: dimensions[8] }}>
          <View style={{ height: dimensions[10] }} />
          <StyledText
            variant="h2"
            style={{
              textAlign: 'center',
              borderRadius: borderRadii.md,
              padding: dimensions[2],
            }}
          >
            {`Don’t miss out on your new matches & chats!`}
          </StyledText>
          <FastImage
            resizeMode="contain"
            source={require('@images/interventions/Notification-2.webp')}
            style={{
              height: 307,
            }}
          />
          <View style={styles.buttonWrapper}>
            <PrimaryButton label="Allow notifications" onPress={onPressAllow} />
            <View
              style={{
                alignSelf: 'center',
              }}
            >
              <TextButton
                label="Skip & Continue"
                icon={
                  <ArrowIcon color={colorSchemes['blue'].defaultContentColor} />
                }
                onPress={onPressSkip}
              />
            </View>
          </View>
        </View>
      </View>
    </ScreenFrame>
  );
};

export default NotificationPermissionScreen;
