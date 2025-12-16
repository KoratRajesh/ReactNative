import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { PostOnboardingFlowStackParamList } from '@navigation/flows/PostOnboarding/types';

export type PhotoData = {
  matchedFacePath: string;
  matchedImagePath: string;
  photoQuality: unknown;
  photoTimestamp: string;
  providedFacePath: string;
  providedImagePath: string;
  score: string;
  timeTakenToProcessEachImageInSec: string;
  datingRankScore?: string;
};

export type Props = NativeStackScreenProps<
  PostOnboardingFlowStackParamList,
  'ScanPhotos'
>;
