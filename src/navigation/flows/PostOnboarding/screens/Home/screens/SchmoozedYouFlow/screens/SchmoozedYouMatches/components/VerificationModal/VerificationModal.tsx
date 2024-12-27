import { AppState, View } from 'react-native';
import FastImage, { FastImageProps } from 'react-native-fast-image';
import styles from './styles';
import { useAuth, useUserDetailsQuery } from '@hooks';
import { useEffect, useMemo, useState } from 'react';
import { BaseButton, BellIcon, Show, StyledText, Switch } from '@components';
import { useNavigation } from '@react-navigation/native';
import { SchmoozedYouMatchesScreenNavigationProp } from '../../types';
import { Props } from './types';
import { colors } from '@foundation';
import { Logger } from '@utils';
import { NotificationManager } from '@managers';
import { openNotificationSettings } from '@utils';

const underReviewStates = [
  'UNDER_REVIEW',
  'UNDER_REVIEW__FACE_NOT_MATCH',
  'UNDER_REVIEW__POSE_NOT_MATCH',
];

const VerificationModal = ({ onClose }: Props) => {
  const navigation = useNavigation<SchmoozedYouMatchesScreenNavigationProp>();
  const { data } = useUserDetailsQuery({});
  const profilePhoto = useMemo(() => {
    if (!data) return '';
    return data.userMedia[0].photoUrl;
  }, [data]);

  const modalData: {
    indicatorIcon: FastImageProps['source'];
    title: string;
    description: string;
  } | null = useMemo(() => {
    switch (data?.verificationState) {
      case 'NA':
        return {
          indicatorIcon: require('@images/profile-verification-screen/na-verification.webp'),
          title: 'Get verified to use filter',
          description:
            'Only verified users can use this filter to see verified profiles in your likes.',
        };
      case 'REJECTED__FACE_NOT_MATCH':
      case 'REJECTED__POSE_NOT_MATCH':
      case 'REJECTED':
        return {
          indicatorIcon: require('@images/profile-verification-screen/rejected-icon.webp'),
          title: 'Your verification failed!',
          description: 'Please try again to access verified profiles filter',
        };
      case 'UNDER_REVIEW__FACE_NOT_MATCH':
      case 'UNDER_REVIEW__POSE_NOT_MATCH':
      case 'UNDER_REVIEW':
        return {
          indicatorIcon: require('@images/profile-verification-screen/pending-icon.webp'),
          title: '',
          description:
            'Your verification is under review, please wait for approval',
        };
      default:
        return null;
    }
  }, [data]);
  const onPressVerify = () => {
    onClose();
    navigation.navigate('UserProfile', {
      screen: 'UserProfileEdit',
      params: { scrollToSection: 'verify' },
    });
  };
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
        <Show when={!!modalData?.title}>
          <StyledText style={styles.text} variant="h3">
            {modalData?.title}
          </StyledText>
        </Show>
        <StyledText style={[styles.desc, styles.text]} variant="b2-m">
          {modalData?.description}
        </StyledText>
      </View>
      <Show
        fallback={<NotificationTile />}
        when={!underReviewStates.includes(data?.verificationState ?? '')}
      >
        <BaseButton label="Verify now" onPress={onPressVerify} />
      </Show>
    </View>
  );
};

export default VerificationModal;

const NotificationTile = () => {
  const [isEnabled, setIsEnabled] = useState(false);
  const authToken = useAuth((auth) => auth.token);

  const changeNotificationPreference = async (isEnabled: boolean) => {
    setIsEnabled(isEnabled);

    try {
      const status = await NotificationManager.getPermissionStatus();
      // Only perform the work (requesting permissions) if the switch is enabled.
      if (isEnabled && authToken && status === 'NOT_PROMPTED') {
        await NotificationManager.requestPermission();
        await NotificationManager.updatePreferencesOnServer({
          authToken,
          isNotificationEnabled: isEnabled,
        });
      } else {
        openNotificationSettings();
      }
    } catch (error) {
      // Revert back to previous state if the operation fails.
      setIsEnabled((isNotificationEnabled) => !isNotificationEnabled);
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

          setIsEnabled(isPermissionGranted);

          await NotificationManager.updatePreferencesOnServer({
            authToken,
            isNotificationEnabled: isPermissionGranted,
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
    <View style={styles.notifTile}>
      <View style={styles.notifTitleWrapper}>
        <BellIcon color={colors.primary.yaleBlue} />
        <StyledText style={styles.notifText} variant="b2-m">
          Turn on notifications to stay updated
        </StyledText>
      </View>
      <Switch
        isSelected={isEnabled}
        variant="experimental"
        onChange={changeNotificationPreference}
      />
    </View>
  );
};
