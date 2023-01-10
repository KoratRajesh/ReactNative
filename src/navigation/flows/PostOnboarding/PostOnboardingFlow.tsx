import { createNativeStackNavigator } from '@react-navigation/native-stack';

import { MemeSwipeScreen } from './screens';

import { navigatorOptions } from '../navigatorOptions';

import { PostOnboardingFlowStackParamList } from './types';

const PostOnboardingFlowStack =
  createNativeStackNavigator<PostOnboardingFlowStackParamList>();

const PostOnboardingFlow = () => {
  return (
    <PostOnboardingFlowStack.Navigator
      initialRouteName="MemeSwipe"
      screenOptions={navigatorOptions}
    >
      <PostOnboardingFlowStack.Screen
        component={MemeSwipeScreen}
        name="MemeSwipe"
      />
    </PostOnboardingFlowStack.Navigator>
  );
};

export { PostOnboardingFlow };
