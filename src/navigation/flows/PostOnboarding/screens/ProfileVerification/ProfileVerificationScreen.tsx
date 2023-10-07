import { createNativeStackNavigator } from '@react-navigation/native-stack';

import {
  CameraVerificationScreen,
  PoseVerificationInstructionsScreen,
  // VerificationInstructionsScreen,
} from './screens';

import navigatorOptions from '../../../navigatorOptions';

import type { ProfileVerificationScreenStackParamList } from './types';

const ProfileVerificationScreenStack =
  createNativeStackNavigator<ProfileVerificationScreenStackParamList>();

const ProfileVerificationScreen = () => {
  return (
    <ProfileVerificationScreenStack.Navigator
      initialRouteName="VerificationInstructions"
      screenOptions={navigatorOptions}
    >
      <ProfileVerificationScreenStack.Screen
        component={PoseVerificationInstructionsScreen}
        name="VerificationInstructions"
      />
      <ProfileVerificationScreenStack.Screen
        component={CameraVerificationScreen}
        name="CameraVerification"
      />
    </ProfileVerificationScreenStack.Navigator>
  );
};

export default ProfileVerificationScreen;
