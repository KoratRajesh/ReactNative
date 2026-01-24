import {
  BellIcon,
  InsightIcon,
  OutlinedText,
  PreferenceIcon,
  Show,
  TopNavIconButton,
} from '@components';
import { colors, dimensions } from '@foundation';
import {
  useAvailableNotificationCentreTopics,
  useFetchInitData,
  useNotificationCenterQuery,
  useRevealPendingMatchesPaginated,
  useShortcutTabVisible,
  useUserDetailsQuery,
} from '@hooks';
import { AnalyticsManager, EventEnum } from '@managers';
import { MetaInfoStorageKeys, primitiveStorage } from '@storage';
import { useEffect, useMemo, useState } from 'react';
import { Pressable, View } from 'react-native';

import {
  SearchWithBlueSparkle,
  SearchWithRedSparkle,
} from '@components/oasis/Icon/Search/SearchIcon';
import useGlobalAiSearchEvents from '@hooks/useGlobalAiSearchEvents';
import { PreferenceTypes } from '@navigation/flows/PostOnboarding/screens/Preferences/types';
import firestore from '@react-native-firebase/firestore';
import { useNavigation } from '@react-navigation/native';
import { useRealm } from '@realm/react';
import { StorageKeys } from '@storage';
import { DBNotificationItem } from '@types';
import { HeaderProfileButton } from '../../../../components';
import { NavigationProp } from '../../types';
import styles from './styles';

const Header = () => {
  const { data: initData } = useFetchInitData();
  const shortcutTabVisible = useShortcutTabVisible();
  const { data: revealedHistoryData } = useRevealPendingMatchesPaginated({});
  const totalPendingReveledHistoryCount =
    revealedHistoryData?.pages?.[0]?.pendingMatchesCountTotal || 0;
  useNotificationCenterQuery();
  const navigation = useNavigation<NavigationProp>();

  const navigateToProfileScreen = () => {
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
  const realm = useRealm();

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

    const filteredEnabledTopics = filteredObjects.filter((notification) =>
      enabledTopics.includes(JSON.parse(notification.notification).topic)
    );

    setHasNotifications(filteredEnabledTopics.length > 0);
    if (filteredEnabledTopics.length > 0) {
      setLatestNotification(
        filteredEnabledTopics[0] as unknown as DBNotificationItem
      );
    }
    filteredObjects.addListener((collection) => {
      const filteredEnabledTopics = collection.filter((notification) =>
        enabledTopics.includes(JSON.parse(notification.notification).topic)
      );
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
  const { logEvent } = useGlobalAiSearchEvents();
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
          when={shortcutTabVisible}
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
              hitSlop={{
                top: dimensions[4],
                bottom: dimensions[4],
                left: dimensions[2],
                right: dimensions[2],
              }}
              onPress={() => {
                navigation.navigate('AISchmoozedYouSearch', {
                  source: 'GLOBAL',
                  sourceForEvent: 'Nav Bar',
                });
                primitiveStorage.set(StorageKeys.IsSearchIconClicked, true);
                // Save the current pending count so we know they've seen it
                primitiveStorage.set(
                  StorageKeys.LastSeenPendingProfilesCount,
                  totalPendingReveledHistoryCount
                );
                logEvent(EventEnum.TopNavBar, 'Pressed on tab', {
                  tab: 'AI Search',
                  screen: 'Meme Screen',
                });
              }}
            >
              {!primitiveStorage.getBoolean(StorageKeys.IsSearchIconClicked) ||
              totalPendingReveledHistoryCount !=
                (primitiveStorage.getNumber(
                  StorageKeys.LastSeenPendingProfilesCount
                ) ?? 0) ? (
                <SearchWithRedSparkle
                  color={colors.primary.yaleBlue}
                  size={20}
                />
              ) : (
                <SearchWithBlueSparkle
                  color={colors.primary.yaleBlue}
                  size={20}
                />
              )}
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
