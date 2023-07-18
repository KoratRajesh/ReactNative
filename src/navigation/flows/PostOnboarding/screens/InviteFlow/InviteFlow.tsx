import { colors } from '@foundation';
import { useAuth } from '@hooks';
import { NotificationManager } from '@managers';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { useCallback, useEffect } from 'react';
import {
  InviteMemeSwipeScreen,
  ResultLoaderScreen,
  SwipeResultScreen,
  VideoFullScreen,
} from './screens';

import { InviteFlowStackParamList } from './types';

const InviteFlowStack = createNativeStackNavigator<InviteFlowStackParamList>();

const InviteFlow = () => {
  const authToken = useAuth((auth) => auth.token);
  const updateFCMToken = useCallback(async () => {
    const status = await NotificationManager.requestPermission();
    if (!authToken) {
      throw new Error('User not authenticated!');
    }

    await NotificationManager.updatePreferencesOnServer({
      isNotificationEnabled: status === 'GRANTED' ? true : false,
      authToken,
    });
  }, [authToken]);

  useEffect(() => {
    updateFCMToken();
  }, [updateFCMToken]);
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
