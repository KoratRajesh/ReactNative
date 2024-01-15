import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { UGCScreenStackParamList } from '../../types';
import { CompositeScreenProps } from '@react-navigation/native';
import { PostOnboardingFlowStackParamList } from '@navigation/flows/PostOnboarding/types';
import { UgcMeme } from '@types';

export type Props = CompositeScreenProps<
  NativeStackScreenProps<UGCScreenStackParamList, 'MemeProfile'>,
  NativeStackScreenProps<PostOnboardingFlowStackParamList>
>;

export type MemeProfileNavigationProp = Props['navigation'];

export type ModalProperties = {
  coordinates: {
    x: number;
    y: number;
    height: number;
    width: number;
  };
  showOptions: boolean;
  visible: boolean;
  meme?: UgcMeme;
};
