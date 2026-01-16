import { FastImageProps } from '@d11/react-native-fast-image';
import { PostOnboardingFlowStackParamList } from '@navigation/flows/PostOnboarding/types';
import { CompositeScreenProps } from '@react-navigation/native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { PurchasableGroupTypes } from '@types';
import { UserProfileScreenStackParamList } from '../../types';
import { ColorValue } from 'react-native';

export type Props = CompositeScreenProps<
  NativeStackScreenProps<
    UserProfileScreenStackParamList,
    'UserProfileOverview'
  >,
  NativeStackScreenProps<PostOnboardingFlowStackParamList>
>;

export type NavigationProp = Props['navigation'];

export type PremiumItem = {
  title: string;
  key: PurchasableGroupTypes;
  icon?: FastImageProps['source'];
  discountAvailable?: boolean;
  images?: FastImageProps['source'][];
};

export type NudgeProductItem = {
  title: string;
  products: PremiumItem[];
  discountAvailable?: boolean;
  isCombo?: boolean;
  comboTag?: string;
};

export type PurchasedInfoItem = {
  groupType: PurchasableGroupTypes;
  count: number | string;
  suffix: string;
  source: FastImageProps['source'];
  isVisible: boolean;
};

export type SessionLevelInfo = {
  isCloseDayOffer: boolean;
  matchRecIds: number[];
};

export type CoolProductItem = {
  key: PurchasableGroupTypes | '';
  title: string;
  icon?: FastImageProps['source'];
  variant?: 'blue' | 'white';
};

export type PremiumListItem = {
  bgImage: FastImageProps['source'];
  key: PurchasableGroupTypes;
  icon: FastImageProps['source'];
  discountText?: string;
  discountBgColor: string;
  borderGradient: readonly [ColorValue, ColorValue, ...ColorValue[]];
};
