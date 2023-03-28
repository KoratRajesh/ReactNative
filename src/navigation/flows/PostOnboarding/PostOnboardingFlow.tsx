import { createNativeStackNavigator } from '@react-navigation/native-stack';

import {
  AllChatsScreen,
  ChatScreen,
  HomeScreen,
  MatchProfileScreen,
  UserProfileScreen,
} from './screens';

import navigatorOptions from '../navigatorOptions';

import type { PostOnboardingFlowStackParamList } from './types';

const PostOnboardingFlowStack =
  createNativeStackNavigator<PostOnboardingFlowStackParamList>();

const PostOnboardingFlow = () => {
  return (
    <PostOnboardingFlowStack.Navigator
      initialRouteName="Home"
      screenOptions={navigatorOptions}
    >
      <PostOnboardingFlowStack.Screen
        component={AllChatsScreen}
        name="AllChats"
      />
      <PostOnboardingFlowStack.Screen component={ChatScreen} name="Chat" />
      <PostOnboardingFlowStack.Screen component={HomeScreen} name="Home" />
      <PostOnboardingFlowStack.Screen
        component={MatchProfileScreen}
        name="MatchProfile"
      />
      <PostOnboardingFlowStack.Screen
        component={UserProfileScreen}
        name="UserProfile"
      />
    </PostOnboardingFlowStack.Navigator>
  );
};

export default PostOnboardingFlow;
