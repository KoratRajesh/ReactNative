import { PostOnboardingFlowStackParamList } from '@navigation/flows/PostOnboarding/types';
import { NativeStackScreenProps } from '@react-navigation/native-stack';

export type PhotoData = {
  matchedFacePath: string;
  matchedImagePath: string;
  photoQuality: unknown;
  photoTimestamp: string;
  providedFacePath: string;
  providedImagePath: string;
  score: string;
  timeTakenToProcessEachImageInSec: string;
};

export type Props = NativeStackScreenProps<
  PostOnboardingFlowStackParamList,
  'AiPhotoPickerInstructions'
>;
