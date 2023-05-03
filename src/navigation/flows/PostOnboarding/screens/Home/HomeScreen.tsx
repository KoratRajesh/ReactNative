import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';

/**
 * TODO: Move the screen components from `screens` directory to `tabs` and rename every
 * screen from XXScreen to XXTabScreen.
 */
import {
  ChatListScreen,
  MatchSuggestionsScreen,
  MemeSwipeScreen,
} from './screens';

import { TabBar, TabBarProps } from './components';
import { BottomSheetProvider, ScreenFrame, Toast } from '@components';

import { ToastProvider } from '@providers';

import styles from './styles';

import type { HomeScreenTabParamList } from './types';
import { MemeSheetProvider } from '../MemeShare/providers/ShareProvider';

const HomeScreenTabs = createBottomTabNavigator<HomeScreenTabParamList>();

const tabBarOptions = { headerShown: false };

const HomeScreen = () => {
  return (
    <ToastProvider toastComponent={Toast}>
      <MemeSheetProvider>
        <BottomSheetProvider>
          <ScreenFrame>
            <HomeScreenTabs.Navigator
              initialRouteName="MemeSwipe"
              sceneContainerStyle={styles.wrapper}
              screenOptions={tabBarOptions}
              tabBar={(props) => (
                <TabBar {...(props as unknown as TabBarProps)} />
              )}
            >
              {/* TODO: Add screen for other tabs */}
              <HomeScreenTabs.Screen
                component={MemeSwipeScreen}
                name="MemeSwipe"
              />
              <HomeScreenTabs.Screen
                component={MatchSuggestionsScreen}
                name="MatchSuggestions"
              />
              <HomeScreenTabs.Screen
                component={ChatListScreen}
                name="ChatList"
              />
            </HomeScreenTabs.Navigator>
          </ScreenFrame>
        </BottomSheetProvider>
      </MemeSheetProvider>
    </ToastProvider>
  );
};

export default HomeScreen;
