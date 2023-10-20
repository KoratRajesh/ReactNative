import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { UGCScreenStackParamList } from '../../types';
import { CompositeScreenProps } from '@react-navigation/native';
import { PostOnboardingFlowStackParamList } from '@navigation/flows/PostOnboarding/types';

export type Props = CompositeScreenProps<
  NativeStackScreenProps<UGCScreenStackParamList, 'AddTag'>,
  NativeStackScreenProps<PostOnboardingFlowStackParamList>
>;

export type SingleMeme = {
  tags: {
    type: number;
    type_meta: string;
    id: number;
    name: string;
  }[];
  type: string;
  url: string;
  publicId?: string;
};
