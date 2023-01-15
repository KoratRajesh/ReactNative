import { ReactNode } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import * as Linking from 'expo-linking';
import Constants from 'expo-constants';

import { PostOnboardingFlowRoute } from './flows';

interface Props {
  children: ReactNode;
}

const appDomain = Constants.expoConfig.extra.appDomain;
const prefix = Linking.createURL('/');

// TODO: Configure deep linking routes.
const screens: Record<PostOnboardingFlowRoute, any> = {
  Home: '*',
  UserProfile: 'profiles/me',
};

const linking = {
  config: { screens },
  prefixes: [prefix, appDomain],
};

const DeepLinking = ({ children }: Props) => {
  return (
    <NavigationContainer linking={linking}>{children}</NavigationContainer>
  );
};

export { DeepLinking };
