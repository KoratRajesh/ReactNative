import { createNativeStackNavigator } from '@react-navigation/native-stack';

import {
  CameraVerificationScreen,
  // PoseVerificationInstructionsScreen,
  // VerificationInstructionsScreen,
  // PhotoConfirmationScreen,
  PoseCameraVerificationScreen,
} from './screens';

import navigatorOptions from '../../../navigatorOptions';

import type { ProfileVerificationScreenStackParamList } from './types';

const ProfileVerificationScreenStack =
  createNativeStackNavigator<ProfileVerificationScreenStackParamList>();

const ProfileVerificationScreen = () => {
  return (
    <ProfileVerificationScreenStack.Navigator
      initialRouteName="PhotoConfirmation"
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
        component={PoseCameraVerificationScreen}
        name="PhotoConfirmation"
      />
    </ProfileVerificationScreenStack.Navigator>
  );
};

export default ProfileVerificationScreen;
