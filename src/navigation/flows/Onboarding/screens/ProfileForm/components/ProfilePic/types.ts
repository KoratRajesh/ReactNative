import type { ColorValue } from 'react-native';
import type { RouteProp } from '@react-navigation/native';
import type { TextButtonProps } from '@schmoozedating/oasis';

import type { OnboardingFlowStackParamList } from '../../../../types';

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
      route: keyof OnboardingFlowStackParamList;
      params?: RouteProp<OnboardingFlowStackParamList>['params'];
    };
  };
}
