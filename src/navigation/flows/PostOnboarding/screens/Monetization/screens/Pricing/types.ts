import { Dispatch, SetStateAction } from 'react';

import { CompositeScreenProps } from '@react-navigation/native';
import { MonetizationFlowStackParamList } from '../../types';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { PostOnboardingFlowStackParamList } from '@navigation/flows/PostOnboarding/types';
import { ProductDetails } from '@api/v1/products/types';

export type Props = CompositeScreenProps<
  NativeStackScreenProps<MonetizationFlowStackParamList, 'Pricing'>,
  NativeStackScreenProps<PostOnboardingFlowStackParamList>
>;

export type NavigationProp = Props['navigation'];

export type ContextData = {
  buttonLabel: string;
  setButtonlabel: Dispatch<SetStateAction<string>>;
};

export type SelectedPlan = {
  id: string;
  label: string;
  productDetails: ProductDetails;
  isDisabled: boolean;
  price: number;
  selectedOfferId?: string;
};
