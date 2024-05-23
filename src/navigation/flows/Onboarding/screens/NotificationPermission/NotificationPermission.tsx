import {
  ArrowIcon,
  BaseButton,
  OutlinedText,
  ScreenFrame,
  TextButton,
} from '@components';
import { AnalyticsManager, EventEnum, NotificationManager } from '@managers';
import FastImage from 'react-native-fast-image';
import { Props } from './types';
import { useAppAssets, useAuth, useUserDetailsQuery } from '@hooks';
import { getAge } from '@utils';
import { View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { dimensions } from '@foundation';
import styles from './styles';

const NotificationPermissionScreen = ({ navigation }: Props) => {
  const authToken = useAuth((auth) => auth.token);
  const { data } = useUserDetailsQuery({
    select: (data) => data.dob,
  });
  const { data: notificationGif } = useAppAssets({
    select: (data) => data.gifs['notification'],
  });

  const { bottom, top } = useSafeAreaInsets();
  const wrapperStyle = {
    paddingBottom: Math.max(dimensions[10], bottom),
    paddingTop: Math.max(top, dimensions[14]) + 60,
    flex: 1,
    paddingHorizontal: 20,
    gap: 12,
  };
  const onPressSkip = () => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.OnboardingNotification,
      eventName: 'Skip',
    });
    if (data && (getAge(data) ?? 0) < 18) {
      navigation.navigate('PhotoUpload', { incognitoStatus: false });
    } else {
      navigation.navigate('Profession');
    }
  };

  const onPressAllow = async () => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.OnboardingNotification,
      eventName: 'Allow Notifications',
    });
    const status = await NotificationManager.requestPermission();

    NotificationManager.updatePreferencesOnServer({
      authToken: authToken ?? '',
      isNotificationEnabled: status === 'GRANTED',
    });
    if (data && (getAge(data) ?? 0) < 18) {
      navigation.navigate('PhotoUpload', { incognitoStatus: false });
    } else {
      navigation.navigate('Profession');
    }
  };
  return (
    <ScreenFrame>
      <View style={wrapperStyle}>
        <OutlinedText shadowVariant="lg" variant="h1">
          No more anxiety, get notified...
        </OutlinedText>
        <FastImage
          resizeMode="contain"
          source={{ uri: notificationGif }}
          style={{
            height: 190,
            borderRadius: 20,
            top: 24,
          }}
        />
        <View style={{ flex: 1 }} />
        <View style={styles.buttonWrapper}>
          <BaseButton label="Allow notifications" onPress={onPressAllow} />
          <View
            style={{
              alignSelf: 'center',
            }}
          >
            <TextButton
              icon={<ArrowIcon />}
              label="Skip"
              onPress={onPressSkip}
            />
          </View>
        </View>
      </View>
    </ScreenFrame>
  );
};

export default NotificationPermissionScreen;
