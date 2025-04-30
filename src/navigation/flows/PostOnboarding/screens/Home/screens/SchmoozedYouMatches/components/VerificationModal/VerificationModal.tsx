import { AppState, View } from 'react-native';
import FastImage, { FastImageProps } from 'react-native-fast-image';
import styles from './styles';
import { useAuth, useUserDetailsQuery } from '@hooks';
import { useEffect, useMemo, useState } from 'react';
import {
  ArrowIcon,
  BaseButton,
  Show,
  StyledText,
  TextButton,
} from '@components';
import { useNavigation } from '@react-navigation/native';
import { SchmoozedYouMatchesScreenNavigationProp } from '../../types';
import { Props } from './types';
import { colors } from '@foundation';
import { Logger } from '@utils';
import { AnalyticsManager, EventEnum, NotificationManager } from '@managers';
import { openNotificationSettings } from '@utils';

const underReviewStates = [
  'UNDER_REVIEW',
  'UNDER_REVIEW__FACE_NOT_MATCH',
  'UNDER_REVIEW__POSE_NOT_MATCH',
];

const VerificationModal = ({ onClose }: Props) => {
  const navigation = useNavigation<SchmoozedYouMatchesScreenNavigationProp>();
  const [isNotifEnabled, setIsNotifEnabled] = useState(false);
  const { data } = useUserDetailsQuery({});
  const profilePhoto = useMemo(() => {
    if (!data) return '';
    return data.userMedia[0].photoUrl;
  }, [data]);

  const modalData: {
    indicatorIcon: FastImageProps['source'];
    title: string;
    description: string;
    ctaText: string;
  } | null = useMemo(() => {
    switch (data?.verificationState) {
      case 'NA':
        return {
          indicatorIcon: require('@images/profile-verification-screen/na-verification.webp'),
          title: 'Get verified to use filter',
          description:
            'Only verified users can use this filter to see verified profiles in your likes.',
          ctaText: 'Verify now',
        };
      case 'REJECTED__FACE_NOT_MATCH':
        return {
          indicatorIcon: require('@images/profile-verification-screen/rejected-icon.webp'),
          title: 'Your verification failed!',
          description:
            'Please ensure at least one of your profile photos shows your face clearly.',
          ctaText: 'Try again',
        };
      case 'REJECTED__POSE_NOT_MATCH':
      case 'REJECTED':
        return {
          indicatorIcon: require('@images/profile-verification-screen/rejected-icon.webp'),
          title: 'Your verification failed!',
          description: 'Please try again to access verified profiles filter',
          ctaText: 'Try again',
        };
      case 'UNDER_REVIEW__FACE_NOT_MATCH':
      case 'UNDER_REVIEW__POSE_NOT_MATCH':
      case 'UNDER_REVIEW':
        return {
          indicatorIcon: require('@images/profile-verification-screen/pending-icon.webp'),
          title: 'Your verification is under review, please wait for approval',
          description: '',
          ctaText: 'Verify now',
        };
      default:
        return null;
    }
  }, [data]);
  const onPressVerify = () => {
    onClose();
    AnalyticsManager.logEvent({
      eventType: EventEnum.VerifyProfileNudge,
      eventName: 'Clicked',
      properties: {
        flow: 'sy_verification_filter',
      },
    });
    navigation.navigate('UserProfile', {
      screen: 'UserProfileEdit',
      params: { scrollToSection: 'verify' },
    });
  };
  useEffect(() => {
    const updateNotificationPreference = async () => {
      const status = await NotificationManager.getPermissionStatus();
      setIsNotifEnabled(status === 'GRANTED');
    };
    updateNotificationPreference();
  }, []);
  return (
    <View style={styles.wrapper}>
      <View>
        <FastImage source={{ uri: profilePhoto }} style={styles.image} />
        <FastImage
          source={modalData?.indicatorIcon}
          style={styles.offlineIcon}
        />
      </View>
      <View style={styles.textWrapper}>
        <StyledText style={styles.text} variant="h3">
          {modalData?.title}
        </StyledText>
        <Show when={!!modalData?.description}>
          <StyledText style={[styles.desc, styles.text]} variant="b2-m">
            {modalData?.description}
          </StyledText>
        </Show>
      </View>
      <Show
        when={!underReviewStates.includes(data?.verificationState ?? '')}
        fallback={
          <Show when={!isNotifEnabled}>
            <NotificationTile />
          </Show>
        }
      >
        <BaseButton label={modalData?.ctaText ?? ''} onPress={onPressVerify} />
      </Show>
    </View>
  );
};

export default VerificationModal;

const NotificationTile = () => {
  const authToken = useAuth((auth) => auth.token);

  const changeNotificationPreference = async (isEnabled: boolean) => {
    try {
      const status = await NotificationManager.getPermissionStatus();
      // Only perform the work (requesting permissions) if the switch is enabled.
      if (isEnabled && authToken && status === 'NOT_PROMPTED') {
        await NotificationManager.requestPermission();
        await NotificationManager.updatePreferencesOnServer({
          authToken,
          isNotificationEnabled: isEnabled,
        });
        AnalyticsManager.logEvent({
          eventType: EventEnum.FcmRegisterRequest,
          eventName: 'notification register token refresh duplicate call',
          properties: {
            file: 'VerificationModal.tsx:153',
            payload: {
              authToken,
              isNotificationEnabled: isEnabled,
            },
          },
        });
      } else {
        openNotificationSettings();
      }
    } catch (error) {
      // Revert back to previous state if the operation fails.
      Logger.error({ error });
    }
  };

  /**
   * This runs after the screen is rendered first time as well as when the screen comes
   * back from Mobile "Settings" app. This gets us the initial state of permissions as
   * well as the state after the user returns back from "Settings" app.
   */
  useEffect(() => {
    const updateNotificationPreference = async () => {
      try {
        if (authToken) {
          const status = await NotificationManager.getPermissionStatus();
          const isPermissionGranted = status === 'GRANTED';

          await NotificationManager.updatePreferencesOnServer({
            authToken,
            isNotificationEnabled: isPermissionGranted,
          });
          AnalyticsManager.logEvent({
            eventType: EventEnum.FcmRegisterRequest,
            eventName: 'notification register token refresh duplicate call',
            properties: {
              file: 'VerificationModal.tsx:189',
              payload: {
                authToken,
                isNotificationEnabled: isPermissionGranted,
              },
            },
          });
        }
      } catch (error) {
        Logger.error({ error });
      }
    };

    updateNotificationPreference();
    const subscription = AppState.addEventListener('change', (status) => {
      if (status === 'active') {
        updateNotificationPreference();
      }
    });

    return subscription.remove;
  }, [authToken]);

  return (
    <View style={{ alignSelf: 'center' }}>
      <TextButton
        icon={<ArrowIcon color={colors.primary.yaleBlue} />}
        label="Turn on notifications to stay updated"
        size="md"
        onPress={() => changeNotificationPreference(true)}
      />
    </View>
  );
};
