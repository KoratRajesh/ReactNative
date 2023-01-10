import {
  BlockersFlow,
  LoginFlow,
  OnboardingFlow,
  PostOnboardingFlow,
} from './flows';

import { Show } from '@components';
import { DeepLinking } from './DeepLinking';

import { useSignInStatus } from '@hooks';

const Navigator = () => {
  const { isSignedIn } = useSignInStatus();
  const isOnboardingComplete = true;

  return (
    <DeepLinking>
      <Show fallback={<LoginFlow />} when={isSignedIn}>
        <Show fallback={<OnboardingFlow />} when={isOnboardingComplete}>
          <BlockersFlow>
            <PostOnboardingFlow />
          </BlockersFlow>
        </Show>
      </Show>
    </DeepLinking>
  );
};

export { Navigator };
