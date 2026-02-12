import {
  BellIcon,
  BotIcon,
  InsightIcon,
  OutlinedText,
  PreferenceIcon,
  Show,
  TopNavIconButton,
} from '@components';
import { colors, dimensions } from '@foundation';
import {
  // useAIBotFeatureQuery,
  useAvailableNotificationCentreTopics,
  // useFetchAvailableItems,
  useFetchInitData,
  useNotificationCenterQuery,
  // useShortcutTabVisible,
  useUserDetailsQuery,
} from '@hooks';
import { AnalyticsManager, EventEnum } from '@managers';
import { MetaInfoStorageKeys, primitiveStorage } from '@storage';
import { useEffect, useMemo, useState } from 'react';
import { Pressable, View } from 'react-native';

import { HeaderProfileButton } from '../../../../components';
import { PreferenceTypes } from '@navigation/flows/PostOnboarding/screens/Preferences/types';
import firestore from '@react-native-firebase/firestore';
import { useNavigation } from '@react-navigation/native';
import { useRealm } from '@realm/react';
import { DBNotificationItem } from '@types';
import { NavigationProp } from '../../types';
import styles from './styles';

const Header = () => {
  const { data: initData } = useFetchInitData();
  // const shortcutTabVisible = useShortcutTabVisible();
  useNotificationCenterQuery();
  const navigation = useNavigation<NavigationProp>();

  const navigateToProfileScreen = () => {
    navigation.navigate('UserProfile', {
      screen: 'UserProfileEdit',
      params: { addPhoto: true },
    });
    return;
    const openEditProfile = primitiveStorage.getBoolean(
      MetaInfoStorageKeys.OpenEditProfileFirstTime
    );
    if (openEditProfile) {
      primitiveStorage.delete(MetaInfoStorageKeys.OpenEditProfileFirstTime);
      navigation.navigate('UserProfile', {
        screen: 'UserProfileEdit',
        params: { openCompletetionModal: true },
      });
    } else {
      navigation.navigate('UserProfile', {
        screen: 'UserProfileOverview',
        params: { initialCard: 'SUBSCRIPTION' },
      });
    }
  };

  const navigateToMemePreferencesScreen = () => {
    navigation.navigate('Preferences', {
      preference: PreferenceTypes.MEME_PREFERENCE,
    });
    AnalyticsManager.logEvent({
      eventType: EventEnum.Preferences,
      eventName: 'Preferences CTA Clicked',
      properties: {
        screen: 'meme_screen',
      },
    });
  };

  const navigateToInsightsScreen = () => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.MemeScreen,
      eventName: 'Schmooze Insights CTA',
    });
    navigation.navigate('MemePersonalityInsights', {
      screen: 'PersonalityInsightsHome',
      params: {
        section: 'All',
      },
    });
  };

  const [hasUnreadNotifications, setHasUnreadNotifications] = useState(false);
  const travelPassIntroShown =
    initData?.userAppConfig?.travelPassIntroCardShown ?? true;

  const { data: userId } = useUserDetailsQuery({
    select: (data) => data.userId,
  });
  const { data: userData, isLoading: userDataLoading } = useUserDetailsQuery(
    {}
  );
  // const { refetch: refetchAvailableItems } = useFetchAvailableItems();
  // const { data: aiBotData } = useAIBotFeatureQuery({});
  const realm = useRealm();

  // const navigateToAIBot = () => {
  //   refetchAvailableItems();
  //   const type = aiBotData?.chatroomDetails.chatroomType ?? '';
  //   if (type === 'cupid') {
  //     if (aiBotData?.chatroomDetails.chatroomMeta['cupid']?.chatroomId) {
  //       // @ts-expect-error - AIBot nested screen params from parent navigator
  //       navigation.navigate('AIBot', {
  //         screen: 'AIChatScreen',
  //         params: {
  //           chatroomId:
  //             aiBotData?.chatroomDetails.chatroomMeta[type].chatroomId,
  //         },
  //       });
  //     } else {
  //       navigation.navigate('AIBot');
  //     }
  //   } else if (
  //     aiBotData?.chatroomDetails.chatroomMeta['sexualWellness']?.chatroomId
  //   ) {
  //     // @ts-expect-error - AIBot nested screen from parent navigator
  //     navigation.navigate('AIBot', {
  //       screen: 'PersonaSelectionScreen',
  //     });
  //   } else {
  //     navigation.navigate('AIBot');
  //   }
  // };

  const [hasNotifications, setHasNotifications] = useState(false);

  const [latestNotification, setLatestNotification] =
    useState<DBNotificationItem | null>(null);
  const { data: topics } = useAvailableNotificationCentreTopics();
  const enabledTopics = useMemo(() => {
    return Object.entries(topics ?? {})
      .filter(([, topic]) => topic.is_enabled)
      .map(([topic]) => topic);
  }, [topics]);
  useEffect(() => {
    const notificationObject = realm.objects('NotificationItem');
    const filteredObjects = notificationObject
      .filtered(
        'isDeleted == false AND (expireAt == -1 OR expireAt > $0)',
        Date.now()
      )
      .sorted('updatedAt', true);

    const filteredEnabledTopics = filteredObjects.filter((notification) => {
      const parsed = JSON.parse(notification.notification as string) as {
        topic: string;
      };
      return enabledTopics.includes(parsed.topic);
    });

    setHasNotifications(filteredEnabledTopics.length > 0);
    if (filteredEnabledTopics.length > 0) {
      setLatestNotification(
        filteredEnabledTopics[0] as unknown as DBNotificationItem
      );
    }
    filteredObjects.addListener((collection) => {
      const filteredEnabledTopics = collection.filter((notification) => {
        const parsed = JSON.parse(notification.notification as string) as {
          topic: string;
        };
        return enabledTopics.includes(parsed.topic);
      });
      setHasNotifications(filteredEnabledTopics.length > 0);
      if (filteredEnabledTopics.length > 0) {
        setLatestNotification(
          filteredEnabledTopics[0] as unknown as DBNotificationItem
        );
      }
    });
    return () => filteredObjects.removeAllListeners();
  }, [enabledTopics, realm]);
  useEffect(() => {
    const unsubscribe = firestore()
      .collection('notification_centre_v2')
      .doc(`${userId ?? 0}`)
      .onSnapshot((doc) => {
        const data = doc.data();

        if (!data) return;
        if (latestNotification) {
          if (latestNotification?.updatedAt > (data.last_read_time ?? 0)) {
            setHasUnreadNotifications(true);
          } else {
            setHasUnreadNotifications(false);
          }
        }
      });
    return () => unsubscribe();
  }, [latestNotification, userId]);

  const navigateToNotificationCenter = () => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.FeedScreen,
      eventName: 'Notification Center clicked',
    });
    navigation.navigate('NotificationCenter');
  };
  return (
    <View style={styles.header}>
      <HeaderProfileButton onPress={navigateToProfileScreen} />
      <View style={styles.headerText}>
        <OutlinedText shadowVariant="sm" variant="h2-pro">
          SCHMOOZE
        </OutlinedText>
      </View>
      <View style={styles.headerButtons}>
        <Show
          when
          fallback={
            <Show
              when={
                initData?.isNotificationCentreEnabled ? hasNotifications : false
              }
            >
              <TopNavIconButton
                hitSlop={{
                  top: dimensions[2],
                  bottom: dimensions[2],
                  left: dimensions[2],
                  right: dimensions[2],
                }}
                icon={
                  <View>
                    <BellIcon color={colors.primary.yaleBlue} size={20} />
                    <Show when={hasUnreadNotifications}>
                      <RedDot />
                    </Show>
                  </View>
                }
                onPress={navigateToNotificationCenter}
              />
            </Show>
          }
        >
          {userData?.gender === 'Male' && !userDataLoading ? (
            <Pressable
              onPress={() => {
                // @ts-expect-error - AISchmoozedYouSearch is in parent PostOnboardingFlow navigator
                navigation.navigate('AIBot', {
                  screen: 'PersonaSelectionScreen',
                });
              }}
            >
              <BotIcon color={colors.primary.yaleBlue} size={24} />
            </Pressable>
          ) : (
            !userDataLoading && (
              <Pressable
                style={{ justifyContent: 'center' }}
                onPress={navigateToInsightsScreen}
              >
                <InsightIcon />
              </Pressable>
            )
          )}
        </Show>

        <TopNavIconButton
          hitSlop={{
            top: dimensions[2],
            bottom: dimensions[2],
            left: dimensions[2],
            right: dimensions[2],
          }}
          icon={
            <View>
              <PreferenceIcon
                color={colors.primary.yaleBlue}
                size={dimensions[5]}
              />
              <Show when={!travelPassIntroShown}>
                <View style={{ position: 'absolute', right: -5, top: 0 }}>
                  <RedDot />
                </View>
              </Show>
            </View>
          }
          onPress={navigateToMemePreferencesScreen}
        />
      </View>
    </View>
  );
};

const RedDot = () => {
  return (
    <View style={styles.redDotWrap}>
      <View style={styles.redDot} />
    </View>
  );
};

export default Header;
