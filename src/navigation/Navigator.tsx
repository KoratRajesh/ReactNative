import { NavigationContainer } from '@react-navigation/native';

import {
  BlockersFlow,
  LoginFlow,
  OnboardingFlow,
  PostOnboardingFlow,
} from './flows';

import { Show } from '@components';

import { useSignInStatus } from '@hooks';

const Navigator = () => {
  const { isSignedIn } = useSignInStatus();
  const isOnboardingComplete = true;

  return (
    <NavigationContainer>
      <Show fallback={<LoginFlow />} when={isSignedIn}>
        <Show fallback={<OnboardingFlow />} when={isOnboardingComplete}>
          <BlockersFlow>
            <PostOnboardingFlow />
          </BlockersFlow>
        </Show>
      </Show>
    </NavigationContainer>
  );
};

export { Navigator };
