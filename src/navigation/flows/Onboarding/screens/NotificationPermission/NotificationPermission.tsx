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
import { Props } from './types';

const NotificationPermissionScreen = ({ navigation, route }: Props) => {
  const authToken = useAuth((auth) => auth.token);
  // Default to true when params are undefined (onboarding flow context)
  const { showProgress = true } = route.params || {};
  const { data } = useUserDetailsQuery({
    select: (data) => data.dob,
  });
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
    if (data && (getAge(data) ?? 0) < 18) {
      navigation.navigate('PhotoUpload', {
        incognitoStatus: false,
        showPicker: false,
      });
    } else {
      navigation.navigate('Profession');
    }
  };
  const { data: dob = '' } = useUserDetailsQuery({
    select: (data) => data.dob,
  });
  const age = getAge(new Date(dob));
  const isUnderage = age ? age < 18 : false;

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
    if (data && (getAge(data) ?? 0) < 18) {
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
        <View style={{ height: dimensions[10] }} />
        <StyledText
          variant="h2"
          style={{
            textAlign: 'center',
            borderRadius: borderRadii.md,
            padding: dimensions[2],
          }}
        >
          {`Don’t miss out on your ${isUnderage ? 'BFFs' : 'matches'} & chats`}
        </StyledText>
        <FastImage
          resizeMode="contain"
          source={require('@images/interventions/notification.webp')}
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
    </ScreenFrame>
  );
};

export default NotificationPermissionScreen;
