import type { CompositeScreenProps } from '@react-navigation/native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';

import type { PostOnboardingFlowStackParamList } from '../../../../types';
import { InviteFlowStackParamList } from '../../types';

export const MemeSwipeActions = [
  'SCHMOOZE',
  'SNOOZE',
  'SHARE',
  'BOOKMARK',
] as const;

export type MemeSwipeAction = typeof MemeSwipeActions[number];

export type Props = CompositeScreenProps<
  NativeStackScreenProps<InviteFlowStackParamList, 'MemeSwipe'>,
  NativeStackScreenProps<PostOnboardingFlowStackParamList>
>;

export type NavigationProp = Props['navigation'];

export interface ContentContainerProps {
  onCompleteSwipe: () => void;
  routeToResults: () => void;
}

export type MemeInteractionPayload = {
  status: 'right' | 'left';
  id: number;
  content_blurhash: string;
  tags: Tag[];
  score: number;
  content_url: string;
  has_audio: boolean;
  type: 'image';
};

export type Tag = {
  id: number;
  name: string;
};
