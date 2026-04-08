import Animated, { useAnimatedStyle } from 'react-native-reanimated';
import { Pressable, View, ViewStyle } from 'react-native';
// import { StorageKeys, primitiveStorage } from '@storage';
import { dimensions } from '@foundation';
import {
  useAIBotFeatureQuery,
  useFetchAvailableItems,
  useFetchInitData,
  useInitDataMutation,
  useProfileBoostQuery,
  // useRevealPendingMatchesPaginated,
  useShortcutCurrentStatus,
  useUserDetailsQuery,
} from '@hooks';
import { FC, useCallback, useMemo, useRef } from 'react';
import { AnalyticsManager, EventEnum } from '@managers';
// import AISearchTooltipModal from '../AISearchTooltipModal';
import ChatIcon from '../ChatIcon';
import FaceIcon from '../FaceIcon';
import HeartIcon from '../HeartIcon';
// import { SearchBottomTab } from '@components/oasis/Icon/Search/SearchIcon';
import ShortcutIcon from '../ShortcutIcon';
import type { HomeScreenRoute } from '../../types';
import type { Props } from './types';
import type { TabBarIconProps } from '../types';
import styles from './styles';
import useGlobalAiSearchEvents from '@hooks/useGlobalAiSearchEvents';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTabBarVisibility } from '../../providers/TabBarVisibilityProvider';
import SelectionIcon from '../SelectionIcon/SelectionIcon';
import SelectionMenu from './SelectionMenu';
import { useSelectionAnimation } from './hooks/useSelectionAnimation';
import BotIcon from '../BotIcon';

const BASE_PATH_ICON_MAP: Record<HomeScreenRoute, FC<TabBarIconProps>> = {
  MemeSwipe: FaceIcon,
  SchmoozedYou: HeartIcon,
  Meet: SelectionIcon,
  AIBot: BotIcon,
  Shortcut: ShortcutIcon,
  ChatList: ChatIcon,
};

// const BUTTON_HEIGHT = dimensions[8];

