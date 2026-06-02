import { LinearGradient } from 'expo-linear-gradient';
import { AnalyticsManager, EventEnum } from '@managers';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';
import { FC, useEffect, useMemo, useRef, memo, useCallback } from 'react';
import { Pressable, View, ViewStyle, Dimensions } from 'react-native';
import {
  // useAIBotFeatureQuery,
  useFetchInitData,
  useInitDataMutation,
  useProfileBoostQuery,
  useShortcutCurrentStatus,
  useUserDetailsQuery,
} from '@hooks';

import ChatIcon from '../ChatIcon';
import FaceIcon from '../FaceIcon';
import HeartIcon from '../HeartIcon';
import type { HomeScreenRoute } from '../../types';
import type { Props } from './types';
// import SelectionIcon from '../SelectionIcon/SelectionIcon';
// import SelectionMenu from './SelectionMenu';
import ShortcutIcon from '../ShortcutIcon';
import type { TabBarIconProps } from '../types';
import { colors, dimensions } from '@foundation';
import styles, { getDynamicIconWidth } from './styles';
import useGlobalAiSearchEvents from '@hooks/useGlobalAiSearchEvents';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
// import { useSelectionAnimation } from './hooks/useSelectionAnimation';
import { useTabBarVisibility } from '../../providers/TabBarVisibilityProvider';
import MeetIcon from '../MeetIcon';
import AiSearchIcon from '../AiSearchIcon';
import { convertBase100ToHex } from '@utils';

const BG_COLOR_DARK = '#071825';
const DarkGradient = [
  BG_COLOR_DARK + convertBase100ToHex(0),
  BG_COLOR_DARK + convertBase100ToHex(30),
  BG_COLOR_DARK + convertBase100ToHex(90),
  BG_COLOR_DARK,
] as const;
const BaseGradient = [
  colors.background.arcticBlue + convertBase100ToHex(0),
  colors.background.arcticBlue + convertBase100ToHex(30),
  colors.background.arcticBlue + convertBase100ToHex(90),
  colors.background.arcticBlue,
] as const;

const BASE_PATH_ICON_MAP: Record<HomeScreenRoute, FC<TabBarIconProps>> = {
  MemeSwipe: FaceIcon,
  Meet: MeetIcon,
  AiSearch: AiSearchIcon,
  Shortcut: ShortcutIcon,
  SchmoozedYou: HeartIcon,
  ChatList: ChatIcon,
};

interface TabBarItemProps {
  route: Props['state']['routes'][number];
  isActive: boolean;
  isMeetScreen: boolean;
  dynamicWidth: number;
  onPress: (route: Props['state']['routes'][number], isActive: boolean) => void;
  onLongPress: (route: Props['state']['routes'][number]) => void;
  IconComponent: FC<TabBarIconProps>;
}

const TabBarItem = memo(
  ({
    route,
    isActive,
    isMeetScreen,
    dynamicWidth,
    onPress,
    onLongPress,
    IconComponent,
  }: TabBarItemProps) => {
    const handlePress = useCallback(() => {
      onPress(route, isActive);
    }, [onPress, route, isActive]);

    const handleLongPress = useCallback(() => {
      onLongPress(route);
    }, [onLongPress, route]);

    return (
      <Pressable
        style={[
          styles.iconButton,
          {
            backgroundColor: colors.common.transparent,
            width: dynamicWidth,
          },
        ]}
        onLongPress={handleLongPress}
        onPress={handlePress}
      >
        <IconComponent
          isActive={isActive}
          theme={isMeetScreen ? 'dark' : 'light'}
        />
      </Pressable>
    );
  }
);

