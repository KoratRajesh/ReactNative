import { useEffect } from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import * as RNUxcam from 'react-native-ux-cam';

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
} from './screens';

import { Toast } from '@components';
import { ToastProvider } from '@providers';

import { useUserDetailsQuery } from '@hooks';

import navigatorOptions from '../navigatorOptions';

import type { PostOnboardingFlowStackParamList } from './types';
import { NotificationManager } from '@managers';

const PostOnboardingFlowStack =
  createNativeStackNavigator<PostOnboardingFlowStackParamList>();

const PostOnboardingFlow = () => {
  const { data: userId = -1 } = useUserDetailsQuery({
    select: (data) => data.userId,
    notifyOnChangeProps: ['data'],
  });

  useEffect(() => {
    if (userId > 0) {
      RNUxcam.default.setUserIdentity(userId.toString());
    }
  }, [userId]);
  const updateFCMToken = async () => {
    const status = await NotificationManager.requestPermission();

    await NotificationManager.updatePreferencesOnServer({
      isNotificationEnabled: status === 'DENIED' ? false : true,
    });
  };
  useEffect(() => {
    updateFCMToken();
  }, []);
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
            animationDuration: 600,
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
      </PostOnboardingFlowStack.Navigator>
    </ToastProvider>
  );
};

export default PostOnboardingFlow;
