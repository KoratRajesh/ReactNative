import { ReactNode } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import * as Linking from 'expo-linking';
// import Constants from 'expo-constants';
// import { Linking as RNLinking } from 'react-native';
// import { PostOnboardingFlowRoute } from './flows';
import Instabug from 'instabug-reactnative';

interface Props {
  children: ReactNode;
}

// const appDomain: string = Constants.expoConfig?.extra?.appDomain;
const prefix = Linking.createURL('/');
Linking.addEventListener('url', (event) => {
  console.log(event);
});
console.log(prefix);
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
  return (
    <NavigationContainer
      linking={linking}
      onStateChange={Instabug.onStateChange}
    >
      {children}
    </NavigationContainer>
  );
};

export default DeepLinking;
