import { PostOnboardingFlowStackParamList } from '@navigation/flows/PostOnboarding/types';
import { CompositeScreenProps } from '@react-navigation/native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { ProfileVerificationScreenStackParamList } from '../../types';

export type Props = CompositeScreenProps<
  NativeStackScreenProps<
    ProfileVerificationScreenStackParamList,
    'CameraVerification'
  >,
  NativeStackScreenProps<PostOnboardingFlowStackParamList>
>;

export interface FaceDetection {
  rollAngle: number;
  yawAngle: number;
  smilingProbability: number;
  leftEyeOpenProbability: number;
  rightEyeOpenProbability: number;
  bounds: {
    origin: {
      x: number;
      y: number;
    };
    size: {
      width: number;
      height: number;
    };
  };
  leftEyePosition: {
    x: number;
    y: number;
  };
  rightEyePosition: {
    x: number;
    y: number;
  };
}

export interface Rect {
  minX: number;
  minY: number;
  width: number;
  height: number;
}

export interface Contains {
  outside: Rect;
  inside: Rect;
}
