import { AnalyticsManager, EventEnum } from '@managers';
import Animated, { useAnimatedStyle } from 'react-native-reanimated';
import { Pressable, View, ViewStyle } from 'react-native';
import { StorageKeys, primitiveStorage } from '@storage';
import { dimensions } from '@foundation';
import {
  useAIBotFeatureQuery,
  useFetchAvailableItems,
  useFetchInitData,
  useInitDataMutation,
  useProfileBoostQuery,
  useRevealPendingMatchesPaginated,
  useShortcutCurrentStatus,
  useUserDetailsQuery,
} from '@hooks';
import { FC, useEffect, useMemo, useRef, useState } from 'react';
import { SearchBottomTab } from '@components/oasis/Icon/Search/SearchIcon';
import useGlobalAiSearchEvents from '@hooks/useGlobalAiSearchEvents';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { HomeScreenRoute } from '../../types';
import BotIcon from '../BotIcon';
import ChatIcon from '../ChatIcon';
import FaceIcon from '../FaceIcon';
import HeartIcon from '../HeartIcon';
import InsightsIcon from '../InsightsIcon';
import MeetIcon from '../MeetIcon';
import type { Props } from './types';
import ShortcutIcon from '../ShortcutIcon';
import type { TabBarIconProps } from '../types';
import styles from './styles';
import { useTabBarVisibility } from '../../providers/TabBarVisibilityProvider';
import AISearchTooltipModal from '../AISearchTooltipModal';

const BASE_PATH_ICON_MAP: Record<HomeScreenRoute, FC<TabBarIconProps>> = {
  ChatList: ChatIcon,
  MemeSwipe: FaceIcon,
  SchmoozedYou: HeartIcon,
  AIBot: BotIcon,
  Insights: InsightsIcon,
  Shortcut: ShortcutIcon,
  Meet: MeetIcon,
};

const BUTTON_HEIGHT = dimensions[8];

