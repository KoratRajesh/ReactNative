import { ColorValue } from 'react-native';
import { RouteProp } from '@react-navigation/native';

import { TextButtonProps } from '@components';
import { OnboardingScreenStackParamList } from '@navigation';
import { OnboardingScreenRoutes } from '@routes';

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
