import type { NativeStackScreenProps } from '@react-navigation/native-stack';

import type { PostOnboardingFlowStackParamList } from '../../types';

type Props = NativeStackScreenProps<
  PostOnboardingFlowStackParamList,
  'AllChats'
>;

type AllChatsScreenNavigationProp = Props['navigation'];

export type { AllChatsScreenNavigationProp, Props };
