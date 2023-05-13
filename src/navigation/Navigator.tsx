import {
  BlockersFlow,
  LoginFlow,
  OnboardingFlow,
  PostOnboardingFlow,
} from './flows';

import DeepLinking from './DeepLinking';
import { Show } from '@components';

import {
  useOnboardingStatus,
  useSignInStatus,
  useUpdateUserOnboardedStatus,
} from '@hooks';

const Navigator = () => {
  const { isSignedIn } = useSignInStatus();
  const { isOnboardingComplete } = useOnboardingStatus();

  // The onboarding status provided by the server.
  const updateOnboardingStatus = useUpdateUserOnboardedStatus();
  const finishOnboarding = () => updateOnboardingStatus(true);

  return (
    <DeepLinking>
      <Show fallback={<LoginFlow />} when={isSignedIn}>
        <Show
          fallback={<OnboardingFlow onComplete={finishOnboarding} />}
          when={isOnboardingComplete}
        >
          <BlockersFlow>
            <PostOnboardingFlow />
          </BlockersFlow>
        </Show>
      </Show>
    </DeepLinking>
  );
};

export default Navigator;
