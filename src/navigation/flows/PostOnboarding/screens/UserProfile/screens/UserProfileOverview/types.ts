import { CompositeNavigationProp } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';

import { UserProfileScreenStackParamList } from '../../types';
import { PostOnboardingFlowStackParamList } from '../../../../types';

export type NavigationProp = CompositeNavigationProp<
  NativeStackNavigationProp<
    UserProfileScreenStackParamList,
    'UserProfileOverview'
  >,
  NativeStackNavigationProp<PostOnboardingFlowStackParamList>
>;
