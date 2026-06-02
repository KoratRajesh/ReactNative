import { AnalyticsManager, EventEnum } from '@managers';
import {
  // BotIcon,
  // InsightIcon,
  OutlinedText,
  PreferenceIcon,
  // Show,
  // TopNavIconButton,
} from '@components';
import { MetaInfoStorageKeys, primitiveStorage } from '@storage';
// import Animated, {
//   useSharedValue,
//   useAnimatedStyle,
//   withTiming,
// } from 'react-native-reanimated';
import { Pressable, View } from 'react-native';
// import AnimatedLottieView from 'lottie-react-native';
import { colors, dimensions } from '@foundation';
import {
  // useAvailableNotificationCentreTopics,
  // useFetchInitData,
  useNotificationCenterQuery,
  // useShortcutTabVisible,
  // useUserDetailsQuery,
} from '@hooks';
// import { useEffect, useMemo, useRef, useState } from 'react';

// import { DBNotificationItem } from '@types';
import { HeaderProfileButton } from '../../../../components';
import { NavigationProp } from '../../types';
import { PreferenceTypes } from '@navigation/flows/PostOnboarding/screens/Preferences/types';
// import firestore from '@react-native-firebase/firestore';
import styles from './styles';
import { useNavigation } from '@react-navigation/native';
// import { useRealm } from '@realm/react';

