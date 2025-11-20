import { textMap } from './ReplySection';
import { ColorValue } from 'react-native';
import { ProfileSectionReplyMeta } from 'types/Chat/Message/UserSentMessage';

export type Props = {
  section: keyof typeof textMap;
  borderRadius: number;
  variant: 'blue' | 'green';
  meta?: ProfileSectionReplyMeta;
  bgColor?: ColorValue;
  onPress?: () => void;
  currentIndex?: number;
};
