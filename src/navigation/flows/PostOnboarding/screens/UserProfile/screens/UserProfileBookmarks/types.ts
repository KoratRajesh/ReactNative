import { CompositeScreenProps } from '@react-navigation/native';
import { UserProfileScreenStackParamList } from '../../types';
import { PostOnboardingFlowStackParamList } from '@navigation/flows/PostOnboarding/types';
import { NativeStackScreenProps } from '@react-navigation/native-stack';

export type Props = CompositeScreenProps<
  NativeStackScreenProps<
    UserProfileScreenStackParamList,
    'UserProfileBookmarks'
  >,
  NativeStackScreenProps<PostOnboardingFlowStackParamList>
>;

export type Bookmark = {
  bookmarkId: number;
  postId: number;
  type: 'video' | 'image';
  contentUrl: string;
  shareUrl: string;
  thumbnailUrl?: string;
  contentBlurhash?: string;
};
