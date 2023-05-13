import {
  BottomTabNavigationOptions,
  createBottomTabNavigator,
} from '@react-navigation/bottom-tabs';

/**
 * TODO: Move the screen components from `screens` directory to `tabs` and rename every
 * screen from XXScreen to XXTabScreen.
 */
import {
  ChatListScreen,
  MemeSwipeScreen,
  SchmoozedYouMatchesScreen,
} from './screens';

import { TabBar, TabBarProps } from './components';
import { BottomSheetProvider, ScreenFrame, Toast } from '@components';

import { ToastProvider } from '@providers';
import { MemeVibeBottomSheetProvider } from './providers';

import styles from './styles';

import type {
  HomeScreenTabParamList,
  MatchSuggestionListenerProps,
  Props,
} from './types';
import { useMatchSuggestionsQuery } from '@hooks';
import { MemeSheetProvider } from '../MemeShare/providers/ShareProvider';

const HomeScreenTabs = createBottomTabNavigator<HomeScreenTabParamList>();

const tabBarOptions: BottomTabNavigationOptions = {
  headerShown: false,
  freezeOnBlur: true,
};

const HomeScreen = ({ navigation }: Props) => {
  const showMatchSuggestionModal = () => {
    navigation.navigate('MatchSuggestion');
  };

  return (
    <>
      <ToastProvider toastComponent={Toast}>
        <MemeSheetProvider>
          <BottomSheetProvider>
            <MemeVibeBottomSheetProvider>
              <ScreenFrame colors={['#CDE7F9', '#9FD2F4']} showBgImage={false}>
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
                    component={SchmoozedYouMatchesScreen}
                    name="SchmoozedYouMatches"
                  />
                  <HomeScreenTabs.Screen
                    component={ChatListScreen}
                    name="ChatList"
                  />
                </HomeScreenTabs.Navigator>
              </ScreenFrame>
            </MemeVibeBottomSheetProvider>
          </BottomSheetProvider>
        </MemeSheetProvider>
      </ToastProvider>
      <MatchSuggestionListener
        onSuggestionReceived={showMatchSuggestionModal}
      />
    </>
  );
};

const MatchSuggestionListener = ({
  onSuggestionReceived,
}: MatchSuggestionListenerProps) => {
  useMatchSuggestionsQuery({
    select: (data) => data.pendingMatchList,
    notifyOnChangeProps: ['data'],
    onSuccess: (data) => {
      if (data.length > 0) {
        onSuggestionReceived();
      }
    },
  });

  return null;
};

export default HomeScreen;
