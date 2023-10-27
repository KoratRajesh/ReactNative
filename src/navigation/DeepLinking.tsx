import { ReactNode, useRef } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import * as Linking from 'expo-linking';
// import Constants from 'expo-constants';
// import { Linking as RNLinking } from 'react-native';
// import { PostOnboardingFlowRoute } from './flows';

import { useEmbraceNavigationTracker } from '@react-native-embrace/react-navigation';
interface Props {
  children: ReactNode;
}

// const appDomain: string = Constants.expoConfig?.extra?.appDomain;
const prefix = Linking.createURL('/');

// TODO: Configure deep linking routes.
// const screens = {
//   Home: '*',
// } satisfies Partial<{
//   [T in PostOnboardingFlowRoute]: any;
// }>;

const linking = {
  // config: { screens },
  prefixes: ['schmooze://', prefix],
};

const DeepLinking = ({ children }: Props) => {
  const navigationRef = useRef(null) as any;
  // Pass the reference to Embrace's Hook
  useEmbraceNavigationTracker(navigationRef);
  return (
    <NavigationContainer ref={navigationRef} linking={linking}>
      {children}
    </NavigationContainer>
  );
};

export default DeepLinking;
