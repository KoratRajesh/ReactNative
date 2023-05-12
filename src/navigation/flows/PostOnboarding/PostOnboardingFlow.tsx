import { createNativeStackNavigator } from '@react-navigation/native-stack';

import {
  AllChatsScreen,
  ArchivedChatsScreen,
  ChatMessagesScreen,
  HomeScreen,
  MatchProfileScreen,
  MatchSuccessScreen,
  MatchSuggestionScreen,
  SettingsScreen,
  UserProfileScreen,
} from './screens';

import { ToastProvider } from '@providers';
import { Toast } from '@components';

import navigatorOptions from '../navigatorOptions';

import type { PostOnboardingFlowStackParamList } from './types';

const PostOnboardingFlowStack =
  createNativeStackNavigator<PostOnboardingFlowStackParamList>();

const PostOnboardingFlow = () => {
  return (
    <ToastProvider toastComponent={Toast}>
      <PostOnboardingFlowStack.Navigator
        initialRouteName="Home"
        screenOptions={navigatorOptions}
      >
        <PostOnboardingFlowStack.Screen
          component={AllChatsScreen}
          name="AllChats"
        />
        <PostOnboardingFlowStack.Screen
          component={ArchivedChatsScreen}
          name="ArchivedChats"
        />
        <PostOnboardingFlowStack.Screen
          component={ChatMessagesScreen}
          name="ChatMessages"
        />
        <PostOnboardingFlowStack.Screen component={HomeScreen} name="Home" />
        <PostOnboardingFlowStack.Screen
          component={MatchProfileScreen}
          name="MatchProfile"
        />
        <PostOnboardingFlowStack.Screen
          component={MatchSuccessScreen}
          name="MatchSuccess"
        />
        <PostOnboardingFlowStack.Screen
          component={MatchSuggestionScreen}
          name="MatchSuggestion"
          options={{
            animation: 'slide_from_bottom',
            presentation: 'fullScreenModal',
          }}
        />
        <PostOnboardingFlowStack.Screen
          component={SettingsScreen}
          name="Settings"
        />
        <PostOnboardingFlowStack.Screen
          component={UserProfileScreen}
          name="UserProfile"
        />
      </PostOnboardingFlowStack.Navigator>
    </ToastProvider>
  );
};

export default PostOnboardingFlow;
