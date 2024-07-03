import { FC } from 'react';
import { Platform, Pressable, View, ViewStyle } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { WavyTopContainer } from '@components';
import ChatIcon from '../ChatIcon';
import FaceIcon from '../FaceIcon';
import HeartIcon from '../HeartIcon';
import BotIcon from '../BotIcon';

import styles from './styles';
import { dimensions } from '@foundation';

import type { Props } from './types';
import type { TabBarIconProps } from '../types';
import type { HomeScreenRoute } from '../../types';

const pathIconMap: Record<HomeScreenRoute, FC<TabBarIconProps>> = {
  ChatList: ChatIcon,
  MemeSwipe: FaceIcon,
  SchmoozedYouMatches: HeartIcon,
  AIBot: BotIcon,
} as const;

const BUTTON_HEIGHT = dimensions[8];

const TabBar = ({ navigation, state }: Props) => {
  const { bottom } = useSafeAreaInsets();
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
      if (route.name === 'AIBot') {
        navigation.navigate('AIBot');
      }
      if (!isActive && !event.defaultPrevented) {
        /**
         * The `merge: true` option makes sure that the params inside the tab screen are
         * preserved.
         */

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
  if (state.index === 2) {
    return null;
  }
  return (
    <WavyTopContainer style={footerStyle} variant="experimental">
      <View style={styles.iconsWrapper}>{renderedTabIcons}</View>
    </WavyTopContainer>
  );
};

export default TabBar;
