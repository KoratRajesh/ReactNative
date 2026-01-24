import type { NativeStackScreenProps } from '@react-navigation/native-stack';

import type { PostOnboardingFlowStackParamList } from '../../types';

export type Props = NativeStackScreenProps<
  PostOnboardingFlowStackParamList,
  'Interests'
>;

interface SaveInterestsErrorData {
  data?: {
    interests?: Array<{
      display_name: string;
      is_nsfw?: boolean;
    }>;
  };
}

export type SaveInterestsError = {
  code?: string;
  response?: {
    status?: number;
    data?: SaveInterestsErrorData;
  };
  data?: SaveInterestsErrorData;
};
