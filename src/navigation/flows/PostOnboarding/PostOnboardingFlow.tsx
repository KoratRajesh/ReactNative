import { createNativeStackNavigator } from '@react-navigation/native-stack';

import {
  HomeScreen,
  UserProfileEditScreen,
  UserProfileOverviewScreen,
} from './screens';

import navigatorOptions from '../navigatorOptions';

import { PostOnboardingFlowStackParamList } from './types';

const PostOnboardingFlowStack =
  createNativeStackNavigator<PostOnboardingFlowStackParamList>();

const PostOnboardingFlow = () => {
  return (
    <PostOnboardingFlowStack.Navigator
      initialRouteName="Home"
      screenOptions={navigatorOptions}
    >
      <PostOnboardingFlowStack.Screen component={HomeScreen} name="Home" />
      <PostOnboardingFlowStack.Screen
        component={UserProfileOverviewScreen}
        name="UserProfileOverview"
      />
      <PostOnboardingFlowStack.Screen
        component={UserProfileEditScreen}
        name="UserProfileEdit"
      />
    </PostOnboardingFlowStack.Navigator>
  );
};

export default PostOnboardingFlow;
