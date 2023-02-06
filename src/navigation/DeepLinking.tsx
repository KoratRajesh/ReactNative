import { ReactNode } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import * as Linking from 'expo-linking';
import Constants from 'expo-constants';

import { PostOnboardingFlowRoute } from './flows';

interface Props {
  children: ReactNode;
}

const appDomain: string = Constants.expoConfig?.extra?.appDomain;
const prefix = Linking.createURL('/');

// TODO: Configure deep linking routes.
const screens = {
  Home: '*',
  UserProfileDetails: 'profiles/me',
} satisfies Partial<{
  [T in PostOnboardingFlowRoute]: any;
}>;

const linking = {
  config: { screens },
  prefixes: [prefix, appDomain],
};

const DeepLinking = ({ children }: Props) => {
  return (
    <NavigationContainer linking={linking}>{children}</NavigationContainer>
  );
};

export default DeepLinking;
