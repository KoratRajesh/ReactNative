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
import { BottomSheetProvider, ScreenFrame } from '@components';

import { useChatListQuery, useMatchSuggestionsQuery } from '@hooks';

import styles from './styles';

import type {
  HomeScreenTabParamList,
  MatchSuggestionListenerProps,
  Props,
} from './types';

const HomeScreenTabs = createBottomTabNavigator<HomeScreenTabParamList>();

const tabBarOptions: BottomTabNavigationOptions = {
  headerShown: false,
  freezeOnBlur: true,
};

const HomeScreen = ({ navigation }: Props) => {
  const showMatchSuggestionModal = () => {
    navigation.navigate('MatchSuggestion');
  };

  useChatListQuery({
    chatListType: 'matchesAndOutreach',
    chatRoomType: 'empty',
  });
  useChatListQuery({
    chatListType: 'friends',
    chatRoomType: 'both',
  });

  useChatListQuery({
    chatListType: 'matchesAndOutreach',
    chatRoomType: 'nonEmpty',
  });

  useChatListQuery({
    chatListType: 'friends',
    chatRoomType: 'nonEmpty',
  });

  return (
    <>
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
              component={SchmoozedYouMatchesScreen}
              name="SchmoozedYouMatches"
            />
            <HomeScreenTabs.Screen component={ChatListScreen} name="ChatList" />
          </HomeScreenTabs.Navigator>
        </ScreenFrame>
      </BottomSheetProvider>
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
