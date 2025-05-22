import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { PostOnboardingFlowStackParamList } from '../../types';
import { MatchProfile } from '@api/v3/matches/types';

export type Props = NativeStackScreenProps<
  PostOnboardingFlowStackParamList,
  'MediaPreviews'
>;

export type PreviewFieldType =
  | 'Photodump'
  | 'Meme insight'
  | 'Bingelist'
  | 'Playlist'
  | 'Memes'
  | 'POV';

export type RenderedComponentProps = {
  section: PreviewFieldType;
  index: number;
  data: MatchProfile;
  onTapClose: () => void;
  showCompliment: boolean;
  onTapCompliment: (index: number) => void;
};
