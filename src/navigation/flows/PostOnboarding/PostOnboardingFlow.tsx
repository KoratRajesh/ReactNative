import { createNativeStackNavigator } from '@react-navigation/native-stack';

import { HomeScreen, UserProfileScreen } from './screens';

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
        component={UserProfileScreen}
        name="UserProfile"
      />
    </PostOnboardingFlowStack.Navigator>
  );
};

export default PostOnboardingFlow;
