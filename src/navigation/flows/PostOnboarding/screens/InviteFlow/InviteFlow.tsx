import { colors } from '@foundation';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import {
  InviteMemeSwipeScreen,
  ResultLoaderScreen,
  SwipeResultScreen,
  VideoFullScreen,
} from './screens';

import { InviteFlowStackParamList } from './types';

const InviteFlowStack = createNativeStackNavigator<InviteFlowStackParamList>();

const InviteFlow = () => {
  return (
    <InviteFlowStack.Navigator
      initialRouteName="MemeSwipe"
      screenOptions={{
        headerShown: false,
        animation: 'fade',
        contentStyle: { backgroundColor: colors.transparent },
        orientation: 'portrait',
        freezeOnBlur: true,
      }}
    >
      <InviteFlowStack.Screen
        component={InviteMemeSwipeScreen}
        name="MemeSwipe"
      />
      <InviteFlowStack.Screen
        component={ResultLoaderScreen}
        name="ResultLoader"
        options={{ gestureEnabled: false }}
      />
      <InviteFlowStack.Screen
        component={SwipeResultScreen}
        name="SwipeResult"
        options={{ gestureEnabled: false }}
      />
      <InviteFlowStack.Screen
        component={VideoFullScreen}
        name="VideoFullScreen"
      />
    </InviteFlowStack.Navigator>
  );
};

export default InviteFlow;
