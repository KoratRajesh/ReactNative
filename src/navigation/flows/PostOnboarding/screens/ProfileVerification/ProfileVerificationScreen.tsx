import { createNativeStackNavigator } from '@react-navigation/native-stack';

import {
  PhotoConfirmationScreen,
  PoseCameraVerificationScreen,
  PoseVerificationInstructionsScreen,
  RekogVerificationScreen,
  VerificationTodosScreen,
  RekogVerificationInitScreen,
} from './screens';

import type { ProfileVerificationScreenStackParamList } from './types';
import { Platform } from 'react-native';

const ProfileVerificationScreenStack =
  createNativeStackNavigator<ProfileVerificationScreenStackParamList>();

const ProfileVerificationScreen = () => {
  return (
    <ProfileVerificationScreenStack.Navigator
      initialRouteName="PoseVerificationInstructions"
      screenOptions={{
        headerShown: false,
        orientation: 'portrait',
        freezeOnBlur: true,
        animationDuration: Platform.OS === 'ios' ? 300 : 0,
      }}
    >
      <ProfileVerificationScreenStack.Screen
        component={VerificationTodosScreen}
        name="VerificationTodos"
      />
      <ProfileVerificationScreenStack.Screen
        component={PoseCameraVerificationScreen}
        name="VerificationInstructions"
      />
      <ProfileVerificationScreenStack.Screen
        component={RekogVerificationInitScreen}
        name="RekogVerificationInit"
      />
      <ProfileVerificationScreenStack.Screen
        component={RekogVerificationScreen}
        name="RekogVerification"
      />

      <ProfileVerificationScreenStack.Screen
        component={PhotoConfirmationScreen}
        name="PhotoConfirmation"
        options={{
          animation: 'slide_from_bottom',
          animationDuration: 300,
          presentation: 'containedModal',
        }}
      />
      <ProfileVerificationScreenStack.Screen
        component={PoseCameraVerificationScreen}
        name="PoseCameraVerification"
      />
      <ProfileVerificationScreenStack.Screen
        component={PoseVerificationInstructionsScreen}
        name="PoseVerificationInstructions"
      />
    </ProfileVerificationScreenStack.Navigator>
  );
};

export default ProfileVerificationScreen;
