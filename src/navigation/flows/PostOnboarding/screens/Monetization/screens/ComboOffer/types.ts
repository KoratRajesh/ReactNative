import { PostOnboardingFlowStackParamList } from '@navigation/flows/PostOnboarding/types';
import { CompositeScreenProps } from '@react-navigation/native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { MonetizationFlowStackParamList } from '../../types';
import { Dispatch, SetStateAction } from 'react';
import { ProductDetails, TemplateDetails } from '@api/v1/products/types';

export type Props = CompositeScreenProps<
  NativeStackScreenProps<MonetizationFlowStackParamList, 'ComboOfferScreen'>,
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
  validityType?: string;
};

export type ComboOfferDetailProps = {
  templateDetails: TemplateDetails;
};
