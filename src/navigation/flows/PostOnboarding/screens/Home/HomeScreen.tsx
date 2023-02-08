import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';

import { MemeSwipeScreen } from './screens';

import { TabBar, TabBarProps } from './components';
import { BottomSheetProvider, ScreenFrame } from '@components';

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
        </HomeScreenTabs.Navigator>
      </ScreenFrame>
    </BottomSheetProvider>
  );
};

export default HomeScreen;
