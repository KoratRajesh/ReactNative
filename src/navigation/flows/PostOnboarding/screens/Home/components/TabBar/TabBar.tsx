import { AnalyticsManager, EventEnum } from '@managers';
import { FC, useMemo, useRef } from 'react';
import { Platform, Pressable, View, ViewStyle } from 'react-native';
import { useAIBotFeatureQuery, usePaginatedMemeInsightsQuery } from '@hooks';

import BotIcon from '../BotIcon';
import ChatIcon from '../ChatIcon';
import FaceIcon from '../FaceIcon';
import HeartIcon from '../HeartIcon';
import type { HomeScreenRoute } from '../../types';
import InsightsIcon from '../InsightsIcon';
import type { Props } from './types';
import type { TabBarIconProps } from '../types';
import { BottomSheetRef, WavyTopContainer } from '@components';
import { dimensions } from '@foundation';
import styles from './styles';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { LockedInsightsBottomSheet } from '../../screens/MemeSwipe/components';

const pathIconMap: Record<HomeScreenRoute, FC<TabBarIconProps>> = {
  ChatList: ChatIcon,
  MemeSwipe: FaceIcon,
  SchmoozedYou: HeartIcon,
  AIBot: BotIcon,
  Insights: InsightsIcon,
} as const;

const BUTTON_HEIGHT = dimensions[8];

const TabBar = ({ navigation, state }: Props) => {
  const { data } = useAIBotFeatureQuery({});
  const { bottom } = useSafeAreaInsets();
  const { data: insights } = usePaginatedMemeInsightsQuery({
    insights_type: 'ALL',
    enabled: true,
  });
  const allInsights =
    insights?.pages?.flatMap((page) => page.insights.all) ?? [];
  const lockedInsightsBottomSheetRef = useRef<BottomSheetRef>(null);
  const lastPage = insights?.pages?.length
    ? insights.pages[insights.pages.length - 1]
    : undefined;
  const firstInsightGenerated = lastPage?.firstInsightGenerated;

  const footerStyle: ViewStyle = {
    ...styles.tabBar,
    paddingBottom: Math.max(
      0,
      Math.max(
        bottom,
        Platform.select({
          android: dimensions[6],
          ios: dimensions[8],
          default: dimensions[6],
        })
      ) -
        BUTTON_HEIGHT / 2
    ),
  };

  const renderedTabIcons = state.routes.map((route, index) => {
    const isActive = state.index === index;

    const openTab = () => {
      const event = navigation.emit({
        type: 'tabPress',
        target: route.key,
        canPreventDefault: true,
      });
      AnalyticsManager.logEvent({
        eventType: EventEnum.TabBar,
        eventName: 'Pressed on tab',
        properties: {
          tab: route.name,
        },
      });
      if (route.name === 'AIBot') {
        const type = data?.chatroomDetails.chatroomType ?? '';
        AnalyticsManager.logEvent({
          eventType: EventEnum.AIChat,
          eventName: 'Tab Clicked',
          properties: {
            type_of_chat: type,
          },
        });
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
          });
        } else {
          navigation.navigate('AIBot');
        }
        return;
        // if (data?.chatroomDetails.chatroomType[type].chatroomId) {

        // } else navigation.navigate('AIBot');
      } else if (!isActive && !event.defaultPrevented) {
        /**
         * The `merge: true` option makes sure that the params inside the tab screen are
         * preserved.
         */

        if (
          route.name === 'Insights' &&
          (!insights || !firstInsightGenerated)
        ) {
          lockedInsightsBottomSheetRef.current?.present();
          return;
        }
        navigation.navigate({
          name: route.name,
          merge: true,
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

    const IconComponent = pathIconMap[route.name];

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

  const getCurrentAIBotScreen = (tabIndex: number) => {
    const routes = navigation.getState().routes;
    if (!routes) return false;
    const aibotTab = routes[tabIndex];
    if (!aibotTab) return false;
    if (aibotTab.state) {
      const { routes: stackRoutes, index } = aibotTab.state;
      const lastRoute = stackRoutes?.[index ?? 0];
      return lastRoute?.name === 'PersonaSelectionScreen';
    }
    if (!aibotTab.params) {
      return true;
    }
    return aibotTab.params?.['screen'] === 'PersonaSelectionScreen';
  };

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

  if (
    isOnReactToMatch ||
    (state.index === 2 &&
      data?.isFeatureEnabled &&
      !getCurrentAIBotScreen(2)) ||
    (state.index == 3 && insights && allInsights.length > 0)
  ) {
    return null;
  }
  return (
    <>
      <WavyTopContainer style={footerStyle} variant="experimental">
        <View style={styles.iconsWrapper}>{renderedTabIcons}</View>
      </WavyTopContainer>
      <LockedInsightsBottomSheet ref={lockedInsightsBottomSheetRef} />
    </>
  );
};

export default TabBar;
