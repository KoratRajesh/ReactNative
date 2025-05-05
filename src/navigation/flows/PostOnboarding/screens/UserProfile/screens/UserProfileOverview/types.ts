import { PostOnboardingFlowStackParamList } from '@navigation/flows/PostOnboarding/types';
import { CompositeScreenProps } from '@react-navigation/native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { UserProfileScreenStackParamList } from '../../types';
import { PurchasableGroupTypes } from '@types';
import { FastImageProps } from '@d11/react-native-fast-image';

export type Props = CompositeScreenProps<
  NativeStackScreenProps<
    UserProfileScreenStackParamList,
    'UserProfileOverview'
  >,
  NativeStackScreenProps<PostOnboardingFlowStackParamList>
>;

export type NavigationProp = Props['navigation'];

export type PremiumMap = {
  title: string;
  key: PurchasableGroupTypes;
  icon: FastImageProps['source'];
}[];
