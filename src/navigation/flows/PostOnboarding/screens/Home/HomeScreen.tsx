import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { BottomSheetProvider, ScreenFrame } from '@schmoozedating/oasis';

/**
 * TODO: Move the screen components from `screens` directory to `tabs` and rename every
 * screen from XXScreen to XXTabScreen.
 */
import { ChatListScreen, MemeSwipeScreen } from './screens';

import { TabBar, TabBarProps } from './components';

import styles from './styles';

import { HomeScreenTabParamList } from './types';

const HomeScreenTabs = createBottomTabNavigator<HomeScreenTabParamList>();

const tabBarOptions = { headerShown: false };

const HomeScreen = () => {
  return (
    <BottomSheetProvider>
      <ScreenFrame>
        <HomeScreenTabs.Navigator
          initialRouteName="MemeSwipe"
          sceneContainerStyle={styles.wrapper}
          screenOptions={tabBarOptions}
          tabBar={(props) => <TabBar {...(props as unknown as TabBarProps)} />}
        >
          {/* TODO: Add screen for other tabs */}
          <HomeScreenTabs.Screen component={MemeSwipeScreen} name="MemeSwipe" />
          <HomeScreenTabs.Screen component={ChatListScreen} name="ChatList" />
        </HomeScreenTabs.Navigator>
      </ScreenFrame>
    </BottomSheetProvider>
  );
};

export default HomeScreen;
