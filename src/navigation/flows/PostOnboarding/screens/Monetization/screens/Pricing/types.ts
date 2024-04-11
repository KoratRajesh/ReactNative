import { PostOnboardingFlowStackParamList } from '@navigation/flows/PostOnboarding/types';
import { CompositeScreenProps } from '@react-navigation/native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { MonetizationFlowStackParamList } from '../../types';
import { Dispatch, SetStateAction } from 'react';
import { SKU } from '@types';

export type Props = CompositeScreenProps<
  NativeStackScreenProps<MonetizationFlowStackParamList, 'Pricing'>,
  NativeStackScreenProps<PostOnboardingFlowStackParamList>
>;

export type NavigationProp = Props['navigation'];

export type ContextData = {
  buttonLabel: string;
  setButtonlabel: Dispatch<SetStateAction<string>>;
};
export type ItemGroupType =
  | 'COMPLIMENT'
  | 'SUBSCRIPTION'
  | 'SUPERLIKE'
  | 'TWO_X_MEMES';

export type SelectedPlan = {
  id: string;
  label: string;
  sku: SKU;
  isDisabled: boolean;
};
