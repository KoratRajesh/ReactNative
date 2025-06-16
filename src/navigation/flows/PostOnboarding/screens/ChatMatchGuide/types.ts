import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { PostOnboardingFlowStackParamList } from '../../types';
import { Source } from '@d11/react-native-fast-image';
import { ImageRequireSource } from 'react-native';

export type Props = NativeStackScreenProps<
  PostOnboardingFlowStackParamList,
  'ChatMatchGuide'
>;

export type IAsset = {
  title: string;
  description: string;
  image: Source | ImageRequireSource;
  key: 'meme' | 'match' | 'schmooze';
};
