import {
  BellIcon,
  InsightIcon,
  OutlinedText,
  PreferenceIcon,
  Show,
  TopNavIconButton,
} from '@components';
import { borderRadii, colors, dimensions } from '@foundation';
import {
  useAvailableNotificationCentreTopics,
  useFetchInitData,
  useNotificationCenterQuery,
  useShortcutTabVisible,
  useUserDetailsQuery,
} from '@hooks';
import { AnalyticsManager, EventEnum } from '@managers';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

import { getAllNotificationsFromSQLite } from '@db';
import { PreferenceTypes } from '@navigation/flows/PostOnboarding/screens/Preferences/types';
import firestore from '@react-native-firebase/firestore';
import { useNavigation } from '@react-navigation/native';
import { MetaInfoStorageKeys, primitiveStorage } from '@storage';
import { DBNotificationItem } from '@types';
import {
  DatabaseChangeEvent,
  addDatabaseChangeListener,
  useSQLiteContext,
} from 'expo-sqlite';
import { Pressable, View } from 'react-native';
import { HeaderProfileButton } from '../../../../components';
import { NavigationProp } from '../../types';
import styles from './styles';

const Header = () => {
  const { data: initData } = useFetchInitData();
  const shortcutTabVisible = useShortcutTabVisible();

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
  };

  const navigateToInsightsScreen = () => {
    navigation.navigate('MemePersonalityInsights', {
      screen: 'PersonalityInsightsHome',
      params: {
        section: 'All',
      },
    });
  };

  const [hasUnreadNotifications, setHasUnreadNotifications] = useState(false);

  const { data: userId } = useUserDetailsQuery({
    select: (data) => data.userId,
  });

  const [hasNotifications, setHasNotifications] = useState(false);

  const [latestNotification, setLatestNotification] =
    useState<DBNotificationItem | null>(null);
  const { data: topics } = useAvailableNotificationCentreTopics();
  const enabledTopics = useMemo(() => {
    return Object.entries(topics ?? {})
      .filter(([, topic]) => topic.is_enabled)
      .map(([topic]) => topic);
  }, [topics]);
  const db = useSQLiteContext();
  const timeout = useRef<number | null>(null);
  const loadNotifications = useCallback(
    async (event: DatabaseChangeEvent | null) => {
      if (event == null || event.tableName == 'notifications') {
        if (timeout.current) {
          clearTimeout(timeout.current);
        }
        timeout.current = setTimeout(async () => {
          try {
            const filteredObjects = await getAllNotificationsFromSQLite(db);

            const filteredEnabledTopics = filteredObjects.filter(
              (notification) =>
                enabledTopics.includes(
                  JSON.parse(notification.notification).topic
                )
            );

            setHasNotifications(filteredEnabledTopics.length > 0);
            if (filteredEnabledTopics.length > 0) {
              setLatestNotification(
                filteredEnabledTopics[0] as unknown as DBNotificationItem
              );
            }
          } catch (error) {
            console.error('Error loading notifications from SQLite:', error);
          }
        }, 100);
      }
    },
    [db, enabledTopics]
  );
  useEffect(() => {
    loadNotifications(null);
    const subscription = addDatabaseChangeListener(loadNotifications);
    return () => {
      if (timeout.current) {
        clearTimeout(timeout.current);
      }
      subscription.remove();
    };
  }, [db, loadNotifications]);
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
                      <View
                        style={{
                          aspectRatio: 1,
                          backgroundColor: colors.background.white,
                          borderRadius: borderRadii.full,
                          height: dimensions[3],
                          padding: 1.5,
                          position: 'absolute',
                          right: -3,
                          top: -3,
                        }}
                      >
                        <View
                          style={{
                            backgroundColor: colors.semantics.cinnamonRed,
                            borderRadius: borderRadii.full,
                            flex: 1,
                          }}
                        />
                      </View>
                    </Show>
                  </View>
                }
                onPress={navigateToNotificationCenter}
              />
            </Show>
          }
        >
          <Pressable
            style={{ justifyContent: 'center' }}
            onPress={navigateToInsightsScreen}
          >
            <InsightIcon />
          </Pressable>
        </Show>

        <TopNavIconButton
          hitSlop={{
            top: dimensions[2],
            bottom: dimensions[2],
            left: dimensions[2],
            right: dimensions[2],
          }}
          icon={
            <PreferenceIcon
              color={colors.primary.yaleBlue}
              size={dimensions[5]}
            />
          }
          onPress={navigateToMemePreferencesScreen}
        />
      </View>
    </View>
  );
};

export default Header;
