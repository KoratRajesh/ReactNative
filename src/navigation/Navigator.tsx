import {
  BlockersFlow,
  LoginFlow,
  OnboardingFlow,
  PostOnboardingFlow,
} from './flows';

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
    <Show fallback={<LoginFlow />} when={isSignedIn}>
      <Show
        when={!isOnboardingComplete}
        fallback={
          <BlockersFlow>
            <PostOnboardingFlow />
          </BlockersFlow>
        }
      >
        <OnboardingFlow onComplete={finishOnboarding} />
      </Show>
    </Show>
  );
};

export default Navigator;
