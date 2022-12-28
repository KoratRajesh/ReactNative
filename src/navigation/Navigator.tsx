import { NavigationContainer } from '@react-navigation/native';

import {
  BlockersFlow,
  LoginFlow,
  OnboardingFlow,
  PostOnboardingFlow,
} from './flows';

import { Condition } from '@components';

import { useSignInStatus } from '@hooks';

const Navigator = () => {
  const { isSignedIn } = useSignInStatus();
  const isOnboardingComplete = true;

  return (
    <NavigationContainer>
      <Condition fallback={<LoginFlow />} isTrue={isSignedIn}>
        <Condition fallback={<OnboardingFlow />} isTrue={isOnboardingComplete}>
          <BlockersFlow>
            <PostOnboardingFlow />
          </BlockersFlow>
        </Condition>
      </Condition>
    </NavigationContainer>
  );
};

export { Navigator };
