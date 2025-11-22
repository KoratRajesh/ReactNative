import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { PostOnboardingFlowStackParamList } from '../../types';
import { MatchProfile } from '@api/v3/matches/types';
import { SectionType } from '@api/v1';

export type Props = NativeStackScreenProps<
  PostOnboardingFlowStackParamList,
  'MediaPreviews'
>;

export type RenderedComponentProps = {
  otherUserId: number;
  section: SectionType;
  index: number;
  data?: MatchProfile;
  onTapClose: () => void;
  showCompliment: boolean;
  onTapCompliment: (index: number) => void;
  showSendMessage?: boolean;
  onTapSendReply?: (index: number) => void;
};
