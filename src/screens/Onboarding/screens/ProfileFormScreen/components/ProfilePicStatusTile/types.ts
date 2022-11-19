import { ReactNode } from 'react';
import { ColorValue, ImageSourcePropType } from 'react-native';
import { RouteProp } from '@react-navigation/native';

import { states } from './states';

import { ShadowViewProps, TextButtonProps } from '@components';
import { OnboardingScreenRoutes } from '@routes';
import { OnboardingScreenStackParamList } from '@navigation';

export interface Props {
  state?: keyof typeof states;
  style?: ShadowViewProps['style'];
}

export interface AnimatedIconProps {
  aspectRatio: number;
  hasMountingDelay?: boolean;
  identifier: string;
  isAnimated?: boolean;
  source: ImageSourcePropType;
  width: number;
}

export interface AnimatedDetailsProps {
  children?: ReactNode;
  hasMountingDelay?: boolean;
  identifier: string;
  title: string;
}

export interface ButtonStates {
  [state: string]: {
    title: string;
    iconUrl: string;
    iconWidth: number;
    iconAspectRatio: number;
    isIconAnimated: boolean;
    tileColor: ColorValue;
    button?: {
      title: string;
      colorScheme: TextButtonProps['colorScheme'];
      route: OnboardingScreenRoutes;
      params: RouteProp<OnboardingScreenStackParamList>['params'];
    };
  };
}
