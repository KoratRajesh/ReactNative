import { createNativeStackNavigator } from '@react-navigation/native-stack';

import {
  AllChatsScreen,
  ArchivedChatsScreen,
  ChatMessagesScreen,
  HomeScreen,
  MatchProfileScreen,
  MatchSuccessScreen,
  MatchSuggestionScreen,
  MemePreferencesScreen,
  SettingsScreen,
  UserProfileScreen,
  InviteFlowScreen,
  UGCScreen,
  SharedScreen,
  MatchRizzScreen,
} from './screens';

import { ToastProvider } from '@providers';

import { Toast } from '@components';
import * as RNUxcam from 'react-native-ux-cam';

import navigatorOptions from '../navigatorOptions';

import type { PostOnboardingFlowStackParamList } from './types';
import { useCallback, useEffect } from 'react';
import {
  useAuth,
  useFetchInitData,
  useOnboardingStatus,
  useUserDetailsQuery,
} from '@hooks';
import { AnalyticsManager, NotificationManager } from '@managers';
import { MemeSwipeFUE } from './screens/MemeSwipeFUE';
import Monetization from './screens/Monetization';

const PostOnboardingFlowStack =
  createNativeStackNavigator<PostOnboardingFlowStackParamList>();

const PostOnboardingFlow = () => {
  const authToken = useAuth((auth) => auth.token);
  const { isWhitelistedUser } = useOnboardingStatus();

  const { data: userId = -1 } = useUserDetailsQuery({
    select: (data) => data.userId,
    notifyOnChangeProps: ['data'],
  });

  const { data: allowUxCam } = useUserDetailsQuery({
    select: (data) => data.allowUxCamRecording,
    notifyOnChangeProps: ['data'],
  });

  useEffect(() => {
    if (allowUxCam) {
      AnalyticsManager.startRecording();
    }
  }, [allowUxCam]);

  useEffect(() => {
    if (userId > 0) {
      RNUxcam.default.setUserIdentity(userId.toString());
    }
  }, [userId]);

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

  // post onboarding init
  useFetchInitData();

  return (
    <ToastProvider toastComponent={Toast}>
      <PostOnboardingFlowStack.Navigator
        initialRouteName={isWhitelistedUser ? 'Home' : 'Invite'}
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
          component={Monetization}
          name="Monetization"
        />
        <PostOnboardingFlowStack.Screen
          component={MatchProfileScreen}
          name="MatchProfile"
        />
        <PostOnboardingFlowStack.Screen
          component={MatchSuccessScreen}
          name="MatchSuccess"
        />
        <PostOnboardingFlowStack.Screen
          component={MatchRizzScreen}
          name="MatchRizz"
        />
        <PostOnboardingFlowStack.Screen
          component={MatchSuggestionScreen}
          name="MatchSuggestion"
          options={{
            animation: 'slide_from_bottom',
            // presentation: 'fullScreenModal',
            animationDuration: 300,
            gestureEnabled: false,
          }}
        />
        <PostOnboardingFlowStack.Screen
          component={MemeSwipeFUE}
          name="MemeSwipeFUE"
          options={{
            presentation: 'transparentModal',
          }}
        />
        <PostOnboardingFlowStack.Screen
          component={MemePreferencesScreen}
          name="MemePreferences"
        />
        <PostOnboardingFlowStack.Screen
          component={SettingsScreen}
          name="Settings"
        />
        <PostOnboardingFlowStack.Screen
          component={UserProfileScreen}
          name="UserProfile"
        />
        <PostOnboardingFlowStack.Screen
          component={InviteFlowScreen}
          name="Invite"
        />
        <PostOnboardingFlowStack.Screen
          component={SharedScreen}
          name="Shared"
        />
        <PostOnboardingFlowStack.Screen component={UGCScreen} name="UGC" />
      </PostOnboardingFlowStack.Navigator>
    </ToastProvider>
  );
};

export default PostOnboardingFlow;