const Header = () => {
  // const { data: initData } = useFetchInitData();
  // const shortcutTabVisible = useShortcutTabVisible();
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

  // const navigateToInsightsScreen = () => {
  //   AnalyticsManager.logEvent({
  //     eventType: EventEnum.TopNavBar,
  //     eventName: 'Pressed on tab',
  //     properties: {
  //       screen: 'Meme Screen',
  //       tab: 'Insights',
  //     },
  //   });
  //   navigation.navigate('MemePersonalityInsights', {
  //     screen: 'PersonalityInsightsHome',
  //     params: {
  //       source: 'Top Nav',
  //     },
  //   });
  // };

  // const [hasUnreadNotifications, setHasUnreadNotifications] = useState(false);
  // const travelPassIntroShown =
  //   initData?.userAppConfig?.travelPassIntroCardShown ?? true;

  // const { data: userId } = useUserDetailsQuery({
  //   select: (data) => data.userId,
  // });
  // const { data: userData, isLoading: userDataLoading } = useUserDetailsQuery(
  //   {}
  // );
  // const { refetch: refetchAvailableItems } = useFetchAvailableItems();
  // const { data: aiBotData } = useAIBotFeatureQuery({});
  // const realm = useRealm();

  /*const navigateToAIBot = () => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.TopNavBar,
      eventName: 'Pressed on tab',
      properties: {
        screen: 'Meme Screen',
        tab: 'AIBot',
      },
    });
    navigation.navigate('PersonaSelectionScreen', {
      screen: 'PersonaSelectionScreen',
      params: { isRoot: false },
    });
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
  };*/

  // const [hasNotifications, setHasNotifications] = useState(false);

  // const [latestNotification, setLatestNotification] =
  //   useState<DBNotificationItem | null>(null);
  // const { data: topics } = useAvailableNotificationCentreTopics();
  // const enabledTopics = useMemo(() => {
  //   return Object.entries(topics ?? {})
  //     .filter(([, topic]) => topic.is_enabled)
  //     .map(([topic]) => topic);
  // }, [topics]);
  // useEffect(() => {
  //   const notificationObject = realm.objects('NotificationItem');
  //   const filteredObjects = notificationObject
  //     .filtered(
  //       'isDeleted == false AND (expireAt == -1 OR expireAt > $0)',
  //       Date.now()
  //     )
  //     .sorted('updatedAt', true);

  //   const filteredEnabledTopics = filteredObjects.filter((notification) => {
  //     const parsed = JSON.parse(notification.notification as string) as {
  //       topic: string;
  //     };
  //     return enabledTopics.includes(parsed.topic);
  //   });

  //   setHasNotifications(filteredEnabledTopics.length > 0);
  //   if (filteredEnabledTopics.length > 0) {
  //     setLatestNotification(
  //       filteredEnabledTopics[0] as unknown as DBNotificationItem
  //     );
  //   }
  //   filteredObjects.addListener((collection) => {
  //     const filteredEnabledTopics = collection.filter((notification) => {
  //       const parsed = JSON.parse(notification.notification as string) as {
  //         topic: string;
  //       };
  //       return enabledTopics.includes(parsed.topic);
  //     });
  //     setHasNotifications(filteredEnabledTopics.length > 0);
  //     if (filteredEnabledTopics.length > 0) {
  //       setLatestNotification(
  //         filteredEnabledTopics[0] as unknown as DBNotificationItem
  //       );
  //     }
  //   });
  //   return () => filteredObjects.removeAllListeners();
  // }, [enabledTopics, realm]);
  // useEffect(() => {
  //   const unsubscribe = firestore()
  //     .collection('notification_centre_v2')
  //     .doc(`${userId ?? 0}`)
  //     .onSnapshot((doc) => {
  //       const data = doc.data();

  //       if (!data) return;
  //       if (latestNotification) {
  //         if (latestNotification?.updatedAt > (data.last_read_time ?? 0)) {
  //           setHasUnreadNotifications(true);
  //         } else {
  //           setHasUnreadNotifications(false);
  //         }
  //       }
  //     });
  //   return () => unsubscribe();
  // }, [latestNotification, userId]);

  // const navigateToNotificationCenter = () => {
  //   AnalyticsManager.logEvent({
  //     eventType: EventEnum.FeedScreen,
  //     eventName: 'Notification Center clicked',
  //   });
  //   navigation.navigate('NotificationCenter');
  // };

  // const lottieRef = useRef<AnimatedLottieView>(null);

  // const lottieOpacity = useSharedValue(1);
  // const tabsOpacity = useSharedValue(0);
  // const tabsScale = useSharedValue(0.8);

  // const lottieAnimatedStyle = useAnimatedStyle(() => ({
  //   opacity: lottieOpacity.value,
  // }));

  // const tabsAnimatedStyle = useAnimatedStyle(() => ({
  //   opacity: tabsOpacity.value,
  //   transform: [{ scale: tabsScale.value }],
  // }));

  // const handleLottieFinish = () => {
  //   lottieOpacity.value = 0;
  //   tabsOpacity.value = withTiming(1, { duration: 300 });
  //   tabsScale.value = withTiming(1, { duration: 300 });
  // };

  // const renderMoreTabs = () => {
  //   return (
  //     <Animated.View style={[{ flex: 1 }, tabsAnimatedStyle]}>
  {
    /*<TouchableOpacity
          style={{
            paddingHorizontal: dimensions[1.5],
            paddingVertical: dimensions[1.5],
            backgroundColor: colors.greenShades.gShadesGreen_10,
            borderRadius: borderRadii.sm,
            flexDirection: 'row',
          }}
          onPress={() => {
            navigation.navigate('PersonaSelectionScreen', {
              screen: 'PersonaSelectionScreen',
              params: { isRoot: false },
            });
            AnalyticsManager.logEvent({
              eventType: EventEnum.TopNavBar,
              eventName: 'Pressed on tab',
              properties: {
                screen: 'Meme Screen',
                tab: 'AIBot',
              },
            });
          }}
        >
          <BotIcon color={colors.primary.yaleBlue} size={dimensions[4]} />
          <StyledText
            variant="b2-m"
            style={{
              marginLeft: dimensions[0.5],
              color: colors.primary.yaleBlue,
            }}
          >
            AI Companion
          </StyledText>
        </TouchableOpacity>
        <TouchableOpacity
          style={{
            paddingHorizontal: dimensions[1.5],
            paddingVertical: dimensions[1.5],
            backgroundColor: colors.greenShades.gShadesGreen_10,
            borderRadius: borderRadii.sm,
            flexDirection: 'row',
          }}
          onPress={() => {
            navigation.navigate('AISchmoozedYouSearch', {
              source: 'GLOBAL',
              sourceForEvent: 'Nav Bar',
            });
            AnalyticsManager.logEvent({
              eventType: EventEnum.TopNavBar,
              eventName: 'Pressed on tab',
              properties: {
                screen: 'Meme Screen',
                tab: 'AI Search',
              },
            });
          }}
        >
          <AiSearchIcon size={dimensions[4]} />

          <StyledText
            variant="b2-m"
            style={{
              marginLeft: dimensions[0.5],
              color: colors.primary.yaleBlue,
            }}
          >
            People finder
          </StyledText>
        </TouchableOpacity>*/
  }
  //     </Animated.View>
  //   );
  // };

  return (
    <View style={styles.header}>
      <HeaderProfileButton onPress={navigateToProfileScreen} />
      <View style={styles.headingWrapper}>
        <OutlinedText variant="h2-pro">SCHMOOZE</OutlinedText>
      </View>
      <View style={styles.headerButtons}>
        {/* <Show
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
        > */}
        {/* {userData?.gender === 'Male' && !userDataLoading ? (
            <Pressable
              onPress={() => {
                navigation.navigate('AISchmoozedYouSearch', {
                  source: 'GLOBAL',
                  sourceForEvent: 'Nav Bar',
                });
              }}
            >
              <SearchWithBlueSparkle
                color={colors.primary.yaleBlue}
                size={24}
              />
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
          )} */}
        {/* </Show> */}
        {/* <Show
          when={shortcutTabVisible}
          fallback={
            <Pressable
              style={styles.iconContainer}
              onPress={navigateToInsightsScreen}
            >
              <InsightIcon
                color={colors.primary.yaleBlue}
                size={dimensions[4.5]}
              />
            </Pressable>
          }
        > */}
        {/* <Pressable style={styles.iconContainer} onPress={navigateToAIBot}>
          <BotIcon color={colors.primary.yaleBlue} size={dimensions[4.5]} />
        </Pressable> */}
        {/* </Show> */}
        <Pressable
          style={styles.iconContainer}
          onPress={navigateToMemePreferencesScreen}
        >
          <PreferenceIcon
            color={colors.primary.yaleBlue}
            size={dimensions[4]}
          />
          {/* <Show when={!travelPassIntroShown}>
            <View style={{ position: 'absolute', right: -5, top: 0 }}>
              <RedDot />
            </View>
          </Show> */}
        </Pressable>
        {/* <TopNavIconButton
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
        /> */}
      </View>
    </View>
  );
};

// const RedDot = () => {
//   return (
//     <View style={styles.redDotWrap}>
//       <View style={styles.redDot} />
//     </View>
//   );
// };

export default Header;
