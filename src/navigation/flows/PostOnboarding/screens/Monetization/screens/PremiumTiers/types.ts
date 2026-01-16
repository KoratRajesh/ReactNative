import { CompositeScreenProps } from '@react-navigation/native';
import { MonetizationFlowStackParamList } from '../../types';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { PostOnboardingFlowStackParamList } from '@navigation/flows/PostOnboarding/types';

export type Props = CompositeScreenProps<
  NativeStackScreenProps<MonetizationFlowStackParamList, 'PremiumTiers'>,
  NativeStackScreenProps<PostOnboardingFlowStackParamList>
>;

export type NavigationProp = Props['navigation'];

export type OfferingInfoProps = {
  type: 'SUPERLIKE' | 'COMPLIMENT' | 'TWO_X_MEMES';
};

export type IncludeCellProps = {
  isHeader: boolean;
  tierIndex: number;
  itemName: string;
  title: string;
  isLastCell: boolean;
};
