import type { CompositeNavigationProp } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';

import type { UserProfileScreenStackParamList } from '../../types';
import type { PostOnboardingFlowStackParamList } from '../../../../types';

export type NavigationProp = CompositeNavigationProp<
  NativeStackNavigationProp<
    UserProfileScreenStackParamList,
    'UserProfileOverview'
  >,
  NativeStackNavigationProp<PostOnboardingFlowStackParamList>
>;