const TabBar = ({ navigation, state }: Props) => {
  const { translateY } = useTabBarVisibility();
  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: translateY.value }],
  }));

  const { group1Names, group2Names } = useMemo(() => {
    const routeNames = state.routeNames || state.routes.map((r) => r.name);
    const initialGroup1Names = ['MemeSwipe', 'Shortcut'].filter((name) =>
      routeNames.includes(name)
    );
    const initialGroup2Names = ['SchmoozedYou', 'ChatList'].filter((name) =>
      routeNames.includes(name)
    );

    if (initialGroup1Names.length === 1) {
      return {
        group1Names: [...initialGroup1Names, ...initialGroup2Names],
        group2Names: [],
      };
    }
    return {
      group1Names: initialGroup1Names,
      group2Names: initialGroup2Names,
    };
  }, [state.routeNames, state.routes]);

  const group1Routes = useMemo(
    () =>
      state.routes
        .filter((route) => group1Names.includes(route.name))
        .sort(
          (a, b) => group1Names.indexOf(a.name) - group1Names.indexOf(b.name)
        ),
    [group1Names, state.routes]
  );

  const group2Routes = useMemo(
    () =>
      state.routes
        .filter((route) => group2Names.includes(route.name))
        .sort(
          (a, b) => group2Names.indexOf(a.name) - group2Names.indexOf(b.name)
        ),
    [group2Names, state.routes]
  );

  const totalRenderedTabs = group1Routes.length + group2Routes.length;
  const dynamicWidth = useMemo(() => {
    if (group2Names.length === 0 && totalRenderedTabs > 0) {
      const capsuleMargin = 32; // 16px on each side
      const capsulePadding = 12; // 6px on each side inside the capsule
      return (
        (Dimensions.get('window').width - capsuleMargin - capsulePadding) /
        totalRenderedTabs
      );
    }
    return getDynamicIconWidth(totalRenderedTabs);
  }, [totalRenderedTabs, group2Names.length]);

  const activeIndex = useSharedValue(-1);
  const ghostIndex = useSharedValue(-1);
  const prevIndexRef = useRef(-1);

  const currentRouteName = state.routes[state.index].name;

  useEffect(() => {
    const activeRouteName = currentRouteName;

    const g1Index = group1Routes.findIndex(
      (route) => route.name === activeRouteName
    );
    const g2Index = group2Routes.findIndex(
      (route) => route.name === activeRouteName
    );

    const nextIndex =
      g1Index !== -1
        ? g1Index
        : g2Index !== -1
        ? group1Routes.length + g2Index
        : -1;
    const prevIndex = prevIndexRef.current;
    prevIndexRef.current = nextIndex;

    if (nextIndex === -1) {
      activeIndex.value = withSpring(-1);
      ghostIndex.value = withSpring(-1);
      return;
    }

    const totalTabs = group1Routes.length + group2Routes.length;

    // Detect wrap around (only Forward: Last -> First)
    const isWrapForward = prevIndex === totalTabs - 1 && nextIndex === 0;

    if (isWrapForward) {
      // Slide out to the right
      activeIndex.value = withSpring(
        totalTabs,
        { damping: 20, stiffness: 200 },
        () => {
          activeIndex.value = 0;
        }
      );
      // Slide in from the left
      ghostIndex.value = -1;
      ghostIndex.value = withSpring(0, { damping: 20, stiffness: 200 }, () => {
        ghostIndex.value = -1;
      });
    } else {
      activeIndex.value = withSpring(nextIndex, {
        damping: 20,
        stiffness: 200,
      });
      ghostIndex.value = withSpring(-1);
    }
  }, [activeIndex, ghostIndex, currentRouteName, group1Routes, group2Routes]);

  const group1AnimatedStyle = useAnimatedStyle(() => {
    const isMainVisible =
      activeIndex.value >= 0 && activeIndex.value < group1Routes.length;
    const isGhostVisible =
      ghostIndex.value >= 0 && ghostIndex.value < group1Routes.length;

    const translateX = isGhostVisible
      ? ghostIndex.value * dynamicWidth
      : activeIndex.value * dynamicWidth;
    const isVisible = isMainVisible || isGhostVisible;

    return {
      transform: [{ translateX }],
      opacity: withSpring(isVisible ? 1 : 0),
      width: dynamicWidth,
    };
  });

  const group2AnimatedStyle = useAnimatedStyle(() => {
    const isMainVisible =
      activeIndex.value >= group1Routes.length &&
      activeIndex.value < group1Routes.length + group2Routes.length;
    const isGhostVisible =
      ghostIndex.value >= group1Routes.length &&
      ghostIndex.value < group1Routes.length + group2Routes.length;

    const capsule1Width = group1Routes.length * dynamicWidth;
    const gapOffset = 20;

    const idx = isGhostVisible ? ghostIndex.value : activeIndex.value;
    const translateX =
      idx * dynamicWidth +
      (idx >= group1Routes.length ? gapOffset : 0) -
      (capsule1Width + gapOffset);
    const isVisible = isMainVisible || isGhostVisible;

    return {
      transform: [{ translateX }],
      opacity: withSpring(isVisible ? 1 : 0),
      width: dynamicWidth,
    };
  });

  // const {
  //   isMenuOpen,
  //   isMenuRendered,
  //   toggleMenu,
  //   menuAnimationValue,
  //   tiltAnimationValue,
  //   animatedOverlayStyle,
  //   animatedCardsContainerStyle,
  //   leftCardAnimatedStyle,
  //   rightCardAnimatedStyle,
  // } = useSelectionAnimation();

  const { data: configData } = useFetchInitData({});
  const { data: userData, isLoading: userDataLoading } = useUserDetailsQuery(
    {}
  );

  const { logEvent, getCommonProperties } = useGlobalAiSearchEvents();
  const aiSearchTabIconAppearedEventSend = useRef(false);
  // const matchmakerTextVariant = configData?.matchmakerTextVariant ?? 'A';

  const currentPathIconMap = useMemo(() => {
    const map = { ...BASE_PATH_ICON_MAP };
    return map;
  }, []);

  useEffect(() => {
    if (!userDataLoading && userData?.gender && userData?.gender !== 'Male') {
      if (!aiSearchTabIconAppearedEventSend.current) {
        logEvent(EventEnum.AISearchTab, 'Appeared');
        aiSearchTabIconAppearedEventSend.current = true;
      }
    }
  }, [userDataLoading, userData?.gender, logEvent]);

  // const { data } = useAIBotFeatureQuery({});
  const shortcutCurrentStatus = useShortcutCurrentStatus();
  const { mutate: initMutate } = useInitDataMutation();
  const { data: profileBoostData } = useProfileBoostQuery({});

  // Refs for stable callbacks
  const configDataRef = useRef(configData);
  const profileBoostDataRef = useRef(profileBoostData);
  const shortcutCurrentStatusRef = useRef(shortcutCurrentStatus);

  useEffect(() => {
    configDataRef.current = configData;
    profileBoostDataRef.current = profileBoostData;
    shortcutCurrentStatusRef.current = shortcutCurrentStatus;
  }, [configData, profileBoostData, shortcutCurrentStatus]);

  // const hideNewTag = useMemo(() => {
  //   return configData?.userAppConfig?.hideShortcutTabNewTag ?? false;
  // }, [configData?.userAppConfig?.hideShortcutTabNewTag]);

  // const hideAIBotNewTag = useMemo(() => {
  //   return true;
  //   return configData?.userAppConfig?.hideAIBotNewTag ?? false;
  // }, [configData?.userAppConfig?.hideAIBotNewTag]);
  const { bottom } = useSafeAreaInsets();
  const footerStyle: ViewStyle = {
    ...styles.tabBar,
    paddingBottom: Math.round(
      Math.max(bottom, dimensions[6]) - dimensions[8] / 2
    ),
  };

  const tabName = state.routes[state.index].name;
  const isMeetScreen = tabName === 'Meet';
  // const isAiSearchScreen = tabName === 'AiSearch';
  // const isShortcutScreen = tabName === 'Shortcut';
  // const isSchmoozedYouScreen = tabName === 'SchmoozedYou';
  // const isChatScreen = tabName === 'ChatList';
  // const isMemeScreen = tabName === 'MemeSwipe';
  /*const onPressPeopleFinder = useCallback(
    (action: 'search' | 'card') => {
      AnalyticsManager.logEvent({
        eventType: EventEnum.AISearchOptions,
        eventName: action === 'card' ? 'Card Click' : 'CTA Click',
        properties: {
          ...getCommonProperties(),
          matchmaker_onboarding_variant:
            matchmakerTextVariant === 'B' ? 'call_and_chat' : 'only_call',
          cta_variant: matchmakerTextVariant,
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
    [matchmakerTextVariant, getCommonProperties, navigation, toggleMenu]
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
            matchMakerSource: 'nav_bar',
          });
        } else if (action === 'chat') {
          // @ts-expect-error - MatchMakerProfileChat is in parent PostOnboardingFlow navigator
          navigation.navigate('MatchMakerProfileChat', {
            type: interview_type,
            source: 'Match Maker',
            matchMakerSource: 'nav_bar',
          });
        }
      }, 100);
    },
    [getCommonProperties, navigation, toggleMenu]
  );*/

  // const isAbsolute =
  //   isMeetScreen ||
  //   isAiSearchScreen ||
  //   isChatScreen ||
  //   isSchmoozedYouScreen ||
  //   isShortcutScreen;
  const absoluteStyle: ViewStyle = {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
  };

  // const renderedTabIcons = state.routes
  //   .filter((route) => route.name !== 'AiSearch')
  //   .map((route, index) => {
  //     const isSelectionRoute = route.name === 'Meet';
  //     const isAiSearchActive = state.routes[state.index].name === 'AiSearch';
  //     const isMeetActive = state.routes[state.index].name === 'Meet';
  //     // selection tab is always at index 2 visually
  //     const visualIndex = index;
  //     // We consider it active if the current tab is Meet OR we are on AiSearch (since AiSearch is merged into this icon)
  //     const isActive = isSelectionRoute
  //       ? isMeetActive || isAiSearchActive
  //       : state.index === state.routes.findIndex((r) => r.key === route.key);
  //     const isCenter = visualIndex === 2;

  //     const openTab = () => {
  //       const event = navigation.emit({
  //         type: 'tabPress',
  //         target: route.key,
  //         canPreventDefault: true,
  //       });
  //       // onPressAiTip();
  //       const isShortcutTab = route.name === 'Shortcut';

  //       if (!['Chatlist', 'MemeSwipe', 'SchmoozedYou'].includes(route.name)) {
  //         AnalyticsManager.logEvent({
  //           eventType: EventEnum.TabBar,
  //           eventName: 'Pressed on tab',
  //           properties: {
  //             ...getCommonProperties(),
  //             tab: route.name === 'Meet' ? 'AI Search Options' : route.name,
  //             // ...(route.name === 'Meet'
  //             //   ? { action: isMenuOpen ? 'close' : 'open' }
  //             //   : {}),
  //             ...(isShortcutTab && {
  //               cta: shortcutCurrentStatus,
  //               is_boost_active:
  //                 (profileBoostData?.profileBoostEndTs ?? 0) > Date.now(),
  //             }),
  //             ...(route.name === 'AIBot' &&
  //               userData?.gender !== 'Male' && {
  //                 type_of_chat: data?.chatroomDetails.chatroomType ?? '',
  //               }),
  //           },
  //         });
  //       }
  //       // if (route.name === 'Meet') {
  //       //   toggleMenu();
  //       //   return;
  //       // }
  //       // if (isMenuOpen) toggleMenu();
  //       if (isShortcutTab && !hideNewTag) {
  //         initMutate({ hideShortcutTabNewTag: true });
  //       }
  //       if (route.name === 'AIBot' && !hideAIBotNewTag) {
  //         initMutate({ hideAIBotNewTag: true });
  //       }
  //       if (route.name === 'AIBot') {
  //         const type = data?.chatroomDetails.chatroomType ?? '';
  //         if (type === 'cupid') {
  //           if (data?.chatroomDetails.chatroomMeta['cupid']?.chatroomId) {
  //             navigation.navigate('AIBot', {
  //               screen: 'AIChatScreen',
  //               params: {
  //                 chatroomId:
  //                   data?.chatroomDetails.chatroomMeta[type].chatroomId,
  //               },
  //             });
  //           } else {
  //             navigation.navigate('AIBot');
  //           }
  //         } else if (
  //           data?.chatroomDetails.chatroomMeta['sexualWellness']?.chatroomId
  //         ) {
  //           navigation.navigate('AIBot', {
  //             screen: 'PersonaSelectionScreen',
  //             params: {
  //               isRoot: true,
  //             },
  //           });
  //         } else {
  //           navigation.navigate('AIBot', {
  //             screen: 'PersonaSelectionScreen',
  //             params: {
  //               isRoot: true,
  //             },
  //           });
  //         }
  //         return;
  //       } else if (!isActive && !event.defaultPrevented) {
  //         /**
  //          * The `merge: true` option makes sure that the params inside the tab screen are
  //          * preserved.
  //          */
  //         // @ts-expect-error - Options object format not fully compatible with NavigationHelpers type
  //         navigation.navigate({
  //           name: route.name,
  //           merge: isShortcutTab ? false : true,
  //           params: undefined,
  //         });
  //       }
  //     };

  //     const longPressHandler = () => {
  //       navigation.emit({
  //         type: 'tabLongPress',
  //         target: route.key,
  //       });
  //     };

  //     const IconComponent = currentPathIconMap[route.name];
  //     return (
  //       <Pressable
  //         key={route.name}
  //         style={isCenter ? styles.floatingButton : styles.iconButton}
  //         onLongPress={isCenter ? undefined : longPressHandler}
  //         onPress={openTab}
  //       >
  //         <IconComponent
  //           isActive={isActive}
  //           theme="dark"
  //           // menuAnimationValue={menuAnimationValue}
  //           // tiltAnimationValue={tiltAnimationValue}
  //         />
  //       </Pressable>
  //     );
  //   });

  // const renderMenuView = (
  //   <SelectionMenu
  //     animatedCardsContainerStyle={animatedCardsContainerStyle}
  //     animatedOverlayStyle={animatedOverlayStyle}
  //     isMenuOpen={isMenuOpen}
  //     isMenuRendered={isMenuRendered}
  //     leftCardAnimatedStyle={leftCardAnimatedStyle}
  //     rightCardAnimatedStyle={rightCardAnimatedStyle}
  //     toggleMenu={toggleMenu}
  //     onPressMatchMaker={onPressMatchMaker}
  //     onPressPeopleFinder={onPressPeopleFinder}
  //   />
  // );

  const handleTabPress = useCallback(
    (route: Props['state']['routes'][number], isActive: boolean) => {
      const event = navigation.emit({
        type: 'tabPress',
        target: route.key,
        canPreventDefault: true,
      });

      const isShortcutTab = route.name === 'Shortcut';
      const isMeetTab = route.name === 'Meet';
      const isAiSearchTab = route.name === 'AiSearch';
      const today = new Date().toISOString().split('T')[0];

      if (!['ChatList', 'MemeSwipe', 'SchmoozedYou'].includes(route.name)) {
        AnalyticsManager.logEvent({
          eventType: EventEnum.TabBar,
          eventName: 'Pressed on tab',
          properties: {
            ...getCommonProperties(),
            tab: route.name === 'Meet' ? 'AI Search Options' : route.name,
            ...(isShortcutTab && {
              cta: shortcutCurrentStatusRef.current,
              is_boost_active:
                (profileBoostDataRef.current?.profileBoostEndTs ?? 0) >
                Date.now(),
            }),
          },
        });
      }
      if (
        isShortcutTab &&
        configDataRef.current?.userAppConfig?.shortcutTabClickedDate !== today
      ) {
        initMutate({ shortcutTabClickedDate: today });
      }
      if (
        isMeetTab &&
        configDataRef.current?.userAppConfig?.meetTabClickedDate !== today
      ) {
        initMutate({ meetTabClickedDate: today });
      }
      if (
        isAiSearchTab &&
        !configDataRef.current?.userAppConfig?.hideAiSearchStar
      ) {
        initMutate({ hideAiSearchStar: true });
      }

      if (!isActive && !event.defaultPrevented) {
        navigation.navigate({
          name: route.name,
          merge: !isShortcutTab,
          params: undefined,
        });
      }
    },
    [navigation, getCommonProperties, initMutate]
  );

  const handleTabLongPress = useCallback(
    (route: Props['state']['routes'][number]) => {
      navigation.emit({
        type: 'tabLongPress',
        target: route.key,
      });
    },
    [navigation]
  );

  const getRenderedIcon = useCallback(
    (route: Props['state']['routes'][number], index: number) => {
      const isActive = state.index === index;
      const IconComponent = currentPathIconMap[route.name as HomeScreenRoute];

      return (
        <TabBarItem
          key={route.key}
          IconComponent={IconComponent}
          dynamicWidth={dynamicWidth}
          isActive={isActive}
          isMeetScreen={isMeetScreen}
          route={route}
          onLongPress={handleTabLongPress}
          onPress={handleTabPress}
        />
      );
    },
    [
      state.index,
      currentPathIconMap,
      isMeetScreen,
      dynamicWidth,
      handleTabPress,
      handleTabLongPress,
    ]
  );

  const group1 = group1Routes.map((route) => {
    const originalIndex = state.routes.findIndex((r) => r.key === route.key);
    return getRenderedIcon(route, originalIndex);
  });

  const group2 = group2Routes.map((route) => {
    const originalIndex = state.routes.findIndex((r) => r.key === route.key);
    return getRenderedIcon(route, originalIndex);
  });

  const isOnReactToMatch = useMemo(() => {
    if (!state.routes) return false;
    const syRoute = state.routes.find(
      (item: Props['state']['routes'][number]) => item.name === 'SchmoozedYou'
    );
    if (!syRoute || !syRoute.state || !syRoute.state.routes) return false;
    const lastRouteName =
      syRoute.state.routes[syRoute.state.routes.length - 1].name;
    return lastRouteName === 'ReactToMatch';
  }, [state]);
  if (isOnReactToMatch) return null;
  return (
    <>
      {/* {renderMenuView} */}
      <Animated.View
        style={[styles.wrapper, footerStyle, absoluteStyle, animatedStyle]}
      >
        {/* <View style={styles.iconsWrapper}>{renderedTabIcons}</View> */}
        <LinearGradient
          colors={isMeetScreen ? DarkGradient : BaseGradient}
          locations={[0, 0.15, 0.4, 1]}
          style={styles.bgOverlay}
        />
        <View style={styles.iconsWrapper}>
          <View
            style={[
              styles.capsuleContainer,
              isMeetScreen ? styles.capsuleDark : styles.capsuleLight,
            ]}
          >
            <View style={styles.flexRow}>
              <Animated.View
                style={[
                  styles.selectionBackground,
                  isMeetScreen ? styles.bgSelected : styles.bgNormal,
                  group1AnimatedStyle,
                ]}
              />
              {group1}
            </View>
          </View>
          {group2Names.length > 0 && (
            <View
              style={[
                styles.capsuleContainer,
                isMeetScreen ? styles.capsuleDark : styles.capsuleLight,
              ]}
            >
              <View style={styles.flexRow}>
                <Animated.View
                  style={[
                    styles.selectionBackground,
                    isMeetScreen ? styles.bgSelected : styles.bgNormal,
                    group2AnimatedStyle,
                  ]}
                />
                {group2}
              </View>
            </View>
          )}
        </View>
      </Animated.View>
    </>
  );
};

export default TabBar;