const TabBar = ({ navigation, state }: Props) => {
  const { translateY } = useTabBarVisibility();
  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: translateY.value }],
  }));

  // const [isSearchIconCopilotVisible, setIsSearchIconCopilotVisible] =
  //   useState(false);

  const {
    isMenuOpen,
    isMenuRendered,
    toggleMenu,
    menuAnimationValue,
    tiltAnimationValue,
    animatedOverlayStyle,
    animatedCardsContainerStyle,
    leftCardAnimatedStyle,
    rightCardAnimatedStyle,
  } = useSelectionAnimation();

  const { data: configData } = useFetchInitData({});

  // const shownSearchIconTooltip =
  //   configData?.userAppConfig?.shownSearchIconTooltip ?? false;
  const { refetch: refetchAvailableItems } = useFetchAvailableItems();
  const { data: userData, isLoading: userDataLoading } = useUserDetailsQuery(
    {}
  );
  // useEffect(() => {
  //   if (
  //     configData &&
  //     !shownSearchIconTooltip &&
  //     userData &&
  //     userData?.gender !== 'Male'
  //   ) {
  //     setIsSearchIconCopilotVisible(true);
  //   }
  // }, [configData, shownSearchIconTooltip, userData]);

  // const { data: revealedHistoryData } = useRevealPendingMatchesPaginated({});
  // const totalPendingReveledHistoryCount =
  //   revealedHistoryData?.pages?.[0]?.pendingMatchesCountTotal || 0;
  const { logEvent, getCommonProperties } = useGlobalAiSearchEvents();
  const aiSearchTabIconAppearedEventSend = useRef(false);
  // const searchTabSparkleColor =
  //   !shownSearchIconTooltip ||
  //   totalPendingReveledHistoryCount !=
  //     (primitiveStorage.getNumber(StorageKeys.LastSeenPendingProfilesCount) ??
  //       0)
  //     ? '#EA3822'
  //     : '#6A8F00';

  const currentPathIconMap = useMemo(() => {
    const map = { ...BASE_PATH_ICON_MAP };
    // if (!userDataLoading && userData?.gender) {
    //   if (userData.gender !== 'Male') {
    //     map['AiSearch'] = () => (
    //       <SearchBottomTab sparkleColor={searchTabSparkleColor} />
    //     );
    //   } else {
    //     map['AIBot'] = () => (
    //       <SearchBottomTab sparkleColor={searchTabSparkleColor} />
    //     );
    //   }
    // }
    return map;
  }, []);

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

  // const onPressAiTip = () => {
  //   setIsSearchIconCopilotVisible(false);
  //   if (configData && !shownSearchIconTooltip) {
  //     initMutate({ shownSearchIconTooltip: true });
  //   }
  // };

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
  const onPressPeopleFinder = useCallback(
    (action: 'search' | 'card') => {
      AnalyticsManager.logEvent({
        eventType: EventEnum.AISearchOptions,
        eventName: action === 'card' ? 'Card Click' : 'CTA Click',
        properties: {
          ...getCommonProperties(),
          card: 'People Finder',
          cta: action,
        },
      });
      toggleMenu();
      navigation.navigate('AiSearch', {
        source: 'GLOBAL',
        sourceForEvent: 'Nav Bar Menu',
      });
    },
    [getCommonProperties, navigation, toggleMenu]
  );

  const onPressMatchMaker = useCallback(
    (
      interview_type: 'about_me' | 'ideal_match',
      action: 'chat' | 'call' | 'profile' | 'card'
    ) => {
      AnalyticsManager.logEvent({
        eventType: EventEnum.AISearchOptions,
        eventName: action === 'card' ? 'Card Click' : 'CTA Click',
        properties: {
          ...getCommonProperties(),
          card: 'Matchmaker',
          cta: action,
          type: interview_type,
        },
      });
      toggleMenu();
      navigation.navigate('Meet', {
        source: 'nav_bar',
      });
      setTimeout(() => {
        if (action === 'call') {
          // @ts-expect-error - ProfileVoiceInput is in parent PostOnboardingFlow navigator
          navigation.navigate('ProfileVoiceInput', {
            type: interview_type,
            source: 'Match Maker',
          });
        } else if (action === 'chat') {
          // @ts-expect-error - MatchMakerProfileChat is in parent PostOnboardingFlow navigator
          navigation.navigate('MatchMakerProfileChat', {
            type: interview_type,
            source: 'Match Maker',
          });
        }
      }, 100);
    },
    [getCommonProperties, navigation, toggleMenu]
  );

  const absoluteStyle: ViewStyle = isMeetScreen
    ? {
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
      }
    : {};

  const renderedTabIcons = state.routes.map((route, index) => {
    const isSelectionRoute = route.name === 'Meet';
    const isAiSearchActive = state.routes[state.index].name === 'AiSearch';
    const isMeetActive = state.routes[state.index].name === 'Meet';
    // Selection tab is always at index 2 visually
    const visualIndex = index;
    // We consider it active if the current tab is Meet OR we are on AiSearch (since AiSearch is merged into this icon)
    const isActive = isSelectionRoute
      ? isMeetActive || isAiSearchActive
      : state.index === state.routes.findIndex((r) => r.key === route.key);
    const isCenter = visualIndex === 2;

    const openTab = () => {
      const event = navigation.emit({
        type: 'tabPress',
        target: route.key,
        canPreventDefault: true,
      });
      // onPressAiTip();
      const isShortcutTab = route.name === 'Shortcut';
      AnalyticsManager.logEvent({
        eventType: EventEnum.TabBar,
        eventName: 'Pressed on tab',
        properties: {
          ...getCommonProperties(),
          tab: route.name === 'Meet' ? 'AI Search Options' : route.name,
          ...(route.name === 'Meet'
            ? { action: isMenuOpen ? 'close' : 'open' }
            : {}),
          ...(isShortcutTab && {
            cta: shortcutCurrentStatus,
            is_boost_active:
              (profileBoostData?.profileBoostEndTs ?? 0) > Date.now(),
          }),
          ...(route.name === 'AIBot' &&
            userData?.gender !== 'Male' && {
              type_of_chat: data?.chatroomDetails.chatroomType ?? '',
            }),
        },
      });
      if (route.name === 'Meet') {
        toggleMenu();
        return;
      }
      if (isMenuOpen) toggleMenu();
      if (isShortcutTab && !hideNewTag) {
        initMutate({ hideShortcutTabNewTag: true });
      }
      if (route.name === 'AIBot' && !hideAIBotNewTag) {
        initMutate({ hideAIBotNewTag: true });
      }
      if (route.name === 'AIBot') {
        // if (userData?.gender === 'Male') {
        //   // @ts-expect-error - AISchmoozedYouSearch is in parent PostOnboardingFlow navigator
        //   navigation.navigate('AISchmoozedYouSearch', {
        //     source: 'GLOBAL',
        //     sourceForEvent: 'Nav Bar',
        //   });
        //   primitiveStorage.set(
        //     StorageKeys.LastSeenPendingProfilesCount,
        //     totalPendingReveledHistoryCount
        //   );
        //   // if (isSearchIconCopilotVisible) {
        //   //   initMutate({ shownSearchIconTooltip: true });
        //   //   setIsSearchIconCopilotVisible(false);
        //   // }
        //   return;
        // }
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
          navigation.navigate('AIBot', {
            screen: 'PersonaSelectionScreen',
            params: {
              isRoot: true,
            },
          });
        } else {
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
        // } else if (route.name === 'AiSearch') {
        //   if (userData?.gender != 'Male') {
        //     // @ts-expect-error - AISchmoozedYouSearch is in parent PostOnboardingFlow navigator
        //     navigation.navigate('AISchmoozedYouSearch', {
        //       source: 'GLOBAL',
        //       sourceForEvent: 'Nav Bar',
        //     });
        //     // if (isSearchIconCopilotVisible) {
        //     //   initMutate({ shownSearchIconTooltip: true });
        //     //   setIsSearchIconCopilotVisible(false);
        //     // }
        //     // Save the current pending count so we know they've seen it
        //     primitiveStorage.set(
        //       StorageKeys.LastSeenPendingProfilesCount,
        //       totalPendingReveledHistoryCount
        //     );
        //     return;
        //   }
        //   // @ts-expect-error - MemePersonalityInsights is in parent PostOnboardingFlow navigator
        //   navigation.navigate('MemePersonalityInsights', {
        //     screen: 'PersonalityInsightsHome',
        //     params: {},
        //   });
        //   return;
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
        style={isCenter ? styles.floatingButton : styles.iconButton}
        onLongPress={isCenter ? undefined : longPressHandler}
        onPress={openTab}
      >
        <IconComponent
          isActive={isActive}
          menuAnimationValue={menuAnimationValue}
          tiltAnimationValue={tiltAnimationValue}
        />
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

  const renderMenuView = (
    <SelectionMenu
      animatedCardsContainerStyle={animatedCardsContainerStyle}
      animatedOverlayStyle={animatedOverlayStyle}
      isMenuOpen={isMenuOpen}
      isMenuRendered={isMenuRendered}
      leftCardAnimatedStyle={leftCardAnimatedStyle}
      rightCardAnimatedStyle={rightCardAnimatedStyle}
      toggleMenu={toggleMenu}
      onPressMatchMaker={onPressMatchMaker}
      onPressPeopleFinder={onPressPeopleFinder}
    />
  );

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
    <>
      {renderMenuView}
      <Animated.View
        style={[styles.wrapper, footerStyle, absoluteStyle, animatedStyle]}
      >
        <View style={styles.iconsWrapper}>{renderedTabIcons}</View>
        {/* {isSearchIconCopilotVisible ? (
          <AISearchTooltipModal
            buttonHeight={BUTTON_HEIGHT}
            footerStyle={footerStyle}
            routesLength={5}
            searchTabIndex={2}
            onPress={onPressAiTip}
          />
        ) : null} */}
      </Animated.View>
    </>
  );
};

export default TabBar;