const TabBar = ({ navigation, state }: Props) => {
  const { translateY } = useTabBarVisibility();
  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: translateY.value }],
  }));

  const [isSearchIconCopilotVisible, setIsSearchIconCopilotVisible] =
    useState(false);

  const { data: configData } = useFetchInitData({});

  const shownSearchIconTooltip =
    configData?.userAppConfig?.shownSearchIconTooltip ?? false;
  const matchmakerTextVariant = configData?.matchmakerTextVariant ?? 'A';
  const { refetch: refetchAvailableItems } = useFetchAvailableItems();
  const { data: userData, isLoading: userDataLoading } = useUserDetailsQuery(
    {}
  );
  useEffect(() => {
    if (
      configData &&
      !shownSearchIconTooltip &&
      userData &&
      userData?.gender !== 'Male'
    ) {
      setIsSearchIconCopilotVisible(true);
    }
  }, [configData, shownSearchIconTooltip, userData]);

  const { data: revealedHistoryData } = useRevealPendingMatchesPaginated({});
  const totalPendingReveledHistoryCount =
    revealedHistoryData?.pages?.[0]?.pendingMatchesCountTotal || 0;
  const { logEvent, getCommonProperties } = useGlobalAiSearchEvents();
  const aiSearchTabIconAppearedEventSend = useRef(false);
  const searchTabSparkleColor =
    !shownSearchIconTooltip ||
    totalPendingReveledHistoryCount !=
      (primitiveStorage.getNumber(StorageKeys.LastSeenPendingProfilesCount) ??
        0)
      ? '#EA3822'
      : '#6A8F00';

  const searchTabIndex = useMemo(() => {
    return state.routes.findIndex((route) => {
      if (userData?.gender !== 'Male') {
        return route.name === 'Insights';
      }
      return route.name === 'AIBot';
    });
  }, [state.routes, userData?.gender]);

  const currentPathIconMap = useMemo(() => {
    const map = { ...BASE_PATH_ICON_MAP };
    if (!userDataLoading && userData?.gender) {
      if (userData.gender !== 'Male') {
        map['Insights'] = () => (
          <SearchBottomTab sparkleColor={searchTabSparkleColor} />
        );
      } else {
        map['AIBot'] = () => (
          <SearchBottomTab sparkleColor={searchTabSparkleColor} />
        );
      }
    }
    return map;
  }, [userData?.gender, userDataLoading, searchTabSparkleColor]);

  if (!userDataLoading && userData?.gender && userData?.gender != 'Male') {
    if (!aiSearchTabIconAppearedEventSend.current) {
      logEvent(EventEnum.AISearchTab, 'Appeared');
    }
    aiSearchTabIconAppearedEventSend.current = true;
  }
  const { data } = useAIBotFeatureQuery({});
  const shortcutCurrentStatus = useShortcutCurrentStatus();
  const { mutate: initMutate } = useInitDataMutation();
  const { data: profileBoostData } = useProfileBoostQuery({});

  const onPressAiTip = () => {
    setIsSearchIconCopilotVisible(false);
    if (configData && !shownSearchIconTooltip) {
      initMutate({ shownSearchIconTooltip: true });
    }
  };

  const hideNewTag = useMemo(() => {
    return configData?.userAppConfig?.hideShortcutTabNewTag ?? false;
  }, [configData?.userAppConfig?.hideShortcutTabNewTag]);
  const hideAIBotNewTag = useMemo(() => {
    return true;
    return configData?.userAppConfig?.hideAIBotNewTag ?? false;
  }, [configData?.userAppConfig?.hideAIBotNewTag]);
  const { bottom } = useSafeAreaInsets();
  const footerStyle: ViewStyle = {
    ...styles.tabBar,
    paddingBottom: Math.max(bottom, dimensions[6]) - dimensions[8] / 2,
  };

  const isMeetScreen = state.routes[state.index].name === 'Meet';

  const absoluteStyle: ViewStyle = isMeetScreen
    ? {
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
      }
    : {};

  const renderedTabIcons = state.routes.map((route, index) => {
    const isActive = state.index === index;

    const openTab = () => {
      const event = navigation.emit({
        type: 'tabPress',
        target: route.key,
        canPreventDefault: true,
      });
      onPressAiTip();
      const isShortcutTab = route.name === 'Shortcut';
      AnalyticsManager.logEvent({
        eventType: EventEnum.TabBar,
        eventName: 'Pressed on tab',
        properties: {
          ...getCommonProperties(),
          tab:
            route.name === 'Insights' && userData?.gender != 'Male'
              ? 'AI Search'
              : route.name === 'AIBot' && userData?.gender === 'Male'
              ? 'AI Search'
              : route.name,
          ...(isShortcutTab && {
            cta: shortcutCurrentStatus,
            is_boost_active:
              (profileBoostData?.profileBoostEndTs ?? 0) > Date.now(),
          }),
          ...(route.name === 'AIBot' &&
            userData?.gender !== 'Male' && {
              type_of_chat: data?.chatroomDetails.chatroomType ?? '',
            }),
          matchmaker_onboarding_variant:
            matchmakerTextVariant === 'B' ? 'call_and_chat' : 'only_call',
        },
      });
      if (isShortcutTab && !hideNewTag) {
        initMutate({ hideShortcutTabNewTag: true });
      }
      if (route.name === 'AIBot' && !hideAIBotNewTag) {
        initMutate({ hideAIBotNewTag: true });
      }
      if (route.name === 'AIBot') {
        if (userData?.gender === 'Male') {
          // @ts-expect-error - AISchmoozedYouSearch is in parent PostOnboardingFlow navigator
          navigation.navigate('AISchmoozedYouSearch', {
            source: 'GLOBAL',
            sourceForEvent: 'Nav Bar',
          });
          primitiveStorage.set(
            StorageKeys.LastSeenPendingProfilesCount,
            totalPendingReveledHistoryCount
          );
          if (isSearchIconCopilotVisible) {
            initMutate({ shownSearchIconTooltip: true });
            setIsSearchIconCopilotVisible(false);
          }
          return;
        }
        refetchAvailableItems();
        const type = data?.chatroomDetails.chatroomType ?? '';
        if (type === 'cupid') {
          if (data?.chatroomDetails.chatroomMeta['cupid']?.chatroomId) {
            navigation.navigate('AIBot', {
              screen: 'AIChatScreen',
              params: {
                chatroomId: data?.chatroomDetails.chatroomMeta[type].chatroomId,
              },
            });
          } else {
            navigation.navigate('AIBot');
          }
        } else if (
          data?.chatroomDetails.chatroomMeta['sexualWellness']?.chatroomId
        ) {
          // @ts-expect-error - AISchmoozedYouSearch is in parent PostOnboardingFlow navigator
          navigation.navigate('AIBot', {
            screen: 'PersonaSelectionScreen',
            params: {
              isRoot: true,
            },
          });
        } else {
          // @ts-expect-error - AISchmoozedYouSearch is in parent PostOnboardingFlow navigator
          navigation.navigate('AIBot', {
            screen: 'PersonaSelectionScreen',
            params: {
              isRoot: true,
            },
          });
        }
        return;
        // if (data?.chatroomDetails.chatroomType[type].chatroomId) {

        // } else navigation.navigate('AIBot');
      } else if (route.name === 'Insights') {
        if (userData?.gender != 'Male') {
          // @ts-expect-error - AISchmoozedYouSearch is in parent PostOnboardingFlow navigator
          navigation.navigate('AISchmoozedYouSearch', {
            source: 'GLOBAL',
            sourceForEvent: 'Nav Bar',
          });
          if (isSearchIconCopilotVisible) {
            initMutate({ shownSearchIconTooltip: true });
            setIsSearchIconCopilotVisible(false);
          }
          // Save the current pending count so we know they've seen it
          primitiveStorage.set(
            StorageKeys.LastSeenPendingProfilesCount,
            totalPendingReveledHistoryCount
          );
          return;
        }
        // @ts-expect-error - MemePersonalityInsights is in parent PostOnboardingFlow navigator
        navigation.navigate('MemePersonalityInsights', {
          screen: 'PersonalityInsightsHome',
          params: {},
        });
        return;
      } else if (!isActive && !event.defaultPrevented) {
        /**
         * The `merge: true` option makes sure that the params inside the tab screen are
         * preserved.
         */
        // @ts-expect-error - Options object format not fully compatible with NavigationHelpers type
        navigation.navigate({
          name: route.name,
          merge: isShortcutTab ? false : true,
          params: undefined,
        });
      }
    };

    const longPressHandler = () => {
      navigation.emit({
        type: 'tabLongPress',
        target: route.key,
      });
    };

    const IconComponent = currentPathIconMap[route.name];

    return (
      <Pressable
        key={route.name}
        style={styles.iconButton}
        onLongPress={longPressHandler}
        onPress={openTab}
      >
        <IconComponent isActive={isActive} />
      </Pressable>
    );
  });
  // const getCurrentAIBotScreen = (tabIndex: number) => {
  //   const routes = navigation.getState().routes;
  //   if (!routes) return false;
  //   const aibotTab = routes[tabIndex];
  //   if (!aibotTab) return false;
  //   if (aibotTab.state) {
  //     const { routes: stackRoutes, index } = aibotTab.state;
  //     const lastRoute = stackRoutes?.[index ?? 0];
  //     return lastRoute?.name === 'PersonaSelectionScreen';
  //   }
  //   if (!aibotTab.params) {
  //     return true;
  //   }
  //   return aibotTab.params?.['screen'] === 'PersonaSelectionScreen';
  // };
  // const shortcutTabVisible = useShortcutTabVisible();

  const isOnReactToMatch = useMemo(() => {
    const stateFromNavigation = navigation.getState();
    if (stateFromNavigation.index !== 1) return false;
    const syRoute = stateFromNavigation.routes.find(
      (item) => item.name === 'SchmoozedYou'
    );
    if (!syRoute || !syRoute.state) return false;
    const lastRouteName =
      syRoute.state.routes[syRoute.state.routes.length - 1].name;
    return lastRouteName === 'ReactToMatch';
  }, [navigation]);
  // const currentIndex = state.index;
  // const isOnAIBot = (index: number) =>
  //   currentIndex === index && !getCurrentAIBotScreen(index);

  if (isOnReactToMatch) return null;
  // if (shortcutTabVisible) {
  //   // Tabs: MemeSwipe, Shortcut, SchmoozedYou, AIBot, ChatList (AIBot is at index 3)
  //   if (isOnAIBot(3)) return null;
  // } else if (userData?.gender != 'Male') {
  //   // Non-male users: MemeSwipe, SchmoozedYou, Insights (Search), AIBot, ChatList
  //   // AIBot is at index 3, Insights (Search) is at index 2
  //   if (isOnAIBot(3) || currentIndex === 2) return null;
  // } else {
  //   // Male users: MemeSwipe, SchmoozedYou, AIBot, Insights, ChatList
  //   // AIBot is at index 2, Insights is at index 3
  //   if (isOnAIBot(2) || currentIndex === 3) return null;
  // }
  return (
    <Animated.View
      style={[styles.wrapper, footerStyle, absoluteStyle, animatedStyle]}
    >
      <View style={styles.iconsWrapper}>{renderedTabIcons}</View>
      {isSearchIconCopilotVisible ? (
        <AISearchTooltipModal
          buttonHeight={BUTTON_HEIGHT}
          footerStyle={footerStyle}
          routesLength={state.routes.length}
          searchTabIndex={searchTabIndex}
          onPress={onPressAiTip}
        />
      ) : null}
    </Animated.View>
  );
};

export default TabBar;
