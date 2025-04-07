import { AnalyticsManager, EventEnum } from '@managers';
import { FC, useMemo } from 'react';
import { Pressable, View, ViewStyle } from 'react-native';
import BotIcon from '../BotIcon';
import ChatIcon from '../ChatIcon';
import FaceIcon from '../FaceIcon';
import HeartIcon from '../HeartIcon';
import type { HomeScreenRoute } from '../../types';
import type { Props } from './types';
import type { TabBarIconProps } from '../types';
import { dimensions } from '@foundation';
import styles from './styles';
import { useAIBotFeatureQuery } from '@hooks';
import { MetaInfoStorageKeys, primitiveStorage } from '@storage';
import HeaderProfileButton from '../HeaderProfileButton';

const pathIconMap: Record<HomeScreenRoute, FC<TabBarIconProps>> = {
  ChatList: ChatIcon,
  MemeSwipe: FaceIcon,
  SchmoozedYou: HeartIcon,
  AIBot: BotIcon,
  UserProfile: BotIcon,
} as const;

const TabBar = ({ navigation, state }: Props) => {
  const { data } = useAIBotFeatureQuery({});
  const footerStyle: ViewStyle = {
    ...styles.tabBar,
    paddingTop: dimensions[3],
    paddingBottom: Math.max(0, dimensions[7]),
  };

  const navigateToProfileScreen = () => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.MyProfileScreen,
      eventName: 'Opened',
    });
    const openEditProfile = primitiveStorage.getBoolean(
      MetaInfoStorageKeys.OpenEditProfileFirstTime
    );
    if (openEditProfile) {
      primitiveStorage.delete(MetaInfoStorageKeys.OpenEditProfileFirstTime);
      navigation.navigate('UserProfile', {
        screen: 'UserProfileEdit',
        params: { openCompletetionModal: true },
      });
    }
    // } else {
    //   navigation.navigate('UserProfile', {
    //     screen: 'UserProfileOverview',
    //     params: { initialCard: 'SUBSCRIPTION' },
    //   });
    // }
  };

  // const openAIBotScreen = async () => {
  // const type = data?.chatroomDetails?.chatroomType ?? '';
  // let chatroomId = data?.chatroomDetails?.chatroomMeta?.[type]?.chatroomId;
  // AnalyticsManager.logEvent({
  //   eventType: EventEnum.AIChat,
  //   eventName: 'Tab Clicked',
  //   properties: { type_of_chat: type },
  // });
  // console.log(`======> ${type} === ${chatroomId}`);
  // if (!chatroomId) {
  //   await mutateAsync({});
  //   const aiData = client.getQueryData<AIFeatureData>(
  //     QueryKeyGenerator.AIBotData()
  //   );
  //   console.log(`======> ${aiData}`);
  //   chatroomId =
  //     aiData?.chatroomDetails?.chatroomMeta?.[type]?.chatroomId ?? '';
  // }
  // navigation.navigate('AIBot', {
  //   screen: type === 'cupid' ? 'AIChatScreen' : 'PersonaSelectionScreen',
  //   params: { chatroomId },
  // });
  // };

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

        navigation.navigate({
          name: route.name,
          merge: true,
          params: undefined,
        });
        if (route.name === 'UserProfile') {
          navigateToProfileScreen();
        }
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
        {route.name === 'UserProfile' ? (
          <HeaderProfileButton
            isSelected={isActive}
            variant="blue"
            onPress={openTab}
          />
        ) : (
          <IconComponent isActive={isActive} />
        )}
      </Pressable>
    );
  });

  const getCurrentAIBotScreen = (tabIndex: number) => {
    const routes = navigation.getState().routes;
    if (!routes) return false;
    const aibotTab = routes[tabIndex];
    if (!aibotTab || !aibotTab.state) return false;
    const { routes: stackRoutes, index } = aibotTab.state;
    const lastRoute = stackRoutes?.[index ?? 0];
    return lastRoute?.name === 'PersonaSelectionScreen';
  };

  const getCurrentProfileScreen = (tabIndex: number) => {
    const routes = navigation.getState().routes;
    if (!routes) return false;
    const profileTab = routes[tabIndex];
    if (!profileTab || !profileTab.state) return false;
    const { routes: stackRoutes, index } = profileTab.state;
    const lastRoute = stackRoutes?.[index ?? 0];
    return lastRoute?.name === 'UserProfileOverview';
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
    (state.index === state.routeNames.length - 1 &&
      !getCurrentProfileScreen(state.routeNames.length - 1))
  ) {
    return null;
  }
  return (
    <View style={[styles.wrapper, footerStyle]}>
      <View style={styles.iconsWrapper}>{renderedTabIcons}</View>
    </View>
  );
};

export default TabBar;
