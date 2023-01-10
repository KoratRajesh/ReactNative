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

const screens: Record<PostOnboardingFlowRoute, any> = {
  MemeSwipe: '*',
  Chat: 'chat/:userId',
  ChatList: 'chats',
};

const linking = {
  prefixes: [prefix, appDomain],
  config: {
    screens,
  },
};

const DeepLinking = ({ children }: Props) => {
  return (
    <NavigationContainer linking={linking}>{children}</NavigationContainer>
  );
};

export { DeepLinking };
