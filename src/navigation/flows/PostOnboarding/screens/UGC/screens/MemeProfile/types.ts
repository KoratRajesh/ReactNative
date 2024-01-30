import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { UGCScreenStackParamList } from '../../types';
import { CompositeScreenProps } from '@react-navigation/native';
import { PostOnboardingFlowStackParamList } from '@navigation/flows/PostOnboarding/types';
import { NewUgcMeme } from '@types';

export type Props = CompositeScreenProps<
  NativeStackScreenProps<UGCScreenStackParamList, 'MemeProfile'>,
  NativeStackScreenProps<PostOnboardingFlowStackParamList>
>;
const tabs = ['My profile', 'Memeverse'] as const;
export type ITab = typeof tabs[number];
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
  meme?: NewUgcMeme;
  index: number;
};
