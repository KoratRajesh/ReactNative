import { FlowName } from '@api/v1/auth/types';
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
import {
  useAuth,
  useUserDetailsMutation,
  useUserDetailsQuery,
  useWelcomeApiQuery,
} from '@hooks';
import { AnalyticsManager, EventEnum, NotificationManager } from '@managers';
import { getAge } from '@utils';
import React, { useEffect } from 'react';
import { View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ProfileProgressBar } from '../../components';
import styles from './styles';
import { Props } from './types';

const NotificationPermissionScreen = ({ navigation, route }: Props) => {
  const { data: userData, isLoading } = useUserDetailsQuery();
  const { isLoading: userDetailMutationLoading } = useUserDetailsMutation();
  if (isLoading || userDetailMutationLoading) {
    return null;
  }
  const flowName = userData?.flowName;
  const Components = {
    [FlowName.DEFAULT]: (
      <NotificationPermission navigation={navigation} route={route} />
    ),
    [FlowName.EXPLORE_MODE]: (
      <NotificationPermissionForAdUser navigation={navigation} route={route} />
    ),
    [FlowName.LOW_EFFORT]: (
      <NotificationPermissionForAdUser navigation={navigation} route={route} />
    ),
  };
  return Components[flowName as string] || null;
};

export default NotificationPermissionScreen;

const NotificationPermissionForAdUser = React.memo(
  ({ navigation, route }: Props) => {
    const authToken = useAuth((auth) => auth.token);
    const { data: welcomeData } = useWelcomeApiQuery();
    // Default to true when params are undefined (onboarding flow context)
    const { showProgress = true } = route.params || {};
    const { data: userData } = useUserDetailsQuery();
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
          source: welcomeData?.onboardingFlowInit === 'NEW' ? 'ad' : 'organic',
          onboarding_mode: userData?.flowName,
        },
      });
      if (userData?.flowName === FlowName.EXPLORE_MODE) {
        navigation.navigate('MatchPreferences');
        return;
      }
      if (userData?.flowName === FlowName.DEFAULT) {
        navigation.navigate('WatchlistPreferences');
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
          source: welcomeData?.onboardingFlowInit === 'NEW' ? 'ad' : 'organic',
          onboarding_mode: userData?.flowName,
        },
      });
      const status = await NotificationManager.requestPermission();

      NotificationManager.updatePreferencesOnServer({
        authToken: authToken ?? '',
        isNotificationEnabled: status === 'GRANTED',
      });
      if (userData?.flowName === FlowName.EXPLORE_MODE) {
        navigation.navigate('MatchPreferences');
        return;
      }
      if (userData?.flowName === FlowName.DEFAULT) {
        navigation.navigate('WatchlistPreferences');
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
          {!!showProgress && (
            <ProfileProgressBar
              flowName={userData?.flowName}
              stepName="NotificationPermission"
            />
          )}
          <View
            style={{ flex: 1, justifyContent: 'center', gap: dimensions[8] }}
          >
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
              <PrimaryButton
                label="Allow notifications"
                onPress={onPressAllow}
              />
              <View
                style={{
                  alignSelf: 'center',
                }}
              >
                <TextButton
                  label="Skip & Continue"
                  icon={
                    <ArrowIcon
                      color={colorSchemes['blue'].defaultContentColor}
                    />
                  }
                  onPress={onPressSkip}
                />
              </View>
            </View>
          </View>
        </View>
      </ScreenFrame>
    );
  }
);

const NotificationPermission = React.memo(({ navigation, route }: Props) => {
  const { showProgress = true } = route.params || {};
  const authToken = useAuth((auth) => auth.token);
  const { data } = useUserDetailsQuery({
    select: (data) => data.dob,
  });

  const { bottom, top } = useSafeAreaInsets();
  const { data: welcomeData } = useWelcomeApiQuery();
  const { data: userData } = useUserDetailsQuery();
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
        source: welcomeData?.onboardingFlowInit === 'NEW' ? 'ad' : 'organic',
        onboarding_mode: userData?.flowName,
      },
    });
    if (data && (getAge(data) ?? 0) < 18) {
      navigation.navigate('PhotoUpload', {
        incognitoStatus: false,
        showPicker: false,
      });
    } else {
      if (userData?.flowName === FlowName.DEFAULT) {
        navigation.navigate('WatchlistPreferences');
      } else {
        navigation.navigate('Profession');
      }
    }
  };
  // const { data: dob = '' } = useUserDetailsQuery({
  //   select: (data) => data.dob,
  // });
  // const age = getAge(new Date(dob));
  // const isUnderage = age ? age < 18 : false;

  const onPressAllow = async () => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.OnboardingNotification,
      eventName: 'Continued from Screen',
      properties: {
        whether_notifs_allowed: true,
        source: welcomeData?.onboardingFlowInit === 'NEW' ? 'ad' : 'organic',
        onboarding_mode: userData?.flowName,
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
      if (userData?.flowName === FlowName.DEFAULT) {
        navigation.navigate('WatchlistPreferences');
      } else {
        navigation.navigate('Profession');
      }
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
        {!!showProgress && (
          <ProfileProgressBar
            flowName={userData?.flowName}
            stepName="NotificationPermission"
          />
        )}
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
});
