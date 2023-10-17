import { createNativeStackNavigator } from '@react-navigation/native-stack';

import {
  CameraVerificationScreen,
  PhotoConfirmationScreen,
  // PoseVerificationInstructionsScreen,
  // VerificationInstructionsScreen,
  // PhotoConfirmationScreen,
  PoseCameraVerificationScreen,
  PoseVerificationInstructionsScreen,
} from './screens';

import navigatorOptions from '../../../navigatorOptions';

import type { ProfileVerificationScreenStackParamList } from './types';

const ProfileVerificationScreenStack =
  createNativeStackNavigator<ProfileVerificationScreenStackParamList>();

const ProfileVerificationScreen = () => {
  return (
    <ProfileVerificationScreenStack.Navigator
      initialRouteName="PoseVerificationInstructions"
      screenOptions={navigatorOptions}
    >
      <ProfileVerificationScreenStack.Screen
        component={PoseCameraVerificationScreen}
        name="VerificationInstructions"
      />
      <ProfileVerificationScreenStack.Screen
        component={CameraVerificationScreen}
        name="CameraVerification"
      />
      <ProfileVerificationScreenStack.Screen
        component={PhotoConfirmationScreen}
        name="PhotoConfirmation"
        options={{ animation: 'slide_from_bottom' }}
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
