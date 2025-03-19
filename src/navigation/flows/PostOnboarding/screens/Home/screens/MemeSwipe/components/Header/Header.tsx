import { AnalyticsManager, EventEnum } from '@managers';
import {
  BellIcon,
  BottomSheet,
  BottomSheetRef,
  // OutlinedText,
  PreferenceIcon,
  Show,
  TopNavIconButton,
} from '@components';
import { borderRadii, colors, dimensions } from '@foundation';
import {
  useAvailableNotificationCentreTopics,
  useFetchInitData,
  useNotificationCenterQuery,
  useUserDetailsQuery,
} from '@hooks';
import { useEffect, useMemo, useRef, useState } from 'react';

import { CreateHandleBottomSheet } from '@navigation/flows/PostOnboarding/screens/UserProfile/screens/UserProfileOverview/components';
import { DBNotificationItem } from '@types';
// import { HeaderProfileButton } from '../../../../components';
import { MemeOfficerCard } from '@navigation/flows/PostOnboarding/components';
import { NavigationProp } from '../../types';
import { View } from 'react-native';
import firestore from '@react-native-firebase/firestore';
import styles from './styles';
import { useNavigation } from '@react-navigation/native';
import { useRealm } from '@realm/react';
// import { MetaInfoStorageKeys, primitiveStorage } from '@storage';
import { PreferenceTypes } from '@navigation/flows/PostOnboarding/screens/Preferences/types';
import MatchWidgetVisibilityDetector from '../MatchWidgetVisibilityDetector';
import MatchWidget from '../MatchWidget';
import { MemeSwipeCountManager } from '@managers';

const Header = () => {
  const ugcSheetRef = useRef<BottomSheetRef>(null);
  const createHandleRef = useRef<BottomSheetRef>(null);
  const navigateToCreateHandle = () => {
    createHandleRef.current?.present();
  };

  const { data: initData } = useFetchInitData();

  useNotificationCenterQuery();
  const navigation = useNavigation<NavigationProp>();

  // const navigateToProfileScreen = () => {
  //   AnalyticsManager.logEvent({
  //     eventType: EventEnum.MyProfileScreen,
  //     eventName: 'Opened',
  //   });
  //   const openEditProfile = primitiveStorage.getBoolean(
  //     MetaInfoStorageKeys.OpenEditProfileFirstTime
  //   );
  //   if (openEditProfile) {
  //     primitiveStorage.delete(MetaInfoStorageKeys.OpenEditProfileFirstTime);
  //     navigation.navigate('UserProfile', {
  //       screen: 'UserProfileEdit',
  //       params: { openCompletetionModal: true },
  //     });
  //   } else {
  //     navigation.navigate('UserProfile', {
  //       screen: 'UserProfileOverview',
  //       params: { initialCard: 'SUBSCRIPTION' },
  //     });
  //   }
  //   // AnalyticsManager.logEvent({
  //   //   eventType: EventEnum.FeedScreen,
  //   //   eventName: 'Profile Button',
  //   //   properties: {
  //   //     screen: 'Feed screen',
  //   //   },
  //   // });
  // };
  const navigateToMemeProfile = () => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.FeedScreen,
      eventName: 'My Memes',
    });
    navigation.navigate('UGC', {
      screen: 'MemeProfile',
      params: { canGoBack: true },
    });
  };

  const navigateToMemePreferencesScreen = () => {
    navigation.navigate('Preferences', {
      preference: PreferenceTypes.MEME_PREFERENCE,
    });
  };

  const navigateToAddMemes = (images) => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.UGCPopUp,
      eventName: 'Upload a meme',
    });
    navigation.navigate('UGC', {
      screen: 'MemeTagging',
      params: { images },
    });
  };

  const [hasUnreadNotifications, setHasUnreadNotifications] = useState(false);

  const { data: userId } = useUserDetailsQuery({
    select: (data) => data.userId,
  });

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

  return (
    <View style={styles.header}>
      {/* <HeaderProfileButton onPress={navigateToProfileScreen} /> */}
      <View style={styles.headerText}>
        <MatchWidgetVisibilityDetector>
          <MatchWidget memeSwipeCount={MemeSwipeCountManager.swipeCount} />
        </MatchWidgetVisibilityDetector>
        {/* <OutlinedText shadowVariant="sm" variant="h2-pro">
          SCHMOOZE
        </OutlinedText> */}
      </View>
      <View style={styles.headerButtons}>
        <Show
          when={
            initData?.isNotificationCentreEnabled ? hasNotifications : false
          }
        >
          <TopNavIconButton
            icon={
              <View>
                <BellIcon color={colors.primary.yaleBlue} size={20} />
                <Show when={hasUnreadNotifications}>
                  <View
                    style={{
                      position: 'absolute',
                      backgroundColor: colors.semantics.cinnamonRed,
                      borderColor: colors.background.white,
                      borderWidth: 1.2,
                      height: dimensions[3],
                      width: dimensions[3],
                      borderRadius: borderRadii['full'],
                      top: -3,
                      right: -3,
                    }}
                  />
                </Show>
              </View>
            }
            onPress={navigateToNotificationCenter}
          />
        </Show>

        <TopNavIconButton
          icon={
            <PreferenceIcon
              color={colors.primary.yaleBlue}
              size={dimensions[5]}
            />
          }
          onPress={navigateToMemePreferencesScreen}
        />
      </View>
      <BottomSheet ref={createHandleRef} snapPoints={['100%']}>
        <CreateHandleBottomSheet
          closeBottomSheet={() => createHandleRef.current?.dismiss()}
          onSuccess={() => {
            createHandleRef.current?.dismiss();
            setTimeout(() => {
              navigateToMemeProfile();
            }, 10);
          }}
        />
      </BottomSheet>
      <BottomSheet ref={ugcSheetRef}>
        <View style={{ paddingHorizontal: 20 }}>
          <MemeOfficerCard
            navigateToAddMemes={navigateToAddMemes}
            navigateToCreateHandle={navigateToCreateHandle}
            navigateToMemeProfile={navigateToMemeProfile}
          />
        </View>
      </BottomSheet>
    </View>
  );
};

export default Header;
